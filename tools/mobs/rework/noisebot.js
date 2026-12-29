// Noisebot (Act 3, Glory; one of the four bots of the Fabricator) - rebuilt from the STS2 art, 2026-12-28. Read off the art at
// 22 px tall, 28 px wide (built 1.4 times as large; the drawing shows it from the front, turned a little to its right):
//   * two big round loudspeakers low on both sides, almost as big as the ball: a green hoop, a grey face plate with four round
//     bolts, a dark cone, a dark dome with one light spot, a narrower dark green drum behind; it stands on them;
//   * two flat round hoops like ducted propellers, wider than the ball, held up over it on bent arms that broaden upwards and run
//     into the wall of the hoop; the hoops lean forward, are open, dark inside, and in each floats a small glowing blue disc;
//   * a round moss-green ball, 10 px across, one seam over the crown, a raised arch-shaped rim, soft brown rust;
//   * in the arch a grey visor with a round top, down to the underside, with a glowing salmon-pink triangle like "play".
// Bones the animation moves (SpireMobModel.scripted): body, leg_l, leg_r (loudspeakers), tent_0, tent_1 (left and right hoop).
const { model, solid, mottle3, spot3, noise3, smooth, clamp, add, scl, sub, dot, norm, cross, len } = require('../sculpt');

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

const C = [0, 12.1, 0], RUST = '#7a5f34', rust = (seed, k = 0.7) => spot3(RUST, { cell: 9, r: 3.4, seed, amount: k, chance: 0.6, soft: 0.8 });
const ramp = ['#93cba8', '#7db391', '#68997c', '#527f66', '#406450'];
const fleck = p => (noise3(p, 1.3, 13) > 0.87 ? { color: '#8a5a2a', t: 0.6 } : 0);
const dirt = patches(C, [[[6.6, 1.5, -2.4], 3.8, RUST, 0.8], [[5, 5, 0], 3, RUST, 0.7], [[-5.2, 4.6, 0], 2.8, RUST, 0.75], [[-6.6, 0, -2.6], 2.4, RUST, 0.55], [[1.8, 6.6, -2], 2.2, RUST, 0.5], [[-2.5, 3, 6.5], 3.6, RUST, 0.6]]);
const grime = p => { const q = sub(p, C), t = smooth((q[0] * 0.8 - q[1] * 0.6 - 3.8 + (noise3(p, 3, 4) - 0.5) * 2.6) / 2.4) * 0.7; return t > 0.03 ? { color: '#6e5a4c', t } : 0; };
const moss = solid(ramp, { y: [5, 20], grad: 2.6, start: 0.5, paint: [mottle3(0.5, 6, 4), dirt, fleck, orbPaint(C, ['#cbd0d4', '#bcc1c5', '#a3a8ac', '#808488'], grime)] });
const rim = solid(['#90c8a5', '#78b08d', '#5f9073', '#4a755d'], { y: [5, 18], grad: 2, start: 0.2 }), seam = solid(['#3a5f4b', '#2c4a3a'], { y: [5, 20] });
const mark = solid(['#ffa582', '#ffa07c'], { y: [9, 15], glow: true }), line = solid(['#42484d', '#353b40'], { y: [5, 15] });

const m = model(), w = (x, y, z) => [C[0] - x, C[1] + y, C[2] + z];
m.joint('body', null, C);
orb(m, 'body', C, moss, { rim, seam, mark, line });

