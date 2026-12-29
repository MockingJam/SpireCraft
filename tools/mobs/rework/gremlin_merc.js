// Gremlin Merc (Act 1, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 33 px tall, 22 px wide:
//   * TWO gremlins under one costume: the lower one (magenta) walks and fights, the upper one (red) sits on it and holds the
//     helmet up with two thin arms that come out of the collar - so there are four arms;
//   * a giant rust-brown bucket helmet, 15 px of the 33, leaning over to one side: domed, a flared and chipped rim, a slot in the top;
//   * one hexagonal eye hole, black, in a cream frame that stands out from the front;
//   * two bone-yellow horns on round bosses: the one over the dagger long and S-shaped, the other one short with a broken tip;
//   * a slate-blue draped shirt that hangs down lower on one side, a teal sash with a button, a gold key and a gold chain;
//   * a pale green-grey pleated skirt down to the ankles, bare magenta feet with three toes;
//   * a long red-brown cloak, spread wide behind, its hem torn;
//   * thin magenta arms at the waist: one fist with a pale blue crystal dagger held upright (disc guard), the other one held away.
// Bones the animation moves (SpireMobModel.scripted): body, cape, head, arm_l, arm_r, leg_l, leg_r. The strike swings arm_r:
// that is the dagger arm, which the art shows on the left of the picture (x < 0).
const { model, solid, stripe3, fade3, mottle3 } = require('../sculpt');

const LEAN = 6, C = Math.cos(LEAN * Math.PI / 180), Sn = Math.sin(LEAN * Math.PI / 180), PIV = [0, 18, -0.5];
/** Height along the leaning helmet. */
const hy = p => 18 - (p[0] - PIV[0]) * Sn + (p[1] - 18) * C;
const line = (at, w, k) => p => { const d = Math.abs(hy(p) - at); return d < w ? k : 0; };
const rust = solid(['#b56f4a', '#a4603d', '#8c5036', '#74422e', '#5c3324'], { y: [17, 33], grad: 1.7, start: 0.4, paint: [mottle3(0.55, 5, 3), line(20.6, 0.55, 1.4), fade3('#5a2f20', { at: p => p[0], from: 1, to: 6, amount: 0.45 })] });
const rim = solid(['#b56f49', '#a05d3c', '#874e35', '#6a3b28'], { y: [16, 21], grad: 1.2, start: 0.4, paint: [mottle3(0.5, 3, 9), line(18.7, 0.5, 1.3), fade3('#5a2f20', { at: p => p[0], from: 1, to: 6, amount: 0.4 })] });
const boss = solid(['#9c5a3e', '#854a33', '#6a3a28'], { y: [25, 32], paint: mottle3(0.4, 3, 2) });
const horn = solid(['#d2c07a', '#c0ae6a', '#a6975a', '#877b4a'], { y: [26, 34], grad: 1.8, start: 0.5, paint: [mottle3(0.4, 3, 4), stripe3('#857a46', { at: p => p[1] + p[0] * 0.5, period: 2.7, width: 0.5, amount: 0.4 })] });
const frame = solid(['#d6ca8c', '#c2b57a', '#a49a66'], { y: [22, 28], grad: 1.6, start: 0.3 });
const hole = solid(['#1c1c1e', '#080809', '#020202'], { y: [22, 27], grad: -1.4, start: 1.9 });
const dark = solid(['#4a1e16', '#36140f', '#240c09'], { y: [15, 20], grad: 1.5, start: 0.3 });
const shirt = solid(['#8dabbc', '#7896a8', '#647f91', '#506878', '#3f5360'], { y: [6, 18], grad: 2, start: 0.8, paint: [mottle3(0.5, 4, 6), stripe3('#4c6677', { at: p => p[1] - Math.abs(p[0] - 1) * 0.7 + p[2] * 0.2, period: 3.4, width: 0.7, soft: 0.8, amount: 0.55 })] });
const sash = solid(['#4f717c', '#406069', '#334d56'], { y: [11, 18] });
const skirt = solid(['#919f88', '#7e8b75', '#6a7763', '#566150', '#444d41'], { y: [2, 13], grad: 1.2, start: 0.9, paint: [mottle3(0.4, 4, 8), stripe3('#4d5849', { at: p => p[0] + p[2] * 0.6, period: 2.7, width: 0.7, soft: 0.7, amount: 0.7 })] });
const inside = solid(['#2c332c', '#1f241f'], { y: [2, 10] });
const cloak = solid(['#672a1d', '#592318', '#481b13', '#37130e'], { y: [2, 18], grad: 1.6, start: 0.9, paint: [mottle3(0.5, 5, 5), stripe3('#33110c', { at: p => p[0] * (18 / (28 - p[1])), period: 3.1, width: 0.8, soft: 0.8, amount: 0.65 })] });
const skin = solid(['#a84b66', '#95405a', '#80364c', '#672b3d'], { y: [0, 13], grad: 1, start: 0.7, paint: mottle3(0.4, 3, 1) });
const red = solid(['#cf6349', '#bb553f', '#9f4634', '#843829'], { y: [15, 24], grad: 1.4, start: 0.6, paint: mottle3(0.4, 3, 2) });
const BX = -8.2;   // the middle line of the dagger
const blade = solid(['#a3cbd0', '#8fb9bf', '#7ba5ad'], { y: [13, 21], grad: 1.2, start: 0.4 }), blade2 = solid(['#7499a0', '#678f97', '#527780'], { y: [13, 21], grad: 1.2, start: 0.4 });
const guard = solid(['#a9b594', '#8f9c7c', '#707d60'], { y: [10, 14] });
const gold = solid(['#e6d08c', '#cbb270', '#a18a4f'], { y: [9, 14], grad: 1.4, start: 0.4 });

