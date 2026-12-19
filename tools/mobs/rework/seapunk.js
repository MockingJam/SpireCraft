// Seapunk — Act 2 Underdocks rework (Issue #64)
// STS2 art + kelp clump archetype: lush organic mound of draped chartreuse-to-emerald kelp fronds over a dark
// gnarled holdfast base (y = 0), centered on a wide menacing dark-crimson gaping mouth bridged by glistening
// pale-lime slime strands, and crowned with a wild punk-mohawk fan of 8 arching curved kelp stipes (`stalk_0..7`),
// each tipped with a plump buoyant float bladder and veined emerald leaf blade.
//
// Hard-required animated bones (SpireMobModel.seapunk): body, stalk_0 .. stalk_7 (exact root names!).
// Render: cutout, glow=false (hardcoded in SpireMobRenderer).
// Size target: STS2 [243, 305] -> ~1.22 tall x 1.53 long blocks (~22 px tall x 16 px wide).
const { S, pat, all, shine, spots, B, rotBox } = require('../kit2');
const { horn, ragged, hh32 } = require('./helpers');

// Lush wet kelp frond textures: smooth chartreuse-olive to deep sea-emerald with soft midrib veins & wet gloss
const kelpMidrib = (f, x, y, w) => {
  if (f === 'up' || f === 'down') return (Math.sin((x + y) * 0.9) * 0.35);
  const rib = Math.abs((x % 4) - 1.5);
  return (rib < 0.7 ? -0.65 : rib > 1.3 ? 0.65 : 0.1) + Math.sin(y * 0.65 + x * 0.4) * 0.25;
};

const kelpLight = pat(
  S('#ccf082', '#a6da5c', '#80be42', '#5e9e32', '#427c24'),
  all(kelpMidrib, shine(0.65, 0.3), spots('#389c78', { cell: 5, r: 1.4, seed: 23, amount: 0.35 }))
);

const kelpDeep = pat(
  S('#9ad058', '#76b23e', '#56902e', '#3c7022', '#285218'),
  all(kelpMidrib, shine(0.5, 0.35))
);

const holdfastMat = pat(
  S('#627236', '#4a5a26', '#36441a', '#243012'),
  spots('#223c14', { cell: 4, r: 1.3, seed: 9, amount: 0.45 })
);

const stipeMat = pat(S('#bce674', '#96ca52', '#72aa3a', '#528628'), shine(0.55, 0.35));
const bladderMat = pat(S('#e8f898', '#c6e468', '#9ec244', '#789c2e'), shine(0.95, 0.28));
const leafMat = pat(
  S('#8ee892', '#5ec86e', '#3ca654', '#26823e'),
  all((f, x, y, w) => (x === Math.floor(w / 2) ? -0.9 : 0), shine(0.7, 0.32))
);
const slimeMat = pat(S('#e4f8c4', '#c2e698', '#98c870'), shine(0.85, 0.3));

// Wide gaping dark-crimson mouth painted onto the core front, with dripping weed fringe along the upper lip
const mawDetail = (x, y, w, h) => {
  const cx = (w - 1) / 2, cy = (h - 1) / 2 + 0.3;
  const d = Math.hypot((x - cx) / (w * 0.4), (y - cy) / (h * 0.36));
  if (d >= 1.0) return null;
  if (y < 3 && hh32(x, 41) % 3 === 0) return null; // ragged overhanging kelp bangs
  if (d < 0.46) return '#1e0408';
  if (d < 0.76) return '#480a12';
  return '#6e1c1e';
};

// Pointed kelp leaf blade mask for stalk tips
const leafMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2;
  const t = y / Math.max(1, h - 1);
  const half = Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.06)) * (w * 0.52);
  return Math.abs(x - cx) <= half + 0.15;
};

// Shaggy draping frond planes arranged organically around the body mound (angled outward so silhouette isn't boxy!)
const frondDefs = [
  // [name, center, size, rot, seed, mat]
  ['frond_fl', [-4.6, 5.0, -4.4], [4, 10, 0], [-12, 28, -10], 11, kelpDeep],
  ['frond_fr', [4.6, 5.0, -4.4], [4, 10, 0], [-12, -28, 10], 12, kelpDeep],
  ['frond_l1', [-5.8, 5.2, -1.5], [0, 10, 5], [0, 10, -14], 13, kelpLight],
  ['frond_l2', [-5.6, 4.8, 2.2], [0, 9, 5], [0, -12, -16], 14, kelpDeep],
  ['frond_r1', [5.8, 5.2, -1.5], [0, 10, 5], [0, -10, 14], 15, kelpLight],
  ['frond_r2', [5.6, 4.8, 2.2], [0, 9, 5], [0, 12, 16], 16, kelpDeep],
  ['frond_bl', [-3.0, 5.0, 5.2], [5, 10, 0], [14, -18, -8], 17, kelpDeep],
  ['frond_br', [3.0, 5.0, 5.2], [5, 10, 0], [14, 18, 8], 18, kelpLight],
  ['frond_bc', [0.0, 5.6, 5.4], [5, 11, 0], [16, 0, 0], 19, kelpLight],
];

