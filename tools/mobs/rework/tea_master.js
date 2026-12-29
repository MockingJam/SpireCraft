// Tea Master (STS2 event NPC, the tea shop) - rebuilt from the painting, 2026-12-29. Model 34 px tall, built 1.4 times as
// large (48 px). What makes him this character, strongest first:
//   * a heavy old man, broad round shoulders, much wider than his head; he stands behind a table, working;
//   * big round orange-rimmed goggles with light blue glass, nearly as wide as the face together;
//   * yellow-green skin, a bald dome on top, grey hair only at the sides and the back, a wide flat nose, a wrinkled brow;
//   * a long grey beard from the cheeks, parted into two strands, each tied near the end and finished in a tuft;
//   * a dark navy padded coat, a wide maroon shawl collar lying over the shoulders and chest, a maroon placket with red buttons;
//   * very big green hands: one holds a wooden pestle down into a blue bowl, the other carries the bowl.
// Colours: skin light #bec25c / mid #949a42 / shade #5a6028; coat #365c90 / #223e68 / #132440; collar #9c3e4e / #782a3a;
// goggles #f69e28 rim, #d6f2ff / #84b8e6 / #588ac2 glass; hair and beard #c8cad4 / #9a9caa / #686a78.
// Bones: body, head (pivot at the neck), leg_l, leg_r. The arms hang on body (no arm bones: the hands must stay at the bowl).
// Nothing reaches further than 14 px in front of him (10 px in the game).
const { model, solid, mottle3, topLight } = require('../sculpt');

// wide maroon shawl collar painted seamlessly across the upper coat (low across the chest, sweeping up over the shoulders)
const V = p => {
  const f = Math.min(1, Math.max(0, (p[2] + 3) / 6));
  const front = 23.6 + Math.max(0, Math.abs(p[0]) - 5.5) * 0.65;
  return front * (1 - f) + 26.8 * f;
};
const collarPaint = p => {
  if (Math.abs(p[0]) > 13.2 || p[1] < 21) return 0;
  const d = p[1] - V(p);
  return d < 0 ? 0 : d < 0.9 ? '#9e4050' : p[1] > 30.5 ? '#883242' : '#742838';
};
const placketPaint = p => (Math.abs(p[0]) < 1.3 && p[2] < -5.8 && p[1] < 24.4 && p[1] > 1.8 ? (Math.abs(p[0]) < 0.45 ? '#642030' : '#802e3e') : 0);
const coat = solid(['#365c90', '#2c4d7c', '#223e68', '#1a3154', '#132440', '#0e1b32'], { y: [1, 34], grad: 2.2, start: 0.45, paint: [mottle3(0.55, 5, 3), collarPaint, placketPaint] });
const collar = solid(['#9c3e4e', '#883242', '#742838', '#5e1e2c', '#481622'], { y: [18, 35], grad: 1.4, start: 0.25, paint: [mottle3(0.3, 4, 6), topLight(0.35)] });
const button = solid(['#e04c44', '#c23634', '#962626'], { y: [6, 26] });
const skin = solid(['#bec25c', '#aab04e', '#949a42', '#787e36', '#5a6028'], { y: [33, 48], grad: 1.6, start: 0.3, paint: [mottle3(0.4, 3, 5)] });
const hand = solid(['#bac058', '#a6ac4c', '#90963e', '#767c34', '#5a6028'], { y: [18, 28], grad: 1.6, start: 0.3, paint: [mottle3(0.4, 3, 7), topLight(0.5)] });
const hair = solid(['#ccced8', '#b6b8c4', '#9e9fae', '#828494', '#666878'], { y: [22, 46], grad: 1.4, start: 0.3, paint: [mottle3(0.45, 3, 2), p => (Math.sin(p[0] * 2.2 + p[1] * 0.4) > 0.82 ? 0.35 : 0)] });
const tie = solid(['#4e5466', '#3c4050'], { y: [23, 28] });
const rim = solid(['#f69e28', '#e8881c', '#cc6e14', '#a4540e'], { y: [38, 45], grad: 1.2, start: 0.2 });
const glass = (x, y, w, h) => (y === 0 && x <= 1) || (x === 0 && y <= 1) ? '#d6f2ff' : y < h / 2 ? '#84b8e6' : '#588ac2';
const dark = solid(['#4e5226', '#3a3e1c'], { y: [34, 38] });
const wood = solid(['#d4985a', '#b67a42', '#8e5c30'], { y: [20, 30] });
const bowlM = solid(['#7298c8', '#5c82b4', '#486a9a', '#36527c'], { y: [18, 23], grad: 1.2, start: 0.3, paint: topLight(-0.5) });
const powder = solid(['#5058b8', '#4048a0', '#323884'], { y: [21, 23], paint: mottle3(0.6, 1.5, 4) });
const trousers = solid(['#262c42', '#1c2234', '#141826'], { y: [0, 8] });
const shoe = solid(['#4a3426', '#3a281c', '#2a1c14'], { y: [0, 3] });