const m = model();
/** Closes the eight corners of a ball with small slanted plates, so that it has no notches where three edges meet. */
const corners = (name, parent, c, size, cut, mat, k = 0) => {
  let i = 0;
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const s = [x, y, z], q = s.map((v, j) => c[j] + v * (size[j] / 2 - cut * 2 / 3) - v * 0.29), u = [-x, 2 * y, -z].map(v => v / Math.sqrt(6) * cut / 2);
    m.bar(name + i++, parent, q.map((v, j) => v - u[j]), q.map((v, j) => v + u[j]), [cut, 1], mat, { ref: s, inflate: k });
  }
};
/** A small rounded lump of three crossing boxes in an upright joint: fists, hands, knobs. */
const lump = (bone, c, size, mat, k = 0) => { for (const a of [0, 1, 2]) { const s = size.map((v, i) => (i === a ? v : v - 1)); m.box(bone, c.map((v, i) => v - s[i] / 2), s, mat, { inflate: k }); } };
/** Plates round an axis from height to height: r0 = [x, z] below, r1 above; bottoms(i) moves the lower end of a plate. */
function skirting(name, parent, c0, r0, c1, r1, n, w, mat, { drop = () => 0, only = () => true } = {}) {
  for (let i = 0; i < n; i++) {
    if (!only(i)) continue;
    const a = i * 2 * Math.PI / n, s = Math.sin(a), k = Math.cos(a), A = [c0[0] + s * r0[0], c0[1], c0[2] + k * r0[1]], B = [c1[0] + s * r1[0], c1[1], c1[2] + k * r1[1]], t = drop(i) / (c1[1] - c0[1]);
    m.bar(name + i, parent, A.map((v, j) => v + (B[j] - v) * t), B, [typeof w === 'function' ? w(i) : w, 1], mat, { ref: [s / r0[0], 0, k / r0[1]] });
  }
}

m.joint('body', null, [0, 11, 0]);
// the shirt and the collar
m.ball('chest', 'body', [0, 15, 0.2], [9, 5, 7], shirt, { cut: 1 });
m.box('body', [-4, 10.5, -3], [8, 4, 6], shirt);
m.box('body', [-4, 16.6, -3.6], [8, 3, 7], dark); m.box('body', [-3, 16.3, -4], [6, 3, 8], dark);
m.tilt('fold_a', 'body', [-1.9, 15.2, -3.3], [5, 2, 1], [0, 0, 38], shirt); m.tilt('fold_b', 'body', [2, 13.6, -3.1], [6, 2, 1], [0, 0, -24], shirt);
m.bar('sash_f', 'body', [-4, 12.4, -3.4], [2.4, 16.9, -3.6], [1, 1], sash, { over: 0.4 }); m.bar('sash_b', 'body', [-4, 12.4, 3.4], [2.4, 16.9, 3.3], [1, 1], sash, { over: 0.4 });
m.bar('sash_s', 'body', [-4.3, 12.4, -3.4], [-4.3, 12.4, 3.4], [1, 1], sash); m.bar('sash_t', 'body', [2.5, 17, -3.4], [2.5, 17, 3.1], [1, 1], sash);
m.box('body', [2.3, 14.9, -4.3], [1, 1, 1], sash, { inflate: 0.1 });
lump('body', [-4.2, 15.2, -0.4], [3, 5, 5], shirt); lump('body', [4.4, 15.4, -0.7], [3, 5, 5], shirt);
// the shirt hangs down over the skirt, low on one side
const HEM = [2.4, 0.7, 0, 0.3, 1.8, 3.6, 4.6, 3.8];   // 0 = back, 2 = the side with the free arm, 4 = front, 6 = the side with the dagger
skirting('hang', 'body', [0.2, 6.8, 0], [5, 4.1], [0, 12.6, 0], [3.9, 3], 8, 4, shirt, { drop: i => HEM[i] });
// the skirt: plates with an uneven hem over a dark inside
skirting('skirt', 'body', [0, 2.4, 0], [4.5, 3.6], [0, 11.5, 0], [3.5, 2.7], 8, 4, skirt, { drop: i => [0.3, 0.8, 0, 0.5, 0, 0.6, 0.2, 0.9][i] });
m.box('body', [-3, 3.4, -2.2], [6, 8, 4], inside);
// key and chain
m.box('body', [-1.9, 11.2, -4.5], [2, 1, 1], gold, { inflate: -0.2 }); m.box('body', [-1.9, 10.4, -4.55], [1, 1, 1], gold, { inflate: -0.15 }); m.box('body', [-0.9, 10.4, -4.55], [1, 1, 1], gold, { inflate: -0.22 });
m.box('body', [-1.3, 8.4, -4.75], [1, 2, 1], gold, { inflate: -0.22 }); m.box('body', [-1.9, 8.5, -4.75], [1, 1, 1], gold, { inflate: -0.24 });
m.bar('cord', 'body', [1.65, 14, -3.85], [2.05, 10, -4.4], [1, 1], sash, { inflate: -0.34 });
for (let i = 0; i < 5; i++) m.tilt('ring' + i, 'body', [1.75 + i * 0.07, 13.4 - i * 0.82, -4 - i * 0.13], [1, 1, 1], [0, 0, i % 2 ? -20 : 20], gold, { inflate: [-0.1, -0.14, -0.14, -0.14, -0.18][i] });

