// Spectral Knight (Glory Elite — Knight Gang, issue #65) — rework 2026-12-19 (Round 2 polish).
// STS2 identity (docs/design/glory.md, specs_glory_v2a.js): tall eerie translucent pale-teal ghost knight —
//   peaked hooded spectral cowl with hollow black void & single piercing glowing yellow-green wraith eye + swept crown horns,
//   translucent layered ectoplasmic plate armor revealing faint glowing skeletal ribs inside, flared gothic pauldrons,
//   draping multi-layered tattered translucent royal cloak (cape), bare ivory skeletal legs hovering cleanly at yMin>=4.5
//   (safe for hover=true + sleep=1 ASLEEP lean), massive glowing spectral greatsword gripped cleanly in arm_r_low.
// Animated bones (SCRIPTED): body, head, arm_l (+ _low), arm_r (+ _low), leg_l (+ _low), leg_r (+ _low), cape, weapon.
const { S, pat, glow, all, shine, plate, folds, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// ---- Palette: translucent pale-teal ectoplasm, glowing spectral soul-cyan, abyssal hood void, bare ivory leg bones
const ghostPlate = {
  ...S('#e8fff8', '#b8f4e4', '#82d8c4', '#56b4a0', '#388e7e'),
  alpha: 155,
  pattern: all(plate({ rows: 0, rivet: false }), shine(1.0, 0.3)),
};
const ghostHood = {
  ...S('#e8fff8', '#b4f2e2', '#7cd6c0', '#50ae9a', '#328676'),
  alpha: 195,
  pattern: all(folds(4), shine(0.9, 0.3)),
};
const ghostTrim = {
  ...S('#f4fffd', '#c8faee', '#92e2d0', '#60bca8'),
  alpha: 210,
  pattern: shine(1.2, 0.25),
};
const ghostCloak = {
  ...S('#dcfff6', '#a4ecda', '#70ceb8', '#4aa896', '#328274'),
  alpha: 160,
  pattern: all(folds(4), shine(0.6, 0.4)),
};
const ghostBlade = {
  ...S('#ffffff', '#d8fff8', '#98f2e6', '#5cd8cc'),
  alpha: 215,
  emissive: true,
  pattern: shine(1.2, 0.3),
};
const bladeCore = glow(S('#ffffff', '#e8fffb', '#a8f8ee', '#62e0d4'));
const eyeGlow   = glow(S('#ffffe0', '#f6ff88', '#c6f038', '#7cb81c'));
const soulRibs  = glow(S('#dcfff8', '#96f0e0', '#50ccb8', '#2a9688'));
const darkVoid  = S('#142a2c', '#0c1c1e', '#061012', '#03080a');
const hiltDark  = pat(S('#52686c', '#384a4e', '#243236', '#162022'), shine(0.8, 0.3));
const boneIvory = pat(
  S('#fffef4', '#f0ead4', '#d6ceb2', '#b4ac8e', '#8e866a'),
  all(shine(0.8, 0.35), (f, x, y, w, hh) => (y === 0 || y === hh - 1 ? -0.6 : 0)),
);

// Single piercing yellow-green wraith eye centered in the hollow abyssal face void
const eyeDetail = (x, y) => {
  if (x === 1 && y === 1) return '#fffff4';
  if (x >= 0 && x <= 2 && y >= 0 && y <= 2 && Math.hypot(x - 1, y - 1) <= 1.2) return '#e4ff68';
  return '#5cb828';
};

// ---- Iconic bare white skeletal legs hovering cleanly off the floor (world yMin >= 4.5, safe for ASLEEP + hover!)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const sx = s * 3.8;
  return [
    {
      name: n, parent: 'body', pivot: [sx, 21.5, 0], rot: [6, 0, s * -6],
      cubes: [
        B([sx - 1.5, 20.0, -1.5], [3, 2, 3], boneIvory),
        B([sx - 1.0, 13.8, -1.0], [2, 6, 2], boneIvory),
        B([sx - 1.5, 12.2, -1.5], [3, 2, 3], boneIvory),
      ],
    },
    {
      name: n + '_low', parent: n, pivot: [sx, 12.5, 0], rot: [8, 0, s * 4],
      cubes: [
        // Slender tibia shin bone (y=6.4..12.4) + flared skeletal foot (y=5.2..6.2) -> clean joint, zero overlap!
        B([sx - 1.0, 6.4, -1.0], [2, 6, 2], boneIvory),
        B([sx - 1.5, 5.2, -4.0], [3, 1, 5], boneIvory),
      ],
    },
  ];
});

