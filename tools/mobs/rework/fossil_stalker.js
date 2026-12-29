// Fossil Stalker (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art (seen from the front) at 25 px
// tall, 35 px wide:
//   * one lump of cream coral, 20 px wide at 9 px, leaning in upwards and rounded below, standing clear of the ground;
//   * two blunt towers that run out of it without a step, a deep V between them: the left one thick, leaning outwards (top at
//     23.5 px), the right one slimmer and upright (25 px);
//   * the whole lump is a honeycomb: an unbroken net of cream walls round about a hundred separate roundish cells, large and
//     small, deep ochre in the middle of the front, pale at the edges and on the towers; some cells have a dark open hole;
//   * eight coral-red limbs grow out of flat dark holes: two thick front legs (one out of the left side, one out of the lower
//     right of the front, arching over) and one at the back right, each ending in a forked foot; two thin forked arms at the
//     sides, and two plain whips standing up from the notch and the front.
// It has no face. Bones the animation moves (generic, data-driven): body, head (the towers), leg_l0..2, leg_r0..2, tent_0..1.
const { model, solid, mottle3, noise3, hash3, smooth, sub, add, scl, cross, norm, dot, basis } = require('../sculpt');

// The points below are read off the art at 25 px; the model is built K times as large, because the cells of the honeycomb need
// the pixels (the size in the game comes from sizes.js). Widths of limbs are model pixels.
const K = 3.2, big = p => scl(p, K);
const m = model();

const SURFACE = [];   // every piece of coral, in units of the art: the honeycomb is laid out over all of them together
/** A flat piece with the outline pts (convex), facing away from `inside`; only its outer face is drawn. along: its pixel rows. */
const facet = (name, parent, pts, mat, inside, along, g = 0.25) => {
  const k = pts.length, c = scl(pts.reduce((a, b) => add(a, b)), 1 / k);
  let n = [0, 0, 0];
  pts.forEach((p, i) => { n = add(n, cross(sub(p, c), sub(pts[(i + 1) % k], c))); });
  n = norm(n); if (dot(n, sub(c, inside)) < 0) n = scl(n, -1);
  const Q = basis(sub(along, scl(n, dot(along, n))), scl(n, -1)), q = pts.map(p => [0, 1].map(i => dot(sub(p, c), Q.map(r => r[i])))), xs = q.map(p => p[0]), ys = q.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(1, Math.ceil(x1 - x0 - 0.1)), h = Math.max(1, Math.ceil(y1 - y0 - 0.1)), lx = (x0 + x1 - w) / 2, ly = (y0 + y1 - h) / 2;
  const turn = Math.sign(q.reduce((s, a, i) => s + a[0] * q[(i + 1) % k][1] - a[1] * q[(i + 1) % k][0], 0));
  if (mat === coral) SURFACE.push({ c: scl(c, 1 / K), n, pts: pts.map(p => scl(p, 1 / K)) });
  m._put(m._add(name, parent, c, Q), [lx, ly, 0], [w, h, 1], mat, { mask: (f, px, py, W, H) => {
    if (f !== 'north') return false;
    // inside the outline, or no further than g from it (no long slivers at sharp corners)
    const u = px + 0.5 + lx, v = H - py - 0.5 + ly;
    let far = 99, within = true;
    q.forEach((a, i) => { const b = q[(i + 1) % k], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; if (l2 < 0.003) return; if (turn * (dx * (v - a[1]) - dy * (u - a[0])) < 0) within = false; const t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / l2)); far = Math.min(far, Math.hypot(u - a[0] - dx * t, v - a[1] - dy * t)); });
    return within || far <= g;
  } });
};
const mean = R => scl(R.reduce((a, b) => add(a, b)), 1 / R.length);
/**
 * The skin between closed eight-sided rings, both ends shut. Behind it, right under the edges where two pieces meet, two
 * crossed bars of the same coral per storey (from storey `from` on), so that nothing shows through the seams.
 */
