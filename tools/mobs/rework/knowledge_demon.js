// Knowledge Demon (Act 2, The Hive; boss) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 72 px tall, 62 px wide,
// seen from the front:
//   * a grey ascetic wound out of ribbons, floating cross-legged: one knee out to its right, the other shin across the front;
//   * a tall narrow ochre hood (as long as the whole torso) with two corners on top and a gold chain; in its slit no face but a
//     long grey bundle of hair, parted in the middle, that goes on down as a plait with three red ties;
//   * the hood runs out in one hollow curve into a cape of two tiers: a cord with gold rings along the first hem, a thin gold
//     seam with stitches along the second,
//     open in front, its corners hanging low there;
//   * six ribbon arms: two loop out and come back to praying hands before the chest, two rise in an S to open palms held up,
//     two hang to open palms held down; loose ribbon ribs round a narrow waist;
//   * a big flat brown disc behind the back, a wide oval in the picture (36 across, 24 high);
//   * below, a twisted ribbon runs into a green glassy lump with a paler brain in it and grey veins, and that is carried by a
//     small ochre crawler with many jointed legs and a pointed head.
// Bones (SpireMobModel.demon): stone body halo head arm_l0..2 arm_r0..2 (+ _fore).
const { model, solid, stripe3, mottle3, topLight, smooth, sub, add, scl, norm, cross, dot, len } = require('../sculpt');
const P = (x, s, z) => [x - 30, s, z];   // from the grid of the art to the model

// ---- materials
const strand = (at, period = 3.2, width = 0.45, amount = 0.4) => stripe3('#3d3d3d', { at, period, width, soft: 0.7, amount });
const flesh = solid(['#a9aaa7', '#959693', '#82837f', '#6f706d', '#5f605d'], { y: [16, 50], grad: 1.9, start: 0.6, paint: mottle3(0.3, 5, 2) });
const core = solid(['#7c7d7a', '#696a67', '#575855'], { y: [22, 48], grad: 1.2, start: 0.5 });
const limb = solid(['#a4a5a2', '#90918e', '#7c7d7a', '#686966'], { y: [18, 29], grad: 1.9, start: 0.4, paint: mottle3(0.35, 5, 6) });
const ribbon = solid(['#9c9d9a', '#888986', '#747572', '#5f605d'], { y: [28, 62], grad: 1.4, start: 0.6, paint: [mottle3(0.4, 5, 9), topLight(0.3)] });
const palm = solid(['#a2a3a0', '#8e8f8c', '#7a7b78'], { y: [22, 64], grad: 0.8, start: 0.7, paint: [mottle3(0.3, 3, 11), topLight(0.3)] });
const hair = solid(['#a4a5a2', '#92938f', '#7f807d', '#6a6b68'], { y: [40, 68], grad: 1.4, start: 0.4, paint: strand(p => p[0], 1.5, 0.3, 0.3) });
/** Dark lines down the length of a limb: one column of texels in three, the same on every side. */
const line = (x, y, w) => (w < 2 ? null : w === 2 ? (x === 1 ? { color: '#474747', t: 0.3 } : null) : x % 3 === 1 ? { color: '#444444', t: 0.42 } : null), grain = { north: line, south: line, east: line, west: line };
const shade = solid(['#838381', '#747473', '#656564'], { y: [20, 50], grad: 1.4, start: 0.6 }), gloom = solid(['#35302b', '#27231f'], { y: [44, 56] });
const inside = solid(['#17120d', '#0c0907'], { y: [46, 70] });
const around = p => Math.atan2(p[0], -p[2]) * 6;
const cloth = solid(['#bb8338', '#a3702c', '#8c5e23', '#744f1c'], { y: [44, 72], grad: 1.9, start: 0.6, paint: [mottle3(0.4, 5, 4), stripe3('#5b401b', { at: around, period: 4.7, width: 0.7, soft: 1.1, amount: 0.45, where: p => p[1] < 69 })] });
const gold = solid(['#e6b840', '#c99a30'], { y: [44, 72] }), gold2 = solid(['#b98a28', '#a07522'], { y: [44, 72] });
const red = solid(['#b24646', '#8f3535'], { y: [42, 54] });
const DISC = [2.7, 38.4, 10.6], DISC_A = 18.2, DISC_B = 12.2;   // middle, half width, half height of the disc
const disc = solid(['#725226', '#644620', '#553b18'], { grad: 0, start: 1.6, paint: [mottle3(0.5, 7, 5), p => Math.hypot(p[0] - DISC[0], (p[1] - DISC[1]) * 1.4) / 9 - 0.8] });
const rimmat = solid(['#7a5f2c', '#6a5224'], { y: [20, 53] });
// the green lump: glassy, lightest round its middle, dark at the rim and the foot; a paler brain shows through in front
const LOBES = [[-6.2, 9, 3.1], [-1.6, 8.9, 3.9], [-1.8, 11.6, 2.8], [2.9, 9.6, 2.5]];   // the brain: soft round lobes, lighter than the glass
const lump = solid(['#5f9956', '#4d8445', '#3d6a36', '#305428', '#264420'], { grad: 0, start: 0.9, paint: [mottle3(0.3, 5, 3), p => 1.4 * Math.min(1.2, Math.hypot((p[0] + 1.6) / 9.6, (p[1] - 9.3) / 7)) ** 2.5, p => {
  const x = p[2] < 0 ? p[0] : -3.2 - p[0]; let t = 0;
  for (const [a, b, r] of LOBES) t = Math.max(t, smooth((r - Math.hypot(x - a, p[1] - b)) / 1.5) * (a > 2 ? 0.55 : 0.9));
  return Math.abs(p[2]) > 2 && t > 0.03 ? { color: '#6cae6b', t } : 0;
}] });
const vein = solid(['#8d878f', '#79737c'], { y: [6, 15] });
const bug = solid(['#8a7323', '#75601c', '#5d4c17', '#463911'], { y: [0, 5.5], grad: 2.0, start: 0.4, paint: mottle3(0.4, 3, 8) });

