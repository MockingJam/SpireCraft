// Queen (Glory Boss, issue #66) — rework 2026-12-19 (Round 2).
// STS2 identity: towering dark-purple sovereign in a gold-trimmed split royal gown over a root-entangled dark green
// inner robe; dramatic swept bat-wing high collar & trailing imperial cape; shadowed recessed hood with piercing
// glowing acid-green eyes; tall jagged twisted gold royal crown; pale grey-green hands holding a gnarled golden-bound
// imperial scepter topped with a blazing emerald crystal.
//
// Bone tree (SCRIPTED auto-animated: body, head, arm_l, arm_r, leg_l, leg_r, cape):
//   body (0, 20, 0)         regal gothic cuirass, V-filigree bodice, ornate gold belt, split layered gown, root inner robe
//   ├─ collar_l/r + _hi     swept high bat-wing royal collar fins + pleated gothic rear fan collar
//   ├─ skirt_l/r/back       flared pleated royal gown panels w/ gold hem & ragged torn strips (grounded y≈0)
//   ├─ cape (0, 32, 4.6)    trailing imperial velvet cape w/ crimson lining & gold tattered train
//   ├─ head (0, 33, 0)      deep recessed gothic cowl hood, sharp glowing emerald eyes, swept hood tail
//   │   └─ crown_*          ornate gold circlet + emerald brow gem + 7 jagged tilted gothic crown spires
//   ├─ arm_l → arm_l_low    pauldron, royal sleeve, hanging bell-cuff, grey-green clawed hand w/ emerald curse orb
//   ├─ arm_r → arm_r_low    pauldron, royal sleeve, hanging bell-cuff, hand gripping gnarled imperial scepter
//   │         └─ weapon     gnarled gilded staff, knotted crest, 4 clawed gold prongs cradling blazing emerald crystal
//   └─ leg_l / leg_r        tucked inside open front gown, dark royal boots cleanly grounded at y=0
const { S, pat, glow, all, spots, stripes, shine, plate, folds, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// ---- Palette
const robeBase = S('#9e7aba', '#7c5a98', '#5e407a', '#442b5c', '#2c193e');
const robe = pat(robeBase, all(folds(4), shine(0.55, 0.32)));
const robeHem = pat(robeBase, all(folds(4), (f, x, y, w, h) => {
  if (f === 'up' || f === 'down') return 0;
  if (y === h - 5 || y === h - 4) return { color: '#f0d46e', t: 0.94 };
  if (y === h - 6 || y === h - 3) return { color: '#7e5416', t: 0.72 };
  if (y === h - 7 && x % 3 === 1) return { color: '#f8e28c', t: 0.75 };
  return 0;
}));
const cuirass = pat(S('#6a4c86', '#4f356a', '#392352', '#26153a', '#180c26'), all(
  plate({ rows: 0, rivet: false, shineAt: 0.35 }),
  (f, x, y, w, h) => {
    if (f !== 'north' && f !== 'south') return 0;
    const cx = (w - 1) / 2;
    // delicate gothic gold V-filigree ribs converging down to the waist
    if (f === 'north' && Math.abs(Math.abs(x - cx) - (h - 1 - y) * 0.65) < 0.75 && y >= 1 && y < h) return { color: '#ecc85c', t: 0.9 };
    if (f === 'north' && Math.abs(x - cx) < 0.6 && y >= 2) return { color: '#b4862e', t: 0.75 };
    if (x === 0 || x === w - 1) return { color: '#c49636', t: 0.65 };
    return 0;
  }
));
const corset = pat(S('#5c3e78', '#442b5e', '#301c46', '#1e1030'), all(
  folds(3),
  (f, x, y, w, h) => {
    if (f !== 'north') return 0;
    const cx = (w - 1) / 2;
    if (Math.abs(x - cx) < 1.1 && y % 2 === 0) return { color: '#dfba52', t: 0.8 };
    if (x === 1 || x === w - 2) return { color: '#c89a38', t: 0.7 };
    return 0;
  }
));
const crimson = pat(S('#9a3656', '#782442', '#58162e', '#3c0c1e'), all(folds(3), shine(0.6, 0.3)));
const innerRoot = pat(S('#425a38', '#304428', '#202e1a', '#141e10'), all(
  spots('#72b846', { cell: 5, r: 1.5, seed: 17, amount: 0.82 }),
  stripes('#182612', { period: 3, width: 1, axis: 'x', amount: 0.55 })
));
const hood = pat(S('#4c3a5e', '#352646', '#231732', '#140c1e'), all(folds(5), shine(0.45, 0.35)));
const hoodVoid = S('#100816', '#08040c', '#040106');
const gold = pat(S('#fff4b8', '#f2d06c', '#cfa03c', '#9c7020', '#6a4812'), all(shine(1.1, 0.3), plate({ rows: 0, rivet: false })));
const darkGold = pat(S('#d8b458', '#b08834', '#84601e', '#5a3e10'), shine(0.9, 0.35));
const skin = pat(S('#c4d4b0', '#a4b490', '#849472', '#667456'), shine(0.5, 0.3));
const wood = pat(S('#b89a66', '#94784a', '#705834', '#4e3c22'), stripes('#3c2a16', { period: 3, width: 1, axis: 'y', amount: 0.65 }));
const emGlow = glow(S('#f8ffd8', '#d0ff68', '#8ae030', '#4ea018'));
const emCore = glow(S('#ffffff', '#ecffa8', '#b6f84c', '#6ec426'));
const bootM = S('#382a46', '#261b32', '#160f1e');

const hemMask = seed => (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, seed)(f, x, y, w, h);

// Sweeping gothic bat-wing collar fin pair (offset trims so ZERO coplanar overlap)
function collarSide(side) {
  const s = side === 'l' ? -1 : 1;
  return [
    {
      name: 'collar_' + side, parent: 'body', pivot: [s * 6.5, 31.8, 1.4], rot: [-14, s * -20, s * 28],
      cubes: [
        B([s * 6.5 - 1, 31.5, -2.5], [2, 10, 7], robe, { faceMat: { [s < 0 ? 'west' : 'east']: crimson } }),
        B([s * 6.5 + (s < 0 ? -1.4 : 0.4), 32.0, -3.2], [1, 9, 1], gold),
      ],
    },
    {
      name: 'collar_' + side + '_hi', parent: 'collar_' + side, pivot: [s * 6.5, 41, 0.5], rot: [-10, 0, s * 18],
      cubes: [
        B([s * 6.5 - 0.5, 40.3, -2.1], [1, 6, 5], robe, { faceMat: { [s < 0 ? 'west' : 'east']: crimson } }),
        B([s * 6.5 + (s < 0 ? -0.9 : -0.1), 45.8, -2.6], [1, 2, 2], gold),
      ],
    },
  ];
}

const crownSpire = (name, x, y, z, w, h, rx, rz, mat = gold) =>
  rotBox(name, 'head', [x, y + h / 2, z], [w, h, 1], [rx, 0, rz], mat);

const bones = [
  // ---- BODY: dark-purple gothic cuirass, corseted waist, gold filigree belt, layered inner under-gown
  {
    name: 'body', pivot: [0, 20, 0],
    cubes: [
      // dark inner root-entangled under-robe seen through front gown split (wider than legs so no coplanar east/west!)
      B([-4.8, 1.2, -3.6], [10, 19, 7], innerRoot),
      // corseted lower waist (overlaps under-robe by 0.6 px so ZERO coplanar up/down!)
      B([-5.2, 19.6, -3.8], [10, 6, 8], corset),
      // ornate gilded royal hip belt + crimson waist sash (proud on all 4 sides)
      B([-6.2, 18.8, -4.6], [12, 3, 9], gold),
      // emerald sovereign belt gem (proud forward, offset Y from belt rims)
      B([-1.5, 19.3, -5.4], [3, 2, 1], emCore),
      // sculpted regal chest cuirass with gothic V-filigree (overlaps waist by 0.6 px)
      B([-6.8, 25.0, -4.4], [14, 7, 9], cuirass),
      // subtle dark-crimson sovereign sternum panel (proud by 0.6 px, inset from chest top/bottom)
      B([-2.5, 26.2, -5.0], [5, 5, 1], crimson),
      // raised gold sovereign collar-yoke & chest clasp across shoulders (overlaps chest by 0.5 px)
      B([-7.8, 31.3, -4.8], [16, 2, 10], robe),
      B([-5.0, 31.8, -5.5], [10, 1, 1], gold),
      // glowing emerald throat brooch (overlaps collar-yoke cleanly, no coplanar z/y!)
      B([-1.0, 30.5, -5.6], [2, 2, 1], emCore),
    ],
  },

  // ---- LAYERED FLARED ROYAL GOWN PANELS (angled outward for majestic bell silhouette + inverted-V front opening!)
  {
    name: 'skirt_l', parent: 'body', pivot: [-5.2, 19.5, 0], rot: [0, 0, 9],
    cubes: [
      B([-7.6, 0.8, -4.4], [4, 19, 9], robeHem, { mask: hemMask(11) }),
      // crimson & gold royal hip drape (offset clearly outward + inset from top/bottom!)
      B([-8.2, 11.2, -3.5], [1, 8, 7], crimson),
    ],
  },
  {
    name: 'skirt_r', parent: 'body', pivot: [5.2, 19.5, 0], rot: [0, 0, -9],
    cubes: [
      B([3.6, 0.8, -4.4], [4, 19, 9], robeHem, { mask: hemMask(19) }),
      B([7.2, 11.2, -3.5], [1, 8, 7], crimson),
    ],
  },
  // graceful inverted-V gold-trimmed crimson front gown lapels flanking the open moss split
  rotBox('stole_l', 'body', [-4.6, 10.6, -4.6], [2, 17, 1], [0, 0, 7], crimson, {
    detail: { north: (x, y) => (x === 1 ? '#ecc85c' : null) },
  }),
  rotBox('stole_r', 'body', [4.6, 10.6, -4.6], [2, 17, 1], [0, 0, -7], crimson, {
    detail: { north: (x, y) => (x === 0 ? '#ecc85c' : null) },
  }),
  {
    name: 'skirt_back', parent: 'body', pivot: [0, 19.5, 3.6], rot: [9, 0, 0],
    cubes: [
      B([-6.8, 0.8, 2.3], [14, 19, 3], robeHem, { mask: hemMask(27) }),
    ],
  },

  // ---- HIGH COLLAR: swept bat-wing fins + pleated rear gothic fan
  ...collarSide('l'),
  ...collarSide('r'),
  {
    name: 'collar_back', parent: 'body', pivot: [0, 32, 4.6], rot: [-18, 0, 0],
    cubes: [
      B([-5.5, 31.8, 4.3], [11, 9, 1], robe, { faceMat: { north: crimson } }),
      B([-6, 40.3, 4.1], [12, 1, 1], gold),
    ],
  },

  // ---- TRAILING IMPERIAL CAPE (animated by SpireMobModel: cape.xRot trails while walking)
  {
    name: 'cape', parent: 'body', pivot: [0, 32.0, 5.2], rot: [12, 0, 0],
    cubes: [
      B([-7, 30.8, 4.9], [14, 2, 1], gold),
      B([-7.5, 8.2, 5.4], [15, 23, 1], robeHem, { faceMat: { north: crimson } }),
      B([-8.5, 1.0, 5.7], [17, 8, 1], robeHem, { faceMat: { north: crimson }, mask: hemMask(41) }),
    ],
  },

  // ---- HEAD: sculpted dark gothic hood, deep shadow face, fierce glowing emerald eyes, tall jagged gold crown
  {
    name: 'head', parent: 'body', pivot: [0, 33, 0],
    cubes: [
      // shadowed neck column (overlaps torso yoke cleanly by 0.6 px)
      B([-2.2, 32.4, -2.2], [4, 3, 4], hoodVoid),
      // deep recessed abyssal void face core
      B([-3.5, 34.4, -3.5], [7, 7, 7], hoodVoid),
      // sharp fierce imperious glowing emerald eyes (inward-dipped brow slant \/ for regal menace!)
      B([-2.9, 37.3, -3.9], [2, 2, 1], emCore, {
        detail: {
          north: (x, y) => {
            if (x === 1 && y === 0) return '#0a050e'; // fierce inward brow dip
            if (x === 1 && y === 1) return '#ffffff'; // piercing glint
            return null;
          },
        },
      }),
      B([0.9, 37.3, -3.9], [2, 2, 1], emCore, {
        detail: {
          north: (x, y) => {
            if (x === 0 && y === 0) return '#0a050e'; // fierce inward brow dip
            if (x === 0 && y === 1) return '#ffffff'; // piercing glint
            return null;
          },
        },
      }),
      // sculpted thick hood side cowls (staggered Y bounds vs head core -> ZERO coplanar up/down!)
      B([-5.0, 34.0, -4.6], [2, 8, 9], hood),
      B([3.0, 34.0, -4.6], [2, 8, 9], hood),
      // hood back wall & sculpted chin cowl lip (staggered Y/Z -> ZERO coplanar overlaps!)
      B([-3.6, 34.2, 3.8], [7, 8, 1], hood),
      B([-3.6, 33.7, -4.3], [7, 1, 1], hood),
      // arched gothic hood crown + overhanging pointed brow peak
      B([-4.6, 41.6, -5.0], [9, 2, 10], hood),
      B([-2.0, 43.1, -5.7], [4, 1, 8], hood),
      // burnished royal crown circlet (overlaps hood top cleanly)
      B([-4.8, 43.2, -4.8], [10, 2, 9], gold),
      // emerald sovereign forehead gem mounted proud on crown band
      B([-1.0, 43.5, -5.5], [2, 2, 1], emCore),
    ],
  },
  // graceful swept hood tail draping cleanly over rear collar
  rotBox('hood_tail', 'head', [0, 41.2, 5.8], [5, 3, 5], [-26, 0, 0], hood),
  rotBox('hood_tail_tip', 'hood_tail', [0, 39.2, 8.2], [3, 2, 4], [-18, 0, 0], hood),

  // 7 dramatic tilted jagged gothic gold crown spires
  crownSpire('crown_c', 0, 44.8, -4.2, 2, 7, 10, 0, gold),
  crownSpire('crown_c_tip', 0, 51.2, -4.3, 1, 3, 14, 0, emGlow),
  crownSpire('crown_fl', -2.7, 44.8, -3.9, 1, 6, 8, -14, gold),
  crownSpire('crown_fr', 2.7, 44.8, -3.9, 1, 6, 8, 14, gold),
  crownSpire('crown_sl', -4.6, 44.5, -1.5, 1, 5, 2, -26, darkGold),
  crownSpire('crown_sr', 4.6, 44.5, -1.5, 1, 5, 2, 26, darkGold),
  crownSpire('crown_bl', -2.8, 44.5, 3.1, 1, 4, -18, -16, darkGold),
  crownSpire('crown_br', 2.8, 44.5, 3.1, 1, 4, -18, 16, darkGold),

  // ---- LEFT ARM: ornate pauldron, royal sleeve, bell cuff, clawed hand w/ emerald puppet-curse orb
  {
    name: 'arm_l', parent: 'body', pivot: [-8.8, 30.8, 0], rot: [-14, 0, 14],
    cubes: [
      B([-11.6, 28.2, -3.0], [5, 5, 6], cuirass),
      B([-12.0, 32.6, -3.5], [5, 1, 7], gold),
      B([-10.8, 21.8, -2.0], [4, 7, 4], robe),
    ],
  },
  {
    name: 'arm_l_low', parent: 'arm_l', pivot: [-8.8, 22.2, 0], rot: [-26, 0, -4],
    cubes: [
      B([-10.8, 14.8, -2.2], [4, 7, 4], robe),
      B([-11.2, 14.4, -2.6], [5, 1, 5], gold),
      B([-10.4, 9.2, -0.3], [3, 6, 4], robeHem, { faceMat: { west: crimson }, mask: hemMask(53) }),
      B([-10.3, 11.7, -2.0], [3, 3, 4], skin),
      B([-10.1, 10.1, -2.3], [1, 2, 1], skin),
      B([-8.5, 10.1, -2.3], [1, 2, 1], skin),
      B([-9.8, 9.0, -4.4], [2, 2, 2], emCore),
    ],
  },

  // ---- RIGHT ARM + TOWERING GNARLED IMPERIAL SCEPTER
  {
    name: 'arm_r', parent: 'body', pivot: [8.8, 30.8, 0], rot: [-16, 0, -14],
    cubes: [
      B([6.6, 28.2, -3.0], [5, 5, 6], cuirass),
      B([7.0, 32.6, -3.5], [5, 1, 7], gold),
      B([6.8, 21.8, -2.0], [4, 7, 4], robe),
    ],
  },
  {
    name: 'arm_r_low', parent: 'arm_r', pivot: [8.8, 22.2, 0], rot: [-30, 0, 5],
    cubes: [
      B([6.8, 14.8, -2.2], [4, 7, 4], robe),
      B([6.2, 14.4, -2.6], [5, 1, 5], gold),
      B([7.4, 9.2, -0.3], [3, 6, 4], robeHem, { faceMat: { east: crimson }, mask: hemMask(61) }),
      B([7.3, 11.7, -2.0], [3, 3, 4], skin),
    ],
  },
  {
    name: 'weapon', parent: 'arm_r_low', pivot: [8.8, 13.0, -0.5], rot: [42, 0, 6],
    cubes: [
      // gnarled golden-bound imperial staff gripped cleanly inside hand
      B([8.3, 0.8, -1.0], [1, 33, 1], wood),
      // lower golden pommel & grip/shaft rings
      B([7.8, 0.3, -1.5], [2, 2, 2], darkGold),
      B([7.8, 11.5, -1.5], [2, 2, 2], gold),
      B([7.8, 23.5, -1.5], [2, 2, 2], gold),
      // ornate scepter chalice crown (overlapping Y -> ZERO coplanar!)
      B([7.3, 32.8, -2.0], [3, 2, 3], gold),
      B([6.8, 34.4, -2.5], [4, 1, 4], gold),
      // blazing faceted emerald crystal core
      B([7.3, 35.1, -2.0], [3, 5, 3], emGlow),
      B([7.8, 39.7, -1.5], [2, 2, 2], emCore),
    ],
  },
  // 4 flared golden claw prongs cradling the scepter's emerald crystal
  rotBox('staff_prong_fl', 'weapon', [6.7, 37.6, -2.6], [1, 5, 1], [18, 0, -20], gold),
  rotBox('staff_prong_fr', 'weapon', [10.9, 37.6, -2.6], [1, 5, 1], [18, 0, 20], gold),
  rotBox('staff_prong_bl', 'weapon', [6.7, 37.6, 1.6], [1, 5, 1], [-18, 0, -20], gold),
  rotBox('staff_prong_br', 'weapon', [10.9, 37.6, 1.6], [1, 5, 1], [-18, 0, 20], gold),

  // ---- LEGS (tucked inside split front gown, dark royal boots cleanly grounded at y=0)
  {
    name: 'leg_l', parent: 'body', pivot: [-2.4, 15, 0],
    cubes: [
      B([-3.8, 2.5, -1.6], [3, 13, 3], innerRoot),
      B([-4.0, 0, -2.8], [3, 3, 5], bootM),
    ],
  },
  {
    name: 'leg_r', parent: 'body', pivot: [2.4, 15, 0],
    cubes: [
      B([0.8, 2.5, -1.6], [3, 13, 3], innerRoot),
      B([1.0, 0, -2.8], [3, 3, 5], bootM),
    ],
  },
];

module.exports = { queen: { render: 'cutout', glow: true, scale: 0.78, bones } };
