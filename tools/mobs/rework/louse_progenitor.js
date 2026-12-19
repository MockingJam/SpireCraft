// Louse Progenitor, Act 3 Hive rework (issue #64 / #63).
// STS2 design: the giant shaggy Hive woodlouse matriarch — an arched segmented warm-brown pill-bug underbody
// draped in seven sweeping overlapping tufts of fluffy sky-blue and golden-ochre fur, a low armored head shield
// with shiny dark eyes and long curling lime-green feelers, and six stout cream legs planted cleanly at y = 0.
//
// Bone tree (ScriptedMobModel uses body, head, leg_l0..2, leg_r0..2; curlUp = 6):
//   body (0,6,0)          — arched brown segmented woodlouse underbody + 7 sweeping alternating blue/gold fur clumps
//   ├─ head (0,5.5,-9.5)  — armored woodlouse head shield, glossy dark eyes, 2 curling green antennae (horn)
//   └─ leg_l0..2, leg_r0..2 — 6 short cream pill-bug legs planted cleanly at y = 0
const { S, pat, all, stripes, folds, shine, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// --- Fluffy sky-blue & golden-ochre fur clumps, warm brown segmented underbody, lime-green feelers, cream legs
const furBlue = pat(
  S('#cde6ff', '#98c8fa', '#6ca4ea', '#4c7ecc', '#345ea6'),
  all(folds(3), shine(0.8, 0.3)),
);
const furGold = pat(
  S('#fff6be', '#f8da80', '#e4b64c', '#c29030', '#966a1e'),
  all(folds(3), shine(0.85, 0.3)),
);
const underBrown = pat(
  S('#deb88c', '#be966a', '#9c744c', '#7a5634', '#583c22'),
  all(stripes('#604024', { period: 3, width: 1, axis: 'y', amount: 0.65 }), shine(0.55, 0.3)),
);
const headBrown = pat(S('#cca67a', '#a88056', '#845e3a', '#604226'), shine(0.75, 0.28));
const greenFeeler = pat(S('#c8f48c', '#98d660', '#6eae3e', '#4c8228'), shine(0.95, 0.26));
const legCream = pat(S('#fff4dc', '#e8d4ae', '#c8b088', '#a08862'), shine(0.65, 0.3));
const clawDark = S('#5a4228', '#3e2c18', '#261a0e');

// Cute-fierce glossy dark woodlouse eyes on 9 x 5 head front face
const headEyeDetail = (x, y) => {
  if ((x === 1 || x === 7) && y === 1) return '#ffffff';                     // crisp specular glint
  if ((x === 1 || x === 7) && y === 2) return '#100c08';                     // glossy black eye
  if ((x === 2 || x === 6) && y === 2) return '#201812';
  return null;
};

// --- 6 short splayed cream pill-bug legs tucked cleanly under the fur skirt (grounded at y ≈ 0.0)
const legs = [
  ['leg_l0', -1, -5.8, 16],  ['leg_r0', 1, -5.8, -16],
  ['leg_l1', -1,  0.4,  0],  ['leg_r1', 1,  0.4,   0],
  ['leg_l2', -1,  6.6, -16], ['leg_r2', 1,  6.6,  16],
].flatMap(([n, s, z, ry]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 6.8, 4.2, z],
    rot: [0, ry, 0],
    cubes: [
      B([s * 6.8 - 1, 3.2, z - 1], [2, 2, 2], headBrown, { inflate: 0.08 }),
    ],
  },
  rotBox(n + '_fem', n, [s * 8.6, 4.2, z], [3, 2, 2], [0, 0, s * -12], legCream, { inflate: 0.04 }),
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 9.8, 4.4, z],
    rot: [0, 0, s * -10],
    cubes: [
      B([s * 9.8 - 1, 1.12, z - 1], [2, 4, 2], legCream),
      B([s * 9.8 - 1, 0.12, z - 1], [2, 1, 2], clawDark),
    ],
  },
]);

