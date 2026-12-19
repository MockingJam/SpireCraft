// Vine Shambler — Act 1 Overgrowth rework (Issue #64)
// STS2 art: a lumbering, hunched mound of tangled yellow-olive forest vines — organic arched mossy vine back
// crowned with sprouting green leaves and shaggy draped vine tendrils, a wide terrifying gaping crimson maw
// lined with pale thorny fangs under a heavy vine brow with eerie pinpoint amber eyes, two HUGE heavy
// articulated dragging vine-arms ending in gnarled reddish-terracotta root-hands planted cleanly on y = 0,
// and stout mossy hind legs supporting the shambling hulk.
//
// Required animated bones (SpireMobModel.scripted): body (root), head, jaw, arm_l, arm_r, leg_l, leg_r, tent_0..tent_3.
// Size target: STS2 [333, 420] -> ~1.67 tall x 2.10 long blocks (~24 px tall x 26 px long at ~1.05x scale).
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Braided tangled olive-chartreuse forest vines: smooth vine-strand shading + mossy shadows (NO noise!)
const strandPat = (f, x, y) => {
  if (f === 'up') return ((x * 3 + y) % 5 === 0 ? 0.65 : (x + y * 2) % 4 === 0 ? -0.45 : 0);
  if (f === 'down') return 0.5;
  return (x % 3 === 0 ? 0.85 : x % 3 === 1 ? -0.4 : 0.15) + ((x + y) % 7 === 0 ? 0.45 : 0);
};
const vineM = pat(
  S('#eeec92', '#d4cf68', '#b4ae48', '#908a34', '#6c6622'),
  all(strandPat, spots('#5e6e24', { cell: 5, r: 1.7, seed: 8, amount: 0.45 }))
);
const vineDark = pat(S('#c4c05c', '#a29c40', '#7e782c', '#5c561e'), strandPat);
// Lush broad sprout leaves crowning the hunched back
const leafM = pat(
  S('#b8ec7c', '#8ed058', '#68ae3e', '#48882a'),
  (f, x, y, w) => (x === Math.floor(w / 2) ? -0.8 : 0)
);
// Gnarled reddish-terracotta woody root-hands & claws
const rootHand = pat(S('#e49a7a', '#c4785a', '#9e5840', '#763e2c'), shine(0.45, 0.3));
const mawDark = S('#5a1618', '#3c0c10', '#200408');
const thornM = S('#fffbf0', '#ebe0c6', '#cec0a2');

const leafMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2, t = y / Math.max(1, h - 1);
  const half = Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.06)) * (w / 2);
  return Math.abs(x - cx) <= half + 0.25;
};
const vineCurtain = (depth, seed) => (f, x, y, w, h) =>
  f === 'up' || (f !== 'down' && ragged(depth, seed)(f, x, y, w, h));

// Eerie recessed dark brow & glowing pale-amber slit eyes peeking above the thorny mouth (12x4 brow face)
const browEyes = (x, y) => {
  if (y === 2 && (x === 2 || x === 3 || x === 8 || x === 9)) return (x === 3 || x === 8) ? '#fff6a0' : '#d89820';
  if ((y === 1 || y === 3) && ((x >= 1 && x <= 4) || (x >= 7 && x <= 10))) return '#2c2610';
  return null;
};

