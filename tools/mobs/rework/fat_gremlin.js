// Fat Gremlin — Act 2 Underdocks rework (Issue #64)
// STS2 art: squat, plump, pot-bellied terracotta-red gremlin waddling happily beneath a huge slumped beige burlap
// loot-sack balanced on its head (`head`, marked with a bold crimson stitched rune and tied with a knotted top),
// smooth warm brick-red skin (NO horizontal pancake stripes!), wide leather belt with brass buckle cinched round
// the belly, expressive turquoise eyes & wide crooked-fang grin, pointed gremlin ears, stubby legs grounded at
// y = 0, and raised chubby arms (`arm_l`, `arm_r`) steadying the heavy loot-sack overhead!
//
// Scripted animated bones (SpireMobModel.scripted): body, head, arm_l, arm_r, leg_l, leg_r.
// Render: cutout, glow=false.
// Size target: STS2 [195, 101] -> ~0.98 tall x 0.51 wide blocks (~20 px tall including loot sack).
const { S, pat, all, shine, spots, folds, eyes, mouth, face, B, rotBox } = require('../kit2');

// Smooth plump coral-terracotta gremlin skin (zero horizontal bands!)
const redSkin = pat(
  S('#ffa890', '#ee7c62', '#d25a44', '#ae4030', '#862c22'),
  all(shine(0.65, 0.32), spots('#c04a38', { cell: 5, r: 1.5, seed: 11, amount: 0.22 }))
);
const bellySkin = pat(S('#ffb8a0', '#f48c72', '#dc6a52', '#ba4e3c'), shine(0.75, 0.36));

// Wide dark leather waist belt & brass buckle
const beltMat = pat(S('#5c402c', '#422c1e', '#2c1c12'), shine(0.5, 0.35));
const buckleMat = pat(S('#fae088', '#dcb44a', '#b08628'), shine(1.1, 0.3));

// Coarse woven beige burlap loot-sack with soft fabric folds & bold crimson rune on north face
const burlapMat = pat(
  S('#f6e4ba', '#e0ca96', '#c4aa74', '#a28856', '#80683e'),
  all(
    folds(3),
    (f, x, y) => ((x + y) % 2 === 0 ? -0.22 : 0.22), // subtle burlap canvas weave
    spots('#9a8050', { cell: 5, r: 1.4, seed: 29, amount: 0.22 })
  )
);
const ropeMat = pat(S('#b88e56', '#926c3c', '#6e4e28'), shine(0.45, 0.35));

// Iconic crimson stitched rune painted boldly on the 9x7 front of the burlap loot-sack
const sackRune = (x, y, w, h) => {
  // Bold crimson cross-rune with tilted crossbar
  if (x === 4 && y >= 1 && y <= 5) return '#b8241c';
  if (y === 3 && x >= 2 && x <= 6) return '#b8241c';
  if ((x === 3 && y === 2) || (x === 5 && y === 2)) return '#d6362a';
  return null;
};

// Expressive mischievous gremlin face on 7x6 head: bright cyan eyes + clean cheek gap + wide crooked-fang toothy grin
const gremFace = face(
  eyes({ y: 1, gap: 1, size: 2, white: '#b8fff6', iris: '#38d8c8', pupil: '#102424', glint: '#ffffff', brow: '#943428' }),
  mouth(5, 5, { color: '#4c1410', teeth: [0, 2, 4], tooth: '#fffaf0' })
);

const bones = [
  // Plump round pot-bellied terracotta gremlin body
  {
    name: 'body',
    pivot: [0, 6.5, 0],
    cubes: [
      // Chubby lower hips
      B([-4, 3.0, -3.5], [8, 2, 7], redSkin),
      // Big bulging round pot-belly torso
      B([-4.5, 5.0, -4.0], [9, 5, 8], redSkin, { faceMat: { north: bellySkin } }),
      // Wide dark leather belt + gleaming brass buckle cinched around the pot-belly
      B([-4.6, 5.4, -4.1], [9, 2, 8], beltMat, { inflate: 0.15 }),
      B([-1.5, 5.2, -4.5], [3, 2, 1], buckleMat),
      // Softly tapered upper chest shoulders
      B([-3.5, 10.0, -3.0], [7, 2, 6], redSkin),
    ],
  },

  // Expressive wide gremlin head balancing the enormous slumped burlap loot-sack overhead!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 12.0, 0],
    cubes: [
      // Plump gremlin head with bright cyan eyes & crooked toothy grin (stacked cleanly flush at y = 12.0!)
      B([-3.5, 12.0, -3.2], [7, 6, 6], redSkin, { detail: { north: gremFace } }),
    ],
  },
  // Cute pointed terracotta gremlin ears poking out from the sides of the head
  rotBox('ear_l', 'head', [-4.3, 15.0, -0.5], [2, 2, 1], [0, 14, -22], redSkin),
  rotBox('ear_r', 'head', [4.3, 15.0, -0.5], [2, 2, 1], [0, -14, 22], redSkin),
  // Huge slumped, slightly cocked beige burlap loot-sack balanced proudly on the gremlin's head!
  {
    name: 'sack',
    parent: 'head',
    pivot: [0, 17.8, 0],
    rot: [-4, 0, 6],
    cubes: [
      B([-4.5, 17.6, -4.0], [9, 6, 8], burlapMat, { detail: { north: sackRune } }),
      B([-3.5, 23.6, -3.0], [7, 1, 6], burlapMat),
      // Rope-cinched neck & gathered top knot of the burlap sack
      B([-2.0, 24.4, -2.0], [4, 1, 4], ropeMat),
      B([-2.5, 25.4, -2.0], [5, 2, 4], burlapMat),
    ],
  },

  // Chubby terracotta arms sweeping OUT and UP beside the head to steady the heavy burlap sack (-s*148 swings outward & up!)
  ...[['arm_l', -1], ['arm_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 4.2, 11.4, 0],
    rot: [-12, 0, -s * 148],
    cubes: [
      B([s * 4.2 - 1.0, 6.4, -1.0], [2, 5, 2], redSkin),
      B([s * 4.2 - 1.0, 4.4, -1.0], [2, 2, 2], redSkin, { inflate: 0.12 }),
    ],
  })),

  // Short stubby terracotta legs & broad feet grounded solidly at y = 0 (`leg_l`, `leg_r`)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 2.2, 3.2, 0],
    cubes: [
      B([s * 2.2 - 1.2, 1.0, -1.2], [2, 3, 2], redSkin),
      B([s * 2.2 - 1.5, 0.0, -2.5], [3, 1, 4], redSkin),
    ],
  })),
];

module.exports = { fat_gremlin: { render: 'cutout', bones } };
