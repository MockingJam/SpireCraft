// The Forgotten (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 24 px tall, 31.6 px wide:
//   * a floating stone mask, much wider than high (1.32 : 1): almost all of it is two huge round eye bulges side by side
//     (each about 13 wide, 14 high), closed lids like balls in them (9.5 across) behind a dark ring;
//   * a thin dark line across every lid, dropping from the outer side to the nose: a tired, cross look;
//   * a narrow nose between them (y 6-13), brownish at the tip, two slit nostrils; the muzzle grows out of the face under it,
//     with a short dark mouth, corners down, then a grooved chin and two stone tips beside it down to y 0;
//   * on the forehead a shield with three sunken petals between two raised edges, and on top of that a three-lobed knob with
//     three oval holes (y 20-24);
//   * the hollow shell behind is broken open in three places, each with a bar across: left of the shield, right of it and at
//     the upper right side; pale smoke curls out of them;
//   * plain grey stone, brownish patches, small dots of yellow-green lichen along the grooves.
// Built 1.5 times as large (24 px per block) so that lids, mouth and knob have enough pixels.
// Bones the animation moves (scripted, hovering): body, head (the whole mask turns to look), tent_0..2 (the smoke).
const { model, solid, mottle3, noise3, hash3, smooth, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const K = 1.5, RAD = Math.PI / 180, S = p => scl(p, K), I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const T3 = q => [0, 1, 2].map(i => q.map(r => r[i])), app = (Q, v) => Q.map(r => dot(r, v)), mid = (a, b) => scl(add(a, b), 0.5);
const m = model();

/** A slab whose outer face runs from A to B (its middle line), `w` wide (fractions allowed), `d` deep, looking along `out`. */
function slab(name, parent, A, B, w, d, out, mat, over = 0.3) {
  const y = norm(sub(B, A)), z = norm(sub(out, scl(y, dot(out, y)))), l = len(sub(B, A)) + 2 * over, W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.45, (w - W) / 2), N = Math.max(1, Math.round(l - 2 * g));
  return m._put(m._add(name, parent, A, T3([cross(y, z), y, z])), [-W / 2, (len(sub(B, A)) - N) / 2, -g - d], [W, N, d], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
}
/** A round skin of slabs through oval levels [centre, half width, half depth], n slabs round; O, Q: its place and turn; warp(angle, level): the radius there. */
function loft(name, parent, L, n, d, mat, { O = [0, 0, 0], Q = I3, turn = 0, over = 0.05, more = 0, fit = 0.3, skip = () => false, warp = () => 1 } = {}) {
  const h = Math.PI / n, at = (i, a) => { const [c, rx, rz] = L[i], f = warp(a, i); return add(O, app(Q, [c[0] + f * rx * Math.sin(a), c[1], c[2] - f * rz * Math.cos(a)])); }, mc = i => add(O, app(Q, L[i][0]));
  for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < n; k++) {
    if (skip(i, k)) continue;
    const a = (k + turn) * 2 * h, p = [at(i, a - h), at(i, a + h), at(i + 1, a - h), at(i + 1, a + h)], A = mid(p[0], p[1]), B = mid(p[2], p[3]);
    let out = norm(cross(add(sub(p[1], p[0]), sub(p[3], p[2])), sub(B, A)));
    if (dot(out, sub(mid(A, B), mid(mc(i), mc(i + 1)))) < 0) out = scl(out, -1);
    const w1 = len(sub(p[1], p[0])), w2 = len(sub(p[3], p[2]));
    slab(name + '_' + i + '_' + k, parent, A, B, (w1 + w2) * (1 - fit) / 2 + Math.max(w1, w2) * fit + more, d, out, mat, over);
  }
}
/** The z at which a straight look from the front at (x, y) meets what is built so far. */
function front(x, y) {
  let best = 1e9;
  for (const e of Object.values(m.map)) for (const c of e.bone.cubes) {
    const q = T3(e.Q), o = app(q, sub([x, y, -200], e.P)), v = app(q, [0, 0, 1]), g = c.inflate || 0, lo = sub(c.from, e.bone.pivot);
    let t0 = -1e9, t1 = 1e9;
    for (let i = 0; i < 3; i++) {
      const a = lo[i] - g, b = lo[i] + c.size[i] + g;
      if (Math.abs(v[i]) < 1e-9) { if (o[i] < a || o[i] > b) t1 = -1e9; continue; }
      const s = (a - o[i]) / v[i], t = (b - o[i]) / v[i]; t0 = Math.max(t0, Math.min(s, t)); t1 = Math.min(t1, Math.max(s, t));
    }
    if (t0 <= t1) best = Math.min(best, t0 - 200);
  }
  return best;
}

