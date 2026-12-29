// Phantasmal Gardener (Act 1, Underdocks, elite) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 42 px tall, 17 px deep:
//   * a garden eel: one smooth solid tube of even thickness standing in a tall S, cut off clean at the ground;
//   * at the top it bends forward and opens into a huge funnel mouth: a long pointed blade above, a curved scoop below;
//   * the funnel is hollow and dark red; along each jaw a ragged red frill of separate spikes, long above, short below;
//   * a dark slit and a dot for an eye;
//   * warm orange-brown hide, darker behind and at the foot, finely speckled; a ragged cream band down each side of the front;
//   * teal fins with darker rays, all ending in points: a torn fringe down the back, a long leaf from the nape, a leaf at the
//     throat, a tail-shaped one on each flank, a small one on the chest.
// Points are written as [gx, gy], the grid of the art; z = gx - 7 (front = small z).
// Bones the animation moves (scripted): body, seg_1 .. seg_4, head, tent_0 .. tent_3 (the fins).
const { model, solid, spot3, stripe3, noise3, smooth, clamp, scl, sub, add, dot, cross, norm } = require('../sculpt');

// Built K times as large as the grid, because the fins and the frill need the pixels (the size in the game comes from
// sizes.js). Points, x and paint are in grid units, widths and thicknesses in model pixels.
const K = 2.5, R = K / 1.5, px = v => Math.max(1, Math.round(v * R)), at = ([gx, gy], x = 0) => [x * K, gy * K, (gx - 7) * K], art = p => [p[2] + 7, p[1]];
const skinOf = (ramp, o) => solid(ramp, { ...o, ...(o.y ? { y: o.y.map(v => v * K) } : {}), paint: [].concat(o.paint || []).map(f => (p, n) => f(scl(p, 1 / K), n)) });
// the middle line of the body, from the ground to the back of the head
const S = [[6.3, 0], [5.7, 4], [5.2, 7.5], [5, 10], [5.35, 12.4], [6.3, 14.7], [7.7, 16.8], [9.5, 18.7], [11.3, 21], [12.5, 23.3], [13.15, 25.6], [13.3, 28], [12.7, 30.4], [11.1, 32.8]];
/** How far a point of the picture lies behind (+) or in front of (-) the middle line, and how far along it. */
function onBody(q) {
  let best = 99, off = 0, along = 0;
  for (let i = 0; i + 1 < S.length; i++) {
    const [a, b] = [S[i], S[i + 1]], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), k = clamp(((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / l / l), r = [q[0] - a[0] - k * d[0], q[1] - a[1] - k * d[1]], h = Math.hypot(...r);
    if (h < best) { best = h; off = (r[0] * d[1] - r[1] * d[0]) / l; along = i + k; }
  }
  return [off, along];
}
const mix = (a, b, t) => { t = clamp(t); const v = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), [x, y] = [v(a), v(b)]; return '#' + x.map((c, i) => Math.round(c + (y[i] - c) * t).toString(16).padStart(2, '0')).join(''); };
/** Cream or not: a band on either side of the front, its edge eaten away in bites, a broken brown line down the middle. */
const cream = p => {
  const q = art(p), [off, k] = onBody(q);
  if (q[1] > 29.4 || k > 12.1) return false;
  const front = off < -1.4, bite = noise3(p, 1.7, 6) - 0.5;
  if (front && Math.abs(p[0] + (noise3(p, 3.2, 21) - 0.5) * 2.4) < 0.4 + bite * 1.6) return false;
  return off < -0.4 + bite * 2.4;
};
const hide = skinOf(['#c89562', '#b98553', '#a37447', '#8a5f39'], { y: [0, 42], grad: 0.6, start: 0.6, paint: [
  p => { const q = art(p), [off] = onBody(q), low = smooth((9 - q[1]) / 8), v = (noise3(p, 4, 2) - 0.5) * 0.35; return mix(mix(off < -1.4 ? '#bd8c5d' : '#e0aa6e', '#a3744a', (off + 0.7) / 3.4 + v), '#8c5d36', low * smooth((off + 0.6) / 1.6) * 0.85); },
  spot3('#6d452a', { cell: 1.7, r: 0.4, seed: 4, chance: 0.4, amount: 0.55, where: p => onBody(art(p))[0] > -0.4 }),
  p => (cream(p) ? mix('#b9a898', '#dccfc2', art(p)[1] / 9 + (noise3(p, 3, 9) - 0.5) * 0.4) : 0),
  spot3('#a08f7e', { cell: 2, r: 0.4, seed: 31, chance: 0.35, amount: 0.6, where: cream }),
  spot3('#d3c5b7', { cell: 3, r: 0.75, seed: 12, chance: 0.4, amount: 0.95, where: p => { const o = onBody(art(p))[0]; return o > -0.3 && o < 1.4 && p[1] < 27 && p[1] > 1; } }),
] });
// the head: brown outside, dark red inside the funnel. gape(p, n): does this face look into the mouth?
const RED = '#6e2a2a', DEEP = '#3a0f11';
const skin = gape => skinOf(['#b58453', '#a07249', '#8a603b', '#754f30'], { y: [30, 42], grad: 1.8, start: 0.5, paint: [
  p => (noise3(p, 3.5, 5) - 0.5) * 1.1, spot3('#66421f', { cell: 2, r: 0.4, seed: 8, chance: 0.3, amount: 0.5 }),
  (p, n) => { const [x] = art(p); return gape(p, n) ? mix(mix(DEEP, RED, (9 - x) / 4), '#8a5a34', (2.2 - x) / 1.5) : 0; },
] });
const roof = skin((p, n) => (n[1] < -0.35 && n[2] < 0.3 && art(p)[0] < 9.2) || (n[2] < -0.4 && art(p)[0] > 3 && art(p)[0] < 8)), floor = skin((p, n) => (n[1] > 0.35 && art(p)[0] < 9.2) || (n[2] < -0.4 && art(p)[0] > 2.6 && p[1] > 31.4)), wall = skin((p, n) => p[0] * n[0] < -0.01 || (n[2] < -0.5 && Math.abs(p[0]) < 2));
const throat = solid([DEEP, DEEP], { grad: 0 });
const red = skinOf(['#ad4141', '#983737', '#7f2c2d', '#651f21'], { y: [30, 41], grad: 1, start: 0.3, paint: p => (noise3(p, 2.5, 3) - 0.5) * 1.2 });
const teal = r => skinOf(['#93d6cf', '#7cc6bf', '#68b4ac'], { y: [8, 36], grad: 1.4, start: 0.5, paint: r });
const green = r => skinOf(['#8cc4ac', '#5fb79c', '#4eaf95', '#449c88'], { y: [13, 33], grad: 0.8, start: 1, paint: r });