const hull = (name, parent, rings, mat, from = 0) => {
  const last = rings.length - 1, span = (R, i) => [Math.min(...R.map(p => p[i])), Math.max(...R.map(p => p[i]))];
  for (let i = 0; i < last; i++) {
    const A = rings[i], C = rings[i + 1], inside = scl(add(mean(A), mean(C)), 0.5);
    for (let j = 0; j < 8; j++) { const t = (j + 1) % 8; facet(name + i + '_' + j, parent, [A[j], A[t], C[t], C[j]], mat, inside, sub(add(C[j], C[t]), add(A[j], A[t]))); }
    if (i < from) continue;
    const mid = R => { const [a, b] = span(R, 0), [c, d] = span(R, 2); return [(a + b) / 2, mean(R)[1], (c + d) / 2]; }, wide = k => Math.min(...[A, C].map(R => { const [a, b] = span(R, k); return b - a; })), cut = Math.max(...[A, C].map(R => Math.min(Math.abs(R[1][0] - R[2][0]), Math.abs(R[0][0] - R[7][0]))));
    const w = wide(0), d = wide(2), px = v => Math.max(1, Math.floor(v - 1.8)), a = mid(A), b = mid(C);
    if (name === 'lump') a[0] = b[0] = (a[0] + b[0]) / 2;   // upright: a wide short bar would dip at its corners
    m.bar(name + i + '_ina', parent, a, b, [px(w), px(d - cut * 2)], plain, { over: -0.3 }); m.bar(name + i + '_inb', parent, a, b, [px(w - cut * 2), px(d)], plain, { over: -0.3 });
  }
  facet(name + '_capa', parent, rings[0], mat, mean(rings[1]), [0, 0, 1]); facet(name + '_capz', parent, rings[last], mat, mean(rings[last - 1]), [0, 0, 1]);
};
/** An eight-sided ring between a left point [x, y] and a right point, from zf to zb, its corners cut by cl and cr. */
const ring = ([xl, yl], [xr, yr], zf, zb, cl, cr = cl) => {
  const y = x => yl + (yr - yl) * (x - xl) / (xr - xl), p = (x, z) => big([x, y(x), z]);
  return [p(xl + cl, zf), p(xr - cr, zf), p(xr, zf + cr), p(xr, zb - cr), p(xr - cr, zb), p(xl + cl, zb), p(xl, zb - cl), p(xl, zf + cl)];
};

// where the limbs come out: flat dark ovals painted on the surface [x, y, z, across, up]
const holes = [[2.9, 6.7, -7.4, 1.8, 1.55], [-6.2, 9.2, -5.6, 1.35, 1.8], [8.1, 11.6, -4.4, 1.35, 1.35], [-7.7, 13.1, -1.5, 1.2, 1.2], [-0.8, 16.4, -3.4, 1.6, 1.15], [2.4, 13.9, -3.9, 1.5, 1.05], [11.4, 9.6, 2.8, 1.5, 1.5], [-8.9, 9.6, 2.8, 1.5, 1.5]];
const hole = p => Math.min(...holes.map(([x, y, z, rx, ry]) => (Math.hypot((p[0] - x) / rx, (p[1] - y) / ry, (p[2] - z) * 0.5) - 1) * Math.min(rx, ry)));
// cells of the art with an open dark hole in them [x, y, which way the hole lies, how wide, how high]
const open = [[-2.9, 8.7, 0.2, 0.35, 0.75, 0.5], [0.2, 10.1, 0.35, 0.3, 0.65, 0.55], [-0.9, 12.3, 0.4, 0.15, 0.5, 0.5], [-3.3, 11.4, 0.5, 0, 0.3, 0.75], [-1.5, 14, 0.4, 0, 0.3, 0.6], [2, 12, 0.35, 0.1, 0.35, 0.55], [5.6, 11.4, -0.3, 0, 0.35, 0.6]];
const hexOf = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const cream = ['#dfd8b3', '#dad3ad', '#d5cda5', '#cfc69c'], range = { y: [3.6 * K, 25 * K], grad: 1.6, start: 0.3 };
const plain = solid(cream, { ...range, paint: mottle3(0.5, 7, 2) });
/** The painter lights up walls and undersides: a colour that would clip there loses its hue, so it is held back just enough. */
const safe = (c, n) => { const lit = n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1], top = Math.max(...c) * (0.8 / lit) ** 0.6; return hexOf(top > 255 ? c.map(v => v * 255 / top) : c); };
/**
 * The honeycomb, laid out over the whole coral at once, so that cells run on across the edges of the pieces: centres of cells of
 * many sizes scattered over the surface, large ones first, never nearer than a wall; every cell then swells until only the
 * wall is left between it and its neighbours. That gives round and oval cells, close together.
 */
