// Soul Nexus (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 58 px tall, the plant turned 30
// degrees, seen level:
//   * ONE huge eyeball, 17 px across, on top of a plant: pale pink, veined and marbled, a ragged bright red iris (10 px)
//     looking straight ahead with a thin black slit;
//   * it lies in a cup of purple arms that grow out of the stem and close round it left and right, studded with pods;
//   * behind it a torn crown of flat purple shards, the longest straight up, pale at the tips and red-hot at the edges;
//   * a slender twisted stem that thins out below into a curled wisp - no roots, no pot, it floats;
//   * eight curling tentacles with swollen, rounded ends; each end carries a dark, wrinkled pod with lavender ridges;
//   * three loose purple leaves drifting round it (a broad one with a pod, a long S-shaped one, a small one low down).
// Bones the animation moves (data-driven, hovering): body, head, orbit (turns for ever), tent_0 .. tent_7.
const { model, solid, mottle3, topLight, clamp, add, sub, scl, cross, norm, dot, len, basis } = require('../sculpt');

const rad = d => d * Math.PI / 180;
/** The real point that the art shows at (u, v) of its grid, for a given depth z. */
const P = (u, v, z = 0) => [(u - 40 - z * 0.5) / 0.866, v, z];

const VIEW = [0.5, 0, -0.866];   // toward the side the art shows
const PURPLE = ['#c793d6', '#ab74bc', '#9260a6', '#835892', '#70487f'];
const under = (p, n) => (n[1] < 0 ? n[1] * 1.1 : 0);   // the game darkens faces that look down already
const skin = solid(PURPLE, { y: [2, 50], grad: 0.6, start: 0.9, paint: [mottle3(0.6, 5, 3), topLight(0.3), under] });
const leafMat = solid(PURPLE, { y: [-4, 60], grad: 0.6, start: 1.1, paint: [mottle3(0.5, 5, 8), topLight(0.3)] });
const SHARD = ['#a5749f', '#93658f', '#81547f', '#6b476a'];
const shard = solid(SHARD, { y: [38, 58], grad: 0.6, start: 1.1, paint: mottle3(0.7, 4, 6) });
const tipped = tip => solid(SHARD, { y: [38, 58], grad: 0.6, start: 1.1, paint: [mottle3(0.7, 4, 6), p => { const t = clamp((4 - len(sub(p, tip))) / 1.4); return t > 0.05 ? { color: '#c596c5', t } : 0; }] });
const red = solid(['#e23a34', '#c92825', '#a81d1f'], { y: [36, 58], grad: 0.8, start: 0.6, glow: true, paint: mottle3(0.5, 4, 2) });

// ---- the eye
const E = [0, 40.5, 0], R = 8.5;
const white = solid(['#f4cfc8', '#ecbdb7', '#dfa7a3', '#cb8e8c', '#b4787a'], { y: [32, 49], grad: 2.2, start: 0.2, glow: true, paint: [mottle3(0.8, 4, 12), p => clamp((p[2] + 1) / 9) * 1.2] });

const m = model();
/** Rings of slabs round the line of sight: [angle from it, how many, across, along, pushed outward along the ball]. */
const globe = (name, parent, c, r0, rows, t, mat) => rows.forEach(([th, n, w, h, push = 0], r) => {
  for (let i = 0; i < n; i++) {
    const f = 2 * Math.PI * i / n, S = Math.sin(rad(th)), K = Math.cos(rad(th)), d = [Math.cos(f) * S, Math.sin(f) * S, -K], up = [Math.cos(f) * K, Math.sin(f) * K, S], q = add(add(c, scl(d, r0 - t / 2)), scl(up, push));
    m.bar(name + r + '_' + i, parent, sub(q, scl(up, h / 2)), add(q, scl(up, h / 2)), [w, t], mat, { ref: d });
  }
});
/**
 * A block from A to B whose sides run straight from w0 to w1 (a number or [across, deep], neither more than twice the other):
 * rods half as thick as the wide end that close up like a fan. No ledges. skin: A and B lie on its outer face.
 */
