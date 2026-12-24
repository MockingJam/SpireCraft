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

// 2026-12-22 round 3: STS2 draws the Tough Egg as a squat, soft teal blob - wider than tall, a little lopsided,
// with big darker round spots - sitting straight on the ground (no nest).
const eggSoft = pat(S('#a8e2d4', '#86ccc0', '#68b2a8', '#4e968e', '#387a74'), all(spots('#1f4846', { cell: 6, r: 2.4, seed: 5, amount: 1 }), shine(0.4, 0.3)));
const bones = [
  { name: 'body', pivot: [0, 0, 0], cubes: [B([-4, 0, -3], [8, 1, 6], eggSoft)] },
  {
    name: 'egg_shell',
    parent: 'body',
    pivot: [0, 4, 0],
    rot: [0, 10, 4],
    cubes: [
      B([-6, 1, -4], [12, 6, 8], eggSoft),
      B([-5, 1, -5], [10, 6, 10], eggSoft),
      B([-5, 7, -3.5], [10, 2, 7], eggSoft),
      B([-4, 7, -4.5], [8, 2, 9], eggSoft),
      B([-3, 9, -3], [6, 1, 6], eggSoft),
    ],
  },
];

module.exports = { tough_egg: { render: 'cutout', bones } };
