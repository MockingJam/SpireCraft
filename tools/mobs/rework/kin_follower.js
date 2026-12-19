// Kin Follower, Act 1 Overgrowth rework (issue #64 / #63).
// STS2 design (echoing Kin Priest lineage): a squat, stocky cultist bundled in a lush rounded shaggy golden-straw
// haystack mantle, wearing a carved pale birch-bark/bone tribal mask with glowing eyes framed by overhanging straw
// fronds, braided tribal rope & bone charm talisman, short sturdy blue-teal clawed limbs, and gripping a solid
// three-pronged hooked boomerang-blade.
//
// Bone tree (SCRIPTED animation uses body, head, arm_l, arm_r, leg_l, leg_r; plus weapon & straw-layer children):
//   body (0,10,0) upright — rounded multi-tier golden thatch dome + 360° angled shaggy straw frond drapes + tribal rope charm
//   ├─ head (0,15,-6.5)   — carved pale birch-bark tribal mask with ochre/teal paint & glowing dark-socket eyes + straw hood brow
//   ├─ arm_l (-7.5,13,-1) — blue-teal arm with rope wrist wrap & clawed hand
//   ├─ arm_r (7.5,13,-1)  — blue-teal arm → weapon (solid hooked 3-pronged boomerang-blade)
//   └─ leg_l / leg_r (±3.5,6,0) — short sturdy blue-teal legs & wide clawed feet firmly at y = 0
//
// Anti z-fighting: angled outer straw aprons clear the core body cleanly; mask brow ridge & chest rope use inflate 0.02..0.05.
const { S, pat, all, shine, folds, B, rotBox } = require('../kit2');
const { ragged, tufts } = require('./helpers');

// --- Smooth materials (no per-pixel noise; warm sunlit golden straw -> deep amber-brown thatch shadows)
const strawCore = pat(
  S('#fce08e', '#e8c166', '#cc9f46', '#a87d30', '#7e5a1e'),
  all(
    (f, x, y) => {
      if (f === 'up' || f === 'down') return ((x * 3 + y * 5) % 6 === 0 ? 0.55 : 0);
      // clean vertical bundled thatch ribs + soft woven cross-tiers
      const rib = x % 3 === 0 ? 0.75 : x % 3 === 1 ? -0.35 : 0.1;
      const tier = y % 5 === 4 ? 0.45 : 0;
      return rib + tier;
    },
    shine(0.45, 0.3),
  ),
);
const strawFrond = pat(
  S('#ffea9e', '#edd076', '#d4ae54', '#b28838', '#8a6424'),
  (f, x) => (f === 'up' || f === 'down' ? 0 : (x % 2 === 0 ? -0.35 : 0.65)),
);
const kinBlue = pat(
  S('#9ad0e6', '#72b0cc', '#5290b0', '#3a7292', '#285672'),
  all(shine(0.65, 0.3), folds(4)),
);
const clawDark = S('#384a56', '#24323c', '#162028');
const barkMask = pat(
  S('#f8eed6', '#e4d4b4', '#cab692', '#ab9672', '#8a7656'),
  all(
    (f, x) => (f === 'north' || f === 'south' ? (x % 3 === 0 ? 0.25 : -0.1) : 0),
    shine(0.5, 0.35),
  ),
);
const ropeCord = pat(S('#8c623a', '#6e4a28', '#52361c', '#3a2412'), (f, x, y) => ((x + y) % 2 === 0 ? 0.5 : -0.3));
const tealBead = S('#8cf4e4', '#50ccb8', '#2c9c8c');
const steelHook = pat(S('#f0f5fa', '#ccd6e2', '#a0aebf', '#728094'), shine(1.3, 0.3));
const haftWood = pat(S('#b28050', '#8e623a', '#6a4626', '#4a2e18'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 3 === 0 ? 0.6 : 0));

