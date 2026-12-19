// Nibbit — Act 1 Overgrowth rework polish (Issue #64, docs/REWORK.md M16)
// STS2 art + M16 feedback: squat teal-turquoise newt/croc — wide flat crocodilian snout with wedge plate,
// bold interlocking white teeth, bright yellow eyes mounted flush on the sides of the head, dark-teal dorsal
// tiger bands, lime-green serrated dorsal ridge along back & tail, sleek translucent-blue-feel side fin sails
// sweeping up & back behind the head, sturdy splayed clawed legs firmly grounded at y = 0, and a strong tapered tail.
//
// Required animated bones (SpireMobModel.nibbit): body, head, jaw, tail, tail_tip, leg_fl, leg_fr, leg_bl, leg_br.
// Size target: STS2 [123, 252] -> ~0.62 tall x 1.26 long blocks (~14 px tall x 35 px long at ~0.68x scale).
const { S, pat, all, stripes, shine, B, rotBox } = require('../kit2');

// Teal-turquoise amphibian hide with subtle dark-teal crossbands and soft specular sheen
const skin = pat(
  S('#5cd4b2', '#3eb998', '#2c9c80', '#1f7f68', '#156352'),
  all(stripes('#125648', { period: 4, width: 2, axis: 'x', amount: 0.55, faces: ['east', 'west', 'up'] }), shine(0.55, 0.35))
);
const plain = pat(S('#5cd4b2', '#3eb998', '#2c9c80', '#1f7f68', '#156352'), shine(0.45, 0.35));
const belly = S('#8ae0be', '#66c6a2', '#4aa886', '#368a6c');
const frill = pat(S('#cef070', '#add84c', '#88ba34', '#669626'), shine(0.5, 0.3));
const fin = pat(S('#74dcf4', '#4abbe0', '#309ac2', '#227aa2', '#195e86'), shine(0.95, 0.32));

// Side eye: bold 3x2 golden-yellow amphibian eye with dark forward-looking pupil & glossy white catchlight
const sideEye = frontLeft => (x, y) => {
  if (y < 0 || y > 1 || x < 0 || x > 2) return null;
  const pupilCol = frontLeft ? 0 : 2;
  const glintCol = frontLeft ? 1 : 1;
  if (x === pupilCol) return '#14140c';
  if (x === glintCol && y === 0) return '#fffcd0';
  return y === 0 ? '#fae244' : '#dcb818';
};
const upperTeeth = (x, y, w, hh) => (y === hh - 1 ? (x % 2 === 0 ? '#f6f0d8' : '#2a0c10') : null);
const lowerTeeth = (x, y) => (y === 0 ? (x % 2 === 1 ? '#f6f0d8' : '#3a1016') : null);
const snoutNostrils = (x, y) => (y === 1 && (x === 1 || x === 6) ? '#124c40' : null);

// Sturdy splayed amphibian legs: thick bowed upper thigh + seamlessly joined lower ankle cuff + broad 3-toed foot at y = 0
const legs = [
  ['leg_fl', -1, -3],
  ['leg_fr', 1, -3],
  ['leg_bl', -1, 3.5],
  ['leg_br', 1, 3.5],
].flatMap(([n, s, z]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 4.8, 6, z],
    cubes: [
      // Solid lower ankle block & broad splayed 3-toed amphibian foot planted flush on y = 0
      B([s * 6.5 - 1.5, 1, z - 1.5], [3, 2, 3], plain),
      B([s * 6.8 - 2.5, 0, z - 3], [5, 1, 5], plain, {
        detail: { north: x => (x % 2 === 0 ? '#d8e6c4' : '#125648') },
      }),
    ],
  },
  // Muscular bowed upper leg bridging shoulder/hip smoothly into the ankle cuff (zero gap!)
  rotBox(n + '_up', n, [s * 5.7, 4.1, z], [3, 5, 3], [0, 0, -s * 24], plain),
]);

const bones = [
  // Muscular arched teal torso with pale mint underside
  {
    name: 'body',
    pivot: [0, 7, 0],
    cubes: [
      B([-5, 3, -6], [10, 7, 13], skin, { faceMat: { down: belly } }),
      B([-4, 10, -5], [8, 1, 11], skin),
    ],
  },
  // Vibrant lime-green dorsal crest sloping cleanly along spine & tail
  rotBox('ridge', 'body', [0, 11.6, -1], [3, 2, 9], [-6, 0, 0], frill),
  rotBox('ridge_b', 'ridge', [0, 11.1, 6.5], [2, 2, 7], [10, 0, 0], frill),
  // Wide crocodilian head with flush side yellow eyes, dark brow, wedge snout & interlocking teeth
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 7, -6],
    cubes: [
      B([-4.5, 5, -14.5], [9, 3, 9], plain, {
        detail: {
          north: upperTeeth,
          east: (x, y) => sideEye(false)(x - 3, y),
          west: (x, y, w) => sideEye(true)(x - (w - 6), y),
        },
      }),
      B([-4, 8, -9], [8, 3, 4], plain),
    ],
  },
  rotBox('snout', 'head', [0, 8.7, -12.2], [8, 1, 8], [14, 0, 0], plain, {
    inflate: 0.02,
    detail: { up: snoutNostrils },
  }),
  // Hinged lower jaw with crimson interior & alternating teeth
  {
    name: 'jaw',
    parent: 'head',
    pivot: [0, 5, -6],
    cubes: [
      B([-4, 3, -14], [8, 2, 9], belly, {
        detail: {
          up: () => '#6a1a22',
          north: lowerTeeth,
        },
      }),
    ],
  },
  // Sleek sky-cyan gill/fin sails sweeping up, out, and back from behind the head (signature visual anchor!)
  ...[['fin_l', -1], ['fin_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 4.5, 9, -5.5],
    rot: [16, -s * 10, s * 32],
    cubes: [
      B([s * 4.5 - 0.5, 8, -5.5], [1, 6, 11], fin),
      B([s * 4.5 - 0.5, 9, 5.5], [1, 4, 2], fin),
    ],
  })),
  // Muscular tapering tail with matching lime dorsal ridge (compact enough for strong in-game scale!)
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 6, 7],
    rot: [-6, 0, 0],
    cubes: [B([-3, 3.5, 7], [6, 5, 7], skin)],
  },
  rotBox('ridge_t', 'tail', [0, 9, 10.5], [2, 1, 6], [6, 0, 0], frill),
  {
    name: 'tail_tip',
    parent: 'tail',
    pivot: [0, 5, 14],
    rot: [-6, 0, 0],
    cubes: [
      B([-2, 4, 14], [4, 4, 5], skin),
      B([-1, 4.5, 19], [2, 2, 4], plain),
    ],
  },
  ...legs,
];

module.exports = { nibbit: { render: 'cutout', bones } };
