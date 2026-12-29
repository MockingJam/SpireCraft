// Kin Follower (Act 1 boss minion, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 24 px tall, 38 px
// wide (it faces the viewer, turned a little to the left):
//   * one big round ball of shaggy straw, wider (26 px) than high (22 px), without a face; golden where the light falls, deep
//     brown on the far flank and the back, ragged at the hem and all round the outline;
//   * two weapons of pale green-grey steel, each with a square steel pommel under the fist: in one hand a moon hook, a big
//     crescent open to the upper left with one spike inside; in the other a claw of three long curved prongs (12 px) that lies
//     across its front;
//   * only blue-grey hands, forearms and two short legs show; the legs bend out at the knee and taper to a point;
// Bones the animation moves: body, head (the top of the straw ball, no face), arm_r (moon hook), arm_l (three-pronged claw),
// leg_l, leg_r. Here _r is ITS right side (x < 0), against the usual habit: the strike swings arm_r, and only the moon hook,
// held clear of the body, can swing without cutting through the straw.
const { model, solid, fade3, mottle3, noise3, hash3 } = require('../sculpt');

// front plane of the art -> model; the art is seen from about 20 degrees to the side
const X = x => x - 25;
// how far a point is over to the side the art leaves in the shade: its place across the picture, seen from 20 degrees
const across = p => p[0] * 0.94 + p[2] * 0.34 - Math.min(4, Math.max(0, 17 - p[1]) * 0.7);
const dusk = [fade3('#4a3b18', { at: across, from: 1.2, to: 6.5, amount: 0.84 }), fade3('#3f3312', { at: across, from: 7, to: 14, amount: 0.5 })];
// strands on the ball: streaks a pixel wide and 4-6 long running down and out from the crown
const strands = p => { const a = Math.floor(Math.atan2(p[0], -p[2] + 0.5) * 13 + noise3(p, 9, 3) * 1.2), v = hash3(a, Math.floor((p[1] - Math.hypot(p[0], p[2]) * 0.6 + hash3(a, 0, 0, 5) * 9) / 5.5), 0, 7); return v < 0.36 ? { color: '#594a20', t: 0.45 } : v > 0.76 ? { color: '#b3954a', t: 0.25 } : 0; };
const GOLD = ['#ab8d42', '#987d38', '#866c31', '#735f2a', '#5f4e22'];
const straw = solid(GOLD, { y: [1.5, 24], grad: 2.4, start: 0.7, paint: [strands, ...dusk] }), tufts = solid(GOLD, { y: [1, 24], grad: 2.2, start: 0.3, paint: dusk });
const blue = solid(['#5c8398', '#4a6f84', '#3b5b6d', '#2b4351'], { y: [0, 13], grad: 2.2, start: 0.2, paint: [mottle3(0.4, 3, 2), fade3('#1c2830', { at: p => Math.hypot(p[0], p[2]), from: 13.5, to: 11.5, amount: 0.7, where: p => p[1] > 8 })] });
const steel = solid(['#a3b3a0', '#8b9a8a', '#758276', '#616b63'], { y: [5, 23], grad: 1.4, start: 0.8, paint: mottle3(0.5, 4, 6) });
const steelDark = solid(['#7e8a7e', '#69746b', '#565f58'], { y: [5, 23], grad: 1.4, start: 0.4, paint: mottle3(0.4, 4, 8) });
const steelLight = solid(['#b2c4ae', '#9dae9b', '#889888'], { y: [5, 23], grad: 1.2, start: 0.3, paint: mottle3(0.3, 4, 2) });
const wrap = solid(['#8a6c2a', '#6d5521', '#54421c'], { y: [5, 14], grad: 2, paint: (p) => (Math.floor(p[1] * 1.3) & 1 ? 0.6 : 0) });

