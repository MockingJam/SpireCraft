// Bowlbug (Rock), Act 3 Hive rework (issue #64 / #63).
// STS2 design: a round coral-red shelled beetle with split domed elytra wing-cases, one large glossy cyan cyclops
// eye on a collared front stalk, curved golden-amber mandibles, four outward-splayed articulated beetle legs,
// and a craggy moss-flecked slate-olive boulder strapped to its back.
//
// Bone tree (SpireMobModel.bowlbug() hard-requires: body, head, load, leg_fl, leg_fr, leg_bl, leg_br, mandible_l, mandible_r):
//   body (0,6,0)       — shaded belly, core thorax, tilted split elytra wing-cases, sloped rear cap
//   ├─ head (0,6,-5)   — broad head shield, sloped brow, collared cyan cyclops eye-stalk
//   │   └─ mandible_l / mandible_r (±2.5,4.2,-8.5) — curved 2-part golden pincer mandibles
//   ├─ load (0,10.5,1.5) — craggy multi-faceted moss-speckled boulder (sways & tilts on headbutt!)
//   └─ leg_fl/fr/bl/br (±5.5,5,z) — outward-angled femur → downward-splayed tibia + clawed feet at y = 0
//
// Anti z-fighting: belly/thorax/elytra/head/boulder slabs use distinct widths, tilts, or clean flush seams.
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');

// --- Smooth coral-red beetle chassis materials (shared Bowlbug anatomy)
const shell = pat(
  S('#f8a290', '#e67568', '#cc5048', '#a83634', '#7e2426'),
  all(shine(0.85, 0.3), (f, x, y, w) => (f === 'up' && (x === 0 || x === w - 1) ? 0.55 : 0)),
);
const shellDark = pat(S('#cc5a50', '#aa3f3a', '#862c2c', '#621d20'), shine(0.45, 0.3));
const legMat = pat(S('#df6d60', '#bd4c44', '#963432', '#6e2224'), shine(0.5, 0.3));
const clawDark = S('#4a2022', '#321416', '#1e0b0d');
const mandibleGold = pat(S('#ffea8a', '#f2c64a', '#d69c2c', '#aa741c'), shine(1.1, 0.3));
const eyeCyan = pat(S('#e8fffc', '#9ef0ea', '#5cd2ce', '#34a8aa', '#207a84'), shine(1.2, 0.25));

// --- Craggy moss-flecked Hive boulder material
const rockMat = pat(
  S('#b8bca0', '#9a9e82', '#7e8268', '#626650', '#484c3c'),
  all(
    spots('#5e7c3e', { cell: 6, r: 2.0, seed: 7, amount: 0.72 }),
    (f, x, y) => (f !== 'down' && (x + y * 2) % 7 === 0 ? 0.55 : 0),
    shine(0.45, 0.28),
  ),
);
const rockDark = pat(
  S('#9ca086', '#80846c', '#666a54', '#4e5240', '#383c2e'),
  spots('#4e6b32', { cell: 5, r: 1.8, seed: 13, amount: 0.65 }),
);

// --- Expressive big glossy cyan cyclops eye (5 x 5 north face)
const eyeDetail = (x, y) => {
  // dark rim corners so the eye reads round inside its collared socket
  if ((x === 0 || x === 4) && (y === 0 || y === 4)) return '#7e2426';
  if (x === 2 && y === 2) return '#0a2028';                                  // deep pupil center
  if (x === 1 && y === 1) return '#ffffff';                                  // bright main specular glint
  if (x === 3 && y === 3) return '#d8fffc';                                  // secondary bottom-right shimmer
  if (Math.hypot(x - 2, y - 2) <= 1.5) return '#1a5a68';                     // rich teal iris ring
  return null;
};

