// Ruby Raider (Crossbow) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 33 px tall, 22 px wide:
//   1. a big orange-brown crossbow held level across the chest, 18 px long: long flat stock, a block in front, two curved
//      limbs, a black bolt with an arrow head sticking out in front;
//   2. a wide flat hat (thin brim, 10 px, running out to a point at each side, one side lower) with a round crown, grey-blue on
//      one side and mauve on the other, and two slender orange plumes on top;
//   3. a wrapped face without features, the same two colours, only a black gap under the brim; a cream neckcloth with a hanging end;
//   4. a plum doublet with big puffed grey sleeves and a short flaring grey-lilac skirt in folds; long black gloves;
//   5. black knee breeches, slim pale hose with a few thin crossing laces, mauve pointed shoes with a turned-down cuff;
//   6. a ragged dark brown cloak over the shoulders and behind, spreading to 16 px at the hem, longest on one side.
// Bones the animation moves: body, head, cape, leg_l, leg_r. The arms hang on 'aim', which the walk and the shot leave alone:
// both hands hold the crossbow, arm_l / arm_r would swing against each other and lift it to the sky.
const { model, solid, mottle3, stripe3, fade3, topLight } = require('../sculpt');

// art coordinates: the art shows it turned by YAW; u = across the picture
const YAW = 20, U0 = 13.6, C = Math.cos(YAW * Math.PI / 180), S = Math.sin(YAW * Math.PI / 180), U = p => p[0] * C + p[2] * S + U0;
const mauve = (color, from, to, amount = 0.85) => fade3(color, { at: p => U(p), from, to, amount });

const hat = solid(['#98a2a5', '#828c90', '#6c7579', '#575f63'], { y: [27, 32], start: 0.6, paint: [mottle3(0.35, 3, 2), topLight(0.3), mauve('#82617a', 12.6, 15.4)] });
const mask = solid(['#9aa6a8', '#828f92', '#6b777b'], { y: [24, 29], paint: [mottle3(0.4, 3, 5), mauve('#86607a', 12.2, 14.4)] });
const gap = solid(['#0b090b', '#060506']), glove = solid(['#241e29', '#17131b', '#0e0b11'], { y: [18, 23], paint: mottle3(0.5, 3, 3) });
const plume = solid(['#b0704e', '#a0694a', '#82573f'], { y: [30, 34] });
const cream = solid(['#cbb898', '#b09a76', '#907b5a'], { y: [22, 26], start: 0.4, paint: stripe3('#806c4e', { at: p => p[0] + p[1] * 0.2, period: 1.7, width: 0.4, amount: 0.55 }) });
const plum = solid(['#6c5b75', '#584a61', '#453a4d'], { y: [17, 26], paint: mottle3(0.4, 3, 2) });
const fold = p => Math.atan2(p[2], p[0]) * 180 / Math.PI;
const crease = (x, y) => (x % 2 === 1 ? { color: '#5b5068', t: 0.38 } : null), creased = { detail: { north: crease, south: crease, east: crease, west: crease } };
const sleeve = solid(['#9aa1ac', '#868c98', '#717681', '#5c6069'], { y: [19, 26], start: 0.4, paint: mottle3(0.3, 3, 6) });
const skirt = solid(['#9095a2', '#7d8290', '#686b79', '#525363'], { y: [13, 20], start: 0.3, paint: [mottle3(0.4, 3, 4), stripe3('#5b5068', { at: fold, period: 24, width: 5, soft: 6, amount: 0.65 }), fade3('#4f4a5e', { at: p => U(p), from: 14.5, to: 18, amount: 0.6 })] });
const breeches = solid(['#1f1a24', '#141017', '#0b080d'], { y: [8, 16], paint: mottle3(0.6, 3, 4) });
const hose = c => solid(['#a0a5a8', '#8f9396', '#7e7c84', '#6c6871'], { y: [2, 10], start: 0.3, paint: [mottle3(0.25, 4, 7), fade3('#7c6072', { at: p => p[0] - c, from: 0, to: 1.8, amount: 0.7 })] }), lace = solid(['#4d4652', '#453e4a']);
const shoe = solid(['#957089', '#7f5f74', '#694d60'], { y: [0, 4], paint: [mottle3(0.4, 3, 1), fade3('#6d3f3f', { at: p => p[2], from: -4, to: -6.4, amount: 0.8 })] });
const cloth = solid(['#524039', '#44352f', '#372a26', '#2a201d'], { y: [4, 25], grad: 2, start: 0.4, paint: [mottle3(0.5, 5, 8), stripe3('#271d1a', { at: fold, period: 17, width: 3, soft: 6, amount: 0.55 })] });
const wood = solid(['#b96f40', '#9f5c33', '#824927', '#66381e'], { y: [18, 24], start: 0.5, paint: [mottle3(0.4, 4, 3), topLight(0.5)] }), limb = solid(['#c98052', '#b06c41', '#925632'], { y: [18, 24], paint: [mottle3(0.4, 3, 9), topLight(0.4)] });
const iron = solid(['#2b282d', '#19171b', '#0f0d10']);

