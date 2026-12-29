// Stabbot (Act 3, Glory; one of the four bots of the Fabricator) - rebuilt from the STS2 art, 2026-12-28. Read off the art at
// 24 px tall, 29 px wide (built 1.4 times as large; the drawing shows it from the front, turned a little to its right):
//   * two big crab-like arms, thin at the ball, swelling upwards, each ending in one very long spike that points up and
//     outwards and in a second, short thorn that stands up from the bend; edged like a blade, a light ridge along the middle;
//   * a round copper-red ball, 10 px across, with one seam over the crown and a raised arch-shaped rim, soft brown rust;
//   * in the arch a grey visor with a round top, down to the underside, with a glowing salmon-pink triangle like "play";
//   * low on each flank a thin grey bent cable that carries a loose red cone with a round domed base; the two cones point
//     forward and down like daggers, their tips are what it stands on;
//   * brick red to dusty pink metal with darker red-brown shade; no other colours but the grey and the triangle.
// Bones the animation moves (SpireMobModel.scripted): body, leg_l, leg_r (the cables with the lower cones).
const { model, solid, mottle3, noise3, smooth, clamp, add, scl, sub, dot, norm, cross, len } = require('../sculpt');

// ---- the ball: the same block of code in zapbot, stabbot, guardbot and noisebot.js. Radius 7.25: four rings of twelve plates round
// the axis of the visor and a flat eight-sided plate at each end. The front looks 15 degrees down. a / b / c = across, up and out of
// the visor, from the middle of the ball. Visor edge, seams and triangle are built from thin bars, so that no line has steps.
const TILT = 15 * Math.PI / 180, AX = [[1, 0, 0], [0, Math.cos(TILT), -Math.sin(TILT)], [0, -Math.sin(TILT), -Math.cos(TILT)]], RB = 7.05, RAD = Math.PI / 180;
const orbDir = v => v.reduce((s, k, i) => add(s, scl(AX[i], k)), [0, 0, 0]), orbAt = (C, a, b, c) => add(C, orbDir([a, b, c])), orbOf = (C, p) => AX.map(v => dot(sub(p, C), v));
const ARCH = { r: 4.75, b: -0.9, end: -2.4 };   // the visor: a half circle of this radius round (0, b), from there straight down and under the ball
/** Is the point inside the visor? */
const inVisor = (C, p) => { const q = orbOf(C, p), [a, b, c] = scl(q, 7.25 / Math.max(1, len(q))); return b > ARCH.b ? c > 0 && Math.hypot(a, b - ARCH.b) < ARCH.r : Math.abs(a) < ARCH.r && c > ARCH.end; };
/** Paints the grey visor over the shell of a ball at C; dirt: another paint for the visor. */
const orbPaint = (C, visor, dirt) => (p, n) => {
  if (!inVisor(C, p)) return 0;
  const b = orbOf(C, p)[1], t = clamp((3.4 - b) / 10) * (visor.length - 1), i = Math.min(visor.length - 2, Math.floor(t)), rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), mix = (x, y, k) => x.map((v, j) => v + (y[j] - v) * k);
  let c = mix(rgb(visor[i]), rgb(visor[i + 1]), t - i);
  const d = dirt && dirt(p, n); if (d) c = mix(c, rgb(d.color), d.t);
  return { color: '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), t: 1 };
};
/** Soft patches at chosen places: [[x, y, z] seen from C, radius, colour, strength]. */
const patches = (C, list) => p => { let best = 0; for (const [q, r, color, k] of list) { const t = smooth((r + 1.1 - len(sub(p, add(C, q))) + (noise3(p, 2.6, 7) - 0.5) * 2.4) / 2.2) * k; if (t > (best ? best.t : 0.03)) best = { color, t }; } return best; };
/** A box with a fractional size (all its sides give way by the same small amount): outer face at `mid`, looking along n. */
function slab(m, name, parent, mid, n, up, w, h, t, mat) {
  let best = null;
  for (const W of [Math.floor(w), Math.ceil(w), Math.ceil(w) + 1]) for (const H of [Math.floor(h), Math.ceil(h), Math.ceil(h) + 1]) { if (W < 1 || H < 1) continue; const g = Math.max(-0.42, Math.min(0.4, (w - W + h - H) / 4)), e = Math.abs(W + 2 * g - w) * 1.4 + Math.abs(H + 2 * g - h) + Math.abs(g) * 0.05; if (!best || e < best.e) best = { e, W, H, g }; }
  const { W, H, g } = best, c = sub(mid, scl(n, t / 2 + g)), v = scl(norm(up), H / 2);
  return m.bar(name, parent, sub(c, v), add(c, v), [W, t], mat, { ref: n, ...(Math.abs(g) > 0.004 ? { inflate: +g.toFixed(3) } : {}) });
}
/** A thin strip along points of the ball (a, b, c; any length): w wide, its outer face `out` from the middle. */
function track(m, name, parent, C, pts, w, out, mat) {
  const P = pts.map(q => scl(norm(q), out)), g = Math.max(-0.42, (w - Math.ceil(w)) / 2);
  for (let i = 0; i + 1 < P.length; i++) { const n = norm(add(P[i], P[i + 1])), k = scl(n, -0.5 - g); m.bar(name + i, parent, orbAt(C, ...add(P[i], k)), orbAt(C, ...add(P[i + 1], k)), [Math.ceil(w), 1], mat, { ref: orbDir(n), inflate: g, over: 0.1 - g }); }
}
/** The points of an arch round the visor, r from its middle line. */
function archPts(r) {
  const R = 7.25, side = Math.sqrt(R * R - r * r), pts = [], a0 = Math.asin(ARCH.b / side) / RAD, a1 = -90 - Math.asin(-ARCH.end / side) / RAD;
  for (let i = 0; i <= 8; i++) { const g = i * 22.5 * RAD, a = Math.cos(g) * r, b = ARCH.b + Math.sin(g) * r; pts.push([a, b, Math.sqrt(R * R - a * a - b * b)]); }
  for (let i = 1; i <= 4; i++) { const g = (a0 + (a1 - a0) * i / 4) * RAD; pts.push([-r, Math.sin(g) * side, Math.cos(g) * side]); pts.unshift([r, Math.sin(g) * side, Math.cos(g) * side]); }
  return pts;
}
function orb(m, parent, C, shell, { rim, seam, mark, line }) {
  m.tilt('orb_core', parent, C, [8, 8, 8], [15, 0, 0], shell);
  const STEP = 33 * RAD, tall = 2 * RB * Math.tan(STEP / 2), edge = RB / Math.cos(STEP / 2), wide = f => 2 * edge * Math.sin(f) * Math.tan(15 * RAD);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) {
    const f = 24 * RAD + STEP * (j + 0.5), g = i * 30 * RAD, n = [Math.sin(g) * Math.sin(f), Math.cos(g) * Math.sin(f), Math.cos(f)], up = [Math.sin(g) * Math.cos(f), Math.cos(g) * Math.cos(f), -Math.sin(f)];
    const near = wide(f - STEP / 2), far = wide(f + STEP / 2);
    slab(m, `orb_${j}_${i}`, parent, orbAt(C, ...scl(n, RB)), orbDir(n), orbDir(up), Math.max(near, far) * 0.72 + Math.min(near, far) * 0.28, tall + 0.1, 3, shell);
  }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const g = i * 45 * RAD; slab(m, `orb_${s > 0 ? 'front' : 'back'}${i}`, parent, orbAt(C, 0, 0, s * (RB + i * 0.015)), orbDir([0, 0, s]), orbDir([Math.sin(g), Math.cos(g), 0]), 2.6, 6.2, 3, shell); }
  // the raised edge of the visor, the seam outside it, and the seam that runs from there over the crown and down the back
  track(m, 'rim', parent, C, archPts(4.95), 1.5, 7.78, rim);
  track(m, 'rimb', parent, C, [[4.9, -6, ARCH.end], [0, -7, ARCH.end], [-4.9, -6, ARCH.end]], 1.4, 7.7, rim);
  track(m, 'seam', parent, C, archPts(5.95), 0.5, 7.66, seam);
  const arc = (from, to, k, a = 0.35) => Array.from({ length: k + 1 }, (_, i) => { const g = (from + (to - from) * i / k) * RAD; return [a, Math.sin(g) * 7.2, Math.cos(g) * 7.2]; });
  track(m, 'crown', parent, C, arc(43, 243, 9), 0.5, 7.5, seam);
  m.bar('line_a', parent, orbAt(C, 0.3, -1.6, RB - 0.12), orbAt(C, 0.3, -3.3, RB - 0.12), [1, 1], line, { ref: orbDir([0, 0, 1]), inflate: -0.28 });
  track(m, 'line', parent, C, arc(-24, -106, 4, 0.3), 0.45, 7.55, line);
  // the pink triangle: bars along its three edges, inside them a second set; beside its left edge the thin shadow
  const R = 2.9, dirAt = g => [Math.cos(g * RAD), Math.sin(g * RAD)], on = ([x, y], c) => orbAt(C, x - 0.2, y - 0.25, c), n0 = orbDir([0, 0, 1]);
  const side = (name, g, r, w, half, z, mat) => { const n = dirAt(g), e = scl([-n[1], n[0]], half), o = scl(n, r - w / 2), i = (w - Math.ceil(w)) / 2; m.bar(name, parent, on(sub(o, e), z - 0.5 - i), on(add(o, e), z - 0.5 - i), [Math.ceil(w), 1], mat, { ref: n0, inflate: i, over: -i }); };
  [40, 160, 280].forEach((g, k) => { side('mark' + k, g, R / 2, 0.5, R * 0.866 - 0.32, RB + 0.2, mark); side('markb' + k, g, R / 2 - 0.42, 1, (R - 0.84) * 0.866 - 0.55, RB + 0.18, mark); });
  side('shade', 160, R / 2 + 0.36, 0.4, R * 0.866 - 0.05, RB + 0.14, line);
}
/**
 * A straight cone, spike or tube from a (w0 across) to b (w1 across): `sides` flat faces in one piece each from end to end, every one
 * a row of `parts` plates that get narrower, so that nothing steps on the faces. An edge looks to the front. ridge: a light line on it.
 */
