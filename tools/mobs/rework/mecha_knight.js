// Mecha Knight (Glory Elite, issue #65) — rework 2026-12-19 (Round 2 polish).
// STS2 identity (docs/design/glory.md, specs_glory_v2a.js): towering brass-and-steel clockwork knight —
//   glowing green glass specimen-jar head with iron screw lid & cage struts, riveted barrel brass cuirass with
//   glowing cyan reactor core, segmented belly plates & articulated hip tassets, massive layered brass pauldrons,
//   twin back exhaust stacks & arched cyan pressure hoses, hydraulic steel/brass legs on pointed brass sabatons,
//   broad silver-steel greatsword in right hand (arm_r), three-clawed flamethrower gauntlet w/ cyan fuel tank on left (arm_l).
// Animated bones (SCRIPTED): body, head, arm_l (+ _low), arm_r (+ _low), leg_l (+ _low), leg_r (+ _low), weapon, claws.
const { S, pat, glow, all, spots, stripes, shine, plate, B, rotBox } = require('../kit2');

// ---- Palette: warm burnished brass, gunmetal steel, dark forged iron, glowing cyan core & toxic-green jar
const brass      = pat(S('#fff0b4', '#f0cf72', '#d2a446', '#a4782a', '#745018'), plate({ rows: 4, rivet: true }));
const brassFlat  = pat(S('#fff0b4', '#f0cf72', '#d2a446', '#a4782a', '#745018'), plate({ rows: 0, rivet: true }));
const brassDark  = pat(S('#d6ae56', '#b08636', '#886222', '#5e4214'), plate({ rows: 0, rivet: false }));
const brassSeg   = pat(S('#e8c264', '#c2983e', '#987228', '#6a4c18'), plate({ rows: 2, rivet: false }));
const goldRim    = pat(S('#fff6be', '#f6d66c', '#d4a43a', '#9c701e'), shine(1.2, 0.3));
const steel      = pat(S('#edf2f8', '#c6d0dc', '#9aa6b6', '#707c8c', '#4c5664'), plate({ rows: 0, rivet: true }));
const steelShaft = pat(S('#e6ecf4', '#bcc6d4', '#8e9aaa', '#667080'), shine(1.1, 0.35));
const darkIron   = pat(S('#7c828e', '#5c626e', '#424650', '#2c3038', '#1c1e24'), shine(0.8, 0.3));
const leather    = pat(S('#986840', '#784e2c', '#58381e', '#3c2412'), stripes('#3c2412', { period: 3, width: 1, amount: 0.5 }));
const swordBlade = pat(
  S('#ffffff', '#edf2fa', '#c8d2e2', '#9aa6ba', '#6e7a90'),
  all(shine(1.3, 0.25), (f, x, y, w) => ((f === 'north' || f === 'south') && w === 3 && x === 1 && y >= 2 ? 1.1 : 0)),
);
const cyanPipe   = pat(S('#b8fbff', '#6ee0f2', '#3eb6d0', '#2484a0', '#185c74'), all(shine(1.1, 0.35), stripes('#1a6680', { period: 3, width: 1, amount: 0.45 })));
const cyanGlow   = glow(pat(S('#ffffff', '#c8fcff', '#6ee4fc', '#2eb4dc'), shine(0.9, 0.4)));
const flameGlow  = glow(S('#fff8c8', '#ffd060', '#ff8c28', '#d84e14'));

// Glowing green specimen jar: bright glass highlight + floating eerie bio-specimen silhouette & eyes
const jarGlass = glow({
  ...S('#e8ffc8', '#b8f484', '#84d852', '#58b032', '#388420'),
  pattern: all(
    spots('#2e761a', { cell: 4, r: 1.5, seed: 9, amount: 0.55 }),
    shine(1.0, 0.22),
  ),
});
const jarFace = (x, y, w, hh) => {
  // Eerie floating specimen head silhouette + piercing dark eyes inside the fluid jar
  if (y >= 2 && y <= 5 && x >= 2 && x <= w - 3) {
    if (y === 3 && (x === 2 || x === w - 3)) return '#0d2e06';
    if (y === 4 && (x === 2 || x === w - 3)) return '#1b4e10';
    if (y === 5 && x >= 3 && x <= w - 4) return '#276a16';
    if (y === 2 && x >= 3 && x <= w - 4) return '#489a28';
  }
  // Crisp glass highlight streak
  if (x === 1 && y >= 1 && y <= hh - 2) return '#f4ffe0';
  return null;
};

