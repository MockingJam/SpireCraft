// Two-Tailed Rat — Act 2 Underdocks rework (Issue #64)
// STS2 art + standing rat: hunched bipedal sewer rat draped in shaggy mauve-grey fur, layered fur shoulder mantle
// (strictly offset to eliminate the old Z-fighting moire!), low-carried head with a long tapering snout, rosy wet
// nose, white whisker sprays, round pink-lined ears, bright beady eyes, sturdy bare pink paws & articulated hind
// legs (`leg_l/r` -> `leg_*_shin`) grounded cleanly at y = 0, and one long scaly pink tail splitting into a lively
// twin-pronged V-fork at the tip.
//
// Hard-required animated bones (SpireMobModel.rat): body, head, tail, leg_l, leg_r, leg_l_shin, leg_r_shin, arm_l, arm_r.
// Render: cutout, glow=false (hardcoded in SpireMobRenderer).
// Size target (sizes.js, re-measured 2026-12-23): 193 x 230 px -> 1.0 tall x 1.19 long blocks: the tail curls up behind the rat.
const { S, pat, all, shine, spots, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Shaggy mauve-grey rodent fur: soft vertical lock shading & gentle highlights (no random pixel noise!)
const furLocks = (f, x, y) => {
  if (f === 'up' || f === 'down') return Math.sin((x * 1.4 + y * 0.9)) * 0.35;
  const lock = Math.sin(x * 1.85) * 0.55;
  const tuft = ((x + Math.floor(y / 3)) % 4 === 0 ? -0.35 : 0.15);
  return lock + tuft;
};

const ratFur = pat(
  S('#cfc2ce', '#b0a2b2', '#908296', '#72647a', '#584c62', '#40364a'),
  all(furLocks, shine(0.45, 0.35), spots('#5a4e64', { cell: 5, r: 1.5, seed: 17, amount: 0.3 }))
);

const ratBelly = pat(
  S('#ddd0d8', '#c2b4be', '#a496a4', '#867888'),
  all(furLocks, shine(0.4, 0.4))
);

// Bare rosy-pink rat skin (snout tip, ears, paws, ankles, scaly tail)
const ratPink = pat(S('#ffdad2', '#f2b6ac', '#dc9288', '#bc7068'), shine(0.6, 0.32));
const tailScale = pat(
  S('#ffdad2', '#f2b6ac', '#dc9288', '#bc7068'),
  (f, x, y) => (f !== 'north' && f !== 'south' ? ((f === 'up' || f === 'down' ? y : x) % 2 === 0 ? -0.55 : 0.55) : 0)
);
const noseMat = pat(S('#ffc0be', '#f08c92', '#cc626c'), shine(0.95, 0.3));
const whiskerMat = S('#f8f6f2', '#dcd8d4', '#bab6b4');

// Bright beady rat side eye (crisp white sclera + glossy black pupil; MC UV: east = -X, west = +X)
const ratEye = frontIsLeft => (x, y) => {
  const x0 = frontIsLeft ? 1 : 2;
  if (y === 1 && (x === x0 || x === x0 + 1)) {
    return x === (frontIsLeft ? x0 : x0 + 1) ? '#18141c' : '#fcfcff';
  }
  if (y === 2 && x === (frontIsLeft ? x0 : x0 + 1)) return '#26202c';
  return null;
};

// Shaggy fur cape fringe helper (excludes down face so no bottom sliver floats)
const furHem = (depth, seed) => (f, x, y, w, h) => f === 'up' || (f !== 'down' && ragged(depth, seed)(f, x, y, w, h));

const bones = [
  // Hunched furry torso (cleanly pitched 20 deg, strictly non-overlapping layered fur mantle!)
  {
    name: 'body',
    pivot: [0, 9.5, 1],
    rot: [20, 0, 0],
    cubes: [
      // Main rounded furry torso
      B([-4, 6.5, -3], [8, 10, 7], ratFur, { faceMat: { north: ratBelly } }),
      // Upper hunched shoulder hump (inset in X & Z so zero coplanar faces with trunk)
      B([-3.5, 16.5, -2.5], [7, 2, 6], ratFur),
      // Shaggy rear back-fur mantle plane cleanly offset +0.4px behind +Z back face
      B([-4.5, 8.5, 4.4], [9, 8, 0], ratFur, { mask: ragged(2, 21) }),
      // Shaggy side flank fur drapes cleanly offset outside ±4px
      B([-4.4, 9.0, -2.2], [0, 7, 6], ratFur, { mask: ragged(2, 22) }),
      B([4.4, 9.0, -2.2], [0, 7, 6], ratFur, { mask: ragged(2, 23) }),
    ],
  },

  // Expressive low-carried rat head with long tapering snout, pink nose, whiskers & round pink ears
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 16.5, -2.5],
    rot: [16, 0, 0], // dips snout gently forward-down in world space (20 + 16 = 36 deg snout sniff!)
    cubes: [
      // Rounded skull with bright beady eyes on both sides
      B([-2.5, 14.5, -6.5], [5, 5, 5], ratFur, {
        detail: { east: ratEye(true), west: ratEye(false) },
      }),
      // Tapered mid snout (strictly inset & non-overlapping in Z: -10.5..-6.5)
      B([-1.5, 15.0, -10.5], [3, 3, 4], ratFur),
      // Fine muzzle tip & glossy pink wet nose
      B([-1, 15.2, -12.5], [2, 2, 2], ratBelly),
      B([-0.5, 15.7, -13.5], [1, 1, 1], noseMat),
      // Sleek delicate whisker sprays extending horizontally on both sides of the muzzle
      B([-4, 15.2, -11.6], [8, 3, 0], whiskerMat, {
        mask: (f, x, y) => ((x <= 2 || x >= 5) && ((y === 0 && (x === 0 || x === 7)) || (y === 1 && (x === 1 || x === 2 || x === 5 || x === 6)) || (y === 2 && (x === 0 || x === 7)))),
      }),
    ],
  },
  // Angled round pink-lined rat ears perched naturally on the temples
  rotBox('ear_l', 'head', [-2.8, 19.8, -4.0], [2, 3, 1], [-10, 18, -22], ratPink),
  rotBox('ear_r', 'head', [2.8, 19.8, -4.0], [2, 3, 1], [-10, -18, 22], ratPink),

  // Curled bare pink front arms & clutching paws (`arm_l`, `arm_r` required by SpireMobModel.rat)
  ...[['arm_l', -1], ['arm_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 3.8, 14.5, -2.5],
    rot: [-48, 0, -s * 10],
    cubes: [
      B([s * 3.8 - 1, 9.5, -3.5], [2, 5, 2], ratPink),
      B([s * 3.8 - 1.5, 8.2, -4.7], [3, 2, 3], ratPink),
    ],
  })),

  // Articulated hind legs (`leg_l`/`leg_r` furry haunches -> `leg_*_shin` bare pink ankles & splayed feet on y = 0!)
  ...[['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => [
    {
      name: n,
      parent: 'body',
      pivot: [s * 2.8, 8.5, 1.5],
      rot: [-20, 0, 0], // cancels body pitch so legs stand plumb!
      cubes: [
        B([s * 2.8 - 1.5, 4.0, -0.5], [3, 6, 4], ratFur),
      ],
    },
    {
      name: n + '_shin',
      parent: n,
      pivot: [s * 2.8, 4.2, 1.5],
      cubes: [
        B([s * 2.8 - 1, 1.0, 0.5], [2, 4, 2], ratPink),
        // Broad 3-toed pink rat foot planted squarely at y = 0
        B([s * 2.8 - 1.5, 0.0, -2.5], [3, 1, 5], ratPink, {
          detail: { north: x => (x === 1 ? '#b86862' : null) },
        }),
      ],
    },
  ]),

  // Iconic long scaly pink tail splitting cleanly into a dramatic twin-pronged V-fork (`tail` required by SpireMobModel.rat)
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 7.2, 3.8],
    rot: [-32, 0, 0],
    cubes: [
      B([-1, 6.2, 3.8], [2, 2, 5], tailScale),
    ],
  },
  {
    name: 'tail_mid',
    parent: 'tail',
    pivot: [0, 7.2, 8.5],
    rot: [46, 0, 0],
    cubes: [
      B([-0.5, 6.7, 8], [1, 1, 5], tailScale),
    ],
  },
  // Twin forked tail tips sprouting from the fork junction [0, 7.2, 12.6]
  {
    name: 'tail_fork_l',
    parent: 'tail_mid',
    pivot: [0, 7.2, 12.6],
    rot: [38, -30, 0],
    cubes: [
      B([-0.5, 6.7, 12.3], [1, 1, 6], tailScale),
    ],
  },
  {
    name: 'tail_fork_r',
    parent: 'tail_mid',
    pivot: [0, 7.2, 12.6],
    rot: [24, 30, 0],
    cubes: [
      B([-0.5, 6.7, 12.3], [1, 1, 6], tailScale),
    ],
  },
];

module.exports = { two_tailed_rat: { render: 'cutout', bones } };