const m = model();
const cone = (name, parent, top, [ax, az], bottom, [bx, bz], n, width, mat, cut) => {
  for (let i = 0; i < n; i++) {
    const g = (i + 0.5) / n * 2 * Math.PI, c = Math.cos(g), s = Math.sin(g);
    m.bar(name + i, parent, [top[0] + c * ax, top[1], top[2] + s * az], [bottom[0] + c * bx, bottom[1], bottom[2] + s * bz], [width, 1], mat, { ref: [c, 0.2, s], ...cut });
  }
};
m.joint('body', null, [0, 14, 0]);
m.box('body', [-2.5, 18, -2], [5, 7, 4], plum); m.box('body', [-3, 21.5, -2.4], [6, 3, 5], plum);
m.box('body', [-3, 18.2, -2.5], [6, 1, 5], plum);
cone('skirt', 'body', [0, 19.2, 0], [2.4, 1.8], [0, 13.6, 0], [4, 3.5], 10, 4, skirt); m.box('body', [-2.5, 13.8, -2], [5, 5, 4], skirt);

m.joint('head', 'body', [0, 25, 0]);
m.tilt('cloth_a', 'head', [0, 24.8, -0.1], [3, 2, 3], [0, 0, 5], cream, { inflate: 0.2 });
m.card('cloth_c', 'body', [0.8, 25, -2.9], [1.4, 22, -3.4], 3, cream, { face: [0, 0, -1], mask: (x, v, w, h) => v < h - (x % 2) });
m.box('body', [-0.2, 23.4, -3.1], [2, 2, 1], cream);
// the face, narrow below, wider under the brim, no square corners
m.box('head', [-1, 25.3, -1.5], [2, 2, 3], mask); m.box('head', [-1.5, 25.3, -1], [3, 2, 2], mask); m.box('head', [-1.5, 26.5, -2], [3, 1, 4], mask); m.box('head', [-2, 26.5, -1.5], [4, 1, 3], mask);
m.box('head', [-1.5, 27.4, -2.3], [3, 1, 4], gap); m.box('head', [-2, 27.4, -1.6], [4, 1, 3], gap);
// the hat: a thin round disc, tilted (seen edge-on it runs out to a point at each side), and a round crown
const up = [0.13, 1, 0.02], brim = [0, 28.45, -0.2];
m.ring('brim', 'head', brim, 3.55, 10, [4, 1], hat, { axis: up, inflate: -0.25, over: 0.95 });
m.ball('crown', 'head', [0.1, 29.65, -0.1], [4, 3, 4], hat, { cut: 1, flat: 'down' }); m.tilt('brim_in', 'head', [0, 28.45, -0.2], [5, 1, 5], [0, 0, 7], hat, { inflate: -0.24 });
// two slender feathers, both bending the same way
const feather = (n, pts) => [[1, -0.24], [1, -0.12], [1, -0.3]].forEach(([w, inflate], i) => m.bar(n + i, 'head', pts[i], pts[i + 1], [w, w], plume, { inflate, over: 0.3 }));
feather('plume_a', [[0.4, 30.6, 0], [0.2, 31.8, 0.1], [0.6, 32.9, 0.3], [1.4, 33.8, 0.5]]); feather('plume_b', [[0.6, 30.6, 0.3], [0.9, 31.3, 0.5], [1.5, 32, 0.7], [2.3, 32.5, 0.9]]);

