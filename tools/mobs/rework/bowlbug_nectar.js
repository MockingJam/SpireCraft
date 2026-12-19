// Bowlbug (Nectar), Act 3 Hive rework (issue #64 / #63).
// STS2 design: a vibrant orchid-magenta shelled beetle sharing the Bowlbug chassis (domed split elytra, big cyan
// cyclops eye-stalk, curved golden mandibles, four outward-splayed articulated beetle legs) carrying a bulbous
// translucent amber-orange nectar bowl sac brimming with golden honey and crowned with a scalloped yellow petal rim.
//
// Bone tree (SpireMobModel.bowlbug() hard-requires: body, head, load, leg_fl, leg_fr, leg_bl, leg_br, mandible_l, mandible_r):
//   body (0,6,0)         — shaded belly, core thorax, tilted split elytra wing-cases, sloped rear cap
//   ├─ head (0,6,-5)     — broad head shield, sloped brow, collared cyan cyclops eye-stalk
//   │   └─ mandible_l / mandible_r (±2.5,4.2,-8.5) — curved 2-part golden pincer mandibles
//   ├─ load (0,10.5,1.5) — translucent amber nectar bladder + glowing golden inner honey core + 8 angled ruffled rim petals
//   └─ leg_fl/fr/bl/br (±5.2,5,z) — outward-angled femur → downward-splayed tibia + clawed feet at y = 0
//
// Note: render: 'translucent' matches SpireMobRenderer.BOWLBUG_NECTAR (translucent=true, glow=false).
const { S, pat, all, shine, folds, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// --- Smooth orchid-magenta beetle chassis materials
const shell = pat(
  S('#faaef0', '#e680d8', '#c858bc', '#a2389c', '#762274'),
  all(shine(0.85, 0.3), (f, x, y, w) => (f === 'up' && (x === 0 || x === w - 1) ? 0.55 : 0)),
);
const shellDark = pat(S('#c458b8', '#9e3a96', '#782474', '#541654'), shine(0.45, 0.3));
const legMat = pat(S('#dc74ce', '#b84eac', '#90328a', '#681e66'), shine(0.5, 0.3));
const clawDark = S('#4a164a', '#300d32', '#1c061e');
const mandibleGold = pat(S('#ffea8a', '#f2c64a', '#d69c2c', '#aa741c'), shine(1.1, 0.3));
const eyeCyan = pat(S('#e8fffc', '#9ef0ea', '#5cd2ce', '#34a8aa', '#207a84'), shine(1.2, 0.25));

// --- Translucent amber nectar bladder + rich golden inner honey core + ruffled yellow rim petals
const nectarGlass = pat(
  jelly(195, '#fff0a8', '#ffd262', '#f4a830', '#dc7e18', '#b05a0e'),
  shine(1.0, 0.28),
);
const honeyCore = pat(S('#fff6b8', '#ffdc64', '#f8b228', '#df8814'), shine(1.2, 0.35));
const petalRim = pat(S('#fff6ae', '#ffe26e', '#f2c240', '#d49a24'), all(folds(3), shine(0.8, 0.3)));

const eyeDetail = (x, y) => {
  if ((x === 0 || x === 4) && (y === 0 || y === 4)) return '#762274';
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

// --- 4 angled ruffled nectar-bowl petal lip plates flaring smoothly outward around the rim
const rimPetals = [
  rotBox('rim_n', 'load', [0, 18.4, -4.4], [11, 3, 2], [24, 0, 0], petalRim),
  rotBox('rim_s', 'load', [0, 18.4, 7.4], [11, 3, 2], [-24, 0, 0], petalRim),
  rotBox('rim_w', 'load', [-5.9, 18.4, 1.5], [2, 3, 11], [0, 0, -24], petalRim),
  rotBox('rim_e', 'load', [5.9, 18.4, 1.5], [2, 3, 11], [0, 0, 24], petalRim),
];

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
  // --- Iconic Load: bulbous translucent amber nectar bowl sac + rich inner honey core + scalloped yellow lip
  {
    name: 'load',
    parent: 'body',
    pivot: [0, 10.5, 1.5],
    cubes: [
      // translucent bulbous amber bladder
      B([-6, 10.8, -4.5], [12, 7, 12], nectarGlass),
      B([-5, 17.8, -3.5], [10, 1, 10], honeyCore),                           // brimming golden honey surface
      // rich opaque golden honey pool visible inside the translucent bladder
      B([-4.5, 11.8, -3], [9, 5, 9], honeyCore),
    ],
  },
  ...rimPetals,
  ...legs,
];

module.exports = { bowlbug_nectar: { render: 'translucent', bones } };
