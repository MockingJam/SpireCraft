// Vine Shambler (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 37 px tall, 47 px long
// (seen from about yaw -60, pitch 5: the left legs stand further forward than the right ones, a pacing walk):
//   * a gorilla of straw-yellow vines on all fours, the back one high arch falling to the rump; no eyes;
//   * the head hangs low in front, as big as the shoulders, with one huge slanting mouth: dull red lips, pink inside,
//     small blunt cream teeth above and below, a beard of vines under it;
//   * front arms like tree trunks: a thin upper arm, then a cone of roots, 16 px wide at the ground;
//   * thin raw salmon-red hind legs, bent the wrong way: thigh straight down to a pointed stump, shank going back from it, then
//     down to a root foot; the hips tied round with vines;
//   * teal leaves scattered over head, back and flanks (13, each a small almond by itself), paler vines hanging in loops over the mass, two long upright yellow
//     blades on the head, a curling shoot behind them, a loop of vine on the rump.
// Bones the animation moves: body, head, jaw, arm_l, arm_r, leg_l, leg_r, tent_0 .. tent_3 (the loose shoots).
const { model, solid, stripe3, fade3, mottle3, noise3, fromAngles, add, sub, scl, dot, cross, norm, len } = require('../sculpt');

const STRAW = ['#d8bc5c', '#c8ac50', '#b59845', '#998038', '#75602b'];
// vines: dark lines that wind along the mass
const strands = (at, seed, period = 4.4) => stripe3('#715d28', { at: p => at(p) + noise3(p, 11, seed) * 4, period, width: 1.2, soft: 0.5, amount: 0.62 });
const lit = (at, seed) => stripe3('#dcc268', { at: p => at(p) + noise3(p, 11, seed) * 4 + 2.2, period: 4.4, width: 0.9, soft: 0.8, amount: 0.4 });
const round = (yc, r) => p => Math.atan2(Math.abs(p[0]), p[1] - yc) * r, lengthwise = round(20, 9), over = round(18, 8), upright = p => p[0] * 0.8 + p[2] * 0.9;
// on the rump a few long vines run from the spine straight down and round it
const meridian = p => Math.atan2(p[2] - 7, Math.abs(p[0]) + 0.01) * 9.5;
const straw = solid(STRAW, { y: [10, 33], grad: 1.8, start: 0.45, paint: [mottle3(0.4, 6, 3), strands(lengthwise, 4), lit(lengthwise, 9)] });
const hips = solid(STRAW, { y: [10, 33], grad: 1.6, start: 0.35, paint: [stripe3('#6a5826', { at: meridian, period: 4.9, width: 1, soft: 0.3, amount: 0.6, where: p => p[2] > 9 }), stripe3('#d3b85f', { at: p => meridian(p) + 2.2, period: 4.9, width: 0.9, soft: 0.6, amount: 0.35, where: p => p[2] > 9 })] });
// the chin: upright lines only, so that no nested rectangles come out on its front
const beard = solid(STRAW, { y: [8, 27], grad: 1.5, start: 0.5, paint: stripe3('#7d6830', { at: p => p[0] + p[2] * 0.5, period: 3, width: 0.9, soft: 0.4, amount: 0.5 }) });
const face = solid(STRAW, { y: [10, 31], grad: 1.6, start: 0.45, paint: [mottle3(0.4, 5, 5), strands(over, 6), lit(over, 2)] });
const trunk = solid(STRAW, { y: [0, 25], grad: 1.4, start: 0.8, paint: [mottle3(0.3, 5, 7), strands(upright, 8, 3), lit(upright, 3)] });
const pale = solid(['#dcc574', '#cfb766', '#bda454'], { y: [5, 33], grad: 1.2, start: 0.5 }), shoot = solid(['#bfa249', '#a98e3f', '#8d7534'], { y: [24, 37], grad: 1.6, start: 0.4 });
const raw = solid(['#e88668', '#d6775b', '#bf6750', '#9d5140', '#7a3e32'], { y: [0, 21], grad: 1.7, start: 0.4, paint: [mottle3(0.5, 4, 2), stripe3('#8a4536', { at: p => p[0] + p[2] * 0.8 + noise3(p, 5, 3) * 3, period: 2.2, width: 0.4, amount: 0.6 })] });
const teal = solid(['#1fae98', '#159480', '#10705f', '#0c594e'], { y: [14, 37], grad: 0.6, start: 0.6, paint: mottle3(0.8, 3, 4) });
const lip = solid(['#a55a4d', '#8f4a40', '#743a33'], { y: [12, 27] }), tooth = solid(['#f4e2d6', '#e6cfc0'], { y: [12, 27] });
const maw = solid(['#7a3a38', '#5a2a2c', '#401c20'], { y: [14, 26], paint: fade3('#d57f72', { at: p => p[2], from: -11.5, to: -16, amount: 0.95 }) });

