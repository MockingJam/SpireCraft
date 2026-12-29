// Punch Construct (Act 2) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 35 px tall, 28 px wide:
//   * a round cream-gold head like a helmet: a smooth greenish dome with one dark dot (its nose), under it a glowing cyan visor
//     that swings down in a U from temple to temple, a heavy round jaw; two pointed horns on top, a spike on each cheek;
//   * a hunched back: the thick neck runs forward from the shoulders, the head hangs in front of the chest;
//   * the belly is open: a few thick ribbed blue-grey hoses between the chest plate and a bowl-shaped pelvis, two thinner ones
//     hanging out of the neck behind the right fist;
//   * boxing guard: the right forearm (a fat cream tube, broken off at the elbow) held up before the chest, the left fist low and
//     far forward; big fists; triangular shoulder plates with a spike;
//   * a very wide stance on thin bird legs: jagged thighs, a spur over the knee, feet of two long toes and a heel spur, turned out.
// The art looks at it from yaw -45 and a little from above.
// Bones the animation moves (scripted): body, head, arm_l, arm_r, leg_l, leg_r.
const { model, solid, mottle3, smooth, noise3, fromAngles } = require('../sculpt');

const CREAM = ['#f6eab2', '#e8da98', '#d6c57d', '#b9a662', '#8d7a42'];
const wear = p => { const t = smooth((noise3(p, 4, 17) - 0.62) / 0.14) * 0.35; return t > 0.02 ? { color: '#ad9b60', t } : 0; };
// the joints between the plates of the back and neck
const seam = p => { const v = p[1] - p[2] * 0.9; return p[1] > 20 && (Math.abs(v - 29) < 0.45 || Math.abs(v - 24.4) < 0.45) ? { color: '#8d7a45', t: 0.6 } : 0; };
const plate = solid(CREAM, { y: [11, 28], grad: 1.7, start: 0.2, paint: [mottle3(0.55, 4, 3), wear] }), backPlate = { ...plate, solid: { ...plate.solid, paint: [...plate.solid.paint, seam] } };
const limb = solid(CREAM, { y: [0, 15], grad: 1.2, start: 0.45, paint: [mottle3(0.55, 3.5, 5), wear] });
const arm = solid(CREAM, { y: [13, 25], grad: 1.8, start: 0.25, paint: [mottle3(0.55, 3.5, 8), wear] });
const far = solid(['#d8c885', '#c2b16c', '#a89655', '#8b7a4e'], { y: [12, 18], grad: 1.9, start: 0.4, paint: [mottle3(0.55, 3, 8)] });
// the face: green round the visor, paler up the dome and on the chin, cream only at the rim
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const visorY = x => 27.9 + 3.3 * smooth((Math.abs(x) - 1) / 2.4);
const face = solid(['#ece6b9', '#dcd5a2', '#c8be88', '#a99d6b', '#86794f'], { y: [25, 34], grad: 2.0, start: 0.4, paint: [mottle3(0.4, 3.5, 2),
  p => {
    const t = smooth((-5.8 - p[2]) / 2.8) * 0.9, d = p[1] - visorY(p[0]);
    if (t < 0.02) return 0;
    return { color: d > 0 ? mix('#8fae8e', '#ccd4a9', smooth((d - 0.4) / 3)) : mix('#cad9b2', '#8c9e7c', smooth((Math.abs(p[0]) - 1) / 1.6)), t };
  },
  p => (p[2] < -10.9 && Math.abs(p[0]) < 0.6 && Math.abs(p[1] - 29.3) < 0.55 ? '#46564a' : 0)] });
