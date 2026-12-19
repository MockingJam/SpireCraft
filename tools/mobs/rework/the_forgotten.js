// The Forgotten — Glory Normal rework (issue #64 / #63).
// STS2 design: a haunting hovering weathered riveted iron helm-face / extinguished censer suspended in midair —
// stout faceted brushed-iron helm body with heavy riveted brow & cheek plates, a domed ash-vented censer crown
// with top iron suspension ring, a recessed dark barred furnace mouth-grille, twin protruding riveted ocular
// bezels framing OVERSIZED glowing sickly yellow-green goggle lenses, dangling rusted iron censer chains below,
// and delicate wisps of ghostly pale smoke curling upward from the crown vents!
//
// Bone tree (SpireMobModel.scripted uses body, head, tent_0..2; hover=true):
//   body (0, 9.5, 0)        — riveted iron helm-censer core, cheek plates, barred mouth-grille, huge glowing goggles, chains
//   ├─ head (0, 14.5, 0)    — vented censer dome lid & forged iron suspension ring
//   └─ tent_0..2            — 3 curling ghostly pale-ash smoke wisps rising cleanly from crown vents
const { S, pat, glow, all, shine, plate, B, rotBox } = require('../kit2');

// Weathered brushed riveted iron helm-censer metal
const ironHelm = pat(
  S('#f2f4f8', '#ccd0d8', '#a2a8b2', '#787e88', '#525862'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.28 }),
);
const ironDark = pat(
  S('#8a909a', '#666c76', '#484d56', '#30343b', '#1e2026'),
  plate({ rows: 0, rivet: false, rim: true, shineAt: 0.32 }),
);
const bezelBrass = pat(
  S('#d4d88c', '#b4ba68', '#8e964c', '#687034'),
  shine(0.95, 0.3),
);
const goggleGlow = glow(S('#ffffe0', '#e8ff86', '#b8df44', '#7ca420'));
const smokeWisp = S('#ffffff', '#e6ecf2', '#c8d0da', '#a6b0bc');

// Dark recessed barred censer mouth-grille on 6x3 lower chin plate north face
const mouthGrille = (x, y) => {
  if (y === 0 || y === 2) return '#32363e';
  return x % 2 === 0 ? '#14161a' : '#787e88';
};

// Oversized eerie glowing goggle lens detail (3x3 north face): dark inner pupil ring + crisp specular catchlight!
const goggleDetail = left => (x, y) => {
  if (x === 1 && y === 1) return '#1c2410';
  if ((left ? x === 0 : x === 2) && y === 0) return '#ffffff';
  return null;
};

const bones = [
  {
    name: 'body',
    pivot: [0, 8.5, 0],
    cubes: [
      // Main stout riveted iron helm-censer core (10x6x8, compact height so in-game MobSizes keeps helm full-sized!)
      B([-5, 5.5, -4], [10, 6, 8], ironHelm),
      // Heavy protruding riveted brow band across top of helm
      B([-5, 10.5, -4], [10, 1, 8], ironDark, { inflate: 0.25 }),
      // Stepped lower iron jaw / censer basin & barred furnace mouth-grille!
      B([-3.5, 3.5, -3], [7, 2, 6], ironDark),
      B([-3, 3.8, -3.6], [6, 2, 1], ironHelm, { detail: { north: mouthGrille } }),
      B([-2, 2.5, -2], [4, 1, 4], ironDark),             // compact bottom censer finial bowl
      // Twin protruding riveted ocular goggle bezels (flush in front of helm at z = -5..-4)
      B([-4.5, 6.5, -5], [4, 4, 1], bezelBrass),
      B([0.5, 6.5, -5], [4, 4, 1], bezelBrass),
      // Oversized glowing sickly chartreuse goggle lenses inset cleanly in front of bezels (z = -5.2)
      B([-4, 7, -5.2], [3, 3, 0], goggleGlow, { detail: { north: goggleDetail(true) } }),
      B([1, 7, -5.2], [3, 3, 0], goggleGlow, { detail: { north: goggleDetail(false) } }),
      // Side iron censer trunnion ear-bolts & rear ash-exhaust louver
      B([-6, 7, -1.5], [1, 3, 3], ironDark),
      B([5, 7, -1.5], [1, 3, 3], ironDark),
      B([-3, 6.5, 4], [6, 4, 1], ironDark),
      // Short iron censer chain lugs tucked right under the jaw (clear of bowl x=-2..2, keeps vertical bbox tight!)
      B([-3, 2.5, -0.5], [1, 1, 1], ironDark),
      B([2, 2.5, -0.5], [1, 1, 1], ironDark),
    ],
  },
  // Angled riveted iron cheek-flange plates giving the helm authentic armored depth
  rotBox('cheek_l', 'body', [-5.3, 7.2, -2.5], [1, 4, 4], [0, -18, 8], ironHelm),
  rotBox('cheek_r', 'body', [5.3, 7.2, -2.5], [1, 4, 4], [0, 18, -8], ironHelm),
  // Vaulted vented iron censer crown lid & low forged iron suspension loop
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 12.5, 0],
    cubes: [
      B([-4, 11.5, -3], [8, 2, 6], ironHelm),
      B([-2.5, 13.5, -2], [5, 1, 4], ironDark),
      B([-1.5, 14.5, -0.5], [3, 1, 1], bezelBrass),      // compact crown hanging lug
    ],
  },
  // 3 low curling ghostly pale-ash smoke wisps drifting back off the censer crown (tent_0..2, keeps bbox tight!)
  ...[
    [-2.5, 13, 1.5, -52, -24],
    [2.5, 13, 1.5, -52, 24],
    [0, 13.5, 2, -62, 6],
  ].map(([x, y, z, rx, rz], i) => ({
    name: 'tent_' + i,
    parent: 'head',
    pivot: [x, y, z],
    rot: [rx, 0, rz],
    cubes: [
      B([x - 0.5, y, z - 0.5], [1, 2, 1], smokeWisp),
      B([x - 1, y + 2, z - 1], [2, 1, 2], smokeWisp),
    ],
  })),
];

module.exports = { the_forgotten: { render: 'cutout', glow: true, bones } };
