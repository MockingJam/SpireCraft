// Mawler — Act 1 Overgrowth rework (Issue #64)
// STS2 art: a hulking slate-blue four-legged predator brute — massive hunched forequarters with a deep
// barrel chest & muscular shoulder hump sloping down to leaner hindquarters; broad low-slung head under a
// thick brow with glaring yellow eyes, dark snout, and a HUGE protruding underslung bull-jaw bristling with
// thick ivory tusks & jagged teeth; heavy knuckle-walking clawed forelegs, crouched athletic hind legs all
// firmly grounded at y = 0, and a curving whip-tail studded with bone-white dorsal spikes.
//
// Required animated bones (SpireMobModel.scripted): body (root), head, jaw, leg_fl, leg_fr, leg_bl, leg_br, tail, tail_1.
// Size target: STS2 [368, 530] -> ~1.84 tall x 2.65 long blocks (~26 px tall x 40 px long at ~1.05x scale).
const { S, pat, all, spots, stripes, shine, B, rotBox } = require('../kit2');

// Slate-blue / glacial-teal beast hide: smooth cool blue ramp with subtle dark dorsal mottling & muscle shine
const hide = pat(
  S('#a6dce8', '#80bdd0', '#609fb6', '#468098', '#316278', '#22475a'),
  all(
    spots('#2b566a', { cell: 6, r: 2.0, seed: 17, amount: 0.45, faces: ['up', 'east', 'west'] }),
    shine(0.65, 0.3)
  )
);
const hideDark = pat(S('#78b4c6', '#5894aa', '#3e748a', '#2b566a', '#1d3c4c'), shine(0.45, 0.3));
const belly = S('#9acbd6', '#76adc0', '#588ea4', '#406e82');
const noseM = S('#364a56', '#24343e', '#162028');
const tuskM = pat(S('#fffdf4', '#f2e8cf', '#d8cab0', '#b8a88c'), shine(0.8, 0.3));
const mouthIn = S('#6a1e28', '#48121a', '#2c080e');
const clawM = S('#ece4d0', '#cfc4aa', '#a89c84');

// Piercing glaring yellow predator eye under dark brow shadow on the sides/front of skull
const sideEye = frontLeft => (x, y) => {
  // 3x2 angry eye near front upper corner of 10x7 skull side face
  const ox = frontLeft ? x - 1 : x - 6;
  const oy = y - 1;
  if (ox < 0 || ox > 2 || oy < 0 || oy > 1) return null;
  if (oy === 0 && ox === (frontLeft ? 2 : 0)) return '#1e3644';   // fierce angled heavy brow!
  if (ox === 1 && oy === 1) return '#180c04';                      // dark predator slit pupil
  return oy === 0 ? '#fff698' : '#f4c828';
};
const frontEye = (x, y) => {
  // Subtle glaring eyes peeking forward on north face of brow/skull (12x6 face)
  if (y === 1 && (x === 1 || x === 2 || x === 9 || x === 10)) return (x === 2 || x === 9) ? '#180c04' : '#f8d840';
  if (y === 0 && (x >= 1 && x <= 3 || x >= 8 && x <= 10)) return '#224454';
  return null;
};

// Massive knuckle-walking forelimbs: thick hunched shoulder/upper arm + stout forearm + broad 3-clawed paw flat at y = 0
const frontLegs = [
  ['leg_fl', -1],
  ['leg_fr', 1],
].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 7.5, 16.5, -5.5],
    rot: [6, 0, -s * 6],
    cubes: [
      // Heavy muscular shoulder & bicep
      B([s * 7.5 - 3, 9.5, -8.5], [6, 9, 6], hide),
    ],
  },
  {
    name: n + '_low',
    parent: n,
    pivot: [s * 7.5, 10, -5.5],
    rot: [-6, 0, s * 6],
    cubes: [
      // Thick pillar-like forearm descending cleanly to wrist
      B([s * 7.5 - 2.5, 2, -8], [5, 8, 5], hideDark),
      // Broad knuckle-walking paw planted solidly at y = 0 with 3 chunky ivory claws
      B([s * 7.5 - 3, 0, -9.5], [6, 2, 6], hideDark),
      ...[-2, 0, 2].map(dx => B([s * 7.5 + dx - 0.5, 0, -11.5], [1, 2, 2], clawM)),
    ],
  },
]);

// Athletic crouched predator hind legs: muscular thigh + reverse-angled hock shin + clawed hind paw flat at y = 0!
const backLegs = [
  ['leg_bl', -1],
  ['leg_br', 1],
].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 5.5, 13.5, 8.5],
    rot: [-14, 0, 0],
    cubes: [
      B([s * 5.5 - 2.5, 7, 5.5], [5, 8, 6], hide),
    ],
  },
  {
    name: n + '_low',
    parent: n,
    pivot: [s * 5.5, 7.5, 9],
    rot: [14, 0, 0],
    cubes: [
      B([s * 5.5 - 2, 1.5, 7.5], [4, 7, 4], hideDark),
      B([s * 5.5 - 2.5, 0, 5.5], [5, 2, 6], hideDark),
      ...[-1.5, 0, 1.5].map(dx => B([s * 5.5 + dx - 0.5, 0, 3.8], [1, 1, 2], clawM)),
    ],
  },
]);

