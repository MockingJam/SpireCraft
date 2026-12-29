// Infested Prism (Act 2, Hive, elite) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 34 px tall, 31 px wide:
//   * a floating tetrahedron of wrinkled flesh standing askew: corners at the top (10, 33), low on the left (5.5, 5), far to
//     the right (30.5, 16) and one behind, low; the near side red, the long ridge to the right paler, the underside dark;
//   * long dark wrinkles that hug the eye and stream away to the right corner; pale raised folds over the eye;
//   * near the top left a black slanted hollow under a hood of folds (7 wide, 8 high) with one burning yellow six-sided eye;
//   * three small blue tetrahedra with curved wrinkles and ragged edges float round it: left, top right, below right.
// The art looks at it from yaw -20: P(s, y, z) turns a point read off the art (s across, y up) into space at the depth z.
// The wrinkles of the near side are the lines of the art, drawn in (s, y) on whatever faces the viewer.
// Bones the animation moves (generic, it hovers): body, tent_0..2 (the blue ones drift).
const { model, solid, mottle3, noise3, clamp, smooth, sub, add, scl, dot, norm, len } = require('../sculpt');

const P = (s, y, z) => [(s - 17 - 0.342 * z) / 0.94, y, z], across = p => 17 + p[0] * 0.94 + 0.342 * p[2];
const near = (s, y) => -4 + 0.3 * (y - 4.6 - 0.444 * (s - 5.6));   // the depth of the near side there
const inside = (pts, s, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [d, e] = pts[j]; if ((b > y) !== (e > y) && s < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
/** Lines read off the art, [[s, y, width], ...] each, laid on everything near the front side. */
const strokes = (color, list, amount = 0.95) => p => {
  const s = across(p), y = p[1];
  if (p[2] > near(s, y) + 4) return 0;
  let d = 9;
  for (const l of list) for (let i = 0; i + 1 < l.length; i++) { const [a, b, w = 1.2] = l[i], [c, e, v = 1.2] = l[i + 1], t = clamp(((s - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2)); d = Math.min(d, Math.hypot(s - a - t * (c - a), y - b - t * (e - b)) - (w + (v - w) * t) / 2); }
  return d < 0.08 ? { color, t: amount } : 0;   // hard-edged: a thin line that fades breaks up into dots
};
const HOLE = [[7.3, 20.4], [7.6, 22.3], [9.6, 22.7], [10.4, 25.4], [11.4, 26.4], [13.4, 25.8], [14.3, 24.6], [14.3, 21.2], [12.3, 20.8], [11.6, 19], [9.8, 17.8], [8.2, 18.6]];
const pit = p => { const s = across(p), y = p[1]; return p[2] < near(s, y) + 1.5 && inside(HOLE, s, y) ? '#0a0304' : 0; };
const DARK = [
  [[7.2, 18.6, 1], [8.4, 17, 1.2], [10.2, 16.6, 1.2], [11.8, 17.6, 1.2], [12.6, 19.4, 1]], [[7, 16.6, 1], [7.8, 15.2, 1.4], [9, 14.8, 1.4], [10.2, 15.6, 1]],
  [[14.8, 23.8, 1.6], [15.6, 22.2, 2.6], [17.3, 21, 1.6], [17.6, 19.3, 1.2], [16.6, 17.8, 1.2], [14.6, 16.4, 1.3], [12.6, 14.6, 1]],
  [[19.6, 17.8, 1], [18.6, 16.2, 1.2], [16.6, 15, 1.2], [14.8, 13.9, 1]],
  [[23.6, 18, 1.6], [23.6, 16.6, 2], [21.6, 14.8, 1.6], [19, 13.2, 1.4], [17, 12.4, 1.4], [14, 13.2, 1.4], [11.4, 13, 1.4], [9.4, 11.6, 1.4], [7.6, 10.9, 1.2], [6.4, 11.4, 1]],
  [[16.8, 11, 1], [14.6, 10, 1.2], [12.4, 9.4, 1.2], [10.6, 9, 1]], [[9.3, 9.9, 1], [7.6, 9.2, 1.1], [6, 9.7, 1]], [[9.4, 8.7, 1], [7.4, 8.3, 1], [6, 8.6, 1]],
  [[24.4, 14.6, 1], [25.8, 15.6, 1.2], [26.6, 17, 1]],
  [[18.8, 23.6, 1.2], [20.2, 22, 1.4], [21.8, 20, 1.4], [24.4, 18.4, 1.2], [28.4, 17.4, 1]], [[15.4, 26.6, 1], [16.6, 24.9, 1.2], [18.2, 24, 1]],
  [[7.4, 25.6, 1], [8.4, 27.4, 1.2], [10, 28.1, 1.2], [12.2, 27.7, 1.2], [14.2, 27.8, 1.2], [16, 26.4, 1]], [[8.4, 29.9, 1], [9.8, 30.5, 1], [11, 30.2, 1.4], [11.3, 29.6, 1]], [[16.4, 28, 1], [17, 26.8, 1.1], [17.9, 25.8, 1]]];
// the near side gets dark toward its lower edge
const shadow = p => { const s = across(p), base = s < 12 ? 5 + (s - 5.5) * 0.3 : s < 20 ? 7 + (s - 12) * 0.35 : 9.8 + (s - 20) * 0.5, t = clamp((base - p[1]) / 1.4 + 0.5) * 0.85; return t > 0.02 ? { color: '#3a1213', t } : 0; };
/** Curved wrinkles for the sides the art does not show: arcs round a point, unbroken, wandering slowly. */
const arcs = (color, c, period, width, amount = 0.9, seed = 1, wander = 1.5) => p => {
  const g = len(sub(p, c)) + (noise3(p, 7, seed) - 0.5) * wander * 2, v = ((g % period) + period) % period, k = smooth(0.5 - (Math.abs(v - period / 2) - width / 2) / 0.7) * amount;
  return k > 0.03 ? { color, t: k } : 0;
};
const T = P(10, 33.4, 4), L = P(5.6, 4.6, -4), R = P(30.8, 15.8, -4), K = P(24, 8.8, 12);
const redPaint = [mottle3(0.25, 7, 2), shadow, strokes('#481517', DARK)], RED = ['#b84445', '#a83a3b', '#983031', '#822a2b'];
const red = solid(RED, { y: [5, 33], grad: 1.5, start: 0.6, paint: [...redPaint, pit] }), rimRed = solid(RED, { y: [5, 33], grad: 1.5, start: 1, paint: redPaint });
const pale = solid(['#b55c5e', '#a34d4f', '#923f41', '#76292b'], { y: [8, 34], grad: 1.5, start: 0.4, paint: [mottle3(0.5, 5, 4), p => (p[2] > near(across(p), p[1]) + 4 ? arcs('#5a1d1f', R, 4.6, 1.1, 0.8, 5)(p) : 0), strokes('#481517', DARK), pit] });
const far = solid(['#94393b', '#7d2d2f', '#642325', '#4a1819'], { y: [5, 33], grad: 1.8, start: 0.5, paint: [mottle3(0.5, 5, 6), arcs('#3a1011', K, 4.4, 1.3, 0.9, 8)] });
const under = solid(['#551b1c', '#431415', '#320e0f'], { y: [5, 17], grad: 1.4, start: 0.6, paint: [mottle3(0.6, 5, 3), arcs('#22090a', L, 4, 1, 0.9, 2)] });
// the raised folds: pale on top, red on the flanks; the hood fades into the red of the face to the right
const toRed = p => { const s = across(p), t = clamp((s - 12) / 3); return t > 0.02 && p[1] < 28.2 ? { color: p[1] < 21 ? '#6e2224' : '#8a2d2e', t } : 0; };
const fold = solid(['#a8666b', '#965054', '#7f2d2e'], { y: [15, 31], grad: 0.8, start: 0.4, paint: [mottle3(0.5, 4, 9), (p, n) => (n[1] < -0.2 ? { color: '#5a1d1f', t: 0.8 } : 0)] });
const brow = solid(['#a8666b', '#9a5053', '#8a3a3c'], { y: [17, 28], grad: 1, start: 0.3, paint: [mottle3(0.4, 4, 9), toRed, (p, n) => (n[1] < -0.2 ? { color: '#4a1617', t: 0.7 } : 0)] });
const eye = solid(['#ffcf1a', '#ffbe05', '#f5a900'], { y: [19, 24], glow: true });

const m = model();
/** Flat sheets have two faces in the same place, lit differently, that flicker: keep only the one that looks away from c. */
const one = (names, c) => names.forEach(name => { const { bone, P: at, Q } = m.map[name]; for (const q of bone.cubes) { const keep = dot(Q.map(r => r[2]), sub(at, c)) > 0 ? 'south' : 'north', cut = q.mask; q.mask = (f, ...a) => f === keep && cut(f, ...a); } });
m.joint('body', null, [0, 17, 0]);
/** Four corners -> four flat sides and six edges; sides: materials of (0,1,2) (1,2,3) (0,2,3) (0,1,3), edges: [i, j, thickness, material]. */
const solid4 = (name, parent, c, sides, edges) => {
  const mid = scl(add(c[0], add(c[1], add(c[2], c[3]))), 0.25);
  [[0, 1, 2], [1, 2, 3], [0, 2, 3], [0, 1, 3]].forEach(([i, j, k], n) => m.tri(name + '_f' + n, parent, c[i], c[j], c[k], sides[n]));
  one([0, 1, 2, 3].map(n => name + '_f' + n), mid);
  edges.forEach(([i, j, w, mat], n) => {
    const q = t => add(c[i], scl(sub(c[j], c[i]), t)), inw = (p, k) => { const d = sub(mid, p), l = Math.hypot(...d); return add(p, scl(d, k / l)); };
    m.bar(`${name}_e${n}`, parent, inw(q(0), w * 0.35), inw(q(1), w * 0.35), [w, w], mat, { over: 0.2 });
    if (w > 2) m.bar(`${name}_m${n}`, parent, inw(q(0.22), w * 0.4), inw(q(0.8), w * 0.4), [w + 1, w + 1], mat);
  });
};
solid4('prism', 'body', [T, L, R, K], [red, under, pale, far], [[0, 1, 3, red], [0, 2, 3, pale], [1, 2, 2, red], [1, 3, 2, under], [2, 3, 2, under], [0, 3, 3, far]]);
// the crumpled tip
m.bar('tip', 'body', P(9.8, 28, 3), P(10.1, 33, 4), [3, 3], pale); m.bar('tip_b', 'body', P(10.6, 25.5, 2.8), P(10.4, 30.4, 3.8), [4, 4], pale);
/** A fold on the near side: points [s, y] of the art, `out` px in front of the face. */
const run = (name, pts, w, mat, out) => m.chain(name, 'body', pts.map(([s, y, o = out]) => P(s, y, near(s, y) - o)), w, mat, { ref: [0, 0.29, -0.96] });
run('fold_a', [[7.8, 26], [8.9, 28.6], [11.6, 29.2], [14.4, 28.8], [17, 26.6], [19.4, 24], [22, 20.6], [25, 18], [30, 16.1, 0.2]], [[2, 2], [2, 2], [2, 2], [2, 2], [2, 2], [1, 2], [1, 2], [1, 1]], fold, 0.7);
run('fold_b', [[18.8, 20.5], [18, 17.5], [14.8, 14]], [[1, 1], [1, 1]], red, 0.2);
run('fold_c', [[24, 17.5], [21, 14.5], [17, 12.5], [11, 13.2], [7, 11]], [[1, 1], [1, 1], [1, 1], [1, 1]], red, 0.2);
// the hood round the hollow; what is seen inside it is the near side itself, painted black, four pixels further back
m.bar('fill', 'body', P(8, 26, near(8, 26) - 0.4), P(14, 27.9, near(14, 27.9) - 0.4), [3, 3], red, { ref: [0, 0.29, -0.96], over: 0.4 });
run('hood', [[6.5, 19.4], [6.4, 22.8], [8.6, 24.6], [10.2, 27], [13.4, 27.2], [15.6, 24.6]], [[2, 2], [2, 3], [2, 4], [2, 4], [2, 3]], brow, 1);
run('lid', [[15.4, 25], [15.2, 21.2], [12.8, 19.6], [10.8, 16.9], [8, 17.2], [6.5, 19.6]], [[2, 2]], rimRed, 0.4);
const E = P(10.7, 21.4, 0), ez = near(10.7, 21.4) - 1.8;
m.box('body', [E[0] - 1.5, E[1] - 1, ez], [3, 2, 2], eye); m.box('body', [E[0] - 1, E[1] - 1.5, ez], [2, 3, 2], eye);

// the blue ones: wrinkles in arcs round the tip, ragged ledges along the two edges the art shows
const blue = (tip, seed) => solid(['#6cb8e0', '#5fa8d2', '#5194bb', '#417ca3'], { y: [0, 34], grad: 0.4, start: 0.8, paint: [mottle3(0.5, 4, seed), arcs('#2e5773', tip, 3.8, 1, 0.85, seed, 0.6)] });
const shade = (tip, seed) => solid(['#3f7396', '#335f7e', '#284c66'], { y: [0, 34], grad: 0.5, start: 0.8, paint: arcs('#1f3d53', tip, 3.8, 1, 0.8, seed, 0.6) });
[[P(0.2, 21.9, 5), P(6.8, 23.4, 2), P(4.8, 16.8, 3), P(8.6, 20, 10)],
  [P(20.4, 27.9, 3), P(29, 33.6, 1), P(26.6, 23.1, 0), P(30.2, 25.4, 8)],
  [P(23.5, -0.4, 1), P(17.4, 6.3, 3), P(23.2, 8.8, 0), P(26, 6, 8)]].forEach((c, i) => {
  const mid = scl(add(c[0], add(c[1], add(c[2], c[3]))), 0.25), b = blue(c[0], i + 3), s = shade(c[0], i + 3), N = 'blue_' + i;
  m.joint('tent_' + i, 'body', mid);
  solid4(N, 'tent_' + i, c, [b, s, b, s], [[0, 1, 2, b], [0, 2, 2, b], [1, 2, 2, b], [1, 3, 2, s], [2, 3, 2, s], [0, 3, 2, s]]);
  // ledges: short thicker pieces, each ending where a wrinkle runs
  [[0, 1, 0.36], [0, 1, 0.72], [0, 2, 0.5], [0, 2, 0.84], [1, 2, 0.5]].forEach(([p, q, t], k) => {
    const v = norm(sub(c[q], c[p])), at = add(add(c[p], scl(sub(c[q], c[p]), t)), scl(norm(sub(mid, add(c[p], scl(sub(c[q], c[p]), t)))), 0.6));
    m.bar(`${N}_l${k}`, 'tent_' + i, sub(at, scl(v, 0.9)), add(at, scl(v, 0.9)), [3, 2], b);
  });
});

module.exports = { infested_prism: m.done() };
