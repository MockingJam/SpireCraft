// Frog Knight — Glory Normal rework (issue #64 / #63).
// STS2 design: a stout mottled blue-grey warty toad knight wearing a riveted steel breastplate, armored
// pauldron & steel half-helm, with HUGE bulging golden-amber frog eyes and a broad smug mouth, wielding a
// forged steel-and-brass Royal Trident while riding astride a royal-purple armored Rhino Beetle fitted with
// a stitched leather war-saddle blanket and reins.
//
// Bone tree (SpireMobModel.scripted uses body, head, leg_l0..2, leg_r0..2, arm_r, arm_l):
//   body (0, 7, 0)         — reworked Rhino Beetle mount + stitched leather & brass war-saddle blanket
//   ├─ head (0, 7.5, -8)   — beetle head, lilac eyes, mandibles, curved great rhino horn
//   ├─ leg_l0..2 / leg_r0..2 — six articulated armored insect legs grounded cleanly at y = 0
//   └─ rider (0, 14, 1)    — mounted Frog Knight torso in riveted steel cuirass, belt, seated toad legs
//       ├─ rider_head (0, 21.5, 0.5) — wide flat mottled toad head, huge bulging golden frog eyes, steel half-helm
//       ├─ arm_r (5.5, 20.5, 0.5)    — toad sword-arm + forged steel-and-brass Royal Trident (swings on STRIKE/SLAM!)
//       └─ arm_l (-5.5, 20.5, 0.5)   — toad shield-arm + riveted steel pauldron + leather beetle reins
const { S, pat, all, spots, shine, plate, stitched, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// --- Rhino Beetle mount materials (cohesive with rhino_beetle.js)
const shellM = pat(
  S('#d4b2f6', '#a880d4', '#805aa8', '#5e3d84', '#3f265e'),
  all(
    shine(1.25, 0.32),
    (f, x, y, w) => (f === 'up' && Math.abs(x - (w - 1) / 2) < 0.7 ? -1.1 : f !== 'down' && (x === 0 || x === w - 1) ? 0.55 : 0),
  ),
);
const pronotumM = pat(S('#bd98e6', '#926cbe', '#6d4a96', '#4c306e', '#321e4a'), plate({ rows: 0, rivet: false, rim: true }));
const hornM = pat(S('#9e7cc4', '#76569c', '#543a76', '#382552', '#231636'), shine(1.0, 0.3));
const chitin = pat(S('#6b5a7c', '#4e405e', '#362b44', '#231b2e', '#16101e'), shine(0.6, 0.3));
const lilacEye = pat(S('#ffffff', '#e6d6ff', '#ba9ce8', '#8a68bd'), shine(1.0, 0.25));

// --- Frog Knight rider materials (cohesive with frog_trainer.js)
const toadSkin = pat(
  S('#c6dfe8', '#a0bcc8', '#809eae', '#648292', '#4a6676'),
  all(spots('#46626e', { cell: 5, r: 1.8, seed: 7, amount: 0.6 }), shine(0.45, 0.3)),
);
const toadBelly = S('#f2f6e6', '#dbe6ce', '#becda8', '#9eb08c');
const steelPlate = pat(
  S('#f6f8fc', '#d4dce6', '#aab4c2', '#7e8898', '#566070'),
  plate({ rows: 3, rivet: true, rim: true, shineAt: 0.28 }),
);
const steelSmooth = pat(S('#f4f7fc', '#cfd7e2', '#a4aebc', '#788292'), plate({ rows: 0, rivet: true, rim: true }));
const brass = pat(S('#fff2b0', '#ecc85e', '#c69a34', '#946c1e'), shine(1.15, 0.3));
const leather = pat(S('#9c6a42', '#7c5030', '#5e3a22', '#422816'), stitched);
const saddleCloth = pat(S('#b8443c', '#94302c', '#722220', '#501616'), (f, x, y, w, h) => (y >= h - 1 ? { color: '#ecc85e', t: 0.9 } : 0));
const goldEye = S('#fff8c0', '#ffda48', '#e6a818', '#b87a08');

const beetleEyeDetail = (x, y) => (x === 0 && y === 0 ? '#ffffff' : x === 1 && y === 1 ? '#3a2458' : null);

// Huge bulging golden frog eye (3x3 front face): horizontal dark amphibian pupil slit + bright white catchlight!
const frogEyeFace = (x, y) => {
  if (x === 0 && y === 0) return '#ffffff';
  if (y === 1 && (x === 1 || x === 2)) return '#181006';
  if (y === 0) return '#fff29c';
  return null;
};

// Wide smug toad mouth line on 10x5 head north face
const toadMouth = (x, y, w) => {
  if (y === 3 && x >= 1 && x <= w - 2) return '#2a3c44';
  if (y === 2 && (x === 0 || x === w - 1)) return '#364c56';
  if (y === 1 && (x === 3 || x === w - 4)) return '#445c68'; // nostrils
  return null;
};

function beetleLeg(side, idx, z) {
  const s = side === 'l' ? -1 : 1;
  const n = `leg_${side}${idx}`;
  const yaw = s * (1 - idx) * 24;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [s * 6, 6, z],
      rot: [0, yaw, s * -16],
      cubes: [
        B([s < 0 ? -7.5 : 5.5, 4.5, z - 1.5], [2, 3, 3], chitin),
        B([s < 0 ? -12.5 : 7.5, 5, z - 1], [5, 2, 2], pronotumM),
      ],
    },
    {
      name: n + '_shin',
      parent: n,
      pivot: [s * 12, 6, z],
      rot: [0, 0, s * 22],
      cubes: [
        B([s * 12 - 1, 5, z - 1], [2, 2, 2], chitin, { inflate: 0.08 }),
        B([s * 12 - 1, -0.2, z - 1], [2, 6, 2], chitin, { inflate: -0.06 }),
        B([s * 12 + (s < 0 ? -2 : 1), 2, z - 0.5], [1, 2, 1], hornM),
        B([s * 12 - (s < 0 ? 2 : 1), -1.2, z - 1.5], [3, 1, 3], chitin),
      ],
    },
  ];
}