const m = model();
/**
 * A wedge without a single step, for horns, beaks and limbs: from one cross-section [across, deep] to the next, no less than half
 * as big, four bars run along the four edges and lie on top of each other at the thin end, so that their own sides are the outline.
 */
const loft = (name, parent, pts, ws, mat, ref) => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [w0, d0] = ws[i], [w1, d1] = ws[i + 1], y = norm(sub(pts[i + 1], pts[i])), r = typeof ref === 'function' ? ref(y) : ref, z = norm(sub(r, scl(y, dot(r, y)))), x = cross(y, z);
    const bw = Math.max(Math.min(w0, w1), Math.max(w0, w1) / 2), bd = Math.max(Math.min(d0, d1), Math.max(d0, d1) / 2), W = Math.max(1, Math.ceil(bw - 0.05)), D = Math.max(1, Math.ceil(bd - 0.05)), g = Math.max(-0.42, (bw - W) / 2, (bd - D) / 2);
    const off = (v, s) => Math.max(0, (v - s - 2 * g) / 2), u = [off(w0, W), off(w1, W)], v = [off(d0, D), off(d1, D)], both = q => (Math.max(...q) < 0.1 ? [0] : [-1, 1]), l = len(sub(pts[i + 1], pts[i])), o = (Math.max(1, Math.round(l + 0.45 - 2 * g)) - l) / 2;
    let n = 0;
    for (const a of both(u)) for (const b of both(v)) m.bar(name + '_' + i + 'abcd'[n++], parent, add(pts[i], add(scl(x, a * u[0]), scl(z, b * v[0]))), add(pts[i + 1], add(scl(x, a * u[1]), scl(z, b * v[1]))), [W, D], mat, { ref: z, over: o, inflate: +g.toFixed(3) });
  }
};
// A(u, v, x): the point u to the right and v up in the art, x to the side of the middle line
const A = (u, v, x) => { const z = (u - 22 - 0.5 * x) / 0.866; return [x, v - 1 + 0.09 * (0.866 * x - 0.5 * z), z]; };
m.joint('body', null, [0, 18, 4]);
m.ball('shoulders', 'body', [0, 25, -2.5], [17, 15, 15], straw);
m.ball('belly', 'body', [0, 25, 5], [15, 13, 13], straw, { cut: 3 });
m.ball('rump', 'body', [0, 20.8, 11.3], [15, 17, 12], hips, { cut: 4 });
m.tilt('slope', 'body', [0, 27, 9.4], [10, 5, 10], [-26, 0, 0], hips);
m.bar('spine', 'body', [0, 30.6, -7], [0, 30.6, 6], [9, 4], straw);
m.bar('nape', 'body', [0, 27, -4], [0, 24.2, -11.4], [13, 11], straw);
m.ball('croup', 'body', [0, 21, 14.6], [12, 12, 7], hips, { cut: 3 });