function cone(m, name, parent, a, b, w0, w1, mat, { sides = 6, parts = 4, over = 0, ridge } = {}) {
  const T = sub(b, a), L = len(T), t = scl(T, 1 / L), u = norm(sub([0, 0, -1], scl(t, -t[2]))), v = cross(t, u), half = Math.PI / sides, at = k => add(a, scl(t, k)), wide = k => w0 + (w1 - w0) * k / L;
  for (let i = 0; i < sides; i++) {
    const g = half * (2 * i + 1), d = add(scl(u, Math.cos(g)), scl(v, Math.sin(g))), n = norm(add(scl(d, L), scl(t, (w0 - w1) / 2)));
    for (let j = 0; j < parts; j++) {
      const cut = k => L * (1 - (1 - k / parts) ** (w1 < 1 ? 1.45 : 1)), p = j ? cut(j) - 0.15 : -over, q = j + 1 < parts ? cut(j + 1) + 0.15 : L + over, w = Math.max(0.17, wide((p + q) / 2) * Math.tan(half)), W = Math.ceil(w - 0.05), k = Math.max(-0.42, (w - W) / 2);
      const on = x => sub(add(at(x), scl(d, wide(x) / 2)), scl(n, 0.5 + k)), A = on(p), B = on(q), l = len(sub(B, A)), H = Math.max(1, Math.round(l - 2 * k)), mid = scl(add(A, B), 0.5), e = scl(norm(sub(B, A)), H / 2);
      m.bar(`${name}_${i}_${j}`, parent, sub(mid, e), add(mid, e), [W, 1], mat, { ref: n, ...(k ? { inflate: +k.toFixed(3) } : {}) });
    }
  }
  if (ridge) { const r = x => add(at(x), scl(u, wide(x) / 2 / Math.cos(half) - 0.12)); m.bar(name + '_ridge', parent, r(L * 0.12), r(L * 0.92), [1, 1], ridge, { ref: add(u, scl(v, 0.5)), inflate: -0.28 }); }
}
// ---- end of the ball

