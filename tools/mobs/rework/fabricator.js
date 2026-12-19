// Fabricator — Glory Normal rework (issue #64 / #63).
// STS2 design: a spider-legged brass workshop pod piloted from its open top cockpit by a manic grinning
// blue-grey goblin engineer in a red vest & peaked navy cap; riveted brass boiler pod with equatorial
// bronze girdle, front assembly hatch, side pressure gauges; four arching mechanical spider-legs ending in
// golden sickle claws grounded cleanly at y = 0; and four overhead articulated cable-arms with 3-pronged steel grippers.
//
// Bone tree (SpireMobModel.scripted uses body, head, leg_fl/fr/bl/br, tent_0..3):
//   body (0, 12, 0)         — faceted riveted brass pod (flush-cap sphere), bronze girdle, front hatch, gauges
//   ├─ pilot (0, 18, 0)     — cockpit rim, red vest torso, arms gripping brass control levers
//   │   └─ head (0, 23, 0)  — grinning goblin engineer, big eyes, bulbous nose, angled 3D ears, navy peaked cap & goggles
//   ├─ leg_fl/fr/bl/br      — iron hip mounts -> angled hydraulic struts -> high brass knees -> curved golden sickle claws (y=0)
//   └─ tent_0..3            — 4 articulated overhead assembly arms with elbow collars & 3-pronged steel claw grippers
const { S, pat, glow, all, spots, shine, plate, folds, eyes, face, mouth, B, rotBox } = require('../kit2');

// Riveted warm Glory brass, darkened bronze trim, workshop steel & copper
const brassPod = pat(
  S('#fff2b2', '#f0cf72', '#d2a446', '#a87c2c', '#7a561c'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.3 }),
);
const brassSmooth = pat(
  S('#fff4bc', '#f4d57c', '#d8ae50', '#ae8232', '#7e5a1e'),
  shine(1.15, 0.28),
);
const bronzeTrim = pat(
  S('#b88b48', '#926a30', '#6e4d20', '#4c3414'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.32 }),
);
const darkIron = pat(
  S('#8a8e9a', '#686c78', '#4a4e5a', '#32353e', '#202228'),
  plate({ rows: 0, rivet: false, rim: true, shineAt: 0.3 }),
);
const steel = pat(
  S('#f2f6fc', '#ccd4e0', '#9ea8b8', '#727c8c', '#4c5462'),
  shine(1.0, 0.28),
);
const copper = pat(S('#f0a876', '#d28452', '#ad6236', '#824420'), shine(0.95, 0.3));
const forgeGlow = glow(S('#fff6b0', '#ffba44', '#ee761c'));

// Goblin engineer pilot materials
const goblinSkin = pat(
  S('#ccdeec', '#a8bfd4', '#86a0b8', '#68829c', '#4f667e'),
  spots('#6e88a2', { cell: 5, r: 1.5, seed: 4, amount: 0.45 }),
);
const redVest = pat(S('#f06c56', '#d24c38', '#aa3628', '#7e241a'), folds(3));
const navyCap = pat(S('#6074a0', '#485a82', '#344264', '#232e48'), shine(0.5, 0.35));

// Front furnace/factory hatch detail (6x6 face): iron frame, rivets, brass handle & slit
const hatchDetail = (x, y, w, h) => {
  if (x === 0 || x === w - 1 || y === 0 || y === h - 1) return '#6a5030';
  if (x === w - 2 && (y === 2 || y === 3)) return '#f4d57c';
  if (y === 2 && x >= 1 && x <= 3) return '#ffae38';
  return null;
};

// Side pressure gauge dial (3x3 face): white face with red pressure needle
const gaugeDetail = (x, y) => {
  if (x === 1 && y === 1) return '#d83828';
  if (x === 2 && y === 0) return '#d83828';
  return '#f6f2e4';
};

