// Fossil Stalker — Act 2 Underdocks rework (Issue #64)
// STS2 art: organic crusty golden honeycomb-coral dome shell (soft recessed dark coral pores and warm raised rims —
// NOT a rigid checkerboard waffle-brick!), fleshy coral-red underbody, six articulated curling red-pink tentacle
// legs (`leg_l0..2`, `leg_r0..2`) firmly planted on y = 0 with pale sucker-tips, and a pair of expressive curved
// fleshy eyestalks (`head`) crowned with glossy black eyes & crisp white catchlights.
//
// Scripted animated bones (SpireMobModel.scripted): body, head, leg_l0..2, leg_r0..2.
// Render: cutout, glow=false.
// Size target: STS2 [199, 272] -> ~1.00 tall x 1.36 long blocks (~18 px tall x 20 px wide).
const { S, pat, all, shine, spots, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// Organic porous honeycomb coral texture: warm ochre-gold skeleton studded with soft dark recessed coral calices
const coralShell = pat(
  S('#fff2ba', '#f2d688', '#dcb862', '#bc9444', '#98722e'),
  all(
    shine(0.55, 0.32),
    spots('#5a3a14', { cell: 3, r: 1.05, seed: 29, amount: 0.94 }),
    spots('#fff6cc', { cell: 5, r: 1.4, seed: 11, amount: 0.32 })
  )
);

// Fleshy coral-salmon body & articulated curling tentacle legs
const fleshMat = pat(
  S('#ffb29e', '#f28272', '#d65c52', '#b0423e', '#862e2e'),
  all(shine(0.65, 0.34), spots('#ffd2c4', { cell: 4, r: 1.1, seed: 41, amount: 0.32 }))
);
const tipMat = pat(S('#ffded4', '#f6b4a6', '#de887c'), shine(0.6, 0.35));

// Glossy dark eyestalk orb with crisp white specular highlight
const eyeOrb = pat(S('#3a3642', '#221e28', '#121016'), shine(1.2, 0.25));
const eyeDetail = (x, y) => (x === 0 && y === 0 ? '#ffffff' : null);

// 6 sturdy articulated curling coral tentacle legs reaching cleanly down to y = 0 (`leg_l0..2`, `leg_r0..2`)
// Notice: downward-hanging legs splay OUTWARD with rz = -s * angle (positive on left s=-1, negative on right s=+1!)
const legs = [-1, 1].flatMap(s =>
  [
    // [k, z, yawSpread]
    [0, -3.5, 24],
    [1, 0.0, 0],
    [2, 3.5, -24],
  ].flatMap(([k, z, spread]) => {
    const name = 'leg_' + (s < 0 ? 'l' : 'r') + k;
    const hx = s * 5.2;
    const kneeX = s * 8.2;
    const footX = s * 9.0;
    return [
      {
        name,
        parent: 'body',
        pivot: [hx, 5.5, z],
        rot: [0, s * spread, 0],
        cubes: [
          // Fleshy hip socket (strictly below body[0] yMax=6.5 -> zero coplanar face!)
          B([hx - 1, 4.3, z - 1], [2, 2, 2], fleshMat),
        ],
      },
      // Thick muscular upper tentacle arching outward & down (depth 3 so zero coplanar faces with depth-2 calf!)
      rotBox(name + '_up', name, [s * 6.8, 4.3, z], [3, 4, 3], [0, 0, -s * 42], fleshMat),
      // Tapering lower curling tentacle descending cleanly into the ground foot (depth 2, strictly inside depth-3 thigh & foot!)
      rotBox(name + '_low', name, [kneeX + s * 0.3, 2.3, z], [2, 3, 2], [0, 0, -s * 14], fleshMat),
      {
        name: name + '_foot',
        parent: name,
        pivot: [footX, 0.5, z],
        cubes: [
          // Broad pale curled sucker-tip foot planted squarely on y = 0 (depth 3 -> zero coplanar face with depth-2 calf!)
          B([footX - 1.5, 0, z - 1.5], [3, 1, 3], tipMat),
        ],
      },
    ];
  })
);

const bones = [
  // Organic rounded golden honeycomb-coral dome shell & fleshy red underbody
  {
    name: 'body',
    pivot: [0, 7.5, 0],
    cubes: [
      // Fleshy coral-salmon underbody tucked cleanly beneath the dome shell
      B([-5, 3.5, -4.5], [10, 3, 9], fleshMat),
      // Main rounded honeycomb coral dome
      B([-6.5, 5.5, -6], [13, 6, 12], coralShell),
      // Stepped organic upper coral mound (strictly inset for zero Z-fighting!)
      B([-5, 11.5, -4.5], [10, 3, 9], coralShell),
      // Asymmetric crusty coral crest peak
      B([-2.5, 14.5, -2.5], [6, 2, 5], coralShell),
    ],
  },
  // Organic tilted coral side outcrops breaking up the silhouette naturally
  rotBox('coral_lobe_l', 'body', [-6.4, 9.0, 1.2], [3, 4, 6], [8, 0, -14], coralShell),
  rotBox('coral_lobe_r', 'body', [6.2, 8.6, -1.6], [3, 4, 5], [-10, 0, 16], coralShell),
  rotBox('coral_lobe_b', 'body', [0.5, 9.2, 5.8], [6, 4, 3], [16, 0, 0], coralShell),

  // Expressive curved fleshy eyestalks fanning OUTWARD from the front coral brow (+rz tips +Y toward +X!)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 13.5, -4.2],
    cubes: [],
  },
  ...horn('stalk_l', 'head', [-2.6, 13.5, -4.2], [
    [3, 1, -18, -18],
    [3, 1, -14, -14],
  ], fleshMat),
  {
    name: 'eye_l',
    parent: 'stalk_l_1',
    pivot: [-2.6, 19.5, -4.2],
    cubes: [
      B([-3.6, 19.0, -5.2], [2, 2, 2], eyeOrb, { detail: { north: eyeDetail, east: eyeDetail, west: eyeDetail } }),
    ],
  },
  ...horn('stalk_r', 'head', [2.6, 13.5, -4.2], [
    [3, 1, -18, 18],
    [3, 1, -14, 14],
  ], fleshMat),
  {
    name: 'eye_r',
    parent: 'stalk_r_1',
    pivot: [2.6, 19.5, -4.2],
    cubes: [
      B([1.6, 19.0, -5.2], [2, 2, 2], eyeOrb, { detail: { north: eyeDetail, east: eyeDetail, west: eyeDetail } }),
    ],
  },

  // 6 articulated scuttling coral tentacle legs
  ...legs,
];

module.exports = { fossil_stalker: { render: 'cutout', bones } };