// the loudspeakers
const S = w(11.5, -5.9, -2.6);
const hoop = solid(ramp, { y: [0, 13], grad: 1.6, start: 0.8, paint: [mottle3(0.4, 5, 7), rust(8)] }), drum = solid(['#3f6450', '#2f4c3d', '#233a2f'], { y: [0, 12] });
const face = solid(['#c8cdd1', '#b6bbbf', '#9da2a6'], { y: [0, 12], grad: 1.4, start: 0.3, paint: [mottle3(0.35, 5, 3), patches(S, [[[-3, 3, -1], 2.2, '#a89486', 0.6], [[3.4, -3, -1], 2, '#a89486', 0.6]])] });
const conus = solid(['#7a7875', '#646361', '#4e4e4d'], { y: [2, 10], grad: 1.4, start: 0.3 }), deep = solid(['#3d4245', '#2e3235'], { y: [2, 10] }), bolt = solid(['#f8fafa', '#eceff0'], { y: [0, 12] });
const dome = solid(['#7b8084', '#61666a', '#4e5357'], { y: [4, 8], grad: 1.6, start: 0.2 }), glint = solid(['#c9ced1', '#b9bec1'], { y: [4, 8] });
/** A round plate that looks along z: four bars crossing (an octagon), its front at z. */
const disc = (name, parent, [x, y], z, R, d, mat) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, e = [Math.cos(a) * R, Math.sin(a) * R], zz = z + d / 2 + i * 0.02; m.bar(name + i, parent, [x - e[0], y - e[1], zz], [x + e[0], y + e[1], zz], [Math.ceil(R * 0.828 - 0.1), d], mat, { ref: [0, 0, 1] }); } };
m.joint('leg_l', 'body', w(5.4, -4.6, 1));
m.bar('mount_l', 'leg_l', w(3.6, -4, 1), w(9, -5.6, 1), [3, 3], drum);
m.ring('hoop_l', 'leg_l', S, 5.8, 16, [1, 3], hoop, { axis: [0, 0, 1] });
m.ring('drum_l', 'leg_l', [S[0], S[1], S[2] + 3], 4.6, 12, [1, 6], drum, { axis: [0, 0, 1] });
disc('lid_l', 'leg_l', S, S[2] + 4.6, 4.7, 1, drum);
disc('face_l', 'leg_l', S, S[2] - 0.9, 5.5, 1, face);
disc('cone_l', 'leg_l', S, S[2] - 1.05, 3.4, 1, conus);
disc('deep_l', 'leg_l', S, S[2] - 1.2, 2.3, 1, deep);
for (const [k, r, z] of [['a', 1.55, 1.5], ['b', 1.3, 1.9]]) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, e = [Math.cos(a) * r, Math.sin(a) * r], zz = S[2] - z + i * 0.02; m.bar('dome' + k + '_l' + i, 'leg_l', [S[0] - e[0], S[1] - e[1], zz], [S[0] + e[0], S[1] + e[1], zz], [2, 1], dome, { ref: [0, 0, 1], over: 0.35, inflate: -0.35 }); }
for (const [x, y] of [[0, 4.4], [0, -4.4], [4.4, 0], [-4.4, 0]]) m.box('leg_l', [S[0] + x - 0.5, S[1] + y - 0.5, S[2] - 1.4], [1, 1, 1], bolt);
m.box('leg_l', [S[0] - 1.1, S[1] + 0.15, S[2] - 2.05], [1, 1, 1], glint);
m.mirror(/^leg_l/, s => s.replace('_l', '_r'));

