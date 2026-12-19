// Myte, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a plump, armored orange-terracotta Hive mite — domed overlapping transverse carapace plates lined
// with solid 3D angled amber-orange dorsal spines, a low dark-russet arachnid head with a glossy cluster of dark
// eyes, oversized curved ivory-cream scythe pincers snapping together in front, and six high-arching russet
// spider-legs splayed cleanly outward to y = 0.
//
// Bone tree (SpireMobModel.myte() hard-requires:
//   body, head, claw_l, claw_r, leg_l0, leg_r0, leg_l1, leg_r1, leg_l2, leg_r2):
//   body (0,8,0)          — dark shaded belly, rounded orange-terracotta core, 4 arched dorsal carapace plates,
//                           6 solid 3D angled dorsal spines
//   ├─ head (0,7.2,-6.5)  — armored russet cephalon with glossy 4-eye arachnid cluster
//   │   └─ claw_l / claw_r (±2.8,5.8,-8.6) — curved 2-part ivory-cream falcate pincers (yRot pinches on BITE)
//   └─ leg_l0..2, leg_r0..2 — 6 high-arching russet mite legs fanned front/mid/back, grounded at y = 0
const { S, pat, all, stripes, shine, B, rotBox } = require('../kit2');
const { spike } = require('./helpers');

// --- Rich orange-terracotta shell, bright amber spikes, ivory pincers, and russet arachnid legs
const carapace = pat(
  S('#ffbe78', '#f29848', '#d87430', '#b45420', '#8a3a16'),
  all(
    stripes('#7c3012', { period: 4, width: 1, axis: 'y', amount: 0.65 }),
    shine(0.95, 0.28),
  ),
);
const carapaceDark = pat(S('#c4622a', '#9e461c', '#763012', '#521e0a'), shine(0.5, 0.3));
const spineMat = pat(S('#ffd498', '#f89e52', '#dc6e2c', '#aa4618'), shine(1.1, 0.25));
const headMat = pat(S('#b85628', '#903c1a', '#682610', '#461608'), shine(0.8, 0.28));
const ivoryClaw = pat(S('#fffaf0', '#f8e6be', '#e4c488', '#c49c5e'), shine(1.2, 0.25));
const legMat = pat(S('#dc6a3e', '#b64c28', '#8c341a', '#622010'), shine(0.65, 0.3));
const tarsusDark = S('#4a180c', '#300e06', '#1c0804');

// Glossy 4-eye arachnid ocelli cluster on the 6 x 4 front face of head
const eyeDetail = (x, y) => {
  // two larger central eyes at (1..2, 1..2) and (3..4, 1..2) -> wait: 6 wide is x=0..5, 4 tall is y=0..3
  if ((x === 1 || x === 4) && y === 1) return '#ffffff';                     // main eye specular glint
  if ((x === 1 || x === 4) && y === 2) return '#120604';                     // main eye deep black lower half
  if ((x === 0 || x === 5) && y === 1) return '#180804';                     // outer secondary ocelli
  if ((x === 2 || x === 3) && y === 2) return '#3a1408';                     // recessed mouth slit
  return null;
};

// --- 6 high-arching russet arachnid legs fanned cleanly outward (grounded at y ≈ 0.0)
const legs = [
  ['leg_l0', -1, -3.2, 24], ['leg_r0', 1, -3.2, -24],
  ['leg_l1', -1, 0.8, 0],   ['leg_r1', 1, 0.8, 0],
  ['leg_l2', -1, 4.8, -26], ['leg_r2', 1, 4.8, 26],
].flatMap(([n, s, z, ry]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 5.8, 7.6, z],
    rot: [0, ry, 0],
    cubes: [
      B([s * 5.8 - 1, 6.6, z - 1], [2, 2, 2], carapaceDark, { inflate: 0.08 }), // coxa socket
    ],
  },
  // high-arching femur rising outward & up to elevated spider knee
  rotBox(n + '_fem', n, [s * 8.6, 9.6, z], [6, 2, 2], [0, 0, s * -30], legMat, { inflate: 0.04 }),
  // long steep spider tibia angling outward & down to pointed dark claw tip at y ≈ 0.05
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 11.1, 10.9, z],
    rot: [0, 0, s * -12],
    cubes: [
      B([s * 11.1 - 1, 2.0, z - 1], [2, 9, 2], legMat),
      B([s * 11.1 - 1, 0.0, z - 1], [2, 2, 2], tarsusDark),                  // grounded pointed tarsus tip
    ],
  },
]);

