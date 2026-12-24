// Leaf Slime — Act 1 Overgrowth rework (Issue #64)
// STS2 art: squat, wide translucent blue-teal jelly mound resting in a glossy puddle, one huge lazy
// half-closed eye across the front (dark almond sclera, warm amber-gold iris in the left corner),
// draped with a thick olive-moss carpet hugging the crown and back, topped by lively tilted grass blades & leaves.
//
// Required animated bones (SpireMobModel.slime): cube, inside; optional animated: sprout.
// Size target: STS2 [160, 200] -> ~0.80 tall x 1.00 wide blocks (~13-14 px tall x 16 px wide at ~1.0x scale).
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');
const { ragged, jelly } = require('./helpers');

// Translucent blue-teal jelly shell with soft vertical gloss band (cool shadow -> bright aqua-mist top)
const gel = pat(
  jelly(218, '#b4e0e2', '#92c4c9', '#72a8b0', '#568d96', '#3d707a'),
  shine(0.75, 0.72)
);
// Suspended translucent-opaque inner nucleus (inset >= 1.5px from shell so zero Z-fighting)
const core = pat(S('#5d979e', '#477e86', '#35666e', '#264e56'), spots('#7bc0c6', { cell: 4, r: 1.3, seed: 9, amount: 0.5 }));
const bubble = S('#c8f4f4', '#9cd8dc', '#74b4bc');

// Olive-yellow moss carpet: rich sunlit mossy clumps, warm olive highlights, deep forest-green shadows
const moss = pat(
  S('#c6d866', '#a4bc46', '#849e32', '#667f24', '#4b621a'),
  all(spots('#526a1c', { cell: 4, r: 1.5, seed: 3, amount: 0.55 }), spots('#d8ea7c', { cell: 5, r: 1.4, seed: 11, amount: 0.45 }))
);
const leafM = pat(
  S('#d4e874', '#b0cc4c', '#8cae34', '#6b8c24', '#4e6b1a'),
  (f, x, y, w) => (x === Math.floor(w / 2) ? -0.75 : 0)
);
const bladeM = S('#dcf07e', '#b8d456', '#92b238', '#6e8e26');

// Leaf silhouette mask for zero-thickness leaf cards
const leafMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2, t = y / Math.max(1, h - 1);
  const half = Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.08)) * (w / 2);
  return Math.abs(x - cx) <= half + 0.25;
};
// Tapered grass blade mask (broad base -> pointed tip at top y=0)
const bladeMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2, t = y / Math.max(1, h - 1);
  return Math.abs(x - cx) <= (0.2 + 0.85 * t) * (w / 2);
};

// Large lazy half-closed eye painted onto the 12x5 lower dome front face (north)
// Heavy drooping teal-slate lid across top, deep navy almond sclera, bright amber-gold iris + dark pupil & catchlight
const slimeEye = (x, y) => {
  // Heavy drooping eyelid ridge (slightly slanted lazy expression)
  if (y === 0 && x >= 1 && x <= 10) return '#315962';
  if (y === 1 && x >= 2 && x <= 9) {
    if (x === 3) return '#fff098';   // glossy catchlight on upper iris
    if (x === 4) return '#f6bd38';   // warm gold iris
    if (x === 5) return '#d9961e';
    return '#142a34';                // deep navy almond
  }
  if (y === 2 && x >= 2 && x <= 9) {
    if (x === 3) return '#e8a628';
    if (x === 4) return '#181008';   // dark pupil
    if (x === 5) return '#d9961e';
    return '#142a34';
  }
  if (y === 3 && x >= 3 && x <= 8) {
    if (x === 4) return '#c27e18';   // lower amber iris rim
    return '#1c3844';                // lower eye curve
  }
  return null;
};

const mossDraped = (depth, seed) => (f, x, y, w, h) =>
  f === 'up' || f === 'down' || ragged(depth, seed)(f, x, y, w, h);

