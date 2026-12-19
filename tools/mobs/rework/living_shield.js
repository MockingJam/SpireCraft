// Living Shield — Glory Normal rework (issue #64 / #63).
// STS2 design: a stout, solid patina-teal tin-plate guardian automaton — cylindrical tin-can helm with rolled
// dark-iron rim, hinged domed lid, coiled aerial topped with a glowing yellow beacon bulb, and two big glowing
// round yellow eyes peering from a shadowed visor recess; barrel teal-plate breastplate crossed by stitched
// leather harness straps with a riveted brass center buckle; dark-iron mechanical joints, riveted pauldrons &
// big stomper boots grounded at y = 0; and carrying a MASSIVE curved timber-and-hammered-copper tower shield
// bristling with embedded crimson-fletched arrows!
//
// Bone tree (SpireMobModel.scripted uses body, head, arm_l/r, leg_l/r; shield rides arm_l_low):
//   body (0, 19, 0)         — stout tin-plate waist/pelvis, riveted barrel chest, crossed leather harness, brass buckle
//   ├─ head (0, 35, 0)      — tin-can helm, dark-iron rolled rim, glowing yellow eyes, hinged lid, glowing aerial bulb
//   ├─ arm_l (-9.5, 33, 0)  — pauldron, bicep -> arm_l_low -> shield (towering curved wooden tower shield + 4 arrows!)
//   ├─ arm_r (9.5, 33, 0)   — pauldron, bicep -> arm_r_low (heavy armored gauntlet fist)
//   └─ leg_l / leg_r (±4, 19, 0) — jointed thighs -> leg_*_low (riveted knee cops, armored greaves, tin boots at y=0)
const { S, pat, glow, all, shine, plate, stitched, B, rotBox } = require('../kit2');

// Weathered patina-teal hammered tin-plate armor
const tealPlate = pat(
  S('#cef2da', '#a2d2b6', '#7ab094', '#568c72', '#3a6852'),
  plate({ rows: 4, rivet: true, rim: true, shineAt: 0.28 }),
);
const tealSmooth = pat(
  S('#d4f6df', '#a8d8bc', '#80b69a', '#5a9076', '#3d6c56'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.3 }),
);
const darkJoint = pat(
  S('#667670', '#4a5854', '#343f3c', '#222a28'),
  shine(0.7, 0.3),
);
const leather = pat(S('#a47044', '#845632', '#643e22', '#462a16'), stitched);
const brass = pat(S('#fff0a8', '#e6be56', '#bc9032', '#8a641e'), plate({ rows: 0, rivet: true, rim: true }));
const copperBand = pat(S('#f0ae76', '#ce8650', '#a66436', '#7a4420'), plate({ rows: 0, rivet: true, rim: true }));
// Weathered timber planks with vertical board seams & horizontal grain rings for the huge tower shield
const shieldPlank = pat(
  S('#d69e62', '#b8824a', '#966636', '#724a24', '#523418'),
  all(
    shine(0.55, 0.35),
    (f, x, y, w) => {
      if (f === 'up' || f === 'down') return 0;
      if (x === 0 || x === w - 1 || x === Math.floor(w / 2)) return 0.95; // crisp plank seam joints
      if (y % 7 === 0) return -0.35;
      return 0;
    },
  ),
);
const arrowShaft = S('#f2ead8', '#d6cab4', '#b0a28c');
const arrowFletch = S('#f4624c', '#d24030', '#a22a20');
const eyeGlow = glow(S('#ffffff', '#fff8a8', '#ffdc38', '#e0a214'));

// Tin-can visor recess on 9x7 head north face (frames glowing eyes cleanly)
const tinFace = (x, y, w) => {
  if (y >= 2 && y <= 4 && x >= 1 && x <= w - 2) return '#1a2824';
  if (y === 6 && x >= 2 && x <= w - 3 && x % 2 === 0) return '#263632'; // tin grill vents
  return null;
};

