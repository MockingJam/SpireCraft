// Cubex Construct — Act 1 Overgrowth rework (Issue #64, docs/REWORK.md M19)
// STS2 art: a floating ancient stone exclamation-mark construct — a squat, weathered olive-sandstone base
// plinth draped with lush forest moss & hanging vines; an open levitation gap housing a spinning glowing
// cyan crystalline energy core with tiny orbiting stone/energy motes; and hovering independently above it,
// a tall dramatically tilted carved sandstone monolith pillar with a sloped mossy capstone, chiseled ancient
// groove bands, chipped weathered notch, and a glowing warm-amber eye-orb recessed in its lower front face.
//
// Required animated bones (SpireMobModel.scripted): body (root), head (leaning pillar), orbit (spins continuously!).
// Size target: STS2 [284, 167] -> ~1.42 tall x 0.84 wide blocks (~25 px tall x 10 px wide at ~0.91x scale).
const { S, pat, all, glow, spots, plate, shine, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Weathered olive-sandstone ancient temple monolith: smooth warm stone gradient + chiseled horizontal groove bands & subtle lichen patches (NO pixel noise!)
const stoneBand = (f, x, y, w, h) => {
  if (f === 'up' || f === 'down') return (x === 0 || x === w - 1 || y === 0 || y === h - 1) ? 0.85 : 0;
  // Crisp horizontal ancient carved masonry grooves & subtle edge bevels
  if (y === 0) return -0.65;
  if (h >= 10 && (y === 3 || y === 8)) return 1.15;
  if (h >= 10 && (y === 4 || y === 9)) return -0.45;
  if (x === 0 || x === w - 1) return 0.55;
  return 0;
};
const stoneM = pat(
  S('#ecd488', '#d6b866', '#ba9a4c', '#987a36', '#745c26'),
  all(stoneBand, spots('#a08c48', { cell: 6, r: 1.8, seed: 14, amount: 0.3 }), shine(0.45, 0.3))
);
const stoneDark = pat(S('#ba9a4c', '#987a36', '#745c26', '#54421a'), stoneBand);
// Lush Overgrowth moss carpet & draped tendrils clinging to the ancient stone
const mossM = pat(
  S('#c6dc7c', '#a0be58', '#7e9c40', '#5e7a2e', '#435a20'),
  spots('#4e6824', { cell: 4, r: 1.3, seed: 7, amount: 0.5 })
);
const bronzeFrame = pat(S('#9a8858', '#786840', '#564a2c', '#3a321e'), shine(0.7, 0.3));
// Emissive glowing cyan energy core & warm glowing amber monolith eye-orb (auto-generates cubex_construct_glow.png!)
const cyanCore = glow(S('#ffffff', '#b8fbff', '#62e8ff', '#28bddc', '#1488ac'));
const amberEye = glow(S('#f4d8c8', '#d8a08a', '#b47060', '#8a4c40'));

// Carved ancient glyph / glowing amber orb detail on the 3x3 orb face (bright upper-left lens highlight)
const orbGlint = (x, y) => {
  if (x === 0 && y === 0) return '#ffffff';
  if ((x === 1 && y === 0) || (x === 0 && y === 1)) return '#fff4b8';
  if (x === 2 && y === 2) return '#b85410';
  return null;
};

// Subtle ancient rune etching on the upper monolith front face (7x14 face)
const monolithGlyph = (x, y) => {
  // Subtle geometric sun/spire rune etched near the upper face
  if (y === 2 && x >= 2 && x <= 4) return '#6e6640';
  if ((y === 3 || y === 4) && (x === 2 || x === 4)) return '#6e6640';
  if (y === 5 && x >= 2 && x <= 4) return '#6e6640';
  if (y === 3 && x === 3) return '#62e8ff'; // faint cyan rune pin connecting to core
  return null;
};

const mossHem = (depth, seed) => (f, x, y, w, h) =>
  f === 'up' || (f !== 'down' && ragged(depth, seed)(f, x, y, w, h));

const bones = [
  // Squat grounded ancient sandstone base plinth resting flat at y = 0 with lush moss blanket
  {
    name: 'body',
    pivot: [0, 0, 0],
    cubes: [
      // Stepped lower foundation footing
      B([-4.5, 0, -4.5], [9, 1, 9], stoneDark),
      // Main squat ancient plinth block
      B([-4, 1, -4], [8, 4, 8], stoneM),
      // Thick overhanging Overgrowth moss cushion draping cleanly over the plinth top & edges
      B([-4.2, 4.3, -4.2], [8, 1, 8], mossM, { inflate: 0.25 }),
      B([-4.2, 2.5, -4.2], [8, 2, 8], mossM, { inflate: 0.22, mask: mossHem(2, 5) }),
    ],
  },
  // Small weathered stone fragment resting beside the plinth corner (clean ancient ruin character)
  rotBox('plinth_chip', 'body', [4.2, 1.5, -3.5], [2, 2, 2], [18, 35, 14], stoneDark),

  // Spinning glowing cyan crystalline levitation core + orbiting floating rune chips (rotates continuously via orbit.yRot!)
  {
    name: 'orbit',
    parent: 'body',
    pivot: [0, 8.2, 0],
    cubes: [],
  },
  // Tilted glowing cyan octahedron-feel crystal heart suspended cleanly in the open air gap (y = 6.7..9.7)
  rotBox('core_gem', 'orbit', [0, 8.2, 0], [3, 3, 3], [45, 45, 0], cyanCore),
  // 3 tiny floating ancient stone & cyan rune motes orbiting slowly around the core!
  rotBox('mote_0', 'orbit', [4.2, 8.2, 0], [1, 1, 1], [30, 0, 45], cyanCore),
  rotBox('mote_1', 'orbit', [-3.6, 8.8, 2.4], [1, 2, 1], [20, 35, -30], stoneDark),
  rotBox('mote_2', 'orbit', [-1.8, 7.6, -3.8], [1, 1, 1], [-25, 45, 20], cyanCore),

  // Tall dramatically leaning upper ancient monolith pillar hovering independently above the glowing core!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 11.5, 0],
    rot: [0, 0, -10],
    cubes: [
      // Tapered bottom plinth ring hovering above the cyan core
      B([-4, 11.5, -2], [8, 1, 4], stoneDark),
      // Main tall carved ancient olive-sandstone monolith shaft (with etched temple rune)
      // 2026-12-22 round 3 (STS2): a wide, thin golden slab, not a square column
      B([-4.5, 12.5, -2], [9, 14, 4], stoneM),
      // Carved bronze-stone bezel framing the glowing warm-amber eye-orb low on the front face
      B([-2, 13.5, -2.3], [4, 4, 1], bronzeFrame, { inflate: 0.05 }),
      // Luminous warm-amber eye-orb protruding cleanly from its carved bezel (iconic STS2 anchor!)
      B([-1.5, 14.1, -2.8], [3, 3, 1], amberEye, { detail: { north: orbGlint } }),
      // Weathered overhanging moss tuft clinging to the left upper shoulder of the monolith
      B([-4.7, 24.5, -2.2], [4, 2, 4], mossM, { inflate: 0.12, mask: mossHem(1, 11) }),
    ],
  },
  // Slanted weathered capstone crowning the tall monolith (adds crisp angled ancient silhouette!)
  rotBox('capstone', 'head', [0.2, 26.8, 0], [10, 2, 5], [0, 0, -8], stoneDark),
  rotBox('cap_moss', 'capstone', [-1.2, 27.8, 0], [5, 1, 4], [0, 0, -8], mossM, { inflate: 0.05 }),
];

module.exports = { cubex_construct: { render: 'cutout', glow: true, bones } };
