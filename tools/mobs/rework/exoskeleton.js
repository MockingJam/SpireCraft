// Exoskeleton, Act 3 Hive rework (issue #64 / #63).
// STS2 design: an animated cast cicada-nymph exuvia — translucent warm amber-tan chitin, a curved ringed tapering
// abdomen, a humped split-back dark-brown thorax with the dorsal molt cleft, a broad cicada head with bulging
// glossy amber compound eyes and folded beak, delicate translucent veined wing-pads, thick hooked digging forelegs
// angled cleanly outward in front, and four splayed mid/hind legs planted at y = 0.
//
// Bone tree (SpireMobModel.exoskeleton() hard-requires:
//   body, thorax, head, wing_l, wing_r, leg_fore_l, leg_fore_r, leg_mid_l, leg_mid_r, leg_hind_l, leg_hind_r):
//   body (0,5,1)          — 4 curving tapering ringed chitin abdomen segments (rear-down arch)
//   ├─ thorax (0,6,1)     — hunched domed dark-amber thorax with dark dorsal molt split & pale shell rim
//   │   ├─ head (0,9,-4.5)— broad cicada head, protruding glossy amber compound eyes, ventral rostrum beak
//   │   ├─ wing_l / wing_r (±3.2,11.2,-0.5) — translucent veined parchment wing-buds
//   │   └─ leg_fore_l / leg_fore_r (±3.6,7.5,-3.6) — thick hooked cicada digging forelegs splaying OUTWARD
//   └─ leg_mid_l/r, leg_hind_l/r — slender outward-arching chitin legs grounded at y = 0
//
// Note: render: 'translucent' matches SpireMobRenderer.EXOSKELETON (translucent=true, glow=false).
const { S, pat, all, stripes, shine, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// --- Translucent amber-tan cast-chitin exuvia materials
const husk = pat(
  jelly(228, '#f0d8b0', '#dbb88c', '#c2986a', '#a2784e', '#7e5a38'),
  all(
    stripes('#7a5430', { period: 3, width: 1, axis: 'y', amount: 0.72 }),
    shine(0.95, 0.3),
  ),
);
const huskDark = pat(
  jelly(238, '#c69e72', '#a87e54', '#88603c', '#68462a', '#4c321c'),
  all(
    shine(0.85, 0.28),
    (f, x, y, w) => (f === 'up' && Math.abs(x - (w - 1) / 2) <= 0.6 ? '#26160a' : 0), // dorsal molt cleft
  ),
);
const huskSolid = pat(
  S('#c69e72', '#a67e54', '#845e3a', '#644428', '#482e1a'),
  shine(0.75, 0.3),
);
const legLight = pat(
  S('#e6c89c', '#cca87a', '#ae865a', '#8c6640'),
  all(stripes('#6c4a2a', { period: 3, width: 1, axis: 'y', amount: 0.5 }), shine(0.7, 0.3)),
);
const clawDark = S('#583a20', '#3e2614', '#28180c');
const wingFilm = pat(
  jelly(165, '#fff8e8', '#f2e4c8', '#dcc8a4', '#bfa882'),
  all(
    (f, x, y, w, h) => (x === 0 || x === w - 1 || y % 3 === 0 ? 0.8 : 0),     // delicate parchment wing veins
    shine(1.1, 0.25),
  ),
);
const eyeAmber = pat(
  jelly(235, '#fff4b8', '#f2d478', '#d4a848', '#a87a2c', '#7a521a'),
  shine(1.3, 0.22),
);

const eyeDetail = (x, y) => {
  if (x === 0 && y === 0) return '#ffffff';                                  // glassy compound-eye glint
  if (x === 1 && y === 1) return '#5c3410';                                  // deep inner hollow shadow
  return null;
};

// --- Thick hooked cicada digging forelegs (parented to thorax, splaying cleanly OUTWARD!)
const foreLegs = [['leg_fore_l', -1], ['leg_fore_r', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'thorax',
    pivot: [s * 3.6, 7.6, -3.5],
    rot: [0, s * -16, 0],
    cubes: [
      B([s * 3.6 - 1, 6.6, -4.5], [2, 2, 2], huskSolid, { inflate: 0.08 }),  // sturdy shoulder coxa
    ],
  },
  // thick swollen digging femur reaching outward & forward
  rotBox(n + '_fem', n, [s * 5.6, 6.6, -5.2], [3, 3, 4], [18, s * -14, s * -18], huskSolid, { inflate: 0.04 }),
  // hooked forearm dropping outward & down with serrated digging claw resting near ground
  {
    name: n + '_arm',
    parent: n,
    pivot: [s * 6.6, 5.6, -6.5],
    rot: [-18, s * 10, s * -10],
    cubes: [
      B([s * 6.6 - 1, 1.3, -7.5], [2, 4, 2], legLight),
      B([s * 6.6 - 1, 0.2, -9.2], [2, 2, 3], clawDark, { inflate: 0.06 }),    // curved spade claw
    ],
  },
]);

