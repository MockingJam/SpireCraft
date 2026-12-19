// Fuzzy Wurm Crawler — Act 1 Overgrowth rework (Issue #64, docs/REWORK.md M14)
// STS2 art + user feedback (M14): a ground-crawling ringed peach grub whose front lifts gently to show
// a wide circular coral-red fleshy maw ringed with crisp ivory fangs, draped in a tall plush lilac-lavender
// shaggy fur mane flowing smoothly down to the ground behind, with curved sage-green forest leaves in the fur.
// On Acid, body_2/body_1/head rear upward to lob venom; on Inhale, hair & head puff up.
//
// Required animated bones (SpireMobModel.wurm): head, body_1, body_2, body_3, hair.
// Size target: STS2 [160, 271] -> ~0.80 tall x 1.36 long blocks (~15 px tall x 27 px long at ~0.85-0.9x scale).
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');
const { ragged, tufts } = require('./helpers');

// Peach-tan ringed grub skin: warm peach-to-terracotta ramp + clean larval segment creases
const ringPat = (f, x, y) => {
  if (f === 'up' || f === 'down') return y % 3 === 1 ? 0.8 : y % 3 === 0 ? -0.35 : 0;
  if (f === 'east' || f === 'west') return x % 3 === 1 ? 0.8 : x % 3 === 0 ? -0.35 : 0;
  return 0;
};
const skin = pat(
  S('#fad9ba', '#ecbc98', '#d99d7a', '#be7e60', '#9a614c'),
  all(ringPat, shine(0.45, 0.35))
);
const bellySkin = S('#f4ccb0', '#e0ae8e', '#c68f72');

// Plush lilac-lavender shaggy fur: flowing vertical strand shading + subtle violet tonal variation
const strandPat = (f, x, y) => {
  if (f === 'up') return ((x * 3 + y) % 4 === 0 ? 0.55 : (x + y * 2) % 5 === 0 ? -0.4 : 0);
  if (f === 'down') return 0.4;
  return (x % 2 === 0 ? -0.35 : 0.45) + ((x * 5 + y) % 7 === 0 ? 0.6 : 0);
};
const fur = pat(
  S('#e6cff8', '#cca8e8', '#ae87d2', '#8f6ab6', '#6e4e94'),
  all(strandPat, spots('#b994de', { cell: 5, r: 1.8, seed: 7, amount: 0.35 }))
);
const furLight = pat(S('#f0dffa', '#d8b8f0', '#ba94dc', '#9a74be'), strandPat);

// Fleshy coral-red lip & veined sage forest leaves
const lipM = pat(S('#fb9d78', '#ec7556', '#ce533d', '#a6382c'), shine(0.45, 0.3));
const leafM = pat(
  S('#d6eabf', '#b2ce94', '#8eb070', '#6d8e53', '#516d3d'),
  (f, x, y, w) => (x === Math.floor(w / 2) ? -0.8 : 0)
);
const leafMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2, t = y / Math.max(1, h - 1);
  const half = Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.06)) * (w / 2);
  return Math.abs(x - cx) <= half + 0.25;
};

// Crisp 8-fang circular lamprey maw on a 9x9 face (center 4,4): explicit symmetric fangs (4 cardinal + 4 diagonal)
const FANGS = new Set(['4,1', '4,7', '1,4', '7,4', '2,2', '6,2', '2,6', '6,6']);
const mawDetail = (x, y) => {
  const dx = x - 4, dy = y - 4, d = Math.hypot(dx, dy);
  if (d < 1.65) return '#1e0307';      // deep dark throat center
  if (d < 2.65) return '#4a0b13';      // crimson inner mouth
  if (FANGS.has(x + ',' + y)) return '#fff8de';
  if (d < 3.45) return '#6e191f';      // inner gum ring
  if (d > 4.65) return '#9c3428';      // soft rounded shadow corners
  return null;
};

const shagHem = (depth, seed) => (f, x, y, w, h) =>
  f === 'up' || (f !== 'down' && ragged(depth, seed)(f, x, y, w, h));

