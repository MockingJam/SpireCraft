// Brute Raider (Ruby Raider - Brute), Act 1 Overgrowth rework (issue #64 / #63).
// STS2 design: a towering squat wide-shouldered powerhouse in a padded crimson gambeson with heavy leather belt,
// huge cloth-wrapped brawling forearms with iron knuckle-gauntlets, riveted dark-iron pauldrons & knee guards,
// and a menacing dark-iron horned war-helm with glowing amber eyes.
//
// Bone tree (SCRIPTED animation uses body, head, arm_l, arm_r, leg_l, leg_r; plus _low & pauldron/horn children):
//   body (0,13,0) upright — pelvis + quilted crimson gambeson skirt + waist + belt + barrel chest + gorget
//   ├─ head (0,29,0)      — dark iron horned war-helm, riveted brow & jaw, fierce amber eyes, curved ivory horns
//   ├─ arm_l / arm_r (±10.5,26.5,0) — riveted sloped pauldrons + wrapped biceps → arm_*_low (heavy forearms + iron gauntlets)
//   └─ leg_l / leg_r (±4.5,13,0)    — thick thighs → leg_*_low (greaves, riveted knee cops, heavy iron-toed boots)
//
// Anti z-fighting: outer armor/belt/brow/knuckle plates sit clear or use inflate 0.02..0.15; skirt flaps offset off pelvis.
const { S, pat, all, stripes, shine, plate, folds, stitched, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// --- Smooth materials (no per-pixel noise; cool shadow -> warm highlight ramps)
const gambeson = pat(
  S('#e25b50', '#c4423a', '#a2302d', '#7d2022', '#59151a'),
  all(
    (f, x, y, w, h) => {
      if (f === 'up' || f === 'down') return 0;
      // diamond-quilted padded seams + horizontal ribbing
      const seam = ((x + y) % 5 === 0 || (x - y + 40) % 5 === 0) ? 0.55 : 0;
      const puff = ((x + y) % 5 === 2) ? -0.35 : 0;
      return seam + puff + (y >= h - 2 ? 0.5 : 0);
    },
    shine(0.45, 0.32),
  ),
);
const crimsonTrim = pat(S('#ef7a68', '#d45248', '#ae3632', '#822222'), folds(3));
const wrapCloth = pat(
  S('#dfd9cf', '#c4bdb1', '#a69e92', '#877f75', '#686159'),
  all(
    (f, x, y) => {
      if (f === 'up' || f === 'down') return 0;
      // angled bandage wrappings around the massive arms
      const band = (y + Math.floor(x / 3)) % 3;
      return band === 0 ? 0.85 : band === 1 ? -0.35 : 0.1;
    },
    shine(0.4, 0.28),
  ),
);
const darkIron = pat(
  S('#a05a50', '#86463e', '#6a3630', '#4e2824', '#341a18'),   // 2026-12-22: STS2 has no grey plate - padded red-brown
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.3 }),
);
const helmIron = pat(
  S('#6e4440', '#563432', '#402624', '#2c1a1a', '#1c1010'),   // dark red hood
  plate({ rows: 0, rivet: false, rim: true, shineAt: 0.28 }),
);
const steelTrim = pat(S('#d8ccbc', '#bcae9c', '#9e9080', '#807464'), plate({ rows: 0, rivet: true, rim: true, shineAt: 0.25 }));
const leather = pat(S('#8d5f3e', '#6f482e', '#543522', '#3c2417'), all(stitched, shine(0.4, 0.35)));
const bootLeather = pat(S('#6c4b36', '#533828', '#3d281c', '#291a12'), stitched);
const trousers = pat(S('#b8aa98', '#9b8d7c', '#7d7162', '#60564a'), folds(4));
const brass = pat(S('#a8a090', '#8a8274', '#6c6558', '#4e4940'), shine(1.1, 0.3));
const boneHorn = pat(
  S('#fbf3dc', '#e5d8b8', '#c8b894', '#a39270', '#7a6c52'),
  (f, x, y) => (f !== 'up' && f !== 'down' && y % 3 === 0 ? 0.45 : 0),
);
const skinHand = pat(S('#d6b89e', '#bc9c82', '#9e7f68', '#7d6250'), shine(0.35, 0.3));

