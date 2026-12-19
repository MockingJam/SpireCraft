// Calcified Cultist — Act 2 Underdocks rework (Issue #64)
// STS2 art: upright deep-sea fish-cultist robed in folded sea-blue vestments with antique-gold ceremonial trim,
// pale seafoam-teal fish head with a forward-tapering snout, four hanging catfish barbels, big golden-ringed side
// fish eyes, and a dramatic branching white calcified staghorn coral crown; webbed teal hands & feet grounded at
// y = 0, carrying a curved pale-bone shepherd's crook in the left hand (`arm_l`) and a barbed steel harpoon spear
// in the right hand (`arm_r`), both angled cleanly clear of the robe and ground.
//
// Scripted animated bones (SpireMobModel.scripted): body, head, arm_l, arm_r, leg_l, leg_r.
// Render: cutout, glow=false.
// Size target: STS2 [306, 260] -> ~1.53 tall x 1.30 wide blocks (~28 px tall including coral crown).
const { S, pat, all, folds, shine, spots, B, rotBox } = require('../kit2');
const { horn, ragged } = require('./helpers');

// Smooth pale seafoam-teal aquatic fish skin with wet specular gloss
const fishSkin = pat(
  S('#d4f5ec', '#a8ded2', '#7ec0b4', '#5a9e94', '#3e7c76'),
  all(shine(0.75, 0.32), spots('#4a8a82', { cell: 5, r: 1.3, seed: 7, amount: 0.28 }))
);
const barbelMat = pat(S('#9ed4c8', '#74b2a6', '#508c82'), shine(0.5, 0.35));

// Draped deep-sea-blue ceremonial robe with vertical cloth folds & warm gold embroidered hem/collar trim
const robeMat = pat(
  S('#8eb2cc', '#6a8fac', '#4e7290', '#385874', '#264058'),
  all(
    folds(4),
    (f, x, y, w, h) => {
      if (f === 'up' || f === 'down') return 0;
      if (y === h - 2) return { color: '#deb868', t: 0.88 };
      if (f === 'north' && Math.abs(x - (w - 1) / 2) <= 0.6) return { color: '#d4ac58', t: 0.8 };
      return 0;
    },
    spots('#d8ece6', { cell: 6, r: 1.1, seed: 19, amount: 0.18 }) // faint chalky salt crust
  )
);

const sleeveMat = pat(S('#8eb2cc', '#6a8fac', '#4e7290', '#385874'), folds(3));
const goldTrim = pat(S('#fae292', '#dfb85c', '#b8903c', '#8e6c28'), shine(0.95, 0.3));

// Chalky ivory-white calcified coral crown
const coralWhite = pat(
  S('#ffffff', '#f2ede2', '#ded6c6', '#c2b8a4', '#a49a86'),
  all(shine(0.55, 0.35), spots('#c8c0b0', { cell: 4, r: 1.0, seed: 31, amount: 0.35 }))
);

// Weapon materials: pale bone/driftwood crook & steel-barbed harpoon
const crookMat = pat(S('#eae0c8', '#cfc0a0', '#ae9e7e', '#8a7c60'), shine(0.5, 0.32));
const shaftMat = pat(S('#8e6844', '#6c4c30', '#503620', '#382414'), shine(0.4, 0.35));
const steelMat = pat(S('#eef4fa', '#c2ceda', '#92a2b4', '#667688'), shine(1.15, 0.28));

// Big round golden-ringed side fish eye (MC UV: east = -X, west = +X)
const fishEye = frontIsLeft => (x, y) => {
  if (x === (frontIsLeft ? 0 : 1) && y === 0) return '#fffde8'; // bright catchlight
  if (x === (frontIsLeft ? 0 : 1) && y === 1) return '#101418'; // bold dark pupil
  return '#f4e078'; // glowing pale-gold iris ring
};

// Tapered hem mask for robe skirt (excludes down face!)
const robeHem = (f, x, y, w, h) => f === 'up' || (f !== 'down' && ragged(1, 41)(f, x, y, w, h));