const m = model();
// ---- the lump and what carries it
m.joint('stone', null, [0, 5, 0]);
/** An eight-sided rod: four flat boxes crossing on one line, so that all its faces are smooth. */
const oct = (n, parent, pts, w0, w1, mat, { parts, ease = 1, ref = [0, 0, -1], ...extra } = {}) => {
  const d = norm(sub(pts[pts.length - 1], pts[0])), a = norm(sub(ref, scl(d, dot(ref, d)))), b = cross(d, a);
  for (const g of [0, 45, 90, 135]) m.taper(n + '_o' + g, parent, pts, [w0 * 0.42, w0], [w1 * 0.42, w1], mat, { parts, ease, ref: add(scl(a, Math.cos(g * Math.PI / 180)), scl(b, Math.sin(g * Math.PI / 180))), ...extra });
};
// a wide soft lump with two humps on top, on a narrower foot
const LUMP = [[[-1.6, 9.3, 0], [18, 9, 15], 3], [[-4.6, 12.4, -0.3], [9, 6, 10], 3], [[4, 11.6, 0.3], [7, 5, 10], 2]];
LUMP.forEach(([c, size, cut], i) => m.ball('lump' + i, 'stone', c, size, lump, { cut, ...(i ? { flat: 'down' } : {}) }));
for (const X of [-1, 1]) for (const Y of [-1, 1]) for (const Z of [-1, 1]) {   // its eight corners, cut off as well
  const c = add(LUMP[0][0], [X * 6.7, Y * 2.2, Z * 5.2]), v = scl([-X, 2 * Y, -Z], 1.5 / Math.sqrt(6)); m.bar('lump_x' + (X + 1) + (Y + 1) + (Z + 1), 'stone', sub(c, v), add(c, v), [4, 1], lump, { ref: [X, Y, Z] });
}
oct('foot', 'stone', [[-0.8, 7, 0], [-0.6, 1.5, 0]], 13.4, 12.4, lump, { parts: 1 });
/** The surface of the lump at (x, y), side -1 = in front, 1 = behind. */
const skin = (x, y, side) => Math.max(...LUMP.map(([c, [w, h, d], n]) => { const X = Math.abs(x - c[0]), Y = Math.abs(y - c[1]); return X > w / 2 || Y > h / 2 || X + Y > (w + h) / 2 - n ? -9 : Math.min(d / 2, (w + d) / 2 - n - X, (h + d) / 2 - n - Y) + side * c[2]; })) * side;
// grey veins from the foot of the ribbon outward over it, in one line each
[[-1, [[-1, 13.2], [-3.6, 13.6], [-6.6, 13.4]], 4], [-1, [[-0.9, 12.7], [-4, 11.9], [-6.6, 11.6], [-9, 10.2]], 5], [-1, [[0.4, 12.8], [3, 12.2], [5.2, 12], [6.2, 10.6]], 5], [-1, [[-0.2, 12.4], [0.3, 10.8], [1.2, 9.5], [2.2, 8]], 4], [-1, [[-0.5, 11.6], [-0.6, 9.6], [-1.5, 8]], 3], [1, [[-0.6, 12.8], [-4, 12], [-7.6, 10.4]], 4], [1, [[0.2, 12.8], [2.6, 11.4], [4.4, 9]], 4]].forEach(([side, way, n], i) => {
  const L = [0]; for (let k = 1; k < way.length; k++) L.push(L[k - 1] + Math.hypot(way[k][0] - way[k - 1][0], way[k][1] - way[k - 1][1]));
  const pts = Array.from({ length: n + 1 }, (_, j) => { const D = L[L.length - 1] * j / n, k = Math.max(1, L.findIndex(v => v >= D - 1e-9)), t = (D - L[k - 1]) / (L[k] - L[k - 1]), x = way[k - 1][0] + (way[k][0] - way[k - 1][0]) * t, y = way[k - 1][1] + (way[k][1] - way[k - 1][1]) * t; return [x, y, skin(x, y, side) + side * 0.3]; });
  m.taper('vein' + i, 'stone', [[-0.2, 14.6, side * 0.8], ...pts], 1.1, 0.55, vein, { parts: n + 1, curve: false });
});
m.taper('bug_back', 'stone', [[-7.5, 2.6, -2], [-1, 2.6, -4.6], [6.5, 3.2, -2.5]], [4, 3], [4, 3], bug, { parts: 3 });
m.taper('bug_back2', 'stone', [[7, 3, -2], [5.5, 2.8, 4], [-1, 2.6, 5.4], [-7, 2.6, 3], [-8, 2.6, -1.5]], [4, 3], [4, 3], bug, { parts: 5 });
m.taper('bug_face', 'stone', [[-5.8, 1.2, -6.4], [-5.8, 5.6, -5.4]], [4.4, 2], [0.5, 1], bug, { parts: 6 });
m.tilt('bug_eye', 'stone', [-5.8, 2.9, -6.7], [1, 1, 1], [0, 0, 45], inside);
[[[-9, 3.2, -1], [-11.5, 3.6, -2.5], [-12, 2, -5], [-10, 0.4, -6]], [[-7, 2.8, -4], [-9.5, 2.4, -7.5], [-12, 0.5, -9.5]], [[-1.5, 2.4, -5.5], [-1.5, 2.2, -8.5], [-6, 1.2, -10.5], [-12, 0.6, -10]], [[2.5, 3, -4.5], [4, 2.4, -8], [6.2, 0.7, -9], [6.4, 0.2, -11]],
  [[6, 3.6, -3], [9, 3.4, -4.5], [11, 1.6, -6.5], [16, 1.2, -6]], [[7, 3.6, 0], [11, 4.4, -0.5], [14, 3.2, 0], [18.5, 3.6, 0.5]], [[5, 3, 4], [9, 3.6, 6.5], [11, 0.5, 10]], [[0, 2.8, 5.5], [1, 3.4, 9.5], [-2, 0.5, 12.5]], [[-6, 2.8, 4], [-9, 3.6, 6.5], [-11.5, 0.5, 9]], [[-8, 3, 1], [-12, 4.2, 1.5], [-17, 3.6, 2.5]]]
  .forEach((pts, i) => m.taper('leg' + i, 'stone', pts.map(([x, y, z]) => [Math.sign(x) * (Math.abs(x) > 7 ? 7 + (Math.abs(x) - 7) * (x > 0 ? 0.5 : 0.7) : Math.abs(x)), y, z]), 2.8, 0.6, bug, { parts: i > 5 ? 3 : 4 }));