// ---- head: everything lies along the slope of the mouth (28 degrees down to the front)
const c28 = Math.cos(28 * Math.PI / 180), s28 = Math.sin(28 * Math.PI / 180), H = (x, along, up) => [x, 20.4 + along * s28 + up * c28, -13.2 + along * c28 - up * s28], S = [28, 0, 0];
m.joint('head', 'body', [0, 25, -7]);
// a ball turned as a whole: the kit's own, built upright and then set down at c with the turn rot
const app = (Q, v) => Q.map(q => q[0] * v[0] + q[1] * v[1] + q[2] * v[2]);
const turnedBall = (name, parent, c, size, rot, mat, o) => {
  const t = model(), Q = fromAngles(rot);
  t.ball(name, null, [0, 0, 0], size, mat, o);
  for (const b of t.bones) { const e = t.map[b.name], f = m._add(b.name, b.parent || parent, add(c, app(Q, e.P)), Q.map(q => [0, 1, 2].map(j => q[0] * e.Q[0][j] + q[1] * e.Q[1][j] + q[2] * e.Q[2][j]))); for (const { from, size: sz, mat: mt, ...x } of b.cubes) m._put(f, sub(from, b.pivot), sz, mt, x); }
};
turnedBall('skull', 'head', H(0, 1.3, 5), [14, 5, 13], S, face, { cut: 3, flat: 'down' });
turnedBall('snout', 'head', H(0, -3.3, 4.9), [11, 5, 10], S, face, { cut: 2, flat: 'down' });
// the cut corners of the two balls are closed with a peg each, else a dark triangle shows there
for (const s of [-1, 1]) { const q = s < 0 ? 'l' : 'r'; m.bar('skull_c' + q, 'head', H(3.4 * s, -1.6, 3.9), H(5 * s, -3.2, 5.5), [2, 2], face, { over: -0.05 }); m.bar('snout_c' + q, 'head', H(3 * s, -5.8, 4.9), H(4.15 * s, -6.95, 6.05), [1, 1], face, { inflate: 0.15, over: -0.15 }); }
const THIN ={ inflate: -0.1 }, SUP = [0, c28, -s28];
m.tilt('lip_u', 'head', H(0, 1.6, 2.3), [13, 1, 13], S, lip, THIN); m.tilt('lip_uf', 'head', H(0, -4.4, 2.25), [10, 1, 7], S, lip, THIN);
m.tilt('maw', 'head', H(0, 2, 0), [11, 4, 12], S, maw);
m.joint('jaw', 'head', H(0, 8, -1));
m.tilt('lip_d', 'jaw', H(0, 2, -2.3), [13, 1, 12], S, lip, THIN); m.tilt('lip_df', 'jaw', H(0, -3.4, -2.35), [10, 1, 7], S, lip, THIN);
// the corners of the mouth are cut off at a slant, so that the wide lips run on into the narrow ones in front
for (const s of [-1, 1]) { const q = s < 0 ? 'l' : 'r'; m.bar('lip_c' + q, 'head', H(5.7 * s, -4, 2.28), H(3.7 * s, -6.6, 2.28), [2, 1], lip, { ref: SUP, inflate: -0.08, over: 0.3 }); m.bar('lip_e' + q, 'jaw', H(5.7 * s, -3, -2.32), H(3.7 * s, -5.6, -2.32), [2, 1], lip, { ref: SUP, inflate: -0.08, over: 0.3 }); }
m.tilt('chin', 'jaw', H(0, 2.4, -4.3), [12, 3, 12], S, beard); m.tilt('chin_f', 'jaw', H(0, -2.6, -3.8), [9, 2, 7], S, beard);
m.box('jaw', [-5, 11, -15.6], [10, 5, 8], beard); m.box('jaw', [-4, 10.4, -16.4], [8, 4, 10], beard); m.box('jaw', [-6, 12, -13.6], [12, 5, 6], beard);
// teeth: blunt pegs that sit in the lip, smaller toward the corner of the mouth, the lower ones under the gaps of the upper ones
let tn = 0;
const peg = (part, x, along, up, g) => m.tilt('tooth' + tn++, part, H(x, along, up), [1, 1, 1], S, tooth, { inflate: g });
for (const s of [-1, 1]) {
  [-4.2, -2.3, -0.4, 1.4, 3].forEach((a, i) => peg('head', 6.1 * s, a, 1.6, -0.1 - i * 0.03)); [-3.2, -1.3, 0.5, 2.2].forEach((a, i) => peg('jaw', 6.1 * s, a, -1.6, -0.1 - i * 0.03));
  for (const x of [1.2, 3.3]) peg('head', x * s, -7.4, 1.6, -0.1);
  peg('jaw', 2.4 * s, -6.35, -1.6, -0.1);
}
peg('jaw', 0, -6.35, -1.6, -0.1);
// the beard ends in uneven strands
[[-4.4, -14.6, 9.2], [-1.8, -15.9, 8.2], [1, -15.8, 9.6], [3.6, -14.8, 8.4], [-4.8, -10.8, 9.8], [4.8, -11, 8.8], [-2, -8.8, 9.2], [2.6, -8.6, 10]].forEach(([x, z, y], i) => m.taper('wisp' + i, 'jaw', [[x * 0.85, 11.6, z + 0.9], [x * 0.95, 10.4, z + 0.6], [x, y - 1, z + 1.2]], [2, 1.6], 0.2, beard, { parts: 6 }));