const WALL = 0.42;
let cells;
const layCells = () => {
  cells = [];
  const near = (p, r) => cells.some(c => Math.hypot(p[0] - c.p[0], p[1] - c.p[1], p[2] - c.p[2]) < r + c.r + WALL);
  const within = (F, p) => F.pts.every((a, i) => { const b = F.pts[(i + 1) % F.pts.length], e = cross(sub(b, a), F.n), s = Math.sign(dot(e, sub(F.c, a))) || 1; return s * dot(e, sub(p, a)) >= 0; });
  const add1 = (p, F, r, i, dark) => { const a = hash3(i, 3, 1, 5) * Math.PI, X = norm(cross(Math.abs(F.n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], F.n)), Y = cross(F.n, X); cells.push({ p, r, dark, axis: add(scl(X, Math.cos(a)), scl(Y, Math.sin(a))), long: dark ? 1 : 1 + hash3(i, 5, 2, 9) * 0.45 }); };
  open.forEach((o, i) => { for (const F of SURFACE) if (F.n[2] < -0.5 && F.pts.length < 8) { const p = [o[0], o[1], F.c[2] - (F.n[0] * (o[0] - F.c[0]) + F.n[1] * (o[1] - F.c[1])) / F.n[2]]; if (within(F, p) && p[2] < -3.5) { add1(p, F, 1.0, i, o.slice(2)); break; } } });
  const spots = [];
  SURFACE.forEach((F, f) => {
    const X = norm(sub(F.pts[1], F.pts[0])), Y = cross(F.n, X), R = Math.max(...F.pts.map(p => Math.hypot(...sub(p, F.c)))), step = 0.4;
    for (let u = -R; u < R; u += step) for (let v = -R; v < R; v += step) { const j = [hash3(u * 10 | 0, v * 10 | 0, f, 1), hash3(u * 10 | 0, v * 10 | 0, f, 2)], p = add(F.c, add(scl(X, u + j[0] * step), scl(Y, v + j[1] * step))); if (within(F, p) && hole(p) > 0.75) spots.push([hash3(u * 10 | 0, v * 10 | 0, f, 3), p, F]); }
  });
  spots.sort((a, b) => a[0] - b[0]);
  [[1, 0.1], [0.84, 0.4], [0.7, 1], [0.54, 4], [0.38, 4], [0.26, 4]].forEach(([r, chance], pass) => spots.forEach(([, p, F], i) => { if ((chance === 4 || hash3(i, pass, 7, 3) < chance * 0.25) && hole(p) > r + 0.3 && !near(p, r)) add1(p, F, r, i); }));
};
const comb = (q, n) => {
  if (!cells) layCells();
  const p = scl(q, 1 / K), h = hole(p), base = rgb('#e8e0b8').map((v, i) => v - [10, 11, 14][i] * noise3(p, 3, 2));
  let a = 9, b = 9, cell = null;
  for (const c of cells) { const d = sub(p, c.p); if (Math.abs(d[0]) > 3.2 || Math.abs(d[1]) > 3.2 || Math.abs(d[2]) > 3.2) continue; const l = dot(d, c.axis), f = Math.sqrt(Math.max(0, dot(d, d) - l * l) + (l / c.long) ** 2) - c.r; if (f < a) { b = a; a = f; cell = c; } else if (f < b) b = f; }
  const px = 0.36, k = Math.min((b - a - WALL) / px, (0.2 - a) / (px * 0.8), (h - 0.28) / px) + 0.5, t = smooth(Math.max(0, Math.min(1, k)));
  let col = base;
  if (cell && t > 0) {
    // deep ochre in the middle of the front, pale at the edges, on the towers and behind
    const P = cell.p, m1 = smooth(1.45 - Math.hypot(P[0] - 1, (P[1] - 10) * 1.05, Math.max(0, P[2] + 5) * 0.75) / 11), pale = [232, 196, 156], midc = [232, 178, 112], deep = [224, 156, 56], [f, g, w] = m1 < 0.5 ? [pale, midc, m1 * 2] : [midc, deep, m1 * 2 - 1];
    let tone = f.map((v, i) => (v + (g[i] - v) * w) * (0.95 + 0.1 * hash3(P[0] * 50 | 0, P[1] * 50 | 0, 1, 4)));
    if (cell.dark) { const [dx, dy, rx, ry] = cell.dark, e = smooth((1 - Math.hypot((p[0] - P[0] - dx) / rx, (p[1] - P[1] - dy) / ry)) * Math.min(rx, ry) / 0.3 + 0.5), dk = rgb('#6b4312'); tone = tone.map((v, i) => v + (dk[i] - v) * e); }
    col = base.map((v, i) => v + (tone[i] - v) * t);
  }
  const o = smooth(0.5 - h / 0.36);
  if (o > 0) { const dk = rgb(h < -0.55 ? '#4f300c' : '#6b4312'); col = col.map((v, i) => v + (dk[i] - v) * o); }
  return safe(col, n);
};
const coral = solid(cream, { ...range, paint: comb });
const limb = solid(['#ea8a74', '#e27c66', '#d8705b', '#c4604d'], { y: [0, 10 * K], grad: 1.4, start: 0.4, paint: mottle3(0.7, 5, 4) });
const arm = solid(['#ea735d', '#db644f', '#cc5a46'], { y: [10 * K, 25 * K], grad: 1.2, start: 0.3, paint: mottle3(0.6, 5, 7) });