// ---- stone and lichen (the painter lifts walls by a sixth and faces that look down by more: no channel above 220)
const even = (p, n) => (n[1] > 0 ? 0.7 : -0.6) * Math.abs(n[1]);            // takes some of the game's light out again: the facets stay soft
const brown = (seed, amount) => p => { const t = smooth((noise3(p, 7, seed) - 0.56) / 0.2) * amount; return t > 0.03 ? { color: '#a8917f', t } : 0; };
/** Distance from p to the line a-b, all in pixels of the art, seen from the front. */
const off = (p, a, b) => { const v = [b[0] - a[0], b[1] - a[1]], q = [p[0] / K - a[0], p[1] / K - a[1]], t = Math.max(0, Math.min(1, (q[0] * v[0] + q[1] * v[1]) / (v[0] ** 2 + v[1] ** 2))); return Math.hypot(q[0] - v[0] * t, q[1] - v[1] * t); };
const rimOf = p => Math.hypot(Math.abs(p[0]) / K - 8.8, p[1] / K - 10);          // from the middle of an eye
/** Where lichen grows: along the left edge of the shield, round the right foot of the knob, at the inner end of the lid lines, along the lower edge of the bulges. */
const grows = p => { const x = p[0] / K, y = p[1] / K, near = (d, r) => Math.max(0, 1 - d / r), r = rimOf(p); return p[2] > 1 ? 0 : Math.max(near(off(p, [-1.9, 14], [-3.4, 20]), 0.8), near(off(p, [2.6, 18.4], [4.2, 21]), 1.3), near(off(p, [-4.3, 7.4], [-6.4, 9]), 1.1), near(off(p, [4.3, 7.4], [6, 8.8]), 1.1), y < 6 && Math.abs(x) > 4 ? near(Math.abs(r - 6.7), 0.8) * 0.45 : 0); };
const lichen = p => (hash3(Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2] / 3), 5) < 0.42 * Math.min(1, 1.6 * grows(p)) ? { color: '#aebb34', t: 0.75 } : 0);
const olive = p => { const r = rimOf(p), y = p[1] / K, t = Math.max(Math.min(1, 1.5 * grows(p)) * 0.3, y < 7.5 && r < 5.4 ? smooth((r - 3.8) / 1.3) * 0.26 : 0, p[0] > 13.5 * K ? smooth(1 - Math.abs(y - 8) / 2) * 0.4 : 0); return t > 0.03 ? { color: '#9a9f62', t } : 0; };
const spots = [olive, lichen];
const stone = solid(['#c6c6c3', '#b3b2af', '#9e9c99', '#888581'], { y: [0, 22 * K], grad: 1.4, start: 0.6, paint: [mottle3(0.6, 6, 3), even, brown(4, 0.4), ...spots] });
const shell = solid(['#c0bfbc', '#adaba8', '#979592', '#827f7b'], { y: [0, 22 * K], grad: 1.4, start: 0.6, paint: [mottle3(0.7, 6, 9), even, brown(12, 0.4), ...spots] });
const lid = solid(['#d2d2d1', '#c3c2c0', '#a8a6a3', '#8e8b86'], { y: [5 * K, 15 * K], grad: 1.3, start: 0.1, paint: [(p, n) => 3 * Math.max(0, 0.95 + n[2]) * (n[1] > 0 ? 1 : 0.2), mottle3(0.6, 5, 2), even, brown(41, 0.3), ...spots] });
const sunk = solid(['#a6a4a1', '#94928f', '#807e7b'], { y: [0, 22 * K], grad: 1.6, paint: [mottle3(0.5, 4, 6), even] });
const nose = solid(['#bab8b4', '#aeaca8', '#9e9b97'], { y: [5 * K, 14 * K], grad: 1, start: 0.4, paint: [mottle3(0.4, 4, 5), even, p => { const t = smooth((10.4 * K - p[1]) / (3 * K)) * 0.8; return t > 0.03 ? { color: '#ab9284', t } : 0; }] });
const tipL = solid(['#a59a93', '#978b84', '#887c76'], { y: [0, 6 * K], grad: 1.4, start: 0.3, paint: [mottle3(0.5, 4, 5), even] }), tipR = solid(['#a2a09d', '#94928f', '#858380'], { y: [0, 6 * K], grad: 1.4, start: 0.3, paint: [mottle3(0.5, 4, 5), even, ...spots] });
const flank = solid(['#c2c0bd', '#b6b4b1', '#a8a6a3'], { y: [5 * K, 14 * K], grad: 1, start: 0.2, paint: [mottle3(0.4, 5, 5), even, p => { const t = smooth((2.2 - Math.abs(p[0]) / K) / 1) * 0.5; return t > 0.03 ? { color: '#8c8a87', t } : 0; }] });
const browM = solid(['#b2aaa3', '#a59c95', '#968d86'], { y: [13 * K, 19 * K], grad: 0.8, start: 0.3, paint: [mottle3(0.6, 5, 7), even, brown(17, 0.5), lichen] });
const edge = solid(['#c8c8b8', '#babaa8'], { y: [13 * K, 20 * K], paint: [mottle3(0.5, 4, 5), ...spots] });
const groove = solid(['#4a4845', '#383633'], { y: [0, 22 * K] }), soft = solid(['#8e8c89', '#807e7a'], { y: [0, 22 * K] }), hollow = solid(['#3a3b3a', '#323332', '#2c2c2b'], { y: [4 * K, 20 * K] }), bar = solid(['#94928f', '#868481'], { y: [12 * K, 20 * K], paint: mottle3(0.5, 3, 2) });
const smoke = solid(['#d6d6d4', '#c2c2c0', '#adadab'], { y: [16 * K, 26 * K], alpha: 110, paint: mottle3(0.6, 4, 2) });