// Goblin engineer face (7x6 north face): big lively eyes + mischievous toothy grin
const pilotFace = face(
  eyes({ y: 1, gap: 1, size: 2, white: '#fffbe8', iris: '#e8b824', pupil: '#141008', brow: '#4d647c' }),
  mouth(4, 5, { color: '#381218', teeth: [0, 2, 4], tooth: '#fff8e4' }),
);

// Flush-cap riveted brass pod centered at (0, 12, 0) — ZERO overlapping coplanar faces!
const podCubes = [
  B([-6, 7, -6], [12, 10, 12], brassPod),              // core boiler body
  B([-5, 6, -5], [10, 1, 10], bronzeTrim),             // flush lower belly cap
  B([-3, 5, -3], [6, 1, 6], darkIron),                 // bottom exhaust sump
  B([-5, 17, -5], [10, 1, 10], bronzeTrim),            // flush cockpit deck ring
  B([-5, 8, -7], [10, 8, 1], brassPod),                // flush front convex plate
  B([-5, 8, 6], [10, 8, 1], brassPod),                 // flush back convex plate
  B([-7, 8, -5], [1, 8, 10], brassPod),                // flush left convex plate
  B([6, 8, -5], [1, 8, 10], brassPod),                 // flush right convex plate
  // Equatorial bronze reinforcement band (centered symmetrically so inflate clears all 4 sides)
  B([-6, 11, -6], [12, 2, 12], bronzeTrim, { inflate: 0.4 }),
  // Front recessed factory hatch (flush in front of front plate z = -8..-7)
  B([-3, 8, -8], [6, 6, 1], darkIron, { detail: { north: hatchDetail } }),
  B([-2, 10.5, -8.2], [3, 1, 1], forgeGlow),           // subtle glowing assembly vent slit
  // Twin side brass pressure gauges & rear copper boiler pipes
  B([-8, 13, -1.5], [1, 3, 3], copper, { detail: { east: gaugeDetail } }),
  B([7, 13, -1.5], [1, 3, 3], copper, { detail: { west: gaugeDetail } }),
  B([-3.5, 9, 7], [2, 6, 2], copper),
  B([1.5, 9, 7], [2, 6, 2], copper),
];

// Four spider-mechanical brass legs grounded cleanly at y = 0 (chained pivots so joints stay locked!)
const legs = [['leg_fl', -1, -1], ['leg_fr', 1, -1], ['leg_bl', -1, 1], ['leg_br', 1, 1]].flatMap(([n, sx, sz]) => {
  const hx = sx * 6.5, hz = sz * 5.5;
  const yaw = sx * sz * -34;
  const kx = hx + sx * 8;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [hx, 11, hz],
      rot: [0, yaw, 0],
      cubes: [
        // Heavy iron hip turret mount
        B([hx - 1.5, 9.5, hz - 1.5], [3, 3, 3], darkIron),
        // Outward horizontal hydraulic boom
        B([sx < 0 ? hx - 8 : hx, 10, hz - 1], [8, 2, 2], darkIron),
        // Brass hydraulic collar sleeve
        B([sx < 0 ? hx - 5.5 : hx + 2.5, 9.5, hz - 1.5], [3, 3, 3], bronzeTrim),
      ],
    },
    // High arching brass knee rising up and outward
    {
      name: n + '_knee',
      parent: n,
      pivot: [kx, 11, hz],
      rot: [0, 0, sx * 22],
      cubes: [
        B([kx - 1.5, 9.5, hz - 1.5], [3, 7, 3], brassSmooth),
        B([kx - 1, 16.5, hz - 1], [2, 2, 2], bronzeTrim, { inflate: 0.08 }),
      ],
    },
    // Sweeping golden sickle blade leg curving smoothly down to ground y = 0!
    {
      name: n + '_claw',
      parent: n + '_knee',
      pivot: [kx, 15.5, hz],
      rot: [0, 0, sx * -32],
      cubes: [
        B([kx + sx * 1 - 1.5, 8.2, hz - 1], [3, 8, 2], brassSmooth),
        B([kx + sx * 1 - 1, 2.2, hz - 1], [2, 6, 2], brassSmooth),
        B([kx + sx * 1 - 0.5, 0.2, hz - 0.5], [1, 2, 1], steel),
      ],
    },
  ];
});