// ---- the body: a narrow waist, wound like a rope
m.joint('body', null, [0, 22, 0]);
// a waist twisted like a rope out of two thick strands, over a dark core; the strands and the legs are ridged bands
const rope = (n, pts, w0, w1, parts, mat = limb, o = {}) => { m.taper(n, 'body', pts, w0, w1, mat, { parts, ref: [0, 0, -1], detail: grain, ...o }); m.taper(n + '_x', 'body', pts, w0, w1, mat, { parts, ref: norm([0.1, 0.72, -0.7]), detail: grain, ...o }); };
m.taper('waist', 'body', [[1.1, 47, 0], [1.5, 36, 0], [2.4, 23.4, -0.2]], 3.6, 6.6, core, { parts: 3, ease: 1.8 });
for (const k of [0, 1]) rope('twist' + k, Array.from({ length: 9 }, (_, i) => { const t = i / 8, g = (k * 180 + 20 + t * 400) * Math.PI / 180, r = 1.5 + 1.1 * t ** 1.8; return [1.1 + 1.4 * t ** 1.4 + Math.sin(g) * r, 46.5 - 23.5 * t, -Math.cos(g) * r]; }), 3.4, 5.4, 8, flesh, { ease: 1.8 });
// ---- the legs: thigh and shin of each one thick band, eight-sided, bent round a round knee
const knee = (n, c, d, deep) => { for (const g of [0, 45, 90, 135]) m.tilt(`${n}_${g}`, 'body', c, [d, Math.round(d * 0.42), deep], [0, 0, g], limb); for (const g of [0, 45, 90, 135]) m.tilt(`${n}_d${g}`, 'body', c, [d - 2, Math.round((d - 2) * 0.42), deep + 2], [0, 0, g], limb); };
rope('thigh_a', [P(33, 25.4, -0.5), P(26, 25.4, -2.4), P(17, 24.4, -4.6)], 5, 4.4, 5);
knee('knee_a', P(17.7, 23.9, -4.6), 7, 4);
rope('shin_a', [P(17.6, 22.5, -4.8), P(24, 21.8, -5.4), P(31, 21, -4.6)], 3.2, 3, 4);
rope('thigh_b', [P(33.4, 25.4, 0.6), P(35.6, 23.8, -5)], 5, 4.2, 2);
knee('knee_b', P(35.4, 23.3, -6.6), 8, 5);
rope('shin_b', [P(37, 23.4, -7.2), P(35, 21.8, -8), P(30.6, 21, -9.2), P(25.4, 23, -8.8), P(20, 26, -6)], 4.9, 3.6, 8);
m.taper('string', 'body', [P(29.6, 20.5, -3), P(29.5, 18, -2), P(26, 17.8, -3), P(25.2, 16.4, -1.5), P(28.2, 15.6, 0), P(29.6, 13, 0), P(29.2, 9.5, 0)], [2.6, 1.8], [3, 2.4], ribbon, { parts: 9, detail: grain });
// loose ribs: long curved ribbons with free ends, standing clear of the disc
[[-1, 44.6, 9], [-1, 41.1, 9.2], [-1, 37.9, 9.6], [1, 43.2, 9.4], [1, 40.5, 8]].forEach(([q, s, x], i) => m.taper('rib' + i, 'body', [[0.6 + q * 1.4, s + 0.9, -1.4], [0.4 + q * x * 0.5, s - 0.7, -4.4], [q * x * 0.86, s - 0.6, -5], [q * x, s + 0.3, -5.4]], [1.7, 0.9], [0.5, 0.5], ribbon, { parts: 5, ref: [0, 0, 1] }));
m.box('body', [-6, 46, -3], [13, 4, 6], flesh);