m.joint('body', null, S([0, 10, 0]));
m.joint('head', 'body', S([0, 10, 0]));

// ---- the shell: rings round the front-back axis, from the edge of the mask to a flat cap; broken open in three places
const RING = (z, rx, ry) => [[0, z * K, 0], rx * K, ry * K], AXIS = T3([[1, 0, 0], [0, 0, 1], [0, -1, 0]]), C0 = S([0, 10.6, 0]), N = 18;   // angle 0 = up, then toward +x
const bulge = a => 1 + 0.06 * smooth(1.2 - Math.abs(a / RAD - 98) / 42);        // the art is wider on the right
const gone = (i, k) => (i < 2 && (k === 1 || k === 3)) || (i === 0 && k === 17);
loft('shell', 'head', [RING(-2.2, 15.2, 8.5), RING(0.3, 16.3, 8.9), RING(2.8, 15.4, 8.3), RING(4.9, 13, 7.1), RING(6.1, 9.8, 5.4)], N, 3, shell, { O: C0, Q: AXIS, more: 0.1, over: 0, fit: 0.15, skip: gone, warp: bulge });
// the holes are broken, not cut: slanting pieces of stone over their corners
const rim0 = [RING(-2.2, 15.2, 8.5), RING(0.3, 16.3, 8.9), RING(2.8, 15.4, 8.3)], edgeAt = (i, a) => { const [c, rx, rz] = rim0[i], f = bulge(a, i); return add(C0, app(AXIS, [f * rx * Math.sin(a), c[1], -f * rz * Math.cos(a)])); };
const chip = (n, a, b, i, j, u, v) => { const k = Math.PI / N, P = edgeAt(i, a * k), A = add(scl(P, 1 - u), scl(edgeAt(i, b * k), u)), B = add(scl(P, 1 - v), scl(edgeAt(j, a * k), v)), c = mid(A, B), y = norm(sub(B, A)), o = norm([c[0] / 2.6, c[1] - C0[1], 0]), t = norm(sub(sub(P, c), scl(y, dot(sub(P, c), y)))); slab(n, 'head', add(A, scl(t, 0.7)), add(B, scl(t, 0.7)), 1.8, 3, o, shell, 0.3); };
chip('chip1', 3, 1, 2, 0, 0.5, 0.25); chip('chip2', 5, 7, 0, 2, 0.45, 0.3); chip('chip3', 7, 5, 2, 0, 0.5, 0.35); chip('chip5', 33, 35, 0, 1, 0.3, 0.35);
for (const [w, h, i] of [[29, 6, 0], [26, 10, 1], [20, 13, 2], [11, 16, 3]]) m.box('head', [-w / 2, 10.6 * K - h / 2, 6.15 * K - 3 - i * 0.03], [w, h, 3], shell);
// the core: stone behind the skin, black behind the holes
for (const [w, h, d, z] of [[40, 10, 3, 0.8], [32, 17, 3, 0.8], [20, 22, 3, 0.8], [32, 8, 3, 3.6], [24, 14, 3, 3.6], [14, 18, 3, 3.6]]) m.box('head', [-w / 2, 10.6 * K - h / 2, z], [w, h, d], shell);
for (const [x, y, z, w, h, d] of [[-12, 20, -2.2, 9, 7, 3], [3, 21, -2.4, 7, 6, 3], [15, 17, -2, 6, 6, 6]]) m.box('head', [x, y, z], [w, h, d], hollow);
for (const [w, h, y] of [[14, 14, 6], [22, 8, 6]]) m.box('head', [-w / 2, y, -5], [w, h, 6], stone);

