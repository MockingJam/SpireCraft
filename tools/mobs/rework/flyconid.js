// Flyconid — Act 1 Overgrowth / Misty Overgrowth rework (Issue #64)
// STS2 art: a floating/waddling triple-capped yellow toadstool — plump dark emerald-green stalk with a vertical
// row of luminous warm-yellow spore dots down the chest, a tall graceful golden-amber conical main cap (with
// pale cream brim & warm ribbed gills), two angled green side branches holding smaller tilted golden conical caps,
// and dangling root-tendril arms & legs underneath.
//
// Required animated bones (SpireMobModel.flyconid): stem, cap, arm_l, arm_r, cap_side, cap_small.
// Size target: STS2 [258, 191] -> ~1.29 tall x 0.96 wide blocks (~22 px tall x 16 px wide at ~0.93x scale).
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');

// Rich emerald-jade stem with subtle soft light spots and cool forest shading
const stemM = pat(
  S('#42b878', '#2f9860', '#217b4c', '#165e3a', '#0e4429'),
  all(spots('#124e30', { cell: 4, r: 1.1, seed: 5, amount: 0.4 }), shine(0.65, 0.3))
);
const rootM = S('#36a468', '#248250', '#18643c', '#0f482b');

// Warm sunlit honey-gold mushroom cap: smooth amber-to-ochre gradient, subtle warm dapples & glossy sheen
const capM = pat(
  S('#ffea96', '#f8d268', '#eab444', '#cf932e', '#a66f20'),
  all(spots('#d49028', { cell: 5, r: 1.7, seed: 11, amount: 0.45 }), shine(0.55, 0.28))
);
const capRim = pat(S('#fff6cc', '#f8e6a6', '#e6cb82', '#cba960'), shine(0.4, 0.3));
const gills = pat(
  S('#f2deb0', '#dcc18a', '#be9e66', '#9a7c4a'),
  (f, x, y) => (f === 'down' && (x + y) % 2 === 0 ? 0.65 : 0)
);

// Luminous warm-yellow spore dots / eyes running vertically down the stem's front (6x9 face)
const chestSpores = (x, y) => {
  // Top glowing eye-like spore pair / bright dot, middle smaller dot, lower glowing spore cluster
  if (y === 1 && (x === 2 || x === 3)) return x === 2 ? '#fffcc4' : '#f8e058';
  if (y === 2 && (x === 2 || x === 3)) return '#e8be30';
  if (y === 4 && (x === 2 || x === 3)) return x === 2 ? '#fff6a8' : '#e8c438';
  if (y === 6 && (x === 2 || x === 3)) return '#fff8b8';
  if (y === 7 && (x === 2 || x === 3)) return '#e4b828';
  return null;
};

// Build a clean angled conical/parasol mushroom cap (NO wedding-cake 6-step pyramid!)
// Uses a flared pale-cream rim + ribbed gills + 4 pitched slope panels meeting cleanly at a pointed crown cap.
function pitchedCap(prefix, parent, baseY, cx, cz, brimW, height, leanRot) {
  const half = brimW / 2;
  const slopeH = Math.max(3, Math.round(height * 0.75));
  const panelW = Math.max(3, brimW - 4);
  const topW = Math.max(2, Math.round(brimW * 0.32));
  const tilt = 30; // clean inward pitch forming a graceful tapered cone!
  const midY = baseY + 1 + slopeH * 0.44;
  const off = half * 0.46;

  const bones = [
    {
      name: prefix,
      parent,
      pivot: [cx, baseY, cz],
      rot: leanRot,
      cubes: [
        // Underside ribbed gills recessed cleanly 0.5px inside brim
        B([cx - (brimW - 1) / 2, baseY - 0.5, cz - (brimW - 1) / 2], [brimW - 1, 1, brimW - 1], gills),
        // Pale cream flared rim collar
        B([cx - half, baseY, cz - half], [brimW, 1, brimW], capRim),
        // Smooth inner core tiers so corners meet cleanly without protruding panel edges
        B([cx - (brimW - 2) / 2, baseY + 1, cz - (brimW - 2) / 2], [brimW - 2, Math.max(2, Math.round(height * 0.38)), brimW - 2], capM),
        B([cx - (brimW - 5) / 2, baseY + 1 + Math.max(2, Math.round(height * 0.38)), cz - (brimW - 5) / 2], [Math.max(2, brimW - 5), Math.max(2, Math.round(height * 0.32)), Math.max(2, brimW - 5)], capM),
        // Pointed apex crown cap at top
        B([cx - topW / 2, baseY + height - 2, cz - topW / 2], [topW, 2, topW], capM),
        B([cx - 0.5, baseY + height, cz - 0.5], [1, 1, 1], capM),
      ],
    },
    // 4 cleanly pitched slope panels leaning INWARD (-rx on -Z, +rx on +Z, +rz on -X, -rz on +X)
    rotBox(prefix + '_fn', prefix, [cx, midY, cz - off], [panelW, slopeH, 1], [-tilt, 0, 0], capM, { inflate: 0.02 }),
    rotBox(prefix + '_fs', prefix, [cx, midY, cz + off], [panelW, slopeH, 1], [tilt, 0, 0], capM, { inflate: 0.02 }),
    rotBox(prefix + '_fe', prefix, [cx - off, midY, cz], [1, slopeH, panelW], [0, 0, tilt], capM, { inflate: 0.02 }),
    rotBox(prefix + '_fw', prefix, [cx + off, midY, cz], [1, slopeH, panelW], [0, 0, -tilt], capM, { inflate: 0.02 }),
  ];
  return bones;
}

