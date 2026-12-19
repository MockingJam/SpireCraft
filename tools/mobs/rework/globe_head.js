// Globe Head — Glory Normal rework (issue #64 / #63).
// STS2 design: a tall, eerie electromagnetic laboratory technician standing straight (NOT a skinny rectangle) —
// wearing a folded cream lab shirt with collar, a heavy long dark forest-green rubberized apron down past the
// knees with front tool pocket & stitched leather belt, dark trousers & insulated rubber boots at y = 0, long
// reaching arms ending in HUGE ribbed grey high-voltage gauntlets with brass wrist cuffs, a ribbed accordion
// metallic insulator neck with copper shoulder cables, and a BIG translucent cobalt-cyan glass plasma globe
// head crackling inside with a glowing violet-white Tesla core and jagged white lightning arcs!
//
// Bone tree (SpireMobModel.scripted uses body, head, arm_l/r, leg_l/r):
//   body (0, 18, 0)         — dark trousers pelvis, cream shirt torso, heavy forest-green apron, belt & copper cables
//   ├─ head (0, 35, 0)      — ribbed steel accordion insulator neck + brass flange + translucent plasma globe + arcs!
//   ├─ arm_l / arm_r (±7.5, 33, 0) — long lab-shirt sleeves -> HUGE ribbed grey insulated gauntlets + brass cuffs
//   └─ leg_l / leg_r (±3, 18, 0)   — dark trousers + heavy insulated black rubber lab boots grounded at y = 0
const { S, pat, glow, all, spots, shine, plate, folds, stitched, B, rotBox } = require('../kit2');

const labShirt = pat(S('#faf0d8', '#e6d8b6', '#cbb992', '#a89670'), folds(4));
const apronGreen = pat(
  S('#7aa274', '#5c845a', '#446846', '#304e34', '#203824'),
  all(folds(5), (f, x, y, w, h) => (f !== 'up' && f !== 'down' && y >= h - 2 ? 0.65 : 0)),
);
const trousers = pat(S('#525864', '#3c404a', '#2a2d35', '#1b1d22'), folds(4));
const rubberBoot = pat(S('#484c54', '#32353c', '#202228', '#14151a'), shine(0.65, 0.3));
// Oversized ribbed insulated high-voltage gauntlets
const gloveRib = pat(
  S('#dce2ec', '#b6beca', '#8e96a4', '#68707e', '#484f5c'),
  all(
    (f, x, y) => (f !== 'up' && f !== 'down' ? (y % 3 === 0 ? 0.9 : y % 3 === 1 ? -0.55 : 0) : 0),
    shine(0.75, 0.28),
  ),
);
const neckSteel = pat(
  S('#e8eef6', '#c0c8d4', '#949daa', '#6a7280', '#484f5c'),
  (f, x, y) => (f !== 'up' && f !== 'down' ? (y % 2 === 0 ? -0.7 : 0.7) : 0),
);
const brass = pat(S('#fff0a8', '#e6be58', '#bc9034', '#8a641e'), plate({ rows: 0, rivet: true, rim: true }));
const copper = pat(S('#f4aa78', '#d28452', '#a86034', '#7a421e'), shine(0.95, 0.3));
const leather = pat(S('#8c5e3c', '#6e462a', '#50321c', '#362010'), stitched);

// Translucent cobalt-cyan glass plasma globe shell (alpha 126 so inner Tesla core & lightning glow vividly through!)
const glassShell = {
  ramp: ['#d4f0ff', '#86ccff', '#4290e6', '#245cb8', '#163882'],
  smooth: true,
  alpha: 126,
  pattern: all(
    shine(1.2, 0.28),
    spots('#a4dcff', { cell: 5, r: 1.5, seed: 4, amount: 0.45 }),
  ),
};
// Glowing inner Tesla plasma core & jagged lightning arcs!
const plasmaCore = glow(S('#ffffff', '#e4d8ff', '#a88cff', '#6652e8'));
const lightningArc = glow(S('#ffffff', '#d8f4ff', '#80d8ff'));

// Articulated legs + heavy insulated rubber boots grounded cleanly at y = 0
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 3.2;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 18, 0],
      cubes: [
        B([lx - 2, 10, -2.5], [4, 8, 5], trousers),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 10, 0],
      cubes: [
        B([lx - 2, 4, -2.5], [4, 6, 5], trousers, { inflate: -0.05 }),
        B([lx - 2.5, 0, -4.5], [5, 4, 8], rubberBoot),   // chunky insulated rubber lab boots
        B([lx - 2.5, 3.5, -3], [5, 1, 6], brass, { inflate: 0.08 }),
      ],
    },
  ];
});