// ---- the eyes: a bulge, a dark ring, the lid ball, the line across it. The bulges are flattened where the holes are
for (const s of [-1, 1]) {
  const n = s < 0 ? 'eye_l' : 'eye_r', g = 12 * RAD, c = Math.cos(g), sn = Math.sin(g), X = [-s * c, 0, -sn], F = [s * sn, 0, -c], Q = T3([X, F, [0, 1, 0]]), O = S([s * 8.8, 10, -3]);   // local x runs toward the nose
  const at = (x, h, y) => add(O, app(Q, [x, h, y])), ov = (h, rx, ry) => [[0, h * K, 0], rx * K, ry * K];
  // the loft's angle: 0 = down, 90 = toward the nose, 180 = up, 270 = outward
  const dent = (a, mid0, wide, k) => { const d = Math.abs(((a / RAD - mid0) % 360 + 540) % 360 - 180); return k * smooth(1 - d / wide); }, warp = (a, i) => 1 - (i < 2 ? dent(a, 138, 52, 0.15) + (s > 0 ? dent(a, 236, 40, 0.13) : 0) : 0);
  m.joint(n, 'head', O);
  loft(n + '_a', n, [ov(-5.4, 7, 6.9), ov(-1.6, 7.2, 7.4), ov(1, 5.6, 5.5)], 16, 3, stone, { O, Q, more: 0.35, over: 0.15, warp });
  for (const [w, h, i] of [[15, 8, 0], [12, 12, 1], [7, 15, 2]]) slab(n + '_f' + i, n, at(0, 0.7 - i * 0.02, -h / 2), at(0, 0.7 - i * 0.02, h / 2), w, 2, F, groove, 0);
  const E = norm(add(F, [0, 0.16, 0])), QE = T3([X, E, norm(cross(X, E))]), se = Math.sign(cross(X, E)[1]), al = (x, h, y) => add(O, app(QE, [x, h + 0.3, y * se]));   // the lid looks up a little, so that it catches the light
  const RX = 5.15 * K, RY = 4.95 * K, H = 3 * K, up = r => 0.6 * K + H * Math.sqrt(Math.max(0, 1 - r * r)), l = r => [[0, up(r), 0], r * RX, r * RY];
  loft(n + '_b', n, [l(0.99), l(0.9), l(0.7), l(0.42)], 14, 3, lid, { O: al(0, 0, 0), Q: QE, more: 0.3, over: 0.1 });
  for (let i = 0; i < 4; i++) { const r = 0.45 * RX, u = Math.sin(i * Math.PI / 4) * r, v = Math.cos(i * Math.PI / 4) * r, h = up(0.4) - i * 0.02; slab(n + '_c' + i, n, al(-u, h, -v), al(u, h, v), r * 0.84, 3, E, lid, 0); }   // an eight-sided flat cap
  const line = [-0.93, -0.7, -0.4, 0, 0.4, 0.7, 0.93].map(t => { const v = -0.52 * t - 0.04 + 0.1 * (1 - t * t); return al(t * RX * 0.92, Math.min(up(0.38), up(Math.min(0.98, Math.hypot(t * 0.92, v)))) + 0.25, v * RY); });
  for (let i = 0; i + 1 < line.length; i++) slab(n + '_s' + i, n, line[i], line[i + 1], 0.6, 1, E, groove, 0.15);
}

