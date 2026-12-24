// Crossbow Raider (Ruby Raider - Crossbow), Act 1 Overgrowth rework (issue #64 / #63).
// STS2 design: a poised marksman under a tall wide-brimmed pointed grey hat with a sweeping plume feather,
// shadowed cowl face with bright glowing eyes, puffed-sleeve slate-grey tunic with crimson Ruby Raider scarf,
// leather bolt-bandolier & hip quiver, dark breeches, strapped tan boots, dark traveler's cape,
// and a heavy wood-and-steel crossbow held ready across the chest.
//
// Bone tree (SCRIPTED animation uses body, head, arm_l, arm_r, leg_l, leg_r, cape; plus _low, weapon):
//   body (0,13,0) upright — breeches pelvis + belt + hip quiver + pleated grey tunic + leather bandolier + crimson scarf
//   ├─ head (0,26.5,0)    — shadowed hood face with bright eyes + tilted wide-brimmed pointed hat + feather plume
//   ├─ cape (0,25.5,3)    — dark brown weathered hunter's cloak with folds & ragged hem
//   ├─ arm_l (-7,24.5,0)  — puffed sleeve → arm_l_low (bracing crossbow fore-stock)
//   ├─ arm_r (7,24.5,0)   — puffed sleeve → arm_r_low → weapon (heavy wood & steel crossbow with loaded bolt)
//   └─ leg_l / leg_r (±3,13,0) — dark breeches thighs → leg_*_low (tall strapped pale-tan boots)
//
// Anti z-fighting: outer scarf, belt, bandolier, hatband, and cuffs use inflate 0.02..0.06 or clean spacing.
const { S, pat, all, stripes, shine, plate, folds, stitched, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// --- Smooth materials
const tunicGrey = pat(
  S('#d2c6dc', '#b8aac6', '#9c8eac', '#7e7090', '#605674'),   // 2026-12-22: lavender (STS2)
  all(folds(3), shine(0.35, 0.3)),
);
const hatGrey = pat(
  S('#a69eb8', '#8a829c', '#6e6680', '#544e64', '#3c384a'),
  all(folds(4), shine(0.45, 0.3)),
);
const crimsonScarf = pat(S('#9a8098', '#7e6680', '#624e66', '#483a4c'), folds(3));
const breeches = pat(S('#484854', '#363640', '#262630', '#191922'), folds(4));
const tanBoot = pat(
  S('#d6c6b2', '#baa894', '#9c8a76', '#7d6c5a', '#5e5042'),
  all(stripes('#5e4634', { period: 3, width: 1, axis: 'y', amount: 0.7 }), stitched),
);
const darkCape = pat(S('#6c5648', '#524036', '#3b2d26', '#271d18'), folds(3));
const leather = pat(S('#8c5d3a', '#6f472c', '#53331e', '#3a2214'), stitched);
const woodStock = pat(S('#bc824e', '#9a6638', '#774c28', '#56341a'), shine(0.6, 0.3));
const steelBow = pat(S('#b8bec8', '#9aa0ac', '#7c828e', '#5e6470'), plate({ rows: 0, rivet: false, rim: true, shineAt: 0.3 }));
const brass = pat(S('#b0a080', '#928264', '#74664c', '#564a36'), shine(1.1, 0.3));
const featherPlume = pat(S('#fffaf0', '#ebe0cc', '#d0c2aa', '#b0a088'), (f, x, y) => (f !== 'up' && f !== 'down' && (x + y) % 3 === 0 ? 0.45 : 0));
const shadowFace = S('#302c38', '#221e28', '#15121a', '#0c0a10');
const gloveM = pat(S('#b89474', '#9a785a', '#7c5e44', '#5e4532'), stitched);

// --- Shadowed face under brim (7 x 6 north face): bright large 2x2 glowing cream-gold eyes peering from shadow
const shooterFace = (x, y) => {
  // left eye (x=1..2, y=2..3) & right eye (x=4..5, y=2..3)
  if ((x === 1 || x === 2) && (y === 2 || y === 3)) {
    if (x === 1 && y === 2) return '#ffffff';
    if (x === 2 && y === 2) return '#fff2a8';
    return x === 1 ? '#f4d060' : '#d8a838';
  }
  if ((x === 4 || x === 5) && (y === 2 || y === 3)) {
    if (x === 5 && y === 2) return '#ffffff';
    if (x === 4 && y === 2) return '#fff2a8';
    return x === 5 ? '#f4d060' : '#d8a838';
  }
  // crimson collar mask tint at bottom edge
  if (y === 5) return '#922328';
  return null;
};

// --- Legs: dark breeches thighs, tall strapped pale-tan boots (feet at y = 0)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 3;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 13, 0],
      rot: [0, 0, s * -3],
      cubes: [
        B([lx - 2, 8, -2], [4, 5, 4], breeches),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 8.5, 0],
      rot: [0, 0, s * 3],
      cubes: [
        B([lx - 2, 2, -2], [4, 6, 4], tanBoot),
        B([lx - 2, 7.2, -2], [4, 1, 4], leather, { inflate: 0.08 }),         // cuffed top boot strap
        B([lx - 2, 0, -4], [4, 2, 6], leather),                              // sturdy dark boot sole/foot
      ],
    },
  ];
});

// --- Dark hunter's cloak (animated by SCRIPTED cape.xRot)
const capeBone = {
  name: 'cape',
  parent: 'body',
  pivot: [0, 25.5, 3],
  rot: [8, 0, 0],
  cubes: [
    B([-5.5, 23, 2], [11, 3, 2], darkCape, { inflate: 0.03 }),
    B([-5.5, 5, 3.5], [11, 19, 0], darkCape, { mask: ragged(3, 5) }),
  ],
};