const C = [0, 13.4, 0], RUST = '#7d4c33';
const dirt = patches(C, [[[6.4, 2.4, -2.6], 3.6, RUST, 0.75], [[5, 5, 1], 2.4, RUST, 0.6], [[-6.6, 1, -3], 2.6, '#8f573c', 0.65], [[-3, 3, 6.5], 3.4, RUST, 0.55], [[2, -6, 4], 3, RUST, 0.5]]);
const grime = (p, n) => { const y = p[1] - C[1], t = smooth((-3.6 - y + (noise3(p, 3, 4) - 0.5) * 3.4) / 1.8) * 0.8; return t > 0.03 ? { color: '#75593f', t } : 0; };
const red = solid(['#dc9290', '#cf8280', '#b86e6a', '#975a55', '#774842'], { y: [6, 21], grad: 2.6, start: 0.5, paint: [mottle3(0.5, 6, 4), dirt, orbPaint(C, ['#a3aaae', '#8f969b', '#737a7f', '#5b6267'], grime)] });
const rim = solid(['#e09694', '#cf7f7e', '#b56a68', '#95524f'], { y: [6, 19], grad: 2, start: 0.3 }), seam = solid(['#7e4042', '#682f34'], { y: [6, 21] });
const mark = solid(['#ffa582', '#ffa07c'], { y: [11, 16], glow: true }), line = solid(['#454b50', '#383e43'], { y: [6, 16] });
const m = model(), w = (x, y, z) => [C[0] - x, C[1] + y, C[2] + z];
const facet = (p, n) => -n[1] * 0.9 + (n[2] < 0 ? n[2] * 0.7 : 0);
const crook = w(9.6, 11, -1.8), point = w(20.6, 17.2, -2.6);
const armDirt = patches(C, [[[-14, 13, -3], 3.4, '#a0593f', 0.55], [[-8, 7, -2], 2.8, '#7d4c33', 0.5], [[-11, 10, 1], 3, '#8f573c', 0.5]]);
const ramp = ['#e39892', '#d1817b', '#b86c64', '#97584f', '#774641'], O = { y: [15, 33], grad: 1.4, start: 1.6 };
const arm = solid(ramp, { ...O, paint: [mottle3(0.5, 6, 9), facet, armDirt] }), spear = solid(ramp, { ...O, start: 1.3, paint: [mottle3(0.5, 6, 9), facet, armDirt] });
const barb = solid(ramp, { ...O, start: 1.2, paint: [mottle3(0.5, 6, 9), facet] });
const dagger = solid(ramp, { y: [0, 9], grad: 1.2, start: 1.2, paint: [mottle3(0.6, 5, 2), (p, n) => -n[1] * 0.7, patches(C, [[[-11, -9, -2.5], 2.4, '#8a4a34', 0.55]])] });
const light = solid(['#eeaca7', '#dc908c'], { y: [15, 33] }), lightb = solid(['#dc908c', '#c57873'], { y: [0, 9] });
const cable = solid(['#7f858b', '#666c72', '#4b5056'], { y: [6, 12] });