// ---- the shield on the forehead and the knob on top
const P0 = S([0, 13, -6.4]), P1 = S([0, 20.4, -1.6]), lean = norm(sub(P1, P0)), OUT = norm([0, lean[2], -lean[1]]);
const sh = (x, t, k = 0) => add(add(add(P0, scl(sub(P1, P0), t)), [x * K, 0, 0]), scl(OUT, k));
slab('shield', 'head', sh(0, 0), sh(0, 1), 4 * K, 4, OUT, stone, 0);
for (const s of [-1, 1]) {
  slab('shield' + (s + 1), 'head', sh(s * 1.1, 0, -0.05), sh(s * 3.4, 1, -0.05), 2.8 * K, 4, OUT, stone, 0);   // their outer edges are the outline
  const q = s < 0 ? 0 : 1; m.taper('edge' + (s + 1), 'head', [S([s * 2.4, 13.6, -6]), S([s * 4, 16.6, -4.1]), S([s * 5.8, 19.4, -2.1])].map(v => sub(v, scl(OUT, q))), s < 0 ? [1.3, 3] : [1, 3], s < 0 ? [1, 2] : [0.8, 2], s < 0 ? edge : stone, { parts: 3, ref: OUT });
}
for (const [i, x0, x1, t0, t1, w] of [[0, 0, 0, 0.22, 0.76, 1.5], [1, -1.75, -2.9, 0.34, 0.84, 1.4], [2, 1.75, 2.9, 0.34, 0.84, 1.4]]) for (const [n, mat, g, k] of [['groove', soft, 0.8, 0.12], ['petal', sunk, 0, 0.25]]) {
  const at = t => sh(x0 + (x1 - x0) * (t - t0) / (t1 - t0), t, k);
  slab(n + i, 'head', at(t0 - g * 0.03), at(t1 + g * 0.03), w * K + g, 1, OUT, mat, 0); slab(n + i + 'n', 'head', at(t0 - 0.05 - g * 0.03), at(t1 + 0.05 + g * 0.03), w * K - 1 + g, 1, OUT, mat, 0);
}
/** A round lobe: crossing boxes make an eight-sided disc of one thickness; an upright oval hole in front and behind. */
const well = solid(['#7c7b78', '#6c6b68'], { y: [30, 36] });
const lobe = (n, [x, y, z], r, tilt, d) => {
  const c = S([x, y, z]), T = tilt * RAD, U = [Math.sin(T), Math.cos(T), 0];
  for (let i = 0; i < 4; i++) { m.tilt(n + '_' + i, 'head', c, [2 * r, Math.max(1, Math.round(r * 0.84)), d], [0, 0, i * 45], stone, { inflate: -0.02 * i }); }
  for (const s of [-1, 1]) {
    const at = (v, o) => add(add(c, scl(U, v)), [0, 0, s * (d / 2 + o)]), b = r > 2 ? 1 : 0.85, F = [0, 0, s], q = n + (s < 0 ? '_h' : '_b');
    slab(q + '0', 'head', at(-0.75 * b, 0.06), at(0.75 * b, 0.06), 1.7 * b, 1, F, groove, 0); slab(q + '1', 'head', at(-1.2 * b, 0.05), at(1.2 * b, 0.05), 1.1 * b, 1, F, groove, 0);
    slab(q + '2', 'head', at(-0.55 * b, 0.12), at(0.55 * b, 0.12), 1.05 * b, 1, F, well, 0); slab(q + '3', 'head', at(-0.85 * b, 0.11), at(0.85 * b, 0.11), 0.6 * b, 1, F, well, 0);
  }
};
m.tilt('knob', 'head', S([0, 20.2, -1]), [10, 5, 4], [0, 0, 0], stone, { inflate: -0.05 });
for (const s of [-1, 1]) m.tilt('knob' + (s + 1), 'head', S([s * 1.6, 21, -1]), [4, 3, 4], [0, 0, s * 30], stone, { inflate: -0.08 });   // the lobes grow into one another
lobe('lobe_m', [0, 22, -1], 3, 0, 5); lobe('lobe_a', [-2.9, 20.7, -1], 2, -28, 4); lobe('lobe_b', [2.9, 20.7, -1], 2, 28, 4);