// cloak: two folds over the shoulders, four sheets under them, torn, the one on the x < 0 side longest
m.joint('cape', 'body', [0, 24.8, 1.8]);
const sheet = (n, a, b, w, face, seed) => m.card('cloak_' + n, 'cape', a, b, w, cloth, { face, mask: (x, v, W, h) => Math.abs(x + 0.5 - W / 2) <= W / 2 * (0.5 + 0.5 * v / h) + 0.1 && v < h - ((x * 5 + seed) % 4) * 0.7 && !(h - v < 5 && (x * 7 + v * 3 + seed) % 13 === 0) });
for (const s of [-1, 1]) m.bar('yoke' + s, 'cape', [s * 0.3, 25, 1.4], [s * 4.6, 23.4, 1.4], [4, 1], cloth, { ref: [0, 1, 0] });
sheet('a', [-2.8, 24.4, 1.6], [-6.6, 3.6, 3], 6, [-0.75, 0, 0.65], 1); sheet('b', [-1.2, 24.8, 2.6], [-3.6, 7, 6], 7, [-0.2, 0.1, 1], 2);
sheet('c', [1, 24.8, 2.6], [1.6, 7.2, 7], 7, [0.1, 0.1, 1], 0); sheet('d', [2.8, 24.4, 2], [6.4, 6.4, 6], 7, [0.6, 0.1, 0.8], 3);

// arms and crossbow. Butt at the x > 0 shoulder, the bolt pointing forward and a little to x < 0
m.joint('aim', 'body', [0, 22, 0]);
const B = [6.2, 21.7, -1.4], F = [-6, 21.7, -14.4], at = (k, y = 0, side = 0) => [B[0] + (F[0] - B[0]) * k + side * 0.78, B[1] + y, B[2] + (F[2] - B[2]) * k - side * 0.62], UP = [0, 1, 0];
m.bar('stock', 'aim', at(0.02), at(0.62), [2, 2], wood, { ref: UP }); m.bar('block', 'aim', at(0.52, -0.1), at(0.84, -0.1), [3, 2], wood, { ref: UP, inflate: 0.12 }); m.bar('nose', 'aim', at(0.8), at(1), [2, 2], wood, { ref: UP, inflate: -0.1 });
const bow = (n, s, dy) => m.chain(n, 'aim', [at(0.98, 0, s * 0.6), at(0.97, dy * 0.45, s * 3), at(0.86, dy * 0.95, s * 5), at(0.7, dy * 1.1, s * 6.6), at(0.6, dy * 0.8, s * 7.8)], [[2, 1], [2, 1], [2, 1], [1, 1]], limb, { ref: UP });
bow('bow_n', 1, -2.4); bow('bow_f', -1, 1.8);
// the bolt: a thin shaft, a flat head standing on its corner, a sharp point
m.bar('bolt', 'aim', at(0.62, 1.2), at(1.08, 0.72), [1, 1], iron, { ref: UP, inflate: -0.27 });
const d45 = Math.SQRT1_2 * 0.5, fwd = [-0.684, 0, -0.729], bc = at(1.09, 0.7), v45 = [fwd[0] * d45, d45, fwd[2] * d45];
m.bar('bolt_head', 'aim', bc.map((v, i) => v - v45[i]), bc.map((v, i) => v + v45[i]), [1, 1], iron, { ref: [fwd[0], -1, fwd[2]], inflate: 0.02 }); m.bar('bolt_pt', 'aim', at(1.1, 0.7), at(1.2, 0.66), [1, 1], iron, { ref: UP, inflate: -0.3 });
for (const [n, c, h, r] of [['puff_l', [-3.7, 22.4, 0], 5, 14], ['puff_r', [3.6, 21.9, 0.2], 6, -14]]) { m.ball(n, 'aim', c, [4, h, 5], sleeve, { cut: 1, ...creased }); m.map[n].bone.rot = [0, 0, r]; }
m.bar('fore_l', 'aim', [-4.4, 21.4, -1.2], at(0.66, -1.6), [2, 2], glove, { over: 0.4 }); m.bar('hand_l', 'aim', at(0.6, -1.3), at(0.74, -1.3), [4, 2], glove, { ref: UP });
m.bar('elbow_r', 'aim', [3.9, 20.4, 0], [4.1, 19.2, -1], [3, 3], glove, { over: 0.4 }); m.bar('fore_r', 'aim', [4.6, 19.6, -1], at(0.36, -1.6), [2, 2], glove, { over: 0.4 }); m.bar('hand_r', 'aim', at(0.3, -1.3), at(0.42, -1.3), [3, 2], glove, { ref: UP });