// --- Carved pale birch-bark tribal mask face (7 x 7 north face):
// ochre/teal tribal war-paint chevrons, large haunting 2x2 dark eye holes with eerie pale-teal/gold glints!
const maskDetail = (x, y) => {
  // carved ochre tribal forehead mark (row 0..1)
  if (y === 0 && x === 3) return '#c8662c';
  if (y === 1 && (x === 2 || x === 3 || x === 4)) return x === 3 ? '#50ccb8' : '#c8662c';
  // large expressive 2x2 eye sockets (x=1..2 and x=4..5, y=2..3)
  if ((x === 1 || x === 2) && (y === 2 || y === 3)) {
    if (x === 1 && y === 2) return '#d8fff4';
    if (x === 2 && y === 2) return '#58e0c8';
    return '#141210';
  }
  if ((x === 4 || x === 5) && (y === 2 || y === 3)) {
    if (x === 5 && y === 2) return '#d8fff4';
    if (x === 4 && y === 2) return '#58e0c8';
    return '#141210';
  }
  // painted tribal cheek stripes (row 4..5)
  if (y === 4 && (x === 0 || x === 6)) return '#c8662c';
  if (y === 5 && (x === 1 || x === 5)) return '#50ccb8';
  if (y === 5 && (x === 2 || x === 3 || x === 4)) return '#6e5c42';          // carved stern mouth slit
  return null;
};

// --- Short sturdy blue-teal legs & wide clawed feet (grounded cleanly at y = 0, zero heel/claw overlap!)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 3.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 6, 0],
      cubes: [
        B([lx - 1.5, 2, -1.5], [3, 4, 3], kinBlue),                          // leg shaft stacked flush at y=2 on foot
        B([lx - 2, 0, -3.5], [4, 2, 5], kinBlue),                            // wide tribal foot (y=0..2, z=-3.5..1.5)
        // 3 dark claws flush in front of toes (z=-4.5..-3.5, zero overlap!)
        B([lx - 1.8, 0, -4.5], [1, 1, 1], clawDark),
        B([lx - 0.5, 0, -4.5], [1, 1, 1], clawDark),
        B([lx + 0.8, 0, -4.5], [1, 1, 1], clawDark),
      ],
    },
  ];
});

// --- Signature 3-pronged hooked boomerang-blade (parented to arm_r so melee & throw animate cleanly!)
const weaponBones = [
  {
    name: 'weapon',
    parent: 'arm_r',
    pivot: [8.5, 8.5, -1.5],
    rot: [52, 0, 14],
    cubes: [
      B([8, 3, -2], [1, 12, 1], haftWood),                                   // curved wooden/bone grip haft (flush under crossbar at y=15)
      B([7.5, 7, -2.5], [2, 3, 2], ropeCord),                                // tribal rope grip wrap
      B([8, 15, -5.5], [1, 2, 8], steelHook),                                // hooked boomerang crossbar
      B([8, 17, -6], [1, 4, 2], steelHook),                                  // front hooked prong
      B([8, 17, -2.5], [1, 5, 2], steelHook),                                // tall central spear prong
      B([8, 17, 1], [1, 4, 2], steelHook),                                   // back curved prong
    ],
  },
  // swept curved boomerang outer hooks at front & back tips
  rotBox('hook_f', 'weapon', [8.5, 20.5, -6.2], [1, 3, 2], [28, 0, 0], steelHook),
  rotBox('hook_b', 'weapon', [8.5, 20.5, 2.2], [1, 3, 2], [-28, 0, 0], steelHook),
];

// --- Short expressive blue-teal arms emerging from shaggy straw sleeve cuffs
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
  const ax = s * 8;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [ax, 13.5, -1],
      rot: [s > 0 ? -42 : -14, 0, s * -16],
      cubes: [
        B([ax - 2, 11.5, -3], [4, 3, 4], strawFrond, { inflate: 0.03 }),     // shaggy straw shoulder cuff
        B([ax - 1.5, 7.5, -2.5], [3, 5, 3], kinBlue),                        // sturdy blue-teal arm
        B([ax - 1.5, 8.5, -2.5], [3, 1, 3], ropeCord, { inflate: 0.06 }),    // rope wrist wrap
        B([ax - 1.5, 5.5, -2.5], [3, 2, 3], kinBlue),                        // clawed hand
      ],
    },
  ];
});

