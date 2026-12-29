// Bygone Effigy (Act 1 elite, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 65 px tall, 36 px wide,
// seen from the front:
//   * a weathered pale green marble statue of a man on a high pedestal of cracked blocks (0..8), a wide cap slab (8..10) and a
//     rough mound (10..15) under his bare feet;
//   * a broken scythe held out in one hand: a leaning shaft with a peg, a pale square socket, a barbed olive spear point and one long
//     blade that curves over his head; the shaft is snapped under the fist, the lower piece leans on the robe;
//   * bare muscular chest, shoulders 15 px wide, the other hand on the hip, the elbow stuck out;
//   * a robe wound round the hips (thick rolls at the waist, folds that fan out from the hip hand), its end thrown over the
//     forearm and hanging down in a long olive tail;
//   * the head turned to the scythe, short hair grown over with dark moss, narrow glowing eyes, grim mouth;
//   * dark cracks (upper arm, shin, robe, pedestal) and olive moss on pedestal, hair, flank and shoulder.
// Bones the animation moves: body, head, arm_r (scythe), arm_l (hip hand with the cloth). Here _r is HIS right side (x < 0): the
// strike swings arm_r, and that has to be the scythe.
const { model, solid, stripe3, mottle3, noise3, smooth, fromAngles, dot, add, sub, scl, norm, cross } = require('../sculpt');

// x of the art -> x of the model
const X = x => x - 23;
/** moss that grows in patches: more of it where `where(p)` is high (0..1) */
const moss = (color, seed, where, size = 5) => p => { const t = smooth((noise3(p, size, seed) * 0.7 + where(p) - 0.62) / 0.3) * 0.85; return t > 0.03 ? { color, t } : 0; };
/** a soft patch of moss along a row of art points, about r wide on each side; not on the back */
const patch = (color, pts, r, amount, seed) => (p, n) => {
  if (n[2] > 0.5) return 0;
  let best = 99;
  for (let i = 0; i + 1 < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], dx = x2 - x1, dy = y2 - y1, k = Math.max(0, Math.min(1, ((p[0] - X(x1)) * dx + (p[1] - y1) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(p[0] - X(x1) - k * dx, p[1] - y1 - k * dy)); }
  const t = smooth((r + (noise3(p, 2.2, seed) - 0.5) * 2.4 - best) / 1.5) * amount;
  return t > 0.03 ? { color, t } : 0;
};
const FLANK = [[17.6, 49.6], [19, 47], [20.6, 44], [22.2, 41], [23.4, 38.6]], NECK = [[25.6, 52.4], [28, 50.8], [31, 50], [34, 48]];
/** thin dark lines on the front, given in art coordinates [x1, y1, x2, y2] */
const lines = (color, segs, width = 0.55, amount = 0.8, front = true) => (p, n) => {
  if (front && n[2] > -0.4) return 0;
  let best = 9;
  for (const [x1, y1, x2, y2] of segs) {
    const ax = X(x1), dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - y1) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(p[0] - ax - t * dx, p[1] - y1 - t * dy));
  }
  const t = smooth((width + 0.35 - best) / 0.7) * amount;
  return t > 0.03 ? { color, t } : 0;
};
const G = ['#c6d3c7', '#b6c4b7', '#a4b3a5', '#8f9e8f', '#798777'], OLIVE = '#6c7a3e', DARK = '#48543a', CRACK = '#46544c';

const spine = (p, n) => (n[2] > 0.5 && Math.abs(p[0] - X(24.4)) < 0.6 && p[1] < 50.2 ? { color: '#6d7c70', t: 0.75 } : 0);
const flesh = solid(G, { y: [36, 53], grad: 1.7, start: 0.5, paint: [mottle3(0.2, 5, 3), spine,
  moss('#7b8850', 4, p => (p[2] > 1 ? 0.18 : 0)), patch('#76834a', FLANK, 1.9, 0.78, 3), patch('#6a7849', NECK, 1.7, 0.8, 5)] });