const m = model();
/** A round piece of the body, w wide and d deep (pixels): two crossing bars, and a strip laid over each of the four corners. */
const round = (name, bone, A, B, w, d, over = 0.7) => {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [0, (A[0] - B[0]) / l, (B[1] - A[1]) / l];
  m.bar(name, bone, at(A), at(B), [w, d - 6], hide, { over, ref: n }); m.bar(name + 'b', bone, at(A), at(B), [w - 6, d], hide, { over, ref: n });
  let k = 0;
  for (const s of [-1, 1]) for (const q of [-1, 1]) {
    const u = s * (w / 2 - 1.5 - 0.36), v = q * (d / 2 - 1.5 - 0.36), go = P => { const c = at(P); return [c[0] + u, c[1] + n[1] * v, c[2] + n[2] * v]; };
    m.bar(name + 'c' + k++, bone, go(A), go(B), [4, 1], hide, { inflate: 0.1, over: over + 0.1, ref: [s, n[1] * q, n[2] * q], mask: f => f !== 'east' && f !== 'west' });
  }
};
m.joint('body', null, at([5.4, 6]));
m.joint('seg_1', 'body', at(S[3])); m.joint('seg_2', 'seg_1', at(S[6])); m.joint('seg_3', 'seg_2', at(S[8])); m.joint('seg_4', 'seg_3', at(S[11]));
const BONE = ['body', 'body', 'body', 'seg_1', 'seg_1', 'seg_1', 'seg_2', 'seg_2', 'seg_3', 'seg_3', 'seg_3', 'seg_4', 'seg_4'];
for (let i = 0; i + 1 < S.length; i++) round('tube' + i, BONE[i], S[i], S[i + 1], 12, 10, i ? 0.8 : 0);

