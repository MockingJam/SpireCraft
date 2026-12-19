// Axe Raider (Ruby Raider - Axe), Act 1 Overgrowth rework (issue #64 / #63).
// STS2 design: a squat, broad vanguard in spiked verdigris/teal plate armor with oversized spiked pauldrons,
// a visored spiked battle-helm with glowing yellow-green eyes, crimson Ruby Raider tabard & sash,
// a heavy riveted kite shield on the left arm, and a thick double-bladed battle-axe in the right hand.
//
// Bone tree (SCRIPTED animation uses body, head, arm_l, arm_r, leg_l, leg_r; plus _low, shield, weapon):
//   body (0,10,0) upright — pelvis + teal faulds + crimson tabard + leather waist + riveted teal breastplate
//   ├─ head (0,22,0)      — visored spiked teal helm with glowing eyes & 3 angled spikes
//   ├─ arm_l (-8.5,20.5,0) — spiked tiered pauldron → arm_l_low → shield (solid riveted teal/crimson kite shield)
//   ├─ arm_r (8.5,20.5,0)  — spiked tiered pauldron → arm_r_low → weapon (solid double-bladed battle-axe)
//   └─ leg_l / leg_r (±3.5,10,0) — squat armored legs → leg_*_low (greaves, knee cops, armored sabatons)
//
// Anti z-fighting: outer armor trims, tabard, visor brow, and shield boss use inflate 0.02..0.05 or clean depth offsets.
const { S, pat, all, shine, plate, mail, folds, stitched, B, rotBox } = require('../kit2');

// --- Smooth materials
const tealPlate = pat(
  S('#a8d6cc', '#82b5ab', '#61928a', '#46706b', '#30504e'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.28 }),
);
const tealDark = pat(
  S('#7aa8a0', '#5c8882', '#436966', '#2e4d4c'),
  plate({ rows: 0, rivet: false, rim: true, shineAt: 0.3 }),
);
const steelBlade = pat(
  S('#f4f8fc', '#d2dae6', '#a4b0c0', '#778396', '#525c6c'),
  all(shine(1.3, 0.25), (f, x, y, w) => (f === 'east' || f === 'west' ? (x === 0 || x === w - 1 ? -0.9 : 0) : 0)),
);
const darkMail = pat(S('#586268', '#424b50', '#30373c', '#20262a'), mail);
const crimsonCloth = pat(S('#dc4a42', '#b83432', '#8f2426', '#66181c'), folds(3));
const rubyGem = pat(S('#ff7a82', '#e03646', '#a81c2c'), shine(1.4, 0.3));
const leather = pat(S('#8c5d3a', '#6e462b', '#52331f', '#3a2215'), stitched);
const woodHaft = pat(S('#a27046', '#825634', '#623f24', '#462c18'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 4 === 0 ? 0.55 : 0));
const brass = pat(S('#ffe488', '#e4bc52', '#be9230', '#8f681c'), shine(1.0, 0.3));

// --- Visored helm face (8 x 7 north face): deep shadow visor slit, fierce 2x2 glowing yellow-green eyes, riveted bevor
const visorFace = (x, y, w) => {
  if ((y === 2 || y === 3) && x >= 1 && x <= w - 2) {
    if ((x === 1 || x === 2) && y === 2) return x === 1 ? '#f4ffaa' : '#c6f058';
    if ((x === 1 || x === 2) && y === 3) return x === 1 ? '#a4dc38' : '#d8f870';
    if ((x === 5 || x === 6) && y === 2) return x === 6 ? '#f4ffaa' : '#c6f058';
    if ((x === 5 || x === 6) && y === 3) return x === 6 ? '#a4dc38' : '#d8f870';
    if (x === 3 || x === 4) return '#385856';
    return '#101a1a';
  }
  if (y === 1 && x >= 1 && x <= w - 2) return '#2c4846';
  if (y === 5 && (x === 2 || x === 5)) return '#182626';
  if (y === 5 && (x === 1 || x === 6)) return '#e4bc52';
  return null;
};

