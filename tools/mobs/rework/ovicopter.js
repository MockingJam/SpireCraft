// Ovicopter, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a hovering nightmare brood-fly — a pale cream bone-skull head with deep hollow dark eye pits and
// curved orange mandibles, a fluffy white-ivory furred thorax, two pairs of long sweeping translucent amber veined
// wings held up and out, a swollen cluster of speckled teal eggs slung beneath and behind it, and six thin orange
// insect legs dangling underneath.
//
// Bone tree (ScriptedMobModel uses body, head, wing_l, wing_r, tent_0, tent_1, leg_l0..2, leg_r0..2; hover = true):
//   body (0,14,0)         — fluffy white fur thorax + collar ruff + bulbous multi-egg speckled teal brood-sac cluster
//   ├─ head (0,15,-5)     — sculpted cream bone-skull cranium, hollow dark eye sockets, curved orange mandibles
//   ├─ wing_l / wing_r    — long forewings (sweeping translucent amber veined blades)
//   ├─ tent_0 / tent_1    — trailing hindwings (translucent amber veined blades)
//   └─ leg_l0..2, leg_r0..2 — 6 bent dangling orange insect legs
const { S, pat, all, spots, folds, shine, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// --- Fluffy white fur, bone skull, speckled teal brood-eggs, translucent amber wings, orange limbs
const furWhite = pat(
  S('#ffffff', '#f5f2ea', '#e4dfd2', '#ccc5b6', '#aea696'),
  all(folds(4), shine(0.65, 0.32)),
);
const skullBone = pat(
  S('#fffdf4', '#f4ebd4', '#e0d2b2', '#c4b28e', '#a28e6c'),
  shine(0.85, 0.28),
);
const eggSac = pat(
  S('#cef8ea', '#9ce4d2', '#6cc8b4', '#48a694', '#2e8274'),
  all(
    spots('#1e645c', { cell: 5, r: 1.7, seed: 9, amount: 0.78 }),
    shine(1.15, 0.28),
  ),
);
const sacTissue = pat(
  jelly(225, '#8cd6c2', '#5cb29e', '#3c8c7c', '#26665c'),
  shine(0.7, 0.3),
);
const wingAmber = pat(
  jelly(100, '#ece8e0', '#d0cac0', '#aea89e', '#8c867e'),
  all(
    (f, x, y, w, h) => (y === 0 || x % 4 === 0 ? 0.9 : 0),                   // crisp insect wing venation
    shine(1.1, 0.25),
  ),
);
const wingSpar = pat(S('#a49c90', '#867e72', '#686258', '#4c4740'), shine(0.9, 0.28));
const orangeLimb = pat(S('#ffbe78', '#f29244', '#d26a26', '#a44816'), shine(0.85, 0.28));
const darkClaw = S('#5a2610', '#3a1608', '#220c04');

// 2026-12-22: STS2 eyes - two big round black eyes ringed teal with a small glint (8 x 8 face, eyes 4 x 4)
const roundEyes = (x, y) => {
  for (const ex of [0, 4]) {
    const lx = x - ex, ly = y - 2;
    if (lx < 0 || lx > 3 || ly < 0 || ly > 3) continue;
    if ((lx === 0 || lx === 3) && (ly === 0 || ly === 3)) return null;
    if (lx === 1 && ly === 1) return '#dff6f4';
    return (lx === 0 || lx === 3 || ly === 0 || ly === 3) ? '#4aa8a8' : '#101416';
  }
  return null;
};
// (old) hollow skull face
const skullDetail = (x, y) => {
  // large sunken oval eye pits at x=1..2, y=1..3 and x=5..6, y=1..3
  const inLeft = x >= 1 && x <= 2 && y >= 1 && y <= 3;
  const inRight = x >= 5 && x <= 6 && y >= 1 && y <= 3;
  if (inLeft || inRight) {
    if ((x === 1 || x === 5) && y === 2) return '#8e2420';                   // eerie dull crimson glint deep inside socket
    return '#140c0a';
  }
  // inverted-V skull nasal cavity
  if ((x === 3 || x === 4) && y === 4) return '#261a16';
  // skeletal teeth notches along lower jaw rim
  if (y === 6 && (x === 2 || x === 4 || x === 5)) return '#34261e';
  return null;
};

// --- 6 dangling bent orange fly legs (hovering posture, stepped inflate -> 0 coplanar!)
const legs = [
  ['leg_l0', -1, -3.2, 22], ['leg_r0', 1, -3.2, -22],
  ['leg_l1', -1, -0.4, 2],  ['leg_r1', 1, -0.4, -2],
  ['leg_l2', -1, 2.4, -20], ['leg_r2', 1, 2.4, 20],
].flatMap(([n, s, z, ry]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 3.8, 11.2, z],
    rot: [10, ry, 0],
    cubes: [
      B([s * 3.8 - 1, 10.2, z - 1], [2, 2, 2], orangeLimb, { inflate: 0.08 }),
    ],
  },
  rotBox(n + '_fem', n, [s * 5.8, 9.6, z], [4, 2, 2], [0, 0, s * 22], orangeLimb, { inflate: 0.04 }),
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 7.2, 8.8, z],
    rot: [14, 0, s * 10],
    cubes: [
      B([s * 7.2 - 0.5, 4.2, z - 0.5], [1, 5, 1], orangeLimb),
      B([s * 7.2 - 0.5, 3.2, z - 1], [1, 1, 2], darkClaw),
    ],
  },
]);

