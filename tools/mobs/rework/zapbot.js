// Zapbot (Act 3, Glory; one of the four bots of the Fabricator) - rebuilt from the STS2 art, 2026-12-28. Read off the art at
// 24 px tall, 25 px wide (built 1.6 times as large; the drawing shows it from the front, turned a little to its right):
//   * two big jagged bat wings of gold sheet metal, raised high over the ball: a narrow root, a sharp inner corner, one long
//     tip up and out, two more points below it with curved bays between, a crease across; bright gold outside the crease, darker inside;
//   * a round golden ball, 9 px across, more than a third of the height, with one seam over the crown and a raised arch-shaped rim;
//   * in the arch a grey visor with a round top that runs from the front down under the ball; a salmon-pink triangle on it that
//     glows, one corner pointing to the side like a "play" sign;
//   * two grey cables out of the flanks, a pale brass cone on each, under it a cyan glowing ball, under that a thin brass spike;
//   * a thin cyan zigzag of electricity between the two glowing balls.
// Bones the animation moves (SpireMobModel.scripted, hovering): body, wing_l, wing_r (they flap about their roots).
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

/** A plate of any outline in one plane (the first three points give it): a cut-out sheet, its stepped border hidden under straight strips along the outline. */
function panel(m, name, parent, pts, mat) {
  const o = pts[0], y = norm(sub(pts[1], o)), k = sub(pts[2], o), Y = norm(sub(k, scl(y, dot(k, y)))), z = cross(y, Y), P = pts.map(q => [dot(sub(q, o), y), dot(sub(q, o), Y)]), N = P.length;
  const lo = [0, 1].map(i => Math.min(...P.map(q => q[i]))), W = [0, 1].map(i => Math.max(1, Math.ceil(Math.max(...P.map(q => q[i])) - lo[i])));
  const inside = (u, v) => P.reduce((t, [x1, y1], i) => { const [x2, y2] = P[(i + 1) % N]; return (y1 > v) !== (y2 > v) && u < x1 + (v - y1) / (y2 - y1) * (x2 - x1) ? !t : t; }, false);
  const gap = (u, v) => Math.min(...P.map(([x1, y1], i) => { const [x2, y2] = P[(i + 1) % N], a = x2 - x1, b = y2 - y1, t = clamp(((u - x1) * a + (v - y1) * b) / (a * a + b * b)); return Math.hypot(u - x1 - a * t, v - y1 - b * t); }));
  const mid = add(add(o, scl(y, lo[0] + W[0] / 2)), scl(Y, lo[1])), turn = Math.sign(P.reduce((s, [x1, y1], i) => { const [x2, y2] = P[(i + 1) % N]; return s + x1 * y2 - x2 * y1; }, 0));
  m.bar(name, parent, mid, add(mid, scl(Y, W[1])), [W[0], 1], mat, { ref: z, inflate: -0.35, mask: (f, px, py, w, h) => { const u = lo[0] + px + 0.5, v = lo[1] + h - py - 0.5; return (f === 'north' || f === 'south') && inside(u, v) && gap(u, v) > 0.55; } });
  // the strips: a wide one whose ends stay clear of the sharp corners, and a thin one that runs into them
  const angle = i => { const [x0, y0] = P[(i + N - 1) % N], [x1, y1] = P[i], [x2, y2] = P[(i + 1) % N], a = Math.atan2(y0 - y1, x0 - x1) - Math.atan2(y2 - y1, x2 - x1); return ((turn * a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); };
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % N], e = norm(sub(b, a)), inn = scl(cross(z, e), turn), l = len(sub(b, a)), cut = (u, k) => (k < Math.PI / 2 ? u / Math.tan(k) : k > Math.PI ? -0.35 : 0);
    for (const [q, u, W] of [['', 1.5, 2], ['s', 0.9, 1], ['t', 0.4, 1]]) {
      const from = cut(u, angle(i)), to = l - cut(u, angle((i + 1) % N)), g = (u - W) / 2, n = Math.max(1, Math.round(to - from - 2 * g)), c = add(add(a, scl(e, (from + to) / 2)), scl(inn, u / 2)); if (to - from < 0.4) continue;
      m.bar(`${name}_e${i}${q}`, parent, sub(c, scl(e, n / 2)), add(c, scl(e, n / 2)), [W, 1], mat, { ref: z, inflate: g });
    }
  });
}

