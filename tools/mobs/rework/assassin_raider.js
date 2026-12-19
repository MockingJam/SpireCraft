// Assassin Raider (Ruby Raider - Assassin), Act 1 Overgrowth rework (issue #64 / #63).
// STS2 design: a lean, agile duelist in pale burnished steel with a high flared collar, pointed cap/sallet helm,
// expressive eyes over a dark steel face-mask, long flowing cobalt-blue cape with ruby clasp, flared coat-tails,
// a solid steel rapier with gold basket hilt held poised forward, and a parrying dagger in the off-hand.
//
// Bone tree (SCRIPTED animation uses body, head, arm_l, arm_r, leg_l, leg_r, cape; plus _low, weapon, dagger):
//   body (0,14,0) upright — pelvis + split coat-tails + narrow waist + crimson sash + tailored cuirass + high collar
//   ├─ head (0,28,0)      — dark masked face with piercing amber eyes + angled pointed duelist cap/sallet
//   ├─ cape (0,27.5,3)    — flowing cobalt-blue cloak with folds & ragged hem
//   ├─ arm_l (-6.5,26.5,0) — pale steel pauldron → arm_l_low → dagger (parrying dagger)
//   ├─ arm_r (6.5,26.5,0)  — pale steel pauldron → arm_r_low → weapon (solid gold-hilted rapier)
//   └─ leg_l / leg_r (±2.5,14,0) — athletic thighs → leg_*_low (steel greaves, knee guards, pointed duelist boots)
//
// Anti z-fighting: outer sash, collar plates, coat-tails, and brim use inflate 0.02..0.05 or clean spacing.
const { S, pat, all, shine, plate, folds, stitched, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// --- Smooth materials
const paleSteel = pat(
  S('#eef3f9', '#cfd8e4', '#a7b4c6', '#7e8ca0', '#586476'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.26 }),
);
const steelDark = pat(
  S('#8d99ac', '#6b778a', '#4e586a', '#353d4c'),
  plate({ rows: 0, rivet: false, rim: true, shineAt: 0.3 }),
);
const rapierBlade = pat(S('#ffffff', '#e8f0f8', '#c2cedc', '#92a0b4'), shine(1.5, 0.35));
const cobaltCape = pat(
  S('#6d97da', '#517bc2', '#3d63a6', '#2c4b86', '#1e3666'),
  all(folds(3), shine(0.45, 0.3)),
);
const coatTail = pat(S('#d4deee', '#b2c0d8', '#8d9eb8', '#6a7a96'), folds(3));
const crimsonSash = pat(S('#e24c48', '#bf3536', '#942328', '#6a161c'), folds(3));
const rubyGem = pat(S('#ff7c88', '#e43248', '#a6182c'), shine(1.5, 0.3));
const darkMask = pat(S('#3e4350', '#2b2f3a', '#1b1e26', '#101218'), folds(4));
const bootDark = pat(S('#4f5564', '#393e4a', '#262a34', '#181a22'), stitched);
const gold = pat(S('#fff09e', '#eac458', '#c69a32', '#946c1c'), shine(1.3, 0.3));

// --- Masked assassin face (7 x 6 north face): dark hood/mask shadow, sharp intense 2x2 amber eyes, steel lower mask
const maskFace = (x, y, w) => {
  // steel lower face mask across rows 4..5
  if (y >= 4) return y === 4 && (x === 0 || x === w - 1) ? '#a7b4c6' : (y === 4 ? '#cfd8e4' : '#8d99ac');
  // narrowed dark brow line on row 1
  if (y === 1 && x >= 1 && x <= w - 2) return '#12141a';
  // piercing 2x2 eyes on rows 2..3 (x=1..2 and x=4..5)
  if ((y === 2 || y === 3) && (x === 1 || x === 2)) {
    if (x === 1 && y === 2) return '#fff8c0';
    if (x === 2 && y === 2) return '#f0b838';
    return x === 2 ? '#1a120a' : '#e09824';
  }
  if ((y === 2 || y === 3) && (x === 4 || x === 5)) {
    if (x === 5 && y === 2) return '#fff8c0';
    if (x === 4 && y === 2) return '#f0b838';
    return x === 4 ? '#1a120a' : '#e09824';
  }
  return null;
};

// --- Long athletic duelist legs (feet at y = 0)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 2.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 14, 0],
      rot: [0, 0, s * -3],
      cubes: [
        B([lx - 2, 8, -2], [4, 6, 4], paleSteel),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 8.5, 0],
      rot: [0, 0, s * 3],
      cubes: [
        B([lx - 1.5, 2, -1.5], [3, 6, 3], paleSteel),
        B([lx - 1.5, 6.5, -2.2], [3, 2, 1], steelDark, { inflate: 0.02 }),   // sleek knee cop
        B([lx - 1.5, 0, -4], [3, 2, 6], bootDark),                           // pointed duelist boot
        B([lx - 2, 2, -2], [4, 1, 4], steelDark, { inflate: 0.02 }),         // boot cuff
      ],
    },
  ];
});

// --- Flowing cobalt-blue cape (animated by SCRIPTED cape.xRot)
const capeBone = {
  name: 'cape',
  parent: 'body',
  pivot: [0, 27.5, 3],
  rot: [7, 0, 0],
  cubes: [
    B([-5.5, 25, 2.2], [11, 3, 2], cobaltCape, { inflate: 0.03 }),           // sculpted draped shoulder mantle
    B([-5.5, 3, 3.6], [11, 23, 0], cobaltCape, { mask: ragged(3, 7) }),      // long billowing ankle-length cape
    B([-6, 20, 2.5], [1, 7, 1], cobaltCape),                                 // side drape folds
    B([5, 20, 2.5], [1, 7, 1], cobaltCape),
  ],
};