const pair = v => (Array.isArray(v) ? v : [v, v]);
const axes = (d, ref) => { const y = norm(d), r = ref || (Math.abs(y[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1]), z = norm(sub(r, scl(y, dot(r, y)))); return [cross(y, z), y, z]; };
const frus = (name, parent, A, B, w0, w1, mat, { ref, back = 0.3, skin: face = false } = {}) => {
  const p0 = pair(w0), p1 = pair(w1), [x, , z] = axes(sub(B, A), ref);
  const one = [0, 1].map(j => Math.abs(p0[j] - p1[j]) < 0.05), t = [0, 1].map(j => (one[j] ? p0[j] : Math.max(p0[j], p1[j]) / 2));
  const W = Math.max(1, Math.ceil(t[0] - 0.05)), g = Math.max(-0.45, (t[0] - W) / 2), D = Math.max(1, one[1] ? Math.round(t[1] - 2 * g) : Math.ceil(t[1] - 2 * g - 0.15)), dd = D + 2 * g;
  let k = 0;
  for (const i of one[0] ? [0] : [-1, 1]) for (const j of one[1] ? [0] : [-1, 1]) {
    const q = (p, w) => add(p, add(scl(x, i * (w[0] - t[0]) / 2), scl(z, face ? -dd / 2 : j * Math.max(0, w[1] - dd) / 2))), a = q(A, p0), v = sub(q(B, p1), a), l = len(v), N = Math.max(1, Math.ceil(l + back - 2 * g));
    m._put(m._add(name + '_' + k++, parent, a, basis(v, z)), [-W / 2, l - N - g, -D / 2], [W, N, D], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
  }
};
/** The point at t (0..1) of a smooth curve through pts. */
const along = pts => t => {
  const n = pts.length - 1, i = Math.min(n - 1, Math.floor(t * n)), s = t * n - i, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)]];
  return [0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s ** 3));
};
/** A thin plate whose outer face lies `out` from the point c along z: w wide, l long along y (fractions allowed). */
let plateNo = 0;
const plate = (name, parent, c, y, z, w, l, out, mat) => {
  const W = Math.max(1, Math.ceil(w - 0.05)), g = (w - W) / 2, N = Math.max(1, Math.round(l - 2 * g));
  m._put(m._add(name + '_' + plateNo++, parent, c, basis(y, z)), [-W / 2, -N / 2, out - 1 - g], [W, N, 1], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
};
/**
 * A pod sunk into the skin between a and b: a clean dark octagon in an unbroken light rim with waved ridges along it, built,
 * not painted. off = distance of the skin from the line a-b; far: a plainer one on the far side too; small: a lens with one ridge.
 */
const GROUND = solid(['#7a6276', '#675062'], { y: [0, 60] }), RIDGE = solid(['#c3a0cc', '#b18dbb'], { y: [0, 60] });
let podNo = 0;
const pod = (parent, a, b, w, off, { far = false, dir = VIEW, seed = podNo, small = w < 3 } = {}) => {
  const y = norm(sub(b, a)), z0 = norm(sub(dir, scl(y, dot(dir, y)))), l = len(sub(b, a)), c = scl(add(a, b), 0.5);
  for (const s of far ? [1, -1] : [1]) {
    const z = scl(z0, s), x = cross(y, z), n = 'pod_' + podNo++, at = (i, j, out) => add(c, add(add(scl(x, i), scl(y, j)), scl(z, off + out)));
    const oval = (k, ww, ll, out, mat) => {
      // the slanting ends are as long as whole boxes allow, so that nothing sticks out at the corners
      const side = ww * 0.24, t = ww / 2, g = Math.max(-0.45, (t - Math.max(1, Math.ceil(t - 0.05))) / 2), want = small ? ll / 2 : Math.min(ww * 0.4, ll / 3), N = Math.max(1, Math.round(Math.hypot(want, side) - 2 * g)), e = Math.sqrt(Math.max(0.05, (N + 2 * g - 0.01) ** 2 - side ** 2)), q = small ? 0 : ll / 2 - e;
      if (!small) plate(n + k, parent, c, y, z, ww, q * 2 + 0.1, off + out, mat);
      for (const h of [-1, 1]) frus(n + k + (h < 0 ? 'a' : 'b'), parent, at(0, h * q, out), at(0, h * (q + e), out), [ww, 1], [ww * 0.52, 1], mat, { ref: z, skin: true, back: 0 });
    };
    if (s > 0) oval('rim', w + 1, l + 1, 0.3, RIDGE);
    oval('dark', w, l, 0.5, GROUND);
    const flip = seed % 2 ? 1 : -1, rows = w < 1.7 ? [] : s < 0 || small ? [[0, 0.09, [-0.4, -0.05, 0.4]]] : [[-0.2, 0.06, [-0.42, -0.12, 0.16, 0.44]], [0.2, 0.06, [-0.42, -0.1, 0.16, 0.42]]];
    rows.forEach(([i, amp, ts], r) => { const q = ts.map((t, j) => at((i + (j % 2 ? 1 : -1) * amp * flip) * w, t * l, 0.42)); for (let j = 0; j + 1 < q.length; j++) m.bar(n + '_r' + 'ab'[r] + j, parent, q[j], q[j + 1], [1, 1], RIDGE, { ref: z, over: 0.45, inflate: small ? -0.3 : -0.26 }); });
  }
};
/** A limb with a rounded end: two rings of slanting facets. */
const arm = (name, parent, pts, w0, w1, mat, o = {}) => {
  const n = pts.length - 1, W = pair(w1), d = norm(sub(pts[n], pts[n - 1])), h = W[0] * 0.5, b = sub(pts[n], scl(d, Math.max(0, h - 1.5)));
  m.taper(name, parent, [...pts.slice(0, n), b], w0, w1, mat, o);
  if (o.slim) return frus(name + '_end', parent, b, add(b, scl(d, 1.6)), W, W.map(v => v * 0.5), mat, { ref: o.ref });
  frus(name + '_end', parent, b, add(b, scl(d, h * 0.55)), W, W.map(v => v * 0.8), mat, { ref: o.ref }); frus(name + '_cap', parent, add(b, scl(d, h * 0.55)), add(b, scl(d, h)), W.map(v => v * 0.8), W.map(v => v * 0.41), mat, { ref: o.ref });
};

// ---- the stem: strands twisted round each other, five pixels in all, the end a curled wisp
m.joint('body', null, [0, 16, 0]);
m.taper('stem', 'body', [P(40.4, 33), P(40.7, 25, 0.4), P(40.7, 17, -0.2), P(41.2, 12, 0), P(42.2, 8.6, 0.6)], [3.4, 3.4], [3.4, 3.4], skin, { parts: 9 });
m.taper('wisp', 'body', [P(41.6, 10, 0.3), P(43.4, 7.6, 0.8), P(44.8, 5.2, 0.5), P(44.6, 3.2, 0), P(43.2, 1, -0.6)], 3.3, 0.1, skin, { parts: 8, ease: 0.9 });
m.taper('strand', 'body', [P(39, 32, -1), P(41, 26, -1.6), P(39.3, 19, -1.4), P(39.4, 12, -0.6), P(40.8, 7.6, 0)], [2, 2], [2.2, 2.2], skin, { parts: 8 });

// ---- the head: eye, cup, crown
m.joint('head', 'body', [0.3, 32, 0]);
globe('eye', 'head', E, R, [[47, 12, 4, 5, 0.45], [75, 12, 5, 5]], 3, white);
m.box('head', [-5, 35.5, -6.4], [10, 10, 11], white); m.box('head', [-6, 37.5, -6], [12, 6, 10], white); m.box('head', [-3, 34.5, -6], [6, 12, 10], white);
for (let i = 0; i < 4; i++) m.tilt('front_' + i, 'head', add(E, [0, 0, -6.4]), [10, 4, 1], [0, 0, i * 45], white);
// the iris: one flat plate, almost flush, its edge ragged, short darker rays round the slit
const iris = solid(['#ec3a35', '#e23330'], { y: [35, 46], glow: true }), black = solid(['#120a0c', '#120a0c'], { y: [0, 60], glow: true });
const irisPaint = (x, y) => {
  const dx = Math.abs(x - 4.5), dy = Math.abs(y - 4.5);
  if ((dx < 1 && dy < 4) || (dx < 2 && dy < 2)) return '#c02323';
  return (dx === 2.5 && dy === 0.5) ? '#d42c2c' : '#ec3a35';
};
m.box('head', [-5, 35.5, -7.5], [10, 10, 1], iris, { detail: { north: irisPaint }, mask: (f, x, y, w, h) => (f === 'north' || f === 'south' ? Math.min(x, 9 - x) + Math.min(y, 9 - y) >= 3 : f === 'up' || f === 'down' ? x > 2 && x < 7 : y > 2 && y < 7) });
for (let i = 0; i < 4; i++) m.tilt('iris_rim' + i, 'head', add(E, [0, 0, -6.92]), [10, 4, 1], [0, 0, i * 45], iris, { inflate: i % 2 ? 0.05 : -0.02 });
for (const s of [-1, 1]) frus('slit_' + (s < 0 ? 'l' : 'r'), 'head', add(E, [0, 0, -7.35]), add(E, [0, s * 3.6, -7.35]), [1.5, 0.6], [0.8, 0.6], black, { ref: [0, 0, 1], back: 0 });
// thin veins from the rim of the eye toward the iris, and two highlights, all lying on the slabs
const vein = solid(['#dc8480', '#d57b78'], { y: [32, 49], glow: true }), shine = solid(['#fff1ec', '#fff1ec'], { y: [32, 49], glow: true });
const onEye = (th, ph, k = 0) => add(E, scl([Math.sin(rad(th)) * Math.cos(rad(ph)), Math.sin(rad(th)) * Math.sin(rad(ph)), -Math.cos(rad(th))], R / Math.cos(rad(Math.min(15, Math.abs(th - (th < 60 ? 46 : 75))))) + 0.14 + k));
[[60, 5, -4, 42], [120, -6, 3, 44], [92, 4, -3, 50], [0, -5, 3, 48], [-32, 5, -2, 44], [184, 4, -4, 47]].forEach(([g, a, b, end], i) => {
  const q = [onEye(90, g + a), onEye(60, g + b), onEye(end, g + a, 0.1)];
  for (let j = 0; j < 2; j++) m.bar('vein_' + i + j, 'head', q[j], q[j + 1], [1, 1], vein, { ref: norm(sub(scl(add(q[j], q[j + 1]), 0.5), E)), over: 0.3, inflate: j ? -0.4 : -0.34 });
});
[[61, 26, 1.7, 2.6], [70, 5, 1.1, 1.4]].forEach(([th, ph, w, l]) => { const q = onEye(th, ph), z = norm(sub(q, E)); plate('shine', 'head', E, norm(cross([0, 1, 0], z)), z, w, l, len(sub(q, E)) + 0.3, shine); });
// the back of the ball lies in a closed purple shell
globe('calyx', 'head', E, 9.2, [[109, 12, 5, 6], [143, 12, 4, 6]], 2, shard);
for (const g of [0, 45]) m.tilt('calyx_end' + g, 'head', add(E, [0, 0, 8.1]), [8, 8, 2], [0, 0, g], shard, g ? { inflate: 0.05 } : {});
// arms of the cup, close round the ball; the one on the left has a thick lower half
const CR = { ref: VIEW, slim: true };
m.taper('cup_seat', 'head', [P(39.9, 26.8, -0.8), P(37.6, 30, -3.4), P(34.4, 32.9, -5), P(31, 36.6, -4)], [3, 3], [4.6, 4], skin, { parts: 6, ref: VIEW });
arm('cup_a', 'head', [P(31.6, 34.8, -4.3), P(30, 38, -3), P(29.8, 42, -1), P(31.2, 46, 0.6), P(32.6, 49, 2)], [4, 3.6], [2.6, 2.6], skin, { ...CR, parts: 7 });
arm('cup_b', 'head', [P(41, 26.8, -0.8), P(43.4, 30.2, -3), P(46.6, 33.4, -4), P(48.7, 38.4, -3.2), P(49, 43, -1.4), P(48.2, 47.2, 0.4), P(47.8, 49.6, 1)], [3, 3], [2.8, 2.6], skin, { ...CR, parts: 12 });
arm('cup_c', 'head', [P(38.6, 31, 1.5), P(33, 33.6, 4), P(29, 37.4, 4), P(28.2, 42, 3.6)], [3.4, 3.4], [4.6, 4], skin, { ...CR, parts: 7 });
arm('cup_d', 'head', [P(35, 32.6, -4.4), P(32, 32.2, -4.6), P(30, 31, -4.6)], [3, 3], [3.4, 3.2], skin, { ...CR, parts: 2 });
arm('cup_e', 'head', [P(43, 31, 3), P(49.2, 37, 6.6), P(50.2, 43.5, 5.6), P(47.8, 48.2, 3), P(43.4, 49.2, 0)], [3.6, 3.6], [2.4, 2.4], skin, { ...CR, parts: 8 });
arm('cup_f', 'head', [P(41, 31, 3), P(42, 34, 9), P(43, 41, 10.4), P(42, 47, 8.4)], [4, 4], [3, 3], skin, { slim: true, parts: 7 });
pod('head', P(31.4, 34.7, -4.6), P(35.8, 32, -4.9), 3.1, 2.1);
pod('head', P(48.8, 38.6, -3.1), P(48.9, 43.8, -1.2), 2, 1.6);
pod('head', P(28.6, 38, 4), P(28.3, 43.4, 3.6), 2.9, 2.1);
pod('head', P(31.2, 31.9, -4.6), P(29.4, 30.6, -4.6), 2, 1.7);
pod('head', P(30.2, 36.9, -3.4), P(29.9, 40, -2), 1.4, 1.8);
pod('head', P(30.4, 43.9, -0.2), P(32, 46.8, 1), 1.8, 1.5);
pod('head', P(31.9, 47.9, 1.6), P(32.7, 49.7, 2.2), 1.3, 1.4);
pod('head', P(45.2, 48.9, 1), P(42.4, 49.2, -0.4), 1.4, 1.4);
pod('head', P(48.3, 47, 0.4), P(47.8, 50, 1.1), 1.6, 1.4);
pod('body', P(40.5, 24.8, 0.3), P(40.3, 29, 0.1), 1.5, 1.95);
// the crown: one torn sheet of flat shards standing up behind the eye, red ones behind them
const spike = (name, a, b, w, mat, d = 2) => {   // a flat flame with straight, unbroken edges that runs out to a sharp point
  const stops = [0, 0.44, 0.7, 0.86, 0.95, 1].slice(0, w > 13.5 ? 6 : 5).map((v, i, l) => v / l[l.length - 1]), at = t => add(a, scl(sub(b, a), t));
  for (let i = 0; i + 1 < stops.length; i++) { const e = Math.max(0.4, d / (i + 1)); if (i + 2 === stops.length) m.taper(name + '_t', 'head', [at(stops[i]), b], [w / 2 ** i, e], 0.1, mat, { ref: [0, 0, 1], parts: mat === red ? 3 : 2, ease: 0.7 }); else frus(name + i, 'head', at(stops[i]), at(stops[i + 1]), [w / 2 ** i, e], [w / 2 ** (i + 1), e], mat, { ref: [0, 0, 1] }); }
};
const crown = (name, a, tip, w) => spike(name, a, tip, w, tipped(tip));
frus('crown_base', 'head', P(41.4, 45, 4.4), P(41.2, 50.8, 4.4), [17, 1.6], [14, 1.6], shard, { ref: [0, 0, 1] });
crown('crown_a', [-0.6, 44, 5], P(39, 58, 5), 14);
crown('crown_b', [-4, 43, 5], P(33.4, 51.8, 5), 11);
crown('crown_c', [4, 44, 5.2], P(47.6, 54.6, 6), 11);
crown('crown_d', [3.6, 41, 5], P(53.9, 46.8, 6), 12);
crown('crown_e', [-4.4, 39.6, 5], P(27.6, 46.8, 5), 13);
spike('ember_a', [-3, 45, 5.6], P(36.2, 55.6, 5.6), 11, red, 1);
spike('ember_b', [2.8, 44, 5.6], P(44, 54, 5.8), 13, red, 1);
spike('ember_c', [5, 43, 5.7], P(49.6, 52, 6), 8, red, 1);
spike('ember_d', [4, 41, 5.7], P(54.8, 47.8, 6.6), 12, red, 1);

// ---- tentacles, their swollen ends dark with pods; they leave the stem thin and at different heights
const tent = (i, pts, w0, w1, a, b, w, o) => { m.joint('tent_' + i, 'body', pts[0]); arm('tent_' + i + '_a', 'tent_' + i, pts, w0, w1, skin, { ...o, ref: VIEW }); pod('tent_' + i, a, b, w, w1[1] / 2, { far: w > 3 && i !== 2, ...o.pod }); };
tent(0, [P(41.4, 9, 0), P(40, 6.9, -1.6), P(37.4, 6.6, -3.6), P(36.2, 9.4, -5), P(37, 14, -6)], [2.6, 2.6], [5.4, 5], P(36.2, 8.8, -5), P(37.1, 14.8, -6.2), 4.2, { parts: 7, ease: 1.4 });
tent(1, [P(41.4, 9, 0.5), P(42.4, 12.4, 1.8), P(46, 14.7, 4), P(50.8, 16.4, 5)], [2.8, 2.8], [5.4, 5], P(45.2, 14.3, 3.7), P(51.4, 16.7, 5.1), 4, { parts: 7 });
tent(2, [P(40, 16, -1), P(39.2, 19, -3.6), P(37, 22, -6), P(34.4, 25, -7)], [2.2, 2.2], [5.8, 5], P(37.6, 21, -5.6), P(34.1, 25.4, -7.1), 4.4, { parts: 7 });
tent(3, [P(41.4, 18, -0.6), P(43.2, 20.8, -3), P(46.4, 23, -5), P(49.6, 24.5, -6)], [2.2, 2.2], [4.4, 4], P(45, 22.2, -4.3), P(50, 24.7, -6.1), 2.8, { parts: 6 });
tent(4, [P(41.4, 23.4, 1), P(45, 28.6, 4), P(49.6, 29.4, 7), P(51.8, 25, 8), P(54.8, 23, 8.4), P(58, 25.4, 8), P(59, 27.6, 7.6)], [2.4, 2.4], [4.2, 3.8], P(55, 23.2, 8.4), P(59, 27.4, 7.7), 3.1, { parts: 11 });
tent(5, [P(41.2, 27, -0.8), P(43.6, 29, -4), P(46.6, 31.4, -6.4), P(49.4, 33.4, -7)], [2.2, 2.2], [4, 3.6], P(45.3, 30.4, -5.5), P(49.4, 33.4, -7), 2.5, { parts: 5 });
tent(6, [P(39.8, 20.6, 1), P(35.4, 18.8, 3), P(31, 16.8, 3), P(26, 17.6, 1), P(22, 20.4, -1), P(19.8, 22.2, -2)], [2.2, 2.2], [3.9, 3.6], P(23.6, 19.3, -0.3), P(19.8, 22.1, -2), 2.3, { parts: 9 });
arm('tent_6_b', 'tent_6', [P(30.6, 16.9, 3), P(28.4, 19.6, 4), P(26, 23.6, 5)], [2.8, 2.8], [4.6, 4], skin, { parts: 5, ref: VIEW });
pod('tent_6', P(28.2, 19, 4), P(25.6, 24.4, 5.1), 3.2, 2, { far: true });
tent(7, [P(40.4, 14.6, 1.6), P(41.6, 18.4, 6), P(41, 23.4, 9.4), P(42, 27, 10)], [2.2, 2.2], [4.4, 4.2], P(41.2, 22.6, 9.1), P(42, 27, 10), 2.6, { parts: 6, pod: { dir: [-0.3, 0, 1] } });
// a bare thorn that curls up on the left, and one behind on the right
m.taper('thorn_a', 'tent_0', [P(36.6, 8.6, -4), P(32.2, 11, -4.6), P(29.3, 15, -4), P(29.6, 18.2, -3.4), P(31.2, 21, -3)], 2.9, 0.1, skin, { parts: 10 });
m.taper('thorn_b', 'tent_1', [P(42.4, 11.4, 1.6), P(41, 9, 6), P(43, 10.6, 10), P(45, 16, 11.4)], 2.8, 0.1, skin, { parts: 7 });

// ---- loose leaves that drift round it
m.joint('orbit', 'body', [0, 20, 0]);
const LA = along([[60.6, 40.3], [60, 43.4], [60.8, 46.6], [62.9, 49.7], [65.8, 52.4], [68.4, 54.4]].map(([u, v]) => P(u, v, 12))), LW = [1.9, 2.8, 3.6, 3.7, 1.9];
m.taper('leaf_t', 'orbit', [LA(0), LA(0.12), LA(0.26), LA(0.42)], [0.1, 0.4], [2, 1.7], leafMat, { parts: 6, ref: [0, 0, 1] });
for (let i = 0; i < 4; i++) frus('leaf_a' + i, 'orbit', LA(0.4 + i * 0.15), LA(0.4 + (i + 1) * 0.15), [LW[i], 1.7], [LW[i + 1], 1.7], leafMat, { ref: [0, 0, 1], back: 0.4 });
pod('orbit', P(63.2, 50.2, 12), P(66.6, 53.3, 12), 2.4, 0.9, { dir: [0, 0, -1] });
m.taper('leaf_b', 'orbit', [P(0, 29, -12), P(4.4, 28, -12), P(8, 24.2, -12), P(11.4, 20.2, -12)], 0.1, [2.4, 1.4], leafMat, { parts: 8, ease: 0.7, ref: [0, 0, 1] });
m.taper('leaf_c', 'orbit', [P(11, 20.5, -12), P(12.8, 19.4, -12), P(15.8, 21, -12)], [2.3, 1.4], 0.1, leafMat, { parts: 6, ref: [0, 0, 1] });
m.taper('leaf_d', 'orbit', [P(17.6, 0.7, -16), P(14.4, 0.2, -16)], 1.4, 0.1, leafMat, { parts: 3 });
m.taper('leaf_e', 'orbit', [P(17.4, 0.7, -16), P(20.6, 1.1, -16)], 1.4, 0.1, leafMat, { parts: 3 });

module.exports = { soul_nexus: m.done() };