// Radial glowing cyan core detail on the 5x5 chest reactor
const reactorDetail = (x, y) => {
  const d = Math.hypot(x - 2, y - 2);
  if (d < 1.0) return '#ffffff';
  if (d < 1.8) return '#c8fcff';
  if (d < 2.4) return '#58daf6';
  return '#1f7c9c';
};

// ---- Articulated hydraulic legs (wide heroic A-stance, sabatons level at y=0)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const sx = s * 5.5;
  return [
    {
      name: n, parent: 'body', pivot: [sx, 21, 0], rot: [0, 0, s * -5],
      cubes: [
        B([sx - 2, 11, -2], [4, 10, 4], steelShaft),
        // Beefy riveted brass cuisse thigh armor wrapping proud around thigh
        B([sx - 3, 12.5, -2.5], [6, 7, 5], brassFlat),
        // Outer hip actuator bolt cap (y=16..19, below thigh top y=19.5)
        B([sx + (s < 0 ? -3.6 : 1.6), 16, -1.5], [2, 3, 3], darkIron),
      ],
    },
    {
      name: n + '_low', parent: n, pivot: [sx, 11, 0], rot: [0, 0, s * 5],
      cubes: [
        // Dark-iron knee joint drum
        B([sx - 2.5, 9, -2.5], [5, 3, 5], darkIron),
        // Sculpted protruding brass knee cop
        B([sx - 2, 9.5, -4], [4, 4, 2], goldRim),
        // Steel shin hydraulic core
        B([sx - 2, 2.5, -2], [4, 7, 4], steelShaft),
        // Heavy riveted brass greave armor (z=-3.2..1.8, cleanly distinct from shin z=-2..2)
        B([sx - 2.5, 3.2, -3.2], [5, 5, 5], brass),
        // Dark-iron ankle brace strap (y=2.1..3.1, cleanly below greave y=3.2)
        B([sx - 2.5, 2.1, -2.6], [5, 1, 5], darkIron),
        // Heavy riveted brass sabaton foot (grounded cleanly at y=0)
        B([sx - 3, 0, -3.5], [6, 3, 6], brassFlat),
        // Pointed armored toe cap (z=-6.5..-3.5, zero overlap on y=0)
        B([sx - 2.5, 0, -6.5], [5, 2, 3], brassDark),
        // Rear iron heel spur (z=2.5..4.5)
        B([sx - 2, 0, 2.5], [4, 2, 2], darkIron),
      ],
    },
    // Rear hydraulic piston strut behind the shin
    rotBox(n + '_piston', n + '_low', [sx, 6.5, 2.6], [2, 7, 2], [10, 0, 0], steel),
  ];
});

// ---- Multi-layered riveted brass pauldrons (angled armor plates)
const pauldrons = [['arm_l', 'pauldron_l', -1], ['arm_r', 'pauldron_r', 1]].flatMap(([arm, pn, s]) => [
  rotBox(pn, arm, [s * 12.8, 39.2, 0], [8, 5, 9], [0, 0, s * -14], brassFlat),
  rotBox(pn + '_top', pn, [s * 12.3, 42.1, 0], [6, 2, 7], [0, 0, s * -10], goldRim),
  rotBox(pn + '_lame', pn, [s * 14.2, 35.6, 0], [6, 3, 8], [0, 0, s * -6], brassDark),
  rotBox(pn + '_trim', pn, [s * 15.8, 39.2, 0], [2, 3, 5], [0, 0, s * -14], darkIron),
]);

// ---- Articulated brass hip tassets (angled armor skirts framing the waist)
const tassets = [
  rotBox('tasset_fl', 'body', [-4.5, 19.2, -5.8], [5, 6, 1], [-14, 12, 8], brassFlat),
  rotBox('tasset_fr', 'body', [4.5, 19.2, -5.8], [5, 6, 1], [-14, -12, -8], brassFlat),
  rotBox('tasset_l', 'body', [-8.4, 19.5, 0], [1, 6, 8], [0, 0, 16], brassFlat),
  rotBox('tasset_r', 'body', [8.4, 19.5, 0], [1, 6, 8], [0, 0, -16], brassFlat),
  rotBox('tasset_b', 'body', [0, 19.2, 5.6], [11, 6, 1], [14, 0, 0], brassDark),
];