const hold = solid(G, { y: [36, 52], grad: 1.9, start: 0.5, paint: mottle3(0.15, 5, 6) });
const limb = solid(G, { y: [36, 52], grad: 1.9, start: 0.5, paint: [mottle3(0.25, 5, 6), patch('#6f7c48', NECK, 1.5, 0.75, 5), moss('#7b8850', 9, p => (p[1] > 47 && p[0] > 7 ? 0.24 : 0.04))] });
const crackedArm = solid(G, { y: [36, 52], grad: 1.9, start: 0.5, paint: [mottle3(0.4, 4, 6), patch('#76834a', FLANK, 1.7, 0.7, 3), patch('#7b8850', [[14.6, 45], [14, 41]], 0.9, 0.6, 8), lines(CRACK, [[14, 47, 16, 46.8], [16, 46.8, 17, 45.8], [17, 45.8, 18.5, 46]], 0.4, 0.85, false)] });
// the hem throws a shadow on the legs
const leg = solid(G, { y: [10, 24], grad: 1.6, start: 0.7, paint: [p => { const t = smooth((p[1] - 18.8) / 1.6) * 0.75; return t > 0.03 ? { color: '#5c6b66', t } : 0; }, mottle3(0.4, 4, 2), moss(OLIVE, 5, p => (p[0] < -1.2 ? 0.4 : 0.02)), lines(CRACK, [[22.4, 18.3, 24.4, 17.8], [24.4, 17.8, 25.8, 18.6]], 0.35, 0.8, false)] });
// the folds of the robe fan out from the hand on the hip
const FOLDS = [[[28.6, 37.2], [24, 35], [18.2, 34.3]], [[28.4, 35.4], [24, 31.8], [18.2, 30.5]], [[28, 33.4], [24, 28.7], [18.4, 26.9]], [[27.2, 30.8], [23.8, 25.7], [18.8, 23.8]]];
const under = FOLDS.flatMap(f => [0, 1].map(i => [f[i][0], f[i][1] - 1.25, f[i + 1][0], f[i + 1][1] - 1.25]));
const drawn = lines('#66756d', under, 0.4, 0.75, false);
const robe = solid(G, { y: [19, 40], grad: 1.5, start: 0.6, paint: [mottle3(0.3, 5, 8), (p, n) => (n[2] > 0.5 ? 0 : drawn(p, n)),
  patch('#5f6b3c', [[17.6, 40], [21.6, 37.8]], 1.5, 0.75, 4), patch('#7b8850', [[24.6, 23.6], [27, 27.6], [29.4, 32]], 1.3, 0.7, 6), moss('#7f8b56', 14, p => (p[2] > 2 ? 0.16 : 0)), lines(CRACK, [[23.8, 23.8, 25, 25], [25, 25, 24.6, 26.4], [25, 25, 26.6, 24.6], [24.6, 26.4, 25.8, 26]], 0.35, 0.85)] });