// --- Curved ivory-cream scythe pincers (parented to head, animated via yRot pinch!)
const claws = [['claw_l', -1], ['claw_r', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'head',
    pivot: [s * 3.2, 5.4, -8.4],
    rot: [8, s * -16, 0],
    cubes: [
      B([s * 3.2 - 1, 4.4, -12.4], [2, 2, 4], ivoryClaw, { inflate: 0.04 }), // sturdy curved chelicera base
    ],
  },
  rotBox(n + '_blade', n, [s * 2.4, 4.3, -14.0], [2, 2, 4], [12, s * 28, 0], ivoryClaw), // inward-curving scythe fang
  rotBox(n + '_tip', n, [s * 1.1, 3.8, -15.3], [1, 2, 2], [16, s * 46, 0], ivoryClaw, { inflate: 0.02 }),
]);

const bones = [
  // --- Domed segmented orange-terracotta mite carapace
  {
    name: 'body',
    pivot: [0, 8, 0],
    cubes: [
      B([-5, 4.2, -5.5], [10, 2, 12], carapaceDark),                         // shaded underbelly
      B([-6.5, 6.2, -6.2], [13, 6, 13], carapace),                           // plump armored main carapace
      B([-5.5, 12.2, -4.5], [11, 2, 10], carapace),                          // domed upper shell
    ],
  },
  // overlapping arched transverse dorsal tergite bands for unmistakable organic mite silhouette
  rotBox('terg_front', 'body', [0, 12.8, -4.4], [10, 3, 4], [18, 0, 0], carapace, { inflate: 0.02 }),
  rotBox('terg_mid', 'body', [0, 14.3, 0.5], [9, 2, 6], [0, 0, 0], carapace, { inflate: 0.04 }),
  rotBox('terg_back', 'body', [0, 12.4, 5.8], [10, 4, 4], [-22, 0, 0], carapaceDark, { inflate: 0.02 }),
  rotBox('rump_cap', 'body', [0, 8.4, 7.6], [9, 5, 3], [-16, 0, 0], carapaceDark),
  // 6 solid 3D angled dorsal spines cresting along the back ridge (varied sharp widths!)
  spike('sp_f', 'body', [0, 13.8, -3.5], 4, 1, [-22, 0, 0], spineMat),
  spike('sp_ml', 'body', [-2.6, 14.5, -0.5], 5, 2, [-14, 0, -24], spineMat),
  spike('sp_mr', 'body', [2.6, 14.5, -0.5], 5, 2, [-14, 0, 24], spineMat),
  spike('sp_bl', 'body', [-2.2, 13.6, 3.5], 4, 1, [-26, 0, -20], spineMat),
  spike('sp_br', 'body', [2.2, 13.6, 3.5], 4, 1, [-26, 0, 20], spineMat),
  spike('sp_rear', 'body', [0, 12.2, 6.2], 4, 1, [-38, 0, 0], spineMat),
  // --- Armored russet head with glossy 4-eye cluster
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 7.2, -6.2],
    cubes: [
      B([-3.5, 5.2, -9.2], [7, 4, 3], headMat, { detail: { north: eyeDetail } }),
      B([-4, 8.4, -8.5], [8, 2, 3], carapaceDark),                           // brow hood rim overhanging eyes
    ],
  },
  ...claws,
  ...legs,
];

module.exports = { myte: { render: 'cutout', bones } };