// the cloak: five long panels from the shoulders, spreading out behind
m.joint('cape', 'body', [0, 17.8, 4]);
for (let i = -2; i <= 2; i++) {
  const top = [i * 1.8, 17.9, 4.6 - Math.abs(i) * 0.3], mid = [i * 3 + 0.3, 10.5, 6.7 - Math.abs(i) * 0.7 + (i & 1) * 0.3], low = [i * 3.7 + 1.3, [1.8, 2.6, 3.4, 3.2, 4][i + 2], 9.9 - Math.abs(i) * 1.1 + (i & 1) * 0.3], face = [i * 0.28, 0.2, 1];
  m.card('cape_a' + (i + 2), 'cape', top, mid, 5, cloak, { face });
  m.card('cape_b' + (i + 2), 'cape', mid, low, 5, cloak, { face, over: 0.4, mask: (u, v, w, h) => v < h - 1 - ((u * 3 + i * 5 + 20) % 4 === 0 ? 1 : 0) - ((u + i + 6) % 3 === 0 ? 1 : 0) && !(i > 0 && v === h - 4 && u === 1 + i) });
}

// the helmet
m.joint('head', 'body', [0, 17, 0]);
m.joint('helm', 'head', PIV);
m.ball('dome', 'helm', [0, 24.9, -0.5], [9, 13, 9], rust, { cut: 2, flat: 'down' }); corners('dome_k', 'helm', [0, 24.9, -0.5], [9, 13, 9], 2, rust, 0.03);
m.box('helm', [-2, 31, -1.5], [4, 1, 2], rust); m.box('helm', [-1, 31, -2.5], [2, 1, 4], rust);
skirting('rim', 'helm', [0, 17, -0.5], [5.5, 5.5], [0, 20.9, -0.5], [4.4, 4.4], 8, 5, rim, { drop: i => [0.2, 0.9, 0.1, 1.5, 0.1, 0.5, 0, 0.6][i] });
m.tilt('slot', 'helm', [0.4, 31.78, -0.8], [1, 1, 3], [0, 35, 0], hole, { inflate: -0.15 });
// the eye hole: a black pane and a hexagon of bars
m.box('helm', [-1.8, 22.7, -5.3], [4, 4, 1], hole, { inflate: -0.1 }); m.box('helm', [-2.3, 23.7, -5.35], [5, 2, 1], hole, { inflate: -0.1 });
const HEX = [[-3, 24.6], [-1.6, 22.8], [2, 22.8], [3.4, 24.7], [2, 26.5], [-1.6, 26.5]];
HEX.forEach((p, i) => { const q = HEX[(i + 1) % 6]; m.bar('hex' + i, 'helm', [p[0], p[1], -5.35], [q[0], q[1], -5.35], [1, 1], frame, { over: 0.25, inflate: 0.05 }); });
// horns
lump('helm', [-4.4, 27.7, -0.7], [2, 4, 4], boss, 0.1); lump('helm', [4.4, 28.3, -1.2], [2, 4, 4], boss, 0.1);
m.chain('horn_l', 'helm', [[-5, 27.7, -0.7], [-6.9, 28.3, -0.9], [-7.4, 30.3, -1], [-6.3, 32, -1], [-6.9, 34, -1.1]], [2, 2, 2, 1], horn);
m.bar('horn_r', 'helm', [5, 28.6, -1.3], [7.3, 30.3, -2.1], [3, 3], horn, { inflate: -0.25 });   // a thick stub, broken off: two points
m.bar('horn_r_a', 'helm', [6.4, 30.2, -2], [6.9, 32.2, -2.2], [1, 1], horn, { inflate: 0.3 }); m.bar('horn_r_b', 'helm', [7.3, 30, -2], [8.3, 31.2, -2.2], [1, 1], horn, { inflate: 0.2 });
m.map.helm.bone.rot = [0, 0, -LEAN];
// the arms of the upper gremlin, holding the rim
for (const [n, a, b, c, d] of [['hold_l', [-4.6, 16.4, -0.8], [-6.7, 19.3, -1.2], [-6, 21.8, -1.6], [0.35, 0, -0.6]], ['hold_r', [4.8, 16.4, -2.4], [6.3, 19.2, -3], [4.8, 21.7, -4.4], [-0.6, 0, -0.2]]]) {
  m.bar(n + '_up', 'head', a, b, [1, 1], red, { over: 0.4, inflate: 0.1 }); m.bar(n + '_low', 'head', b, c, [1, 1], red, { over: 0.4, inflate: 0.05 });
  m.bar(n + '_hand', 'head', [c[0], c[1] - 0.8, c[2]], [c[0], c[1] + 0.9, c[2]], [2, 1], red, { ref: [d[2], 0, d[0]], inflate: -0.1 });
  for (let i = -1; i < 2; i++) m.bar(n + '_f' + (i + 1), 'head', c, [c[0] + d[0] * (1 - i) + (n === 'hold_l' ? 0 : i * 0.5), c[1] + 1.9 - Math.abs(i) * 0.4, c[2] + d[2] * (1 - i) - (n === 'hold_l' ? i * 0.6 : 0.1)], [1, 1], red, { inflate: -0.22 });
}