// --- Squat sturdy legs (feet at y = 0)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 3.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 10, 0],
      rot: [0, 0, s * -6],
      cubes: [
        B([lx - 2, 5, -2], [4, 5, 4], darkMail),
        B([lx - 2.5, 6.5, -2.5], [5, 3, 5], tealPlate, { inflate: 0.02 }),   // armored thigh cuisse
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 5.5, 0],
      rot: [0, 0, s * 6],
      cubes: [
        B([lx - 2, 2, -2], [4, 4, 4], tealPlate),
        B([lx - 2, 4.5, -2.8], [4, 2, 1], brass, { inflate: 0.02 }),         // knee guard
        B([lx - 2, 0, -4], [4, 2, 6], tealDark),                             // armored sabaton
        B([lx - 2, 0, -4.4], [4, 1, 2], darkMail, { inflate: 0.02 }),        // toe plate
      ],
    },
  ];
});

// --- Heavy kite shield (solid 1px-thick layered teal plate with brass border & crimson/ruby central boss)
const shieldBone = {
  name: 'shield',
  parent: 'arm_l_low',
  pivot: [-10.5, 11, -1.5],
  rot: [16, -22, 0],
  cubes: [
    B([-11.5, 10, -5.5], [1, 7, 8], tealPlate),                              // broad upper kite body
    B([-11.5, 6, -4.5], [1, 4, 6], tealPlate),                               // mid taper
    B([-11.5, 3, -3.5], [1, 3, 4], tealDark),                                // lower point
    B([-11.5, 16.5, -5.5], [1, 1, 8], brass, { inflate: 0.04 }),             // top brass rim
    B([-12.1, 11.5, -3], [1, 4, 3], crimsonCloth),                           // crimson heraldic inset
    B([-12.5, 12.5, -2.5], [1, 2, 2], brass),                                // central riveted boss
  ],
};

// --- Solid double-bladed battle-axe (parented to arm_r_low so STRIKE & SLAM swing it cleanly)
// Built from solid nested steel strips (no hollow masked box walls) so every angle has a crisp crescent edge!
const edgeSteel = pat(S('#ffffff', '#e8eef6', '#c6d0de', '#9aa6b8'), shine(1.4, 0.4));
const weaponBones = [
  {
    name: 'weapon',
    parent: 'arm_r_low',
    pivot: [8.5, 9, -1],
    rot: [55, 0, 14],
    cubes: [
      B([8, 2, -1.5], [1, 22, 1], woodHaft),                                 // sturdy haft
      B([7.5, 1, -2], [2, 2, 2], brass),                                     // heavy pommel
      B([7.5, 15, -2], [2, 4, 2], crimsonCloth),                             // crimson collar grip wrap
      B([7.5, 19, -2.5], [2, 4, 3], tealDark),                               // solid axe head socket
      B([8, 24, -1.5], [1, 3, 1], edgeSteel),                                // top thrusting finial spike
      // front bearded crescent blade (3 solid flared tiers, bright sharpened outer edge)
      B([8, 19, -4.5], [1, 4, 2], tealDark),                                 // inner blade web
      B([8, 17.5, -6.5], [1, 7, 2], steelBlade),                             // mid flare
      B([8, 16, -7.5], [1, 10, 1], edgeSteel),                               // razor outer arc
      // back crescent blade (slightly sleeker counterweight blade)
      B([8, 19, 0.5], [1, 4, 2], tealDark),
      B([8, 18, 2.5], [1, 6, 2], steelBlade),
      B([8, 17, 4.5], [1, 8, 1], edgeSteel),
    ],
  },
];