// --- Heavy wood-and-steel crossbow (parented to arm_r_low so aiming/reloading moves cleanly!)
// arm_r rx=-36 (ry=0, rz=0), arm_r_low rx=-48 => total -84° pure pitch; weapon rx=+84 cancels pitch => 100% DEAD LEVEL!
const weaponBones = [
  {
    name: 'weapon',
    parent: 'arm_r_low',
    pivot: [3.5, 13.5, -1],
    rot: [84, 0, 0],
    cubes: [
      B([2.5, 12.5, -12], [2, 2, 13], woodStock),                            // solid oak tiller/stock centered across chest
      B([3, 11.5, -2.5], [1, 1, 3], brass),                                  // trigger guard
      B([2, 12.5, -13], [3, 2, 1], brass),                                   // front brass prod collar/stirrup
      B([3, 14.5, -12.5], [1, 1, 10], steelBow),                             // loaded steel bolt (z=-12.5..-2.5)
      B([2.5, 14.5, -2.5], [2, 1, 2], crimsonScarf),                         // crimson bolt fletching flush behind bolt
    ],
  },
  // swept-back horizontal steel prod bow limbs + drawn V-shape taut bowstring
  rotBox('xbow_l', 'weapon', [-0.8, 13.5, -10.3], [7, 1, 2], [0, -24, 0], steelBow),
  rotBox('xbow_r', 'weapon', [7.8, 13.5, -10.3], [7, 1, 2], [0, 24, 0], steelBow),
  rotBox('xbow_sl', 'weapon', [0.2, 13.8, -6.3], [6, 1, 0], [0, 40, 0], featherPlume),
  rotBox('xbow_sr', 'weapon', [6.8, 13.8, -6.3], [6, 1, 0], [0, -40, 0], featherPlume),
];

// --- Arms: puffed slate-grey upper sleeves, leather-bracered forearms posed level to hold & brace the crossbow
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
  const ax = s * 7;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [ax, 24.5, 0],
      rot: [s > 0 ? -36 : -34, s > 0 ? 0 : -26, 0],
      cubes: [
        B([ax - 2.5, 19.5, -2.5], [5, 5, 5], tunicGrey),                     // signature puffed upper sleeve
        B([ax - 2, 19, -2], [4, 1, 4], crimsonScarf, { inflate: 0.06 }),     // crimson sleeve band
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [ax, 19.5, 0],
      rot: [s > 0 ? -48 : -50, 0, 0],
      cubes: [
        B([ax - 1.5, 14.5, -1.5], [3, 5, 3], leather),                       // leather archer bracer
        B([ax - 1.5, 12.5, -1.5], [3, 2, 3], gloveM),                        // gloved marksman hand
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 13, 0],
    cubes: [
      // pelvis & tunic lower skirt over breeches
      B([-4.5, 12, -3], [9, 3, 6], breeches),
      B([-4.5, 11.5, -3.2], [9, 3, 6], tunicGrey, { inflate: 0.03 }),
      // slim marksman waist + stitched leather belt + brass buckle + hip quiver
      B([-4, 15, -2.5], [8, 4, 5], tunicGrey),
      B([-4.5, 15, -3], [9, 2, 6], leather, { inflate: 0.04 }),
      B([-1, 15, -3.6], [2, 2, 1], brass),
      B([-6, 10, -1], [2, 6, 3], leather),                                   // hip bolt quiver
      B([-5.5, 16, -0.5], [1, 2, 2], crimsonScarf),                          // bolt fletching peeking out
      // broad slate-grey tunic chest + bolt bandolier + crimson Ruby Raider cowl scarf
      B([-5.5, 19, -3], [11, 7, 6], tunicGrey),
      B([-5, 19, -3.4], [2, 7, 1], leather, { inflate: 0.02 }),              // shoulder bandolier front
      B([-5, 19, 2.4], [2, 7, 1], leather, { inflate: 0.02 }),               // shoulder bandolier back
      B([-5, 25, -3.5], [10, 2, 7], crimsonScarf, { inflate: 0.04 }),        // folded crimson neck scarf
    ],
  },
  capeBone,
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 26.5, 0],
    cubes: [
      B([-1.5, 26, -1.5], [3, 2, 3], shadowFace),
      B([-3.5, 26.5, -3.5], [7, 6, 7], shadowFace, { detail: { north: shooterFace } }),
    ],
  },
  // iconic wide-brimmed pointed hunter hat with crimson band, angled spire, and sweeping feather plume
  rotBox('hat_brim', 'head', [0, 32, -0.2], [13, 1, 13], [-6, 0, 0], hatGrey),
  rotBox('hat_band', 'head', [0, 33, 0], [8, 1, 8], [-6, 0, 0], crimsonScarf, { inflate: 0.04 }),
  rotBox('hat_buckle', 'head', [0, 33, -4.1], [2, 1, 1], [-6, 0, 0], brass),
  rotBox('hat_crown', 'head', [0, 34.4, 0.2], [7, 3, 7], [-9, 0, 0], hatGrey),
  rotBox('hat_mid', 'head', [0, 36.8, 0.8], [5, 3, 5], [-16, 0, 0], hatGrey),
  rotBox('hat_tip', 'head', [0, 38.8, 1.7], [3, 3, 3], [-26, 0, 0], hatGrey),
  rotBox('hat_plume', 'head', [3.6, 36, 1.5], [1, 7, 3], [-24, 10, 22], featherPlume),
  ...arms,
  ...weaponBones,
  ...legs,
];

module.exports = { crossbow_raider: { render: 'cutout', bones } };