const fronds = frondDefs.map(([name, c, sz, rot, seed, mat]) =>
  rotBox(name, 'body', c, sz, rot, mat, { mask: ragged(3, seed) })
);

// 8 arching punk-crest kelp stalks (EXACT required root names stalk_0 .. stalk_7!)
const stalkConfigs = [
  // [bx, bz, rx1, rz1, rx2, rz2, l1, l2]
  [-3.2, -1.8, -16, -24, -18, -28, 5, 4],
  [-1.6, -2.4, -22, -10, -24, -12, 6, 4],
  [0.2, -2.2, -26, 4, -24, 6, 6, 5],
  [2.2, -1.8, -18, 20, -20, 26, 5, 4],
  [3.4, 0.4, -6, 32, -8, 34, 5, 4],
  [-3.4, 0.8, 6, -32, 10, -34, 5, 4],
  [-1.2, 2.4, 20, -14, 22, -16, 6, 4],
  [1.6, 2.4, 22, 14, 24, 18, 5, 4],
];

const stalks = stalkConfigs.flatMap(([bx, bz, rx1, rz1, rx2, rz2, l1, l2], i) => {
  const chain = horn('st_' + i, 'body', [bx, 10.5, bz], [
    [l1, 1, rx1, rz1],
    [l2, 1, rx2, rz2],
  ], stipeMat);
  // Rename root segment to exact required `stalk_<i>`
  chain[0].name = 'stalk_' + i;
  chain[1].parent = 'stalk_' + i;
  const tip = chain[1];
  const tipY = tip.pivot[1] + l2;
  // Plump float bladder + pointed veined kelp leaf bud at the tip
  tip.cubes.push(
    B([bx - 1, tipY - 0.5, bz - 1], [2, 2, 2], bladderMat),
    B([bx - 1.5, tipY + 1.5, bz], [3, 4, 0], leafMat, { mask: leafMask })
  );
  return chain;
});

const bones = [
  // Organic kelp mound core resting on a gnarled holdfast base grounded cleanly at y = 0
  {
    name: 'body',
    pivot: [0, 5.5, 0],
    cubes: [
      // Dark mossy holdfast roots gripping y = 0 (strictly disjoint X footprint from corner root lobes -> 0 bottom overlap!)
      B([-2.5, 0, -2.5], [5, 1, 5], holdfastMat),
      B([-4.5, 0, -3.5], [2, 2, 2], holdfastMat),
      B([2.5, 0, -3.5], [2, 2, 2], holdfastMat),
      B([-4.5, 0, 1.5], [2, 2, 2], holdfastMat),
      B([2.5, 0, 1.5], [2, 2, 2], holdfastMat),
      // Main rounded seaweed body with gaping dark-crimson maw
      B([-5, 1.5, -4.5], [10, 8, 9], kelpLight, { detail: { north: mawDetail } }),
      // Stepped-in mossy crown dome (zero coplanar sides with core)
      B([-4, 9.5, -3.5], [8, 2, 7], kelpLight),
      // Glistening pale-lime slime strands stretching flush across the dark gaping mouth
      B([-2.6, 3.0, -4.65], [1, 5, 0], slimeMat, { mask: (f, x, y) => y !== 2 || x === 0 }),
      B([-0.3, 2.8, -4.65], [1, 5, 0], slimeMat),
      B([1.8, 3.2, -4.65], [1, 4, 0], slimeMat),
    ],
  },
  // Thick sculpted overhanging kelp brow & mossy lower jaw lip framing the gaping mouth
  rotBox('mouth_brow', 'body', [0, 8.6, -4.9], [8, 2, 2], [-18, 0, 0], kelpDeep, { mask: (f, x, y, w, h) => f === 'up' || (f !== 'down' && ragged(1, 51)(f, x, y, w, h)) }),
  rotBox('mouth_chin', 'body', [0, 2.0, -4.8], [7, 2, 2], [16, 0, 0], kelpDeep),
  // Surrounding draped organic kelp fronds
  ...fronds,
  // 8 animated punk-crest arching kelp stalks
  ...stalks,
];

module.exports = { seapunk: { render: 'cutout', bones } };