const bones = [
  // Rear grub segment resting flat on ground (root of animation chain)
  {
    name: 'body_3',
    pivot: [0, 2.5, 4],
    cubes: [
      B([-3.5, 0, 1], [7, 5, 8], skin, { faceMat: { down: bellySkin } }),
      B([-2.5, 0, 9], [5, 3, 4], skin, { faceMat: { down: bellySkin } }),
    ],
  },
  // Mid grub segment overlapping body_3 cleanly at pivot so Acid rearing leaves zero seam
  {
    name: 'body_2',
    parent: 'body_3',
    pivot: [0, 2.5, 1.5],
    cubes: [
      B([-4, 0, -5], [8, 6, 7], skin, { faceMat: { down: bellySkin } }),
    ],
  },
  // Front grub neck segment curving slightly upward so the round maw sits proudly facing forward
  {
    name: 'body_1',
    parent: 'body_2',
    pivot: [0, 3, -4.5],
    rot: [-8, 0, 0],
    cubes: [
      B([-3.5, 1, -9.5], [7, 6, 6], skin, { faceMat: { down: bellySkin } }),
    ],
  },
  // Round fleshy coral-red lamprey maw facing straight forward (tilts skyward on Acid!)
  {
    name: 'head',
    parent: 'body_1',
    pivot: [0, 4.5, -9],
    rot: [6, 0, 0],
    cubes: [
      // Main rounded-look 9x9 coral maw ring + slightly recessed backing collar
      B([-4.5, 0.5, -12], [9, 9, 3], lipM, { detail: { north: mawDetail } }),
    ],
  },
  // Lush overhanging lilac fur brow sweeping forward over the top of the maw (moves with body_1)
  {
    name: 'fringe',
    parent: 'body_1',
    pivot: [0, 9.5, -6],
    rot: [10, 0, 0],
    cubes: [
      B([-5, 8, -11.5], [10, 3, 7], furLight, { inflate: 0.05, mask: shagHem(1, 6) }),
      B([-4, 9.5, -13], [8, 2, 4], furLight, { mask: shagHem(1, 9) }),
    ],
  },
  // Main voluminous shaggy lilac mane (scales up on Inhale!) — tall rounded shoulder hump + thick 3D fur flanks
  {
    name: 'hair',
    parent: 'body_3',
    pivot: [0, 6, 0],
    cubes: [
      // Tall plush shoulder hump rising behind the head
      B([-5.5, 3, -5.5], [11, 10, 8], fur, { inflate: 0.05, mask: shagHem(2, 2) }),
      B([-4.5, 13, -4.5], [9, 2, 7], furLight, { mask: (f, x, y, w, h) => f === 'down' || tufts(1, 4)(f, x, y, w, h) }),
      // Thick 3D draped side locks (solid 1px fur curtains, NOT zero-thickness paper sheets!)
      B([-6.5, 1, -4.5], [1, 9, 10], fur, { mask: shagHem(3, 11) }),
      B([5.5, 1, -4.5], [1, 9, 10], fur, { mask: shagHem(3, 12) }),
    ],
  },
  // Smoothly sloping mid-back pelt flowing down from the high shoulders toward the ground
  rotBox('hair_mid', 'hair', [0, 8, 5], [10, 8, 9], [-26, 0, 0], fur, { mask: shagHem(2, 8) }),
  // Lower side locks fanning along the back flank
  rotBox('hair_flank_l', 'hair', [-5.5, 4.5, 6.5], [1, 6, 8], [-22, 0, -10], fur, { mask: shagHem(2, 15) }),
  rotBox('hair_flank_r', 'hair', [5.5, 4.5, 6.5], [1, 6, 8], [-22, 0, 10], fur, { mask: shagHem(2, 16) }),
  // Trailing rear fur sweep tapering smoothly onto the ground behind the grub
  rotBox('hair_tail', 'hair', [0, 3.5, 11.5], [8, 4, 8], [-24, 0, 0], fur, { mask: shagHem(2, 14) }),
  rotBox('hair_tip', 'hair', [0, 1.2, 16], [5, 2, 5], [-10, 0, 0], fur),

  // Curved veined sage-green forest leaf blades tucked naturally into the lilac fur
  rotBox('leaf_l1', 'hair', [-6.5, 10, -1.5], [4, 7, 0], [-18, 28, -46], leafM, { mask: leafMask }),
  rotBox('leaf_r1', 'hair', [6.5, 9.5, 1.5], [4, 7, 0], [16, -24, 50], leafM, { mask: leafMask }),
  rotBox('leaf_l2', 'body_2', [-5.5, 6, -4.5], [3, 6, 0], [-28, 18, -60], leafM, { mask: leafMask }),
  rotBox('leaf_top', 'hair', [2, 14, 1], [3, 5, 0], [26, -15, 26], leafM, { mask: leafMask }),
];

module.exports = { fuzzy_wurm_crawler: { render: 'cutout', bones } };
