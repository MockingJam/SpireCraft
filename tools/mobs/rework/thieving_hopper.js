// Thieving Hopper, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a lanky, agile bandit grasshopper — hunched deep-violet armored thorax & narrow upright head with
// bulging faceted amber compound eyes and sweeping curved antennae, long striped chartreuse-lime abdomen, a
// bulging stolen leather coin-pouch strapped to its flank with gleaming gold coin glint, sneaky grasping forelegs,
// and huge spring-loaded folded grasshopper hind legs planted at y = 0.
//
// Bone tree (ScriptedMobModel uses body, head, arm_l, arm_r, leg_l, leg_r):
//   body (0,12,0)         — hunched dark-violet thorax + 3 tapering chartreuse-striped abdomen segments + loot pouch
//   ├─ head (0,15,-4.5)   — upright violet locust head, huge faceted golden eyes, sly mandibles, curved antennae (horn)
//   ├─ arm_l / arm_r      — nimble violet-lime grasping thief forelegs held ready in front
//   └─ leg_l / leg_r      — oversized spring-loaded folded hind legs (muscular striped femur + spiny shin grounded at y = 0)
const { S, pat, all, stripes, folds, shine, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// --- Deep plum-violet carapace, striped chartreuse-gold abdomen, faceted amber eyes, leather loot pouch
const violet = pat(
  S('#a08cb8', '#7c6896', '#5c4a76', '#403256', '#2a203a'),
  shine(0.9, 0.28),
);
const violetDark = pat(S('#6c5884', '#4e3c64', '#362848', '#221830'), shine(0.55, 0.3));
const lime = pat(
  S('#f8ffa8', '#dce872', '#b8cc4c', '#8ea432', '#647820'),
  all(stripes('#4e5e18', { period: 3, width: 1, axis: 'y', amount: 0.72 }), shine(0.85, 0.28)),
);
const limePlain = pat(S('#f4fc9e', '#d2e068', '#a8bc44', '#7e922a'), shine(0.75, 0.3));
const eyeGold = pat(S('#fff6b0', '#f8d250', '#d89e24', '#a66e10'), shine(1.3, 0.22));
const pouchLeather = pat(S('#b88450', '#966436', '#724822', '#4e3014'), folds(3));
const coinGold = pat(S('#fff8b0', '#ffda48', '#dca41e', '#a4700e'), shine(1.4, 0.22));
const clawDark = S('#30243a', '#1e1626', '#100a16');

const eyeDetail = (x, y) => {
  if (x === 0 && y === 0) return '#ffffff';
  if (x === 1 && y === 1) return '#3a1e04';
  return null;
};

// --- Oversized spring-loaded folded grasshopper hind legs (grounded cleanly at y ≈ 0.0!)
const hindLegs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 3.8, 12.2, 2.2],
    cubes: [
      B([s * 3.8 - 1, 11.2, 1.2], [2, 2, 2], violetDark, { inflate: 0.08 }), // hip joint
    ],
  },
  // huge muscular striped grasshopper femur shooting UP & BACK to elevated knee at y ≈ 20, z ≈ 8!
  rotBox(n + '_fem', n, [s * 5.2, 16.0, 5.0], [3, 10, 3], [-36, 0, s * -6], lime, { inflate: 0.04 }),
  // sharp dark knee cap + long slender spiny shin dropping steeply from knee down to grounded tarsus foot at y ≈ 0.0
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 5.6, 19.8, 7.6],
    rot: [-14, 0, s * -4],
    cubes: [
      B([s * 5.6 - 1, 18.8, 6.6], [2, 2, 2], violetDark, { inflate: 0.1 }),  // high grasshopper knee cap
      B([s * 5.6 - 1, 0.86, 6.6], [2, 19, 2], limePlain),                    // long springy tibia
      B([s * 5.6 - 1.5, -0.14, 4.2], [3, 1, 5], clawDark),                   // grounded tarsus foot (y ≈ 0.01)
    ],
  },
]);

// --- Nimble sneaking/snatching forelegs (arm_l, arm_r) held ready in front
const foreArms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 3.0, 12.6, -3.0],
    rot: [26, s * -10, s * -10],
    cubes: [
      B([s * 3.0 - 1, 8.6, -4.0], [2, 4, 2], violetDark, { inflate: 0.04 }),
    ],
  },
  rotBox(n + '_hand', n, [s * 3.4, 7.2, -6.2], [2, 2, 5], [16, s * 14, 0], limePlain),
  rotBox(n + '_claw', n, [s * 2.8, 6.4, -8.8], [1, 2, 2], [30, s * 22, 0], clawDark),
]);

const bones = [
  // --- Hunched violet armored thorax + long tapering striped chartreuse abdomen + stolen loot pouch
  {
    name: 'body',
    pivot: [0, 12.5, 0],
    cubes: [
      B([-3.5, 11.2, -4.5], [7, 6, 7], violet),                              // hunched armored violet thorax
      B([-3, 17.2, -3.8], [6, 1, 6], violetDark),                            // pronotum saddle crest
    ],
  },
  // long sleek striped grasshopper abdomen tapering cleanly back & slightly up
  rotBox('abd_1', 'body', [0, 12.8, 5.0], [6, 5, 6], [6, 0, 0], lime, { inflate: 0.02 }),
  rotBox('abd_2', 'body', [0, 13.4, 10.2], [5, 4, 6], [12, 0, 0], lime),
  rotBox('abd_3', 'body', [0, 14.2, 14.6], [3, 3, 4], [16, 0, 0], violetDark),
  // bulging stolen leather coin pouch strapped to left hip with gold glint (Thieving Hopper anchor!)
  rotBox('loot_pouch', 'body', [-4.2, 11.4, -0.5], [3, 4, 4], [8, 12, -14], pouchLeather),
  rotBox('loot_gold', 'body', [-4.4, 13.6, -0.8], [2, 1, 2], [8, 12, -14], coinGold),
  // --- Upright violet locust head with bulging faceted amber eyes & long sweeping antennae
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 15.2, -4.5],
    rot: [10, 0, 0],
    cubes: [
      B([-3, 12.5, -8.5], [6, 7, 5], violet),                                // elongated upright grasshopper face
      B([-2.5, 11.2, -8.2], [5, 2, 3], violetDark),                          // tapered mandibles / sly grin
      // big bulging faceted golden compound eyes on upper cheeks
      B([-4.2, 15.6, -8.0], [2, 3, 3], eyeGold, { detail: { north: eyeDetail, west: eyeDetail } }),
      B([2.2, 15.6, -8.0], [2, 3, 3], eyeGold, { detail: { north: eyeDetail, east: eyeDetail } }),
    ],
  },
  // long graceful curving locust antennae sweeping high & backward
  ...horn('ant_l', 'head', [-1.8, 19.2, -7.2], [[4, 1, -24, -14], [4, 1, -26, -12], [4, 1, -22, -8]], clawDark),
  ...horn('ant_r', 'head', [1.8, 19.2, -7.2], [[4, 1, -24, 14], [4, 1, -26, 12], [4, 1, -22, 8]], clawDark),
  ...foreArms,
  ...hindLegs,
];

module.exports = { thieving_hopper: { render: 'cutout', bones } };
