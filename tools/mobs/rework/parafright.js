// Parafright, Act 3 Hive rework (issue #64 / #63).
// STS2 design: an eerie translucent spectral cyan nautilus / ouroboros ghost ring summoned by The Obscura —
// a clean gracefully tapering luminous aqua-cyan torus-crescent thicker at its top hooded crest, a cluster of
// glowing icy-white sucker-eyes peering out from the spectral crown, and three sinuous translucent ghost-fin
// wisps streaming off to the side in the air.
//
// Bone tree (ScriptedMobModel uses body, head, tent_0, tent_1, tent_2; hover = true):
//   body (0,12,0)         — 8 cleanly tapering non-overlapping translucent cyan arc segments forming a spectral ring
//   ├─ head (0,18,0)      — thickened ghostly upper crest housing 4 glowing emissive ice-white eyes
//   └─ tent_0 / 1 / 2     — 3 flowing 2-part curved translucent cyan spectral ribbon wisps
//
// Note: render: 'translucent', glow: true (emits parafright_glow.png for eerie glowing eyes via MobLayers).
const { S, pat, all, folds, shine, glow, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// --- Luminous translucent spectral cyan ectoplasm + deeper aqua outer rim + emissive white-cyan eyes
const spiritCore = pat(
  jelly(168, '#f0ffff', '#b8f8ff', '#7ce0fa', '#46bce8', '#2694cc'),
  all(folds(4), shine(1.15, 0.25)),
);
const spiritRim = pat(
  jelly(142, '#dcffff', '#96eeff', '#58ccf4', '#30a4da'),
  all(folds(3), shine(1.0, 0.28)),
);
const wispVeil = pat(
  jelly(125, '#e8ffff', '#a8f4ff', '#68d4f6', '#38a8dc'),
  shine(1.1, 0.25),
);
const eyeGlow = glow(
  pat(S('#ffffff', '#e4ffff', '#a6f6ff', '#68dcfa'), shine(1.5, 0.2)),
);

// --- 8 gracefully tapering arc segments forming a clean hollow spectral nautilus ring (radius = 6.2, center y = 12)
// Each segment uses distinct angle/thickness/inflate so ZERO world-space coplanar faces occur!
const ringSpecs = [
  // [deg, r, w, h, d, zOff, inf, mat] — 0° = top crest, clockwise around front view
  [  0, 6.2, 6, 4, 5,  0.0, 0.06, spiritCore],  // 0: thick hooded top crest
  [ 45, 6.2, 5, 5, 4,  0.1, 0.02, spiritCore],  // 1: upper-right shoulder
  [ 90, 6.2, 4, 5, 4, -0.1, 0.04, spiritCore],  // 2: right flank arc
  [135, 6.0, 4, 4, 3,  0.1, 0.02, spiritRim],   // 3: lower-right tapering curve
  [180, 5.8, 4, 3, 3,  0.0, 0.04, spiritRim],   // 4: wispy bottom arc
  [225, 6.0, 4, 4, 3, -0.1, 0.02, spiritRim],   // 5: lower-left tapering curve
  [270, 6.2, 4, 5, 4,  0.1, 0.04, spiritCore],  // 6: left flank arc
  [315, 6.2, 5, 5, 4, -0.1, 0.02, spiritCore],  // 7: upper-left shoulder
];

const ringBones = ringSpecs.map(([deg, r, w, h, d, zOff, inf, mat], k) => {
  const rad = (deg * Math.PI) / 180;
  const cx = Math.round(Math.sin(rad) * r * 10) / 10;
  const cy = Math.round((12 + Math.cos(rad) * r) * 10) / 10;
  // In Y-down space, rotating a box around Z by +deg tilts top toward +X, matching the clockwise tangent cleanly!
  return rotBox(`ring_${k}`, 'body', [cx, cy, zOff], [w, h, d], [0, 0, deg], mat, { inflate: inf });
});

// --- 3 flowing curved translucent spectral ribbon wisps streaming off the right & back of the ring
const wisps = [
  ['tent_0', [6.2, 16.0, 0.6], [8, -22, -24],  7, 3, [6, -16, -18], 6, 2],
  ['tent_1', [6.8, 12.0, 0.8], [0, -18,  -8],  8, 3, [-6, -20, 12], 6, 2],
  ['tent_2', [5.6,  8.0, 0.6], [-8, -24, 18],  7, 3, [-8, -14, 20], 5, 2],
].flatMap(([n, [px, py, pz], rot1, l1, h1, rot2, l2, h2]) => [
  {
    name: n,
    parent: 'body',
    pivot: [px, py, pz],
    rot: rot1,
    cubes: [
      B([px, py - h1 / 2, pz - 0.5], [l1, h1, 1], wispVeil, { inflate: 0.04 }),
    ],
  },
  {
    name: n + '_tip',
    parent: n,
    pivot: [px + l1, py, pz],
    rot: rot2,
    cubes: [
      B([px + l1, py - h2 / 2, pz - 0.5], [l2, h2, 1], wispVeil),
    ],
  },
]);

const bones = [
  {
    name: 'body',
    pivot: [0, 12, 0],
    cubes: [],
  },
  ...ringBones,
  // --- Spectral hooded head crown at top of ring with 4 glowing eerie sucker-eyes!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 18.2, 0],
    cubes: [
      B([-2.5, 19.6, -2.0], [5, 2, 4], spiritRim),                           // subtle ghost-fin crown ridge
      // 4 eerie clustered emissive icy-white eyes peering forward from the upper crest
      B([-2.6, 17.6, -2.9], [1, 2, 1], eyeGlow),                             // outer left eye
      B([-1.0, 18.2, -3.0], [1, 1, 1], eyeGlow),                             // inner upper-left eye
      B([0.4,  17.4, -3.0], [1, 1, 1], eyeGlow),                             // inner lower-right eye
      B([1.8,  17.8, -2.9], [1, 2, 1], eyeGlow),                             // outer right eye
    ],
  },
  // translucent nautilus inner spiral tendril curling gracefully into the hollow center from top-left
  rotBox('spiral_curl', 'body', [-2.2, 13.8, 0.2], [3, 2, 2], [0, 0, -42], spiritRim),
  rotBox('spiral_tip', 'spiral_curl', [-0.6, 12.6, 0.2], [2, 2, 1], [0, 0, -56], wispVeil),
  ...wisps,
];

module.exports = { parafright: { render: 'translucent', glow: true, bones } };