// Stout articulated legs planted firmly at y = 0
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 4;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 18.5, 0],
      cubes: [
        B([lx - 2, 16, -2], [4, 3, 4], darkJoint),
        B([lx - 2.5, 10, -2.5], [5, 6, 5], tealSmooth),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 10, 0],
      cubes: [
        B([lx - 2, 9, -2], [4, 2, 4], darkJoint),
        B([lx - 3, 8.5, -3.4], [6, 3, 1], brass),        // riveted brass knee guard
        B([lx - 2.5, 3, -2.5], [5, 6, 5], tealPlate),
        // Heavy riveted tin sabaton boots resting flat at y = 0
        B([lx - 3, 0, -4.5], [6, 3, 8], tealSmooth),
        B([lx - 3, 0, -5.5], [6, 2, 1], brass),          // armored toe cap
      ],
    },
  ];
});

// Embedded arrows sticking out at dramatic angles from the towering curved shield!
const embeddedArrows = [
  ['arr_0', [-13, 24, -10], [8, 12, -16]],
  ['arr_1', [-13, 16, -13], [-10, -8, -22]],
  ['arr_2', [-12.5, 29, -7], [14, -15, -10]],
  ['arr_3', [-13, 10, -9], [-6, 18, -14]],
].flatMap(([n, c, r]) => [
  rotBox(n, 'shield', c, [5, 1, 1], r, arrowShaft),
  rotBox(n + '_f', n, [c[0] - 2.6, c[1], c[2]], [2, 3, 0], [0, 0, 0], arrowFletch),
]);