m.joint('body', null, big([0, 8, 0]));
m.joint('head', 'body', big([0, 14, 0]));
// the lump, closed by a rounded top under the towers
hull('lump', 'body', [
  ring([-5.4, 2.6], [9.4, 2.2], -6.8, 5, 2.2),
  ring([-8.6, 4.4], [11.6, 4], -7.6, 6.3, 3.2),
  ring([-9.4, 7.4], [12.4, 7.2], -7.4, 6.4, 3.8),
  ring([-8.2, 11.4], [10.2, 11.2], -5.3, 5.4, 3.3),
  ring([-7, 14.6], [7.2, 14.6], -3.5, 4.3, 2.4),
  ring([-5.4, 15.6], [5.6, 15.6], -2.5, 2.9, 1.6)], coral);
// the towers: each one starts inside the lump, goes on from it with the same width and ends blunt
hull('tower_l', 'head', [
  ring([-7, 12.5], [0.2, 12.5], -4, 4.4, 2.4, 0.2),
  ring([-7, 14.7], [0.2, 14.7], -3.5, 4.3, 2.4, 0.2),
  ring([-9, 16.9], [-0.9, 18.1], -3.3, 4.2, 2.2, 1.4),
  ring([-11.4, 19.4], [-3.5, 21], -3, 4.3, 2.2, 2),
  ring([-10.9, 21.9], [-5, 23], -2.1, 3.7, 1.7),
  ring([-9.4, 23.3], [-6.2, 23.6], -0.9, 2.6, 0.9)], coral, 1);
hull('tower_r', 'head', [
  ring([-0.2, 12.5], [7.3, 12.5], -4, 4.4, 0.2, 2.4),
  ring([-0.2, 14.7], [7.2, 14.7], -3.5, 4.3, 0.2, 2.4),
  ring([0.4, 18], [6.8, 17.8], -3, 4.1, 1.4, 1.9),
  ring([1.5, 21.5], [7.3, 21.5], -2.6, 4, 1.8),
  ring([2.2, 23.9], [6.8, 23.9], -1.9, 3.5, 1.5),
  ring([3.1, 25], [5.9, 25], -0.8, 2.3, 0.8)], coral, 1);