// ---- Back twin exhaust stacks + arched cyan shoulder pressure hoses (cleanly connected to boiler & chest)
const backGear = [-1, 1].flatMap(s => {
  const tag = s < 0 ? 'l' : 'r';
  return [
    rotBox('exhaust_' + tag, 'body', [s * 5.2, 41.5, 8.6], [3, 9, 3], [-16, 0, s * -10], darkIron),
    rotBox('exhaust_' + tag + '_cap', 'exhaust_' + tag, [s * 5.2, 46.2, 8.6], [4, 2, 4], [0, 0, 0], brassDark),
    rotBox('exhaust_' + tag + '_glow', 'exhaust_' + tag, [s * 5.2, 47.4, 8.6], [2, 1, 2], [0, 0, 0], flameGlow),
    // Two-segment curved cyan hose arching smoothly from boiler flank into shoulder collar
    rotBox('hose_' + tag + '_a', 'body', [s * 7.6, 39.2, 7.2], [2, 5, 2], [24, 0, s * -28], cyanPipe),
    rotBox('hose_' + tag + '_b', 'body', [s * 9.2, 41.4, 3.6], [2, 2, 7], [14, s * -14, 0], cyanPipe),
  ];
});

// ---- Three-pronged mechanical flamethrower claws on left gauntlet (tightened menacing pincer)
const clawProngs = [
  ['claw_0', [-13.6, 14.8, -2.0], [2, 4, 2], [-14, 0, 16]],
  ['claw_1', [-10.4, 14.8, -2.0], [2, 4, 2], [-14, 0, -16]],
  ['claw_2', [-12.0, 14.8, 2.3],  [2, 4, 2], [18, 0, 0]],
].flatMap(([cn, pos, sz, r]) => [
  rotBox(cn, 'claws', pos, sz, r, brassDark),
  rotBox(cn + '_tip', cn, [pos[0], pos[1] - 2.8, pos[2]], [1, 3, 1], [r[0] * -1.2, 0, r[2] * -1.2], goldRim),
]);