// ---- front arms: thin above, a cone of roots below; the right one stands further back
// a root: one colour from the elbow to the ground, a dark line along one edge, darker only where it goes into the soil
const root = (i, a, x) => solid([['#c4aa56', '#b99f4e'], ['#ab9145', '#9c833d'], ['#b79c4c', '#a78d43'], ['#9a823d', '#8a7336']][i % 4], { y: [0, 13], grad: 0.8, start: 0.2, paint: [p => { const s = dot(sub(p, a), x); return s > 0.55 ? { color: '#6c5929', t: 0.7 } : s < -0.6 ? { color: '#cfb45c', t: 0.45 } : 0; }, fade3('#6c5929', { from: 2.6, to: 0, amount: 0.5 })] });
const core = solid(['#94803a', '#837034', '#6c5b29'], { y: [0, 13], grad: 1.4, paint: (p, n) => (n[1] < -0.6 ? '#43361a' : 0) });   // its sole, seen when the arm swings up, is dark
for (const [s, dz, n] of [[-1, -5.7, 'arm_l'], [1, 0, 'arm_r']]) {
  m.joint(n, 'body', [7 * s, 23.5, -1 + dz]);
  const elbow = [8.4 * s, 12.6, -3.6 + dz], foot = [9 * s, 0, -6.4 + dz];
  m.taper(n + '_up', n, [[7.2 * s, 25, 0 + dz], elbow], [4.4, 5.4], [3.4, 3.6], trunk, { parts: 2 }); m.taper(n + '_up2', n, [[7.4 * s, 25, 0 + dz], elbow], [5.6, 3.6], [4.2, 2.6], trunk, { parts: 2 });
  // the inside, dark, closed at the bottom
  m.bar(n + '_core', n, add(elbow, [0, 0.4, 0]), [8.8 * s, 4, -5.5 + dz], [4, 5], core); m.bar(n + '_core2', n, [8.8 * s, 4.6, -5.4 + dz], [9 * s, 1.4, -6 + dz], [5, 7], core); m.ball(n + '_core3', n, [9 * s, 1.6, -6.4 + dz], [8, 2, 11], core, { cut: 0 });
  for (let i = 0; i < 10; i++) {   // the roots hang close to the elbow, spread in a hollow curve and run out flat over the ground to a point
    const a = i / 10 * 2 * Math.PI + 0.3, c = Math.cos(a), q = Math.sin(a), R = 1 / Math.hypot(c / 6.4, q / 9), out = [c, 0, q], long = 1 + 0.13 * Math.sin(i * 2.4 + s), axis = sub(foot, elbow);
    const r = (t, k) => add(add(elbow, scl(axis, t)), scl(out, k)), tang = norm(cross(axis, out)), mat = root(i, elbow, tang);
    const p = [r(-0.07 + (i % 3) * 0.04, 0.9), r(0.38, R * 0.29), r(0.66, R * 0.46), r(0.86, R * 0.7), r(0.93, R * 0.88), r(0.965, R * 1.08 * long)];
    m.taper(n + '_root' + i, n, p, [3, 2.6], 0.3, mat, { parts: 8, ref: out, ease: 3 });
  }
  m.taper(n + '_wind', n, [[9.8 * s, 21, 0.4 + dz], [10.6 * s, 17, -2.6 + dz], [10.4 * s, 13.4, -5.4 + dz], [12.4 * s, 9, -7 + dz], [14 * s, 4.4, -5 + dz], [14.8 * s, 1.4, -3 + dz]], 1.3, 0.6, pale, { parts: 7 });
}