const drape = solid(['#aebb8e', '#96a369', '#76834a', '#59653a'], { y: [24, 44], grad: 2.2, start: 0.1, paint: [mottle3(0.4, 4, 5), stripe3('#5c6838', { at: p => p[0] * 1.1 + p[2] * 0.7 + p[1] * 0.12, period: 2.9, width: 0.8, amount: 0.7 })] });
const ridge = solid(['#c6d3c7', '#b9c7ba', '#a8b7a9'], { y: [22, 39], grad: 1.4, start: 0.2, paint: mottle3(0.4, 4, 9) });
const sleeve = solid(G, { y: [30, 44], grad: 1.4, start: 0.4, paint: mottle3(0.15, 5, 8) });
const plain = solid(G, { y: [19, 44], grad: 1.4, start: 0.4, paint: mottle3(0.4, 4, 8) }), lining = solid(['#8b9a8e', '#7b8a80', '#6b7a71'], { y: [19, 37], grad: 1.8, start: 0.2, paint: [mottle3(0.5, 3, 4), (p, n) => (n[2] < -0.5 && p[0] < 3 ? { color: '#5c6b66', t: 0.7 } : 0), moss('#7b8850', 6, p => (p[0] > 2 ? 0.32 : 0.05), 4)] });
const toes = solid(['#7e8d79', '#728070'], { y: [10, 14] });
const inner = solid(['#4b5832', '#3b4627', '#303a20'], { y: [25, 42], grad: 1.4 });
const block = (x, y) => { const row = Math.floor(y / 4), v = (((x + row * 3.5) % 8) + 8) % 8; return Math.min(v, y - row * 4) < 0.75; };
const plinth = solid(['#9fad87', '#879562', '#6f7e41', '#5a6830', '#4b5828'], { y: [0, 8], grad: 2.8, start: 0.2, paint: [mottle3(0.5, 4, 7), moss('#97a693', 3, p => (p[1] > 5 ? 0.4 : 0.1), 4), moss('#5f7026', 8, p => (p[1] < 3 ? 0.4 : 0), 3), (p, n) => (Math.abs(n[1]) < 0.5 && block(Math.abs(n[0]) > 0.5 ? p[2] : p[0], p[1]) ? { color: '#46522e', t: 0.7 } : 0)] });
const slab = solid(['#bccabd', '#a5b4a6', '#8d9c89'], { y: [8, 10.5], grad: 1.6, start: 0.3, paint: [mottle3(0.5, 5, 4), moss('#75833f', 6, p => 0.02 + (Math.max(Math.abs(p[0]), Math.abs(p[2])) > 8 ? 0.2 : 0), 3)] });
const rock = solid(['#a6b4a0', '#8f9e88', '#7a886d', '#667456'], { y: [10, 16], grad: 2, start: 0.4, paint: [mottle3(0.7, 3, 9), moss(OLIVE, 7, p => (p[0] < -3 ? 0.35 : 0.08), 4)] });
const skin = solid(G, { y: [51, 60], grad: 1.7, start: 0.2, paint: mottle3(0.25, 3, 2) });
const hair = solid(['#66743c', '#5a694e', '#454f2c'], { y: [55, 60], grad: 1.6, start: 0.2, paint: [mottle3(0.6, 2.5, 3), moss('#8b9a78', 5, () => 0.02, 3)] });
const shade = solid(['#94a396', '#8b9a8e'], { y: [54, 58] }), lip = solid(['#697669', '#606d61'], { y: [53, 56] }), eye = solid(['#fbffd2', '#f0f7ae'], { y: [55, 57], glow: true });
const shaft = solid(['#8f9d72', '#7a8849', '#66743a', '#57643a'], { y: [32, 60], grad: 2, start: 0.4, paint: [mottle3(0.6, 4, 5), moss('#9cab9b', 8, p => (p[1] > 51 || p[1] < 38 ? 0.3 : 0))] });
const stub = solid(['#a3b2a4', '#8a998b', '#718073'], { y: [22, 34], grad: 2, paint: mottle3(0.5, 3) });
const socket = solid(['#a9b8aa', '#93a294', '#76857a'], { y: [53, 60], grad: 1.6, start: 0.3, paint: [mottle3(0.5, 3, 4), (p, n) => (p[1] > 58.4 || p[1] < 54.6 ? 0.9 : 0)] });
const point = solid(['#8d9a5c', '#75833f', '#5e6b33'], { y: [59, 64], grad: 2, start: 0.2 });
const blade = solid(['#b2c1b3', '#9cab9d', '#839287', '#6c7c74'], { y: [56, 66], grad: 1.6, start: 0.6, paint: [mottle3(0.4, 4, 6), moss('#7a8848', 5, p => (p[0] < -4 && p[0] > -16 ? 0.42 : 0), 4), moss('#7a8848', 5, p => (p[0] < -14 ? 0.2 : 0), 3)] });
const edge = solid(['#7c8c84', '#66756d'], { y: [55, 64], grad: 1.2 });

