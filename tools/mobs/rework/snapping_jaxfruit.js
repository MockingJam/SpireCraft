// Snapping Jaxfruit — Act 1 Overgrowth rework (Issue #64, docs/REWORK.md M19)
// STS2 art: a plump, rooted exotic dragonfruit/carnivorous-berry plant — rounded glossy coral-crimson fruit
// covered in warm layered rounded fruit scales (NO octagonal barrel, NO brick wall!), nestled in a rosette
// of broad emerald ground leaves; crowned by flaring dark-crimson pointed petals, drooping veined green
// sepal leaves, a glowing warm golden nectar heart, and three curving green stalks tipped with glowing
// golden-lime jaxfruit berries.
//
// Required animated bones (SpireMobModel.scripted, stationary=true): body (root), head, tent_0..tent_2.
// Size target: STS2 [300, 230] -> ~1.50 tall x 1.15 wide blocks (~24 px tall x 18 px wide at ~0.95x scale).
const { S, pat, all, glow, spots, shine, B, rotBox } = require('../kit2');

// Plump glossy coral-rose / dragonfruit skin: warm sunlit pink-red ramp + soft overlapping fruit-scale spots & gloss!
const fruitM = pat(
  S('#ffc2c4', '#f68d96', '#e06070', '#be4052', '#942b3c', '#6a1c2b'),
  all(
    spots('#ff9ea4', { cell: 4, r: 1.5, seed: 9, amount: 0.55, faces: ['north', 'south', 'east', 'west'] }),
    spots('#7e2234', { cell: 5, r: 1.3, seed: 21, amount: 0.45, faces: ['north', 'south', 'east', 'west'] }),
    shine(0.85, 0.28)
  )
);
const fruitDark = pat(S('#e06070', '#be4052', '#942b3c', '#6a1c2b'), shine(0.4, 0.3));
// Deep crimson pointed crown petals with bright central vein
const petalM = pat(
  S('#e85c5c', '#c83c42', '#9e2832', '#741b25'),
  (f, x, y, w) => (x === Math.floor(w / 2) ? -0.75 : 0)
);
// Vibrant sunlit lime-emerald veined foliage leaves & curving berry stalks
const leafM = pat(
  S('#d4f096', '#aed86e', '#84ba4c', '#5e9634', '#406e24'),
  (f, x, y, w) => (x === Math.floor(w / 2) ? -0.8 : 0)
);
const stalkM = S('#9ed060', '#78ae44', '#568830', '#3e6622');
// Luminous glowing warm-amber nectar core & golden-lime jaxfruit berry buds (glow layer!)
const budGlow = glow(S('#ffffd0', '#f6f278', '#d6dc40', '#a6bc28'));
const coreGlow = glow(S('#fff6b8', '#ffd260', '#f09c30'));

// Pointed petal mask (tapered tip at top y = 0, full at base y = h - 1)
const petalMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2, t = y / Math.max(1, h - 1);
  const half = Math.sin(Math.PI * Math.min(1, t * 0.78 + 0.05)) * (w / 2);
  return Math.abs(x - cx) <= half + 0.25;
};
// Broad tropical leaf mask
const leafMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2, t = y / Math.max(1, h - 1);
  const half = Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.06)) * (w / 2);
  return Math.abs(x - cx) <= half + 0.25;
};

// Clean radial ring of angled petals or leaves (zero overlapping Z-fighting shards!)
function crownRing(prefix, parent, count, radius, baseY, tiltOut, sizeW, sizeH, mat, mask, phaseDeg) {
  const out = [];
  for (let k = 0; k < count; k++) {
    const yaw = k * (360 / count) + phaseDeg;
    out.push({
      name: `${prefix}_w${k}`,
      parent,
      pivot: [0, baseY, 0],
      rot: [0, yaw, 0],
      cubes: [],
    });
    out.push({
      name: `${prefix}${k}`,
      parent: `${prefix}_w${k}`,
      pivot: [0, baseY, -radius],
      rot: [tiltOut, 0, 0],
      cubes: [
        B([-sizeW / 2, baseY, -radius], [sizeW, sizeH, 0], mat, { mask }),
      ],
    });
  }
  return out;
}

