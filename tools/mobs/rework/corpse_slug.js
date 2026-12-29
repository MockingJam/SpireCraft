// Corpse Slug (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 19 px tall, 28.5 px long:
//   * a sea slug reared up like a cobra: the whole front is one pale grey-pink disc (the sole), waisted a little above the
//     ground and flaring out into a foot, narrow at the top and leaning forward, dotted with small pinkish warts below;
//   * out of its upper two thirds hang 16 thin, curling tentacles: pale at the root, then coral, with a light tip;
//   * a rolled cream lip round the disc that runs on along the ground as the hem of the mantle, back to the tail;
//   * the blue mantle: from the top of the hood the back falls in one steep curve to a low hump and runs out in a point;
//   * separate wavy straw-coloured bands with an ochre lower edge sweeping down the flanks and back, clear blue between them,
//     the lowest strip of the flank greenish;
//   * two short blue horns with blunt, slightly thicker ends, leaning forward.
// Bones the animation moves (SpireMobModel.slug): body, head (the hood with disc, tentacles and horns), tail, antenna_l, antenna_r.
const { model, solid, fade3, mottle3, noise3, smooth, sub, add, scl, cross, norm, dot, basis } = require('../sculpt');

// All points and paint are in the units of the art grid (19 tall); the model is built K times as large, because the bands and
// tentacles need the pixels (the size in the game comes from sizes.js). Widths and thicknesses are model pixels.
const K = 3, big = p => scl(p, K);
const skinOf = (ramp, o) => solid(ramp, { ...o, y: o.y.map(v => v * K), paint: [].concat(o.paint || []).map(f => (p, n) => f(scl(p, 1 / K), n)) });
const m = model();
const joint = (n, p, at) => m.joint(n, p, big(at)), bar = (n, p, a, b, w, mat, o) => m.bar(n, p, big(a), big(b), w, mat, o), rod = (n, p, pts, w0, w1, mat, o) => m.taper(n, p, pts.map(big), w0, w1, mat, o);