// ---- hind legs: raw red, the thigh ends in a stump, the shank starts behind it
const FWD = [0, 0, 1];
for (const [s, dz, n] of [[-1, -4, 'leg_l'], [1, 0.8, 'leg_r']]) {
  m.joint(n, 'body', [5.5 * s, 19.5, 14 + dz]);
  loft(n + '_thigh', n, [[5.6 * s, 20.6, 15.8 + dz], [6.3 * s, 12.6, 12.8 + dz], [6.6 * s, 5.8, 9.9 + dz]], [[4, 4.4], [3.2, 3.6], [1.8, 1.8]], raw, FWD);
  m.taper(n + '_shank', n, [[6.5 * s, 8.8, 11.6 + dz], [6.8 * s, 10.3, 19 + dz]], [1.8, 2.8], [2, 2], raw, { parts: 3, ref: [0, 1, 0] });
  m.taper(n + '_shin', n, [[6.8 * s, 11.2, 18.3 + dz], [6.8 * s, 7, 19.8 + dz], [6.8 * s, 1.2, 21.3 + dz]], [2.4, 2.8], [1.8, 1.8], raw, { parts: 4, ref: FWD });
  for (const [i, x, z] of [[0, -0.4, -4], [1, 2.8, -1.6], [2, -2.4, -0.6], [3, 0.5, 4.2]]) m.taper(n + '_toe' + i, n, [[6.8 * s, 2.8, 21 + dz], [(6.8 + x * 0.45) * s, 1.2, 21.1 + z * 0.45 + dz], [(6.8 + x) * s, 0.4, 21 + z + dz]], 1.8, 0.5, raw, { parts: 3, ref: [0, 1, 0] });
  for (const [i, y, z0, z1] of [[0, 20.8, 11, 17.4], [1, 18, 10.6, 17], [2, 15.6, 10, 16]]) m.bar(n + '_tie' + i, n, [7.7 * s, y + 0.8, z0 + dz * 0.6], [7.7 * s, y - 0.4, z1 + dz * 0.6], [2, 1 + i % 2], straw, { ref: [0, 1, 0] });
}

// ---- leaves: a pointed almond of four slim bars, two on each side, that lie on each other at the root and at the tip and stand
// apart in the middle, so that all its edges are straight lines. A small one has hair-thin bars and a core between them; a
// large one (end: how long its point is) has broad bars that end early and a thin rod that runs out to the point
const almond = (name, parent, a, b, w, mat, f, belly = 0.45, end = 0) => {
  const v = end ? w / 2 : 0.36, W = Math.ceil(v - 0.01), g = (v - W) / 2, d = sub(b, a), y = norm(d), L = len(d), z = norm(sub(f, scl(y, dot(f, y)))), x = cross(y, z), mid = add(a, scl(d, belly)), a1 = add(a, scl(y, end / 2)), b1 = sub(b, scl(y, end));
  [[a1, -1], [a1, 1], [b1, -1], [b1, 1]].forEach(([p, s], i) => m.bar(name + '_' + i, parent, p, add(mid, scl(x, s * (w - v) / 2)), [W, 1], mat, { ref: f, inflate: +g.toFixed(3), over: 0.15 - g }));
  if (!end) m.bar(name + '_4', parent, add(a, scl(y, L * 0.2)), add(a, scl(y, L * 0.74)), [1, 1], mat, { ref: f, inflate: -0.16, over: 0.16 });
  else { m.taper(name + '_5', parent, [sub(b1, scl(y, 0.3)), b], [v, 0.5], 0.2, mat, { ref: f, parts: 4 }); m.taper(name + '_6', parent, [add(a1, scl(y, 0.3)), a], [v, 0.5], 0.3, mat, { ref: f, parts: 2 }); }
};
const vineOf = (name, parent, pts, parts, w0 = 1.3, w1 = 0.6, mat = pale) => m.taper(name, parent, pts.map(p => A(...p)), w0, w1, mat, { parts });

