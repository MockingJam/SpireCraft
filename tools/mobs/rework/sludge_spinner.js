// Sludge Spinner — Act 2 Underdocks rework (Issue #64)
// STS2 art: glossy iridescent oil-slick spinning top balanced on a sturdy dark tar spindle foot grounded at y = 0,
// wide beveled saucer rim streaked with smooth swirling oil-sheen rainbow bands (teal, indigo, violet, rose-copper
// — zero checkerboard noise!), bulbous upper dome with two mischievous peeking dark eyes (`head`) and a glossy
// rosy-pink finial knob, encircled by a slowly spinning halo of glistening sludge droplets (`orbit`).
//
// Scripted animated bones (SpireMobModel.scripted): body, head, orbit (spins continuously via yRot!).
// Render: cutout, glow=false.
// Size target: STS2 [310, 236] -> ~1.55 tall x 1.18 long blocks (~21 px tall x 18 px wide).
const { S, pat, all, shine, spots, B, rotBox } = require('../kit2');

// Smooth swirling oil-slick iridescent gradient: sweeping pearlescent teal -> cobalt -> violet -> rose-copper bands
const oilSlick = (f, x, y, w, h) => {
  const phase = (f === 'up' || f === 'down')
    ? Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2) * 0.72 + Math.atan2(y - (h - 1) / 2, x - (w - 1) / 2) * 0.8
    : (x * 0.34 + y * 0.62 + Math.sin(x * 0.45) * 1.1);
  const s = (Math.sin(phase) + 1) * 0.5;
  const s2 = (Math.cos(phase * 0.7 + 1.2) + 1) * 0.5;
  if (s > 0.76) return { color: '#78e6d8', t: 0.78 }; // iridescent aqua
  if (s > 0.52) return { color: '#84a2f0', t: 0.72 }; // oil cobalt-periwinkle
  if (s2 > 0.66) return { color: '#d88ce0', t: 0.76 }; // violet-orchid sheen
  if (s < 0.22) return { color: '#eea47e', t: 0.68 }; // copper-rose oil film
  return 0;
};

const sludgeMat = pat(
  S('#a8cad8', '#7896b4', '#586c92', '#424c72', '#2c3050'),
  all(oilSlick, shine(1.05, 0.28))
);

const tarMat = pat(
  S('#4c4a58', '#34323e', '#22202a', '#141218'),
  all(shine(0.95, 0.3), spots('#605878', { cell: 4, r: 1.1, seed: 3, amount: 0.35 }))
);

const knobMat = pat(
  S('#ffd4e2', '#f69eb8', '#de7096', '#b84c74'),
  shine(1.15, 0.28)
);

const dropMat = pat(
  S('#98f0e4', '#74b8ec', '#a88ce4', '#d888c8'),
  shine(1.2, 0.3)
);

// Expressive glossy dark eyes with crisp white catchlights painted on the upper dome brow (`head`)
const domeEyes = (x, y, w, h) => {
  if (y >= 1 && y <= 2 && (x === 2 || x === 3 || x === 6 || x === 7)) {
    if (y === 1 && (x === 2 || x === 6)) return '#f8fcff'; // bright wet glint
    return '#14121a';
  }
  return null;
};

const bones = [
  // Glossy oil-slick spinning top balanced on a tapered dark tar spindle foot at y = 0
  {
    name: 'body',
    pivot: [0, 10, 0],
    cubes: [
      // Sturdy dark obsidian-tar spinning spindle grounded cleanly on y = 0
      B([-1, 0, -1], [2, 5, 2], tarMat),
      B([-2, 5, -2], [4, 2, 4], tarMat),
      // Underside sludge cone flaring into the wide saucer
      B([-5, 7, -5], [10, 2, 10], sludgeMat),
      // Broad iconic iridescent oil-slick saucer rim
      B([-8, 9, -8], [16, 3, 16], sludgeMat),
      // Smooth upper shoulder taper
      B([-6.5, 12, -6.5], [13, 2, 13], sludgeMat),
      // Upper crown cap & glossy rosy-pink spinning-top finial knob
      B([-3.5, 18, -3.5], [7, 1, 7], sludgeMat),
      B([-1.5, 19, -1.5], [3, 3, 3], knobMat),
    ],
  },
  // Angled dripping sludge lips hugging the 4 cardinal edges of the broad saucer
  rotBox('drip_n', 'body', [0, 9.0, -7.8], [8, 2, 1], [-18, 0, 0], sludgeMat),
  rotBox('drip_s', 'body', [0, 9.0, 7.8], [8, 2, 1], [18, 0, 0], sludgeMat),
  rotBox('drip_w', 'body', [-7.8, 9.0, 0], [1, 2, 8], [0, 0, 18], sludgeMat),
  rotBox('drip_e', 'body', [7.8, 9.0, 0], [1, 2, 8], [0, 0, -18], sludgeMat),

  // Upper bulbous dome carrying the peeking glossy dark eyes (`head` subtly tracks player in scripted())
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 15.5, 0],
    cubes: [
      B([-5, 14, -5], [10, 4, 10], sludgeMat, { detail: { north: domeEyes } }),
    ],
  },

  // Slowly spinning iridescent sludge droplets orbiting the saucer rim (`orbit` spins via yRot in scripted()!)
  {
    name: 'orbit',
    parent: 'body',
    pivot: [0, 10.5, 0],
    cubes: [
      B([-10.5, 9.5, -1.5], [2, 2, 2], dropMat),
      B([8.5, 10.2, 0.5], [2, 2, 2], dropMat),
      B([-1.0, 9.8, -10.5], [2, 2, 2], dropMat),
      B([0.0, 10.5, 8.5], [2, 2, 2], dropMat),
      B([-7.8, 11.4, -7.8], [1, 2, 1], knobMat),
      B([6.8, 11.0, 6.8], [1, 2, 1], knobMat),
    ],
  },
];

module.exports = { sludge_spinner: { render: 'cutout', bones } };
