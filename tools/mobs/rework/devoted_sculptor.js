// Devoted Sculptor — Glory Normal rework (issue #64 / #63).
// STS2 design: an upright round-shouldered crow-masked cultist dressed in a layered cobalt-blue ceremonial
// robe with ragged torn hem & dark indigo lower band, a shaggy pale-blue fur/feather mantle across his
// broad shoulders, a pale bone avian-skull mask with huge dark hollow eye-sockets & gracefully hooked crow
// beak inside a deep cobalt hood, pale grey bird-clawed hands & feet grounded at y = 0, a sculptor's stone
// mallet/chisel in his right hand, and a HUGE unfinished pale-cedar carved wooden bird-idol strapped across
// his back with stitched leather ropes rising proudly above his hood.
//
// Bone tree (SpireMobModel.scripted uses body, head, arm_l/r, leg_l/r; weapon rides arm_r_low):
//   body (0, 14, 0)         — ragged cobalt robe skirt, waist sash, broad round-shouldered torso, shaggy fur mantle
//   ├─ head (0, 30, -0.5)   — deep cobalt hood, pale avian-skull mask, huge dark eye-sockets, curved hooked crow beak
//   ├─ idol (0, 21, 6.5)    — giant rough-hewn pale cedar wooden crow-idol strapped across back with leather ropes
//   ├─ arm_l / arm_r (±7.5, 28, 0) — wide cobalt robe sleeves -> pale clawed avian hands (+ stone chisel-mallet)
//   └─ leg_l / leg_r (±3.5, 13, 0) — pale avian ankles & three-toed bird feet grounded cleanly at y = 0
const { S, pat, all, spots, shine, folds, stitched, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Layered cobalt-blue cultist robe with soft folds & dark indigo lower border trim
const robeM = pat(
  S('#7faee6', '#5e8cc8', '#466eaa', '#34568a', '#243e68'),
  all(
    folds(4),
    (f, x, y, w, h) => (f !== 'up' && f !== 'down' && h >= 10 && y >= h - 4 && y < h - 2 ? { color: '#1f3358', t: 0.78 } : 0),
  ),
);
const robeDeep = pat(S('#5884be', '#426aa2', '#305082', '#20385e'), folds(3));
// Shaggy pale-blue fur/feather shoulder mantle
const mantleFur = pat(
  S('#c2dcfa', '#98bce8', '#749cd0', '#547cb2', '#3c5e90'),
  all(
    (f, x, y) => (f !== 'up' && f !== 'down' ? (x % 2 === 0 ? 0.55 : -0.4) : 0),
    shine(0.45, 0.35),
  ),
);
// Pale avian-skull mask bone & bird-grey skin
const skullBone = pat(S('#ffffff', '#eaf0f8', '#ccd8e6', '#a8b8ca', '#8496ac'), shine(0.85, 0.3));
const birdSkin = pat(S('#e2e8f0', '#c2cad6', '#9ea8b6', '#7b8494'), shine(0.45, 0.35));
// Warm rough-hewn pale cedar wood for the giant unfinished back idol (with chisel facet marks!)
const idolWood = pat(
  S('#fff4d4', '#f0d8a8', '#d6b680', '#b4905a', '#8c6c3e'),
  all(
    (f, x, y) => {
      if (f === 'up' || f === 'down') return 0;
      return (x % 3 === 0 ? 0.55 : 0) + ((x + y * 2) % 7 === 0 ? -0.45 : 0);
    },
    shine(0.55, 0.3),
  ),
);
const ropeLeather = pat(S('#986840', '#7a5030', '#5c3a20', '#402614'), stitched);
const stoneChisel = pat(S('#bcc2cc', '#969ca6', '#727882', '#525660'), shine(0.8, 0.3));

// Huge haunting hollow avian skull eye sockets on 7x6 skull mask north face
const crowSkullFace = (x, y, w) => {
  const inL = x >= 1 && x <= 2 && y >= 1 && y <= 3;
  const inR = x >= w - 3 && x <= w - 2 && y >= 1 && y <= 3;
  if (inL || inR) {
    if ((x === 1 || x === w - 3) && y === 2) return '#8eb8ec'; // eerie pale-blue cult glint deep in socket
    return '#101622';
  }
  if (y === 0 && (x === 0 || x === w - 1)) return '#a8b8ca';
  return null;
};

// Ragged hem mask for robe skirt sides & front/back
const robeHem = (depth, seed) => (f, x, y, w, h) =>
  f === 'up' || f === 'down' || ragged(depth, seed)(f, x, y, w, h);

// Slender pale avian legs & three-toed clawed bird-feet planted cleanly at y = 0
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 3.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 13, 0],
      cubes: [
        B([lx - 1.5, 7, -1.5], [3, 6, 3], birdSkin),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 7, 0],
      cubes: [
        B([lx - 1.5, 2, -1.5], [3, 5, 3], birdSkin, { inflate: -0.05 }),
        // Three-toed clawed avian foot grounded flat at y = 0
        B([lx - 2, 0, -2.5], [4, 2, 5], birdSkin),
        B([lx - 2, 0, -4.5], [1, 1, 2], stoneChisel),
        B([lx - 0.5, 0, -5], [1, 1, 3], stoneChisel),
        B([lx + 1, 0, -4.5], [1, 1, 2], stoneChisel),
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 14, 0],
    cubes: [
      // Ragged lower cobalt ceremonial robe skirt draping down over ankles (y = 2..15)
      B([-6, 2, -4.5], [12, 13, 9], robeM, { mask: robeHem(3, 7) }),
      // Fitted waist & knotted leather rope sash
      B([-5.5, 15, -4], [11, 5, 8], robeDeep),
      B([-5.5, 15.5, -4], [11, 2, 8], ropeLeather, { inflate: 0.25 }),
      // Broad upright chest & round-shouldered cultist upper back (hump built in silhouette, NOT a whole-body lean!)
      B([-6.5, 20, -4.5], [13, 8, 9], robeM),
      B([-6, 22, 4.5], [12, 6, 2], robeDeep),            // rounded upper-back shoulder hump
      // Layered shaggy pale-blue fur/feather mantle draping proudly over shoulders & chest (y = 26..29.5)
      B([-7.5, 26, -5], [15, 3, 10], mantleFur, { inflate: 0.15, mask: robeHem(1, 19) }),
      B([-6.5, 29, -4.5], [13, 1, 9], mantleFur),
      // Crisscrossed leather harness straps securing the giant back idol (clear of chest edges)
      B([-4.5, 20.4, -5], [1, 7, 1], ropeLeather),
      B([3.5, 20.4, -5], [1, 7, 1], ropeLeather),
    ],
  },
  // Deep cobalt hood framing the pale bone crow-skull mask with curved hooked beak!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 30, -0.5],
    cubes: [
      // Sculpted pale bone crow-skull mask recessed cleanly inside hood
      B([-3.5, 30, -4.5], [7, 6, 7], skullBone, { detail: { north: crowSkullFace } }),
      // Layered cobalt cowl hood wrapping crown, cheeks & trailing point behind (flush walls, ZERO Z-fighting!)
      B([-4.5, 36, -5], [9, 2, 10], robeM),              // hood crown
      B([-3, 38, -3], [6, 1, 8], robeDeep),              // peaked hood crest
      B([-4.5, 30, -5], [1, 6, 10], robeM),              // left cowl cheek wall
      B([3.5, 30, -5], [1, 6, 10], robeM),               // right cowl cheek wall
      B([-3.5, 30, 2.5], [7, 6, 3], robeDeep),           // rear hood drape
    ],
  },
  // Gracefully curved hooked bone crow beak (angled rotated boxes — NOT a straight white plank!)
  rotBox('beak_base', 'head', [0, 32.5, -6.5], [3, 3, 5], [10, 0, 0], skullBone),
  rotBox('beak_mid', 'beak_base', [0, 31.8, -10], [2, 2, 4], [18, 0, 0], skullBone),
  rotBox('beak_tip', 'beak_mid', [0, 30.2, -12.2], [1, 2, 2], [28, 0, 0], skullBone),

  // THE ANCHOR 2: Giant unfinished carved pale-cedar wooden crow-idol strapped across his back!
  {
    name: 'idol',
    parent: 'body',
    pivot: [0, 22, 6.5],
    rot: [-6, 0, 0],
    cubes: [
      // Rough-hewn faceted cedar pedestal lower block
      B([-4.5, 11, 6.5], [9, 9, 7], idolWood),
      // Carved waist notch & broad unfinished idol torso
      B([-4, 20, 7], [8, 9, 6], idolWood),
      B([-5, 24.6, 7.5], [10, 4, 5], idolWood),          // unfinished idol wing-shoulders (clear of y=29)
      // Towering rough-hewn avian idol head rising proudly above the cultist's hood!
      B([-3.5, 29, 7], [7, 7, 6], idolWood, {
        detail: {
          south: (x, y) => ((y === 2 && (x === 1 || x === 5)) ? '#6a4c28' : null),
          north: (x, y) => ((y === 2 && (x === 1 || x === 5)) ? '#6a4c28' : null),
        },
      }),
      B([-2.5, 36, 7.5], [5, 2, 5], idolWood),           // rough crown block
      // Carved blocky cedar beak protruding from the idol's head
      B([-1.5, 31, 13], [3, 3, 4], idolWood),
      // Stitched leather binding ropes wrapping tightly around the idol waist
      B([-4.5, 16.5, 6.5], [9, 2, 7], ropeLeather, { inflate: 0.25 }),
      B([-4, 23, 7], [8, 2, 6], ropeLeather, { inflate: 0.25 }),
    ],
  },

  // RIGHT ARM: billowing cobalt robe sleeve + pale bird-clawed hand gripping a stone sculptor's chisel-mallet!
  {
    name: 'arm_r',
    parent: 'body',
    pivot: [7.5, 27.5, 0],
    rot: [-22, 0, -8],
    cubes: [
      B([6.5, 21, -2.5], [4, 7, 5], robeM),
    ],
  },
  {
    name: 'arm_r_low',
    parent: 'arm_r',
    pivot: [8.5, 21, 0],
    rot: [-24, 0, 0],
    cubes: [
      B([6.5, 15, -2.5], [4, 6, 5], robeDeep, { inflate: -0.05 }),
      B([7, 11.5, -2], [3, 4, 4], birdSkin),             // pale bird-clawed hand
      // Sculptor's wooden-hafted heavy stone mallet & chisel stone!
      B([8, 9, -4], [1, 3, 7], ropeLeather),
      B([6.5, 8.5, -7], [4, 4, 4], stoneChisel),
    ],
  },
  // LEFT ARM: billowing cobalt sleeve + clawed hand holding a small wooden carving wedge
  {
    name: 'arm_l',
    parent: 'body',
    pivot: [-7.5, 27.5, 0],
    rot: [-18, 0, 8],
    cubes: [
      B([-10.5, 21, -2.5], [4, 7, 5], robeM),
    ],
  },
  {
    name: 'arm_l_low',
    parent: 'arm_l',
    pivot: [-8.5, 21, 0],
    rot: [-22, 0, 0],
    cubes: [
      B([-10.5, 15, -2.5], [4, 6, 5], robeDeep, { inflate: -0.05 }),
      B([-10, 11.5, -2], [3, 4, 4], birdSkin),
      B([-9.5, 10, -4.5], [2, 2, 3], stoneChisel),       // sharp stone chisel blade
    ],
  },
  ...legs,
];

module.exports = { devoted_sculptor: { render: 'cutout', bones } };
