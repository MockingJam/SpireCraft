// Osty (Necrobinder's Skeletal Hand Companion), Act 1 Overgrowth rework (issue #64 / #63, REWORK.md M15).
// STS2 design: a giant reanimated skeletal left hand walking on widely splayed fingertips like a spider —
// sculpted arched carpal palm with metacarpal ridges, broken radius & ulna forearm stumps cradling an eerie
// glowing cyan necromantic spirit-marrow core (complementing Osty.java's SOUL_FIRE_FLAME particles AND ensuring
// build_mobs.js generates a UV-aligned osty_glow.png for SpireMobRenderer.OSTY), four anatomically differentiated
// multi-knuckle skeletal fingers (pinky shortest/thinnest -> middle longest/thickest) with flared condyle knuckles
// and pinched phalanx shafts tapering to claw-like distal fingertips grounded at y = 0, plus opposable rear thumb.
//
// Bone tree (SpireMobModel.osty() hard-requires: palm, finger_0, finger_1, finger_2, finger_3, thumb):
//   palm (0,11.5,0)          — arched carpal dome, metacarpal fan ridges, dark joint recesses
//   ├─ wrist (0,14.5,1)      — thick radius + slimmer ulna stumps tilted back + emissive cyan soul-marrow core
//   ├─ finger_0..3           — widely splayed pinky(0), ring(1), middle(2), index(3) → _mid → _tip (grounded y = 0)
//   └─ thumb (3.5,10.5,2.5)  — opposable skeletal rear-leg thumb → thumb_tip (grounded y = 0)
//
// Anti z-fighting: knuckle condyles inflate cleanly over pinched shafts; marrow core sits tucked between radius & ulna.
const { S, pat, glow, all, shine, B } = require('../kit2');

// --- Smooth aged ivory-bone materials (warm highlight -> cool sepia shadow, subtle bone striations, NO white washout)
const boneShaft = pat(
  S('#f8f1dc', '#e4d8ba', '#c8b896', '#a49372', '#7e6f54'),
  all(
    (f, x, y, w, h) => {
      if (f === 'up' || f === 'down') return (x === 0 || x === w - 1) ? 0.35 : -0.15;
      // darker sepia epiphysis/joint rims at segment ends + subtle longitudinal bone grain
      const endShade = (y === 0 || y === h - 1) ? 0.65 : 0;
      const grain = (x % 3 === 1) ? -0.25 : 0;
      return endShade + grain;
    },
    shine(0.55, 0.32),
  ),
);
const boneKnuckle = pat(
  S('#fff9e8', '#ece2c6', '#d0c09e', '#aa9978', '#847458'),
  all(
    (f, x, y, w, h) => (y === 0 || y === h - 1 ? 0.5 : (x === 0 || x === w - 1 ? 0.45 : -0.2)),
    shine(0.75, 0.35),
  ),
);
const boneTip = pat(S('#e8dcc0', '#c8b896', '#9e8d6e', '#72644c'), shine(0.5, 0.3));
const boneSocket = S('#5a4e3e', '#42382c', '#2c241c', '#1c1612');
// Emissive necromantic soul-fire marrow core & spirit wisps (emits osty_glow.png matching SpireMobRenderer.OSTY glow=true!)
const soulCore = glow(pat(S('#f0ffff', '#9af8ff', '#42d4f0', '#1c96c4'), shine(1.2, 0.4)));
const soulWisp = glow(S('#d6ffff', '#6ce8fc', '#24b4dc'));

// --- Four anatomically distinct, widely splayed skeletal fingers (pinky -> ring -> middle -> index)
// Each has flared basal/mid/distal knuckle condyles + slimmer bone shafts, calibrated so ALL tips plant cleanly at y = 0!
const DY = 0.85;
const fingerSpecs = [
  // [x, yPivot, spreadYaw, rx1, rx2, rx3, L1, L2, L3, wShaft, wKnuckle]
  [-4.4, 10.2 + DY,  34, 30, 48, 16, 4, 5, 3, 1, 2],  // finger_0: pinky (shortest, slimmest, splayed wide left)
  [-1.7, 11.2 + DY,  11, 26, 46, 20, 6, 5, 4, 2, 3],  // finger_1: ring (strong poking finger, medium-long)
  [ 1.5, 11.4 + DY, -10, 24, 46, 22, 6, 5, 4, 2, 3],  // finger_2: middle (longest, stoutest poking finger)
  [ 4.3, 10.7 + DY, -32, 28, 46, 18, 5, 5, 4, 2, 3],  // finger_3: index (sturdy outer pointer, splayed wide right)
];