// ---- loose shoots
m.joint('tent_0', 'head', A(10.7, 29.6, 0));
almond('blade_a', 'tent_0', A(10.8, 28.4, -0.6), A(10.5, 36.9, -0.6), 1.8, shoot, [0.8, 0, -0.6], 0.5, 2.4);   // two separate long leaves
almond('blade_b', 'tent_0', A(11.4, 28.6, 1.6), A(13.5, 35.5, 2), 1.6, shoot, [0.8, 0, -0.6], 0.5, 2.2);
m.joint('tent_1', 'body', A(29, 32, 0));
vineOf('loop', 'tent_1', [[27.6, 31.6, 0], [29.8, 34.4, 0], [32, 35.4, 0], [33.8, 33.6, 0], [33.4, 30.4, 0], [32.4, 28.6, 0]], 7, 1.6, 1.4, shoot);
m.joint('tent_2', 'body', A(18.5, 25, 7));
vineOf('hang', 'tent_2', [[16.5, 25.4, 7.2], [19, 22, 8.2], [20.4, 19, 8], [20.2, 16.8, 7.4], [18.8, 17, 7]], 6, 1.2, 0.6);
m.joint('tent_3', 'head', A(7, 27, -4));
vineOf('curl', 'tent_3', [[7.4, 27.4, -4], [4.6, 26.6, -4.2], [2, 24.6, -4.4], [0.8, 22, -4.5], [1.2, 19.6, -4.4], [2.8, 18.2, -4]], 8, 1.1, 0.5);
vineOf('horn', 'body', [[12.6, 30, 0], [16, 32.2, 0], [18.4, 34, 0], [19.3, 37.4, 0]], 8, 3, 0.4, shoot);

// ---- pale vines hanging over the flanks, on both sides
vineOf('dra_r', 'body', [[21.5, 32.6, 5], [23.8, 30, 7.5], [27, 28.6, 7.9], [30.5, 28, 7.5]], 4);
vineOf('drb_r', 'body', [[29.8, 31.8, 4], [31.4, 27.4, 7.1], [32.6, 24, 7.9], [34.4, 21.8, 7.9], [37, 21.6, 7.5]], 6);
vineOf('drc_r', 'body', [[36.6, 25, 6.6], [36, 21.4, 7.9], [33.6, 18.6, 7.9], [31, 19, 7.9], [29.6, 22, 7.8]], 6);
vineOf('drd_r', 'body', [[19.4, 32.2, 5], [19.6, 29, 8.3], [20, 25.6, 8.9]], 3);
vineOf('dre_r', 'head', [[11.4, 28.4, 3.6], [13.2, 26.6, 6.9], [16.6, 25.2, 7.4]], 3);
vineOf('drf_r', 'jaw', [[13.4, 18.4, 6.2], [13.8, 14, 6.3], [12.6, 11, 5.9], [10.6, 10.4, 5.4]], 5);
vineOf('drg_r', 'head', [[8.6, 26.4, 4.2], [7.2, 24, 5.6], [7.4, 20.4, 5.6]], 3);

// ---- the leaves: root, tip, width; those on the flanks on both sides
const lf = (name, parent, a, b, w = 1.4) => almond(name, parent, A(...a), A(...b), w, teal, [0.85, 0.3, -0.45], 0.45, w > 2 ? 2.4 : 0);
lf('leaf_a', 'head', [8.8, 27.8, 0], [8.8, 31.4, 0]); lf('leaf_b', 'head', [12.6, 29.2, 2.6], [15, 33.8, 4]);
lf('leaf_c', 'body', [19.8, 32, 1], [22, 36.4, 2]); lf('leaf_d', 'body', [24.6, 32.2, -3], [24.6, 37, -4]); lf('leaf_f', 'body', [30, 34.2, 0], [32.2, 37.6, 0.5]);
lf('leaf_e', 'body', [25.6, 31.6, 2], [30, 37.6, 3], 3);
lf('leaf_g', 'body', [32.6, 30.2, 2], [36.8, 30.9, 3]); lf('leaf_h', 'body', [33.4, 28.8, 4], [37.6, 26.4, 5]);
lf('leaf_i_r', 'body', [16.8, 30, 6.4], [20.8, 29.4, 8.8]); lf('leaf_j_r', 'body', [17.8, 27.6, 8.6], [20.8, 23.6, 9.9], 1.4); lf('leaf_k_r', 'body', [22.6, 28.8, 8.5], [27.2, 26.2, 9.4], 1.4);
lf('leaf_m_r', 'head', [11.2, 27, 5.8], [13.8, 25, 7.2]); lf('leaf_n_r', 'jaw', [17, 20, 6.8], [18.4, 15.8, 7.6]);
m.mirror(/^(dr[a-g]|leaf_[a-z])_r(_\d+)?$/, s => s.replace(/_r/, '_l'));

module.exports = { vine_shambler: m.done() };