const m = model();
m.joint('body', null, [0, 9, 0]);
// ---- the ball of straw: a round dome, highest a little right of the middle
m.ball('belly', 'body', [0, 9.8, 0.4], [25, 13, 21], straw, { cut: 5 });
m.joint('head', 'body', [0, 14, 0.4]);
m.ball('crown', 'head', [0.3, 15.2, 0.5], [23, 13, 19], straw, { cut: 4 }); m.ball('dome', 'head', [0.9, 18.3, 0.7], [18, 9, 15], straw, { cut: 4 }); m.ball('tuft', 'head', [1.3, 21, 0.8], [11, 5, 10], straw, { cut: 2 });
// ---- tufts: rows of straw standing off the ball, hanging down and out, their ends jagged. Each is a card with one face only (the
// outer one), so that its two sides cannot flicker, painted with strands along its length.
function tuft(name, parent, a, b, face, width, seed, deep = 3.4) {
  const heavy = hash3(seed, 1, 0, 3), hair = (x, y) => { const v = hash3(x, Math.floor((y + hash3(x, seed, 0, 6) * 5) / 5), seed, 2); return y < 1 ? { color: '#b3954a', t: 0.3 } : v < 0.34 ? { color: '#594a20', t: 0.55 } : v > 0.76 ? { color: '#b3954a', t: 0.3 } : { color: '#594a20', t: heavy < 0.4 ? 0.22 : 0 }; };
  m.bar(name, parent, a, b, [width, 0], tufts, { ref: face, detail: { north: hair }, mask: (f, x, y, w, h) => f !== 'north' && (y >= Math.floor(hash3(x, 0, 0, seed) * Math.min(h, deep)) || y === h - 1) });
}
function thatch(name, parent, y, rx, rz, n, width, long, out, turn = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i + turn) / n * 2 * Math.PI, q = 1 + 0.06 * Math.sin(2 * a) ** 2, s = Math.sin(a) * q, c = -Math.cos(a) * q, up = ((i * 7) % 3) * 0.4, o = out + hash3(i, y, 0, 8) * 0.8;
    tuft(name + i, parent, [s * rx + 0.4, y + up, c * rz + 0.4], [s * (rx + o) + 0.4, y + up - long, c * (rz + o) + 0.4], [s, 0.3, c], width, i * 13 + Math.round(y * 5));
  }
}
thatch('hem', 'body', 5.2, 9.7, 7.9, 19, 5, 4, 0.8);
thatch('low', 'body', 9.4, 12, 10, 16, 6, 5, 0.8, 0.3);
thatch('skirt', 'body', 13.4, 12.4, 10.3, 16, 6, 5, 1.6, 0.6);
thatch('mid', 'head', 17.2, 11.7, 9.7, 15, 6, 5, 2.1, 0.2);
thatch('mane', 'head', 20.6, 9.4, 7.8, 13, 6, 5, 3.2, 0.6);
for (let i = 0; i < 8; i++) {   // over the corners of the ball
  const a = (45 + 90 * (i >> 1) + (i & 1 ? 13 : -13)) * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a);
  tuft('fill' + i, 'head', [0.8 + s * 8.6, 22, 0.6 + c * 7.2], [0.6 + s * 14, 16.6, 0.6 + c * 12], [s, 0.5, c], 6, 400 + i);
}
for (let i = 0; i < 11; i++) {
  const a = (i + 0.3) / 11 * 2 * Math.PI, s = Math.sin(a), c = -Math.cos(a);
  tuft('top' + i, 'head', [1.4 + s * 0.8, 24.1 - (i % 3) * 0.12, 0.8 + c * 0.8], [1.2 + s * 8, 21.5 + (i % 2) * 0.3, 0.8 + c * 6.8], [s * 0.4, 1, c * 0.4], 5, 300 + i);
}

// ---- legs: outside and below the straw, a thick knee bent outward, the shin tapering to a point
for (const [n, hip, knee, shin, foot] of [['leg_r', [-7.4, 6.6, -5], [-9.8, 4.7, -7.4], [-9, 2.6, -7.6], [-7.4, 0.4, -7.6]], ['leg_l', [9, 6.6, -4], [11.8, 4.5, -5.8], [11.6, 2.4, -6], [10.6, 0.3, -6]]]) {
  m.joint(n, 'body', hip);
  m.bar(n + '_up', n, hip, knee, [4, 4], blue, { over: 0.8 });
  m.bar(n + '_mid', n, [knee[0], knee[1] + 0.8, knee[2]], shin, [3, 4], blue, { over: 0.4 });
  m.bar(n + '_shin', n, [shin[0], shin[1] + 0.6, shin[2]], [(shin[0] + foot[0] * 2) / 3, 1.1, foot[2]], [2, 3], blue, { over: 0.3 }); m.bar(n + '_tip', n, [(shin[0] + foot[0]) / 2, 1.5, foot[2]], [foot[0], 0.2, foot[2]], [1, 2], blue, { over: 0.2 });
}