// ---- the disc: a wide oval behind the back, a rim of straight bars round it. The oval itself stands still (turning, it would
// ---- rock); a round boss on its back turns with the halo bone
const EDGE = 14, onDisc = i => { const g = i * 2 * Math.PI / EDGE; return add(DISC, [Math.sin(g) * DISC_A, Math.cos(g) * DISC_B, 0]); };
m.box('body', [0, 42, 1.5], [3, 4, 9], disc);
for (let i = 0; i < EDGE; i++) {
  const A = onDisc(i - 0.5), B = onDisc(i + 0.5), mid = scl(add(A, B), 0.5), v = norm(sub(B, A)); let u = [-v[1], v[0], 0]; if (dot(u, sub(DISC, mid)) < 0) u = scl(u, -1);
  m.taper('plate' + i, 'body', [mid, add(mid, scl(u, dot(sub(DISC, mid), u) + 1))], [len(sub(B, A)), 1.2], [len(sub(B, A)), 1.2], disc, { parts: 1, ref: [0, 0, 1] });
  m.bar('rim' + i, 'body', A, B, [1, 2], rimmat, { ref: [0, 0, 1], over: 0.2 });
}
m.joint('halo', 'body', DISC);
const fold = { detail: { south: (x, y, w, h) => (x === (w >> 1) && Math.abs(y + 0.5 - h / 2) > 4 ? { color: '#3f2d15', t: 0.3 } : null) } };
for (let i = 0; i < 4; i++) m.tilt('dome' + i, 'halo', add(DISC, [0, 0, 0.8]), [8, 20, 1], [0, 0, i * 45], disc, fold);
// ---- the cloth: hood, shoulder tier and cape are one hollow curve; slabs from level to level, open in front
const HX = 0.4;
/** levels: [y (or a => y), half width, half depth, half the opening on the right, on the left] ; a = signed degrees from the front, right > 0. */
const shell = (name, parent, n, levels, mat, short = 0) => {
  for (let k = 0; k + 1 < levels.length; k++) for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const at = (L, f) => { const g0 = s > 0 ? L[3] : L[4], g = (g0 + (180 - g0) * f) * Math.PI / 180, y = typeof L[0] === 'function' ? L[0](s * g * 180 / Math.PI) : L[0]; return [HX + s * Math.sin(g) * L[1], y, -Math.cos(g) * L[2] * (g > 1.6 ? 0.9 : 1)]; };
    const A = at(levels[k], (i + 0.5) / n), end = at(levels[k + 1], (i + 0.5) / n), B = short && k === levels.length - 2 ? add(end, scl(norm(sub(A, end)), short)) : end, side = sub(at(levels[k + 1], (i + 1) / n), at(levels[k + 1], i / n));
    let out = norm(cross(side, sub(B, A))); if (dot(out, [A[0] - HX, 2, A[2]]) < 0) out = scl(out, -1);
    m.bar(`${name}${k}${s < 0 ? 'a' : 'b'}${i}`, parent, sub(A, scl(out, 0.5)), sub(B, scl(out, 0.5)), [Math.max(1, Math.round(len(side) + 0.5)), 1], mat, { ref: out, over: 0.3 });
  }
};
m.joint('head', 'body', [0, 54, 0]);
shell('hood', 'head', 5, [[a => 69.8 + 1.9 * Math.abs(Math.sin(a * Math.PI / 180)), 2.8, 3.2, 42, 42], [64, 3.1, 3.6, 42, 42], [57, 3.8, 4.2, 38, 38]], cloth);
// the opening: a rounded arch of short bars; the top of the hood dips between two pointed corners
for (let i = 0; i < 5; i++) {
  const at = k => { const g = Math.PI * (1 - k / 5); return [HX - 0.3 + 2.7 * Math.cos(g), 65.4 + 4 * Math.sin(g), -3.2 + 0.7 * Math.cos(g) ** 2]; };
  m.bar('arch' + i, 'head', at(i), at(i + 1), [2, 1], cloth, { ref: [Math.cos(Math.PI * (1 - (i + 0.5) / 5)) * 0.5, 0, -1], over: 0.3 });
}
m.box('head', [HX - 2.5, 68.8, -3.4], [5, 2, 1], cloth);
for (const q of [-1, 1]) {
  m.tilt(q < 0 ? 'top_a' : 'top_b', 'head', [HX + q * 1.35, 70.6, -0.4], [3, 1, 4], [0, 0, q * -30], cloth);
}
m.box('head', [HX - 2, 56, -1.4], [4, 14, 4], cloth); m.box('head', [HX - 1.8, 56, -2.4], [3, 13, 1], inside);
// the bundle of hair in the slit, parted; the plait goes on down over the chest
m.taper('hair_a', 'head', [[-0.4, 61.5, -2.7], [-0.4, 65, -2.6], [-0.4, 67.4, -2.2]], [4.6, 2.6], [2.6, 1.8], hair, { parts: 6, ease: 1.5 });
m.taper('hair_b', 'head', [[-0.4, 62, -2.7], [-0.4, 57.5, -3.6], [-0.5, 53.4, -5.2]], [4.6, 2.6], [1.4, 1.2], hair, { parts: 7, ease: 1.2 });
m.taper('part', 'head', [[-0.4, 66.4, -3.7], [-0.4, 62, -4]], [0.3, 0.8], [0.5, 0.8], inside, { parts: 2 });
m.taper('part_a', 'head', [[-0.5, 62.4, -3.9], [-1.2, 58.6, -4.3]], 0.4, 0.2, inside, { parts: 2 }); m.taper('part_b', 'head', [[-0.3, 62.4, -3.9], [0.4, 58.6, -4.3]], 0.4, 0.2, inside, { parts: 2 });
const TIES = [[-0.5, 53.2, -5.2], [0, 48.2, -7.4], [0.3, 43.2, -7.6], [0.5, 38, -6.4]];
for (let i = 0; i < 3; i++) {
  const [a, b] = [TIES[i], TIES[i + 1]], c = add(scl(add(a, b), 0.5), [0, 0, -0.4]);
  m.taper('plait' + i + 'u', 'body', [a, c], 1.1, 2.2, hair, { parts: 2 }); m.taper('plait' + i + 'd', 'body', [add(c, [0, 0.3, 0]), b], 2.2, i === 2 ? 0.3 : 1.1, hair, { parts: 2 });
  m.taper('tie' + i, 'body', [add(a, [0, 0.55, 0]), add(a, [0, -0.55, 0])], 1.6, 1.6, red, { parts: 1 });
}
m.box('body', [-2, 45.5, -4], [5, 9, 1], gloom);
// the shoulder tier with the ringed cord along its hem, and the cape under it: two long corners in front, high at the sides
const hemA = a => { const s = Math.abs(Math.sin(a * Math.PI / 180)); return Math.abs(a) < 90 ? 48.9 + 2.6 * s : 50.2 + 1.3 * s; };
const hemB = a => { const s = Math.abs(Math.sin(a * Math.PI / 180)); return Math.abs(a) > 90 ? 45 + (a > 0 ? 3 : 3.7) * s : a > 0 ? 42.5 + 5.5 * (s - 0.2) / 0.8 : 44.8 + 3.9 * (s - 0.41) / 0.59; };
shell('cape', 'body', 7, [[52.6, 5.2, 5], [50, 8.8, 7.4], [hemB, 13.2, 10]].map((l, i) => [...l, [12, 12, 11.5][i], [14, 20, 24][i]]), cloth, 1.2);
shell('tier', 'body', 6, [[57.4, 3.7, 4.1, 34, 34], [54, 4.6, 4.9, 24, 24], [hemA, 7.8, 7, 13, 13]], cloth);
const onHem = (hem, rx, rz, a, o = 0) => { const g = a * Math.PI / 180; return [HX + Math.sin(g) * (rx + o), hem(a), -Math.cos(g) * (rz + o) * (Math.abs(a) > 92 ? 0.9 : 1)]; };
// its hem: straight bars of the same cloth, a thin gold line a little inside the edge, short stitches above that
const capeAt = (s, f, up, off) => {   // a point on the cape: side, share of the way round to the back, px above the hem, px in front of the cloth
  const P2 = (L, q) => { const g0 = s > 0 ? L[3] : L[4], g = (g0 + (180 - g0) * q) * Math.PI / 180; return [HX + s * Math.sin(g) * L[1], typeof L[0] === 'function' ? L[0](s * g * 180 / Math.PI) : L[0], -Math.cos(g) * L[2] * (g > 1.6 ? 0.9 : 1)]; };
  const k = Math.min(6, Math.floor(f * 7)), t = f * 7 - k, at = L => add(scl(P2(L, k / 7), 1 - t), scl(P2(L, (k + 1) / 7), t)), lo = [hemB, 13.2, 10, 11.5, 24], hi = [50, 8.8, 7.4, 12, 20], A = at(lo), up1 = norm(sub(at(hi), A)), along = sub(P2(lo, (k + 1) / 7), P2(lo, k / 7));
  let n = norm(cross(along, up1)); if (dot(n, [A[0] - HX, 2, A[2]]) < 0) n = scl(n, -1);
  return { p: add(add(A, scl(up1, up)), scl(n, off)), n };
};
for (const [n, s] of [['r', 1], ['l', -1]]) {
  for (let i = 0; i < 7; i++) {   // (the last two are hidden by the disc)
    const e = 1e-4, A = capeAt(s, i / 7, 0.7, -0.45), B = capeAt(s, (i + 1) / 7 - e, 0.7, -0.45); m.bar('hem_' + n + i, 'body', A.p, B.p, [2, 1], cloth, { ref: A.n, over: 0.2 });
    if (i > 4) continue;
    const C = capeAt(s, i / 7 + (i ? 0 : 0.012), 1.1, 0.12).p, D = capeAt(s, (i + 1) / 7 - e, 1.1, 0.12).p; m.taper('seam_' + n + i, 'body', [C, D], 0.36, 0.36, gold2, { parts: 1 });
  }
  for (let i = 0; i < 9; i++) { const f = 0.045 + i * 0.053; m.taper('stitch_' + n + i, 'body', [capeAt(s, f, 1.8, 0.2).p, capeAt(s, f, 2.8, 0.2).p], 0.3, 0.3, gold2, { parts: 1 }); }
  m.taper('seam_' + n + 'v', 'body', [capeAt(s, 0.012, 1.1, 0.12).p, capeAt(s, 0.02, s > 0 ? 7.6 : 5.4, 0.12).p], 0.36, 0.36, gold2, { parts: 1 });
}
for (const s of [-1, 1]) m.taper(s < 0 ? 'cord_a' : 'cord_b', 'body', Array.from({ length: 8 }, (_, i) => onHem(hemA, 7.8, 7, s * (13 + 167 * i / 7), 0.4)), 0.32, 0.32, gold2, { parts: 6 });
for (const [i, x] of [24, 25.6, 27.2, 28.7, 32.6, 34.4, 36.2, 37.6].entries()) {   // open rings on the cord
  const a = Math.asin(Math.max(-0.98, Math.min(0.98, (x - 30 - HX) / 8))) * 180 / Math.PI, c = onHem(hemA, 7.8, 7, a, 0.8), t = norm([Math.cos(a * Math.PI / 180), 0, Math.sin(a * Math.PI / 180)]), q = [18, 90, 162, 234, 306].map(d => add(c, add(scl(t, Math.cos(d * Math.PI / 180)), [0, Math.sin(d * Math.PI / 180), 0])));
  q.forEach((p, j) => m.taper('ring' + i + '_' + j, 'body', [p, q[(j + 1) % 5]], 0.36, 0.36, gold, { parts: 1 }));
}
// the chain over the brow
for (const q of [-1, 1]) {
  const link = i => (i % 2 ? gold2 : gold);
  m.taper(q < 0 ? 'chain_a' : 'chain_b', 'head', [[0.4, 70.7, -3.8], [0.4 + q * 1.2, 69.4, -3.8], [0.4 + q * 2.5, 68.8, -3.3], [0.4 + q * 3.3, 69, -2.2]], 0.55, 0.55, link, { parts: 5 });
  m.taper(q < 0 ? 'chain_c' : 'chain_d', 'head', [[0.4 + q * 1.4, 69.3, -3.8], [0.4 + q * 2.2, 67.6, -3.6], [0.4 + q * 3.3, 65.8, -2.3]], 0.55, 0.55, link, { parts: 4 });
}