// Long reaching technician arms ending in HUGE ribbed grey insulated high-voltage gauntlets!
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
  const ax = s * 8;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [ax, 33, 0],
      rot: [-10, 0, s * -6],
      cubes: [
        B([ax - 2, 24, -2], [4, 10, 4], labShirt),
        B([ax - 2.5, 31, -2.5], [5, 3, 5], apronGreen, { inflate: 0.08 }), // shoulder strap trim
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [ax, 24, 0],
      rot: [-16, 0, 0],
      cubes: [
        B([ax - 2, 17, -2], [4, 7, 4], labShirt, { inflate: -0.05 }),
        // Brass insulated gauntlet cuff collar
        B([ax - 3, 15, -3], [6, 2, 6], brass),
        // HUGE oversized ribbed high-voltage gauntlet fist!
        B([ax - 3.5, 8, -3.5], [7, 7, 7], gloveRib),
        B([ax - 2.5, 6.5, -3], [5, 2, 5], rubberBoot),   // insulated knuckle finger guard
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 18, 0],
    cubes: [
      // Dark trouser pelvis
      B([-5.5, 17, -3.5], [11, 4, 7], trousers),
      // Tailored cream lab-shirt waist & broad shoulders
      B([-5.5, 21, -3.5], [11, 5, 7], labShirt),
      B([-6.5, 26, -4], [13, 9, 8], labShirt),
      // Heavy rubberized dark-green technician's apron draping from chest bib down to calves!
      B([-5, 25, -4.7], [10, 9, 1], apronGreen),         // apron chest bib
      B([-5.5, 21, -4.8], [11, 4, 1], apronGreen),       // apron waist panel
      B([-6, 6, -4.9], [12, 15, 1], apronGreen),         // long lower apron front flap
      // Front apron tool pocket & brass rivets
      B([-3.5, 16, -5.6], [7, 4, 1], apronGreen, {
        detail: { north: (x, y) => (y === 0 && (x === 0 || x === 6) ? '#fff0a8' : y === 0 ? '#203824' : null) },
      }),
      // Apron neck straps (flush atop shoulders y=35..36) & waist leather belt with brass buckle (proud at z=-5.1)
      B([-4.5, 35, -4.5], [1, 1, 9], apronGreen),
      B([3.5, 35, -4.5], [1, 1, 9], apronGreen),
      B([-5.5, 20.5, -3.5], [11, 2, 7], leather, { inflate: 0.35 }),
      B([-1.5, 20.5, -5.2], [3, 2, 1], brass),
      // Rear copper battery pack & dual power conduits feeding the plasma globe (clear of apron straps!)
      B([-4, 24, 4], [8, 9, 3], brass),
      B([-2.5, 26, 7], [5, 5, 1], copper),
      B([-5.6, 33, 3.5], [1, 4, 2], copper),
      B([4.6, 33, 3.5], [1, 4, 2], copper),
    ],
  },
  // Ribbed accordion metal insulator neck + brass collar + HUGE translucent crackling plasma globe head!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 35, 0],
    cubes: [
      // Ribbed steel accordion insulator neck (tilted forward slightly via stepped offsets!)
      B([-2, 35, -2], [4, 2, 4], neckSteel),
      B([-2, 37, -2.5], [4, 2, 4], neckSteel),
      B([-2, 39, -3], [4, 2, 4], neckSteel),
      // Heavy riveted brass plasma-globe base collar flange (y=41..44)
      B([-3.5, 41, -4.5], [7, 2, 7], brass),
      B([-2.5, 43, -3.5], [5, 1, 5], copper),
    ],
  },
  // THE ANCHOR: Glowing inner Tesla plasma core + jagged crackling lightning bolts inside a translucent glass globe!
  {
    name: 'globe',
    parent: 'head',
    pivot: [0, 50, -1],
    cubes: [
      // Glowing central violet-white Tesla electrode sphere (inset cleanly >= 2px inside glass shell!)
      B([-2, 48, -3], [4, 4, 4], plasmaCore),
      // Outer flush-cap translucent cobalt-cyan glass sphere sitting flush above copper collar at y=44!
      B([-5, 45, -6], [10, 10, 10], glassShell),
      B([-4, 55, -5], [8, 1, 8], glassShell),
      B([-4, 44, -5], [8, 1, 8], glassShell),
      B([-4, 46, -7], [8, 8, 1], glassShell),
      B([-4, 46, 4], [8, 8, 1], glassShell),
      B([-6, 46, -5], [1, 8, 8], glassShell),
      B([5, 46, -5], [1, 8, 8], glassShell),
      // Small brass crown discharge finial atop the glass sphere
      B([-1.5, 56, -2.5], [3, 1, 3], brass),
      B([-0.5, 57, -1.5], [1, 2, 1], copper),
    ],
  },
  // Crackling glowing white-cyan plasma lightning tendrils radiating vividly from the central Tesla core!
  rotBox('bolt_0', 'globe', [-2.0, 51.8, -4.0], [1, 5, 1], [-38, 15, -34], lightningArc),
  rotBox('bolt_1', 'globe', [2.2, 51.2, -3.8], [1, 5, 1], [-28, -20, 42], lightningArc),
  rotBox('bolt_2', 'globe', [0.4, 47.6, -4.4], [1, 5, 1], [48, 0, -24], lightningArc),
  rotBox('bolt_3', 'globe', [-2.4, 49.2, 1.0], [1, 5, 1], [32, 24, -44], lightningArc),
  ...arms,
  ...legs,
];

module.exports = { globe_head: { render: 'translucent', glow: true, bones } };
