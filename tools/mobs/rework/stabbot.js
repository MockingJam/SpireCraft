// Stabbot — Glory Normal rework (issue #64 / #63).
// STS2 design: a grounded crimson-enameled brass clockwork orb drone with riveted brass trim, recessed dark
// CRT visor showing its glowing orange "play" triangle, aggressive armored crimson piston turrets launching
// twin long gleaming steel lance-spikes from both flanks, and sturdy articulated mechanical walker legs
// with brass joints and clawed stabilizer feet planted cleanly on y = 0.
//
// Bone tree (SpireMobModel.scripted uses body, leg_l, leg_r):
//   body (0, 12, 0)         — flush-cap enameled crimson sphere, riveted brass equator collar, CRT visor, top spike fin
//   ├─ spike_l / spike_r    — crimson armored piston cuffs -> brass collars -> gleaming tapered steel lance spikes
//   └─ leg_l / leg_r        — brass hip mounts -> angled hydraulic struts -> clawed stabilizer feet grounded at y = 0
const { S, pat, glow, all, shine, plate, B, rotBox } = require('../kit2');

const redShell = pat(
  S('#ffb4a2', '#f07c68', '#d65642', '#ac3a2c', '#7c241c'),
  all(shine(1.1, 0.3), plate({ rows: 0, rivet: true, rim: false, shineAt: 0.3 })),
);
const redCuff = pat(
  S('#f89684', '#de6450', '#b84232', '#8a2a20'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.28 }),
);
const brassTrim = pat(S('#fff0a8', '#e6be58', '#bc9034', '#8a641e'), plate({ rows: 0, rivet: true, rim: true }));
const darkIron = pat(S('#747a86', '#545a66', '#3b404a', '#262a30'), shine(0.8, 0.3));
const steelLance = pat(
  S('#ffffff', '#dde4ee', '#b2bccb', '#8690a0', '#5c6472'),
  shine(1.25, 0.25),
);
const screenGlow = glow(S('#ffd898', '#ffa83e', '#e46c18'));

const PLAY = ['.O...', '.OO..', '.OOO.', '.OO..', '.O...'];
const playIcon = (x, y) => (PLAY[y] && PLAY[y][x] === 'O' ? '#ffb848' : '#1b1b24');

const spikeArm = s => {
  const side = s < 0 ? 'l' : 'r';
  const bx = s * 5;
  return [
    {
      name: 'spike_' + side,
      parent: 'body',
      pivot: [bx, 12.5, 0],
      rot: [0, 0, s * 14],
      cubes: [
        // Heavy brass shoulder turret ring
        B([s < 0 ? -7 : 5, 10.5, -2], [2, 4, 4], brassTrim),
        // Armored crimson piston barrel housing
        B([s < 0 ? -11 : 7, 11, -1.5], [4, 3, 3], redCuff),
        // Dark-iron lance collar
        B([s < 0 ? -12 : 11, 11.5, -1], [1, 2, 2], darkIron),
        // Long gleaming steel lance blade tapering cleanly to needle point
        B([s < 0 ? -16 : 12, 11.5, -1], [4, 2, 2], steelLance),
        B([s < 0 ? -19 : 16, 12, -0.5], [3, 1, 1], steelLance),
      ],
    },
  ];
};

// Sturdy articulated mechanical walker legs planted cleanly on y = 0
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 2.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 7, 0],
      cubes: [
        // Brass hip axle
        B([lx - 1, 5.5, -1], [2, 2, 2], brassTrim),
        // Upper strut & knee collar
        B([lx - 1, 1.5, -1], [2, 4, 2], darkIron),
        B([lx - 1.5, 3, -1.5], [3, 1, 3], brassTrim),
        // Wide grounded steel stabilizer foot + front/back toe claws (y = 0..1.5)
        B([lx - 1.5, 0, -2.5], [3, 1, 5], darkIron),
        B([lx - 1, 0, -3.5], [2, 1, 1], steelLance),
        B([lx - 1, 0, 2.5], [2, 1, 1], darkIron),
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 12, 0],
    cubes: [
      // Flush-cap spherical crimson automaton chassis (ZERO Z-fighting!)
      B([-4, 8, -4], [8, 8, 8], redShell),
      B([-3, 16, -3], [6, 1, 6], redShell),
      B([-3, 7, -3], [6, 1, 6], darkIron),
      B([-3, 9, -5], [6, 6, 1], darkIron),               // recessed dark CRT bezel
      B([-3, 9, 4], [6, 6, 1], redShell),
      B([-5, 9, -3], [1, 6, 6], redShell),
      B([4, 9, -3], [1, 6, 6], redShell),
      // Riveted brass equatorial belt (centered symmetrically)
      B([-4, 11.5, -4], [8, 1, 8], brassTrim, { inflate: 0.35 }),
      // Aggressive red dorsal fin-blade crest on top
      B([-0.5, 17, -2.5], [1, 2, 5], redCuff),
      B([-0.5, 19, -1.5], [1, 1, 3], steelLance),
      // Glowing orange CRT play-triangle screen
      B([-2.5, 9.5, -5.2], [5, 5, 0], screenGlow, { detail: { north: playIcon } }),
      // Rear exhaust vent
      B([-2, 10, 5], [4, 4, 1], darkIron),
    ],
  },
  ...spikeArm(-1),
  ...spikeArm(1),
  ...legs,
];

module.exports = { stabbot: { render: 'cutout', glow: true, bones } };