// ---- the arms
const band = (n, parent, pts, w, parts) => m.taper(n, parent, pts, [w[0], 1.5], [w[1], 1.4], ribbon, { parts, detail: grain });
/** An open hand: wrist, knuckles, finger tips, thumb root and tip; N = the way the palm looks. */
const hand = (n, parent, W, K, T, a, b, N) => {
  const u = norm(cross(norm(sub(T, W)), N));
  m.taper(n + '_p', parent, [W, K], [2.2, 1.7], [3.8, 1.4], palm, { ref: N, parts: 3 });
  [-1.45, -0.5, 0.5, 1.45].forEach((o, i) => { const l = [0.86, 1, 1.02, 0.9][i], d = sub(T, K); m.taper(n + '_f' + i, parent, [sub(add(K, scl(u, o)), scl(d, 0.12)), add(add(K, scl(u, o * 1.08)), add(scl(d, 0.55 * l), scl(N, -0.25))), add(add(K, scl(u, o * 0.9)), scl(d, l))], 1.05, 0.65, palm, { ref: N, parts: 3 }); });
  m.taper(n + '_t', parent, [a, scl(add(add(a, b), scl(N, 0.3)), 0.5).map((v, j) => v), b], 1.5, 0.7, palm, { ref: N, parts: 3 });
};
const F = [0, 0, -1], UP = norm([0, 0.9, -0.45]);
// praying: out to the side, round and back to the middle
const pray = (n, pts, x) => {
  m.joint(n, 'body', pts[0]); band(n + '_band', n, pts, [2.2, 1.9], 13);
  const w = pts[pts.length - 1]; m.joint(n + '_fore', n, w);
  m.taper(n + '_h', n + '_fore', [w, [x, w[1] + 2.4, w[2]], [x, w[1] + 5.6, w[2]]], [2, 2.4], [1.9, 4], palm, { parts: 3, ref: [-0.62, 0, 0.78] });   // turned a little, so that the fingers show from the front
  [-1.35, 0, 1.35].forEach((o, i) => m.taper(n + '_f' + i, n + '_fore', [[x - o * 0.62, w[1] + 5, w[2] + o * 0.78], [x - o * 0.5, w[1] + [9.8, 11, 9.6][i], w[2] + o * 0.62]], [1.6, 1.25], [1.1, 0.8], palm, { parts: 3, ref: [-0.62, 0, 0.78] }));
};
pray('arm_l0', [P(23, 47.4, -1), P(15.5, 48.4, -1), P(12.4, 45, -2), P(10, 38.5, -3.5), P(12.4, 34, -5.5), P(18.5, 33.4, -7.5), P(26.4, 38.6, -8.6)], -3.3);
pray('arm_r0', [P(38, 47.4, -1), P(46.5, 48.3, -1), P(51, 46.4, -2), P(50.4, 40, -3.5), P(48, 35.4, -5.5), P(40, 36.4, -8), P(29.4, 38.8, -8.6)], -1.3);
// raised: an S up to a palm that carries the sky
const arm = (n, a, b, h) => { m.joint(n, 'body', a[0]); band(n + '_up', n, a, [2.2, 1.9], 4); m.joint(n + '_fore', n, b[0]); band(n + '_low', n + '_fore', b, h[7] || [1.9, 2.2], h[6]); hand(n + '_hand', n + '_fore', ...h.slice(0, 6)); };
arm('arm_l1', [P(25, 47, 0), P(15, 44.6, 1.5), P(11.2, 41.6, 1)], [P(11.4, 41.7, 1), P(5.6, 45, 0), P(4, 49.6, -1), P(8, 54, -2), P(10.6, 57, -3), P(9.6, 60, -3.4)], [P(10.4, 59.6, -3.4), P(5.6, 58, -3.6), P(0.4, 57.8, -4), P(8.6, 60.2, -3.4), P(6.6, 63.2, -3.6), UP, 10, [1.9, 3]]);
arm('arm_r1', [P(35.5, 47.4, 0), P(44, 42.4, 1.5), P(49.4, 39, 1)], [P(49.2, 39.1, 1), P(54.6, 39.4, 0), P(58.8, 45, -1), P(58, 50, -1.6), P(52.4, 51.8, -2), P(50.2, 55, -3), P(52, 59.2, -3.4)], [P(51.6, 58.8, -3.4), P(56, 57, -3.6), P(61.8, 56, -4), P(53.6, 59, -3.4), P(55.6, 62, -3.6), UP, 11, [1.9, 3]]);
// lowered: palms open to the front
arm('arm_l2', [P(28.4, 42.6, -1), P(25.6, 37, -2), P(22.6, 34, -3)], [P(23, 34.2, -3), P(18, 32.6, -4), P(10.6, 31.2, -5)], [P(10.8, 31, -5), P(7.2, 27.6, -5.4), P(4, 24.4, -6), P(9, 31.2, -5), P(3.4, 32, -5.6), F, 5]);
arm('arm_r2', [P(33.4, 43.6, -1), P(36.4, 37, -2), P(38, 32.6, -3)], [P(37.8, 33, -3), P(42, 30.6, -4), P(46.4, 29.4, -5)], [P(46, 29.4, -5), P(49.6, 26.2, -5.4), P(53.4, 22.8, -6), P(47.6, 29.8, -5), P(53, 30.4, -5.6), F, 5]);

module.exports = { knowledge_demon: m.done() };