// --- 4 slender splayed mid & hind legs (parented to body, grounded cleanly at y ≈ 0.0)
const rearLegs = [
  ['leg_mid_l', -1, 0.6, 10], ['leg_mid_r', 1, 0.6, -10],
  ['leg_hind_l', -1, 4.4, -22], ['leg_hind_r', 1, 4.4, 22],
].flatMap(([n, s, z, ry]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 3.2, 5.2, z],
    rot: [0, ry, 0],
    cubes: [
      B([s * 3.2 - 1, 4.2, z - 1], [2, 2, 2], huskSolid, { inflate: 0.08 }),
    ],
  },
  // upward-outward femur
  rotBox(n + '_fem', n, [s * 5.8, 6.2, z], [5, 2, 2], [0, 0, s * -22], huskSolid, { inflate: 0.04 }),
  // long slender downward-splayed tibia + tarsus tip at y ≈ 0.05
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 7.8, 6.8, z],
    rot: [0, 0, s * -12],
    cubes: [
      B([s * 7.8 - 1, 1.05, z - 1], [2, 6, 2], legLight),
      B([s * 7.8 - 1, 0.05, z - 1.5], [2, 1, 3], clawDark),
    ],
  },
]);

const bones = [
  // --- Curved ringed tapering abdomen (root = body)
  {
    name: 'body',
    pivot: [0, 5.5, 1],
    cubes: [
      B([-3.5, 3.6, 0], [7, 5, 4], husk),                                    // broad front abdomen ring
    ],
  },
  rotBox('abd_mid', 'body', [0, 5.4, 5.4], [6, 5, 4], [-14, 0, 0], husk, { inflate: 0.02 }),
  rotBox('abd_back', 'body', [0, 4.3, 8.6], [5, 4, 3], [-24, 0, 0], husk),
  rotBox('abd_tip', 'body', [0, 3.2, 11], [3, 3, 3], [-32, 0, 0], huskDark),
  // --- Hunched domed split-back thorax (rears upward in front)
  {
    name: 'thorax',
    parent: 'body',
    pivot: [0, 6.5, 0.5],
    rot: [-10, 0, 0],
    cubes: [
      B([-4, 4.8, -5.2], [8, 6, 6], huskDark),                               // broad hunched thorax shell
      B([-3, 10.8, -4.4], [6, 2, 5], huskDark),                              // domed split upper carapace
    ],
  },
  // flared shell lip framing the dorsal molt cleft
  rotBox('split_l', 'thorax', [-2.2, 11.4, -2], [2, 2, 6], [0, 0, -20], husk, { inflate: 0.02 }),
  rotBox('split_r', 'thorax', [2.2, 11.4, -2], [2, 2, 6], [0, 0, 20], husk, { inflate: 0.04 }),
  // --- Broad cicada head with bulging glassy amber compound eyes & rostrum beak
  {
    name: 'head',
    parent: 'thorax',
    pivot: [0, 8.2, -5.2],
    rot: [16, 0, 0],
    cubes: [
      B([-3.5, 6.2, -8.5], [7, 5, 4], huskSolid),                            // broad triangular cicada head
      B([-4.8, 8.5, -8.2], [2, 3, 3], eyeAmber, { detail: { north: eyeDetail, west: eyeDetail } }), // bulging left eye
      B([2.8, 8.5, -8.2], [2, 3, 3], eyeAmber, { detail: { north: eyeDetail, east: eyeDetail } }),  // bulging right eye
      B([-1.5, 4.2, -9.2], [3, 3, 2], huskDark),                             // folded ventral beak mouthparts
    ],
  },
  rotBox('brow_ridge', 'head', [0, 11, -7.2], [6, 2, 3], [22, 0, 0], huskDark),
  // --- Translucent veined cicada-nymph wing-pads swept back along the flanks
  ...[['wing_l', -1], ['wing_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'thorax',
    pivot: [s * 3.4, 10.4, -1],
    rot: [-18, s * 16, s * 22],
    cubes: [
      B([s < 0 ? -7.4 : 3.4, 9.7, -1], [4, 1, 8], wingFilm),
    ],
  })),
  ...foreLegs,
  ...rearLegs,
];

module.exports = { exoskeleton: { render: 'translucent', bones } };
