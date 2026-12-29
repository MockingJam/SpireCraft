// Decimillipede, the BACK length - built from the STS2 art, 2026-12-28; one of three (see _decimillipede.js for what they share).
// Read off the art at 24-25 px tall, seen from the side (z = across - 22):
//   * from the torn end (a flat lumpy cut of salmon flesh) the body rises to a low round hump and turns down into its hole;
//   * dark plates cover the back and most of the flank, their raised blue edges make a saw-toothed back line;
//   * a narrow, finely ringed orange belly shows below, on the inside of the arch;
//   * long thin red-orange legs hang from the lower edge of the plates, the ones at the column reach forward under the arch;
//   * the column stands in a flat black hole with an olive-gold rim.
// Joint (fixed by the game): torn end z = -19, y = 10, x = 0 (in the art it lies at 7.5: lifted and as thick as the other
// lengths there, so that they meet); the column goes down at z = 14.
const { build } = require('./_decimillipede');

module.exports = { decimillipede_back: build({
  nodes: [[10, -19, 8, 0], [10.4, -14.4, 7.7, 10], [12.9, -9.6, 7.1, 16], [16.3, -4.8, 6.7, 18], [18.2, 0.8, 6.4, 18], [17.4, 5.8, 6.5, 16], [14.6, 10, 6.6, 10], [10.4, 12.7, 6.5, 4], [5.4, 14, 6.3, 0], [0.7, 14, 6.2, 0]],
  ends: ['face', 'hole'], still: [1, 2], dim: 0.5,
  legs: [
    [1, 0.4, 1, [[-0.2, -2.4], [-1.8, -5.6], [-4.3, -7.5], [-4, -8]], 'leg_r0'], [1, 0.8, 1, [[1.1, -3.5], [-1.1, -6.5], [-3.7, -7.4]]], [2, 0.2, 1, [[1.3, -3.8], [1.3, -6.5], [-0.9, -9.8], [-0.8, -10.4]]], [2, 0.6, 1, [[2.7, -2.5], [3.6, -6], [3, -8.3], [3.2, -8.9]], 'leg_r1'],
    [3, 0.1, 1, [[0.5, -2.5], [0.8, -4.5]]], [3, 0.5, 1, [[0.8, -2.3], [0.1, -3.9]], 'leg_r2'], [4, 0.1, 1, [[1.3, -1.6], [1.9, -2.8]]],
    [6, 0.2, 1, [[-1.9, -1.2], [-3.5, -3.3], [-4.9, -3.2]], 'leg_r3'], [7, 0.3, 1, [[-2.7, -0.4], [-5.2, -2.2], [-5.9, -5.2], [-6.8, -5.2]]], [8, 0.2, 1, [[-2.1, -0.6], [-3, -2.4], [-2.9, -5.7]]],
    [1, 0.5, -1, [[-0.4, -2.8], [-2.4, -6.2], [-4, -7.6]], 'leg_l0'], [2, 0.4, -1, [[1.6, -3.4], [1.9, -6.8], [0, -9.6]], 'leg_l1'], [3, 0.4, -1, [[0.9, -2.8], [0.6, -5]], 'leg_l2'], [4, 0.6, -1, [[0.6, -2.2], [0, -4]]],
    [6, 0.2, -1, [[-1.9, -1.2], [-3.5, -3.3], [-4.9, -3.2]], 'leg_l3'], [7, 0.3, -1, [[4.5, 1], [6.8, -0.8], [9.5, -3.4], [11, -3.2]]], [8, 0.2, -1, [[-2.4, -0.8], [-4.4, -3], [-4.8, -5.4]]],
  ],
}) };