// --- Menacing visored helm face (8 x 7 north face): recessed dark slit, big fierce 2x2 amber eyes, barred chin guard
const helmFace = (x, y, w) => {
  // recessed dark eye slit (rows 2..3)
  if ((y === 2 || y === 3) && x >= 1 && x <= w - 2) {
    if (x === 1 && y === 2) return '#fff2a0';
    if (x === 2 && y === 2) return '#ffaa28';
    if (x === 1 && y === 3) return '#e87c18';
    if (x === 2 && y === 3) return '#ffbe30';
    if (x === 6 && y === 2) return '#fff2a0';
    if (x === 5 && y === 2) return '#ffaa28';
    if (x === 6 && y === 3) return '#e87c18';
    if (x === 5 && y === 3) return '#ffbe30';
    if (x === 3 || x === 4) return y === 2 ? '#4a505e' : '#333844';
    return '#141118';
  }
  if (y === 1 && x >= 1 && x <= w - 2) return (x === 3 || x === 4) ? '#2a2e38' : '#3c414e';
  if (y === 5 && (x === 2 || x === 4 || x === 5)) return '#181a22';
  if (y === 5 && (x === 1 || x === 6)) return '#a9b3c2';
  return null;
};
const jawGrille = (x, y, w) => (y === 0 && (x === 1 || x === 3 || x === 5) ? '#181a22' : y === 1 && (x === 0 || x === w - 1) ? '#cfd6e0' : null);

// --- Legs: wide grounded stance, thick thighs, riveted steel knee cops, heavy iron-toed boots (feet at y = 0)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 4.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 13, 0],
      rot: [0, 0, s * -4],
      cubes: [
        B([lx - 2.5, 7, -2.5], [5, 6, 5], trousers),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 7.5, 0],
      rot: [0, 0, s * 4],
      cubes: [
        B([lx - 2.5, 3, -2.5], [5, 5, 5], trousers),
        B([lx - 3, 6, -3.5], [6, 3, 2], steelTrim, { inflate: 0.02 }),       // riveted steel knee cop
        B([lx - 3, 0, -4.5], [6, 3, 8], bootLeather),                        // heavy stomping boot
        B([lx - 3, 0, -5], [6, 2, 2], darkIron, { inflate: 0.02 }),          // iron toe cap
        B([lx - 3, 2.5, -3], [6, 1, 6], leather, { inflate: 0.05 }),         // boot cuff
      ],
    },
  ];
});