// --- 4 outward-splayed articulated beetle legs (grounded cleanly at y = 0.00!)
const legs = [['leg_fl', -1, -2.5], ['leg_fr', 1, -2.5], ['leg_bl', -1, 3.5], ['leg_br', 1, 3.5]].flatMap(([n, s, z]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 5.2, 5, z],
    cubes: [
      B([s * 5.2 - 1, 4, z - 1], [2, 2, 2], shellDark, { inflate: 0.08 }),   // hip coxa socket
    ],
  },
  // femur angling outward & slightly up to knee at x = ±9, y = 6
  rotBox(n + '_fem', n, [s * 7.2, 5.5, z], [4, 2, 2], [0, 0, s * -16], legMat, { inflate: 0.04 }),
  // tibia angling cleanly outward & down to clawed foot at y = 0
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 8.8, 5.8, z],
    rot: [0, 0, s * -10],
    cubes: [
      B([s * 8.8 - 1, 1.1, z - 1], [2, 5, 2], legMat),
      B([s * 8.8 - 1, 0.1, z - 1.5], [2, 1, 3], clawDark),                     // grounded clawed tarsus foot
    ],
  },
]);

// --- Articulated curved golden mandibles (parented to head, animated on BITE!)
const mandibles = [['mandible_l', -1], ['mandible_r', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'head',
    pivot: [s * 2.6, 4.6, -8.6],
    rot: [6, s * -10, 0],
    cubes: [
      B([s * 2.6 - 1, 3.8, -12.2], [2, 2, 4], mandibleGold),                 // thick jaw base reaching forward
    ],
  },
  rotBox(n + '_tip', n, [s * 1.9, 3.7, -12.8], [2, 2, 3], [10, s * 28, 0], mandibleGold), // hooked inward pincer
]);

const bones = [
  {
    name: 'body',
    pivot: [0, 6, 0],
    cubes: [
      B([-4.5, 2.6, -4], [9, 2, 10], shellDark),                             // rounded shaded underbelly
      B([-5.5, 4.6, -4.8], [11, 5, 11], shell),                              // plump inner thorax/abdomen
    ],
  },
  // sculpted split domed wing-cases leaning gently outward over the thorax
  rotBox('case_l', 'body', [-3.4, 8.2, 0.8], [6, 5, 12], [0, 0, -10], shell, { inflate: 0.02 }),
  rotBox('case_r', 'body', [3.4, 8.2, 0.8], [6, 5, 12], [0, 0, 10], shell, { inflate: 0.04 }),
  rotBox('rump', 'body', [0, 6.8, 6.8], [9, 5, 3], [-18, 0, 0], shellDark),
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 6, -5],
    cubes: [
      B([-4.5, 4, -9], [9, 6, 4], shell),                                    // broad beetle head plate
      B([-3, 4.5, -10.6], [6, 6, 2], shellDark),                             // collared eye-stalk rim
      B([-2.5, 5, -12.6], [5, 5, 2], eyeCyan, { detail: { north: eyeDetail } }), // big glossy cyan cyclops eye
    ],
  },
  rotBox('brow', 'head', [0, 10.2, -7], [8, 2, 4], [18, 0, 0], shellDark),
  ...mandibles,
  // --- Iconic Load: craggy moss-speckled slate-olive boulder strapped cleanly atop the domed back
  {
    name: 'load',
    parent: 'body',
    pivot: [0, 10.5, 1.5],
    cubes: [],
  },
  rotBox('boulder_main', 'load', [0, 14.5, 1.8], [12, 8, 11], [6, 14, -5], rockMat),
  rotBox('boulder_peak', 'load', [-1.2, 18.8, 1.2], [8, 4, 8], [-10, 32, 8], rockMat),
  rotBox('boulder_flank_r', 'load', [4.2, 14.2, 3.6], [6, 6, 6], [16, -20, 14], rockDark),
  rotBox('boulder_flank_l', 'load', [-4.5, 13.8, -0.8], [5, 5, 6], [-12, 22, -16], rockDark),
  ...legs,
];

module.exports = { bowlbug_rock: { render: 'cutout', bones } };
