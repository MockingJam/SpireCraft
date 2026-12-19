// Tunneler, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a heavy burrowing maroon mole-cricket — huge domed glossy maroon-rose armored pronotum carapace,
// ribbed dusty-rose tapering abdomen segments, small soft blush-pink head tucked beneath the brow with a bulbous
// pink mole-snout, glossy dark eyes, and curving black feelers, flanked by massive toothed shovel-claw forelegs
// and four sturdy grounded hind legs at y = 0 (no giant floating dirt pancake; burrows via ScriptedMobModel root.y).
//
// Bone tree (ScriptedMobModel uses body, head, arm_l, arm_r, leg_l1, leg_r1, leg_l2, leg_r2):
//   body (0,7,0)          — domed armored maroon pronotum + shoulder plates + 3 tapering ribbed abdomen segments
//   ├─ head (0,7.5,-7.5)  — blush-pink face, bulbous snout, glossy black eyes, 2 sweeping curved dark feelers (horn)
//   ├─ arm_l / arm_r      — heavy maroon digging arms ending in wide curved spade palms with 3D digging tines
//   └─ leg_l1/r1, leg_l2/r2 — 4 sturdy splayed maroon hind legs grounded cleanly at y = 0
const { S, pat, all, stripes, shine, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// --- Glossy maroon carapace, ribbed dusty-rose abdomen, blush-pink mole snout, dark chitin tines
const carapace = pat(
  S('#ee9eb4', '#d07a94', '#ae5874', '#8a3e58', '#64283e'),
  all(
    shine(1.0, 0.28),
    (f, x, y, w) => (f === 'up' && (x === 0 || x === w - 1) ? 0.55 : 0),
  ),
);
const carapaceDark = pat(S('#b05a76', '#8c3e5a', '#682a42', '#46182c'), shine(0.6, 0.3));
const abdRibs = pat(
  S('#e290a6', '#c26e86', '#9e4e68', '#7a344c', '#582034'),
  all(stripes('#5e2238', { period: 3, width: 1, axis: 'y', amount: 0.7 }), shine(0.75, 0.3)),
);
const belly = pat(S('#cca0ac', '#a87c8a', '#825868', '#5c3a48'), shine(0.4, 0.3));
const facePink = pat(S('#ffe0e8', '#f8b8ca', '#e28ea6', '#c06884'), shine(0.95, 0.26));
const tineDark = pat(S('#582638', '#3c1624', '#260c16', '#16060c'), shine(0.8, 0.25));
const feelerMat = S('#42202e', '#2a121c', '#180810');

const faceDetail = (x, y) => {
  // 7 x 5 north face: two shiny dark eyes at (1, 1) and (5, 1) with specular glint
  if ((x === 1 || x === 5) && y === 1) return '#12080c';
  if ((x === 1 || x === 5) && y === 0) return '#fff0f6';
  return null;
};
const snoutDetail = (x, y) => {
  // 4 x 3 north face: cute pink mole nostrils
  if ((x === 1 || x === 2) && y === 1) return '#7e2a46';
  return null;
};

// --- Massive shovel-claw digging forelegs (arm_l, arm_r) with 3D chitin digging tines
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 6.5, 8.2, -5.5],
    rot: [8, s * -16, 0],
    cubes: [
      B([s * 6.5 - 2, 5.2, -8], [4, 5, 5], carapaceDark, { inflate: 0.06 }), // muscular digging shoulder
    ],
  },
  // broad curved spade-palm angled outward & down to scoop earth cleanly at ground level
  {
    name: n + '_spade',
    parent: n,
    pivot: [s * 9.8, 6.8, -9.2],
    rot: [14, s * -18, s * -16],
    cubes: [
      B([s * 9.8 - 3, 3.6, -13.2], [6, 3, 7], carapace, { inflate: 0.04 }),  // broad shovel palm
      B([s * 9.8 - 2.5, 6.0, -12.4], [5, 1, 5], carapaceDark),               // armored wrist ridge
      // 3 distinct 3D dark chitin digging claw tines along the leading edge!
      B([s * 9.8 - 2.6, 2.8, -15.4], [1, 2, 3], tineDark),
      B([s * 9.8 - 0.5, 2.6, -15.8], [1, 2, 3], tineDark),
      B([s * 9.8 + 1.6, 2.8, -15.4], [1, 2, 3], tineDark),
    ],
  },
]);

