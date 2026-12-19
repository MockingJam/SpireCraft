// Slimed Berserker — Glory Normal rework (issue #64 / #63).
// STS2 design: a massive, wide, low hulking turquoise-cyan translucent slime monster resting in a glossy
// undulating slime puddle base — enclosing a clearly visible shadowy half-dissolved berserker figure inside
// (horned skull/helm with eerie pale eye glints, dark shoulder armor & ribcage suspended inside the gel),
// spotted with soft deep-teal internal pockmarks and luminous pale surface bubbles, with heavy sculpted
// berserker slime-club arms reaching forward & outward plus wild oozing slime splash-tendrils!
//
// Size target (sizes.js): STS2 [335, 621] -> very wide low hulking ratio (H:W ~ 0.54 -> ~20px tall x ~37px wide!).
// Bone tree (SpireMobModel.scripted uses body, head, arm_l, arm_r, tent_0..3):
//   body (0, 7, 0)         — wide glossy translucent teal ooze mound + suspended shadowy inner berserker torso + bubbles
//   ├─ head (0, 16, -2.5)  — hunched slime dome head housing inner horned berserker skull + ominous sunken slime eyes
//   ├─ arm_l / arm_r (±13, 9, -4) — massive hulking swinging slime berserker club-fists!
//   └─ tent_0..3           — 4 arching dynamic oozing slime tendrils / splashes rising from back & flanks
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');

// Luminous wet translucent turquoise-aqua slime shell with soft deep-teal pockmarks & bright pale bubbles
const slimeGel = {
  ramp: ['#d4fffb', '#96eee8', '#62d0ca', '#3ea8a6', '#267c7e'],
  smooth: true,
  alpha: 196,
  pattern: all(
    shine(1.1, 0.28),
    spots('#1e6468', { cell: 7, r: 2.2, seed: 11, amount: 0.65 }),
    spots('#f0fffe', { cell: 6, r: 0.9, seed: 23, amount: 0.78 }),
  ),
};
const slimeDrip = {
  ramp: ['#b8faf4', '#7ce0da', '#4cb8b4', '#2e8c8c'],
  smooth: true,
  alpha: 210,
  pattern: shine(0.95, 0.3),
};
// Suspended opaque shadowy absorbed berserker figure visible RIGHT THROUGH the translucent teal gel!
const innerShadow = pat(S('#2c5256', '#1e3c40', '#142a2e', '#0c1c20'), shine(0.4, 0.3));
const innerBone = S('#bce0dc', '#8eb6b4', '#668c8c', '#48686a');
const bubbleMat = S('#f4ffff', '#cef8f6', '#9ae4e4');

// Ominous sunken slime-berserker face detail on 8x5 outer head north face
const slimeFace = (x, y, w) => {
  if (y === 1 && (x === 1 || x === 2 || x === w - 2 || x === w - 3)) return (x === 1 || x === w - 3) ? '#e8ffff' : '#0e363a';
  if (y === 3 && x >= 2 && x <= w - 3) return x % 2 === 0 ? '#0c2c30' : '#184a4e';
  return null;
};

// Inner dissolved berserker skull eyes glowing faintly through the jelly (4x4 face)
const innerSkullEyes = (x, y) => {
  if (y === 1 && (x === 0 || x === 3)) return '#e4fff8';
  if (y === 3 && (x === 1 || x === 2)) return '#081416';
  return null;
};

