// Damp Cultist — Act 2 Underdocks rework (Issue #64)
// STS2 art: upright waterlogged sibling of the Calcified Cultist — drenched slate-teal cultist robes draped in
// dripping dark-emerald seaweed fringes and mossy olive trim (no forward lean!), pale sea-green fish head with
// forward-tapering snout, longer drooping catfish barbels, bright round amber-gold side fish eyes, crowned with a
// thick wet hanging kelp-frond hood falling down the temples and nape; webbed teal feet grounded at y = 0,
// wielding a driftwood fisherman's gaff hook (`arm_l`) and a kelp-wrapped barbed iron spear (`arm_r`).
//
// Scripted animated bones (SpireMobModel.scripted): body, head, arm_l, arm_r, leg_l, leg_r.
// Render: cutout, glow=false.
// Size target: STS2 [329, 244] -> ~1.65 tall x 1.22 wide blocks (~28 px tall).
const { S, pat, all, folds, shine, spots, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Wet pale sea-green aquatic fish skin
const fishSkin = pat(
  S('#ccf0e2', '#9cd4c2', '#70b2a0', '#4e8e80', '#346c62'),
  all(shine(0.85, 0.3), spots('#3e786e', { cell: 5, r: 1.3, seed: 13, amount: 0.32 }))
);
const barbelMat = pat(S('#8ec4b4', '#669e8e', '#467a6e'), shine(0.55, 0.35));

// Waterlogged slate-teal cultist robe with wet sheen, dark cloth folds & mossy olive-kelp trim
const robeMat = pat(
  S('#7aa2b4', '#588298', '#3e647a', '#2b4b60', '#1d3648'),
  all(
    folds(4),
    shine(0.5, 0.32),
    (f, x, y, w, h) => {
      if (f === 'up' || f === 'down') return 0;
      if (y === h - 2) return { color: '#7ea25e', t: 0.85 };
      if (f === 'north' && Math.abs(x - (w - 1) / 2) <= 0.6) return { color: '#6c9252', t: 0.78 };
      return 0;
    },
    spots('#4a6e48', { cell: 5, r: 1.5, seed: 27, amount: 0.35 }) // damp algae blotches
  )
);

const sleeveMat = pat(S('#7aa2b4', '#588298', '#3e647a', '#2b4b60'), all(folds(3), shine(0.45, 0.3)));

// Dripping dark sea-kelp & wet moss drapes
const kelpMat = pat(
  S('#8ab462', '#648e44', '#466c30', '#2e4e20'),
  all((f, x) => (x % 2 === 0 ? -0.45 : 0.45), shine(0.75, 0.3))
);

// Weapon materials: soggy driftwood gaff & oxidized iron harpoon
const gaffMat = pat(S('#b8aa8a', '#96886a', '#74684e', '#564c38'), shine(0.45, 0.35));
const shaftMat = pat(S('#6c5840', '#50402e', '#3a2e20', '#261e14'), shine(0.4, 0.35));
const ironMat = pat(S('#c4d4d8', '#96aab0', '#6e828a', '#4a5c64'), shine(1.0, 0.3));
const eyeRim = pat(S('#ffe480', '#e4b842', '#b88a24'), shine(0.95, 0.3));

// Bright golden-amber side fish eye (MC UV: east = -X, west = +X)
const fishEye = frontIsLeft => (x, y) => {
  if (x === (frontIsLeft ? 0 : 1) && y === 0) return '#fffde8';
  if (x === (frontIsLeft ? 0 : 1) && y === 1) return '#101418';
  return '#f2c848';
};

const robeHem = (f, x, y, w, h) => f === 'up' || (f !== 'down' && ragged(2, 53)(f, x, y, w, h));

const bones = [
  // Upright waterlogged sea-teal cultist torso & soggy draped robe skirt
  {
    name: 'body',
    pivot: [0, 11, 0],
    cubes: [
      // Flared soggy lower robe skirt
      B([-5.5, 4.5, -4], [11, 7, 8], robeMat, { mask: robeHem }),
      // Waist & knotted damp seaweed belt
      B([-4.5, 11.5, -3.5], [9, 3, 7], robeMat),
      B([-4.7, 11.8, -3.7], [9, 1, 7], kelpMat, { inflate: 0.12 }),
      // Draped chest & wet mossy kelp shoulder shawl
      B([-5, 14.5, -3.8], [10, 6, 7], robeMat),
      B([-5.6, 19.0, -4.2], [11, 2, 8], kelpMat, { mask: (f, x, y, w, h) => f === 'up' || (f !== 'down' && ragged(1, 17)(f, x, y, w, h)) }),
      // Aquatic neck
      B([-2, 20.8, -2], [4, 1, 4], fishSkin),
    ],
  },
  // Wet trailing seaweed fronds hanging off the back & shoulders of the robe
  rotBox('kelp_back', 'body', [0, 15.2, 4.3], [7, 8, 0], [10, 0, 0], kelpMat, { mask: ragged(3, 61) }),

  // Pale sea-green fish head with drooping catfish barbels, golden side eyes & drenched kelp-frond hood
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 21.5, 0],
    cubes: [
      // Fish skull
      B([-3, 21.5, -3.5], [6, 5, 7], fishSkin),
      // Forward-tapering fish snout
      B([-2, 21.8, -7.5], [4, 3, 4], fishSkin, {
        detail: {
          north: (x, y) => (y === 2 ? '#1a3c38' : null),
        },
      }),
      // Big golden-amber side fish eyes (MC UV: -X = east, +X = west)
      B([-3.6, 23.5, -2.5], [1, 2, 2], eyeRim, { detail: { east: fishEye(true), west: fishEye(false) } }),
      B([2.6, 23.5, -2.5], [1, 2, 2], eyeRim, { detail: { east: fishEye(true), west: fishEye(false) } }),
      // Longer dripping catfish barbels beneath the snout
      B([-2.2, 17.5, -6.8], [1, 5, 1], barbelMat),
      B([-0.8, 16.5, -7.3], [1, 6, 1], barbelMat),
      B([0.2, 16.8, -7.3], [1, 6, 1], barbelMat),
      B([1.4, 17.8, -6.8], [1, 5, 1], barbelMat),
      // Thick drenched kelp-cap draped over the crown of the head
      B([-3.5, 26.5, -3.8], [7, 2, 8], kelpMat),
      B([-2.5, 28.5, -2.5], [5, 1, 5], kelpMat),
      // Hanging wet kelp locks trailing down the rear and sides of the head (z=4.0 clear of shoulder shawl!)
      B([-3.5, 19.5, 4.0], [7, 8, 0], kelpMat, { mask: ragged(3, 71) }),
      B([-3.8, 21.0, -1.5], [0, 6, 5], kelpMat, { mask: ragged(2, 72) }),
      B([3.8, 21.0, -1.5], [0, 6, 5], kelpMat, { mask: ragged(2, 73) }),
    ],
  },

  // Left arm (`arm_l`) carrying a driftwood fisherman's gaff hook clear of body & ground
  {
    name: 'arm_l',
    parent: 'body',
    pivot: [-6.0, 18.8, 0],
    rot: [-22, 0, 10],
    cubes: [
      B([-7.5, 14.2, -1.5], [3, 5, 3], sleeveMat),
      B([-7.2, 10.2, -1.2], [2, 4, 2], fishSkin),
      B([-7.5, 8.8, -1.7], [3, 2, 3], fishSkin),
      // Soggy driftwood gaff staff & butt-jointed curved iron hook (0 coplanar overlaps!)
      B([-6.8, 3.0, -2.6], [1, 22, 1], gaffMat),
      B([-7.3, 22.5, -3.1], [2, 2, 2], kelpMat),
      B([-6.8, 25.0, -6.6], [1, 1, 5], ironMat),
      B([-6.8, 22.0, -6.6], [1, 3, 1], ironMat),
    ],
  },

  // Right arm (`arm_r`) carrying a kelp-wrapped barbed harpoon spear clear of body & ground
  {
    name: 'arm_r',
    parent: 'body',
    pivot: [6.0, 18.8, 0],
    rot: [-28, 0, -10],
    cubes: [
      B([4.5, 14.2, -1.5], [3, 5, 3], sleeveMat),
      B([5.2, 10.2, -1.2], [2, 4, 2], fishSkin),
      B([4.5, 8.8, -1.7], [3, 2, 3], fishSkin),
      // Kelp-wrapped spear shaft (y = 2.5..24.5)
      B([5.8, 2.5, -2.6], [1, 22, 1], shaftMat),
      B([5.3, 21.8, -3.1], [2, 2, 2], kelpMat),
      // Barbed oxidized-iron harpoon head
      B([5.3, 23.8, -3.1], [2, 3, 2], ironMat),
      B([5.8, 26.8, -2.6], [1, 3, 1], ironMat),
      B([4.6, 23.2, -2.6], [1, 2, 1], ironMat),
      B([6.9, 23.2, -2.6], [1, 2, 1], ironMat),
    ],
  },

  // Webbed sea-green aquatic legs & broad webbed feet planted flush on y = 0 (`leg_l`, `leg_r`)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 2.8, 6.0, 0],
    cubes: [
      B([s * 2.8 - 1.5, 1.0, -1.5], [3, 5, 3], fishSkin),
      B([s * 2.8 - 2.0, 0.0, -3.5], [4, 1, 6], fishSkin, {
        detail: { north: x => (x === 1 || x === 2 ? '#2e685e' : null) },
      }),
    ],
  })),
];

module.exports = { damp_cultist: { render: 'cutout', bones } };