const bones = [
  // Plump dark-green stalk body + central root cluster reaching ground y = 0
  {
    name: 'stem',
    pivot: [0, 5, 0],
    cubes: [
      // Plump lower-mid belly with vertical glowing spore lights
      B([-3, 5, -3], [6, 9, 6], stemM, { detail: { north: chestSpores } }),
      // Slightly wider organic belly ring
      B([-3.5, 6.5, -2.5], [7, 5, 5], stemM, { inflate: -0.02 }),
      // Slender tapering neck leading up into the main cap
      B([-2, 14, -2], [4, 3, 4], stemM),
      // Central dangling taproot reaching y = 0
      B([-0.5, 0, -0.5], [1, 5, 1], rootM),
      B([-1, 0, 1.5], [1, 6, 1], rootM),
      B([0.5, 0.5, -1.5], [1, 5, 1], rootM),
    ],
  },
  // Swinging root-arms (left & right): curved organic root tendrils touching ground / swinging on walk & spores
  {
    name: 'arm_l',
    parent: 'stem',
    pivot: [-3, 7, 0],
    rot: [0, 0, 14],
    cubes: [
      B([-4, 1, -1], [2, 6, 2], rootM),
      B([-4.5, 0, -1.5], [1, 2, 2], rootM),
      B([-3, 1, 1], [1, 4, 1], rootM),
    ],
  },
  {
    name: 'arm_r',
    parent: 'stem',
    pivot: [3, 7, 0],
    rot: [0, 0, -14],
    cubes: [
      B([2, 1, -1], [2, 6, 2], rootM),
      B([3.5, 0, -1.5], [1, 2, 2], rootM),
      B([2, 1, 1], [1, 4, 1], rootM),
    ],
  },
  // Main broad conical golden cap perched gracefully atop the neck (slightly cocked for organic charm)
  ...pitchedCap('cap', 'stem', 16.5, 0, 0, 12, 8, [-4, 0, -5]),

  // Right side branch + smaller conical golden cap (animated via cap_side!)
  {
    name: 'cap_side',
    parent: 'stem',
    pivot: [3, 10.5, 0],
    rot: [0, 0, 34],
    cubes: [
      B([2, 10, -1], [2, 6, 2], stemM),
    ],
  },
  ...pitchedCap('cap_side_top', 'cap_side', 15.5, 3, 0, 7, 5, [4, 0, -24]),

  // Left side branch + smallest conical golden cap (animated via cap_small!)
  {
    name: 'cap_small',
    parent: 'stem',
    pivot: [-3, 9, -0.5],
    rot: [0, 0, -38],
    cubes: [
      B([-4, 8.5, -1.5], [2, 5, 2], stemM),
    ],
  },
  ...pitchedCap('cap_small_top', 'cap_small', 13, -3, -0.5, 6, 4, [-4, 0, 28]),
];

module.exports = { flyconid: { render: 'cutout', bones } };