const horn = solid(CREAM, { y: [24, 36], grad: 1.4, start: 0.4, paint: mottle3(0.4, 2, 4) });
const visor = solid(['#b4ffff', '#8df6fd', '#5fd3f5'], { y: [27, 32], glow: true, grad: 1.5, start: 0.3 });
const cable = solid(['#a0adb5', '#8b98a0', '#74818a', '#58646c'], { y: [14, 26], grad: 1.5, start: 0.5, paint: mottle3(0.4, 3, 6) });
const core = solid(['#424d54', '#333c43', '#262d33'], { y: [14, 22], paint: mottle3(0.5, 3, 2) });
// ribs: a dark ring straight round the hose every third pixel; a seam round a forearm; lines between the knuckles
const rib = (x, y) => (y % 3 === 1 ? '#505b63' : null), ribs = { detail: { north: rib, south: rib, east: rib, west: rib } };
const ringAt = k => { const f = (x, y) => (y === k ? '#ab9a60' : null); return { detail: { north: f, south: f, east: f, west: f } }; };
const dark = solid(['#a08f5c', '#8b7a4e', '#6f613c'], { y: [12, 25] });

const m = model();
m.joint('body', null, [0, 14.5, 0.5]);
// ---- pelvis bowl, chest shell, neck
m.ball('pelvis', 'body', [0, 14.5, 0.4], [9, 4, 7], plate, { cut: 2, flat: 'up' });
m.box('body', [-3, 15.5, -2.0], [6, 7, 5], core);
m.bar('chest', 'body', [0, 20.6, 0.5], [0, 25.0, -1.9], [9, 5], backPlate, { over: 0.4 });
m.bar('chest_n', 'body', [0, 20.8, 0.4], [0, 25.3, -2.0], [7, 7], backPlate, { over: 0.4 });
m.bar('neck', 'body', [0, 24.4, -1.0], [0, 27.6, -6.4], [6, 4], backPlate, { over: 0.6 });
m.bar('neck_n', 'body', [0, 24.4, -1.0], [0, 27.6, -6.4], [4, 6], backPlate, { over: 0.4 });
// ---- the hoses in the belly
m.chain('hose_f', 'body', [[3.2, 22.2, -1.4], [1.4, 20.9, -3.2], [2.4, 19.2, -3.0], [3.4, 17.4, -2.6], [2.4, 15.9, -3.2], [0.6, 15.0, -3.8]], [2], cable, ribs);
m.chain('hose_l', 'body', [[-3.0, 22.0, -1.6], [-3.9, 20.0, -1.0], [-2.6, 18.2, -2.8], [-3.8, 16.6, -1.6], [-2.6, 15.0, -0.8]], [2], cable, ribs);
m.chain('hose_r', 'body', [[3.2, 22.0, 1.8], [4.0, 20.0, 2.0], [3.9, 18.2, 2.1], [3.0, 16.4, 2.0], [1.8, 15.0, 1.6]], [2], cable, ribs);
m.chain('hose_b', 'body', [[-3.4, 22.0, 1.6], [-4.0, 19.8, 1.8], [-2.2, 18.0, 2.9], [0.2, 19.2, 3.1], [1.2, 17.2, 2.9], [-0.6, 15.2, 2.2]], [2], cable, ribs);
// two thinner ones that hang out of the neck
m.chain('loop_a', 'body', [[-0.8, 25.8, -4.6], [-0.9, 25.2, -7.0], [-0.9, 24.0, -8.8], [-0.6, 22.2, -9.6]], [1], cable, ribs);
m.chain('loop_b', 'body', [[1.6, 25.0, -4.2], [1.9, 24.0, -7.0], [1.9, 22.4, -8.0], [2.1, 21.2, -6.4], [2.4, 20.6, -2.6]], [1], cable, ribs);