const bones = [
  // Massive front-heavy predator torso (root at horizontal level so limbs plant cleanly on y = 0!)
  {
    name: 'body',
    pivot: [0, 14, 0],
    cubes: [
      // Huge deep barrel chest & heavy shoulders
      B([-7, 9, -9], [14, 13, 11], hide, { faceMat: { down: belly } }),
      // Sloped lower chest keel
      B([-6, 7.5, -8], [12, 2, 9], belly),
      // Leaner athletic waist & hindquarters sloping down toward tail
      B([-5.5, 10, 2], [11, 10, 7], hide, { faceMat: { down: belly } }),
      B([-4.5, 10.5, 9], [9, 8, 4], hideDark),
    ],
  },
  // High muscular hunched shoulder hump + angled spinal slope (gives fierce arched silhouette WITHOUT tilting whole body!)
  rotBox('hump', 'body', [0, 22.5, -5], [12, 5, 10], [-14, 0, 0], hide, { inflate: 0.02 }),
  rotBox('back_slope', 'body', [0, 20.5, 3.5], [9, 3, 9], [-20, 0, 0], hideDark),
  // Row of subtle bone spines running down the hunched back ridge
  ...[[-4.5, 25], [-0.5, 24], [3.5, 22], [7.5, 19.5]].map(([z, y], i) =>
    rotBox('back_spine' + i, 'body', [0, y, z], [2, 3, 2], [-20, 0, 0], tuskM)
  ),

  // Broad, aggressive low-slung skull pushed boldly forward
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 15.5, -9],
    rot: [8, 0, 0],
    cubes: [
      // Main broad cranium with glaring yellow eyes visible from front & sides
      B([-6, 12.5, -17], [12, 7, 9], hide, {
        detail: {
          north: frontEye,
          east: sideEye(false),
          west: sideEye(true),
        },
      }),
      // Heavy overhanging scowling brow ridge
      B([-6.5, 18.5, -17.8], [13, 2, 5], hideDark, { inflate: 0.02 }),
      // Blunt muscular upper snout & wide dark carnivore nose
      B([-4.5, 13, -20.5], [9, 4, 4], hide),
      B([-2, 14.5, -21.2], [4, 2, 1], noseM),
      // Upper crimson palate & sharp upper fangs overhanging the jaw
      B([-5, 11.8, -19.5], [10, 1, 6], mouthIn),
      B([-4.2, 10.8, -19.8], [1, 2, 1], tuskM),
      B([3.2, 10.8, -19.8], [1, 2, 1], tuskM),
      B([-1.8, 11.2, -20], [1, 1, 1], tuskM),
      B([0.8, 11.2, -20], [1, 1, 1], tuskM),
    ],
  },
  // MASSIVE signature underslung bull-jaw bristling with chunky 3D ivory tusks & jagged teeth!
  {
    name: 'jaw',
    parent: 'head',
    pivot: [0, 11.5, -11],
    rot: [16, 0, 0],
    cubes: [
      // Heavy jutting lower mandible extending PAST the upper snout (iconic Mawler underbite!)
      B([-6, 7.5, -22.5], [12, 4, 12], hideDark, { faceMat: { down: belly, up: mouthIn } }),
      B([-5, 6.8, -21.5], [10, 1, 10], belly),
      // HUGE protruding front corner tusks (thick 2x4x2 visual anchors!)
      B([-5.5, 11, -22.2], [2, 4, 2], tuskM),
      B([3.5, 11, -22.2], [2, 4, 2], tuskM),
      // Row of jagged lower front teeth between the tusks
      B([-2.8, 11, -22.2], [1, 2, 1], tuskM),
      B([-0.5, 11, -22.4], [1, 3, 1], tuskM),
      B([1.8, 11, -22.2], [1, 2, 1], tuskM),
      // Jagged side molars along both jaw rims
      B([-5.6, 11, -18.5], [1, 2, 1], tuskM),
      B([4.6, 11, -18.5], [1, 2, 1], tuskM),
      B([-5.6, 11, -15.5], [1, 2, 1], tuskM),
      B([4.6, 11, -15.5], [1, 2, 1], tuskM),
    ],
  },

  ...frontLegs,
  ...backLegs,

  // Muscular curving bone-spiked predator tail
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 14, 12.5],
    rot: [-22, 0, 0],
    cubes: [
      B([-2, 12.5, 12], [4, 4, 9], hide),
      B([-0.5, 16.5, 13.5], [1, 3, 2], tuskM),
      B([-0.5, 16.5, 17.5], [1, 3, 2], tuskM),
    ],
  },
  {
    name: 'tail_1',
    parent: 'tail',
    pivot: [0, 14, 20.5],
    rot: [28, 0, 0],
    cubes: [
      B([-1.5, 13, 20.5], [3, 3, 8], hideDark),
      B([-1, 13.5, 28], [2, 2, 4], hideDark),
      B([-0.5, 16, 22], [1, 2, 1], tuskM),
      B([-0.5, 16, 25.5], [1, 2, 1], tuskM),
      B([-0.5, 15.5, 29], [1, 2, 1], tuskM),
    ],
  },
];

module.exports = { mawler: { render: 'cutout', bones } };