const m = model();
m.joint('body', null, [0, 9, 0]);
// ---- pedestal
m.box('body', [-8.8, 0, -8], [16, 8, 16], plinth);
m.box('body', [X(13.4), 3.6, -9], [8, 2, 6], plinth); m.box('body', [X(13.8), 1, -8.6], [5, 2, 3], plinth);
m.box('body', [2, 2, 5], [6, 3, 4], plinth);
m.box('body', [-10.6, 8, -10], [20, 2, 20], slab);
m.ball('mound', 'body', [-0.4, 11.5, 0.6], [17, 3, 16], rock, { cut: 2, flat: 'down' }); m.box('body', [-7.9, 10, -6.4], [15, 2, 14], rock, { inflate: -0.05 });
m.ball('mound_top', 'body', [-0.2, 12.5, 3], [11, 5, 9], rock, { cut: 2, flat: 'down' }); m.box('body', [-4.7, 11, -0.5], [9, 3, 7], rock);
for (const [n, c, size, r] of [['stone_a', [X(16.4), 11, 0.5], [5, 4, 7], [0, 14, -8]], ['stone_b', [X(28.8), 11.2, 1.5], [6, 4, 7], [0, -12, 10]]]) { m.ball(n, 'body', c, size, rock, { cut: 1 }); m.map[n].bone.rot = r; }
// ---- legs and bare feet: one on the edge, turned to the scythe, one flat on the mound
for (const [n, hip, knee, ankle, toe] of [['shin_a', [X(20.4), 25, -0.4], [X(20.3), 20, -1.6], [X(20.5), 14.8, -1.4], [X(19), 11.1, -8.4]], ['shin_b', [X(24.6), 25, 0.2], [X(24.4), 20, -0.8], [X(24), 15.4, -0.6], [X(27.2), 12.1, -6.6]]]) {
  m.bar(n, 'body', hip, knee, [4, 5], leg, { over: 0.6 });
  m.bar(n + '_low', 'body', knee, ankle, [3, 4], leg, { over: 0.8 });
  m.bar(n + '_calf', 'body', [knee[0], knee[1] - 0.6, knee[2] + 0.9], [ankle[0], ankle[1] + 2, ankle[2] + 0.5], [4, 3], leg);
  const at = t => ankle.map((v, i) => v + (toe[i] - v) * t);
  m.taper(n + '_foot', 'body', [add(at(-0.12), [0, -0.8, 0]), add(at(0.5), [0, -0.1, 0]), at(1.08)], [3, 3.2], [2.9, 1.4], leg, { ref: [0, 1, 0], parts: 5 });
  // two lines part the toes
  const d = norm(sub(toe, ankle)), side = norm(cross([0, 1, 0], d)), top = norm(cross(d, side));
  for (const s of [-0.5, 0.5]) m.bar(n + '_toes' + (s < 0 ? 0 : 1), 'body', add(add(at(0.92), scl(side, s)), scl(top, 0.72)), add(add(at(1.09), scl(side, s)), scl(top, 0.62)), [1, 1], toes, { ref: [0, 1, 0], inflate: -0.4, over: 0.4 });
}
// ---- the robe: round the hips, narrower at the hem, rolls at the waist
const hipC = [X(23.8), 37, 0.4];
// the hem climbs from the low side at the scythe to the hand on the hip: columns that end on that line, a rolled edge over them
m.bar('robe', 'body', [X(23.4), 27.4, 0.6], hipC, [11, 7], robe); m.box('body', [X(18.7), 27, -2.4], [10, 10, 7], robe); m.box('body', [X(18.9), 21.6, -2.4], [8, 6, 7], robe);
// the waist roll runs on round both sides
m.bar('roll_l', 'body', [X(18.3), 37, -4.4], [X(18.3), 36.2, 5.4], [3, 2], robe, { ref: [1, 0, 0] }); m.bar('roll_r', 'body', [X(29.1), 37, -4], [X(29.1), 37.3, 5.4], [3, 2], robe, { ref: [1, 0, 0] });
for (const [i, x0, y0, x1, w, d] of [[0, 19.5, 21.4, 20.2, 4, 9], [1, 22, 22.6, 22.8, 4, 10], [2, 24.6, 24.4, 25.6, 4, 10], [3, 27, 27.6, 28, 4, 9]]) m.bar('robe_c' + i, 'body', [X(x0), y0, -0.2 - i * 0.05], [X(x1), 37.4, 0.2 - i * 0.05], [w, d], robe);
m.chain('hem', 'body', [[X(18), 21.6, -1.2], [X(20.8), 22.2, -1.2], [X(24), 23.9, -1.2], [X(26.6), 26.7, -1.2], [X(29), 30.6, -1.2]], [[2, 9]], plain, { ref: [0, 0, 1] });
m.bar('lining', 'body', [X(22.4), 20.2, 0.3], [X(23.4), 30, 0.3], [7, 6], lining); m.bar('robe_edge', 'body', [X(25.7), 19.8, 1.4], [X(29), 36, 1], [3, 6], lining, { over: 0.3 });
FOLDS.forEach((f, i) => m.chain('fold' + i, 'body', f.map(([x, y], k) => [X(x), y, [-4.9, -5.1, -4.6][k]]), [i & 1 ? [1, 2] : [2, 2], [1, 2]], ridge, { ref: [0, 0, 1] }));
// behind: three panels that close in toward the hem, the waist roll and the hem roll run on round them
for (const [i, x0, x1] of [[0, 20.6, 19.8], [1, 23.6, 23.8], [2, 26.4, 27.8]]) m.bar('robe_back' + i, 'body', [X(x0), 21.4, 4], [X(x1), 37, 4.4], [5, 3], robe, { ref: [0, 0, 1] });
m.bar('robe_side', 'body', [X(27.8), 27, 2.3], [X(29.2), 36.6, 2.3], [3, 5], robe, { ref: [0, 0, 1] }); m.bar('hem_side', 'body', [X(18.45), 21.95, 2], [X(18.8), 21.55, 5.8], [2, 2], plain); m.chain('hem_back', 'body', [[X(18.4), 21.5, 5], [X(23.4), 21.2, 5.5], [X(27.8), 22.3, 5]], [[2, 2]], plain, { ref: [0, 0, 1] });
[[[28.6, 33.8], [24, 31.6], [19, 31]], [[28.4, 30], [24, 27.2], [19.4, 26.4]]].forEach((f, i) => m.chain('fold_back' + i, 'body', f.map(([x, y], k) => [X(x), y, k === 1 ? 5.6 : 5.3]), [[1, 2]], ridge, { ref: [0, 0, 1] }));
m.bar('roll_back', 'body', [X(18.4), 35.8, 5.2], [X(29.2), 37.4, 5.2], [3, 2], robe, { ref: [0, 0, 1] });
m.tilt('roll_a', 'body', [X(23.6), 36.6, 0.2], [13, 3, 10], [0, 0, 6], robe); m.tilt('roll_b', 'body', [X(23.8), 38.2, 0.2], [12, 2, 9], [0, 0, -7], robe);
m.tilt('roll_c', 'body', [X(23.6), 36.9, 0.2], [10, 3, 12], [0, 0, 8], robe); m.tilt('roll_d', 'body', [X(19.4), 38.9, 0], [3, 3, 9], [0, 0, 24], robe);
// ---- torso
m.bar('waist', 'body', [X(24.3), 37, 0.2], [X(24.4), 43.6, 0], [9, 7], flesh); m.bar('belly', 'body', [X(24.5), 37, 0], [X(24.5), 43.6, -0.2], [6, 8], flesh);
m.bar('ribs', 'body', [X(24.3), 41.6, 0], [X(24.3), 46, 0], [11, 6], flesh); m.bar('ribs2', 'body', [X(24.3), 41.2, 0], [X(24.3), 46, 0], [9, 8], flesh);
m.ball('chest', 'body', [X(24.4), 46.9, 0], [13, 8, 8], flesh, { cut: 2 }); m.box('body', [X(18.9), 44.4, -3], [11, 6, 6], flesh);
// the front: two chest plates that meet in the middle and a belly plate, a little proud; one line down the middle, one edge under each, one across
const LINE = '#7d8c80';
const ink = (color, t) => ({ color, t }), under1 = x => (x === 0 || x === 4 ? 3 : 4);
m.box('body', [X(19.4), 45, -4.4], [5, 5, 2], flesh, { detail: { north: (x, y) => (y === under1(x) ? ink(LINE, 0.55) : null) } }); m.box('body', [X(24.4), 45, -4.4], [5, 5, 2], flesh, { detail: { north: (x, y) => (y === under1(x) ? ink(LINE, 0.55) : x === 0 && y > 0 ? ink(LINE, 0.4) : null) } });
m.box('body', [X(22.4), 39, -4.4], [5, 6, 2], flesh, { detail: { north: (x, y) => (x === 2 && y > 0 && y < 5 ? ink(LINE, 0.32) : null) } });
m.tilt('blade_l', 'body', [X(21.8), 46.4, 3.2], [5, 7, 2], [0, 8, 0], flesh); m.tilt('blade_r', 'body', [X(27), 46.4, 3.2], [5, 7, 2], [0, -8, 0], flesh);
m.tilt('trap_l', 'body', [X(20.4), 49.7, 0], [8, 3, 6], [0, 0, -13], flesh); m.tilt('trap_r', 'body', [X(29.2), 49.6, 0], [8, 3, 6], [0, 0, 14], flesh);
m.tilt('nape_l', 'body', [X(22.6), 51.1, 0.3], [4, 2, 4], [0, 0, -24], flesh); m.tilt('nape_r', 'body', [X(26.8), 51.1, 0.3], [4, 2, 4], [0, 0, 24], flesh);
// ---- head, turned to the scythe
const nx = X(24.6);
m.joint('head', 'body', [nx, 51, 0]);
const turn = 34, Q = fromAngles([0, turn, 0]), C = [nx - 0.5, 56, -0.6], H = (x, y, z) => [C[0] + dot(Q[0], [x, 0, z]), C[1] + y, C[2] + dot(Q[2], [x, 0, z])];
const part = (n, x, y, z, size, mat, extra) => m.tilt(n, 'head', H(x, y, z), size, [0, turn, 0], mat, extra);
part('neck', 0, -3.5, 0.6, [4, 4, 3], skin); part('skull', 0, -0.35, 0.4, [4, 4, 5], skin); part('jawbone', 0, -1.6, -0.35, [4, 3, 4], skin); part('chin', 0, -2.6, -1.45, [3, 1, 2], skin); part('face', 0, -0.4, -2, [4, 4, 1], skin);
m.ball('hair', 'head', H(0, 1.85, 0.5), [4, 3, 5], hair, { cut: 1, inflate: 0.12 }); m.map.hair.bone.rot = [-13, turn, 0]; m.tilt('hair_core', 'head', H(0, 1.45, 0.45), [4, 2, 5], [-13, turn, 0], hair, { inflate: 0.03 });
part('nose', 0, -0.4, -2.55, [1, 2, 1], skin, { inflate: -0.12 }); part('brow', 0, 0.75, -2.4, [4, 1, 1], shade, { inflate: -0.3 }); part('mouth', 0, -1.75, -2.33, [3, 1, 1], lip, { inflate: -0.3 });
for (const s of [-1, 1]) { part('eye' + (s < 0 ? '_l' : '_r'), s * 1.05, 0.22, -2.29, [2, 1, 1], eye, { inflate: -0.25 }); part('ear' + (s < 0 ? '_l' : '_r'), s * 2, -0.1, 0.6, [1, 2, 2], skin, { inflate: -0.2 }); }