// the hoops, and the arms that run up into their walls
const H = w(12.7, 12.6, -1.8), lean = 20 * Math.PI / 180, up = [0, Math.cos(lean), -Math.sin(lean)], fwd = [0, -Math.sin(lean), -Math.cos(lean)], RH = 7.3;
const band = solid(ramp, { y: [20, 30], grad: 1.4, start: 0.9, paint: [mottle3(0.4, 5, 3), rust(4), (p, n) => (dot(n, norm(sub(H, p))) > 0.6 ? { color: '#565d62', t: 1 } : 0)] });
const post = solid(ramp, { y: [20, 30], grad: 1.4, start: 0.9, paint: [mottle3(0.4, 5, 3), rust(4), patches(C, [[[-5.4, 4.6, -0.5], 2.4, RUST, 0.75]])] }), blue = solid(['#46b8e8', '#2b9fd2'], { y: [22, 28], glow: true });
m.joint('tent_0', 'body', w(5.4, 4, -0.6));
m.ring('band_l', 'tent_0', H, RH, 18, [1, 3], band, { axis: up, inflate: -0.1 });
// the arm: one flat blade in the plane of the wall plate of the hoop that stands 30 degrees in front of its inner end; the ball lies in
// this plane too, so the outer face of the arm runs on into the wall without a step. (s, v) = along the wall and up, from the middle of
// that plate. The bars along the edges are whole pixels long, so that no end sticks out of the curve
{
  const FACE = 7.6, DEEP = 1.9, plate = k => { const t = (30 + 20 * k) * RAD; return [add([Math.cos(t), 0, 0], scl(fwd, Math.sin(t))), add([-Math.sin(t), 0, 0], scl(fwd, Math.cos(t)))]; };
  const at = (s, v, d, k = 0) => { const [out, along] = plate(k); return add(H, add(scl(out, d), add(scl(along, s - k * 2.535), scl(up, v)))); }, out = plate(0)[0];
  const walk = (p, steps) => steps.reduce((l, [a, n]) => [...l, [l[l.length - 1][0] + Math.cos(a * RAD) * n, l[l.length - 1][1] + Math.sin(a * RAD) * n]], [p]);
  const inner = walk([-4, -9.7], [[80, 4], [74, 4]]), outer = walk([-1, -10], [[83, 3], [71, 3], [54, 2]]), P = [...inner, [-2.1, -1.2], [1.5, -1.2], ...outer.slice().reverse()], N = P.length;
  const inside = (u, v) => P.reduce((t, [x1, y1], i) => { const [x2, y2] = P[(i + 1) % N]; return (y1 > v) !== (y2 > v) && u < x1 + (v - y1) / (y2 - y1) * (x2 - x1) ? !t : t; }, false);
  m.bar('post_l', 'tent_0', at(-1, -10.2, FACE - DEEP / 2 - 0.02), at(-1, -1.2, FACE - DEEP / 2 - 0.02), [8, 2], post, { ref: out, inflate: -0.07, mask: (f, px, py, w, h) => (f === 'north' || f === 'south') && [[0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95]].every(([a, b]) => inside(-1 + px + a - w / 2, -1.25 - py - b)) });
  for (const [k, row, q] of [['i', inner, 1], ['o', outer, -1]]) for (let i = 0; i + 1 < row.length; i++) {
    const [a, b] = [row[i], row[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [q * (b[1] - a[1]) / l, -q * (b[0] - a[0]) / l], on = t => at(t[0] + n[0] * DEEP / 2, t[1] + n[1] * DEEP / 2, FACE - DEEP / 2);
    m.bar('post_l_' + k + i, 'tent_0', on(a), on(b), [2, 2], post, { ref: out, inflate: -0.05 });
  }
  // both edges go on as thin webs in the planes of the next plates and end in the lower rim of the hoop
  [[1, 1.85, -2.35, 25, 2], [2, 3.7, -1.6, 7, 3], [-1, -2.3, -2.2, 157, 2]].forEach(([k, s, v, dir, l], i) => { const c = Math.cos(dir * RAD), d = Math.sin(dir * RAD), q = Math.sign(c) * 0.48, on = t => at(s + c * t - d * q, v + d * t + c * q, FACE - 0.55, k); m.bar('web_l' + i, 'tent_0', on(0), on(l), [1, 1], post, { ref: plate(k)[0], inflate: -0.02 }); });
}
for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, side = [1, 0, 0], e = add(scl(side, Math.cos(a) * 1.6), scl(fwd, Math.sin(a) * 1.6)); m.bar('blue_l' + i, 'tent_0', sub(H, e), add(H, e), [2, 1], blue, { ref: up, over: 0.3, inflate: -0.35 }); }
m.mirror(/^tent_0/, s => (s === 'tent_0' ? 'tent_1' : s.replace('_l', '_r')));

module.exports = { noisebot: m.done() };