const bones = [
  {
    name: 'body',
    pivot: [0, 7, 0],
    cubes: [
      B([-5.5, 3, -6.5], [11, 3, 16], chitin),
      B([-7, 5.5, -4], [14, 6, 15], shellM),
      B([-5.5, 11.5, -3], [11, 2, 12], shellM),
      B([-6, 6, -8], [12, 6, 4], pronotumM),
      B([-4.5, 12, -7.5], [9, 1, 3], pronotumM),
      B([-5.5, 5, 11], [11, 5, 2], shellM),
      B([-4, 5.5, 13], [8, 3, 1], chitin),
      // Crimson-and-gold royal saddle blanket & leather cinch strap draped over beetle back
      B([-6, 11.8, -2], [12, 2, 8], saddleCloth, { inflate: 0.08 }),
      B([-7.3, 8, 0], [1, 4, 4], saddleCloth),
      B([6.3, 8, 0], [1, 4, 4], saddleCloth),
      B([-4.5, 13.8, 3.5], [9, 2, 2], leather),           // raised saddle cantle behind rider
    ],
  },
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 7.5, -8],
    cubes: [
      B([-4.5, 4.5, -13], [9, 6, 5], chitin),
      B([-4, 10.5, -12.5], [8, 1, 4], pronotumM),
      B([-5.5, 6.5, -12.5], [1, 3, 3], lilacEye, { detail: { north: beetleEyeDetail, east: beetleEyeDetail } }),
      B([4.5, 6.5, -12.5], [1, 3, 3], lilacEye, { detail: { north: beetleEyeDetail, west: beetleEyeDetail } }),
      B([-3.5, 4, -15.5], [2, 2, 3], hornM),
      B([1.5, 4, -15.5], [2, 2, 3], hornM),
      B([-2.5, 4, -16.5], [1, 1, 1], hornM),
      B([1.5, 4, -16.5], [1, 1, 1], hornM),
    ],
  },
  ...horn('rhino_horn', 'head', [0, 8, -13], [[5, 3, 62, 0], [5, 2, -28, 0], [5, 1, -28, 0]], hornM),
  rotBox('horn_fork_l', 'rhino_horn_2', [-0.9, 22.8, -13], [1, 2, 1], [0, 0, -30], hornM, { inflate: -0.05 }),
  rotBox('horn_fork_r', 'rhino_horn_2', [0.9, 22.8, -13], [1, 2, 1], [0, 0, 30], hornM, { inflate: -0.05 }),
  rotBox('brow_horn', 'body', [0, 13.8, -6.5], [2, 3, 2], [24, 0, 0], hornM),
  ...[-4.5, 1, 6.5].flatMap((z, i) => [...beetleLeg('l', i, z), ...beetleLeg('r', i, z)]),

  // Mounted Frog Knight rider sitting astride the saddle!
  {
    name: 'rider',
    parent: 'body',
    pivot: [0, 14, 1],
    cubes: [
      // Round toad lower belly / waist seated firmly in saddle
      B([-4.5, 13.8, -2.5], [9, 3, 6], toadBelly),
      // Riveted steel cuirass breastplate with brass belt & buckle
      B([-5, 16.5, -3], [10, 6, 7], steelPlate),
      B([-5, 15.8, -3], [10, 1, 7], leather, { inflate: 0.1 }),
      B([-1.5, 15.5, -3.5], [3, 2, 1], brass),
      // Bent amphibian rider legs gripping beetle flanks (feet offset clear of elytra z=-4)
      B([-6.8, 12, -2.5], [2, 4, 4], toadSkin),
      B([4.8, 12, -2.5], [2, 4, 4], toadSkin),
      B([-7.5, 10.5, -4.5], [3, 2, 4], toadSkin),
      B([4.5, 10.5, -4.5], [3, 2, 4], toadSkin),
    ],
  },
  // Wide flat mottled toad head with HUGE bulging golden frog eyes & steel knight's half-helm!
  {
    name: 'rider_head',
    parent: 'rider',
    pivot: [0, 22.5, 0],
    cubes: [
      // Wide flat warty toad head + puffing pale throat (clear of cuirass top y=22.5)
      B([-5, 22.5, -4.5], [10, 5, 8], toadSkin, { detail: { north: toadMouth } }),
      B([-4, 21.8, -4], [8, 1, 5], toadBelly),
      // HUGE bulging golden frog eyes perched proudly on top-front of head!
      B([-4.8, 25.5, -5.2], [3, 3, 3], goldEye, { detail: { north: frogEyeFace } }),
      B([1.8, 25.5, -5.2], [3, 3, 3], goldEye, { detail: { north: frogEyeFace } }),
      // Mottled toad eyelid hoods over eyes
      B([-5, 28.5, -5], [4, 1, 3], toadSkin),
      B([1, 28.5, -5], [4, 1, 3], toadSkin),
      // Riveted steel knight's half-helm / sallet crowning rear head with brass ridge crest
      B([-5.5, 27.5, -1.5], [11, 2, 6], steelSmooth),
      B([-4.5, 29.5, -1], [9, 1, 5], steelSmooth),
      B([-1, 30.5, -1.5], [2, 1, 6], brass),
    ],
  },
  // Right arm wielding the forged steel-and-brass Royal War-Trident (swings on attack!)
  {
    name: 'arm_r',
    parent: 'rider',
    pivot: [6, 21.5, 0.5],
    rot: [-14, 0, -4],
    cubes: [
      B([5, 19.5, -1.5], [3, 3, 4], steelSmooth),        // right shoulder guard
      B([5.5, 14, -1], [2, 6, 3], toadSkin),
      B([5, 12.5, -1.5], [3, 2, 3], steelSmooth),        // armored gauntlet hand
      // Forged Royal War-Trident: dark iron-wood shaft (ends flush under brass collar at y=31), pommel & crossguard!
      B([6, 4, -0.5], [1, 27, 1], leather),
      B([5.5, 3, -1], [2, 1, 2], brass),                 // brass pommel
      B([5.5, 31, -1], [2, 2, 2], brass),                // ornate brass trident head collar
      B([3.5, 33, -0.5], [6, 1, 1], steelSmooth),        // cross-bar
      B([3.5, 34, -0.5], [1, 5, 1], steelSmooth),        // left prong
      B([6, 34, -0.5], [1, 7, 1], steelSmooth),          // tall center lance prong
      B([8.5, 34, -0.5], [1, 5, 1], steelSmooth),        // right prong
    ],
  },
  // Left arm with heavy riveted steel pauldron gripping the beetle's leather reins!
  {
    name: 'arm_l',
    parent: 'rider',
    pivot: [-6, 21.5, 0.5],
    rot: [-22, 0, 6],
    cubes: [
      B([-8.5, 19, -2], [4, 4, 5], steelPlate),          // prominent left jousting pauldron!
      B([-7.5, 14, -1], [2, 5, 3], toadSkin),
      B([-8, 12.5, -1.5], [3, 2, 3], steelSmooth),
      // Taut leather rein strap running down toward beetle pronotum
      B([-6.5, 11.5, -5.5], [1, 2, 4], leather),
    ],
  },
];

module.exports = { frog_knight: { render: 'cutout', bones } };