const bones = [
  // ---- Main torso: pelvis, segmented brass belly, towering barrel cuirass, glowing cyan reactor, back boiler
  {
    name: 'body', pivot: [0, 21, 0],
    cubes: [
      B([-6.5, 19.5, -4.5], [13, 4, 9], darkIron),
      B([-2, 16.5, -5.4], [4, 5, 2], brassDark),
      B([-7.5, 22.5, -5.2], [15, 2, 10], brassDark),
      B([-2.5, 22, -6], [5, 3, 1], goldRim),
      B([-5.5, 24.5, -4], [11, 5, 8], darkIron),
      B([-6.5, 25, -4.8], [13, 2, 9], brassSeg),
      B([-7.5, 27.3, -5.3], [15, 2, 10], brassSeg),
      // Colossal barrel brass cuirass
      B([-9.5, 29.5, -6], [19, 11, 12], brass),
      // Sculpted upper chest pectoral relief & lower sternum plate
      B([-8.5, 34.5, -7.2], [17, 5, 2], brassFlat),
      B([-7, 30, -6.8], [14, 4, 1], brassDark),
      // Armored gorget / collar base (y=40.5..42.3, clean boundary before head flange at y=42.3)
      B([-6, 40.5, -5], [12, 2, 10], darkIron),
      B([-5.5, 41.3, -4.8], [11, 1, 9], brassDark),
      // Glowing cyan chest reactor: dark-iron housing -> gold bezel -> glowing cyan lens
      B([-4, 31.5, -8.2], [8, 7, 2], darkIron),
      B([-3.5, 32, -8.6], [7, 6, 1], goldRim),
      B([-2.5, 32.5, -9], [5, 5, 1], cyanGlow, { detail: { north: reactorDetail } }),
      // Rear clockwork engine boiler housing & glowing back pressure gauge
      B([-7, 30, 5.8], [14, 10, 5], darkIron),
      B([-6, 31.5, 10.5], [12, 7, 3], brassFlat),
      B([-2.5, 33, 13.2], [5, 4, 1], cyanGlow, { detail: { south: reactorDetail } }),
      // Back shoulder gear flanges (y=36.5..39.5, cleanly below boiler y=40)
      B([-8.5, 36.5, 5.2], [3, 3, 2], goldRim),
      B([5.5, 36.5, 5.2], [3, 3, 2], goldRim),
    ],
  },
  ...tassets,
  ...backGear,

  // ---- Head: iconic glowing green specimen glass jar with iron cage struts, heavy screw lid & valve cap
  {
    name: 'head', parent: 'body', pivot: [0, 42.3, 0],
    cubes: [
      B([-4.5, 42.3, -4.5], [9, 1, 9], darkIron),
      B([-4, 43.3, -4], [8, 8, 8], jarGlass, { detail: { north: jarFace } }),
      ...[[-4.3, -4.3], [3.3, -4.3], [-4.3, 3.3], [3.3, 3.3]].map(([cx, cz]) => B([cx, 43.5, cz], [1, 7, 1], darkIron)),
      B([-4.5, 51, -4.5], [9, 2, 9], darkIron),
      B([-3.5, 52.8, -3.5], [7, 1, 7], brassDark),
      B([-1.5, 53.6, -1.5], [3, 2, 3], goldRim),
    ],
  },

  // ---- Left arm (flamethrower claw gauntlet — angled outward + ready)
  {
    name: 'arm_l', parent: 'body', pivot: [-12, 38.5, 0], rot: [-14, 0, 14],
    cubes: [
      B([-13.2, 37, -2], [3, 3, 4], darkIron),
      B([-14.5, 29.5, -2.5], [5, 8, 5], steel),
      B([-14, 27.5, -2], [4, 3, 4], darkIron),
    ],
  },
  {
    name: 'arm_l_low', parent: 'arm_l', pivot: [-12, 29, 0], rot: [-24, 0, 0],
    cubes: [
      B([-15, 20, -3], [6, 9, 6], brass),
      B([-15.5, 20.5, -3.5], [7, 2, 7], goldRim),
      // Pressurized cyan flamethrower fuel tank + dark-iron clamp straps
      B([-17.5, 21.5, -2], [3, 7, 4], cyanPipe),
      B([-18, 22.8, -2.5], [4, 1, 5], darkIron),
      B([-18, 26.2, -2.5], [4, 1, 5], darkIron),
      // Heavy dark-iron flamethrower palm housing + glowing molten ignition nozzle
      B([-14.5, 16.5, -2.5], [5, 4, 5], darkIron),
      B([-13, 14.8, -1.6], [2, 2, 2], flameGlow),
    ],
  },
  { name: 'claws', parent: 'arm_l_low', pivot: [-12, 16.5, 0], cubes: [] },
  ...clawProngs,

  // ---- Right arm (broad silver-steel knightly greatsword — angled outward + unobstructed)
  {
    name: 'arm_r', parent: 'body', pivot: [12, 38.5, 0], rot: [-14, 0, -14],
    cubes: [
      B([10.2, 37, -2], [3, 3, 4], darkIron),
      B([9.5, 29.5, -2.5], [5, 8, 5], steel),
      B([10, 27.5, -2], [4, 3, 4], darkIron),
    ],
  },
  {
    name: 'arm_r_low', parent: 'arm_r', pivot: [12, 29, 0], rot: [-24, 0, 0],
    cubes: [
      B([9, 20, -3], [6, 9, 6], brass),
      B([8.5, 20.5, -3.5], [7, 2, 7], goldRim),
      B([9.5, 16, -2.5], [5, 4, 5], brassDark),
      B([10, 16.5, -3.3], [4, 3, 1], goldRim),
    ],
  },
  // Broad knightly greatsword: angled forward & slightly OUTWARD (rz=+10) so face & reactor stay 100% clear!
  {
    name: 'weapon', parent: 'arm_r_low', pivot: [12, 17.5, -0.5], rot: [56, 0, 10],
    cubes: [
      B([10.5, 10, -2], [3, 2, 3], goldRim),
      B([11, 12, -1.5], [2, 8, 2], leather),
      B([8.5, 19.8, -2.5], [7, 2, 4], goldRim),
      // Reinforced dark-iron blade ricasso collar (4x3x2) -> sleek broad gleaming silver blade (3x20x1)
      B([10, 21.8, -1.5], [4, 3, 2], darkIron),
      B([10.5, 24.8, -1], [3, 19, 1], swordBlade),
      B([11, 43.8, -1], [2, 3, 1], swordBlade),
      B([11.5, 46.8, -1], [1, 2, 1], swordBlade),
    ],
  },
  rotBox('weapon_guard_l', 'weapon', [8.2, 21.3, -0.5], [3, 2, 2], [0, 0, -24], goldRim),
  rotBox('weapon_guard_r', 'weapon', [15.8, 21.3, -0.5], [3, 2, 2], [0, 0, 24], goldRim),

  ...pauldrons,
  ...legs,
];

module.exports = { mecha_knight: { render: 'cutout', glow: true, bones } };