const fingers = fingerSpecs.flatMap(([x, py, spread, rx1, rx2, rx3, L1, L2, L3, ws, wk], i) => {
  const z0 = -3;
  const z1 = z0 - L1;
  const z2 = z1 - L2;
  const wMid = Math.max(1, ws);
  const kMid = Math.max(2, wk - (ws === 1 ? 0 : 1));
  return [
    {
      name: 'finger_' + i,
      parent: 'palm',
      pivot: [x, py, z0],
      rot: [rx1, spread, 0],
      cubes: [
        // basal knuckle condyle seated cleanly into metacarpal arch
        B([x - wk / 2, py - wk / 2, z0 - 1.5], [wk, wk, 2], boneKnuckle, { inflate: 0.04 }),
        // slender pinched proximal phalanx shaft
        B([x - ws / 2, py - ws / 2, z1], [ws, ws, L1], boneShaft),
        // pronounced distal knuckle bulge at proximal-middle joint
        B([x - wk / 2, py - wk / 2, z1 - 1], [wk, wk, 2], boneKnuckle, { inflate: 0.06 }),
      ],
    },
    {
      name: 'finger_' + i + '_mid',
      parent: 'finger_' + i,
      pivot: [x, py, z1 - 0.5],
      rot: [rx2, 0, 0],
      cubes: [
        // middle phalanx shaft (slightly slimmer)
        B([x - wMid / 2, py - wMid / 2, z2], [wMid, wMid, L2], boneShaft),
        // flared lower knuckle condyle
        B([x - kMid / 2, py - kMid / 2, z2 - 0.5], [kMid, kMid, 2], boneKnuckle, { inflate: 0.04 }),
      ],
    },
    {
      name: 'finger_' + i + '_tip',
      parent: 'finger_' + i + '_mid',
      pivot: [x, py, z2],
      rot: [rx3, 0, 0],
      cubes: [
        // tapered distal phalanx bone + sharp pointed tip touching y = 0
        B([x - 0.5, py - 0.5, z2 - L3 + 1], [1, 1, Math.max(2, L3 - 1)], boneShaft, { inflate: 0.12 }),
        B([x - 0.5, py - 0.5, z2 - L3], [1, 1, 1], boneTip),
      ],
    },
  ];
});

const bones = [
  {
    name: 'palm',
    pivot: [0, 11.5 + DY, 0],
    cubes: [
      // sculpted carpal arch & domed back of hand (layered cuboid arch, warm sepia underside — no stark black box!)
      B([-4.5, 9.5 + DY, -3], [9, 3, 6], boneShaft),                         // broad metacarpal bridge
      B([-3.5, 12 + DY, -2], [7, 2, 5], boneKnuckle, { inflate: 0.02 }),     // domed carpal cluster
      B([-3, 8.8 + DY, -2], [6, 1, 4], boneTip),                             // recessed bone palm underside
      // subtle raised metacarpal bone ribs fanning across back of palm
      B([-4, 10.5 + DY, -3.4], [2, 2, 4], boneKnuckle, { inflate: 0.02 }),
      B([-1.5, 11.2 + DY, -3.6], [2, 2, 5], boneKnuckle, { inflate: 0.03 }),
      B([1, 11.2 + DY, -3.6], [2, 2, 5], boneKnuckle, { inflate: 0.03 }),
      B([2.8, 10.5 + DY, -3.4], [2, 2, 4], boneKnuckle, { inflate: 0.02 }),
      // dark hollow wrist marrow socket tucked cleanly inside radius/ulna cuff
      B([-1.5, 13.4 + DY, 0], [3, 1, 2], boneSocket),
    ],
  },
  // wrist: distinct thicker radius + slimmer ulna stumps cradling a glowing spectral cyan soul-marrow core
  {
    name: 'wrist',
    parent: 'palm',
    pivot: [0, 13.5 + DY, 1],
    rot: [-24, 0, 0],
    cubes: [
      // thicker radius forearm bone stump (left) with flared wrist head
      B([-3.2, 13.5 + DY, 0], [2, 4, 2], boneShaft),
      B([-3.5, 13 + DY, -0.5], [3, 2, 3], boneKnuckle, { inflate: 0.02 }),
      // slimmer ulna forearm bone stump (right) with styloid knob
      B([1.2, 13.5 + DY, 0.2], [2, 4, 2], boneShaft),
      B([0.8, 13 + DY, -0.3], [3, 2, 3], boneKnuckle, { inflate: 0.02 }),
      // eerie Necrobinder cyan soul-fire marrow core & spirit wisps glowing between broken wrist bones
      B([-1, 13.8 + DY, 0], [2, 3, 2], soulCore),
      B([-0.5, 16.5 + DY, 0.5], [1, 2, 1], soulWisp),
      B([-1.4, 15.6 + DY, 0.8], [1, 2, 1], soulWisp),
    ],
  },
  ...fingers,
  // opposable skeletal thumb reaching back & outward as spider's stout rear bracing leg (grounded cleanly at y = 0)
  {
    name: 'thumb',
    parent: 'palm',
    pivot: [3.5, 10.4 + DY, 2.5],
    rot: [-40, -32, 0],
    cubes: [
      B([2, 8.9 + DY, 1.5], [3, 3, 2], boneKnuckle, { inflate: 0.04 }),      // stout basal trapezium knuckle
      B([2.5, 9.4 + DY, 3], [2, 2, 4], boneShaft),                           // sturdy thumb metacarpal
      B([2, 8.9 + DY, 6.5], [3, 3, 2], boneKnuckle, { inflate: 0.06 }),      // flared mid thumb knuckle
    ],
  },
  {
    name: 'thumb_tip',
    parent: 'thumb',
    pivot: [3.5, 10.4 + DY, 7.5],
    rot: [-48, 0, 0],
    cubes: [
      B([2.5, 9.4 + DY, 7.5], [2, 2, 4], boneShaft),                         // proximal thumb phalanx
      B([3, 9.9 + DY, 11.5], [1, 1, 4], boneTip, { inflate: 0.12 }),         // sharp claw tip grounded at y = 0
    ],
  },
];

module.exports = { osty: { render: 'cutout', glow: true, bones } };