// the arms of the lower gremlin
m.joint('arm_r', 'body', [-3.4, 12, -1.6]);
m.bar('arm_r_up', 'arm_r', [-3.2, 12, -1.6], [-7.1, 11.6, -3.7], [2, 2], skin, { over: 0.3, inflate: -0.25 });
lump('arm_r', [BX, 11.6, -4.4], [3, 3, 3], skin, -0.15);
m.bar('grip', 'arm_r', [BX, 9.8, -4.4], [BX, 13.4, -4.4], [1, 1], guard);
m.box('arm_r', [BX - 2, 13, -5.4], [4, 1, 2], guard, { inflate: -0.15 }); m.box('arm_r', [BX - 1.5, 13, -5.9], [3, 1, 3], guard, { inflate: -0.17 });
// the blade: one broad crystal that runs out to a point, its inner half in shade
m.box('arm_r', [BX - 0.5, 13.7, -4.9], [1, 1, 1], blade, { inflate: 0.1 });
m.bar('blade_l', 'arm_r', [BX - 0.75, 14.5, -4.4], [BX - 0.1, 20.3, -4.4], [1, 1], blade, { inflate: 0.05 }); m.bar('blade_r', 'arm_r', [BX + 0.75, 14.5, -4.4], [BX + 0.12, 19.7, -4.4], [1, 1], blade2);
m.box('arm_r', [BX - 0.5, 14.5, -4.9], [1, 3, 1], blade, { inflate: -0.07 }); m.box('arm_r', [BX - 0.55, 20, -4.9], [1, 1, 1], blade, { inflate: -0.24 });
m.joint('arm_l', 'body', [3.4, 11.9, -0.8]);
m.bar('arm_l_up', 'arm_l', [3.2, 11.9, -0.8], [6.8, 11.2, -1], [2, 2], skin, { over: 0.3, inflate: -0.25 }); m.bar('arm_l_low', 'arm_l', [6.6, 11.2, -1], [9, 9.9, -1.4], [2, 2], skin, { over: 0.3, inflate: -0.25 });
lump('arm_l', [9.6, 9.6, -1.5], [3, 3, 3], skin, -0.15);

// legs
for (const [n, x] of [['leg_l', -2.5], ['leg_r', 3.2]]) {
  const s = Math.sign(x);
  m.joint(n, 'body', [x, 4.6, 0]);
  m.bar(n + '_low', n, [x, 4.8, 0], [x + s * 0.2, 0.8, 0], [2, 2], skin);
  m.box(n, [x - 1.5 + s * 0.3, 0.15, -2.4], [3, 2, 4], skin, { inflate: -0.15 });
  for (let i = 0; i < 3; i++) m.box(n, [x - 1.9 + s * 0.3 + i * 1.4, 0, -3.5 + (i === 1 ? -0.2 : 0)], [1, 1, 2], skin, { inflate: 0.1 });
}

module.exports = { gremlin_merc: m.done() };