// ---- the arm with the moon hook
m.joint('arm_r', 'body', [-10, 11.4, -2]);
const HZ = -5.4;
m.bar('upper_r', 'arm_r', [-10, 11.2, -2], [-14.4, 10.6, -4.4], [4, 4], blue, { over: 0.4 });
m.ball('fist_r', 'arm_r', [-17, 10.2, HZ], [5, 5, 4], blue, { cut: 1 }); m.box('arm_r', [-19.8, 9.4, HZ - 2.4], [4, 3, 1], blue); m.box('arm_r', [-17.6, 11.6, HZ - 1.7], [3, 1, 3], blue);
const h = (x, y) => [X(x) * 1.06 + 0.6, y, HZ];
m.bar('grip_r', 'arm_r', h(8.6, 7.8), h(6.6, 13.4), [2, 2], wrap, { over: 0.4 }); m.tilt('pommel_r', 'arm_r', h(8.7, 6.7), [4, 2, 3], [0, 0, 28], steelLight); m.tilt('pommel_r2', 'arm_r', h(8.9, 6.4), [3, 3, 2], [0, 0, 28], steelLight);
// a round arc, 1 px at both tips, the light inner edge painted on it
const bright = (x, y, w) => (w > 1 && x === w - 1 ? '#b3c4ae' : null), bright2 = (x, y, w) => (w > 1 && x === 0 ? '#b3c4ae' : null);
m.chain('moon', 'arm_r', [h(3.4, 22.8), h(5.4, 22.6), h(7.2, 21.9), h(8.8, 20.7), h(10, 19), h(10.5, 17), h(10, 15.2), h(8.7, 14), h(6.8, 13.5), h(4.6, 13.4), h(2.7, 13.8), h(1.4, 15), h(1.2, 16.6), h(2, 18.7)],
  [[1, 1], [2, 1], [2, 2], [2, 2], [3, 2], [3, 2], [3, 2], [3, 2], [3, 2], [3, 2], [2, 2], [2, 2], [1, 1]], i => (i > 6 ? steel : steelDark), { ref: [0, 0, 1], detail: { north: bright, south: bright2 } });
m.bar('spike', 'arm_r', h(5.2, 14.2), h(5.4, 15.6), [3, 1], steelLight); m.tilt('spike_t', 'arm_r', h(5.5, 16), [2, 2, 1], [0, 0, 45], steelLight, { inflate: 0.06 }); m.bar('spike_p', 'arm_r', h(5.5, 16.6), h(5.6, 17.8), [1, 1], steelLight);

// ---- the arm with the claw: elbow out, the fist in front of the belly
m.joint('arm_l', 'body', [10.4, 11.4, -2]);
const cz = -12.6;
m.bar('upper_l', 'arm_l', [10.4, 11.4, -2.4], [12.4, 9.6, -7], [4, 4], blue, { over: 0.5 }); m.bar('fore_l', 'arm_l', [12.4, 9.4, -7], [8.6, 7.6, -11.6], [3, 4], blue, { over: 0.6 });
m.ball('fist_l', 'arm_l', [7.2, 7, -12.2], [5, 5, 4], blue, { cut: 1 }); m.box('arm_l', [5.4, 5.6, -14.6], [4, 3, 1], blue);
m.bar('grip_l', 'arm_l', [8.8, 4.6, -12.2], [4.6, 9.6, cz], [2, 2], wrap); m.tilt('pommel_l', 'arm_l', [9.4, 4, -12.2], [4, 3, 3], [0, 0, -14], steelLight);
const k = (x, y, z = cz) => [X(x) * 1.064 + 4.3, y + 0.8, z];   // undoes the turn of the picture
// the bow the prongs grow from, then the three prongs
const ridge = { north: (x, y, w) => (w < 2 ? null : x === w - 1 ? '#a8b8a2' : x === 0 && w < 3 ? '#74837b' : null) };
m.chain('bow', 'arm_l', [k(18.9, 10.6), k(20.4, 8.6), k(23.8, 9.2), k(26.8, 11.2), k(28, 13.8)], [[3, 2]], i => (i < 2 ? steelDark : steel), { ref: [0, 0, 1] });
// three smooth horns, 3 px at the bow and a point at the tip, light along the right edge and dark along the left
[[[20, 9.6], [19, 12], [18.2, 15.2], [17.4, 18.4]], [[25, 11], [23.6, 12.6], [21.2, 15.8], [18.6, 19.4]], [[28.2, 13.8], [26.8, 15.6], [23.8, 18], [20.3, 20.4]]].forEach((q, i) => {
  const z = cz - 0.1 * i;
  m.chain('prong' + i, 'arm_l', q.map(([x, y], j) => k(x, y, z + [0, 0, 0.5, 2][j])), [[3, 2], [2, 2], [1, 1]], steel, { ref: [0, 0, 1], over: 0.5, detail: ridge });
});

module.exports = { kin_follower: m.done() };