const bones = [
  // Upright draped sea-blue cultist torso & flared ceremonial skirt (NO whole-body lean!)
  {
    name: 'body',
    pivot: [0, 11, 0],
    cubes: [
      // Flared lower robe skirt draping down over the upper legs
      B([-5.5, 5, -4], [11, 6, 8], robeMat, { mask: robeHem }),
      // Narrower waist & golden ritual sash
      B([-4.5, 11, -3.5], [9, 3, 7], robeMat),
      B([-4.7, 11.4, -3.7], [9, 1, 7], goldTrim, { inflate: 0.12 }),
      // Broad ceremonial chest & draped shoulder mantle
      B([-5, 14, -3.8], [10, 6, 7], robeMat),
      B([-5.5, 18.6, -4.1], [11, 2, 8], goldTrim),
      // Short aquatic neck
      B([-2, 20.5, -2], [4, 1, 4], fishSkin),
    ],
  },

  // Expressive deep-sea fish head with tapered snout, catfish barbels, golden side eyes & white coral crown
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 21.2, 0],
    cubes: [
      // Rounded fish cranium
      B([-3, 21.2, -3.5], [6, 5, 7], fishSkin),
      // Long tapering aquatic fish snout projecting cleanly forward
      B([-2, 21.5, -7.5], [4, 3, 4], fishSkin, {
        detail: {
          north: (x, y) => (y === 2 ? '#1e4240' : null), // downturned fish mouth
        },
      }),
      // Big golden-ringed bulging side fish eyes (MC UV: -X = east, +X = west)
      B([-3.6, 23.2, -2.5], [1, 2, 2], goldTrim, { detail: { east: fishEye(true), west: fishEye(false) } }),
      B([2.6, 23.2, -2.5], [1, 2, 2], goldTrim, { detail: { east: fishEye(true), west: fishEye(false) } }),
      // Four hanging pale-teal catfish barbels drooping organically from the snout
      B([-2.2, 18.0, -6.8], [1, 4, 1], barbelMat),
      B([-0.8, 16.8, -7.3], [1, 5, 1], barbelMat),
      B([0.2, 17.2, -7.3], [1, 5, 1], barbelMat),
      B([1.4, 18.2, -6.8], [1, 4, 1], barbelMat),
      // Calcified barnacle-encrusted coral crown base circlet atop skull
      B([-3.5, 26.2, -3.5], [7, 2, 7], coralWhite),
    ],
  },
  // Organic branching white calcified staghorn coral crown antlers sprouting from head!
  ...horn('coral_l', 'head', [-2.2, 28.0, -1.2], [
    [3, 1, -12, -22],
    [3, 1, -10, -16],
  ], coralWhite),
  ...horn('coral_c', 'head', [0.0, 28.0, 0.2], [
    [4, 2, 6, 4],
    [3, 1, -14, -10],
  ], coralWhite),
  ...horn('coral_r', 'head', [2.2, 28.0, -0.8], [
    [3, 1, -14, 24],
    [3, 1, -8, 18],
  ], coralWhite),
  rotBox('coral_back', 'head', [-0.6, 29.8, 2.2], [1, 4, 1], [24, 0, -14], coralWhite),

  // Left arm (`arm_l`) holding the curved pale-bone shepherd's crook forward & clear of the robe/ground!
  {
    name: 'arm_l',
    parent: 'body',
    pivot: [-6.0, 18.5, 0],
    rot: [-24, 0, 10], // +rz splays left arm slightly OUTWARD from robe!
    cubes: [
      B([-7.5, 14.0, -1.5], [3, 5, 3], sleeveMat),
      B([-7.2, 10.0, -1.2], [2, 4, 2], fishSkin),
      B([-7.5, 8.5, -1.7], [3, 2, 3], fishSkin),
      // Pale driftwood/bone shepherd's crook shaft (butt-jointed hook segments -> 0 coplanar overlaps!)
      B([-6.8, 3.0, -2.6], [1, 22, 1], crookMat),
      B([-6.8, 25.0, -6.6], [1, 1, 5], crookMat),
      B([-6.8, 22.0, -6.6], [1, 3, 1], crookMat),
      B([-6.8, 21.0, -5.6], [1, 1, 1], crookMat),
    ],
  },

  // Right arm (`arm_r`) holding the barbed iron harpoon spear angled cleanly forward & clear of ground!
  {
    name: 'arm_r',
    parent: 'body',
    pivot: [6.0, 18.5, 0],
    rot: [-28, 0, -10], // -rz splays right arm slightly OUTWARD from robe!
    cubes: [
      B([4.5, 14.0, -1.5], [3, 5, 3], sleeveMat),
      B([5.2, 10.0, -1.2], [2, 4, 2], fishSkin),
      B([4.5, 8.5, -1.7], [3, 2, 3], fishSkin),
      // Sturdy wooden harpoon shaft (y = 2.5..24.5, clear of ground!)
      B([5.8, 2.5, -2.6], [1, 22, 1], shaftMat),
      // Solid 3D barbed steel harpoon spearhead
      B([5.3, 23.8, -3.1], [2, 3, 2], steelMat),
      B([5.8, 26.8, -2.6], [1, 3, 1], steelMat),
      B([4.6, 23.2, -2.6], [1, 2, 1], steelMat), // left harpoon barb
      B([6.9, 23.2, -2.6], [1, 2, 1], steelMat), // right harpoon barb
    ],
  },

  // Webbed teal aquatic legs & broad webbed feet planted squarely on y = 0 (`leg_l`, `leg_r`)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 2.8, 6.0, 0],
    cubes: [
      B([s * 2.8 - 1.5, 1.0, -1.5], [3, 5, 3], fishSkin),
      // Broad webbed aquatic fish-foot flush on y = 0
      B([s * 2.8 - 2.0, 0.0, -3.5], [4, 1, 6], fishSkin, {
        detail: { north: x => (x === 1 || x === 2 ? '#3a7a72' : null) },
      }),
    ],
  })),
];

module.exports = { calcified_cultist: { render: 'cutout', bones } };