// --- 2 pairs of sweeping translucent amber veined wings (fore: wing_l/r, hind: tent_0/1)
// Note Y-down sign: for -X wing, rz > 0 lifts outer tip UP; for +X wing, rz < 0 lifts outer tip UP!
const wings = [
  ['wing_l', -1, -1.6, 17.5, 16, 6, -12,  14,  30],
  ['wing_r',  1, -1.6, 17.5, 16, 6, -12, -14, -30],
  ['tent_0', -1,  2.0, 16.8, 13, 5,  10,  26,  14],
  ['tent_1',  1,  2.0, 16.8, 13, 5,  10, -26, -14],
].flatMap(([n, s, z, y, len, d, rx, ry, rz]) => {
  const half = Math.ceil(len * 0.55);
  const tip = len - half;
  const x0 = s < 0 ? -3.4 - half : 3.4;
  const x1 = s < 0 ? -3.4 - len : 3.4 + half;
  return [{
    name: n,
    parent: 'body',
    pivot: [s * 3.4, y, z],
    rot: [rx, ry, rz],
    cubes: [
      B([x0, y - 0.5, z - d / 2], [half, 1, d], wingAmber),                  // broad inner translucent blade
      B([x1, y - 0.5, z - (d - 1) / 2], [tip, 1, d - 1], wingAmber),         // tapered outer wing tip
      B([s < 0 ? -3.4 - len + 1 : 3.4, y - 0.5, z - d / 2 - 0.8], [len - 1, 1, 1], wingSpar, { inflate: 0.04 }), // leading wing spar
    ],
  }];
});

// --- Sculpted swollen cluster of speckled teal Hive eggs slung beneath & behind thorax
const eggCluster = [
  // main swollen brood-sac core
  rotBox('sac_core', 'body', [0, 10.6, 7.2], [9, 9, 9], [-10, 0, 0], sacTissue, { inflate: 0.04 }),
  // 6 plump bulging individual eggs clustered cleanly around the sac
  rotBox('egg_tl', 'body', [-4.0, 12.2, 6.4], [6, 6, 6], [10, -12, -12], eggSac),
  rotBox('egg_tr', 'body', [4.0, 12.2, 6.6], [6, 6, 6], [-10, 12, 12], eggSac),
  rotBox('egg_bl', 'body', [-3.6, 7.4, 8.4], [6, 6, 6], [14, 10, -10], eggSac),
  rotBox('egg_br', 'body', [3.6, 7.4, 8.6], [6, 6, 6], [-14, -10, 10], eggSac),
  rotBox('egg_rear', 'body', [0, 8.8, 11.4], [7, 7, 6], [-16, 0, 0], eggSac),
  rotBox('egg_low', 'body', [0, 6.0, 6.2], [7, 5, 6], [12, 0, 0], eggSac, { inflate: 0.02 }),
];

const bones = [
  // --- Fluffy white furred thorax + shaggy fur ruff
  {
    name: 'body',
    pivot: [0, 14, 0],
    cubes: [
      B([-4.5, 11, -4.5], [9, 7, 8], furWhite),                              // plump white furry thorax
      B([-5, 12, -3.5], [10, 5, 6], furWhite, { inflate: 0.02 }),            // plush lateral fur swell
      B([-3.5, 18, -3.5], [7, 1, 6], furWhite),                              // domed furry crown
    ],
  },
  rotBox('fur_ruff', 'body', [0, 15.2, -4.2], [10, 6, 3], [16, 0, 0], furWhite, { inflate: 0.04 }),
  ...eggCluster,
  // --- Cream bone-skull head with hollow dark eye sockets & curved orange mandibles
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 14.5, -5],
    cubes: [
      // 2026-12-22 round 3 (STS2): a big ROUND bone-white head, its face two large round black eyes ringed teal
      B([-5, 11, -11], [10, 8, 7], skullBone),
      B([-4, 10, -11], [8, 10, 7], skullBone),
      B([-4, 11, -12], [8, 8, 1], skullBone, { detail: { north: roundEyes } }),
    ],
  },
  // curved orange mandibles hanging down beneath the skull jaw
  ...[['mand_l', -1], ['mand_r', 1]].flatMap(([n, s]) => [
    rotBox(n, 'head', [s * 2.4, 9.6, -11.4], [2, 4, 2], [-14, 0, s * -16], orangeLimb, { inflate: 0.04 }),
    rotBox(n + '_tip', n, [s * 1.6, 6.8, -12.1], [1, 3, 2], [22, s * 18, s * 18], darkClaw),
  ]),
  ...wings,
  ...legs,
];

module.exports = { ovicopter: { render: 'translucent', bones } };
