// Bowlbug (Silk), Act 3 Hive rework (issue #64 / #63).
// STS2 design: a dusty rose-cream shelled beetle sharing the Bowlbug chassis (domed split elytra, big cyan
// cyclops eye-stalk, curved golden mandibles, four outward-splayed articulated beetle legs) carrying a huge
// plump wound ivory-pearl ball of spun Hive silk threads on its back.
//
// Bone tree (SpireMobModel.bowlbug() hard-requires: body, head, load, leg_fl, leg_fr, leg_bl, leg_br, mandible_l, mandible_r):
//   body (0,6,0)         — shaded belly, core thorax, tilted split elytra wing-cases, sloped rear cap
//   ├─ head (0,6,-5)     — broad head shield, sloped brow, collared cyan cyclops eye-stalk
//   │   └─ mandible_l / mandible_r (±2.5,4.2,-8.5) — curved 2-part golden pincer mandibles
//   ├─ load (0,10.5,1.5) — plump luminous wound silk cocoon ball wrapped in crisscrossing tilted silk bands
//   └─ leg_fl/fr/bl/br (±5.2,5,z) — outward-angled femur → downward-splayed tibia + clawed feet at y = 0
const { S, pat, all, stripes, shine, folds, B, rotBox } = require('../kit2');

// --- Smooth dusty rose-cream beetle chassis materials
const shell = pat(
  S('#f6deda', '#e2bdb8', '#c69a96', '#a47876', '#7c5658'),
  all(shine(0.85, 0.3), (f, x, y, w) => (f === 'up' && (x === 0 || x === w - 1) ? 0.55 : 0)),
);
const shellDark = pat(S('#c49894', '#a27674', '#7e5858', '#5c3e40'), shine(0.45, 0.3));
const legMat = pat(S('#d6aca8', '#b48886', '#906868', '#6c4c4e'), shine(0.5, 0.3));
const clawDark = S('#4e3638', '#342224', '#201416');
const mandibleGold = pat(S('#ffea8a', '#f2c64a', '#d69c2c', '#aa741c'), shine(1.1, 0.3));
const eyeCyan = pat(S('#e8fffc', '#9ef0ea', '#5cd2ce', '#34a8aa', '#207a84'), shine(1.2, 0.25));

// --- Luminous spun ivory-pearl silk material (smooth wound threads, NO noisy pixel static!)
const silkBall = pat(
  S('#ffffff', '#f2f1f6', '#dedee8', '#c4c4d4', '#a4a4b8'),
  all(
    stripes('#c8c8dc', { period: 4, width: 1, axis: 'y', amount: 0.65 }),
    folds(5),
    shine(0.9, 0.32),
  ),
);
const silkWrap = pat(
  S('#ffffff', '#ececf4', '#d4d4e2', '#b6b6ca'),
  all(
    stripes('#b2b2c8', { period: 3, width: 1, axis: 'x', amount: 0.6 }),
    shine(1.0, 0.3),
  ),
);

const eyeDetail = (x, y) => {
  if ((x === 0 || x === 4) && (y === 0 || y === 4)) return '#7c5658';
  if (x === 2 && y === 2) return '#0a2028';
  if (x === 1 && y === 1) return '#ffffff';
  if (x === 3 && y === 3) return '#d8fffc';
  if (Math.hypot(x - 2, y - 2) <= 1.5) return '#1a5a68';
  return null;
};

const legs = [['leg_fl', -1, -2.5], ['leg_fr', 1, -2.5], ['leg_bl', -1, 3.5], ['leg_br', 1, 3.5]].flatMap(([n, s, z]) => [
  { name: n, parent: 'body', pivot: [s * 5.2, 5, z], cubes: [B([s * 5.2 - 1, 4, z - 1], [2, 2, 2], shellDark, { inflate: 0.08 })] },
  rotBox(n + '_fem', n, [s * 7.2, 5.5, z], [4, 2, 2], [0, 0, s * -16], legMat, { inflate: 0.04 }),
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 8.8, 5.8, z],
    rot: [0, 0, s * -10],
    cubes: [
      B([s * 8.8 - 1, 1.1, z - 1], [2, 5, 2], legMat),
      B([s * 8.8 - 1, 0.1, z - 1.5], [2, 1, 3], clawDark),
    ],
  },
]);

const mandibles = [['mandible_l', -1], ['mandible_r', 1]].flatMap(([n, s]) => [
  { name: n, parent: 'head', pivot: [s * 2.6, 4.6, -8.6], rot: [6, s * -10, 0], cubes: [B([s * 2.6 - 1, 3.8, -12.2], [2, 2, 4], mandibleGold)] },
  rotBox(n + '_tip', n, [s * 1.9, 3.7, -12.8], [2, 2, 3], [10, s * 28, 0], mandibleGold),
]);

const bones = [
  {
    name: 'body',
    pivot: [0, 6, 0],
    cubes: [
      B([-4.5, 2.6, -4], [9, 2, 10], shellDark),
      B([-5.5, 4.6, -4.8], [11, 5, 11], shell),
    ],
  },
  rotBox('case_l', 'body', [-3.4, 8.2, 0.8], [6, 5, 12], [0, 0, -10], shell, { inflate: 0.02 }),
  rotBox('case_r', 'body', [3.4, 8.2, 0.8], [6, 5, 12], [0, 0, 10], shell, { inflate: 0.04 }),
  rotBox('rump', 'body', [0, 6.8, 6.8], [9, 5, 3], [-18, 0, 0], shellDark),
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 6, -5],
    cubes: [
      B([-4.5, 4, -9], [9, 6, 4], shell),
      B([-3, 4.5, -10.6], [6, 6, 2], shellDark),
      B([-2.5, 5, -12.6], [5, 5, 2], eyeCyan, { detail: { north: eyeDetail } }),
    ],
  },
  rotBox('brow', 'head', [0, 10.2, -7], [8, 2, 4], [18, 0, 0], shellDark),
  ...mandibles,
  // --- Iconic Load: plump wound spool of spun luminous ivory silk threads (rounded organic cocoon!)
  {
    name: 'load',
    parent: 'body',
    pivot: [0, 10.5, 1.5],
    cubes: [
      B([-5.5, 11, -4], [11, 9, 11], silkBall),                              // plump round cocoon core
      B([-6.5, 12.5, -3.5], [13, 6, 10], silkBall, { inflate: 0.02 }),       // smooth side swell
      B([-5, 12.5, -4.5], [10, 6, 12], silkBall, { inflate: 0.04 }),         // smooth front-back swell
      B([-4.5, 20, -3], [9, 2, 9], silkBall),                                // softly domed crown
    ],
  },
  // smooth crisscrossing wound silk thread wraps hugging the cocoon without protruding square corners
  rotBox('silk_wrap_a', 'load', [0, 15.8, 1.5], [13, 3, 11], [12, 0, -10], silkWrap, { inflate: 0.06 }),
  rotBox('silk_wrap_b', 'load', [0, 16.2, 1.5], [11, 3, 12], [-14, 0, 12], silkWrap, { inflate: 0.08 }),
  rotBox('silk_strand', 'load', [5.6, 12, 3.5], [2, 5, 2], [18, 0, -24], silkWrap), // loose trailing silk strand
  ...legs,
];

module.exports = { bowlbug_silk: { render: 'cutout', bones } };
