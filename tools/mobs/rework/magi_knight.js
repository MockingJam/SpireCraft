// Magi Knight (Glory Elite — Knight Gang, issue #65) — rework 2026-12-19.
// STS2 identity (docs/design/glory.md, specs_glory_v2a.js): tall slender arcane knight —
//   iconic crenellated stone rook-turret head with carved masonry, corbelled parapet & recessed dark window holding a
//   glowing lime-green arcane rune, layered tattered brown shoulder capelet with ornate gold diamond brooch, flowing
//   long tattered cloak (cape, zero Z-fighting), gold-trimmed dark-slate & stitched leather armor, tall cuffed tan
//   pointed-toe boots grounded at y=0, sculpted crystal-crowned arcane warstaff (weapon on arm_r_low) & arcane ward-buckler (arm_l_low).
// Animated bones (SCRIPTED): body, head, arm_l (+ _low), arm_r (+ _low), leg_l (+ _low), leg_r (+ _low), cape, weapon.
const { S, pat, glow, all, shine, plate, folds, stitched, stripes, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// ---- Palette: carved warm rook sandstone, rich weathered brown cloak, dark slate armor, burnished gold, glowing arcane lime
const brickPat = (f, x, y) => {
  if (f === 'up' || f === 'down') return (x === 0 || y === 0 ? 0.5 : 0);
  const row = y % 3;
  if (row === 2) return 0.9;
  const col = (x + (Math.floor(y / 3) % 2) * 2) % 4;
  return col === 0 ? 0.65 : (row === 0 ? -0.35 : 0);
};
const rookStone  = pat(S('#f2e4c4', '#d8c49e', '#b69e7a', '#8e7858', '#68563c'), all(brickPat, shine(0.6, 0.35)));
const stoneTrim  = pat(S('#e8d8b4', '#c8b28c', '#a28c68', '#7a6648'), shine(0.9, 0.3));
const cloakBrown = pat(S('#ce9e70', '#ac7c52', '#8c603c', '#6c482a', '#4c321c'), folds(4));
const cloakDark  = pat(S('#a87a52', '#885e3a', '#684628', '#4a301a', '#322010'), folds(3));
const cloakGold  = pat(
  S('#c89668', '#a4764c', '#845a36', '#644226', '#462c18'),
  all(folds(4), (f, x, y, w, hh) => (f !== 'up' && f !== 'down' && y === hh - 4 ? { color: '#f0c858', t: 0.9 } : 0)),
);
const slateArmor = pat(S('#6c748a', '#4e566a', '#383e4e', '#262a36', '#181a22'), plate({ rows: 0, rivet: true }));
const leather    = pat(S('#986842', '#784e2e', '#5a3820', '#3e2614'), stitched);
const tanBoot    = pat(S('#f4e2b4', '#dac290', '#b89e6c', '#90784c', '#6a5634'), all(stitched, shine(0.7, 0.35)));
const gold       = pat(S('#fff6be', '#f6d468', '#d4a438', '#9a6e1e'), shine(1.2, 0.3));
const darkVoid   = S('#161a18', '#0e1210', '#080a08');
const runeGlow   = glow(S('#f6ffd8', '#d4ff70', '#8ce02c', '#4ca418'));
const staffShaft = pat(S('#646a7c', '#464c5c', '#303442', '#1e202a'), stripes('#d4a438', { period: 5, width: 1, amount: 0.65 }));

// Crisp glowing arcane rune cross/star sigil inside the rook turret's dark window embrasure
const runeDetail = (x, y, w, hh) => {
  const cx = Math.floor(w / 2), cy = Math.floor(hh / 2);
  if (x === cx && y === cy) return '#ffffff';
  if ((x === cx && Math.abs(y - cy) <= 2) || (y === cy && Math.abs(x - cx) <= 1)) return '#d8ff72';
  if (Math.abs(x - cx) === 1 && Math.abs(y - cy) === 1) return '#78cc28';
  return '#101610';
};

// ---- Tall slender legs in stitched leather breeches & iconic cuffed tan pointed-toe boots (grounded at y=0)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const sx = s * 3.8;
  return [
    {
      name: n, parent: 'body', pivot: [sx, 19, 0], rot: [0, 0, s * -5],
      cubes: [
        B([sx - 2.0, 10.5, -2.0], [4, 9, 4], leather),
        // Gold-trimmed dark-slate thigh poleyn strip
        B([sx - 1.5, 11.5, -2.5], [3, 6, 1], slateArmor),
      ],
    },
    {
      name: n + '_low', parent: n, pivot: [sx, 10.5, 0], rot: [0, 0, s * 5],
      cubes: [
        // Flared tan boot cuff folded over knee
        B([sx - 2.5, 8.8, -2.5], [5, 2, 5], tanBoot),
        // Tall slender tan leather boot shaft
        B([sx - 2.0, 2.0, -2.0], [4, 7, 4], tanBoot),
        // Grounded flat tan boot sole (y=0..2, z=-3.5..2.5)
        B([sx - 2.5, 0, -3.5], [5, 2, 6], tanBoot),
      ],
    },
    // Iconic upturned pointed boot toe tip (angled upward cleanly above y=0, zero Z-fighting!)
    rotBox(n + '_toe', n + '_low', [sx, 1.6, -4.6], [3, 2, 3], [-24, 0, 0], tanBoot),
  ];
});

