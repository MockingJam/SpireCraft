// Frog Trainer — Glory Normal rework (issue #64 / #63).
// STS2 + Glory v2 design: an unmounted Frog Knight on foot — a stout, pot-bellied mottled blue-grey warty toad
// warrior with wide flat head, HUGE bulging golden-amber frog eyes, puffing pale-cream throat & belly, riveted
// steel breastplate & brass buckle belt, stitched leather saddle-cap, muscular frog thighs & wide webbed feet
// grounded at y = 0, and wielding the forged steel-and-brass Royal Trident.
//
// CRITICAL RIDING BONES (SpireMobModel.scripted, mountsBeetle=true):
//   When riding a Rhino Beetle, scripted() sets leg_l/r.xRot = -1.35 and leg_l_low/r_low.xRot = +1.2!
//   So leg_l -> leg_l_low and leg_r -> leg_r_low MUST have authentic hip & knee pivots!
// Size note (issue #55): model height ~39 px (including trident) matches frog_knight so sizes.js draws both at ~0.61x!
const { S, pat, all, spots, shine, plate, stitched, B } = require('../kit2');

// Shared Frog Knight palette (100% cohesive with frog_knight.js)
const toadSkin = pat(
  S('#c6dfe8', '#a0bcc8', '#809eae', '#648292', '#4a6676'),
  all(spots('#46626e', { cell: 5, r: 1.8, seed: 7, amount: 0.6 }), shine(0.45, 0.3)),
);
const toadBelly = S('#f2f6e6', '#dbe6ce', '#becda8', '#9eb08c');
const steelPlate = pat(
  S('#f6f8fc', '#d4dce6', '#aab4c2', '#7e8898', '#566070'),
  plate({ rows: 3, rivet: true, rim: true, shineAt: 0.28 }),
);
const steelSmooth = pat(S('#f4f7fc', '#cfd7e2', '#a4aebc', '#788292'), plate({ rows: 0, rivet: true, rim: true }));
const brass = pat(S('#fff2b0', '#ecc85e', '#c69a34', '#946c1e'), shine(1.15, 0.3));
const leather = pat(S('#9c6a42', '#7c5030', '#5e3a22', '#422816'), stitched);
const goldEye = S('#fff8c0', '#ffda48', '#e6a818', '#b87a08');

const frogEyeFace = (x, y) => {
  if (x === 0 && y === 0) return '#ffffff';
  if (y === 1 && (x === 1 || x === 2)) return '#181006';
  if (y === 0) return '#fff29c';
  return null;
};

const toadMouth = (x, y, w) => {
  if (y === 4 && x >= 1 && x <= w - 2) return '#2a3c44';
  if (y === 3 && (x === 0 || x === w - 1)) return '#364c56';
  if (y === 1 && (x === 3 || x === w - 4)) return '#445c68';
  return null;
};

// Webbed amphibian toes painted on 7x2x9 flat foot front/top
const webbedFoot = (x, y, w) => (y === 1 && (x === 2 || x === 4) ? '#38525c' : null);