/** A flat piece with the outline pts (convex), facing away from `inside`; only its outer face is drawn. along: its pixel rows. */
const facet = (name, parent, pts, mat, inside, along, g = 0.3) => {
  pts = pts.map(big); inside = big(inside);
  const k = pts.length, c = scl(pts.reduce((a, b) => add(a, b)), 1 / k);
  let n = [0, 0, 0];
  pts.forEach((p, i) => { n = add(n, cross(sub(p, c), sub(pts[(i + 1) % k], c))); });
  n = norm(n); if (dot(n, sub(c, inside)) < 0) n = scl(n, -1);
  const Q = basis(sub(along, scl(n, dot(along, n))), scl(n, -1)), q = pts.map(p => [0, 1].map(i => dot(sub(p, c), Q.map(r => r[i])))), xs = q.map(p => p[0]), ys = q.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(1, Math.ceil(x1 - x0 - 0.1)), h = Math.max(1, Math.ceil(y1 - y0 - 0.1)), lx = (x0 + x1 - w) / 2, ly = (y0 + y1 - h) / 2;
  const turn = Math.sign(q.reduce((s, a, i) => s + a[0] * q[(i + 1) % k][1] - a[1] * q[(i + 1) % k][0], 0));
  m._put(m._add(name, parent, c, Q), [lx, ly, 0], [w, h, 1], mat, { mask: (f, px, py, W, H) => f === 'north' && q.every((a, i) => {
    const b = q[(i + 1) % k], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = px + 0.5 + lx, v = H - py - 0.5 + ly;
    return l < 0.05 || turn * ((b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (u - a[0])) / l >= -g;
  }) });
};

// the view of the art (yaw -60, pitch 10): u to the right, v up. The bands are painted in it, the tentacles are read off in it.
const view = p => { const x = Math.abs(p[0]); return [0.5 * x + 0.87 * (p[2] + 11) + 6.3, 0.985 * p[1] + 0.174 * (p[2] * 0.5 - x * 0.87 + 11.2)]; };
const unview = (u, v, x) => { const z = (u - 6.3 - 0.5 * x) / 0.87 - 11; return [x, (v - 0.174 * (z * 0.5 - x * 0.87 + 11.2)) / 0.985, z]; };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

// the wavy bands on the flanks, as the art shows them: [front lower edge, back upper edge], both from the front end to the rear
// end. They are part of the paint of the mantle: straw, an ochre lower edge, ochre at the rear end, soft like brush strokes.
const BANDS = [
  [[[7.7, 14.5], [8.6, 13.6], [8.7, 11.8], [9.7, 11], [10.5, 10.4], [10.9, 9.2], [11.7, 8.2], [12.2, 7], [12.8, 6.2], [14.5, 5.3], [16, 4.4], [18, 3.5], [20, 2.9], [23.2, 2.7]], [[8.4, 14.6], [9.3, 13.9], [9.9, 12.5], [11, 11.4], [12, 10], [12.7, 8.4], [13.3, 7.1], [14.8, 6.4], [16.5, 5.2], [18.5, 4.35], [20, 4.35], [21.6, 3.8], [23.2, 2.9]]],
  [[[10.3, 7.7], [10.3, 6.3], [10.75, 4.8], [12, 4.3], [13.2, 3.3], [14.5, 2.95], [16, 2.75], [17, 2.4], [18.9, 2.2]], [[11, 7.8], [11.7, 7.1], [12, 6.2], [12.7, 5.2], [13.9, 4.2], [16, 4.1], [17.5, 3.4], [18.9, 2.4]]],
  [[[10.6, 3.5], [11.3, 2.6], [12.5, 1.95], [14, 1.7], [15.5, 1.8]], [[11, 4], [11.5, 3.8], [12.1, 3.1], [13, 2.7], [14.3, 2.4], [15.5, 1.95]]],
  [[[19.3, 5.45], [20.5, 5.05], [22, 4.45], [23, 3.8], [24, 3.55], [24.7, 3.8]], [[19.8, 5.7], [22, 5.75], [23, 5], [24.3, 4.4], [24.7, 4]]],
  [[[11.5, 11.7], [12.2, 10], [13.1, 8.9], [14.2, 7.9]], [[11.7, 11.7], [12.7, 10.5], [13.4, 9.3], [14.2, 8.1]]],
  [[[5.9, 16], [6.4, 15.5], [7.2, 14.9]], [[6.3, 16.2], [6.9, 15.8], [7.3, 15.1]]],
];
const toLine = (q, L) => { let best = 99; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]))); best = Math.min(best, Math.hypot(q[0] - a[0] - d[0] * t, q[1] - a[1] - d[1] * t)); } return best; };
const inside = (q, L) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > q[1]) !== (L[j][1] > q[1]) && q[0] < (L[j][0] - L[i][0]) * (q[1] - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) c = !c; return c; };
const bands = p => {
  const q = view(p), wob = (noise3(p, 1.1, 7) - 0.5) * 0.24;
  for (const [low, up] of BANDS) {
    const end = low[low.length - 1][0], d = Math.min(toLine(q, low), toLine(q, up)), t = smooth(0.5 + ((inside(q, [...low, ...[...up].reverse()]) ? d : -d) + wob) / 0.34);
    if (t < 0.04) continue;
    const long = end > 14.5, edge = smooth((0.42 - toLine(q, low) + wob) / 0.3), rear = long ? smooth((q[0] - end + 3) / 2.4) : 0, top = end > 23 ? smooth((q[1] - 9.6) / 2.6) * 0.85 : 0;
    return { color: mix(mix('#c6b27c', '#a9ab86', smooth((toLine(q, low) - 0.55) / 0.8) * 0.4), '#d2963f', Math.max(edge * 0.85, rear, top)), t: t * 0.96 };
  }
  return 0;
};
const mantle = skinOf(['#6cb0d0', '#5096bb', '#3f7ea2', '#3a7496', '#356c8c'], { y: [0, 16], grad: 2.4, start: 0.4, paint: [
  mottle3(0.35, 5, 3),
  fade3('#b2b68e', { from: 3.0, to: 1.0, amount: 0.95 }), bands] });