// ---- Layered tattered brown mantle / shoulder flaps (organic draped capelet, zero rigid brick!)
const mantleFlaps = [
  rotBox('mantle_l', 'capelet', [-8.4, 29.8, 0], [3, 9, 9], [0, 0, 18], cloakGold, { mask: ragged(3, 13) }),
  rotBox('mantle_r', 'capelet', [ 8.4, 29.8, 0], [3, 9, 9], [0, 0, -18], cloakGold, { mask: ragged(3, 19) }),
  rotBox('mantle_fl', 'capelet', [-4.6, 28.5, -4.8], [5, 9, 1], [-10, 14, 6], cloakGold, { mask: ragged(3, 23) }),
  rotBox('mantle_fr', 'capelet', [ 4.6, 28.5, -4.8], [5, 9, 1], [-10, -14, -6], cloakGold, { mask: ragged(3, 29) }),
  // Angled lower surcoat tasset panels hanging from the gold-buckled belt
  rotBox('skirt_fl', 'body', [-4.0, 16.5, -4.3], [4, 7, 1], [-10, 12, 6], slateArmor),
  rotBox('skirt_fr', 'body', [ 4.0, 16.5, -4.3], [4, 7, 1], [-10, -12, -6], slateArmor),
  rotBox('skirt_l',  'body', [-6.4, 16.8,  0.0], [1, 7, 6], [0, 0, 14], cloakDark, { mask: ragged(2, 31) }),
  rotBox('skirt_r',  'body', [ 6.4, 16.8,  0.0], [1, 7, 6], [0, 0, -14], cloakDark, { mask: ragged(2, 37) }),
];