// ---- Flared gothic translucent pauldrons with swept shoulder crests
const pauldrons = [['arm_l', 'pauldron_l', -1], ['arm_r', 'pauldron_r', 1]].flatMap(([arm, pn, s]) => [
  rotBox(pn, arm, [s * 10.6, 34.4, 0], [7, 4, 8], [0, 0, s * -18], ghostPlate),
  rotBox(pn + '_crest', pn, [s * 11.8, 37.2, 0], [4, 3, 6], [0, 0, s * -30], ghostTrim),
  rotBox(pn + '_lame', pn, [s * 11.6, 30.8, 0], [5, 3, 7], [0, 0, s * -8], ghostCloak),
]);

// ---- Ragged ectoplasmic waist-skirt tatters hanging around the skeletal hips (showing white leg bones clearly!)
const waistTatters = [
  rotBox('wisp_fl', 'body', [-4.6, 18.5, -4.4], [4, 7, 1], [-12, 16, 10], ghostCloak, { mask: ragged(3, 2) }),
  rotBox('wisp_fr', 'body', [ 4.6, 18.5, -4.4], [4, 7, 1], [-12, -16, -10], ghostCloak, { mask: ragged(3, 5) }),
  rotBox('wisp_l',  'body', [-6.8, 18.8,  0.0], [1, 8, 6], [0, 0, 18], ghostCloak, { mask: ragged(3, 8) }),
  rotBox('wisp_r',  'body', [ 6.8, 18.8,  0.0], [1, 8, 6], [0, 0, -18], ghostCloak, { mask: ragged(3, 11) }),
];