// --- 4 sturdy splayed maroon hind legs grounded cleanly at y ≈ 0.0
const legs = [
  ['leg_l1', -1, 3.2, 10],  ['leg_r1', 1, 3.2, -10],
  ['leg_l2', -1, 7.8, -18], ['leg_r2', 1, 7.8, 18],
].flatMap(([n, s, z, ry]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 5.2, 5.6, z],
    rot: [0, ry, 0],
    cubes: [
      B([s * 5.2 - 1, 4.6, z - 1], [2, 2, 2], carapaceDark, { inflate: 0.08 }),
    ],
  },
  rotBox(n + '_fem', n, [s * 7.6, 6.2, z], [5, 2, 2], [0, 0, s * -18], carapace, { inflate: 0.04 }),
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 9.6, 6.6, z],
    rot: [0, 0, s * -10],
    cubes: [
      B([s * 9.6 - 1, 1.15, z - 1], [2, 6, 2], carapaceDark),
      B([s * 9.6 - 1, 0.15, z - 1.5], [2, 1, 3], tineDark),
    ],
  },
]);

const bones = [
  // --- Heavy domed maroon pronotum carapace + tapering ribbed abdomen
  {
    name: 'body',
    pivot: [0, 7, 0],
    cubes: [
      B([-5, 3.4, -6], [10, 3, 12], belly),                                  // pale shaded underbelly
      B([-6.5, 6.4, -7.2], [13, 6, 10], carapace),                           // massive armored pronotum core
      B([-5.5, 12.4, -6.2], [11, 2, 8], carapace),                           // high rounded dorsal dome
    ],
  },
  // sculpted sloped pronotum flank armor & collar rim
  rotBox('shell_l', 'body', [-6.4, 9.8, -2.2], [3, 6, 10], [0, 0, -14], carapace, { inflate: 0.02 }),
  rotBox('shell_r', 'body', [6.4, 9.8, -2.2], [3, 6, 10], [0, 0, 14], carapace, { inflate: 0.04 }),
  rotBox('brow_hood', 'body', [0, 12.4, -7.4], [11, 3, 3], [24, 0, 0], carapaceDark, { inflate: 0.04 }),
  // 3 tapering ribbed abdomen segments arching cleanly rearward
  rotBox('abd_1', 'body', [0, 8.6, 5.2], [11, 7, 5], [-10, 0, 0], abdRibs, { inflate: 0.02 }),
  rotBox('abd_2', 'body', [0, 7.6, 9.4], [9, 6, 5], [-18, 0, 0], abdRibs),
  rotBox('abd_3', 'body', [0, 6.2, 13], [6, 4, 4], [-26, 0, 0], carapaceDark),
  // --- Blush-pink mole head tucked under the pronotum brow + bulbous snout + curved feelers
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 7.5, -7.2],
    cubes: [
      B([-3.5, 5.2, -10.8], [7, 5, 4], facePink, { detail: { north: faceDetail } }),
      B([-2, 5.6, -13.2], [4, 3, 3], facePink, { detail: { north: snoutDetail } }), // bulbous pink mole snout
    ],
  },
  // curving dark sensory feelers arching forward-up from brow
  ...horn('feeler_l', 'head', [-2.2, 9.8, -10.2], [[3, 1, 32, -18], [3, 1, 24, -14], [3, 1, 18, -10]], feelerMat),
  ...horn('feeler_r', 'head', [2.2, 9.8, -10.2], [[3, 1, 32, 18], [3, 1, 24, 14], [3, 1, 18, 10]], feelerMat),
  ...arms,
  ...legs,
];

module.exports = { tunneler: { render: 'cutout', bones } };