// --- Broad armored arms with oversized spiked teal pauldrons
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
  const ax = s * 8.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [ax, 20.5, 0],
      rot: [s < 0 ? -18 : -12, 0, s * -12],
      cubes: [
        B([ax - 2, 15, -2], [4, 6, 4], darkMail),
        B([ax - 3, 18.5, -3.5], [6, 4, 7], tealPlate, { inflate: 0.04 }),    // bulky pauldron
        B([ax - 3, 17.5, -3.5], [6, 1, 7], brass, { inflate: 0.06 }),        // gold pauldron trim
      ],
    },
    // angled upper pauldron shell + 2 crisp riveted spikes per shoulder
    rotBox(n + '_cap', n, [ax + s * 0.5, 22.5, 0], [7, 2, 7], [0, 0, s * 18], tealPlate),
    rotBox(n + '_sp1', n, [ax + s * 1.6, 25, 0], [1, 4, 1], [0, 0, s * 32], steelBlade),
    rotBox(n + '_sp2', n, [ax - s * 0.8, 24.5, 1.2], [1, 3, 1], [-18, 0, s * 10], steelBlade),
    {
      name: n + '_low',
      parent: n,
      pivot: [ax, 15.5, 0],
      rot: [s < 0 ? -24 : -28, 0, 0],
      cubes: [
        B([ax - 2, 10.5, -2], [4, 5, 4], tealPlate),                         // armored vambrace
        B([ax - 2, 7.5, -2], [4, 3, 4], tealDark),                           // plated gauntlet
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 10, 0],
    cubes: [
      // pelvis & armored faulds + crimson Ruby Raider tabard
      B([-5, 9, -3.5], [10, 3, 7], tealDark),
      B([-2.5, 4.5, -4], [5, 7, 1], crimsonCloth, { inflate: 0.02 }),        // front crimson tabard
      B([-2.5, 5.5, 3], [5, 6, 1], crimsonCloth, { inflate: 0.02 }),         // back crimson tabard
      // cinched waist with stitched leather belt & crimson sash
      B([-4.5, 12, -3], [9, 3, 6], leather),
      B([-5, 11.5, -3.6], [10, 2, 7], crimsonCloth, { inflate: 0.03 }),
      B([-1.5, 11.5, -4.2], [3, 2, 1], brass),                               // belt buckle
      // broad heavy teal breastplate + central ruby emblem
      B([-6.5, 15, -4], [13, 7, 8], tealPlate),
      B([-5.5, 16, -4.5], [11, 5, 1], tealPlate, { inflate: 0.02 }),         // raised sternum plate
      B([-1.5, 17.5, -5], [3, 3, 1], brass),                                 // ruby bezel
      B([-1, 18, -5.2], [2, 2, 1], rubyGem),                                 // ruby chest emblem
      B([-4.5, 21.5, -3.5], [9, 1, 7], brass, { inflate: 0.03 }),            // armored gorget rim
    ],
  },
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 22, 0],
    cubes: [
      B([-2, 21.5, -2], [4, 2, 4], darkMail),
      B([-4, 22.5, -4], [8, 7, 8], tealPlate, { detail: { north: visorFace } }),
      B([-4.5, 27, -4.5], [9, 2, 9], tealDark, { inflate: 0.02 }),           // visor brow ridge
      B([-3, 29.5, -3], [6, 1, 6], tealPlate),                               // helm dome
    ],
  },
  // 3 crisp angled helmet spikes with riveted sockets
  rotBox('helm_sp_c', 'head', [0, 31.5, -0.5], [1, 4, 1], [-12, 0, 0], steelBlade),
  rotBox('helm_sp_l', 'head', [-4.6, 28, -0.5], [1, 3, 1], [0, 0, -58], steelBlade),
  rotBox('helm_sp_r', 'head', [4.6, 28, -0.5], [1, 3, 1], [0, 0, 58], steelBlade),
  ...arms,
  shieldBone,
  ...weaponBones,
  ...legs,
];

module.exports = { axe_raider: { render: 'cutout', bones } };