// --- Massive brawling arms: layered riveted pauldrons, wrapped biceps, thicker heavy forearms, studded iron knuckles
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
  const ax = s * 10.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [ax, 26.5, 0],
      rot: [-8, 0, s * -10],
      cubes: [
        B([ax - 2.5, 20, -2.5], [5, 7, 5], wrapCloth),
        B([ax - 3.5, 24.5, -4], [7, 4, 8], darkIron, { inflate: 0.04 }),     // heavy shoulder pauldron
        B([ax - 3.5, 23.5, -3.5], [7, 1, 7], steelTrim, { inflate: 0.06 }),  // riveted lower pauldron rim
      ],
    },
    // angled upper shoulder plate flaring cleanly over shoulder joint
    rotBox(n + '_cap', n, [ax + s * 0.5, 28.5, 0], [8, 2, 8], [0, 0, s * 16], darkIron, { inflate: 0.02 }),
    {
      name: n + '_low',
      parent: n,
      pivot: [ax, 20.5, 0],
      rot: [-22, 0, 0],
      cubes: [
        B([ax - 3, 13.5, -3], [6, 7, 6], wrapCloth),                         // oversized brawling forearm
        B([ax - 3, 14.5, -3], [6, 2, 6], leather, { inflate: 0.08 }),        // leather wrist-bind
        B([ax + (s < 0 ? -3.4 : 2.4), 15, -2.5], [1, 5, 5], steelTrim),      // outer forearm iron guard
        B([ax - 3, 9.5, -3], [6, 4, 6], skinHand),                           // massive clenched fist
        B([ax - 3, 10, -3.6], [6, 2, 2], darkIron, { inflate: 0.03 }),       // iron knuckle-duster bar
        ...[-2, 0, 2].map(dx => B([ax + dx - 0.5, 10.5, -4.4], [1, 1, 1], steelTrim)), // knuckle studs
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 13, 0],
    cubes: [
      // pelvis & quilted crimson tasset flaps (flush below waist at y=15)
      B([-6.5, 11, -4], [13, 4, 8], gambeson),
      B([-6, 8.8, -4.3], [12, 3, 1], crimsonTrim, { inflate: 0.02 }),        // front gambeson skirt flap
      B([-6, 8.8, 3.3], [12, 3, 1], crimsonTrim, { inflate: 0.02 }),         // back skirt flap
      // muscular waist + thick war-belt + riveted brass buckle
      B([-6, 15, -4], [12, 4, 8], gambeson),
      B([-6.5, 15.5, -4.5], [13, 3, 9], leather, { inflate: 0.03 }),
      B([-2, 15.5, -5.2], [4, 3, 1], brass),
      // massive broad barrel chest in padded crimson gambeson
      B([-8, 19, -5], [16, 9, 10], gambeson),
      // cross-chest stitched leather baldric ending cleanly under shoulder straps (zero coplanar side overlap!)
      B([-7, 18.6, -5.3], [3, 9, 1], leather, { inflate: 0.02 }),
      B([4, 18.6, -5.3], [3, 9, 1], leather, { inflate: 0.02 }),
      B([-7, 18.6, 4.3], [3, 9, 1], leather, { inflate: 0.02 }),
      B([4, 18.6, 4.3], [3, 9, 1], leather, { inflate: 0.02 }),
      B([-7, 27.6, -5], [3, 1, 10], leather, { inflate: 0.04 }),
      B([4, 27.6, -5], [3, 1, 10], leather, { inflate: 0.04 }),
      B([-5.5, 27.5, -4.5], [11, 2, 9], darkIron, { inflate: 0.03 }),        // iron collar gorget
    ],
  },
  // angled pectoral armor plate on chest front for bold silhouette depth
  rotBox('chest_plate', 'body', [0, 25, -5], [10, 4, 1], [-8, 0, 0], darkIron, { inflate: 0.02 }),
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 29, 0],
    cubes: [
      B([-3, 28, -3], [6, 2, 6], darkIron),                                  // armored neck
      B([-4, 29.5, -4.5], [8, 7, 8], helmIron, { detail: { north: helmFace } }),
      B([-4.5, 34, -5], [9, 2, 9], darkIron, { inflate: 0.02 }),             // heavy riveted brow band
      B([-3, 36.5, -3.5], [6, 1, 6], helmIron),                              // domed helm crown
      B([-3.5, 29, -4.9], [7, 2, 1], darkIron, { inflate: 0.02, detail: { north: jawGrille } }), // barred iron jaw guard
    ],
  },
  // curved ivory war-horns sweeping outward then curling sharply up
  ...horn('horn_l', 'head', [-4, 34, -0.5], [[3, 2, -10, -64], [3, 2, -10, 32], [3, 1, -8, 30]], boneHorn),
  ...horn('horn_r', 'head', [4, 34, -0.5], [[3, 2, -10, 64], [3, 2, -10, -32], [3, 1, -8, -30]], boneHorn),
  ...arms,
  ...legs,
];

module.exports = { brute_raider: { render: 'cutout', bones } };