// Articulated amphibian legs: hip pivot at y=11 (leg_l/r) -> knee pivot at y=6 (leg_l_low/r_low) -> webbed feet at y=0!
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 4.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 11, 0],
      rot: [0, s * -8, s * -6],
      cubes: [
        // Muscular thick splayed frog thigh
        B([lx - 2.5, 5.5, -3], [5, 6, 6], toadSkin),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 6, 0],
      rot: [0, 0, s * 6],
      cubes: [
        // Tapered shin + steel knee guard (clear of thigh z=-3) + big flat webbed amphibian foot grounded at y = 0
        B([lx - 2, 2, -2.5], [4, 4, 5], toadSkin),
        B([lx - 2.5, 4.5, -3.4], [5, 2, 1], steelSmooth),
        B([lx - 3.5, 0, -5.5], [7, 2, 9], toadSkin, { detail: { north: webbedFoot } }),
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 11, 0],
    cubes: [
      // Broad toad pelvis & lower haunches (y=10..14)
      B([-6, 10, -4.5], [12, 4, 9], toadSkin),
      // Plump rounded pale-cream frog pot-belly stacked flush above pelvis (y=14..20)!
      B([-6.5, 14, -5.5], [13, 6, 9], toadBelly),
      B([-6.5, 14, 3.5], [13, 6, 2], toadSkin),          // mottled amphibian lower back
      // Riveted leather war-belt & brass buckle cinching above belly
      B([-6.5, 18.5, -5.5], [13, 2, 11], leather, { inflate: 0.08 }),
      B([-2, 18.2, -6], [4, 2, 1], brass),
      // Riveted steel breastplate chest cuirass
      B([-6.5, 20, -5], [13, 6, 10], steelPlate),
      // Brass gorget collar trim at top of cuirass (y=26..27)
      B([-5, 26, -4], [10, 1, 8], brass),
    ],
  },
  // Wide flat warty toad head with HUGE bulging golden frog eyes & stitched leather trainer's cap
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 27, 0],
    cubes: [
      // Puffing pale-cream amphibian throat pouch flush above gorget (y=27..29)
      B([-5.5, 27, -5.5], [11, 2, 7], toadBelly),
      // Wide flat mottled toad head (12x6x10)
      B([-6, 28, -6], [12, 6, 10], toadSkin, { detail: { north: toadMouth } }),
      // HUGE bulging golden frog eyes perched high on head top-front!
      B([-5.5, 32, -6.6], [4, 4, 4], goldEye, { detail: { north: frogEyeFace } }),
      B([1.5, 32, -6.6], [4, 4, 4], goldEye, { detail: { north: frogEyeFace } }),
      // Mottled eyelid hoods crowning each eye
      B([-5.8, 35.8, -6.3], [4, 1, 4], toadSkin, { inflate: 0.2 }),
      B([1.8, 35.8, -6.3], [4, 1, 4], toadSkin, { inflate: 0.2 }),
      // Stitched leather beetle-trainer's cap with brass trim nestled between & behind eyes
      B([-4.5, 34, -2], [9, 2, 6], leather),
      B([-3.5, 36, -1.5], [7, 1, 5], brass),
    ],
  },
  // Right arm holding the forged steel-and-brass Royal Trident (reaches y ~ 40 -> matches frog_knight height!)
  {
    name: 'arm_r',
    parent: 'body',
    pivot: [8, 25, 0],
    rot: [-12, 0, -8],
    cubes: [
      B([6.5, 23, -2], [4, 4, 5], steelSmooth),          // steel shoulder cap
      B([7, 18, -2], [3, 5, 4], toadSkin),
    ],
  },
  {
    name: 'arm_r_low',
    parent: 'arm_r',
    pivot: [8.5, 18, 0],
    rot: [-14, 0, 0],
    cubes: [
      B([7, 13, -2], [3, 5, 4], toadSkin, { inflate: -0.05 }),
      B([6.5, 10, -2.5], [4, 3, 4], steelSmooth),        // armored gauntlet hand
      // Forged steel-and-brass Royal Trident (same silhouette as frog_knight!)
      B([8, 4, -0.5], [1, 30, 1], leather),
      B([7.5, 3, -1], [2, 1, 2], brass),
      B([7.5, 33, -1], [2, 2, 2], brass),
      B([5.5, 35, -0.5], [6, 1, 1], steelSmooth),
      B([5.5, 36, -0.5], [1, 4, 1], steelSmooth),
      B([8, 36, -0.5], [1, 6, 1], steelSmooth),
      B([10.5, 36, -0.5], [1, 4, 1], steelSmooth),
    ],
  },
  // Left arm with heavy riveted steel trainer's pauldron & coiled leather lead/whip cuff
  {
    name: 'arm_l',
    parent: 'body',
    pivot: [-8, 25, 0],
    rot: [-8, 0, 10],
    cubes: [
      B([-10.5, 22.5, -2.5], [5, 5, 6], steelPlate),     // chunky jousting pauldron
      B([-10, 18, -2], [3, 5, 4], toadSkin),
    ],
  },
  {
    name: 'arm_l_low',
    parent: 'arm_l',
    pivot: [-8.5, 18, 0],
    rot: [-16, 0, 0],
    cubes: [
      B([-10, 13, -2], [3, 5, 4], toadSkin, { inflate: -0.05 }),
      B([-10.5, 10, -2.5], [4, 3, 4], steelSmooth),
      B([-10.5, 13.5, -2.5], [4, 1, 5], leather),        // trainer's leather wrist coil
    ],
  },
  ...legs,
];

module.exports = { frog_trainer: { render: 'cutout', bones } };
