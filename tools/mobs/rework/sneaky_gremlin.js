// Sneaky Gremlin — Act 2 Underdocks rework (Issue #64)
// STS2 art: nimble pot-bellied rose-pink little imp (smooth coral-pink shading, zero horizontal stripes!) with a
// big expressive head, bright cyan mischievous eyes, wide toothy fang grin, curled slate-grey ram horns (`horn()`),
// chunky ochre-brown traveler's scarf with a fluttering front tail, stubby pink legs grounded cleanly at y = 0,
// and an oversized gleaming steel shiv/dagger almost as long as itself gripped menacingly forward in `arm_r`.
//
// Scripted animated bones (SpireMobModel.scripted): body, head, arm_l, arm_r, leg_l, leg_r.
// Render: cutout, glow=false.
// Size target: STS2 [186, 193] -> ~0.93 tall x 0.97 wide blocks (~19 px tall including curled horns).
const { S, pat, all, shine, spots, folds, eyes, mouth, face, B, rotBox } = require('../kit2');
const { horn, ragged } = require('./helpers');

// Smooth vibrant coral-pink imp skin
const pinkSkin = pat(
  S('#ffc2d0', '#f496ae', '#dc6e8e', '#ba4e70', '#923656'),
  all(shine(0.7, 0.32), spots('#c85a7a', { cell: 5, r: 1.4, seed: 23, amount: 0.2 }))
);
const pinkBelly = pat(S('#ffd4de', '#faa8bc', '#e4809e', '#c25c7c'), shine(0.8, 0.36));

// Curled slate-blue-grey imp horns
const hornMat = pat(
  S('#dde2ee', '#b6bed0', '#8e96ac', '#687088'),
  all((f, x, y) => (f !== 'up' && f !== 'down' && y % 2 === 0 ? -0.45 : 0.35), shine(0.75, 0.3))
);

// Warm ochre-russet woven scarf
const scarfMat = pat(
  S('#c4804a', '#a26434', '#804c24', '#603618'),
  all(folds(3), shine(0.4, 0.35))
);

// Oversized wicked gleaming steel shiv/dagger
const steelMat = pat(S('#f2f6fc', '#c8d4e0', '#98a8ba', '#6c7c90'), shine(1.25, 0.25));
const hiltMat = pat(S('#8c6642', '#684a2e', '#48321e'), shine(0.5, 0.35));

// Big mischievous cyan-teal imp eyes & wide fangy toothy grin on 8x6 head
const impFace = face(
  eyes({ y: 2, gap: 2, size: 2, white: '#a8fff6', iris: '#28d8c8', pupil: '#0c2426', glint: '#ffffff', brow: '#a43e60' }),
  mouth(5, 6, { color: '#541224', teeth: [0, 2, 3, 5], tooth: '#fffaf4' })
);

const bones = [
  // Nimble pot-bellied rose-pink imp torso wrapped in an ochre traveler's scarf
  {
    name: 'body',
    pivot: [0, 6.5, 0],
    cubes: [
      // Plump lower pink belly & torso
      B([-3.5, 3.2, -3.0], [7, 2, 6], pinkSkin),
      B([-4.0, 5.2, -3.4], [8, 4, 7], pinkSkin, { faceMat: { north: pinkBelly } }),
      // Chunky warm ochre scarf wrapped around the neck & shoulders
      B([-4.5, 9.0, -3.8], [9, 3, 7], scarfMat),
    ],
  },
  // Fluttering ragged ochre scarf tail draping down the front-left chest
  rotBox('scarf_tail', 'body', [2.4, 6.6, -4.1], [3, 6, 0], [-8, 0, -6], scarfMat, { mask: ragged(2, 37) }),

  // Oversized expressive mischievous imp head (`head`)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 11.8, 0],
    cubes: [
      B([-4.0, 11.8, -3.6], [8, 6, 7], pinkSkin, { detail: { north: impFace } }),
      // Softly rounded crown cap (inset for zero coplanar faces!)
      B([-3.0, 17.8, -2.6], [6, 1, 5], pinkSkin),
    ],
  },
  // Pointed pink imp ears flanking the temples
  rotBox('ear_l', 'head', [-4.6, 14.2, -0.4], [2, 2, 1], [0, 16, -24], pinkSkin),
  rotBox('ear_r', 'head', [4.6, 14.2, -0.4], [2, 2, 1], [0, -16, 24], pinkSkin),
  // Dramatic curled slate-grey ram horns sweeping OUT and CURLING UPWARD from the crown!
  ...horn('horn_l', 'head', [-3.6, 16.5, -0.5], [
    [3, 2, -6, -68],
    [3, 2, -6, 36],
    [2, 1, -4, 34],
  ], hornMat),
  ...horn('horn_r', 'head', [3.6, 16.5, -0.5], [
    [3, 2, -6, 68],
    [3, 2, -6, -36],
    [2, 1, -4, -34],
  ], hornMat),

  // Left arm (`arm_l`) held poised forward for balance (strictly stacked arm + cuff hand -> zero side overlap)
  {
    name: 'arm_l',
    parent: 'body',
    pivot: [-4.6, 9.8, 0],
    rot: [-32, 0, 14],
    cubes: [
      B([-5.6, 5.8, -1.0], [2, 4, 2], pinkSkin),
      B([-5.6, 3.8, -1.2], [2, 2, 2], pinkSkin),
    ],
  },

  // Right arm (`arm_r`) gripping the iconic oversized steel shiv/dagger thrust menacingly forward!
  {
    name: 'arm_r',
    parent: 'body',
    pivot: [4.6, 9.8, 0],
    rot: [-46, 0, -12],
    cubes: [
      B([3.6, 5.8, -1.0], [2, 4, 2], pinkSkin),
      B([3.6, 3.8, -1.2], [2, 2, 2], pinkSkin),
      // Oversized wicked steel dagger (crossguard + long gleaming 12px blade!)
      B([4.1, 4.0, -2.5], [1, 2, 2], hiltMat),
      B([3.1, 3.4, -3.5], [3, 3, 1], hiltMat),
      B([4.1, 3.8, -13.5], [1, 2, 10], steelMat),
      B([4.1, 4.2, -15.5], [1, 1, 2], steelMat),
    ],
  },

  // Stubby nimble pink imp legs planted cleanly on y = 0 (`leg_l`, `leg_r`)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 2.1, 3.4, 0],
    cubes: [
      B([s * 2.1 - 1.0, 1.0, -1.0], [2, 3, 2], pinkSkin),
      B([s * 2.1 - 1.5, 0.0, -2.5], [3, 1, 4], pinkSkin),
    ],
  })),
];

module.exports = { sneaky_gremlin: { render: 'cutout', bones } };