const C = [0, 18.4, 0];
const dirt = patches(C, [[[7, 1, 1], 4, '#8a5416', 0.6], [[4.5, 5.2, -1], 2.4, '#b06f1c', 0.5], [[-6, 2.5, -3], 2.2, '#b87a22', 0.5], [[-3, 2, 7], 3.5, '#a5691c', 0.45]]);
const gold = solid(['#fdbf3c', '#f6ac2e', '#e39524', '#c27a1f', '#9c601a'], { y: [11, 26], grad: 2.2, start: 0.3, paint: [mottle3(0.45, 6, 4), dirt, orbPaint(C, ['#a3aaae', '#8f969b', '#737a7f', '#5b6267'])] });
const rim = solid(['#ffca44', '#fdb634', '#e89c29', '#c67e1e'], { y: [11, 24], grad: 2, start: 0.2 }), seam = solid(['#c9801c', '#a96614'], { y: [11, 26] });
const mark = solid(['#ffa582', '#ffa07c'], { y: [16, 21], glow: true }), line = solid(['#454b50', '#383e43'], { y: [11, 21] });
// the front of a wing gets less of the game light than its back: lighter colours there; darker inside the crease
const lit = (p, n) => (n[2] < 0 ? -1.2 : 0.3);
const outer = solid(['#ffc23c', '#ffb02c', '#f39e25', '#dc8c1f', '#b9751c'], { y: [22, 38], grad: 1.9, start: 1.2, paint: [mottle3(0.7, 6, 9), lit] });
const inner = solid(['#d99a34', '#c6892d', '#ae7527', '#906020'], { y: [20, 34], grad: 1.4, start: 1.2, paint: [mottle3(0.5, 5, 9), lit] });
const crease = solid(['#ffcf5c', '#f3b542'], { y: [24, 34] });
const cable = solid(['#7f858b', '#666c72', '#4b5056'], { y: [10, 18] });
const brass = solid(['#efe08c', '#dccb70', '#bfab54', '#988340'], { y: [0, 12], grad: 1.4, start: 0.5, paint: p => (p[0] + p[2] * 0.8 > 6.2 ? 0.8 : -0.3) });
const spark = solid(['#a6fbff', '#49f3fe', '#38dcf2'], { y: [2, 8], glow: true }), bolt = solid(['#8fe9fb', '#6fd0e6'], { y: [2, 8], glow: true });

const m = model();
m.joint('body', null, C);
orb(m, 'body', C, gold, { rim, seam, mark, line });

// the wings: points as x (out), y from the middle of the ball; both panels lean back a little, the outer one more (the crease)
const slope = (x, y) => -1 + 0.13 * (y - 3) + 0.27 * Math.max(0, ((x - 6.7) * 5.65 + (y - 13.9) * 5.7) / 8.03);
const w = (x, y, z = slope(x, y)) => [C[0] - x, C[1] + y, C[2] + z];
const top = w(6.7, 13.9), tip = w(20, 18.5), s1 = w(17, 15.2), s1b = w(16.2, 13.6), p2 = w(17, 11.4), s2 = w(14.5, 11.9), s2b = w(12.8, 10.5), p3 = w(12.4, 7.9);
m.joint('wing_l', 'body', w(5.4, 4.2));
panel(m, 'sheet_la', 'wing_l', [tip, top, p3, s2b, s2, p2, s1b, s1], outer);
panel(m, 'sheet_lb', 'wing_l', [p3, top, w(7, 10.6), w(6.6, 7.4), w(5, 4.9), w(3.9, 3.4), w(5.4, 2.4), w(6.6, 3.6)], inner);
m.taper('crease_l', 'wing_l', [add(top, [-0.5, -0.5, 0]), add(p3, [0.5, 0.5, 0])], 0.45, 0.6, crease, { parts: 1 });

// cables, cones, glowing balls, spikes
m.taper('cable_l', 'body', [w(5.9, -1.4, 0), w(7.5, -2.4, 0), w(7.7, -4.6, 0), w(6.7, -7, 0)], 1.1, 1.1, cable, { parts: 7 });
cone(m, 'cone_l', 'body', w(6.6, -6.4, 0), w(6, -11.5, 0), 1.5, 4.5, brass, { sides: 8, parts: 3 });
m.bar('spark_stem_l', 'body', w(6.3, -8.5, 0), w(5.8, -12.4, 0), [1, 1], brass);
m.ball('spark_l', 'body', w(5.8, -12.9, 0), [3, 3, 3], spark, { cut: 1, inflate: 0.12 });
cone(m, 'spike_l', 'body', w(5.6, -14.1, 0), w(4.9, -18.4, 0), 2.4, 0.2, brass, { parts: 3 });
m.mirror(/^(wing_l|cable_l|cone_l|spark_l|spike_l)/, s => s.replace('_l', '_r'));
const zig = [[-4.6, 0], [-3.2, 0.9], [-3.5, -0.6], [-1.5, 1.1], [-1.8, -0.9], [0.6, 1.4], [-0.2, -1], [1.8, 0.5], [2.8, -0.4], [3.2, 0.6], [4.6, 0]];
for (let i = 0; i + 1 < zig.length; i++) m.taper('bolt' + i, 'body', [zig[i], zig[i + 1]].map(([x, y]) => [x, C[1] - 13 + y, 0]), 0.35, 0.35, bolt, { parts: 1 });

module.exports = { zapbot: m.done() };