const bones = [
  // Organic hunched mossy-vine hulk (root) — sculpted arched shoulder hump sloping smoothly to heavy rump!
  {
    name: 'body',
    pivot: [0, 11, 1],
    cubes: [
      // Heavy wide chest & mid-mound core
      B([-7, 5, -5], [14, 13, 12], vineM),
      // Thick rounded vine shoulders & high hunched dorsal hump
      B([-6, 17.5, -4], [12, 3, 10], vineM),
      B([-4.5, 20, -2.5], [9, 2, 7], vineDark),
      // Sloping lower rump & hanging mossy belly beard
      B([-6, 4.5, 6.5], [12, 10, 5], vineDark),
      B([-6.5, 2.5, -4.5], [13, 3, 10], vineDark, { inflate: 0.05, mask: vineCurtain(2, 4) }),
    ],
  },
  // Sloped shingled mossy vine mantle over the back & haunches (11px wide + inflate so ZERO Z-fighting with 12px rump!)
  rotBox('back_mantle', 'body', [0, 13, 9.6], [11, 12, 3], [20, 0, 0], vineM, { inflate: 0.08, mask: vineCurtain(3, 9) }),
  // Lush broad emerald leaves sprouting organically from the mossy shoulder crest
  rotBox('leaf_0', 'body', [-3.5, 22, -1], [5, 6, 0], [-18, 25, -28], leafM, { mask: leafMask }),
  rotBox('leaf_1', 'body', [3, 22.5, 0.5], [5, 6, 0], [12, -20, 30], leafM, { mask: leafMask }),
  rotBox('leaf_2', 'body', [0, 22.8, -2.5], [4, 5, 0], [-25, 10, 5], leafM, { mask: leafMask }),
  rotBox('leaf_3', 'body', [-1, 20.5, 4.5], [5, 5, 0], [32, -15, -10], leafM, { mask: leafMask }),

  // Wide menacing vine-shrouded head & upper gaping thorny maw thrust forward from the hunched mound
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 12, -5],
    cubes: [
      // Heavy overhanging leafy brow with piercing pale-amber eyes
      B([-6, 13, -11], [12, 4, 7], vineM, { detail: { north: browEyes } }),
      B([-5, 16.5, -9.5], [10, 2, 5], vineDark),
      // Dark cavernous gaping inner throat
      B([-5.5, 7.5, -9.5], [11, 6, 5], mawDark),
      // Thick 3D thorny upper fangs overhanging the dark maw!
      ...[-4.5, -2.5, -0.5, 1.5, 3.5].map((x, i) => B([x, 11.2 - (i % 2) * 0.5, -11.2], [1, 2, 1], thornM)),
      // Side vine cheek flaps framing the maw
      B([-6.5, 7.5, -10.5], [1, 6, 5], vineM),
      B([5.5, 7.5, -10.5], [1, 6, 5], vineM),
    ],
  },
  // Hinged wide vine lower jaw bristling with jagged lower thorny teeth (moves in idle & attack!)
  {
    name: 'jaw',
    parent: 'head',
    pivot: [0, 7.5, -5.5],
    rot: [10, 0, 0],
    cubes: [
      B([-6, 5, -11.5], [12, 3, 7], vineDark, { faceMat: { up: mawDark } }),
      ...[-4, -2, 0, 2, 4].map((x, i) => B([x - 0.5, 7.8, -11.2], [1, 2, 1], thornM)),
      // Shaggy vine beard hanging under the chin
      B([-5.5, 3.5, -11.3], [11, 2, 1], vineM, { mask: vineCurtain(1, 14) }),
    ],
  },

  // Two HUGE heavy dragging vine gorilla-arms reaching cleanly down to ground y = 0 with terracotta root-hands!
  ...[['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => [
    {
      name: n,
      parent: 'body',
      pivot: [s * 8, 15.5, -2.5],
      rot: [-16, 0, -s * 10],
      cubes: [
        // Thick muscular braided vine shoulder & upper arm
        B([s * 8 - 2, 7.5, -4.5], [4, 9, 4], vineM),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [s * 8, 8, -2.5],
      rot: [16, 0, s * 10],
      cubes: [
        // Thick tangled forearm descending straight to wrist
        B([s * 8 - 1.5, 2, -4], [3, 6, 3], vineDark),
        // Broad gnarled reddish-terracotta woody root-hand planted flush on y = 0 with 3 thick root-claws!
        B([s * 8 - 2.5, 0, -5.5], [5, 2, 5], rootHand),
        ...[-2, 0, 2].map(dx => B([s * 8 + dx - 0.5, 0, -7.5], [1, 2, 2], rootHand)),
      ],
    },
  ]),

  // Sturdy grounded mossy vine hind legs planted solidly on y = 0 (supporting the back of the hulk!)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 4.5, 6, 5.5],
    cubes: [
      B([s * 4.5 - 2, 1.5, 3.5], [4, 5, 4], vineDark),
      B([s * 4.5 - 2.5, 0, 2], [5, 2, 5], rootHand),
    ],
  })),

  // 4 dangling animated trailing vine tendrils draping along the sides & back (sway in SpireMobModel.scripted!)
  ...[
    ['tent_0', -7, 11, 2.5, 8, 12],
    ['tent_1', 7, 11, 2.5, 8, -12],
    ['tent_2', -5.5, 9, 8.5, 18, 10],
    ['tent_3', 5.5, 9, 8.5, 18, -10],
  ].map(([n, x, y, z, rx, rz]) => ({
    name: n,
    parent: 'body',
    pivot: [x, y, z],
    rot: [rx, 0, rz],
    cubes: [
      B([x - 1, y - 6, z - 0.5], [2, 6, 1], vineM, { mask: vineCurtain(2, x + 20) }),
    ],
  })),
];

module.exports = { vine_shambler: { render: 'cutout', bones } };