// Four overhead articulated assembly cable-arms with bronze joints & 3-pronged steel pincer grippers
const arms = [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([sx, sz], i) => {
  const bx = sx * 4.5, bz = sz * 4.5;
  return [
    {
      name: 'tent_' + i,
      parent: 'body',
      pivot: [bx, 17, bz],
      rot: [sz * -24, 0, sx * -34],
      cubes: [
        B([bx - 1, 16.5, bz - 1], [2, 2, 2], bronzeTrim),
        B([bx - 0.5, 18.5, bz - 0.5], [1, 8, 1], darkIron),
        B([bx - 1, 22, bz - 1], [2, 2, 2], copper),
      ],
    },
    {
      name: 'tent_' + i + '_fore',
      parent: 'tent_' + i,
      pivot: [bx, 26.5, bz],
      rot: [sz * 22, 0, sx * 52],
      cubes: [
        B([bx - 1, 26, bz - 1], [2, 2, 2], bronzeTrim),
        B([bx - 0.5, 28, bz - 0.5], [1, 7, 1], darkIron),
        B([bx - 1.5, 35, bz - 1.5], [3, 1, 3], steel),
        // Three articulated steel gripper prongs
        B([bx - 1.5, 36, bz - 1.5], [1, 3, 1], steel),
        B([bx + 0.5, 36, bz - 1.5], [1, 3, 1], steel),
        B([bx - 0.5, 36, bz + 0.5], [1, 3, 1], steel),
      ],
    },
  ];
});

const bones = [
  { name: 'body', pivot: [0, 12, 0], cubes: podCubes },
  {
    name: 'pilot',
    parent: 'body',
    pivot: [0, 18, 0],
    cubes: [
      // Open cockpit rim coaming
      B([-4, 18, -4], [8, 2, 8], darkIron),
      // Goblin torso in red workshop vest with brass buttons
      B([-3.5, 19, -2.5], [7, 5, 5], redVest, {
        detail: { north: (x, y) => (x === 3 && (y === 1 || y === 3) ? '#fff2b2' : null) },
      }),
      // Goblin arms reaching forward to dual brass control levers
      B([-5.5, 19.5, -3], [2, 4, 4], goblinSkin),
      B([3.5, 19.5, -3], [2, 4, 4], goblinSkin),
      B([-3.5, 20, -4.5], [1, 3, 1], brassSmooth),
      B([2.5, 20, -4.5], [1, 3, 1], brassSmooth),
    ],
  },
  {
    name: 'head',
    parent: 'pilot',
    pivot: [0, 24, 0],
    cubes: [
      // Wide expressive goblin engineer head
      B([-3.5, 24, -3.5], [7, 6, 6], goblinSkin, { detail: { north: pilotFace } }),
      // Bulbous goblin nose protruding cleanly
      B([-1, 25.5, -4.5], [2, 2, 1], goblinSkin),
      // Peaked navy engineer cap + bill + brass goggles pushed onto brow
      B([-4, 29.5, -4], [8, 2, 7], navyCap),
      B([-3.5, 29.5, -6], [7, 1, 2], navyCap),
      B([-3, 30.2, -4.5], [2, 2, 1], brassSmooth, { detail: { north: () => '#8cecff' } }),
      B([1, 30.2, -4.5], [2, 2, 1], brassSmooth, { detail: { north: () => '#8cecff' } }),
    ],
  },
  // Expressive 3D angled goblin ears (tilted boxes — no flat 0px triangles!)
  rotBox('ear_l', 'head', [-5.2, 27.5, -0.5], [4, 2, 1], [0, 12, -24], goblinSkin),
  rotBox('ear_r', 'head', [5.2, 27.5, -0.5], [4, 2, 1], [0, -12, 24], goblinSkin),
  ...legs,
  ...arms,
];

module.exports = { fabricator: { render: 'cutout', glow: true, bones } };
