// Hatchling, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a newly hatched baby Ovicopter — a plump, furry ivory-cream grub-fly with a pale bone-cream skull
// face, huge glossy black compound eyes ringed bright luminous cyan, cute little curved orange mandibles, stubby
// translucent amber wing-buds on its back, and six short grounded orange insect legs at y = 0.
//
// Bone tree (ScriptedMobModel uses body, head, wing_l, wing_r, leg_l0..2, leg_r0..2):
//   body (0,5.5,0)        — plump furry ivory-cream larva thorax + curved tapering grub rump
//   ├─ head (0,6.2,-4.2)  — oversized cute-creepy cream face with huge cyan-ringed glossy dark eyes + orange mandibles
//   ├─ wing_l / wing_r    — stubby translucent veined amber baby wing-buds
//   └─ leg_l0..2, leg_r0..2 — 6 short orange insect legs splayed cleanly to y = 0
const { S, pat, all, stripes, folds, shine, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// --- Plump ivory-cream larva fur, skull head, cyan-ringed dark eyes, amber wing-buds, orange legs
const furCream = pat(
  S('#ffffff', '#f8f2e4', '#e8dec8', '#d2c4aa', '#b4a488'),
  all(
    stripes('#c8ba9c', { period: 3, width: 1, axis: 'y', amount: 0.45 }),
    folds(4),
    shine(0.75, 0.3),
  ),
);
const bellyWarm = pat(S('#f6e4c8', '#e2c8a4', '#c4a680', '#a2825e'), shine(0.5, 0.3));
const headBone = pat(S('#fffef8', '#f5eedc', '#e2d6bc', '#c8b89a'), shine(0.95, 0.26));
const wingBud = pat(
  jelly(155, '#fff2d0', '#fad092', '#ea9e54', '#c87630'),
  all((f, x, y) => (x % 3 === 0 || y === 1 ? 0.85 : 0), shine(1.1, 0.25)),
);
const orangeLeg = pat(S('#ffc27c', '#f49646', '#d66e28', '#a84a18'), shine(0.85, 0.28));
const clawDark = S('#602810', '#401808', '#260c04');

// Huge glossy black compound eyes ringed bright cyan on 8 x 6 head front face
const eyeFace = (x, y) => {
  // left eye box x=0..3, y=1..4; right eye box x=4..7? Wait — leave a 2px nose bridge at x=3..4!
  // On 8-wide face (x = 0..7): left eye x=0..2, y=1..4; right eye x=5..7, y=1..4!
  const drawEye = (lx, ly) => {
    // 3x4 eye: outer cyan rim + glossy black core + white specular glint
    if ((lx === 0 || lx === 2) && (ly === 0 || ly === 3)) return '#54e4f8';   // bright cyan eye-ring corners
    if (lx === 0 && ly === 1) return '#ffffff';                              // crisp white highlight
    if (lx === 2 && ly === 2) return '#9ef6ff';                              // secondary cyan shimmer
    if (ly === 0 || ly === 3) return '#22b8d4';                              // rich cyan top/bottom iris rim
    return '#0c1016';                                                        // deep glossy black core
  };
  if (x >= 0 && x <= 2 && y >= 1 && y <= 4) return drawEye(x, y - 1);
  if (x >= 5 && x <= 7 && y >= 1 && y <= 4) return drawEye(x - 5, y - 1);
  if ((x === 3 || x === 4) && y === 4) return '#8e7a64';                     // tiny recessed skull nose dimple
  return null;
};

// --- 6 short splayed orange hatchling legs (grounded cleanly at y ≈ 0.0)
const legs = [
  ['leg_l0', -1, -2.2, 12], ['leg_r0', 1, -2.2, -12],
  ['leg_l1', -1,  0.2,  0], ['leg_r1', 1,  0.2,   0],
  ['leg_l2', -1,  2.6, -12], ['leg_r2', 1,  2.6, 12],
].flatMap(([n, s, z, ry]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 4.2, 4.2, z],
    rot: [0, ry, 0],
    cubes: [
      B([s * 4.2 - 1, 3.2, z - 1], [2, 2, 2], orangeLeg, { inflate: 0.08 }),
    ],
  },
  rotBox(n + '_fem', n, [s * 5, 4.4, z], [2, 2, 2], [0, 0, s * -16], orangeLeg, { inflate: 0.04 }),
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 5.6, 4.8, z],
    rot: [0, 0, s * -4],
    cubes: [
      B([s * 5.6 - 1, 1.05, z - 1], [2, 4, 2], orangeLeg),
      B([s * 5.6 - 1, 0.05, z - 1], [2, 1, 2], clawDark),
    ],
  },
]);

const bones = [
  // --- Plump furry ivory-cream larva body + curved tapering rump
  {
    name: 'body',
    pivot: [0, 5.5, 0],
    cubes: [
      B([-4, 2.2, -3], [8, 2, 6], bellyWarm),                              // soft shaded grub underbelly
      B([-4.5, 4.2, -3.5], [9, 6, 7], furCream),                               // plump furry core thorax
      B([-5, 5.2, -2.5], [10, 4, 5], furCream, { inflate: 0.02 }),             // smooth chubby side swell
      B([-3.5, 10.2, -2.5], [7, 1, 5], furCream),                              // rounded fluffy back
    ],
  },
  rotBox('rump_mid', 'body', [0, 6.2, 4], [7, 5, 3], [-14, 0, 0], furCream),
  rotBox('rump_tip', 'body', [0, 5, 5.8], [5, 4, 2], [-24, 0, 0], bellyWarm),
  // --- Oversized cream skull-grub head with huge cyan-ringed dark eyes & baby orange mandibles
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 6.4, -3.2],
    cubes: [
      B([-4, 3.8, -7], [8, 6, 4], headBone, { detail: { north: eyeFace } }),
      B([-3, 9.8, -6.4], [6, 1, 3], headBone),                                 // cute domed forehead
    ],
  },
  ...[['mand_l', -1], ['mand_r', 1]].map(([n, s]) =>
    rotBox(n, 'head', [s * 2.0, 3.7, -7], [2, 2, 2], [24, s * 18, s * 16], orangeLeg)
  ),
  // --- Stubby translucent veined amber wing-buds fluttering off the back
  ...[['wing_l', -1], ['wing_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 3.2, 9.8, -0.5],
    rot: [-10, s * 10, s * -58],
    cubes: [
      B([s < 0 ? -8.2 : 3.2, 9.3, -2], [5, 1, 4], wingBud),
    ],
  })),
  ...legs,
];

module.exports = { hatchling: { render: 'translucent', bones } };
