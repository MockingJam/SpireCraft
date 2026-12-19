// Rhino Beetle — Glory Normal rework (issue #64 / #63).
// STS2 + Glory v2 design: the Frog Knights' rideable rhinoceros beetle mount — a glossy, domed deep-violet
// and amethyst scarab carapace with a pale central elytra seam and lilac specular sheen, a flat-topped
// saddle-ready dorsal crest, a sculpted armored pronotum collar, dark-plum segmented chitin underbelly,
// broad beetle head with gleaming lilac compound eyes, curving pincer mandibles, a small brow horn, a
// magnificent upward-swept rhinoceros horn, and six sturdy articulated insect legs planted cleanly at y = 0.
//
// Renderer constraint (SpireMobRenderer.RHINO_BEETLE): hardcoded translucent=false, glow=false -> render: 'cutout', NO glow().
// Bone tree (SpireMobModel.scripted uses body, head, leg_l0..2, leg_r0..2):
//   body (0, 7, 0)         — vaulted amethyst elytra shell, pronotum shield, dark-plum chitin thorax/abdomen
//   ├─ head (0, 7.5, -8.5) — broad beetle head, lilac compound eyes, serrated mandibles, brow horn, curved rhino horn
//   └─ leg_l0..2 / leg_r0..2 — articulated dark-chitin insect legs (femur + spiked angled tibia + hooked foot at y=0)
const { S, pat, all, shine, plate, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// Glossy royal-amethyst scarab carapace with central pale elytra suture & specular lilac highlight
const shellM = pat(
  S('#d4b2f6', '#a880d4', '#805aa8', '#5e3d84', '#3f265e'),
  all(
    shine(1.25, 0.32),
    (f, x, y, w, h) => {
      if (f === 'up' && Math.abs(x - (w - 1) / 2) < 0.7) return -1.1; // crisp pale dorsal elytra seam
      if (f !== 'down' && (x === 0 || x === w - 1)) return 0.55;
      return 0;
    },
  ),
);
const pronotumM = pat(
  S('#bd98e6', '#926cbe', '#6d4a96', '#4c306e', '#321e4a'),
  plate({ rows: 0, rivet: false, rim: true, shineAt: 0.3 }),
);
const hornM = pat(
  S('#9e7cc4', '#76569c', '#543a76', '#382552', '#231636'),
  shine(1.0, 0.3),
);
const chitin = pat(
  S('#6b5a7c', '#4e405e', '#362b44', '#231b2e', '#16101e'),
  shine(0.6, 0.3),
);
const lilacEye = pat(S('#ffffff', '#e6d6ff', '#ba9ce8', '#8a68bd'), shine(1.0, 0.25));

const eyeDetail = (x, y) => {
  if (x === 0 && y === 0) return '#ffffff';
  if (x === 1 && y === 1) return '#3a2458';
  return null;
};

// Six sturdy articulated insect legs planted cleanly at y = 0
function beetleLeg(side, idx, z) {
  const s = side === 'l' ? -1 : 1;
  const n = `leg_${side}${idx}`;
  const yaw = s * (1 - idx) * 24;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [s * 6, 6, z],
      rot: [0, yaw, s * -16],
      cubes: [
        // Armored coxa joint + stout violet-chitin femur extending outward
        B([s < 0 ? -7.5 : 5.5, 4.5, z - 1.5], [2, 3, 3], chitin),
        B([s < 0 ? -12.5 : 7.5, 5, z - 1], [5, 2, 2], pronotumM),
      ],
    },
    {
      name: n + '_shin',
      parent: n,
      pivot: [s * 12, 6, z],
      rot: [0, 0, s * 22],
      cubes: [
        // Jointed knee nub + tapered downward spiked tibia + flush grounded tarsal foot at y = 0
        B([s * 12 - 1, 5, z - 1], [2, 2, 2], chitin, { inflate: 0.08 }),
        B([s * 12 - 1, -0.2, z - 1], [2, 6, 2], chitin, { inflate: -0.06 }),
        // Little tibia spur on outer edge
        B([s * 12 + (s < 0 ? -2 : 1), 2, z - 0.5], [1, 2, 1], hornM),
        // Grounded forked beetle foot resting flush below tibia at y = 0
        B([s * 12 - (s < 0 ? 2 : 1), -1.2, z - 1.5], [3, 1, 3], chitin),
      ],
    },
  ];
}

const bones = [
  {
    name: 'body',
    pivot: [0, 7, 0],
    cubes: [
      // Dark-plum segmented chitin underside / sternum
      B([-5.5, 3, -6.5], [11, 3, 16], chitin),
      // Main vaulted deep-violet elytra abdomen shell (14x6x15)
      B([-7, 5.5, -4], [14, 6, 15], shellM),
      // Upper flat-topped saddle-friendly dorsal dome (ideal for riders & Frog Trainer!)
      B([-5.5, 11.5, -3], [11, 2, 12], shellM),
      // Sculpted armored pronotum collar plate ahead of the elytra (z = -8..-4)
      B([-6, 6, -8], [12, 6, 4], pronotumM),
      B([-4.5, 12, -7.5], [9, 1, 3], pronotumM),
      // Rounded posterior abdominal rump plate (flush behind elytra z = 11..13)
      B([-5.5, 5, 11], [11, 5, 2], shellM),
      B([-4, 5.5, 13], [8, 3, 1], chitin),
    ],
  },
  // Broad armored beetle head with gleaming lilac compound eyes & pincer mandibles
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 7.5, -8],
    cubes: [
      B([-4.5, 4.5, -13], [9, 6, 5], chitin),
      // Armored cranial shield plate on top of head
      B([-4, 10.5, -12.5], [8, 1, 4], pronotumM),
      // Bulging gleaming pale-lilac compound eyes inset cleanly on sides
      B([-5.5, 6.5, -12.5], [1, 3, 3], lilacEye, { detail: { north: eyeDetail, east: eyeDetail } }),
      B([4.5, 6.5, -12.5], [1, 3, 3], lilacEye, { detail: { north: eyeDetail, west: eyeDetail } }),
      // Heavy curved chitin pincer mandibles flanking mouth
      B([-3.5, 4, -15.5], [2, 2, 3], hornM),
      B([1.5, 4, -15.5], [2, 2, 3], hornM),
      B([-2.5, 4, -16.5], [1, 1, 1], hornM),
      B([1.5, 4, -16.5], [1, 1, 1], hornM),
    ],
  },
  // Magnificent sweeping rhinoceros horn curving forward and sharply upward (strictly tapering widths 3->2->1 = zero Z-fighting!)
  ...horn('rhino_horn', 'head', [0, 8, -13], [[5, 3, 62, 0], [5, 2, -28, 0], [5, 1, -28, 0]], hornM),
  // Forked crown tips on the great rhino horn + stubby pronotum counter-horn!
  rotBox('horn_fork_l', 'rhino_horn_2', [-0.9, 22.8, -13], [1, 2, 1], [0, 0, -30], hornM, { inflate: -0.05 }),
  rotBox('horn_fork_r', 'rhino_horn_2', [0.9, 22.8, -13], [1, 2, 1], [0, 0, 30], hornM, { inflate: -0.05 }),
  rotBox('brow_horn', 'body', [0, 13.8, -6.5], [2, 3, 2], [24, 0, 0], hornM),
  // Six sturdy articulated insect legs (front, mid, hind pairs)
  ...[-4.5, 1, 6.5].flatMap((z, i) => [...beetleLeg('l', i, z), ...beetleLeg('r', i, z)]),
];

module.exports = { rhino_beetle: { render: 'cutout', bones } };