const bones = [
  // ---- Translucent upper torso revealing glowing inner skeletal ribs & spine + opaque ivory pelvis below
  {
    name: 'body', pivot: [0, 22, 0],
    cubes: [
      // Bare ivory skeletal pelvis & sacrum
      B([-4.5, 20.6, -2.5], [9, 2, 5], boneIvory),
      B([-2.0, 18.4, -2.0], [4, 2, 4], boneIvory),
      // Glowing spectral skeletal spine & 3 inner rib bars shining THROUGH translucent breastplate (zero coplanar faces!)
      B([-1.0, 23.8, -0.5], [2, 10, 2], soulRibs),
      B([-4.0, 25.4, -2.2], [8, 1, 1], soulRibs),
      B([-4.5, 28.6, -2.4], [9, 1, 1], soulRibs),
      B([-4.5, 31.2, -2.2], [9, 1, 1], soulRibs),
      // Translucent tapered spectral waist & cuirass outer shell
      B([-5.0, 23.0, -3.5], [10, 4, 7], ghostCloak),
      B([-7.5, 27.3, -4.5], [15, 8, 9], ghostPlate),
      // Sculpted gothic breastplate chest relief & armored spectral gorget collar
      B([-6.0, 29.0, -5.8], [12, 6, 1], ghostTrim),
      B([-5.0, 35.6, -4.2], [10, 2, 8], ghostTrim),
    ],
  },
  ...waistTatters,

  // ---- Flowing multi-layered tattered translucent royal cloak (attached flush to shoulders at z=4.65 behind cuirass z=4.5!)
  {
    name: 'cape', parent: 'body', pivot: [0, 34.8, 4.65], rot: [12, 0, 0],
    cubes: [
      B([-6.5, 13.0, 4.65], [13, 22, 1], ghostCloak, { mask: ragged(4, 17) }),
      B([-8.0, 29.8, 5.8], [16, 5, 1], ghostTrim, { mask: ragged(2, 23) }),
    ],
  },
  rotBox('cape_wing_l', 'cape', [-7.8, 23.0, 5.1], [4, 18, 1], [4, 20, 10], ghostCloak, { mask: ragged(4, 31) }),
  rotBox('cape_wing_r', 'cape', [ 7.8, 23.0, 5.1], [4, 18, 1], [4, -20, -10], ghostCloak, { mask: ragged(4, 37) }),

  // ---- Head: peaked hooded spectral cowl, abyssal void face, ONE glowing wraith eye & swept regal crown crest
  {
    name: 'head', parent: 'body', pivot: [0, 37.8, 0],
    cubes: [
      // Deep abyssal shadow void inside the hood
      B([-3.5, 38.2, -3.5], [7, 7, 7], darkVoid),
      // Piercing SINGLE glowing yellow-green wraith eye floating inside the dark void!
      B([-1.5, 40.5, -4.8], [3, 3, 1], eyeGlow, { detail: { north: eyeDetail } }),
      // Layered translucent hooded cowl framing the dark void
      B([-5.0, 45.4, -5.2], [10, 2, 10], ghostHood),
      B([-5.2, 38.0, -4.8], [1, 7, 9], ghostHood),
      B([ 4.2, 38.0, -4.8], [1, 7, 9], ghostHood),
      B([-4.0, 38.0,  3.8], [8, 7, 1], ghostHood),
    ],
  },
  // Peaked menacing V-brow hood overhang + sweeping pointed hood tail + swept-back regal spectral crown horns
  rotBox('hood_brow_l', 'head', [-2.6, 44.6, -5.6], [5, 2, 2], [10, 0,  16], ghostTrim),
  rotBox('hood_brow_r', 'head', [ 2.6, 44.6, -5.7], [5, 2, 2], [10, 0, -16], ghostTrim),
  rotBox('hood_peak',   'head', [0, 45.2, 5.8], [6, 5, 5], [-34, 0, 0], ghostCloak),
  rotBox('hood_tip',    'hood_peak', [0, 45.8, 9.2], [3, 3, 4], [-22, 0, 0], ghostCloak),
  // Swept-back gothic crown spires (regal haunted knight silhouette, compact height)
  rotBox('crown_c', 'head', [ 0.0, 48.2, -3.4], [2, 3, 1], [-12, 0,   0], ghostTrim),
  rotBox('crown_l', 'head', [-4.6, 47.6, -1.8], [2, 4, 2], [-34, 0, -24], ghostTrim),
  rotBox('crown_r', 'head', [ 4.6, 47.6, -1.8], [2, 4, 2], [-34, 0,  24], ghostTrim),
  rotBox('crown_lt', 'crown_l', [-5.2, 49.8, -0.4], [1, 3, 1], [-22, 0, -12], bladeCore),
  rotBox('crown_rt', 'crown_r', [ 5.2, 49.8, -0.4], [1, 3, 1], [-22, 0,  12], bladeCore),

  // ---- Left arm (ghostly armored limb, open spectral claw stance — outward rz > 0)
  {
    name: 'arm_l', parent: 'body', pivot: [-10.0, 33.5, 0], rot: [-14, 0, 16],
    cubes: [
      B([-11.5, 26.0, -2.0], [4, 7, 4], ghostPlate),
      B([-11.0, 24.2, -1.5], [3, 1, 3], boneIvory),
    ],
  },
  {
    name: 'arm_l_low', parent: 'arm_l', pivot: [-9.5, 25.0, 0], rot: [-24, 0, 0],
    cubes: [
      B([-11.5, 17.5, -2.0], [4, 7, 4], ghostPlate),
      B([-12.0, 18.5, -2.5], [5, 2, 5], ghostTrim),
      // Bare skeletal hand cleanly separated by 0.2 px below translucent cuff (zero OPP-PLANE/TRANS overlap!)
      B([-11.0, 14.3, -1.5], [3, 3, 3], boneIvory),
    ],
  },

  // ---- Right arm (ghostly armored sword arm — outward rz < 0, gripping massive spectral greatsword cleanly!)
  {
    name: 'arm_r', parent: 'body', pivot: [10.0, 33.5, 0], rot: [-16, 0, -16],
    cubes: [
      B([7.5, 26.0, -2.0], [4, 7, 4], ghostPlate),
      B([8.0, 24.2, -1.5], [3, 1, 3], boneIvory),
    ],
  },
  {
    name: 'arm_r_low', parent: 'arm_r', pivot: [9.5, 25.0, 0], rot: [-26, 0, 0],
    cubes: [
      B([7.5, 17.5, -2.0], [4, 7, 4], ghostPlate),
      B([7.0, 18.5, -2.5], [5, 2, 5], ghostTrim),
      B([8.0, 14.3, -1.5], [3, 3, 3], boneIvory),
    ],
  },
  // Massive glowing ghostly greatsword angled outward & forward (rz=+22 keeps face & eye 100% clear in ALL views!)
  {
    name: 'weapon', parent: 'arm_r_low', pivot: [9.5, 15.8, -0.5], rot: [66, 0, 22],
    cubes: [
      B([8.5, 8.3, -1.5], [2, 2, 2], ghostTrim),
      B([9.0, 10.5, -1.0], [1, 7, 1], hiltDark),
      B([6.0, 17.8, -2.0], [7, 2, 3], ghostTrim),
      B([9.0, 20.1, -1.5], [1, 19, 2], bladeCore),
      B([8.0, 20.6, -1.0], [3, 18, 1], ghostBlade),
      B([8.5, 39.4, -1.0], [2, 3, 1], ghostBlade),
      B([9.0, 42.6, -1.0], [1, 2, 1], bladeCore),
    ],
  },
  rotBox('sword_q_l', 'weapon', [5.6, 19.6, -0.5], [3, 1, 2], [0, 0, -28], ghostTrim),
  rotBox('sword_q_r', 'weapon', [13.4, 19.6, -0.5], [3, 1, 2], [0, 0,  28], ghostTrim),

  ...pauldrons,
  ...legs,
];

module.exports = { spectral_knight: { render: 'translucent', glow: true, bones } };