// ---- head
m.joint('head', 'body', [0, 27.6, -5.8]);
m.ball('skull', 'head', [0, 29.8, -8.0], [7, 8, 7], face, { cut: 2 });
// the visor lies on the helmet: each piece faces the way the helmet does there
m.bar('visor', 'head', [-1.4, 27.95, -11.3], [1.4, 27.95, -11.3], [1, 1], visor, { ref: [0, 0, 1], over: 0.1 });
for (const [n, s] of [['l', -1], ['r', 1]]) {
  const V = [[1.36, 27.95, -11.3], [2.4, 28.8, -10.3], [3.3, 30.1, -9.4], [3.3, 31.0, -8.0], [3.05, 31.3, -6.6]].map(([x, y, z]) => [s * x, y, z]), N = [[-s, 0, 1], [-s, 0, 1], [1, 0, 0], [1, 0, 0]];
  for (let i = 0; i < 4; i++) m.bar('visor_' + n + i, 'head', V[i], V[i + 1], [1, 1], visor, { ref: N[i], over: 0.3 });
}
// slim cones: three thin bars that start a little apart and meet at the tip
const cone = (n, a, b, w = 0.55) => [[0, w, 0], [w, -w * 0.5, w * 0.6], [-w * 0.6, -w * 0.5, -w]].forEach((d, i) => m.bar(n + i, 'head', a.map((v, k) => v + d[k]), b, [1, 1], horn));
cone('horn_l', [-1.9, 32.5, -7.9], [-4.6, 35.0, -8.6]); cone('horn_r', [1.9, 32.5, -7.9], [4.2, 34.4, -8.2]);
cone('spike_l', [-2.8, 28.2, -8.2], [-5.0, 25.9, -9.0]); cone('spike_r', [2.8, 28.4, -7.6], [6.0, 28.1, -6.0]);

// ---- arms. Right: a triangular shoulder plate, cable, the thick forearm held up in front of the chest
const shoulder = (n, s) => {
  m.bar('pad_' + n, 'arm_' + n, [s * 4.4, 24.6, -1.4], [s * 5.4, 21.4, -0.6], [2, 6], plate, { over: 0.3 });
  m.bar('pad2_' + n, 'arm_' + n, [s * 5.2, 21.6, -0.6], [s * 5.7, 19.6, -0.1], [1, 4], plate, { over: 0.3 });
  m.bar('pad3_' + n, 'arm_' + n, [s * 5.6, 19.8, -0.1], [s * 5.8, 18.0, 0.2], [1, 2], plate, { over: 0.2 });
  m.bar('padspike_' + n, 'arm_' + n, [s * 5.3, 21.7, 0.6], [s * 6.9, 21.4, 1.4], [1, 1], plate, { over: 0.2 });
};
m.joint('arm_r', 'body', [4.2, 22.8, -0.4]);
shoulder('r', 1);
m.chain('cable_r', 'arm_r', [[4.2, 22.2, -0.6], [4.8, 19.6, -1.8], [4.8, 17.4, -3.2], [4.2, 16.0, -5.2]], [2], cable, ribs);
// a tube: two crossed bars
m.bar('fore_r', 'arm_r', [4.0, 16.0, -5.4], [2.4, 20.4, -10.0], [4, 3], arm, { over: 0.4, ...ringAt(3) });
m.bar('fore_r2', 'arm_r', [4.0, 16.0, -5.4], [2.4, 20.4, -10.0], [3, 4], arm, { over: 0.4, ...ringAt(3) });
for (const [i, [x, y, z]] of [[2.6, 17.0, -4.2], [5.4, 16.8, -4.4], [4.4, 14.8, -6.6]].entries()) m.bar('shard_r' + i, 'arm_r', [x, y, z], [x + 0.5, y - 1.6, z + 1.6], [1, 1], arm, { over: 0.2 });
// a fist: four folded fingers side by side round a darker core; the gaps between them show as thin lines
const fist = (n, a, c, rot, mat) => { const X = fromAngles(rot).map(q => q[0]); m.tilt(n, a, c, [4, 3, 3], rot, dark); [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => m.tilt(n + '_f' + i, a, c.map((v, q) => v + X[q] * k * 1.18), [1, i % 3 ? 5 : 4, 4], rot, mat)); };
fist('fist_r', 'arm_r', [2.3, 20.9, -10.7], [-35, 0, 0], arm);
m.tilt('thumb_r', 'arm_r', [1.4, 19.1, -11.7], [3, 1, 1], [-35, 0, 12], arm);
m.joint('arm_l', 'body', [-4.2, 22.8, -0.4]);
shoulder('l', -1);
m.chain('cable_l', 'arm_l', [[-4.2, 22.2, -0.4], [-5.0, 19.8, -0.8], [-4.9, 17.6, -1.2], [-4.8, 16.6, -3.0]], [2], cable, ribs);
m.bar('fore_l', 'arm_l', [-4.8, 16.6, -2.2], [-5.8, 15.4, -7.8], [4, 3], far, { over: 0.3, ...ringAt(3) });
m.bar('fore_l2', 'arm_l', [-4.8, 16.6, -2.2], [-5.8, 15.4, -7.8], [3, 4], far, { over: 0.3, ...ringAt(3) });
fist('fist_l', 'arm_l', [-6.0, 15.4, -9.8], [6, 8, 0], far);
m.tilt('thumb_l', 'arm_l', [-4.9, 14.6, -12.0], [3, 1, 1], [6, 8, 0], far);