const bones = [
  {
    name: 'body',
    pivot: [0, 7, 0],
    cubes: [
      // Wide lobed translucent slime puddle skirt resting cleanly on y = 0 (28x2x18 -> spans huge footprint!)
      B([-14, 0, -9], [28, 2, 18], slimeDrip),
      B([-15, 0, -5], [1, 1, 10], slimeDrip),
      B([14, 0, -5], [1, 1, 10], slimeDrip),
      B([-9, 0, -10], [18, 1, 1], slimeDrip),
      B([-9, 0, 9], [18, 1, 1], slimeDrip),
      // Massive wide lower slime mound body (24x6x14)
      B([-12, 2, -7], [24, 6, 14], slimeGel),
      // Broad hunched mid-torso slime dome (18x5x11)
      B([-9, 8, -5.5], [18, 5, 11], slimeGel),
      // Upper shoulder hump (12x3x8)
      B([-6, 13, -4], [12, 3, 8], slimeGel),

      // SUSPENDED INNER ABSORBED BERSERKER SILHOUETTE (inset >= 2px from every shell wall -> ZERO Z-fighting!)
      B([-4.5, 3.5, -2.5], [9, 8, 5], innerShadow),      // shadowy hulking berserker torso
      B([-3.5, 6.5, -3], [7, 1, 1], innerBone),          // ghostly rib 1
      B([-3.5, 8.5, -3], [7, 1, 1], innerBone),          // ghostly rib 2
      B([-7, 9, -2], [3, 3, 4], innerShadow),            // trapped left pauldron
      B([4, 9, -2], [3, 3, 4], innerShadow),             // trapped right pauldron
      // Suspended pale air bubbles trapped inside the translucent jelly!
      B([-9.5, 4.5, -3.5], [2, 2, 2], bubbleMat),
      B([7.5, 5.5, 2], [2, 2, 2], bubbleMat),
      B([-5, 10, 2.5], [1, 1, 1], bubbleMat),
      B([4.5, 3.5, -4], [1, 1, 1], bubbleMat),
    ],
  },
  // Hunched slime head dome housing the shadowed inner horned berserker skull!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 15.5, -2.5],
    cubes: [
      // Outer translucent slime cowl/head dome (9x6x8)
      B([-4.5, 15.5, -6.5], [9, 6, 8], slimeGel, { detail: { north: slimeFace } }),
      B([-3.5, 21.5, -5.5], [7, 1, 6], slimeDrip),
      // Inner suspended berserker skull peeking ominously through the translucent slime (horns clear of y=21.5!)
      B([-2, 16.5, -4.5], [4, 4, 4], innerBone, { detail: { north: innerSkullEyes } }),
      B([-3, 19.2, -3], [1, 2, 1], innerShadow),         // inner left helm horn
      B([2, 19.2, -3], [1, 2, 1], innerShadow),          // inner right helm horn
    ],
  },
  // MASSIVE hulking swinging slime berserker club-arms (animated by arm_l / arm_r on SLAM & CALL!)
  ...[['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
    const ax = s * 12;
    return [
      {
        name: n,
        parent: 'body',
        pivot: [ax, 9.5, -2],
        rot: [-22, s * -16, s * -20],
        cubes: [
          // Thick oozing shoulder/bicep mass (stacked flush above heavy club fist at y=6.5!)
          B([s < 0 ? -17 : 12, 6.5, -4.5], [5, 6, 5], slimeGel),
          // Trapped inner berserker arm bone inside the slime arm
          B([s < 0 ? -15.5 : 13.5, 7, -3], [2, 4, 2], innerShadow),
          // Giant heavy club-like slime fist ready to smash (flush below bicep at y=1.5..6.5!)
          B([s < 0 ? -18.5 : 12.5, 1.5, -5.5], [6, 5, 6], slimeDrip),
          B([s < 0 ? -17 : 14, 0.5, -4], [3, 1, 3], slimeDrip),
        ],
      },
    ];
  }),
  // 4 Wild arching secondary slime splash-tendrils rising off the back & flanks (animated as tent_0..3!)
  ...[
    [-10, 10, 4, -22, -36],
    [10, 10, 4, -22, 36],
    [-4.5, 14, 3.5, -32, -16],
    [4.5, 14, 3.5, -32, 16],
  ].flatMap(([x, y, z, rx, rz], i) => [
    {
      name: 'tent_' + i,
      parent: 'body',
      pivot: [x, y, z],
      rot: [rx, 0, rz],
      cubes: [
        B([x - 1.5, y, z - 1.5], [3, 6, 3], slimeGel),
      ],
    },
    {
      name: 'tent_' + i + '_tip',
      parent: 'tent_' + i,
      pivot: [x, y + 6, z],
      rot: [rx * 0.8, 0, rz * 0.5],
      cubes: [
        B([x - 1, y + 6, z - 1], [2, 5, 2], slimeDrip),
        B([x - 0.5, y + 11, z - 0.5], [1, 2, 1], bubbleMat),
      ],
    },
  ]),
];

module.exports = { slimed_berserker: { render: 'translucent', bones } };