const bones = [
  {
    name: 'cube',
    pivot: [0, 0, 0],
    cubes: [
      // Wide glossy puddle rim resting cleanly on y = 0
      B([-7, 0, -6], [14, 1, 12], gel),
      B([-8, 0, -4], [1, 1, 8], gel),
      B([7, 0, -4], [1, 1, 8], gel),
      B([-5, 0, -7], [10, 1, 1], gel),
      B([-5, 0, 6], [10, 1, 1], gel),
      // 2026-12-22 round 3: a low, wide ROUND mound (STS2) instead of a box - stacked layers, each a wide core plus a
      // narrower cross piece, stepping in toward a soft crown
      B([-7, 1, -5], [14, 3, 10], gel),
      B([-6, 1, -6], [12, 3, 12], gel, { detail: { north: slimeEye } }),
      B([-6, 4, -4.5], [12, 2, 9], gel),
      B([-5, 4, -5.5], [10, 2, 11], gel),
      B([-4.5, 6, -3.5], [9, 1, 7], gel),
      B([-3.5, 6, -4.5], [7, 1, 9], gel),
      B([-3, 7, -3], [6, 1, 6], gel),
    ],
  },
  {
    name: 'inside',
    parent: 'cube',
    pivot: [0, 3, 0],
    cubes: [
      // Suspended darker gel nucleus inset >= 1.5px from shell on every face (zero Z-fighting)
      B([-4, 1.5, -3], [8, 4, 6], core),
      // Little floating gel bubbles inside for translucent depth
      B([2.5, 4, -2], [1, 1, 1], bubble),
      B([-3.5, 2.5, 1.5], [1, 1, 1], bubble),
      B([1, 5.5, 1], [2, 1, 2], bubble),
    ],
  },
  {
    name: 'sprout',
    parent: 'cube',
    pivot: [0, 8, 0],
    cubes: [
      // Snug moss crown sitting directly on y=6..9 (no air gap, covers forehead cleanly!)
      B([-5, 5.6, -4.2], [10, 2, 9], moss, { inflate: 0.14, mask: (f, x, y, w, h) => f === 'up' || f === 'down' || (f === 'north' ? ragged(1, 5)(f, x, y, w, h) : true) }),
      B([-3.5, 7.4, -2.8], [7, 1, 6], moss),
      // Draped moss fringe hugging the sides & back of the dome tightly (no shoulder ears!)
      B([-6.5, 2.6, -1.5], [13, 3, 7], moss, {
        inflate: 0.16,
        mask: (f, x, y, w, h) => f === 'up' || (f !== 'down' && f !== 'north' && ragged(2, 7)(f, x, y, w, h)),
      }),
    ],
  },
  // Lively angled leaves & grass tufts sprouting from the moss cap (children of sprout so they sway together!)
  rotBox('leaf_l', 'sprout', [-3.5, 10.5, -1], [4, 5, 0], [-18, 25, -32], leafM, { mask: leafMask }),
  rotBox('leaf_r', 'sprout', [3.5, 10.5, 0.5], [4, 5, 0], [15, -20, 35], leafM, { mask: leafMask }),
  rotBox('leaf_back', 'sprout', [0, 10, 3], [4, 4, 0], [32, 0, 8], leafM, { mask: leafMask }),
  rotBox('blade_1', 'sprout', [-1.5, 11.5, -1], [2, 5, 0], [-15, 15, -18], bladeM, { mask: bladeMask }),
  rotBox('blade_2', 'sprout', [1, 12, -0.5], [2, 6, 0], [-10, -25, 14], bladeM, { mask: bladeMask }),
  rotBox('blade_3', 'sprout', [0, 11, 1.5], [2, 4, 0], [22, 35, -8], bladeM, { mask: bladeMask }),
  rotBox('blade_4', 'sprout', [-3, 9.5, 2], [2, 4, 0], [18, -30, -35], bladeM, { mask: bladeMask }),
];

module.exports = { leaf_slime: { render: 'translucent', bones } };
