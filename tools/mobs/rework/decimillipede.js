// Decimillipede (Act 2, Hive, elite), the MIDDLE length - rebuilt from the STS2 art, 2026-12-28; one of three (see _decimillipede.js).
// Read off the art at 36 px tall, 54 px long, seen from yaw -60 (z = 1.19 * (across - 27)):
//   * a torn-off length of giant millipede, round, 16 px thick, in one high hump: highest point a third of the way back (y 36);
//   * ten rings of glossy navy plates, each with a bright blue front edge and a black gap;
//   * the front half is twisted, so that its orange, finely lined belly shows; behind it only a strip under the plates;
//   * both ends torn open: at the front a filled, lumpy cut face, behind a wreath of round knobs;
//   * long thin red-orange legs from blue-rimmed sockets, bent, trailing down.
// Joints (fixed by the game): front end z = -25, y = 15; rear end z = 25, y = 10; x = 0.
const { build } = require('./_decimillipede');

// near side, read off the art from the socket down: [across, up] per joint, one row per ring from the third on
const LEGS = [[[-0.8, -1.4], [-1.9, -3.2], [-2.6, -3.6]], [[-2.2, -2.4], [-3.8, -4.6], [-4.7, -5.4]], [[-1.4, -4], [-4.6, -9.6], [-5.6, -10.8]], [[0.3, -5.4], [-2.2, -10], [-6.6, -12], [-7.2, -13]], [[0.5, -5.4], [-0.4, -8.2], [-4, -10.4], [-4.4, -11.8]], [[-3.2, -3.8], [-1.2, -7.2], [-0.2, -8.2], [-0.4, -9]], [[-2.6, -4], [-2.4, -7.6], [-3.2, -9.2]], [[-3.1, -4.4], [-5.8, -4.8]]];
const bones = { 3: 'leg_r0', 4: 'leg_r1', 5: 'leg_r2', 7: 'leg_r3' }, far = [[1, [[-1, -2], [-4, -3.4]]], [2, [[-1, -3], [-0.6, -5.5]], 'leg_l0'], [4, [[-1.4, -4], [-4.6, -9]], 'leg_l1'], [5, [[0.5, -5], [-2, -9.5]], 'leg_l2'], [7, [[-3, -3.8], [-1.2, -7.2]], 'leg_l3'], [8, [[-2.6, -4], [-3, -7.6]]]];

module.exports = { decimillipede: build({
  nodes: [[15, -25, 8, 75], [16.9, -20.2, 8, 72], [23.2, -15.6, 8, 62], [28.2, -8.3, 8, 46], [26.6, 0, 8, 28], [21.4, 7.1, 8, 14], [15.6, 13.6, 8, 7], [11.4, 19.4, 8, 4], [10, 25, 8, 0]],
  even: 10, ends: ['face', 'wreath'], still: [1, 1], slant: true, spill: 2, shade: i => [0.1, 0.4, 0.6, 0.6, 0.4, 0.15, 0, 0, 0, 0][i],
  legs: [...LEGS.map((way, k) => [k + 2, 0.4, 1, way, bones[k + 2]]), ...far.map(([i, way, bone]) => [i, 0.4, -1, way, bone])],
}) };