const m = model();
/** A small rounded lump of three crossing boxes in an upright joint: fists, noses, shoes, shoulders. */
const lump = (bone, c, size, mat, k = 0) => { for (const a of [0, 1, 2]) { const s = size.map((v, i) => (i === a ? v : v - 1)); m.box(bone, c.map((v, i) => v - s[i] / 2), s, mat, { inflate: k }); } };
m.joint('body', null, [0, 14, 0]);

// ---------------------------------------------------------------- the coat: broad round barrel torso + smoothly tapered robe skirt
m.ball('trunk', 'body', [0, 24.4, 0.8], [22, 19, 15], coat, { cut: 4 });
m.taper('skirt_a', 'body', [[0, 19.5, 0.8], [0, 1.4, 0.7]], [20, 13], [21, 14], coat, { parts: 3 });
m.taper('skirt_b', 'body', [[0, 19.5, 0.8], [0, 1.4, 0.7]], [16, 15], [17, 16], coat, { parts: 3 });
// red buttons down the maroon placket
for (const [y, z] of [[22.4, -7.2], [18.8, -7.2], [14.6, -7.3], [10.4, -7.4], [6.2, -7.4]]) m.box('body', [-0.5, y, z], [1, 1, 1], button, { inflate: 0.1 });
lump('body', [0, 33.4, 0.5], [13, 3, 11], collar);

// ---------------------------------------------------------------- legs under the coat
for (const [n, x] of [['leg_l', -3.6], ['leg_r', 3.6]]) {
  m.joint(n, 'body', [x, 6, 0.8]);
  m.taper(n + '_shin', n, [[x, 6.5, 0.8], [x, 1.8, -0.4]], 5, 4, trousers, { parts: 2 });
  lump(n, [x, 1.5, -2.6], [5, 3, 7], shoe);
}

// ---------------------------------------------------------------- arms (on body): rounded sloping shoulders, puffy sleeves, maroon cuffs, huge hands
for (const s of [-1, 1]) m.tilt('shoulder' + (s < 0 ? '_l' : '_r'), 'body', [s * 9.2, 27.8, 0.8], [8, 8, 9], [0, 0, s * 20], coat);
// left: holds the blue tea bowl in front of his belly
m.taper('sleeve_l', 'body', [[-10.4, 28.4, 0.8], [-12.2, 24.4, -0.2], [-11.4, 21.4, -2.4]], [8, 8], [7, 7], coat, { parts: 3 });
m.taper('fore_l', 'body', [[-11.2, 21.8, -1.8], [-9.2, 20.6, -5.6], [-6.6, 20.2, -8.2]], [6.5, 6.5], [5.5, 5.5], coat, { parts: 2 });
m.bar('cuff_l', 'body', [-7.2, 20.3, -7.6], [-6.1, 20.1, -8.7], [6, 6], collar);
lump('body', [-4.8, 19.8, -9.8], [5, 4, 6], hand);
for (let i = 0; i < 3; i++) m.bar('thumb_l' + i, 'body', [-3.2, 21.4, -12.2 + i * 1.7], [-1.6, 21.7, -12 + i * 1.7], [1, 1], hand, { inflate: 0.15 });
// the pale blue bowl with dark indigo tea powder and a visible angled wooden pestle
lump('body', [0.6, 20.2, -9.8], [8, 4, 7], bowlM);
m.box('body', [-2.4, 21.8, -12.3], [6, 1, 5], powder, { inflate: 0.04 });
// right: huge hand working the wooden pestle down into the bowl
m.taper('sleeve_r', 'body', [[10.4, 28.4, 0.8], [12.4, 24.8, -0.2], [11.6, 22.2, -2.6]], [8, 8], [7, 7], coat, { parts: 3 });
m.taper('fore_r', 'body', [[11.4, 22.6, -2], [8.2, 23.8, -5.6], [5.2, 24.6, -8.2]], [6.5, 6.5], [5.5, 5.5], coat, { parts: 2 });
m.bar('cuff_r', 'body', [6.2, 24.3, -7.4], [5.0, 24.7, -8.5], [6, 6], collar);
lump('body', [2.4, 24.8, -9.8], [6, 5, 6], hand);
for (let i = 0; i < 4; i++) m.taper('finger_r' + i, 'body', [[0.1 + i * 1.5, 24.4, -12.2], [0.05 + i * 1.5, 22.6, -12.6], [0.2 + i * 1.5, 21.8, -11.6]], [1.4, 1.4], [1.2, 1.2], hand, { parts: 2 });
m.taper('thumb_r', 'body', [[5, 24.8, -11.2], [5.6, 23.4, -12.2]], 1.8, 1.4, hand, { parts: 2 });
m.taper('pestle', 'body', [[3.8, 29.6, -10.8], [1.4, 21.4, -10.1]], 2.1, 1.5, wood, { parts: 2 });