const bones = [
  // ---- Tall regal torso: leather & gold-trimmed dark-slate battle-mage cuirass
  {
    name: 'body', pivot: [0, 19, 0],
    cubes: [
      // Pelvis & gold-buckled battle-mage belt
      B([-5.5, 17.5, -3.5], [11, 3, 7], leather),
      B([-6.0, 20.5, -4.0], [12, 2, 8], slateArmor),
      B([-2.0, 20.0, -4.6], [4, 3, 1], gold),
      // Slender dark-slate & leather cuirass torso
      B([-5.0, 22.5, -3.5], [10, 4, 7], leather),
      B([-6.5, 26.5, -4.0], [13, 8, 8], slateArmor),
      // Gold vertical breastplate trim strip & raised collar ring
      B([-1.5, 23.0, -4.3], [3, 10, 1], gold),
      B([-5.0, 34.5, -3.8], [10, 2, 7], stoneTrim),
    ],
  },

  // ---- Broad hooded tattered brown capelet with ornate diamond gold brooch (cleanly draping over shoulders & cloak!)
  {
    name: 'capelet', parent: 'body', pivot: [0, 33.5, 0],
    cubes: [
      // High draped mantle cowl collar around neck & shoulders (y=32..35, z=-4.6..4.4)
      B([-7.5, 32.0, -4.6], [15, 3, 9], cloakBrown),
      // Ornate gold chest brooch clasp + glowing emerald centerpiece jewel
      B([-2.0, 30.8, -5.8], [4, 4, 1], gold),
      B([-1.0, 31.8, -6.3], [2, 2, 1], runeGlow),
    ],
  },
  // Rear upper mantle drape angled flush over top of long cloak (width 14 != collar 15 -> zero air gap, zero Z-fighting!)
  rotBox('mantle_back', 'capelet', [0, 29.8, 5.3], [14, 7, 1], [14, 0, 0], cloakGold, { mask: ragged(3, 41) }),
  ...mantleFlaps,

  // ---- Long flowing tattered brown royal cloak (tucked cleanly at z=4.2 right into shoulder collar — zero floating gap!)
  {
    name: 'cape', parent: 'body', pivot: [0, 33.0, 4.2], rot: [12, 0, 0],
    cubes: [
      B([-6.5, 7.0, 4.2], [13, 26, 1], cloakBrown, { mask: ragged(5, 53) }),
    ],
  },
  rotBox('cape_side_l', 'cape', [-7.2, 20.0, 4.6], [3, 22, 1], [4, 18, 8], cloakDark, { mask: ragged(4, 61) }),
  rotBox('cape_side_r', 'cape', [ 7.2, 20.0, 4.6], [3, 22, 1], [4, -18, -8], cloakDark, { mask: ragged(4, 67) }),

  // ---- Head: ICONIC crenellated stone rook turret with corbelled cornice, 4 merlons & glowing green rune window
  {
    name: 'head', parent: 'body', pivot: [0, 36.2, 0],
    cubes: [
      // Carved stone rook base plinth collar
      B([-4.0, 35.8, -4.0], [8, 1, 8], stoneTrim),
      // Main carved masonry rook turret body (9x7x9 — stately castle-rook proportions!)
      B([-4.5, 36.8, -4.5], [9, 7, 9], rookStone),
      // Deep dark recessed gothic embrasure window on front of turret + glowing emerald arcane rune inside!
      B([-2.5, 37.8, -4.9], [5, 5, 1], darkVoid),
      B([-1.5, 38.3, -5.2], [3, 4, 1], runeGlow, { detail: { north: runeDetail } }),
      // Side stone window buttress pilasters framing the dark embrasure
      B([-4.1, 37.8, -5.1], [1, 5, 1], stoneTrim),
      B([ 3.1, 37.8, -5.1], [1, 5, 1], stoneTrim),
      // Flared corbelled machicolation parapet cornice (11x2x11 overhanging turret!)
      B([-5.5, 43.8, -5.5], [11, 2, 11], stoneTrim),
      // 4 crisp corner rook battlements / crenellated merlons (3x2x3 at each corner, y=45.8..47.8!)
      ...[[-5.5, -5.5], [2.5, -5.5], [-5.5, 2.5], [2.5, 2.5]].map(([mx, mz]) => B([mx, 45.8, mz], [3, 2, 3], rookStone)),
      // Recessed inner turret crown roof ([-2..2], strictly inside merlons -> ZERO overlap!)
      B([-2.0, 45.8, -2.0], [4, 1, 4], darkVoid),
    ],
  },

  // ---- Left arm (outward battle-mage stance bearing gold-trimmed arcane ward-buckler for Shield Bash!)
  {
    name: 'arm_l', parent: 'body', pivot: [-9.0, 32.5, 0], rot: [-14, 0, 14],
    cubes: [
      B([-11.0, 25.0, -2.0], [4, 7, 4], cloakDark),
      B([-10.5, 23.0, -1.5], [3, 2, 3], slateArmor),
    ],
  },
  {
    name: 'arm_l_low', parent: 'arm_l', pivot: [-9.0, 24.0, 0], rot: [-26, 0, 0],
    cubes: [
      B([-11.0, 16.5, -2.0], [4, 7, 4], slateArmor),
      B([-11.5, 17.5, -2.5], [5, 2, 5], gold),
      B([-10.5, 13.5, -1.5], [3, 3, 3], leather),
    ],
  },
  // Compact ornate gold-rimmed arcane ward-buckler strapped cleanly to left forearm
  {
    name: 'ward', parent: 'arm_l_low', pivot: [-12.2, 18.0, 0], rot: [0, 10, 8],
    cubes: [
      B([-12.8, 13.5, -3.5], [1, 9, 7], slateArmor),
      B([-13.3, 14.5, -2.5], [1, 7, 5], gold),
      B([-13.7, 16.5, -1.5], [1, 3, 3], runeGlow),
    ],
  },

  // ---- Right arm (outward battle-mage stance gripping sculpted crystal-crowned arcane warstaff!)
  {
    name: 'arm_r', parent: 'body', pivot: [9.0, 32.5, 0], rot: [-16, 0, -14],
    cubes: [
      B([7.0, 25.0, -2.0], [4, 7, 4], cloakDark),
      B([7.5, 23.0, -1.5], [3, 2, 3], slateArmor),
    ],
  },
  {
    name: 'arm_r_low', parent: 'arm_r', pivot: [9.0, 24.0, 0], rot: [-24, 0, 0],
    cubes: [
      B([7.0, 16.5, -2.0], [4, 7, 4], slateArmor),
      B([6.5, 17.5, -2.5], [5, 2, 5], gold),
      B([7.5, 13.5, -1.5], [3, 3, 3], leather),
    ],
  },
  // Sculpted gold-and-slate arcane warstaff crowned with glowing lime Magic-Bomb crystal orb (rz=+18 clears turret cleanly!)
  {
    name: 'weapon', parent: 'arm_r_low', pivot: [9.0, 15.0, -0.5], rot: [50, 0, 18],
    cubes: [
      // Pointed gold butt-cap & banded dark-slate warstaff shaft (cleanly clears ground!)
      B([8.0, 4.0, -1.5], [2, 2, 2], gold),
      B([8.5, 6.0, -1.0], [1, 29, 1], staffShaft),
      // Flared ornate gold staff head socket
      B([7.5, 35.0, -2.0], [3, 2, 3], gold),
      B([8.0, 37.0, -1.5], [2, 2, 2], slateArmor),
      // Radiant glowing emerald-lime arcane Magic-Bomb crystal orb hovering inside gold prongs!
      B([7.5, 40.2, -2.0], [3, 3, 3], runeGlow),
      B([8.0, 39.7, -1.5], [2, 4, 2], runeGlow),
    ],
  },
  // 4 sculpted angled gold cradle prongs framing the glowing arcane crystal orb
  rotBox('staff_prong_l', 'weapon', [6.2, 39.8, -0.5], [1, 5, 1], [0, 0, -24], gold),
  rotBox('staff_prong_r', 'weapon', [11.8, 39.8, -0.5], [1, 5, 1], [0, 0,  24], gold),
  rotBox('staff_prong_f', 'weapon', [9.0, 39.8, -3.3], [1, 5, 1], [24, 0,  0], gold),
  rotBox('staff_prong_b', 'weapon', [9.0, 39.8,  2.3], [1, 5, 1], [-24, 0, 0], gold),

  ...legs,
];

module.exports = { magi_knight: { render: 'cutout', glow: true, bones } };
