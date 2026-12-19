// Shrinker Beetle — Act 1 Overgrowth rework (Issue #64)
// STS2 art: a plump arched golden-yellow scarab beetle with longitudinally striped twin wing-cases (elytra)
// that hinge open on Shrink, an olive-green armored underside & low tucked head, two HUGE bulging glossy
// pale-cyan compound goggle-eyes, gracefully curving beaded cyan-white antennae, and six sturdy jointed
// dark-chitin insect legs planted cleanly on y = 0.
//
// Required animated bones (SpireMobModel.beetle): body, head, antennae, shell_l, shell_r, leg_l0..2, leg_r0..2.
// Size target: STS2 [182, 256] -> ~0.91 tall x 1.28 long blocks (~16 px tall x 20 px long at ~0.95x scale).
const { S, pat, all, stripes, shine, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// Glossy golden-ochre beetle carapace with warm longitudinal amber stripes & polished shell shine
const shellM = pat(
  S('#fff4a8', '#f6dc74', '#e4bc4e', '#c69836', '#9a7024'),
  all(
    stripes('#9c6e20', { period: 3, width: 1, axis: 'x', amount: 0.65, faces: ['up', 'north', 'south'] }),
    shine(0.85, 0.32)
  )
);
const shellSide = pat(S('#f6dc74', '#e4bc4e', '#c69836', '#9a7024'), shine(0.65, 0.3));
// Olive-sage armored body & head
const olive = pat(S('#a8c66c', '#8cae54', '#6f8e40', '#547030', '#3e5422'), shine(0.45, 0.35));
const underwing = S('#5a5040', '#423a2e', '#2e2820');
// Dark chitin insect legs & mandibles
const chitin = pat(S('#605c4a', '#484538', '#333128', '#22201a'), shine(0.5, 0.3));
// Luminous pale-cyan compound goggle-eyes & beaded antennae
const cyanEye = pat(S('#f6fffe', '#ccf4ee', '#98dcd4', '#68bab2', '#44928c'), shine(0.95, 0.25));
const beadM = pat(S('#f2fffe', '#c2ece6', '#8ecbc4', '#5ea09a'), (f, x, y) => (f !== 'up' && f !== 'down' && y % 2 === 1 ? 0.65 : -0.3));

// Glossy catchlight & subtle compound facet shading on the bulging 3x3 goggle eyes
const eyeGlint = (x, y) => {
  if (x === 0 && y === 0) return '#ffffff';
  if (x === 1 && y === 0) return '#e4fffb';
  if (x === 2 && y === 2) return '#3a7c78';
  return null;
};

// Hinged twin elytra (shell_l / shell_r): pivot at dorsal midline y=10, z=-3.5 so SHRINK swings them cleanly open!
function elytron(side) {
  const s = side === 'l' ? -1 : 1;
  const n = 'shell_' + side;
  const xStart = s < 0 ? -5.5 : 0.2; // subtle 0.4px central suture line so the two wing-cases read distinctly!
  return [
    {
      name: n,
      parent: 'body',
      pivot: [s * 0.5, 10, -4],
      rot: [-5, 0, s * 6],
      cubes: [
        // Main vaulted dorsal shell half
        B([xStart, 5.5, -5], [5, 4, 13], shellM),
        // High rounded crown ridge
        B([s < 0 ? -4 : 0.2, 9.2, -3.5], [4, 2, 10], shellM, { inflate: -0.02 }),
      ],
    },
    // Sloped outer carapace flank curving smoothly inward toward the crown (dome profile!)
    rotBox(n + '_flank', n, [s * 5.2, 7.2, 1.5], [2, 4, 12], [-5, 0, -s * 20], shellSide, { inflate: 0.02 }),
    // Rounded rear rump slope tucking smoothly down behind the abdomen
    rotBox(n + '_rear', n, [s * 2.5, 7.0, 8.0], [4, 4, 3], [26, 0, s * 4], shellSide),
  ];
}

// 6 sturdy articulated insect legs: coxa/femur angled out-up + tapered tibia angled down to y = 0 + small foot!
function beetleLeg(side, idx, z) {
  const s = side === 'l' ? -1 : 1;
  const n = `leg_${side}${idx}`;
  const yaw = s * (1 - idx) * 24;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [s * 4, 4.5, z],
      rot: [0, yaw, s * -16],
      cubes: [
        // Sturdy angled femur extending outward from body
        B([s < 0 ? -8 : 4, 3.8, z - 0.5], [4, 2, 2], chitin),
      ],
    },
    // Tapered angled tibia descending cleanly to ground y = 0 + claw foot
    {
      name: n + '_shin',
      parent: n,
      pivot: [s * 7.8, 4.5, z],
      rot: [0, 0, s * 20],
      cubes: [
        B([s * 7.8 - 0.5, -0.7, z - 0.5], [1, 6, 1], chitin),
        B([s * 7.8 - (s < 0 ? 1.5 : 0.5), -0.8, z - 1], [2, 1, 2], chitin),
      ],
    },
  ];
}

const bones = [
  // Compact olive-green armored thorax & abdomen resting above legs
  {
    name: 'body',
    pivot: [0, 5, 0],
    cubes: [
      B([-4.5, 3, -5], [9, 4, 12], olive),
      // Dark inner wing/abdomen core visible when shell_l/shell_r flare open on Shrink!
      B([-3.5, 6.5, -3.5], [7, 2, 9], underwing),
      // Smooth rounded olive pronotum shield behind head
      B([-4, 6.5, -6.5], [8, 3, 3], olive, { inflate: 0.02 }),
    ],
  },
  ...elytron('l'),
  ...elytron('r'),
  // Tucked olive beetle head with HUGE bulging pale-cyan goggle-eyes and dark pincer mandibles
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 5.5, -6],
    rot: [12, 0, 0],
    cubes: [
      B([-3, 3.5, -10], [6, 4, 4], olive),
      // Big bulging luminous pale-cyan compound eyes (inset cleanly on sides, zero Z-fighting!)
      B([-5.5, 4.5, -10.3], [3, 3, 3], cyanEye, { detail: { north: eyeGlint, east: eyeGlint } }),
      B([2.5, 4.5, -10.3], [3, 3, 3], cyanEye, { detail: { north: eyeGlint, west: eyeGlint } }),
      // Curved pincer mandibles tucked under front lip
      B([-2.2, 2.5, -11.5], [1, 1, 2], chitin),
      B([1.2, 2.5, -11.5], [1, 1, 2], chitin),
    ],
  },
  // Gracefully curving beaded cyan-white antennae arching up and back (built with clean horn() chains!)
  {
    name: 'antennae',
    parent: 'head',
    pivot: [0, 7.5, -9],
    cubes: [],
  },
  ...horn('ant_l', 'antennae', [-1.8, 7.5, -9], [[3, 1, 22, -16], [3, 1, -18, -12], [3, 1, -34, 6], [3, 1, -32, 12]], beadM),
  ...horn('ant_r', 'antennae', [1.8, 7.5, -9], [[3, 1, 22, 16], [3, 1, -18, 12], [3, 1, -34, -6], [3, 1, -32, -12]], beadM),

  // Six articulated insect legs (front, mid, hind pairs)
  ...[-3, 0.5, 4].flatMap((z, i) => [...beetleLeg('l', i, z), ...beetleLeg('r', i, z)]),
];

module.exports = { shrinker_beetle: { render: 'cutout', bones } };