// ---- nose, muzzle, chin
const lv = (y, rx, rz, z) => [S([0, y, z]), rx * K, rz * K], back = (i, k) => k > 2 && k < 6;
loft('nose', 'head', [lv(14, 0.8, 1, -5.1), lv(10.6, 1.15, 1.5, -5.4), lv(8, 1.7, 1.9, -5.7), lv(6.8, 1.6, 1.8, -5.8), lv(6.1, 0.9, 1.1, -5.7)], 9, 2, nose, { more: 0.3, over: 0.2, skip: back });
m.box('head', [-1.5, 9.4, -9.8], [3, 5, 6], nose, { inflate: 0.15 }); m.box('head', [-1, 14, -8.4], [2, 7, 4], nose);
for (const s of [-1, 1]) { const a = [s * 0.95, 6.75 * K, 0], b = [s * 0.7, 7.6 * K, 0]; a[2] = front(a[0], a[1]) - 0.1; b[2] = front(b[0], b[1]) - 0.1; slab('nostril' + (s + 1), 'head', a, b, 0.55, 1, [s * 0.2, 0, -1], groove, 0); }
loft('muzzle', 'head', [lv(7.2, 1.9, 2.2, -4.4), lv(5.6, 2.5, 2.6, -4.7), lv(3.6, 3, 2.9, -4.8), lv(1.6, 2.7, 2.5, -4.7), lv(0.1, 1.8, 1.7, -4.5)], 10, 3, stone, { more: 0.2, over: 0.2 });
m.box('head', [-2.5, 0.4, -9.4], [5, 9, 6], stone);
for (const s of [-1, 1]) {
  m.taper('cheek' + (s + 1), 'head', [S([s * 1.6, 5.7, -3.6]), S([s * 3, 5.2, -3.3]), S([s * 5, 3.9, -2.4])], [4.6, 5], [4, 4], flank, { parts: 3, ref: [0, 0, 1] });
  // a blunt stone corner beside the chin, one mass with the muzzle
  loft('flap' + (s + 1), 'head', [[S([s * 2.5, 5.6, -3.6]), 2 * K, 2 * K], [S([s * 3.1, 3, -3.9]), 1.7 * K, 1.7 * K], [S([s * 3, 1, -4.2]), 0.8 * K, 0.8 * K]], 8, 3, s < 0 ? tipL : tipR, { more: 0.25, over: 0.1 });
  m.box('head', [s * 4.5 - 1, 1.2, -7.3], [2, 3, 2], s < 0 ? tipL : tipR);
  // the stone between nose and eye bulge
  slab('side' + (s + 1), 'head', S([s * 2.5, 5.8, -5]), S([s * 2.4, 13.6, -4.9]), 3.4 * K, 3, [s * 0.22, 0, -1], flank, 0);
}
m.box('head', [-5, 2.6, -7], [10, 6, 5], stone);
const lip = (x, y, k) => [x * K, y * K, front(x * K, y * K) + k];
const M = [[-1.3, 4], [-0.65, 4.3], [0.65, 4.3], [1.3, 4]].map(([x, y]) => [x * K, y * K, front(0, 4 * K) - 0.2]);
for (let i = 0; i < 3; i++) slab('mouth' + i, 'head', M[i], M[i + 1], 0.75, 1, [0, 0, -1], groove, 0.15);
for (const s of [-1, 1]) m.taper('chin_g' + (s + 1), 'head', [lip(s * 1.15, 2.7, 0.4), lip(s * 1.05, 1.7, 0.4), lip(s * 0.9, 0.6, 0.4)], [1, 1], [0.6, 1], soft, { parts: 2, ref: [0, 0, -1] });

