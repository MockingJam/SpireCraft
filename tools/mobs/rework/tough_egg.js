// Tough Egg, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a plump, glossy speckled teal Hive egg (laid by Ovicopter) nestled upright in a woven dark-amber
// organic chitin-and-silk hive cradle at y = 0. Clean smooth ovoid mass (no octo), matching Bowlbug Egg & Ovicopter.
//
// Bone tree (ScriptedMobModel stationary; requires body):
//   body (0,0,0)          — grounded hive-silk nest ring + 4 tilted organic nest fronds cupping the base
//   └─ egg_shell (0,6,0)  — slightly tilted plump speckled teal ovoid egg with rounded apex
const { S, pat, all, spots, folds, shine, B, rotBox } = require('../kit2');

// --- Glossy speckled teal Hive egg + woven dark-amber organic hive cradle materials
const eggTeal = pat(
  S('#d0faf2', '#9ae8dc', '#68c8be', '#42a09c', '#28787c'),
  all(
    spots('#1a5c64', { cell: 5, r: 1.8, seed: 17, amount: 0.8 }),
    shine(1.15, 0.28),
  ),
);
const eggTip = pat(
  S('#e0fff8', '#aceee4', '#78d2c8', '#50aab0'),
  shine(1.25, 0.25),
);
const nestBase = pat(
  S('#8a7852', '#6c5c3c', '#50422a', '#362c1c'),
  all(folds(3), spots('#a49266', { cell: 4, r: 1.3, seed: 7, amount: 0.5 })),
);
const nestSilk = pat(
  S('#ded4b8', '#c0b496', '#9c9074', '#786c54'),
  folds(3),
);

const bones = [
  // --- Woven organic hive-silk nest cradle grounded solidly at y = 0.00
  {
    name: 'body',
    pivot: [0, 0, 0],
    cubes: [
      B([-5.5, 0, -5.5], [11, 2, 11], nestBase),                             // wide grounded nest pad
      B([-4.5, 2, -4.5], [9, 1, 9], nestSilk),                               // pale woven silk cushion rim
    ],
  },
  // 4 organic tilted hive-resin fronds cradling the lower sides of the egg
  rotBox('frond_n', 'body', [0, 3.2, -5.2], [7, 3, 2], [-22, 0, 0], nestBase),
  rotBox('frond_s', 'body', [0, 3.2, 5.2], [7, 3, 2], [22, 0, 0], nestBase),
  rotBox('frond_w', 'body', [-5.2, 3.2, 0], [2, 3, 7], [0, 0, 22], nestBase),
  rotBox('frond_e', 'body', [5.2, 3.2, 0], [2, 3, 7], [0, 0, -22], nestBase),
  // --- Plump speckled teal ovoid egg nestled cleanly in the cradle
  {
    name: 'egg_shell',
    parent: 'body',
    pivot: [0, 6.5, 0],
    rot: [-6, 14, 5],
    cubes: [
      B([-4.5, 2.2, -4.5], [9, 8, 9], eggTeal),                              // plump central ovoid core
      B([-5, 3.2, -4], [10, 6, 8], eggTeal, { inflate: 0.02 }),              // smooth lateral swell
      B([-4, 3.2, -5], [8, 6, 10], eggTeal, { inflate: 0.04 }),              // smooth front-back swell
      B([-3.5, 10.2, -3.5], [7, 2, 7], eggTeal),                             // upper rounded shoulder
      B([-2.5, 12.2, -2.5], [5, 2, 5], eggTip),                              // smooth glossy apex dome
      B([-1.5, 14.2, -1.5], [3, 1, 3], eggTip),                              // rounded tip crown
    ],
  },
];

module.exports = { tough_egg: { render: 'cutout', bones } };