// --- Solid gold-hilted rapier (right hand, poised low and forward en-garde) & parrying dagger (left hand)
const weaponBone = {
  name: 'weapon',
  parent: 'arm_r_low',
  pivot: [6.5, 14.5, -1],
  rot: [42, -10, 10],
  cubes: [
    B([6, 14, -2.5], [1, 1, 4], crimsonSash),                                // leather-wrapped grip
    B([6, 14, 1.5], [1, 1, 1], gold),                                        // pommel
    B([5, 13, -3.5], [3, 3, 1], gold),                                       // ornate basket guard
    B([6, 14, -20.5], [1, 1, 17], rapierBlade),                              // long solid 1px-thick rapier blade
  ],
};

const daggerBone = {
  name: 'dagger',
  parent: 'arm_l_low',
  pivot: [-6.5, 14.5, -1],
  rot: [18, 0, 0],
  cubes: [
    B([-7, 14, -2], [1, 1, 3], crimsonSash),                                 // dagger grip
    B([-7.5, 13.5, -3], [2, 2, 1], gold),                                    // crossguard
    B([-7, 14, -10], [1, 1, 7], rapierBlade),                                // solid parrying blade
  ],
};

// --- Agile duelist arms with sleek flared steel pauldrons
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
  const ax = s * 6.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [ax, 26.5, 0],
      rot: [s > 0 ? -24 : 8, 0, s * -10],
      cubes: [
        B([ax - 1.5, 20.5, -1.5], [3, 6, 3], paleSteel),
        B([ax - 2, 24.5, -2.5], [4, 3, 5], paleSteel, { inflate: 0.04 }),    // tailored shoulder pauldron
        B([ax - 2, 23.8, -2.5], [4, 1, 5], gold, { inflate: 0.06 }),         // gold trim rim
      ],
    },
    rotBox(n + '_cap', n, [ax + s * 0.5, 27.5, 0], [5, 1, 5], [0, 0, s * 22], steelDark),
    {
      name: n + '_low',
      parent: n,
      pivot: [ax, 21, 0],
      rot: [s > 0 ? -36 : -22, 0, 0],
      cubes: [
        B([ax - 1.5, 15, -1.5], [3, 6, 3], paleSteel),                       // steel vambrace
        B([ax - 1.5, 13, -1.5], [3, 2, 3], bootDark),                        // gloved duelist hand
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 14, 0],
    cubes: [
      // pelvis & flared pale duelist coat-tails
      B([-4, 13, -2.5], [8, 3, 5], coatTail),
      B([-4.5, 7, -3.1], [4, 7, 1], coatTail, { inflate: 0.02 }),            // front-left coat-tail flap
      B([0.5, 7, -3.1], [4, 7, 1], coatTail, { inflate: 0.02 }),             // front-right coat-tail flap
      B([-4.5, 7, 2.2], [9, 7, 1], coatTail, { inflate: 0.02 }),             // rear coat-tail
      // slim tapered waist + crimson Ruby Raider sash + gold clasp
      B([-3.5, 16, -2.5], [7, 5, 5], paleSteel),
      B([-4, 16.5, -3], [8, 2, 6], crimsonSash, { inflate: 0.03 }),
      B([-1, 16.5, -3.5], [2, 2, 1], gold),
      // tailored broad-shouldered pale-steel cuirass + ruby cape brooch (flush clear of chest y=28)
      B([-5, 21, -3], [10, 7, 6], paleSteel),
      B([-4, 22, -3.4], [8, 5, 1], paleSteel, { inflate: 0.02 }),            // sculpted chest plate
      B([-1.5, 25.5, -4], [3, 2, 1], gold),                                  // cloak brooch bezel (z=-4..-3, y=25.5..27.5)
      B([-1, 26, -4.3], [2, 1, 1], rubyGem),                                 // ruby clasp
    ],
  },
  // high flared duelist steel collar framing the jaw & neck (3 angled plates)
  rotBox('collar_l', 'body', [-4.6, 29, 0.2], [1, 4, 6], [0, 0, -18], paleSteel),
  rotBox('collar_r', 'body', [4.6, 29, 0.2], [1, 4, 6], [0, 0, 18], paleSteel),
  rotBox('collar_b', 'body', [0, 29.2, 3.2], [9, 4, 1], [-18, 0, 0], steelDark),
  capeBone,
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 28, 0],
    cubes: [
      B([-1.5, 27.5, -1.5], [3, 2, 3], darkMask),
      B([-3.5, 28.5, -3.5], [7, 6, 7], darkMask, { detail: { north: maskFace } }),
    ],
  },
  // sleek angled pointed duelist cap / kettle-sallet helm (seated cleanly on head, tilted back)
  rotBox('hat_brim', 'head', [0, 34.2, -0.2], [9, 1, 9], [-6, 0, 0], paleSteel),
  rotBox('hat_crown', 'head', [0, 35.5, 0.1], [6, 2, 6], [-8, 0, 0], steelDark),
  rotBox('hat_tip', 'head', [0, 37.2, 0.6], [3, 2, 3], [-14, 0, 0], paleSteel),
  rotBox('hat_spike', 'head', [0, 38.7, 1.1], [1, 2, 1], [-18, 0, 0], gold),
  ...arms,
  weaponBone,
  daggerBone,
  ...legs,
];

module.exports = { assassin_raider: { render: 'cutout', bones } };