m.joint('body', null, C);
orb(m, 'body', C, red, { rim, seam, mark, line });

// the arms: thin at the ball, broad at the bend; the long spike and the short thorn grow out of the bend
const back = (a, b, k) => add(a, scl(norm(sub(a, b)), k)), joints = [[4.4, 2.9, -0.3, 2.4], [6.6, 6, -1, 3.5], [8, 8.4, -1.5, 4.8], [9.9, 11.9, -1.9, 6]];
for (let i = 0; i < 3; i++) cone(m, `arm_low_l${i}`, 'body', w(...joints[i]), w(...joints[i + 1]), joints[i][3], joints[i + 1][3], arm, { parts: 1, over: 0.45 });
cone(m, 'spike_l', 'body', back(crook, point, 1), point, 5.8, 0.25, spear, { parts: 6, ridge: light });
cone(m, 'thorn_l', 'body', w(8.7, 11.2, -1.7), w(10.2, 18, -2), 4, 0.25, barb, { parts: 4, ridge: light });
m.tilt('knuckle_l', 'body', w(9.7, 11.3, -1.8), [4, 4, 4], [0, 0, -30], arm);

// cable and dagger
m.joint('leg_l', 'body', w(6.2, -1.7, 0));
const heel = w(10.7, -6.2, 0.9), end = w(11.9, -13.3, -7.6);
m.taper('cable_l', 'leg_l', [w(5.6, -1.7, 0.2), w(8.3, -1.4, 0.6), w(10.2, -2.6, 1.4), w(10.7, -5.4, 1.8)], 1.1, 1.1, cable, { parts: 9 });
cone(m, 'dagger_l', 'leg_l', heel, end, 5.2, 0.25, dagger, { parts: 5, ridge: lightb });
cone(m, 'heel_l', 'leg_l', heel, back(heel, end, 1.2), 5.2, 3.2, dagger, { parts: 1, over: 0.1 });
m.bar('cap_l', 'leg_l', heel, back(heel, end, 1.2), [3, 3], dagger);
m.mirror(/^(arm_low_l|spike_l|thorn_l|leg_l)/, s => s.replace('_l', '_r'));

module.exports = { stabbot: m.done() };
