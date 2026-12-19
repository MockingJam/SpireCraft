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
  S('#e8d4fc', '#c8aaee', '#a482d6', '#7e5eb4', '#5c4290', '#402c6c'),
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
  ...horn('coral_a', 'jaw', [-4.5, 10.5, -1.5], [
    [4, 2, -10, -18],
    [3, 1, -14, -12],
  ], coralMat),
  rotBox('coral_a_fork', 'coral_a_0', [-5.8, 13.8, -1.8], [1, 3, 1], [12, 0, 32], coralMat),

  ...horn('coral_b', 'jaw', [-0.8, 10.8, 0.8], [
    [5, 2, 6, -8],
    [4, 1, -12, 14],
  ], coralMat),
  rotBox('coral_b_fork', 'coral_b_0', [0.4, 14.5, 0.6], [1, 4, 1], [-14, 0, -28], coralMat),

  ...horn('coral_c', 'jaw', [3.2, 10.5, -1.8], [
    [4, 2, -14, 16],
    [3, 1, -8, 18],
  ], coralMat),
  rotBox('coral_c_fork', 'coral_c_0', [2.2, 13.6, -2.2], [1, 3, 1], [-18, 0, -26], coralMat),

  ...horn('coral_d', 'jaw', [5.2, 10.2, 1.5], [
    [3, 1, 16, 26],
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
      // Flared fluted lower valve bowl
      B([-8.5, 2, -6.8], [17, 3, 13], shellMat),
      // Thick rear umbo hinge boss
      B([-5, 2, 6.2], [10, 4, 2], shellMat),
      // 3D scalloped lower front lip bosses
      ...lowerScallops,
      // Shadowy recessed inner shell throat & plump fleshy peach-pink mantle cushion
      B([-6.5, 4.5, -4.5], [13, 2, 9], cavityMat),
      B([-7.2, 4.8, -6.0], [14, 2, 4], mantleMat),
      // Gleaming pearlescent orb nestled softly inside the mantle
      B([-1.5, 5.8, -3.6], [3, 3, 3], pearlMat),
    ],
  },

  // Hinged upper shell valve (`jaw` gently opens & closes via SpireMobModel.scripted!)
  {
    name: 'jaw',
    parent: 'body',
    pivot: [0, 6.0, 5.8],
    rot: [-22, 0, 0],
    cubes: [
      // Flared fluted upper valve bowl
      B([-8.5, 6.0, -6.8], [17, 3, 13], shellMat),
      // Rounded dome crown of the upper valve (strictly inset so zero coplanar overlap)
      B([-6.5, 9.0, -5.0], [13, 2, 10], shellMat),
      // Thick upper hinge umbo
      B([-4.5, 6.0, 6.2], [9, 3, 2], shellMat),
      // 3D interlocking scalloped upper lip bosses
      ...upperScallops,
    ],
  },
  // Branching rust-orange staghorn coral growing on the upper shell
  ...coralBranches,
];

module.exports = { sewer_clam: { render: 'cutout', bones } };