// the disc: [height, half width, how far forward]
const DISC = [[0, 6.3, -11.5], [2.2, 5.85, -11.3], [4.6, 5.0, -10.8], [8.2, 5.6, -11.35], [11.6, 5.1, -12], [14.3, 3.5, -12.4], [15.9, 1.3, -12.6]];
const disc = y => { let i = 0; while (i < DISC.length - 2 && y > DISC[i + 1][0]) i++; const [a, b] = [DISC[i], DISC[i + 1]], t = (y - a[0]) / (b[0] - a[0]); return [1, 2].map(k => a[k] + (b[k] - a[k]) * t); };
const face = y => disc(y)[1];
const WARTS = [[-3.6, 2.4, 2], [-0.4, 1.7, 1], [2.6, 2.6, 2], [4.4, 1.6, 1], [-1.8, 3.7, 1], [0.8, 4.2, 2], [3.6, 4.6, 1], [-3.4, 5.2, 1], [-1.0, 5.8, 2], [2.4, 6.2, 1], [4.4, 6.6, 2], [0.8, 7.4, 1], [-3.0, 7.6, 2], [3.4, 8.6, 1]];
/** Warts: little domes, light above, a soft shade below. */
const wart = p => { for (const [x, y, s] of WARTS) { const r = 0.24 + s * 0.16, d = Math.hypot(p[0] - x, p[1] - y); if (d < r) return mix('#d3bdb3', '#ecd8cf', smooth(0.7 + (p[1] - y) / r * 0.6)); if (d < r + 0.25 && p[1] < y) return { color: '#b3a5a0', t: 0.5 }; } return 0; };
const sole = skinOf(['#dccfca', '#d2c4bf', '#c3b5b0'], { y: [0, 16], grad: 2.6, start: 0.3, paint: [fade3('#dfd0cb', { from: 3.8, to: 6, amount: 0.9 }), mottle3(0.8, 3, 9), fade3('#c6bacd', { from: 1.8, to: 0.2, amount: 0.7 }), wart] });
// (walls are lit up by the painter: colours above about 218 would clip there and turn olive)
const lip = skinOf(['#ebcfa0', '#e0c292', '#d6b684', '#c9a670'], { y: [0, 17], grad: 1.2, start: 0.6, paint: mottle3(0.5, 3, 2) });
const horn = skinOf(['#4b8caf', '#38789b', '#2f6788'], { y: [15, 19], grad: 2 });

joint('body', null, [0, 3, 0]);
joint('head', 'body', [0, 3, -5]);
joint('tail', 'body', [0, 2, 4.6]);