// 3 gracefully curving animated berry stalks (tent_0..2 sway in SpireMobModel.scripted!)
const stalks = [
  [-2.2, -1.2, 18, -14, 9],
  [2.2, -0.8, 16, 18, 10],
  [0, 2.2, -20, 6, 11],
].flatMap(([x, z, rx, rz, len], i) => [
  {
    name: `tent_${i}`,
    parent: 'head',
    pivot: [x, 12.5, z],
    rot: [rx * 0.5, 0, rz * 0.5],
    cubes: [B([x - 0.5, 12, z - 0.5], [1, Math.round(len * 0.55), 1], stalkM)],
  },
  {
    name: `tent_${i}_top`,
    parent: `tent_${i}`,
    pivot: [x, 12 + Math.round(len * 0.5), z],
    rot: [rx * 0.7, 0, rz * 0.7],
    cubes: [
      B([x - 0.5, 11.5 + Math.round(len * 0.5), z - 0.5], [1, Math.round(len * 0.55), 1], stalkM),
      // Plump glowing jaxfruit berry bud + tiny sepal cap at the tip
      B([x - 1.5, 11.5 + len, z - 1.5], [3, 3, 3], budGlow),
      B([x - 1, 10.8 + len, z - 1], [2, 1, 2], leafM),
    ],
  },
]);

const bones = [
  // Plump sculpted coral-crimson dragonfruit body resting solidly at y = 0 (clean rounded cuboids, NO octo!)
  {
    name: 'body',
    pivot: [0, 6, 0],
    cubes: [
      // Grounded tapered fruit base
      B([-5, 0, -5], [10, 2, 10], fruitDark),
      // Wide plump bulbous fruit core
      B([-6.5, 2, -6.5], [13, 8, 13], fruitM),
      // Subtle rounded side/front belly cushions so it reads lush & spherical without octagonal facets
      B([-7, 3, -5], [14, 6, 10], fruitM, { inflate: -0.02 }),
      B([-5, 3, -7], [10, 6, 14], fruitM, { inflate: -0.02 }),
      // Rounded upper fruit shoulder
      B([-5.5, 10, -5.5], [11, 2, 11], fruitM),
      // Warm glowing nectar core recessed inside the crown throat
      B([-3.5, 11.2, -3.5], [7, 2, 7], coreGlow),
    ],
  },
  // Broad rosette of curved emerald ground leaves cradling the base of the fruit at y = 0.5
  ...crownRing('base_leaf', 'body', 6, 5.8, 1.2, 76, 5, 6, leafM, leafMask, 30),

  // Upper floral crown (head bone)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 12, 0],
    cubes: [
      // Dark calyx collar ringing the glowing golden core
      B([-4.5, 11.5, -4.5], [9, 1, 9], fruitDark, { inflate: 0.02 }),
    ],
  },
  // Inner upright ring of 4 pointed dark-crimson fleshy crown petals (tilted cleanly outward 28°)
  ...crownRing('petal_in', 'head', 4, 3.8, 11.8, 28, 5, 8, petalM, petalMask, 0),
  // Outer flared ring of 4 diagonal pointed dark-crimson crown petals (tilted 50° — zero Z-fighting!)
  ...crownRing('petal_out', 'head', 4, 4.4, 11.5, 50, 5, 8, petalM, petalMask, 45),
  // Broad drooping veined lime-green tropical sepal leaves arching over the fruit's shoulders!
  ...crownRing('sepal', 'head', 4, 5.0, 11.2, 78, 6, 8, leafM, leafMask, 45),

  // 3 graceful animated glowing berry stalks rising from the golden heart
  ...stalks,
];

module.exports = { snapping_jaxfruit: { render: 'cutout', glow: true, bones } };