// ---- head: a hollow funnel of two long jaws. Thin roof and floor, side walls, a dark back wall
m.joint('head', 'seg_4', at([11.6, 32]));
/** A slab whose outer face lies on the line A -> B of the picture; side -1: the flesh is below it, 1: above it. */
const slab = (name, A, B, side, w, t, mat, over = 0.7) => { w = px(w); t = px(t); over *= R; const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [(B[1] - A[1]) / l * side * t / 2 / K, -(B[0] - A[0]) / l * side * t / 2 / K]; m.bar(name, 'head', at([A[0] + n[0], A[1] + n[1]]), at([B[0] + n[0], B[1] + n[1]]), [w, t], mat, { over, ref: [0, 1, 0] }); };
// the back of the head: a strip in the middle and one turned aside on either side of it, running down onto the neck
slab('crown_a', [13.5, 30.9], [12, 33.15], -1, 3.6, 3, roof, 0.4); slab('crown_a2', [12.3, 32.75], [10.4, 34.9], -1, 3.6, 3, roof, 0.4);
for (const s of [-1, 1]) for (const [i, A, B, x0, x1] of [[0, [13.5, 30.9], [12, 33.15], 1.7, 1.72], [1, [12.2, 32.85], [10.35, 34.95], 1.72, 1.76]]) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [(B[1] - A[1]) / l, -(B[0] - A[0]) / l], q = k => at([(i ? B : A, k)[0] - n[0] * 0.72, k[1] - n[1] * 0.72], 0), a = q(A), b = q(B);
  a[0] = s * x0 * K; b[0] = s * x1 * K;
  m.bar('crown_s' + i + (s < 0 ? '_l' : '_r'), 'head', a, b, [3, 2], roof, { over: 0.8, mask: f => f !== 'east' && f !== 'west', ref: norm([s * 0.62, n[1], n[0]]) });
} slab('crown_b', [10.8, 34.8], [7.6, 36.9], -1, 7, 3, roof);
slab('up_a', [8, 36.6], [5, 38.7], -1, 7, 2, roof); slab('up_b', [5.4, 38.3], [3.5, 40], -1, 5, 2, roof);
m.taper('up_c', 'head', [at([4.4, 38.75]), at([2.7, 40.25]), at([1, 41.95])], [4.6 * R, 1.8 * R], [0.4 * R, 0.4 * R], roof, { parts: 7, ref: [0, 1, 0] });
slab('low_a', [11, 29.9], [7.2, 31.7], 1, 6, 3, floor); slab('low_b', [7.6, 31.6], [4.4, 32.3], 1, 7, 2, floor); slab('low_c', [4.8, 32.3], [2.4, 31.8], 1, 7, 2, floor, 0.4); slab('low_d', [2.8, 31.95], [1.2, 31.2], 1, 5, 2, floor, 0.3); slab('low_e', [1.5, 31.35], [0.3, 30.4], 1, 3, 1, floor, 0.2);
m.box('head', at([9.1, 31], -6 / K), [12, 7, 5], skin((p, n) => n[2] < -0.5)); m.box('head', at([8.6, 32], -4 / K), [8, 7, 2], throat);
for (const s of [-1, 1]) {
  const n = s < 0 ? '_l' : '_r', X = (x, w = 2) => (s < 0 ? -x - w / K : x);
  m.box('head', at([5.9, 32], X(1.6)), [2, 7, 12], wall); m.box('head', at([8, 31.1], X(1.45)), [2, 3, 7], skin(() => false));
  const side = (name, A, B, xa, xb, d) => m.bar(name + n, 'head', at(A, xa * s), at(B, xb * s), [2, px(d)], wall, { over: 0.7, ref: [0, 1, 0.01] });
  side('wu0', [8.3, 34.9], [5, 36.9], 2.1, 1.95, 3); side('wu1', [5.4, 37.4], [3.2, 39.5], 1.95, 1.2, 2);
  side('wl0', [6.8, 33], [3.8, 33], 2.1, 2.05, 2); side('wl1', [4.2, 32.9], [1.6, 32], 2.05, 1.3, 2);
  // the lower edge of the cheek, closed down to the floor of the mouth
  for (const [i, A, B] of [[0, [4.8, 32.95], [7.7, 32.35]], [1, [7.4, 32.45], [11.3, 30.6]]]) m.bar('jowl' + i + n, 'head', at(A, 2.02 * s), at(B, 2.02 * s), [2, 4], skin(() => false), { over: 0.4, ref: [0, 1, 0.01] });
  // the frill: a band along the inner edge of each jaw, and separate spikes that grow out of it
  const band = (name, A, B, xa, xb) => m.bar(name + n, 'head', at(A, xa * s), at(B, xb * s), [2, 2], red, { over: 0.5, ref: [0, 1, 0.01] });
  band('fu0', [6.3, 35.9], [4.3, 37.5], 2.05, 1.8); band('fu1', [4.4, 37.4], [2.7, 39.6], 1.8, 0.9);
  band('fl0', [7.4, 34.2], [3.8, 33.7], 2.1, 2.05); band('fl1', [4, 33.7], [1.6, 32.6], 2.05, 1.3); band('fl2', [1.8, 32.7], [0.7, 31.2], 1.3, 0.6);
  const spike = (name, A, C, xa, xc, w) => m.taper(name + n, 'head', [at(A, xa * s), at(C, xc * s)], w * K, 0.35 * R, red, { parts: 3 });
  [[[3.4, 39], [0.9, 40.2], 1.1, 1.3, 0.95], [[4.2, 37.9], [1, 38.4], 1.7, 2.1, 1.05], [[4.9, 37.1], [1.7, 36.9], 1.9, 2.5, 1], [[5.8, 36.3], [3.2, 35.7], 2, 2.5, 0.9]].forEach(([a, c, xa, xc, w], i) => spike('su' + i, a, c, xa, xc, w));
  [[[1.2, 31.8], [0, 33], 0.9, 1.1, 0.8], [[2, 32.8], [0.7, 34.3], 1.5, 1.8, 0.9], [[3.1, 33.4], [2, 35], 1.9, 2.3, 0.9], [[4.4, 33.8], [3.6, 35.1], 2.05, 2.5, 0.85], [[5.8, 34], [5.3, 35], 2.1, 2.5, 0.75]].forEach(([a, c, xa, xc, w], i) => spike('sl' + i, a, c, xa, xc, w));
}
// the frill runs on across the front of the lower lip
m.taper('sf', 'head', [at([0.9, 31.2]), at([0.3, 33])], 1.4 * R, 0.35 * R, red, { parts: 4 });

