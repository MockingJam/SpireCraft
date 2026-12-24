// Twig Slime — Act 1 Overgrowth rework (Issue #64)
// STS2 art: tall glossy lime-yellow translucent jelly bell resting on a small puddle rim,
// rosy-pink seed pods with olive hulls suspended near the lower front, dark seed-eyes visible in the gel,
// and forked woody brown twigs jutting out at lively angles all around the bell.
//
// Required animated bones (SpireMobModel.slime): cube, inside; optional animated: twig_a, twig_b, twig_c, twig_d.
// Size target: STS2 [160, 200] -> ~0.80 tall x 1.00 wide blocks (~15-17 px tall with twigs at ~0.8-0.9x scale).
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// Luminous lime-chartreuse jelly with glossy rim highlight
const gel = pat(
  jelly(210, '#f2fec6', '#dcf690', '#c0e26e', '#9ec450', '#7ca038'),
  shine(0.95, 0.25)
);
// Inner translucent core, inset >= 1.5px on all axes so zero Z-fighting
const core = pat(S('#b8dc64', '#9bc24a', '#80a638', '#66882a'), spots('#d8f68c', { cell: 4, r: 1.3, seed: 4, amount: 0.45 }));
const seedPink = S('#f69c9a', '#e47676', '#c6565a', '#9c3e44');
const seedHull = S('#66842c', '#4e6820', '#384c16');
const twigM = pat(S('#9a7b48', '#7d6236', '#604926', '#46341a', '#302210'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 3 === 1 ? 0.5 : 0));

// Rosy-pink seed pods & dark-green olive hulls painted cleanly on lower bell face
const podDetail = (pts) => (x, y) => {
  for (const [cx, cy, big] of pts) {
    if (big) {
      if (y === cy && (x === cx || x === cx + 1)) return x === cx ? '#f4908e' : '#d8686a';
      if ((y === cy - 1 || y === cy + 1) && x >= cx && x <= cx + 1) return '#4d6a22';
      if (y === cy && (x === cx - 1 || x === cx + 2)) return '#5b7a2a';
    } else if (x === cx && y === cy) {
      return '#486220';
    }
  }
  return null;
};

// Glossy curved white gel specular highlight on side
const glint = (x, y, w) => (x === w - 2 && y >= 0 && y <= 2 ? '#fbfff0' : null);

// Clean forked woody twig: main stem + angled side spur (using child bone instead of stepped 1px elbow)
function forkedTwig(name, base, rx, rz, len, forkAt, forkDir, forkLen) {
  const [x, y, z] = base;
  const bones = [
    {
      name,
      parent: 'cube',
      pivot: [x, y, z],
      rot: [rx, 0, rz],
      cubes: [B([x - 0.5, y - 1.5, z - 0.5], [1, len + 1, 1], twigM)],
    },
  ];
  if (forkLen > 0) {
    bones.push({
      name: name + '_fork',
      parent: name,
      pivot: [x, y + forkAt, z],
      rot: [forkDir * 12, 0, forkDir * 36],
      cubes: [B([x - 0.5, y + forkAt - 1, z - 0.5], [1, forkLen + 1, 1], twigM)],
    });
  }
  return bones;
}

const bones = [
  {
    name: 'cube',
    pivot: [0, 0, 0],
    cubes: [
      // Soft jelly foot puddle resting flat at y = 0
      B([-7, 0, -6], [14, 1, 12], gel),
      // 2026-12-22 round 3: a wide round dome (STS2), not a narrow stepped bell
      B([-7, 1, -5], [14, 4, 10], gel),
      B([-6, 1, -6], [12, 4, 12], gel, {
        detail: {
          north: podDetail([[2, 2, true], [7, 2, true], [5, 1, false], [1, 0, false]]),
          west: glint,
        },
      }),
      // Mid bell taper (8x3x7)
      B([-6, 5, -4.5], [12, 3, 9], gel),
      B([-5, 5, -5.5], [10, 3, 11], gel, {
        detail: {
          north: podDetail([[2, 1, false], [6, 2, false]]),
          west: glint,
        },
      }),
      // Upper bell dome (6x2x5) + rounded tip (4x1x3)
      B([-4.5, 8, -3.5], [9, 2, 7], gel),
      B([-3.5, 8, -4.5], [7, 2, 9], gel),
      B([-3, 10, -3], [6, 1, 6], gel),
    ],
  },
  {
    name: 'inside',
    parent: 'cube',
    pivot: [0, 4, 0],
    cubes: [
      // Core strictly inset >= 1.5px from outer shell on every side (NO Z-fighting!)
      B([-4.5, 1.5, -3.5], [9, 5, 7], core),
      B([-3.5, 6.5, -2.5], [7, 2, 5], core),
      // Two dark glossy seed-eyes peering forward from just inside the front gel wall (shifted clear of y=5.0 shell seam!)
      B([-2.5, 5.2, -3.2], [1, 2, 1], seedHull),
      B([1.5, 5.2, -3.2], [1, 2, 1], seedHull),
      // Suspended rosy seed kernels inside the translucent lower belly
      B([-2, 2, -2.8], [2, 2, 1], seedPink),
      B([1, 2.5, 1.5], [2, 2, 2], seedPink),
      B([-1.5, 3, 0.5], [2, 1, 2], seedHull),
    ],
  },
  // Four primary animated twigs (SpireMobModel sways twig_a..d!)
  ...forkedTwig('twig_a', [-1.5, 9.5, -1], -18, -28, 7, 3, -1, 4),
  ...forkedTwig('twig_b', [2, 9, 0.5], 20, 26, 7, 3.5, 1, 4),
  ...forkedTwig('twig_c', [4, 5.5, -1.5], -12, 62, 6, 2.5, -1, 3),
  ...forkedTwig('twig_d', [-4, 5.5, 1], 14, -64, 6, 2.5, 1, 3),
  // Secondary bristly sticks giving full radial silhouette without huge overhang
  ...forkedTwig('stick_top', [0, 10.5, 0.5], 8, 8, 5, 2, -1, 3),
  ...forkedTwig('stick_fl', [-3.5, 7.5, -2.5], -38, -32, 5, 2, 1, 2),
  ...forkedTwig('stick_fr', [3.5, 7.5, -2], -34, 38, 5, 2, -1, 2),
  ...forkedTwig('stick_bl', [-3, 7, 2.5], 42, -30, 5, 0, 1, 0),
  ...forkedTwig('stick_br', [3, 6.5, 2.5], 45, 34, 5, 2, 1, 2),
  ...forkedTwig('stick_lo_l', [-4.5, 2.5, -2], -15, -78, 5, 0, 1, 0),
  ...forkedTwig('stick_lo_r', [4.5, 2.5, 1.5], 15, 76, 5, 0, -1, 0),
  ...forkedTwig('stick_back', [0, 5, 3.5], 68, 0, 5, 2, 1, 3),
];

module.exports = { twig_slime: { render: 'translucent', bones } };