// the mantle, half a cross-section at a time: hem, flank, shoulder, side of the roof, roof
const R = [
  [[-6.0, 0.4], [-4.9, 4.4], [-5.4, 8.6], [-4.4, 12.4], [-1.4, 15.8]].map(([x, y]) => [x, y, face(y) + 0.5]),
  [[-6.1, 0.4, -7], [-5.3, 4.2, -7], [-5.1, 8.8, -7.4], [-3.9, 12.6, -8.2], [-1.4, 15.6, -8.9]],
  [[-6.2, 0.4, -3.6], [-5.5, 3.6, -3.7], [-4.6, 6.8, -4], [-3.2, 9.2, -4.3], [-1.3, 10.5, -4.7]],
  [[-6.1, 0.4, -0.6], [-5.4, 3.2, -0.7], [-4.5, 5.9, -0.9], [-3.2, 7.7, -1.2], [-1.3, 8.6, -1.6]],
  [[-5.5, 0.4, 3], [-5.0, 2.8, 3], [-4.3, 5.1, 3], [-3.1, 6.9, 3], [-1.3, 7.8, 3]],
  [[-4.6, 0.4, 6.6], [-4.2, 2.2, 6.6], [-3.6, 4.2, 6.5], [-2.6, 5.7, 6.5], [-1.2, 6.4, 6.4]],
  [[-3.0, 0.4, 10.4], [-2.7, 1.3, 10.4], [-2.2, 2.3, 10.4], [-1.5, 3.1, 10.3], [-0.7, 3.5, 10.3]],
];
['head', 'body', 'body', 'body', 'tail', 'tail'].forEach((b, i) => {
  const A = R[i], C = R[i + 1], core = [0, Math.min(A[2][1], C[2][1]) * 0.6, (A[1][2] + C[1][2]) / 2], flip = p => [-p[0], p[1], p[2]];
  for (let j = 0; j < 4; j++) facet(`mantle${i}_l${j}`, b, [A[j], A[j + 1], C[j + 1], C[j]], mantle, core, sub(add(C[j], C[j + 1]), add(A[j], A[j + 1])), 0.35);
  facet('roof' + i, b, [A[4], flip(A[4]), flip(C[4]), C[4]], mantle, core, sub(C[4], A[4]), 0.35);
});
// it runs out in a point
const E = [[-0.55, 0.2, 14], [-0.45, 0.55, 14], [-0.2, 0.9, 14]], D = [R[6][0], R[6][2], R[6][4]];
for (let j = 0; j < 2; j++) facet('mantle6_l' + j, 'tail', [D[j], D[j + 1], E[j + 1], E[j]], mantle, [0, 0.5, 11.5], sub(add(E[j], E[j + 1]), add(D[j], D[j + 1])));
facet('roof6', 'tail', [D[2], [0.7, 3.5, 10.3], [0.2, 0.9, 14], E[2]], mantle, [0, 0.5, 11.5], [0, -2.6, 3.7]);
m.mirror(/^mantle\d_l/);
// the filling, a little under the skin
const px = (...w) => w.map(v => Math.floor(v * K));
const block = (j, lo, size) => m.box(j, big(lo), px(...size), mantle);
bar('in_a', 'head', [0, 0.5, -7.9], [0, 11.4, -9.4], px(9, 3), mantle); bar('in_b', 'head', [0, 11, -9.9], [0, 13.8, -10.6], px(3.4, 2.6), mantle);
block('body', [-3.5, 0.5, -8], [7, 5.6, 6]); bar('in_c', 'body', [0, 11.2, -8.8], [0, 5.8, -2.6], px(4, 3), mantle); bar('in_c2', 'body', [0, 12.7, -8.8], [0, 8.6, -4.6], px(1.8, 1.8), mantle);
block('body', [-3.7, 0.5, -2], [7.4, 3.6, 5]); bar('in_d', 'body', [0, 6.5, -4], [0, 4.7, 5], px(4, 2.4), mantle);
bar('in_e', 'tail', [0, 3.6, 4], [0, 1.7, 9.2], px(3.2, 2.6), mantle); bar('in_f', 'tail', [0, 1.4, 9], [0, 0.6, 12.6], px(1.4, 1.2), mantle);

// the disc
for (let i = 0; i + 1 < DISC.length; i++) {
  const [y, w, z] = DISC[i], [Y, W, Z] = DISC[i + 1];
  facet('sole' + i, 'head', [[-w, y, z], [w, y, z], [W, Y, Z], [-W, Y, Z]], sole, [0, (y + Y) / 2, 0], [0, Y - y, Z - z]);
}
// the lip round the disc, and the hem along the ground, down to the tip of the tail
const rim = [...DISC.map(([y, w, z]) => [-w - 0.15, y + 0.15, z + 0.3]), [0.4, 16.15, -12.85]];
for (let i = 0; i + 1 < rim.length; i++) bar('rim' + i + '_l', 'head', rim[i], rim[i + 1], [3, 3], lip, { over: 0.6 });
const hem = [[-6.15, 0.5, -11.2], [-6.3, 0.5, -7], [-6.45, 0.5, -3.6], [-6.35, 0.5, -0.6], [-5.75, 0.47, 3]];
['head', 'body', 'body', 'body'].forEach((b, i) => bar('hem' + i + '_l', b, hem[i], hem[i + 1], [3, 3], lip, { over: 0.6 }));
rod('hem4_l', 'tail', [hem[4], [-4.8, 0.44, 6.6], [-3.1, 0.38, 10.4], [-0.45, 0.25, 14.1]], 3, 1, lip, { parts: 7 });
m.mirror(/^(rim|hem)\d_l/);