// ---- fins: flat, each ending in a point, slanting outward so that they show from the front and the back too
/**
 * A thin fin with the outline pts (convex, flat): along every edge a strip whose own straight side is that edge, and one piece
 * in the middle that lies over them and carries the rays, so that no edge is a staircase. axis: from the root to the tip.
 */
const fin = (name, bone, pts, axis, mat, t = 0.8, small = false) => {
  pts = pts.map(p => p.filter(v => v !== undefined)); const c = scl(pts.reduce((a, b) => add(a, b)), 1 / pts.length), N = pts.length, g = (t - 1) / 2;
  let n = [0, 0, 0]; pts.forEach((p, i) => { n = add(n, cross(sub(p, c), sub(pts[(i + 1) % N], c))); }); n = norm(n);
  const inward = pts.map((p, i) => { const e = norm(sub(pts[(i + 1) % N], p)); let w = cross(n, e); if (dot(w, sub(c, p)) < 0) w = scl(w, -1); return [p, w, e]; });
  const piece = (nm, O, X, Y, rim, off, keep) => {      // a slab in the plane of the fin: X across, Y along, O its origin
    const q = pts.map(p => [dot(sub(p, O), X), dot(sub(p, O), Y)]), x0 = rim ? 0 : Math.min(...q.map(v => v[0])), x1 = Math.max(...q.map(v => v[0])), y0 = Math.min(...q.map(v => v[1])), y1 = Math.max(...q.map(v => v[1])), W = Math.max(1, Math.ceil(x1 - x0 - 0.05)), H = Math.max(1, Math.ceil(y1 - y0 - 0.05)), ly = (y0 + y1 - H) / 2, lx = x0, Z = cross(X, Y), Q = [0, 1, 2].map(i => [X[i], Y[i], Z[i]]), up = dot(Z, n) * off;
    const inside = (x, y) => { const p = add(O, add(scl(X, x), scl(Y, y))); return inward.every(([a, w], i) => i === rim - 1 || dot(sub(p, a), w) >= keep); };
    m._put(m._add(nm, bone, O, Q), [lx + (rim ? g : 0), ly, -0.5 + up], [W, H, 1], mat, { inflate: g, mask: (f, px, py, w, h) => { const y = h - py - 0.5 + ly; return f === 'north' ? inside(px + 0.5 + lx, y) : f === 'south' ? inside(px + 0.5 + lx, y) : rim && f === 'east' ? inside(0.5 + lx, y) : false; } });
  };
  inward.forEach(([p, w, e], i) => { if (Math.hypot(...sub(pts[(i + 1) % N], p)) > 0.5) piece(name + '_e' + i, p, w, e, i + 1, 0, small ? 0.1 : 0.3); });
  const Y = norm(sub(axis, scl(n, dot(axis, n))));
  piece(name, c, cross(Y, n), Y, 0, 0.06, small ? 0.1 : 0.4); piece(name + '_b', c, cross(Y, n), Y, 0, -0.06, small ? 0.1 : 0.4);
};
/** The same fin on both sides: points [gx, gy]; x goes from xa at the root A to xb at the tip B. */
const pair = (name, bone, A, B, xa, xb, polys, mat) => { const d = [B[0] - A[0], B[1] - A[1]], l2 = d[0] ** 2 + d[1] ** 2, X = q => xa + (xb - xa) * ((q[0] - A[0]) * d[0] + (q[1] - A[1]) * d[1]) / l2; for (const s of [-1, 1]) polys.forEach((P, i) => fin(name + i + (s < 0 ? '_l' : '_r'), bone, P.map(q => at(q, s * X(q))), sub(at(B, s * xb), at(A, s * xa)), mat)); };
/** Two or three thin rays from root A to tip B that follow the outline: half(t) = half the width at t. */
const veins = (A, B, half, ks = [-0.36, 0, 0.36], color = '#4f978c', bend = 0) => p => {
  const q = art(p), d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d), t = ((q[0] - A[0]) * d[0] + (q[1] - A[1]) * d[1]) / l / l, c = ((q[0] - A[0]) * d[1] - (q[1] - A[1]) * d[0]) / l - bend * Math.sin(Math.PI * clamp(t)), h = half(clamp(t));
  const e = Math.min(...ks.map(k => Math.abs(c - k * 2 * h))); return e < 0.3 ? { color, t: 0.8 * smooth((0.3 - e) / 0.2) } : 0;
};
m.joint('tent_0', 'seg_4', at([14.2, 30])); m.joint('tent_1', 'seg_3', at([14.6, 25]));
// the sail down the back: one skin along the whole line of the back, drawn out into four points that sweep down and back, a notch
// under each. It leans a little to one side and the other, point by point, so that it shows from behind as well.
const green2 = green([p => { const [off, k] = onBody(art(p)), q = off - 2; return { color: '#357f74', t: 0.55 * smooth((0.34 - Math.abs(((k * 2.4 + q * 0.75) % 1.5 + 1.5) % 1.5 - 0.75)) / 0.2) }; }, p => { const q = onBody(art(p))[0] - 2; return q > 1 ? { color: '#9ccdb9', t: 0.6 * smooth((q - 1) / 1.6) } : 0; }]);
const back = (i, k, out) => { const [a, b] = [S[i], S[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k + (b[1] - a[1]) / l * out, a[1] + (b[1] - a[1]) * k - (b[0] - a[0]) / l * out]; };
const sail = (name, bone, lean, polys) => polys.forEach((P, i) => fin(name + i, bone, P.map(q => at(q, lean * Math.max(0, onBody(q)[0] - 1.8))), sub(at(P[P.length - 1]), at(P[0])), green2, 1.1));
const inn = (i, k = 0) => back(i, k, 1.6);
sail('sail_a', 'tent_0', 0.16, [[[12.6, 32.7], [13.6, 32], [14.2, 30.6], inn(11, 0.5)], [[13.4, 32.1], [15, 30.9], [15.2, 29.3], inn(11, 0.7)], [[14.2, 31.6], [15.6, 30.5], [17, 28.2], [14.9, 29.2]], [inn(12, 0.1), [14.3, 30.6], [15.5, 29.4], [15.6, 27.6], inn(11, 0)]]);
sail('sail_b', 'tent_0', -0.16, [[inn(11, 0.1), [15.4, 29], [16.3, 27.2], [16.5, 24.6], inn(10, 0)], [[15.7, 28.4], [16.5, 26.6], [16.9, 24.2], [15.9, 23.6], [15.2, 24.6]], [[15.6, 24.8], [16.95, 24.4], [16.5, 20.2], [15.8, 23]]]);
sail('sail_c', 'tent_1', 0.16, [[inn(10, 0.1), [15.6, 24.4], [15.1, 21.8], [13.6, 20.4], inn(8, 0)], [[13.6, 22], [15.1, 22], [14.4, 19.8], [13.1, 18.9], [12.6, 20]], [[13, 19.8], [14.5, 20.2], [13.8, 18.4], [12.1, 16.2]]]);
sail('sail_d', 'tent_1', -0.16, [[inn(8, 0.2), [13.4, 20.2], [12, 17.6], [10.6, 16.6], inn(6, 0.3)], [[10.4, 17.6], [12.1, 18.2], [11.2, 16], [9.9, 14.9], [9.3, 16]], [[9.8, 16], [11.2, 16.2], [10.4, 14.8], [8.9, 12.9]]]);
m.joint('tent_2', 'head', at([11.8, 32.6]));
const lens = w => t => w * Math.sin(Math.PI * (0.08 + 0.86 * t)) ** 0.8;
pair('nape', 'tent_2', [11.6, 32.4], [17.2, 35.1], 0.9, 1.9, [[[11.5, 32.35], [13.5, 32.4], [15.7, 33.5], [17.3, 35.1], [15, 34.95], [13, 34]]], teal(veins([11.6, 32.4], [17.2, 35.1], lens(0.95))));
pair('ear', 'tent_2', [11.2, 31.3], [13.2, 31], 2.4, 2.8, [[[11.1, 31.35], [11.9, 31.8], [13.1, 31.5], [13.1, 30.4], [12.2, 30.5]]], teal(veins([11.2, 31.3], [13.2, 31], t => 0.3 + 0.4 * t, [-0.3, 0.3])));
m.joint('tent_3', 'head', at([10.4, 30.6]));
pair('leaf', 'tent_3', [10.5, 30.5], [6.8, 25.7], 1.8, 3.2, [[[10.6, 30.55], [9, 30.35], [7.4, 29.4], [6.4, 27.8], [6.8, 25.7], [8.6, 27.1], [9.8, 28.9]]], teal(veins([10.5, 30.5], [6.8, 25.7], lens(1.3))));
for (const s of [-1, 1]) [[[11.2, 28.9], [10.7, 27.4], [9.8, 26.3]], [[11.6, 27.8], [11.5, 26], [10.3, 24.8]]].forEach((q, i) => m.taper('sliver' + i + (s < 0 ? '_l' : '_r'), 'tent_3', q.map((p, k) => at(p, s * (1.8 + k * 0.3))), 0.95 * R, 0.35 * R, green([]), { parts: 3 }));
// the flank: a thin stalk that widens into a tail with a notch
const flankPaint = teal(veins([8, 16.6], [6.9, 8.2], t => 0.15 + 1.05 * t, [-0.3, 0, 0.3], '#4f978c', 0.35));
pair('flank', 'seg_1', [8, 16.6], [6.9, 8.2], 2.42, 3.1, [[[8, 16.7], [8.25, 15.6], [7.75, 13.2], [6.85, 12.4], [7.4, 14.6]], [[7.5, 14], [7.9, 13.9], [7.45, 10.8], [6.15, 10.4], [6.7, 12.3]], [[6.2, 11.4], [7.1, 11.3], [7.05, 9.1], [5.35, 8.15]], [[6.7, 11.4], [7.6, 11.4], [7.75, 9.7], [8.5, 7.5], [6.75, 8.8]]], flankPaint);
for (const s of [-1, 1]) [[[3.9, 14], [2.6, 12.75], [2.7, 11.95], [3.9, 12.6]], [[2.9, 13], [0.8, 12.45], [0.8, 11.85], [2.9, 11.9]]].forEach((P, i) => fin('bib' + i + (s < 0 ? '_l' : '_r'), 'seg_1', P.map(q => at(q, s * (1.55 - q[0] * 0.32))), sub(at([0.8, 12.1]), at([3.8, 13])), teal(veins([3.8, 12.9], [0.8, 12.15], () => 0.35, [-0.4, 0.4]))));
// the eye: a dark slanting slit, a dot behind it, lying flat on the cheek
for (const s of [-1, 1]) { const X = 1.6 + 2 / K + 0.02, eye = skinOf(['#4a1214', '#4a1214'], { y: [0, 42] }), n = s < 0 ? '_l' : '_r'; for (const [k, P] of [['a', [[7.25, 33.1], [8.2, 33.95], [8.65, 33.6], [8.45, 32.95]]], ['b', [[8.95, 33.45], [9.3, 33.5], [9.35, 33.05], [9, 32.95]]]]) fin('eye_' + k + n, 'head', P.map(q => at(q, s * X)), [0, 0, 1], eye, 0.3, true); }

module.exports = { phantasmal_gardener: m.done() };