const leg = (n, hip, knee, ankle, toe) => {
  const hs = hose(ankle[0] * 0.5 + knee[0] * 0.5), s = Math.sign(hip[0]), on = (t, x, z) => [0, 1, 2].map(i => knee[i] + (ankle[i] - knee[i]) * t + [x, 0, z][i]);
  m.joint(n, 'body', hip);
  m.bar(n + '_up', n, hip, knee, [3, 3], breeches, { over: 0.3, inflate: -0.12 }); m.bar(n + '_puff', n, [0, 1, 2].map(i => knee[i] * 0.6 + hip[i] * 0.4), [0, 1, 2].map(i => knee[i] * 0.95 + hip[i] * 0.05), [3, 3], breeches, { inflate: 0.04 });
  m.bar(n + '_low', n, knee, on(0.62, 0, 0), [3, 3], hs, { over: 0.3, inflate: -0.25 }); m.bar(n + '_low2', n, on(0.5, 0, 0), ankle, [2, 2], hs, { over: 0.4, inflate: 0.05 });
  // thin laces, crossing on the front
  [[0.12, 1.25, 0.42, -1.25], [0.45, -1.2, 0.72, 1.05], [0.48, 1.2, 0.8, -1]].forEach(([t, x, u, y], i) => m.bar(n + '_lace' + i, n, on(t, x, i ? -1.2 : -1.25), on(u, y, i ? -1.12 : -1.25), [1, 1], lace, { inflate: -0.38, over: 0.35 }));
  const f = (k, y) => [ankle[0] + (toe[0] - ankle[0]) * k, y, ankle[2] + (toe[2] - ankle[2]) * k];
  m.box(n, [ankle[0] - 1, 0, ankle[2] - 1], [2, 3, 2], shoe); m.tilt(n + '_cuff', n, [ankle[0], 3.2, ankle[2]], [3, 1, 3], [0, 0, 10 * s], shoe, { inflate: 0.05 });
  m.bar(n + '_foot', n, f(-0.05, 1.7), f(0.5, 1), [2, 2], shoe, { ref: UP }); m.bar(n + '_toe', n, f(0.42, 0.9), f(0.75, 0.7), [2, 1], shoe, { ref: UP, inflate: -0.05 }); m.bar(n + '_toe2', n, f(0.72, 0.7), toe, [1, 1], shoe, { ref: UP, inflate: -0.1 });
};
leg('leg_l', [-2.2, 14.6, 0], [-3.7, 9.2, 0], [-4.9, 3.2, 0], [-6.5, 0.55, -6.6]);
leg('leg_r', [1.9, 14.6, 0], [2.9, 9.1, -0.2], [4.2, 3.2, 0.6], [8.6, 0.55, -2.8]);

module.exports = { crossbow_raider: m.done() };