// the heavy ridge over the right eye
m.taper('brow', 'head', [[2.8, 13.4, -4.7], [5.6, 15.3, -3.5], [8.2, 17.1, -2.3], [10.4, 17.8, -1.2], [13, 15.9, 0.8]].map(S), [1.4, 3], [3.4, 3], browM, { parts: 7, ref: [0, 0.35, -1], ease: 0.8 });
// a bar left standing across each hole, thicker where it runs into the stone
for (const [n, a, b] of [['bar_a', [-7, 15.6, -2], [-6.2, 18.8, -1.6]], ['bar_b', [6.4, 15.8, -2.2], [6.8, 19, -1.4]], ['bar_c', [15.2, 13.4, -0.4], [12.8, 16.6, 0.4]]]) { const c = mid(S(a), S(b)); m.taper(n, 'head', [S(a), c], 2, 0.9, bar, { parts: 3 }); m.taper(n + 't', 'head', [S(b), c], 2, 0.9, bar, { parts: 3 }); }

// ---- smoke out of the holes
const wisp = (i, pts, w) => { m.joint('tent_' + i, 'head', S(pts[0])); m.taper('smoke' + i, 'tent_' + i, pts.map(S), [w, 1], [1, 1], smoke, { parts: 9, ref: [0, 0, 1] }); };
wisp(0, [[-6, 17.2, -0.4], [-8, 19.6, 0.6], [-8.8, 22, 1], [-7, 23.8, 1], [-5, 23.6, 1]], 2.8);
wisp(1, [[5.2, 17.6, 0], [6.4, 20, 1], [5.6, 21.6, 1.4], [7.6, 23.8, 1.6], [9.6, 24, 1.6]], 2.8);
wisp(2, [[13, 15, 0.4], [14.2, 16.8, 0.8], [13, 18.4, 1], [14.2, 20.2, 1], [16, 20.4, 1]], 2.8);

module.exports = { the_forgotten: m.done({ render: 'translucent' }) };