/** A limb: a smooth rod w0 -> w1 thick (grid units), its first point sunk in the coral, then toes: tapers [points, w0, w1]. */
const grow = (joint, pts, w0, w1, mat, toes, parts = 6, round = false) => {
  m.joint(joint, 'body', big(pts[0]));
  // the two in front are round: four flat rods, each turned by 45 degrees against the last, make an eight-sided one
  if (!round) m.taper(joint + '_limb', joint, pts.map(big), w0 * K, w1 * K, mat, { parts });
  else { const d = norm(sub(pts[1], pts[0])), a = norm(cross(d, [0, 0, 1])), b = cross(a, d); [[1, 0], [0, 1], [1, 1], [1, -1]].forEach(([x, y], i) => m.taper(joint + '_limb' + 'abcd'[i], joint, pts.map(big), [w0 * K, w0 * K * 0.42], [w1 * K, w1 * K * 0.42], mat, { parts, ref: norm(add(scl(a, x), scl(b, y))) })); }
  toes.forEach(([q, a, b], i) => m.taper(joint + '_toe' + i, joint, q.map(big), a * K, b * K, mat, { parts: q.length > 2 ? 3 : 1 }));
};
/** A foot: from the ankle A a common root to the fork F, two long toes from there, one toe back. All end in a point on the ground. */
const foot = (A, F, tips, back, w = 1.3) => { const mid = (a, b, h) => [(a[0] + b[0]) / 2, h, (a[2] + b[2]) / 2], fr = add(scl(F, 0.75), scl(A, 0.25)); return [[[add(A, [0, 0.35, 0]), F], w * 1.15, w * 0.95], ...tips.map(t => [[fr, mid(F, t, F[1] * 0.75), t], w * 0.85, 0.28]), [[A, mid(A, back, A[1] * 0.6), back], w * 0.95, 0.28]]; };
// front left: straight out of the corner of the front, over the edge and down, the foot well out to the side
grow('leg_l0', [[-3.8, 8.4, -2.6], [-6, 9.2, -5.8], [-8.2, 9.6, -7.4], [-10.4, 8.8, -6.4], [-12, 6.6, -4], [-13.2, 4.2, -1], [-14, 2, 1.8]], 1.6, 1.35, limb, foot([-14, 2, 1.8], [-15.4, 1.35, 2.2], [[-18.6, 0.2, 3.8], [-17.6, 0.2, -1.6]], [-10, 0.2, -0.6], 1.25), 9, true);
// front right: the thickest, out of the lower right of the front, an arch
grow('leg_r0', [[2, 5.7, -3.2], [2.9, 6.7, -6.6], [4, 8, -8.7], [5.8, 8.5, -9.7], [7.7, 7.2, -10], [9.1, 4.8, -10.3], [10.6, 2.1, -10.8]], 2.4, 1.75, limb, foot([10.6, 2.1, -10.8], [12.3, 1.4, -11], [[16.6, 0.2, -10], [14.6, 0.2, -14]], [5.8, 0.2, -12], 1.6), 9, true);
// back right, and its counterpart hidden in the art
grow('leg_r1', [[9, 8.4, 1.6], [12.4, 10.2, 3.6], [14.4, 9.2, 4.8], [15.7, 6, 6], [16.7, 1.6, 7.2]], 1.8, 1.5, limb, foot([16.4, 1.8, 7], [17.4, 1.2, 7.4], [[19.8, 0.2, 5.6], [19, 0.2, 10.2]], [13.8, 0.2, 9.2], 1.2), 8);
grow('leg_l1', [[-6.8, 8.4, 1.6], [-9.8, 10.2, 4.4], [-11.4, 9.2, 6.6], [-12.4, 6, 9], [-13, 1.8, 11]], 1.8, 1.5, limb, foot([-13, 1.8, 11], [-13.8, 1.2, 11.7], [[-16.8, 0.2, 11.4], [-13.6, 0.2, 15]], [-9.6, 0.2, 12], 1.2), 8);
// the thin forked arms
grow('leg_r2', [[6.8, 10.4, -3], [9.4, 12.8, -5.7], [11.4, 14.4, -6]], 1.3, 0.95, arm, [[[[11.1, 14.1, -6], [12.5, 15.8, -6], [13.2, 17.8, -5.8]], 0.95, 0.3], [[[11.1, 14.1, -6], [11.7, 15.5, -6.5], [12.2, 17, -6.9]], 0.8, 0.3]], 4);
grow('leg_l2', [[-6, 12, -1], [-8.8, 13.9, -1.8], [-10.4, 14.8, -2.2]], 1.3, 0.95, arm, [[[[-10.1, 14.7, -2.1], [-11.9, 15.2, -2.3], [-13.7, 15.1, -2.3]], 0.95, 0.3], [[[-10.1, 14.7, -2.1], [-11.6, 14.5, -2.8], [-12.9, 14.2, -3.2]], 0.8, 0.3]], 4);
// the two whips
for (const [n, pts] of [['tent_0', [[-0.6, 14.6, -2.6], [-0.9, 17.8, -5], [-1.3, 20.2, -5.3], [-1.8, 22.2, -5.3], [-2.9, 24.2, -5.1], [-4.6, 25.4, -4.9]]], ['tent_1', [[2.4, 12.2, -3.4], [2.3, 15.2, -5.9], [2.3, 17.8, -6.3], [3.1, 20, -6.3], [4.6, 21.6, -6.1]]]]) grow(n, pts, n === 'tent_0' ? 1.6 : 1.25, 0.3, arm, [], 7);

module.exports = { fossil_stalker: m.done() };