// ---- the arm with the scythe
const sh = [X(17.5), 48.4, 0], el = [X(14.4), 44, -0.6], fist = [X(11.8), 38.2, -3];
m.joint('arm_r', 'body', sh);
m.ball('delt_r', 'arm_r', [X(17.7), 48.3, 0], [5, 5, 6], crackedArm, { cut: 1 });
m.bar('upper_r', 'arm_r', sh, el, [4, 5], crackedArm, { over: 0.8 }); m.bar('fore_r', 'arm_r', el, [X(12.4), 39.6, -2.7], [4, 4], crackedArm, { over: 0.7 });
m.ball('fist_r', 'arm_r', fist, [4, 4, 4], limb, { cut: 1 }); m.tilt('fingers_r', 'arm_r', [fist[0] - 0.4, fist[1] - 0.2, fist[2] - 1.9], [4, 3, 1], [0, 0, 24], limb);
const Z = -3, S = (x, y) => [X(x), y, Z];
m.bar('shaft_a', 'arm_r', S(14, 33.4), S(9.8, 42), [2, 2], shaft); m.bar('shaft_b', 'arm_r', S(9.8, 42), S(3.6, 56), [2, 2], shaft, { over: 0.4 });
m.bar('peg', 'arm_r', S(9.2, 42.2), S(6.2, 41.2), [2, 2], shaft, { ref: [0, 0, 1], over: 0.3 }); m.box('arm_r', [X(5.8), 40, Z - 1], [1, 1, 2], shaft);
m.bar('socket', 'arm_r', S(4.4, 54), S(2.4, 59), [4, 4], socket); m.bar('collar', 'arm_r', S(2.4, 59), S(1.9, 60.6), [2, 2], socket);
for (const s of [-1, 1]) m.bar('point_' + (s < 0 ? 'a' : 'b'), 'arm_r', S(2 + s * 1.15, 60.3 + s * 0.4), S(0.85 + s * 0.1, 63.6), [1, 2], point, { ref: [0, 0, 1] });
m.bar('point_c', 'arm_r', S(2.1, 59.7), S(1.2, 62.4), [2, 2], point, { ref: [0, 0, 1] });
m.chain('blade', 'arm_r', [S(4.4, 57.2), S(6.8, 60), S(10.4, 62.4), S(15, 63.7), S(19.6, 63.6), S(23.4, 62.6), S(26.6, 61.2)], [[4, 2], [4, 2], [3, 2], [3, 1], [2, 1], [1, 1]], blade, { ref: [0, 0, 1] });
m.chain('edge', 'arm_r', [S(5.6, 56), S(8, 58.8), S(11.4, 60.9), S(15.6, 62), S(20, 62.1), S(24.5, 61.6)], [[1, 1]], edge, { ref: [0, 0, 1] });
// the lower piece of the snapped shaft leans on the robe
m.bar('stub', 'body', [X(18.4), 22.6, -3], [X(15.2), 31.6, -3], [2, 2], stub); m.box('body', [X(14.4), 31.4, -3.6], [1, 1, 1], stub);

