// Decimillipede, the FRONT length - built from the STS2 art, 2026-12-28; one of three (see _decimillipede.js for what they share).
// Read off the art at 37 px tall, seen from the side (z = across - 29):
//   * an upright column, 12-13 px thick, out of a flat black hole with an olive-gold rim; plates on its outer (front) side, belly inside;
//   * it bends over in a high narrow arch (y 36-37) and comes down behind, thicker there (15-16 px), to the torn end;
//   * broad plates, each with a bright blue raised edge toward the hole, black gaps between them;
//   * the body turns on its way: over the arch the whole finely ringed orange belly faces the viewer, the plates are a narrow strip;
//   * thin red-orange legs: a bunch of three near the foot, short ones up the column, long ones hanging over the belly at the end;
//   * a big bunch of salmon flesh knobs at the torn end.
// Joint (fixed by the game): torn end z = 20, y = 15, x = 0; the column stands at z = -16.
const { build } = require('./_decimillipede');

module.exports = { decimillipede_front: build({
  nodes: [[0.7, -16.4, 6.3, 8], [11.8, -16.4, 6.4, 8], [20.6, -14.8, 6.6, 9], [26, -11.8, 7, 20], [28.8, -7.6, 7.4, 34], [28.7, -3.3, 7.6, 48], [25.9, 1, 7.8, 60], [21.2, 4.3, 8, 68], [16, 7.7, 8, 74], [13, 12.8, 8, 75], [15, 20, 8, 75]],
  ends: ['hole', 'wreath'], still: [2, 1], spill: 4,
  legs: [
    [0, 0.44, 1, [[1.4, 3.2], [2.9, 2.2], [4.5, -1.7], [6, -2.4]]], [0, 0.63, 1, [[2.8, 2.9], [5.2, 1.4], [7.2, -1.1], [10.2, -0.9]]], [0, 0.83, 1, [[2.6, 2], [4, -0.3], [4.1, -2.8], [4.8, -4]]],
    [1, 0.95, 1, [[1.5, -3.5], [1.1, -6.8]]], [2, 0.6, 1, [[1.2, -1.9], [2.4, -3.1]], 'leg_r0'], [3, 0.35, 1, [[0.9, -1.1], [2.1, -1.9]]],
    [[4, 29.5], 0, 1, [[0.4, -2], [-0.3, -3.6]]], [[5.3, 29], 0, 1, [[0.3, -1.5], [-0.3, -3.3]], 'leg_r1'], [[6.8, 27.2], 0, 1, [[0.3, -2.2], [0.4, -4.2]]],
    [[7.8, 25.7], 0, 1, [[1.7, -2.6], [2.7, -5.7], [3.2, -10.7], [3.9, -12.7]]], [[9.4, 23], 0, 1, [[0.1, -1.6], [-1, -3.8]], 'leg_r2'],
    [[11.2, 20.3], 0, 1, [[0.8, -2.4], [1.2, -6.4], [0.2, -8.4], [-1.7, -11.7]], 'leg_r3'],
    [[12.5, 18.4], 0, 1, [[2, -2.9], [3.5, -7], [3.4, -12], [1.5, -16.4], [1.1, -18]]], [[15, 15.7], 0, 1, [[1.6, -2.8], [1.9, -7], [2.1, -9.8], [2.9, -13], [5, -15.4]]],
    [0, 0.44, -1, [[-7, 0.8], [-13, 1.2]]], [0, 0.63, -1, [[-6, 1], [-8.5, 0], [-9.3, -3.9]]], [0, 0.83, -1, [[-5, 0.3], [-8, 0.5], [-9.5, -0.6]]],
    [2, 0.4, -1, [[1.2, -2.6], [1.6, -5.4]], 'leg_l0'], [3, 0.6, -1, [[1, -2.4], [2.2, -3.8]], 'leg_l1'], [4, 0.6, -1, [[0.8, -2.2], [1.6, -3.4]], 'leg_l2'], [7, 0.5, -1, [[-0.6, -2], [-1.4, -3.4]], 'leg_l3'],
  ],
}) };