// the tentacles, read off the art: root on the disc, two bends, tip [u, v]; drift: how far the tip goes to the side (x)
const onDisc = (u, v) => {
  let y = v, x = 0, w = 0, z = 0;
  for (let i = 0; i < 12; i++) { [w, z] = disc(y); x = (u - 6.3 - 0.87 * (z + 11)) / 0.5; y = (v - 0.21 * (z * 0.5 - x * 0.87 + 10.3)) / 0.98; }
  [w, z] = disc(y); w -= 0.7;
  return [Math.max(-w, Math.min(w, x)), y, z + 0.3];
};
const WRITHE = 2.2;   // how much further they swing to the side than drawn below
const T = [
  [[5.8, 14.9], [4.3, 15.2], [3.1, 15.6], [2.6, 16.5], 0.6], [[4.4, 15.3], [3.1, 15.1], [2.0, 15.7], [0.8, 15.5], -1.2], [[3.9, 13.7], [3.1, 14.4], [2.5, 14.9], [1.8, 14.6], 1.4],
  [[6.2, 13.0], [5.5, 13.9], [4.7, 14.6], [3.6, 14.7], -1.5], [[4.6, 13.0], [2.9, 13.9], [1.4, 14.2], [0.1, 13.2], -0.6], [[4.8, 13.3], [2.8, 12.8], [1.3, 13.5], [0.9, 14.9], 1.6],
  [[7.2, 12.6], [6.6, 12.9], [6.0, 12.8], [5.2, 12.4], 0.8], [[6.0, 10.4], [4.4, 10.8], [3.2, 12.1], [2.0, 12.8], -1.8], [[7.3, 11.2], [6.1, 12.0], [5.0, 11.7], [3.9, 11.0], -0.8],
  [[3.7, 10.2], [2.5, 10.3], [1.6, 10.9], [1.0, 11.7], -0.8], [[4.4, 8.4], [3.6, 9.4], [2.9, 10.0], [2.0, 10.0], 0.8], [[6.5, 9.0], [5.6, 10.0], [4.8, 10.0], [3.9, 9.2], 1.0],
  [[7.7, 9.1], [6.5, 8.9], [5.5, 8.4], [4.5, 8.9], 0.6], [[8.7, 8.1], [8.0, 7.9], [7.4, 8.0], [6.7, 8.6], 1.0],
  [[6.4, 6.7], [5.0, 7.7], [4.1, 7.8], [3.3, 6.9], -1.4], [[7.8, 7.4], [6.9, 7.6], [6.1, 7.3], [5.2, 7.2], -1.0],
];
T.forEach(([root, a, b, c, drift], i) => {
  const r = onDisc(...root), pts = [r, ...[a, b, c].map(([u, v], k) => unview(u, v, r[0] + drift * WRITHE * (k + 1) / 3))], L = pts.slice(1).map((p, k) => Math.hypot(...sub(p, pts[k]))), total = L[0] + L[1] + L[2];
  const paint = p => {
    let best = 1e9, at = 0, before = 0;
    for (let k = 0; k < 3; k++) { const d = sub(pts[k + 1], pts[k]), t = Math.max(0, Math.min(1, dot(sub(p, pts[k]), d) / dot(d, d))), off = Math.hypot(...sub(p, add(pts[k], scl(d, t)))); if (off < best) { best = off; at = before + t * L[k]; } before += L[k]; }
    return total - at < 0.4 ? '#fbd8cf' : at < total * 0.22 ? '#e2d8d3' : at < total * 0.5 ? mix('#e2d8d3', '#ee8f7a', (at / total - 0.22) / 0.28) : '#ee8f7a';
  };
  m.taper('finger' + i, 'head', pts.map(big), 0.82 * K, 0.34 * K, skinOf(['#ee8f7a', '#ee8f7a'], { y: [0, 19], paint }), { parts: 6 });
});

// horns: curved stalks with a blunt, slightly thicker end; the left one hangs a little lower, as in the art
for (const [n, pts] of [['antenna_r', [[2.0, 15.0, -10.6], [2.6, 16.9, -11.6], [3.2, 18.4, -13]]], ['antenna_l', [[-1.8, 14.9, -11.6], [-2.2, 16.5, -12.9], [-2.7, 16.8, -14.3]]]]) {
  joint(n, 'head', pts[0]);
  m.taper(n + '_a', n, pts.map(big), 1.2 * K, 0.72 * K, horn, { parts: 3 });
  const c = pts[2], d = norm(sub(c, pts[1]));
  rod(n + '_c', n, [sub(c, scl(d, 0.5)), add(c, scl(d, 0.35))], 0.75 * K, 1.0 * K, horn, { parts: 2 });
}

module.exports = { corpse_slug: m.done() };