// ---- the arm on the hip, the end of the robe thrown over it
const shR = [X(31.8), 48, 0], elR = [X(35), 43.6, 0.8], hand = [X(30.3), 40.7, -4];
m.joint('arm_l', 'body', shR);
m.ball('delt_l', 'arm_l', [X(31.9), 47.9, 0], [5, 5, 6], limb, { cut: 1 });
m.bar('upper_l', 'arm_l', shR, elR, [4, 5], limb, { over: 0.7 }); m.bar('fore_l', 'arm_l', elR, [X(31.4), 41.4, -2.8], [4, 4], limb, { over: 0.6 });
m.tilt('fist_l', 'arm_l', hand, [4, 3, 3], [0, 20, 8], hold);
const long = (x, y, w) => (x === 2 ? { color: '#73827a', t: 0.45 } : null); m.bar('cloth_over', 'arm_l', elR, [X(31.4), 41.4, -2.8], [5, 5], sleeve, { over: 0.2, inflate: 0.1, detail: { north: long, up: long, south: long, east: long, west: long } });
m.bar('cloth_a', 'arm_l', [X(33.6), 42, -0.6], [X(32.8), 33.4, -0.8], [4, 4], drape, { over: 0.4 }); m.bar('cloth_b', 'arm_l', [X(33), 34, -0.8], [X(31.2), 28, -1], [3, 3], drape, { over: 0.4 });
m.bar('cloth_c', 'arm_l', [X(31.2), 28.4, -1], [X(30), 24.9, -1.2], [2, 2], drape); m.bar('cloth_in', 'arm_l', [X(31.6), 39.6, -1.6], [X(30.8), 27.6, -1.6], [2, 3], inner);
m.bar('cloth_hip', 'body', [X(29.4), 36, -2.6], [X(31), 41.4, -2], [2, 4], robe, { over: 0.4 });

module.exports = { bygone_effigy: m.done() };
