// Slumbering Beetle, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a massive sleepy amethyst-purple rhinoceros beetle — broad domed split glossy elytra wing-cases
// dotted with mint-emerald carapace spots, heavy armored pronotum with a stout thoracic horn, half-lidded drowsy
// amber eyes, a sweeping upward-curving forked rhinoceros horn arching proudly from its snout, and six stout spiny
// dark-violet beetle legs planted cleanly at y = 0. Authored at ~22px height so sizes.js needs clean ~1.3 scale.
//
// Bone tree (ScriptedMobModel uses body, head, leg_l0..2, leg_r0..2; sleep = 3, sleeps via root.y+=2, xRot+=0.12):
//   body (0,8,1)          — shaded plum underbelly, core thorax, tilted split emerald-spotted amethyst elytra, rump
//   ├─ head (0,9,-5.5)    — broad armored pronotum + thoracic horn + drowsy-eyed head + sweeping curved rhino horn
//   └─ leg_l0..2, leg_r0..2 — 6 stout spiny violet beetle legs splayed cleanly to y = 0
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// --- Glossy amethyst-purple carapace with mint-emerald spots, dark plum joints, amber sleepy eyes
const elytra = pat(
  S('#e2c8f8', '#c29ee4', '#9e76c8', '#7852a4', '#54367c'),
  all(
    spots('#68d89c', { cell: 6, r: 1.9, seed: 23, amount: 0.8 }),            // iconic mint-emerald shell spots!
    shine(1.1, 0.26),
    (f, x, y, w) => (f === 'up' && (x === 0 || x === w - 1) ? 0.55 : 0),
  ),
);
const armorPurple = pat(
  S('#d4b4f0', '#b088d6', '#8a62b4', '#66428e', '#462a68'),
  shine(1.0, 0.26),
);
const armorDark = pat(S('#8e68b4', '#6a488e', '#4a306a', '#301c48'), shine(0.65, 0.3));
const hornPurple = pat(S('#b084d4', '#865cae', '#603c86', '#3e245c'), shine(1.15, 0.24));
const legMat = pat(S('#9a72be', '#744e98', '#523472', '#36204e'), shine(0.75, 0.28));
const clawDark = S('#321c44', '#20102c', '#12081a');

// Half-lidded sleepy amber eyes on 8 x 6 head front face
const drowsyEyeDetail = (x, y) => {
  // heavy purple sleepy eyelid at y=1..2, warm golden slit eye peeking out at y=3 on left (x=1..2) & right (x=5..6)
  if ((x === 1 || x === 2 || x === 5 || x === 6) && y === 2) return '#3a2058'; // closed/heavy upper eyelid crease
  if ((x === 1 || x === 5) && y === 3) return '#ffe888';                      // drowsy warm amber eye glint
  if ((x === 2 || x === 6) && y === 3) return '#d89828';
  return null;
};

// --- 6 stout spiny rhinoceros-beetle legs (grounded cleanly at y ≈ 0.0)
const legs = [
  ['leg_l0', -1, -4.5, 22],  ['leg_r0', 1, -4.5, -22],
  ['leg_l1', -1,  1.2,  0],  ['leg_r1', 1,  1.2,   0],
  ['leg_l2', -1,  7.0, -24], ['leg_r2', 1,  7.0,  24],
].flatMap(([n, s, z, ry]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 6.8, 6.6, z],
    rot: [0, ry, 0],
    cubes: [
      B([s * 6.8 - 1.5, 5.2, z - 1.5], [3, 3, 3], armorDark, { inflate: 0.08 }),
    ],
  },
  // muscular thick beetle femur angling outward & slightly up
  rotBox(n + '_fem', n, [s * 9.8, 7.6, z], [6, 3, 3], [0, 0, s * -16], legMat, { inflate: 0.04 }),
  // sturdy tibia with lateral leg-spur dropping outward & down to clawed tarsus at y ≈ 0.02
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 12.2, 8.2, z],
    rot: [0, 0, s * -10],
    cubes: [
      B([s * 12.2 - 1, 1.15, z - 1], [2, 7, 2], legMat),
      B([s * 12.2 + (s < 0 ? -2 : 1), 4.0, z - 0.5], [1, 2, 1], clawDark),   // sharp beetle tibia spur
      B([s * 12.2 - 1.5, 0.15, z - 1.5], [3, 1, 3], clawDark),               // grounded clawed foot
    ],
  },
]);

const bones = [
  // --- Broad armored purple rhinoceros-beetle body with split emerald-spotted elytra wing-cases
  {
    name: 'body',
    pivot: [0, 8, 1],
    cubes: [
      B([-6, 3.8, -5], [12, 3, 16], armorDark),                              // heavy shaded plum underbelly
      B([-7, 6.8, -5.5], [14, 6, 16], armorPurple),                          // broad core thorax & abdomen
    ],
  },
  // domed glossy split elytra wing-cases leaning gently outward with crisp center seam
  rotBox('elytra_l', 'body', [-4.2, 11.4, 2.8], [8, 6, 16], [0, 0, -10], elytra, { inflate: 0.02 }),
  rotBox('elytra_r', 'body', [4.2, 11.4, 2.8], [8, 6, 16], [0, 0, 10], elytra, { inflate: 0.04 }),
  rotBox('rump_cap', 'body', [0, 9.2, 11.2], [12, 7, 4], [-22, 0, 0], armorDark, { inflate: 0.04 }),
  // --- Heavy domed pronotum, thoracic horn, drowsy-eyed beetle head, and sweeping curved rhino horn
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 9.2, -5.2],
    cubes: [
      B([-6.5, 6.6, -11.2], [13, 8, 6], armorPurple),                        // massive armored pronotum collar
      B([-5.5, 14.6, -10.2], [11, 2, 5], armorPurple),                       // high domed pronotum crest
      B([-4, 5.4, -14.8], [8, 6, 4], armorDark, { detail: { north: drowsyEyeDetail } }), // drowsy-eyed beetle face
    ],
  },
  // stout dorsal thoracic crest horn leaning forward from pronotum top
  ...horn('thorax_horn', 'head', [0, 16.0, -9.2], [[3, 3, 28, 0], [3, 2, 18, 0]], hornPurple),
  // iconic sweeping upward-curving rhinoceros beetle horn projecting from snout & tapering smoothly to a forked tip!
  ...horn('rhino_horn', 'head', [0, 8.0, -14.8], [[5, 4, 74, 0], [5, 3, -34, 0], [5, 2, -38, 0], [4, 1, -26, 0]], hornPurple),
  // small forked prong tips at apex of rhino horn (parented to last segment rhino_horn_3!)
  rotBox('horn_fork_l', 'rhino_horn_3', [-0.9, 23.0, -14.8], [1, 3, 1], [-18, 0, -28], hornPurple),
  rotBox('horn_fork_r', 'rhino_horn_3', [0.9, 23.0, -14.8], [1, 3, 1], [-18, 0, 28], hornPurple),
  ...legs,
];

module.exports = { slumbering_beetle: { render: 'cutout', bones } };