const shag = (depth, seed) => (f, x, y, w, h) => f !== 'down' && ragged(depth, seed)(f, x, y, w, h);
const crownTuft = (depth, seed) => (f, x, y, w, h) => f !== 'up' && tufts(depth, seed)(f, x, y, w, h);

const bones = [
  {
    name: 'body',
    pivot: [0, 10, 0],
    cubes: [
      // rounded multi-tiered golden straw haystack body core
      B([-6.5, 5.5, -6], [13, 5, 12], strawCore),                            // lower rounded taper
      B([-7.5, 10, -7], [15, 7, 14], strawCore),                             // full shaggy middle mound
      B([-6, 17, -5.5], [12, 4, 11], strawCore),                             // sloped upper shoulders
      B([-4, 21, -3.5], [8, 2, 7], strawFrond),                              // rounded haystack crown
      // braided tribal rope harness & bone/teal talisman charm prominently OUTSIDE front straw apron (centered x=-7.5..7.5)
      B([-7.5, 9.5, -8.3], [15, 2, 1], ropeCord, { inflate: 0.04 }),         // front braided sash rope
      B([-1.5, 6.8, -8.8], [3, 3, 1], barkMask),                             // carved bone talisman pendant
      B([-0.5, 7.8, -9.1], [1, 1, 1], tealBead),                             // glowing teal spirit bead
      B([-3.8, 7.6, -8.6], [1, 2, 1], tealBead),                             // flanking ritual bead L
      B([2.8, 7.6, -8.6], [1, 2, 1], tealBead),                              // flanking ritual bead R
    ],
  },
  // 360° layered angled overhanging straw frond skirts & mantle drapes (down face masked out so zero floating bottom bar!)
  rotBox('thatch_f', 'body', [0, 9.5, -7.3], [14, 11, 1], [-8, 0, 0], strawFrond, { mask: shag(3, 5) }),
  rotBox('thatch_b', 'body', [0, 9.5, 7.3], [14, 11, 1], [10, 0, 0], strawFrond, { mask: shag(3, 8) }),
  rotBox('thatch_l', 'body', [-7.7, 10, 0], [1, 11, 13], [0, 0, 10], strawFrond, { mask: shag(3, 11) }),
  rotBox('thatch_r', 'body', [7.7, 10, 0], [1, 11, 13], [0, 0, -10], strawFrond, { mask: shag(3, 14) }),
  // upper capelet straw fronds flaring down over shoulders & crown tufts
  rotBox('shawl_b', 'body', [0, 17, 6.2], [13, 8, 1], [22, 0, 0], strawFrond, { mask: shag(2, 17) }),
  rotBox('shawl_l', 'body', [-6.6, 17.5, 0], [1, 7, 11], [0, 0, 22], strawFrond, { mask: shag(2, 19) }),
  rotBox('shawl_r', 'body', [6.6, 17.5, 0], [1, 7, 11], [0, 0, -22], strawFrond, { mask: shag(2, 21) }),
  rotBox('crown_tuft_a', 'body', [-1.5, 23.2, -0.5], [3, 3, 2], [12, 0, -18], strawFrond, { mask: crownTuft(1, 3) }),
  rotBox('crown_tuft_b', 'body', [1.5, 23.2, 0.5], [3, 3, 2], [-14, 0, 16], strawFrond, { mask: crownTuft(1, 7) }),
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 15, -6.5],
    cubes: [
      // carved pale birch-bark/bone tribal mask nestled cleanly into the front straw hood
      B([-3.5, 12, -8.8], [7, 7, 2], barkMask, { detail: { north: maskDetail } }),
      B([-2.5, 10.5, -8.5], [5, 2, 2], barkMask),                            // tapered mask chin
      B([-4, 18.5, -9.2], [8, 1, 2], barkMask, { inflate: 0.02 }),           // carved mask brow rim
    ],
  },
  // overhanging golden straw brow-fronds sheltering the top of the tribal mask
  rotBox('hood_brow', 'head', [0, 20.2, -7.8], [10, 3, 4], [20, 0, 0], strawFrond, { mask: shag(1, 23) }),
  ...arms,
  ...weaponBones,
  ...legs,
];

module.exports = { kin_follower: { render: 'cutout', bones } };