// ---- legs: knees and feet turned far out; the left one a step in front
for (const [n, s, hip, knee, ankle, toe] of [['leg_l', -1, [-5.2, 13.0, -1.2], [-10.3, 9.8, -5.4], [-10.6, 3.4, -6.3], -0.9], ['leg_r', 1, [5.6, 13.9, 1.5], [11.8, 9.8, 2.6], [11.0, 3.4, 1.0], 0.2]]) {
  m.joint(n, 'body', [s * 3.4, 14.4, hip[2] * 0.6]);
  m.bar(n + '_cable', n, [s * 3, 14.4, hip[2] * 0.6], [s * 6.4, 12.9, hip[2] * 1.2], [2, 2], cable, ribs);
  m.bar(n + '_up', n, hip, knee, [3, 2], limb, { over: 0.3 });
  // the broken upper end of the thigh
  for (const [i, dy, dz] of [[0, 1.2, 0.9], [1, 0.9, -1.0], [2, -1.0, 0.2]]) m.bar(n + '_shard' + i, n, [hip[0] + s * 0.6, hip[1] + dy - 0.3, hip[2] + dz], [hip[0] - s * 1.0, hip[1] + dy + 0.6, hip[2] + dz], [1, 1], limb, { over: 0.2 });
  const over = [knee[0] + s * 0.3, knee[1] + 1.2, knee[2] + 0.1], [ax, , az] = ankle;
  m.bar(n + '_shin', n, over, ankle, [2, 2], limb, { over: 0.4 });
  m.bar(n + '_knee', n, over, over.map((v, i) => v + (ankle[i] - v) * 0.36), [2, 3], limb, { over: 0.2 });
  m.bar(n + '_spur', n, [over[0] + s * 0.6, over[1] - 0.4, over[2]], [over[0] + s * 0.9, over[1] + 1.2, over[2]], [1, 2], limb, { over: 0.2 });
  m.bar(n + '_foot', n, [ax - s * 0.6, 2.8, az], [ax + s * 1.8, 2.4, az + toe * 0.4], [2, 2], limb, { ref: [0, 1, 0], over: 0.3 });
  for (const [t, d] of [['a', -1], ['b', 1]]) {   // two toes that end in points
    const T = [[ax + s * 1.4, 2.5, az + toe * 0.4 + d * 0.5], [ax + s * 2.8, 1.9, az + toe * 0.7 + d * 1.1], [ax + s * 4.3, 0.6, az + toe + d * 1.4]];
    m.bar(n + '_toe_' + t, n, T[0], T[1], [1, 2], limb, { ref: [0, 1, 0], over: 0.2 }); m.bar(n + '_claw_' + t, n, T[1], T[2], [1, 1], limb, { ref: [0, 1, 0], over: 0.3 });
  }
  m.bar(n + '_heel', n, [ax - s * 0.4, 2.4, az], [ax - s * 1.8, 0.8, az - toe * 0.3], [1, 1], limb, { ref: [0, 1, 0], over: 0.3 });
}

module.exports = { punch_construct: m.done() };
