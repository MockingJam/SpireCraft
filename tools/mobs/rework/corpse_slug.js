// Corpse Slug — Act 2 Underdocks rework (Issue #64)
// STS2 art + real-world nudibranch: sleek arched deep-sky-blue sea slug tapering behind, wide rippled cream-ivory
// foot sole flush on the ground, luminous warm-gold side stripes and dorsal line, raised anterior hood opening into
// a fleshy plum-lavender oral cavity lined with a soft cream collar and bristling with curling pink oral tentacles,
// plus two club-tipped blue-and-gold rhinophore horns atop the hood.
//
// Hard-required animated bones (SpireMobModel.slug): body, head, tail, antenna_l, antenna_r.
// Render: cutout, glow=false (hardcoded in SpireMobRenderer).
// Size target: STS2 [137, 220] -> ~0.69 tall x 1.10 long blocks (~14 px tall x 22 px long).
const { S, pat, all, shine, spots, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// Smooth cerulean-cobalt nudibranch hide with luminous golden side bands and dorsal stripe
const slugSkin = pat(
  S('#8ecaf0', '#60a8dc', '#3f84c2', '#2c64a0', '#1e487c'),
  all(
    shine(0.75, 0.32),
    (f, x, y, w, h) => {
      if (f === 'up') {
        const mid = (w - 1) / 2;
        if (Math.abs(x - mid) <= 0.6) return { color: '#f8da74', t: 0.92 };
        if (Math.abs(x - mid) <= 1.3) return { color: '#e6b848', t: 0.45 };
        return 0;
      }
      if (f === 'east' || f === 'west') {
        const band = Math.round(h * 0.52);
        if (y === band) return { color: '#fce282', t: 0.95 };
        if (y === band + 1) return { color: '#dfa83e', t: 0.72 };
        if (y === h - 1) return { color: '#e8dcc0', t: 0.55 };
        return 0;
      }
      return 0;
    },
    spots('#1e4a80', { cell: 5, r: 1.5, seed: 11, amount: 0.32, faces: ['up', 'east', 'west'] })
  )
);

const slugPlain = pat(S('#8ecaf0', '#60a8dc', '#3f84c2', '#2c64a0', '#1e487c'), shine(0.65, 0.35));

// Pale cream-ivory rippled muscular foot sole & fleshy hood collar
const footMat = pat(
  S('#fbf3dc', '#ebdcb8', '#d6c298', '#baa478'),
  (f, x, y, w) => {
    if (f === 'up' && (x === 0 || x === w - 1)) return (y % 2 === 0 ? -0.8 : 0.6);
    if (f === 'east' || f === 'west') return (x % 2 === 0 ? -0.6 : 0.5);
    return 0;
  }
);

const collarMat = pat(S('#fdf6e2', '#eedec0', '#d8c49e', '#bca47c'), shine(0.55, 0.3));

// Soft rose-pink curling oral tentacles
const tentMat = pat(S('#ffe4e0', '#f6b8b6', '#e48e92', '#c86872'), shine(0.5, 0.35));

// Club-tipped rhinophore accents (luminous gold-amber lamellae)
const clubMat = pat(
  S('#fff09e', '#f4cc58', '#dc9e32', '#b4781e'),
  (f, x, y) => (f !== 'up' && f !== 'down' ? (y % 2 === 0 ? -0.7 : 0.7) : 0)
);

// Organic dark plum-burgundy oral cavity painted on the north face of the hood
const cavityDetail = (x, y, w, h) => {
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  const d = Math.hypot((x - cx) / (w * 0.44), (y - cy) / (h * 0.44));
  if (d > 1.05) return null;
  if (d > 0.86) return '#f5e6c4'; // soft cream lip rim
  if (d > 0.68) return '#c89ca8'; // pale mauve inner slope
  if (d > 0.44) return '#885468'; // fleshy violet recess
  if (d > 0.22) return '#4e2436'; // deep throat
  return '#2e1020';
};

// 9 lively curling pink oral tentacles sprouting around the hood cavity
const tentConfigs = [
  // [x, y, z, rx1, rz1, l1, rx2, rz2, l2]
  [-2.4, 7.6, -8.3, 72, 24, 3, -34, 12, 2],
  [0.0, 8.4, -8.3, 66, 0, 3, -38, 0, 3],
  [2.4, 7.6, -8.3, 72, -24, 3, -34, -12, 2],
  [-2.8, 5.2, -8.3, 86, 30, 3, -28, 16, 2],
  [-0.8, 5.8, -8.3, 82, 8, 4, -40, 6, 2],
  [1.0, 5.8, -8.3, 84, -10, 3, -36, -8, 3],
  [2.8, 5.2, -8.3, 86, -30, 3, -28, -16, 2],
  [-1.8, 3.2, -8.3, 98, 18, 3, -24, 10, 2],
  [1.8, 3.2, -8.3, 98, -18, 3, -24, -10, 2],
];

const tentacles = tentConfigs.flatMap(([x, y, z, rx1, rz1, l1, rx2, rz2, l2], i) =>
  horn('tent_' + i, 'head', [x, y, z], [
    [l1, 1, rx1, rz1],
    [l2, 1, rx2, rz2],
  ], tentMat)
);

const bones = [
  // Main slug body & wide rippled foot sole firmly grounded on y = 0
  {
    name: 'body',
    pivot: [0, 3, 0],
    cubes: [
      // Broad pale cream muscular foot sole extending wider than the mantle & cradling the hood
      B([-4.5, 0, -8], [9, 1, 14], footMat),
      // Plump lower mantle trunk (width 7 so strictly inset inside width-8 raised hood -> zero side overlap!)
      B([-3.5, 1, -4.5], [7, 4, 9], slugSkin),
      // Smoothly arched dorsal crown (inset in X & Z so zero coplanar faces)
      B([-2.5, 5, -3.5], [5, 2, 7], slugSkin),
    ],
  },
  // Sloped dorsal mantle bridge curving from mid-back down toward the tail
  rotBox('back_slope', 'body', [0, 5.0, 3.6], [4, 3, 4], [24, 0, 0], slugSkin),

  // Tapered nudibranch tail with continuous foot sole tapering cleanly behind
  {
    name: 'tail',
    pivot: [0, 2.5, 4.5],
    parent: 'body',
    cubes: [
      B([-3, 0, 6], [6, 1, 5], footMat),
      B([-2, 0, 11], [4, 1, 3], footMat),
      B([-3, 1, 4.5], [6, 3, 5], slugSkin),
      B([-2, 1, 9.5], [4, 2, 3], slugSkin),
      B([-1, 0.5, 12.5], [2, 1, 2], slugPlain),
    ],
  },

  // Raised anterior hood leaning slightly back, framing the oral cavity
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 4.5, -4],
    rot: [-12, 0, 0],
    cubes: [
      // Sculpted hood mantle block with organic painted oral cavity
      B([-4, 1.5, -8.5], [8, 8, 5], slugSkin, { detail: { north: cavityDetail } }),
      // Rounded dome brow over the hood
      B([-3, 9.5, -7.7], [6, 2, 4], slugSkin),
      // Sculpted curved cream fleshy collar pads framing the cavity rim (non-coplanar with hood Y bounds!)
      B([-4.5, 2.5, -8.8], [1, 6, 1], collarMat),
      B([3.5, 2.5, -8.8], [1, 6, 1], collarMat),
      B([-3.5, 8.6, -8.8], [7, 1, 1], collarMat),
      B([-3.5, 1.4, -8.8], [7, 1, 1], collarMat),
    ],
  },

  // Curling pink oral tentacles
  ...tentacles,

  // Club-tipped rhinophore horns (antenna_l / antenna_r required by SpireMobModel.slug)
  ...[['antenna_l', -1], ['antenna_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'head',
    pivot: [s * 2.1, 10.7, -5.9],
    rot: [-14, 0, s * 22],
    cubes: [
      B([s * 2.1 - 0.5, 10.7, -6.4], [1, 3, 1], slugPlain),
      B([s * 2.1 - 1, 13.7, -6.9], [2, 2, 2], clubMat),
    ],
  })),
];

module.exports = { corpse_slug: { render: 'cutout', bones } };
