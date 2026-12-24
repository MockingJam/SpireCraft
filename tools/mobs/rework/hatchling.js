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
const { S, pat, all, stripes, folds, shine, B, rotBox, rounded } = require('../kit2');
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
  ['leg_l0', -1, -2.5, 22], ['leg_r0', 1, -2.5, -22],
  ['leg_l1', -1,  0.5,  0], ['leg_r1', 1,  0.5,   0],
  ['leg_l2', -1,  3.5, -22], ['leg_r2', 1,  3.5, 22],
].flatMap(([n, s, z, ry]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 4.2, 4.2, z],
    rot: [0, ry, 0],
    cubes: [
      B([s * 4.2 - 0.5, 3.7, z - 0.5], [1, 1, 1], orangeLeg),
    ],
  },
  rotBox(n + '_fem', n, [s * 6, 4.5, z], [3, 1, 1], [0, 0, s * -16], orangeLeg),
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 7.2, 4.8, z],
    rot: [0, 0, s * -10],
    cubes: [
      B([s * 7.2 - 0.5, 1.12, z - 0.5], [1, 4, 1], orangeLeg),
      B([s * 7.2 - 0.5, 0.12, z - 0.5], [1, 1, 1], clawDark),
    ],
  },
]);

// 2026-12-22 round 3 (STS2 look): a smooth ROUND bone-white shell (no fur stripes, no separate box head), the face
// on its lower front - two big round black eyes ringed teal, tiny orange mandibles - and long thin see-through wings.
const shellW = pat(S('#f2ede0', '#e0d8c6', '#c8bea8', '#aca28a', '#8c826c'), shine(0.35, 0.3));
const wingThin = pat(jelly(95, '#ece8e0', '#ccc6bc', '#aaa49a', '#8a847c'), (f, x, y) => (x % 4 === 0 ? 0.6 : 0));
const bigEyes = (x, y) => {
  for (const ex of [0, 6]) {
    const lx = x - ex, ly = y;
    if (lx < 0 || lx > 3 || ly < 0 || ly > 3) continue;
    if ((lx === 0 || lx === 3) && (ly === 0 || ly === 3)) return null;
    if (lx === 1 && ly === 1) return '#dff6f4';
    return (lx === 0 || lx === 3 || ly === 0 || ly === 3) ? '#4aa8a8' : '#101416';
  }
  return null;
};
const bones = [
  { name: 'body', pivot: [0, 5.5, 0], cubes: [] },
  rounded('shell', 'body', [0, 8, 0.5], [12, 10, 12], 1, shellW),
  rounded('shell_top', 'body', [0, 13.4, 1], [8, 2, 8], 0.5, shellW),
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 6.4, -5],
    cubes: [B([-5, 4, -5.6], [10, 4, 1], shellW, { detail: { north: bigEyes } })],
  },
  ...[['mand_l', -1], ['mand_r', 1]].map(([n, s]) =>
    rotBox(n, 'head', [s * 1.6, 3.4, -5.6], [1, 2, 1], [20, 0, s * 20], orangeLeg)
  ),
  ...[['wing_l', -1], ['wing_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 2, 13, 0],
    rot: [-20, s * 10, s * -35],
    cubes: [B([s < 0 ? -3 : 1, 13, -1], [2, 0, 12], wingThin)],
  })),
  ...legs,
];

module.exports = { hatchling: { render: 'translucent', bones } };