// --- 7 sweeping overlapping shaggy blue & gold fur-plated carapace clumps + side shaggy skirt locks!
// Every clump has distinct rotation/width/inflate so zero world-space coplanar faces occur.
const furClumps = [
  // Center arched mane & dorsal shaggy tufts alternating sky-blue and rich gold sweeping back
  rotBox('mane_0', 'body', [0, 10.6, -7.2], [13, 6, 5], [-16, 0, 0], furBlue, { inflate: 0.04 }),
  rotBox('mane_1', 'body', [-3.6, 12.6, -3.4], [10, 7, 6], [-22, 10, -10], furGold),
  rotBox('mane_2', 'body', [3.8, 13.0, -2.6], [10, 7, 6], [-24, -12, 10], furGold),
  rotBox('mane_3', 'body', [0, 14.0, 2.0], [14, 7, 6], [-26, 4, 0], furBlue),
  rotBox('mane_4', 'body', [-3.8, 13.0, 6.4], [10, 7, 6], [-30, 12, -8], furGold),
  rotBox('mane_5', 'body', [3.6, 12.6, 7.0], [10, 7, 6], [-32, -10, 8], furBlue),
  rotBox('mane_6', 'body', [0, 10.2, 11.4], [11, 6, 5], [-38, 0, 0], furGold, { inflate: 0.04 }),
  // Flowing shaggy flank locks draping gracefully over the pill-bug sides
  rotBox('flank_l1', 'body', [-7.4, 8.8, -3.5], [4, 6, 6], [-18, 14, -22], furBlue),
  rotBox('flank_r1', 'body', [7.4, 8.8, -3.5], [4, 6, 6], [-18, -14, 22], furBlue),
  rotBox('flank_l2', 'body', [-7.6, 8.6, 3.2], [4, 6, 7], [-22, 10, -24], furGold),
  rotBox('flank_r2', 'body', [7.6, 8.6, 3.2], [4, 6, 7], [-22, -10, 24], furGold),
  rotBox('flank_l3', 'body', [-6.2, 7.8, 9.2], [4, 5, 5], [-28, 16, -18], furBlue),
  rotBox('flank_r3', 'body', [6.2, 7.8, 9.2], [4, 5, 5], [-28, -16, 18], furBlue),
];

const bones = [
  // --- Arched warm-brown segmented woodlouse underbody (zero octo!)
  {
    name: 'body',
    pivot: [0, 6, 0],
    cubes: [
      B([-6.5, 2.8, -9.2], [13, 6, 20], underBrown),                         // sturdy arched woodlouse core
      B([-7.5, 4.0, -7.2], [15, 4, 16], underBrown, { inflate: 0.02 }),      // broad lateral carapace rim
      B([-5.5, 8.8, -6.5], [11, 2, 15], underBrown),                         // upper arched spine support
      B([-4.5, 3.6, 10.8], [9, 4, 3], headBrown),                            // rounded rear tail fan plate
    ],
  },
  ...furClumps,
  // --- Low armored head shield tucked beneath the front blue fur ruff + curling green feelers
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 5.5, -9.2],
    cubes: [
      B([-4.5, 3.2, -13.2], [9, 5, 4], headBrown, { detail: { north: headEyeDetail } }),
      B([-3.5, 8.2, -12.4], [7, 1, 3], furBlue),                             // fluffy blue brow tuft
    ],
  },
  // iconic curling lime-green feelers arching forward and curling gracefully back up
  ...horn('feeler_l', 'head', [-2.8, 6.2, -13.0], [[4, 1, 78, -22], [4, 1, -28, -16], [3, 1, -38, -8]], greenFeeler),
  ...horn('feeler_r', 'head', [2.8, 6.2, -13.0], [[4, 1, 78, 22], [4, 1, -28, 16], [3, 1, -38, 8]], greenFeeler),
  ...legs,
];

module.exports = { louse_progenitor: { render: 'cutout', bones } };