// ---------------------------------------------------------------- head
m.joint('head', 'body', [0, 34, 0]);
m.ball('skull', 'head', [0, 41.2, 0.4], [13, 12, 12], skin, { cut: 3 });
m.box('head', [-5.5, 35.4, -6.2], [11, 7, 3], skin);                                    // the flat face
lump('head', [0, 36.6, -3.4], [12, 5, 7], skin);
// brow wrinkles + calm grey eyebrows peeking over the goggles
m.box('head', [-3.5, 43.8, -5.7], [7, 2, 1], skin, { detail: { north: (x, y) => (y === 1 && x > 0 && x < 6 ? '#787e36' : null) } });
for (const s of [-1, 1]) m.tilt('eyebrow' + (s < 0 ? '_l' : '_r'), 'head', [s * 3.1, 44.0, -6.4], [4, 1, 2], [0, 0, s * 6], hair);
// big round orange-rimmed goggles with sky-blue glass and bridge
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r', cx = s * 3.1 - 3, y0 = 38.6;
  m.box('head', [cx, y0 + 1, -7.4], [6, 3, 2], rim, { detail: { north: (x, y) => (x > 0 && x < 5 ? glass(x - 1, y, 4, 3) : null) } });
  m.box('head', [cx + 1, y0, -7.36], [4, 5, 2], rim);
  m.bar('strap' + k, 'head', [s * 5.6, 41.2, -6.4], [s * 6.4, 41.4, 1], [1, 2], tie, { ref: [s, 0, 0] });
}
m.box('head', [-0.5, 41.1, -7.3], [1, 1, 1], rim);
// wide bulbous nose, stern mouth
lump('head', [0, 37.6, -7.2], [5, 3, 3], skin);
m.box('head', [-2, 36, -6.5], [4, 1, 1], dark, { inflate: -0.05 });
m.box('head', [-1.5, 35.1, -6.6], [3, 1, 1], skin);
// ears
for (const s of [-1, 1]) lump('head', [s * 6.3, 39.6, 0.6], [2, 4, 3], skin);
// grey hair: a fringe round the back and puffed tufts over the ears
lump('head', [0, 40.4, 3.6], [13, 7, 7], hair);
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r';
  m.taper('tuft_a' + k, 'head', [[s * 5.8, 42.6, -1.6], [s * 6.9, 42.6, 1.2], [s * 6.5, 41.6, 4]], [3, 3.2], [1.4, 1.6], hair, { parts: 2 });
  m.taper('tuft_b' + k, 'head', [[s * 6.1, 40.6, 0.6], [s * 6.9, 40.4, 3.2], [s * 6.1, 39.6, 5.6]], [3, 3.2], [1.4, 1.6], hair, { parts: 2 });
  m.box('head', [s < 0 ? -6.6 : 4.6, 37.2, -4.4], [2, 5, 4], hair);
}
// long grey beard hugging the chest, parted into two thick tied strands with flared tufts
lump('head', [0, 34.4, -4.4], [11, 5, 6], hair);
for (const s of [-1, 1]) m.taper('cheek' + (s < 0 ? '_l' : '_r'), 'head', [[s * 5.2, 38.2, -4.6], [s * 4.4, 35, -5.8], [s * 2.8, 32.8, -6.4]], [2.8, 2.8], [2.8, 2.4], hair, { parts: 2 });
for (const s of [-1, 1]) {
  const k = s < 0 ? '_l' : '_r';
  m.taper('strand' + k, 'head', [[s * 2.4, 33.4, -6.2], [s * 2.7, 29.8, -6.9], [s * 2.5, 26.4, -7.2]], [3.8, 2.6], [2.2, 1.8], hair, { parts: 3 });
  m.box('head', [s * 2.5 - 1, 25.4, -8.2], [2, 1, 2], tie, { inflate: 0.2 });
  m.taper('tip_a' + k, 'head', [[s * 2.6, 25.5, -7.2], [s * 3.4, 23.0, -7.3]], [2.4, 1.9], [0.7, 0.7], hair, { parts: 2 });
  m.taper('tip_b' + k, 'head', [[s * 2.3, 25.5, -7.2], [s * 1.5, 23.2, -7.4]], [2.1, 1.7], [0.7, 0.7], hair, { parts: 2 });
}

module.exports = { tea_master: m.done() };