const bones = [
  {
    name: 'body',
    pivot: [0, 19, 0],
    cubes: [
      // Dark-iron hip axle + stout riveted teal waist
      B([-5.5, 17, -3.5], [11, 3, 7], darkJoint),
      B([-5.5, 20, -4], [11, 4, 8], tealSmooth),
      // Riveted waist belt
      B([-5.5, 20.5, -4], [11, 2, 8], leather, { inflate: 0.25 }),
      // Broad solid tin-plate barrel chest (14x10x9)
      B([-7, 24, -4.5], [14, 10, 9], tealPlate),
      // Crisscrossed stitched leather harness straps over chest & shoulders (y=24.4..33.4 clear of chest top/bottom)
      B([-5.5, 24.4, -5.2], [2, 9, 1], leather),
      B([3.5, 24.4, -5.2], [2, 9, 1], leather),
      B([-5.5, 24.4, 4.2], [2, 9, 1], leather),
      B([3.5, 24.4, 4.2], [2, 9, 1], leather),
      B([-5.5, 34, -4.5], [2, 1, 9], leather),
      B([3.5, 34, -4.5], [2, 1, 9], leather),
      // Central riveted brass harness medallion plate on chest
      B([-2.5, 27, -5.6], [5, 4, 1], brass),
      // Tin-can neck collar + cylindrical iron neck
      B([-3, 34, -3], [6, 2, 6], darkJoint),
    ],
  },
  // Iconic Tin-Can Helm Head with hinged domed lid, glowing beacon aerial & luminous yellow eyes!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 36, 0],
    cubes: [
      // Cylindrical-feel tiered tin-can head (9x8x9)
      B([-4.5, 36, -4.5], [9, 8, 9], tealSmooth, { detail: { north: tinFace } }),
      // Rolled dark-iron rim around base & crown of tin can
      B([-4.5, 36, -4.5], [9, 1, 9], darkJoint, { inflate: 0.3 }),
      B([-4.5, 43.2, -4.5], [9, 1, 9], darkJoint, { inflate: 0.35 }),
      // Domed hinged tin lid perched cleanly on top
      B([-3.5, 44.5, -3.5], [7, 1, 7], tealSmooth),
      B([-2, 45.5, -2], [4, 1, 4], copperBand),
      // Coiled spring aerial mast + glowing yellow beacon bulb!
      B([-0.5, 46.5, -0.5], [1, 4, 1], darkJoint),
      B([-1, 48, -1], [2, 1, 2], brass),
      B([-1, 50.5, -1], [2, 2, 2], eyeGlow),
      // Two big round glowing yellow eyes set cleanly inside the dark visor cavity (z = -4.8)
      B([-3.5, 39.5, -4.8], [2, 2, 0], eyeGlow),
      B([1.5, 39.5, -4.8], [2, 2, 0], eyeGlow),
    ],
  },
  // LEFT ARM + MASSIVE CURVED TOWERING WOOD-AND-COPPER TOWER SHIELD (THE VISUAL ANCHOR!)
  {
    name: 'arm_l',
    parent: 'body',
    pivot: [-9.5, 32.5, 0],
    rot: [-18, 0, 8],
    cubes: [
      B([-11.5, 30, -3], [5, 5, 6], tealSmooth),         // riveted shoulder pauldron
      B([-11, 29, -2.5], [4, 1, 5], brass, { inflate: 0.1 }),
      B([-10.5, 24, -2], [3, 6, 4], darkJoint),
      B([-11, 24.5, -2.5], [4, 4, 5], tealSmooth),
    ],
  },
  {
    name: 'arm_l_low',
    parent: 'arm_l',
    pivot: [-9, 24, 0],
    rot: [-20, 0, 0],
    cubes: [
      B([-11, 17, -2.5], [4, 7, 5], tealPlate, { inflate: -0.05 }),
      B([-10.5, 14, -2], [3, 3, 4], darkJoint),
    ],
  },
  // Towering Curved Timber-and-Hammered-Copper Tower Shield (counter-rotated upright in front like a fortress wall!)
  {
    name: 'shield',
    parent: 'arm_l_low',
    pivot: [-11.5, 17, -8],
    rot: [34, 16, -6],
    cubes: [
      // Central timber plank tower core (height 30 px: towers from ankle to above helm!)
      B([-11.5, 3, -13], [2, 30, 8], shieldPlank),
      // Riveted hammered-copper horizontal binding bands (inflated 0.08 to wrap cleanly outside planks)
      B([-12, 7, -13], [1, 2, 8], copperBand, { inflate: 0.08 }),
      B([-12, 17, -13], [1, 2, 8], copperBand, { inflate: 0.08 }),
      B([-12, 28, -13], [1, 2, 8], copperBand, { inflate: 0.08 }),
      B([-12.5, 16, -10.5], [1, 4, 3], brass),           // central shield boss
      // Top & bottom iron edge caps (flush above & below plank ends)
      B([-11.8, 33, -13], [2, 1, 8], darkJoint),
      B([-11.8, 2, -13], [2, 1, 8], darkJoint),
      // Leather arm-grip straps on inner shield face
      B([-9.5, 15, -10], [1, 6, 2], leather),
    ],
  },
  // Curved forward & rear shield wings (tilted inward around Y for genuine curved tower-shield silhouette!)
  rotBox('shield_wing_f', 'shield', [-9.8, 18, -15.5], [2, 29, 5], [0, -24, 0], shieldPlank, { inflate: -0.04 }),
  rotBox('shield_wing_b', 'shield', [-9.8, 18, -2.5], [2, 29, 5], [0, 24, 0], shieldPlank, { inflate: -0.04 }),
  rotBox('shield_band_f', 'shield_wing_f', [-10.6, 18, -15.5], [1, 2, 5], [0, 0, 0], copperBand, { inflate: 0.06 }),
  rotBox('shield_band_b', 'shield_wing_b', [-10.6, 18, -2.5], [1, 2, 5], [0, 0, 0], copperBand, { inflate: 0.06 }),
  ...embeddedArrows,

  // RIGHT ARM: sturdy riveted tin-plate arm & heavy brass-knuckled gauntlet
  {
    name: 'arm_r',
    parent: 'body',
    pivot: [9.5, 32.5, 0],
    rot: [-12, 0, -10],
    cubes: [
      B([6.5, 30, -3], [5, 5, 6], tealSmooth),
      B([7, 29, -2.5], [4, 1, 5], brass, { inflate: 0.1 }),
      B([7.5, 24, -2], [3, 6, 4], darkJoint),
      B([7, 24.5, -2.5], [4, 4, 5], tealSmooth),
    ],
  },
  {
    name: 'arm_r_low',
    parent: 'arm_r',
    pivot: [9, 24, 0],
    rot: [-18, 0, 0],
    cubes: [
      B([7, 17, -2.5], [4, 7, 5], tealPlate, { inflate: -0.05 }),
      B([7, 13, -2.5], [4, 4, 5], darkJoint),
      B([7.5, 13.5, -3], [3, 2, 1], brass),
    ],
  },
  ...legs,
];

module.exports = { living_shield: { render: 'cutout', glow: true, bones } };
