// Sewer Clam — Act 2 Underdocks rework (Issue #64)
// STS2 art + giant Tridacna clam: two heavy sculpted violet-lavender shell valves with deep radiating flutes and
// 3D scalloped purple lip ridges (replacing the floating zigzag sheet!), resting solidly on y = 0, hinged slightly
// open (`jaw` animates gently in SpireMobModel.scripted) to reveal soft fleshy peach-pink mantle folds, a dark
// inner shadow, and a glossy pale pearl, crowned atop the upper valve with organic branching rust-orange staghorn coral.
//
// Scripted animated bones (SpireMobModel.scripted): body (lower valve + mantle), jaw (hinged upper valve + coral).
// Render: cutout, glow=false.
// Size target: STS2 [239, 254] -> ~1.20 tall x 1.27 long blocks (~19 px tall x 18 px wide x 15 px deep).
const { S, pat, all, shine, spots, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// Sculpted fluted violet-lavender giant clam shell: broad radiating corrugations + smooth specular ridge shine
const shellFlutes = (f, x, y, w, h) => {
  if (f === 'down') return 0.5;
  const cx = (w - 1) / 2;
  if (f === 'up') {
    const ang = Math.atan2(x - cx, Math.max(1, h - y + 3));
    return Math.cos(ang * 9) * 0.75 + (y < 2 ? -0.45 : 0.3 * (y / h));
  }
  const wave = Math.cos(((x - cx) / 4.2) * Math.PI * 2);
  return wave * 0.8 + (y === 0 ? -0.45 : 0);
};

const shellMat = pat(
  S('#f0e6fa', '#dccbf0', '#c2acde', '#a08ac4', '#7c68a4', '#5c4c84'),
  all(shellFlutes, shine(0.65, 0.34), spots('#4a3478', { cell: 6, r: 1.5, seed: 31, amount: 0.25 }))
);

const lipMat = pat(S('#f4e8ff', '#d6bef6', '#b092e0', '#8a6cc0'), shine(0.75, 0.35));

// Soft fleshy peach-rose clam mantle with subtle mottled coral spots & dark throat interior
const mantleMat = pat(
  S('#ffe8e0', '#f6c2b8', '#e29892', '#c47272', '#9c5258'),
  all(shine(0.7, 0.38), spots('#c86870', { cell: 4, r: 1.2, seed: 13, amount: 0.4 }))
);

const cavityMat = S('#4a202c', '#30121c', '#1c0810');
const pearlMat = pat(S('#fffaf8', '#f6e4ec', '#e0c6d8', '#be9cb8'), shine(1.35, 0.28));

// Organic branching rust-orange staghorn coral
const coralMat = pat(
  S('#ffbc84', '#f28c54', '#d66634', '#ae4822', '#823218'),
  all(shine(0.6, 0.3), spots('#ffcca0', { cell: 3, r: 0.9, seed: 47, amount: 0.35 }))
);

// 3D scalloped clam lip teeth along both lower & upper rims (cleanly non-overlapping with valve faces!)
const lowerScallops = [-6, -3, 0, 3, 6].map(x =>
  B([x - 1, 5.0, -6.7], [2, 1, 1], lipMat)
);
const upperScallops = [-4.5, -1.5, 1.5, 4.5].map(x =>
  B([x - 1, 5.0, -6.7], [2, 1, 1], lipMat)
);

// Natural asymmetric branching rust-orange staghorn coral colonies growing atop the upper valve (`jaw`)
const coralBranches = [
  ...horn('coral_a', 'jaw', [-4.5, 16, -1.5], [
    [6, 2, -10, -38],
    [5, 2, -14, -20],
  ], coralMat),
  rotBox('coral_a_fork', 'coral_a_0', [-5.8, 20.5, -1.8], [1, 3, 1], [12, 0, 32], coralMat),

  ...horn('coral_b', 'jaw', [-0.8, 16, 0.8], [
    [7, 2, 6, -8],
    [5, 2, -12, 14],
  ], coralMat),
  rotBox('coral_b_fork', 'coral_b_0', [0.4, 22, 0.6], [1, 4, 1], [-14, 0, -28], coralMat),

  ...horn('coral_c', 'jaw', [3.2, 16, -1.8], [
    [6, 2, -14, 38],
    [5, 2, -8, 20],
  ], coralMat),
  rotBox('coral_c_fork', 'coral_c_0', [2.2, 20.4, -2.2], [1, 3, 1], [-18, 0, -26], coralMat),

  ...horn('coral_d', 'jaw', [5.2, 15.8, 1.5], [
    [6, 2, 16, 48],
    [3, 1, 10, 14],
  ], coralMat),
];

const bones = [
  // Heavy fluted lower shell valve grounded squarely on y = 0 + fleshy peach mantle & gleaming pearl
  {
    name: 'body',
    pivot: [0, 4, 0],
    cubes: [
      // Broad lower shell base resting firmly on the seafloor (y = 0)
      B([-7, 0, -5.5], [14, 2, 11], shellMat),
      // 2026-12-22 round 3 (STS2): tall ruffled valves, the purple zigzag of the closed lips across the front
      B([-8.5, 2, -6.8], [17, 6, 13], shellMat, { detail: { north: (x, y) => (y === Math.floor(x / 2) % 2 ? '#6a4698' : y === 1 + Math.floor(x / 2) % 2 ? '#9c84c6' : null) } }),
      // Thick rear umbo hinge boss
      B([-5, 2, 6.2], [10, 4, 2], shellMat),
      // 3D scalloped lower front lip bosses
      // Shadowy recessed inner shell throat & plump fleshy peach-pink mantle cushion
      B([-6.5, 6.5, -4.5], [13, 2, 9], cavityMat),
      B([-7.2, 7.4, -6.2], [14, 1, 4], mantleMat),
    ],
  },

  // Hinged upper shell valve (`jaw` gently opens & closes via SpireMobModel.scripted!)
  {
    name: 'jaw',
    parent: 'body',
    pivot: [0, 8.0, 5.8],
    rot: [-8, 0, 0],
    cubes: [
      // Flared fluted upper valve bowl
      B([-8.5, 8.0, -6.8], [17, 6, 13], shellMat, { detail: { north: (x, y, w, h) => (y === h - 1 - (Math.floor(x / 2) + 1) % 2 ? '#6a4698' : y === h - 2 - (Math.floor(x / 2) + 1) % 2 ? '#9c84c6' : null) } }),
      B([-6.5, 14.0, -5.0], [13, 2, 10], shellMat),
      B([-4.5, 8.0, 6.2], [9, 5, 2], shellMat),
    ],
  },
  // Branching rust-orange staghorn coral growing on the upper shell
  ...coralBranches,
];

module.exports = { sewer_clam: { render: 'cutout', bones } };
