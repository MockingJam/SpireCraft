// Punch Construct — Act 2 Underdocks rework (Issue #64)
// STS2 art: heroic golden clockwork boxer golem standing straight in an athletic fighting stance — broad angular
// riveted brass chest narrowing to a geared waist, dark-bronze mechanical ball joints, rounded armored brass head
// with a recessed glowing wrap-around electric-cyan optic visor (`glow()`), MASSIVE weighted dark-bronze-capped
// armored boxing gauntlets held high in a proud boxer's guard (`arm_l`, `arm_r`), and sturdy well-spaced mechanical
// pillar legs planted solidly at y = 0 (`leg_l`, `leg_r`, zero knock-knees!).
//
// Scripted animated bones (SpireMobModel.scripted): body, head, arm_l, arm_r, leg_l, leg_r.
// Render: cutout, glow: true (emissive cyan visor preserves punch_construct_glow.png!).
// Size target: STS2 [323, 231] -> ~1.62 tall x 1.16 wide blocks (~30 px tall).
const { S, pat, all, glow, plate, shine, B, rotBox } = require('../kit2');

// Polished antique brass armor plating with smooth shine, plate seams & corner rivets (zero h2 noise!)
const brassPlate = pat(
  S('#fff2be', '#edd082', '#d2ac54', '#ae8636', '#866424', '#604618'),
  all(plate({ rows: 4, rivet: true, rim: true, shineAt: 0.3 }), shine(0.85, 0.3))
);

const brassTrim = pat(
  S('#fff6cc', '#f2d88c', '#d4ae56', '#a88234'),
  shine(1.05, 0.28)
);

// Heavy dark weathered bronze for mechanical ball joints, piston struts & reinforced boxing-glove striking plates
const darkBronze = pat(
  S('#9e8254', '#7a603a', '#5a4428', '#3e2e1a', '#281c10'),
  all(plate({ rows: 3, rivet: false, rim: true, shineAt: 0.35 }), shine(0.7, 0.35))
);

const visorRecess = S('#1a2a32', '#101a22', '#080e14');
// Luminous electric-cyan wrap-around optic visor (`glow()` -> punch_construct_glow.png!)
const cyanVisor = glow(pat(S('#e8ffff', '#8cf6ff', '#38d2ec', '#18a0c4'), shine(0.9, 0.35)));

const bones = [
  // Upright heroic plated brass boxer torso tapering cleanly down into a riveted gear waist
  {
    name: 'body',
    pivot: [0, 14, 0],
    cubes: [
      // Solid riveted brass pelvis block
      B([-4.5, 11.5, -3.0], [9, 3, 6], brassPlate),
      // Narrowed mechanical dark-bronze clockwork waist core + brass waist belt
      B([-3.0, 14.5, -2.5], [6, 3, 5], darkBronze),
      B([-3.5, 15.2, -2.8], [7, 1, 5], brassTrim, { inflate: 0.15 }),
      // Broad angular armored brass chest plate
      B([-6.0, 17.5, -3.8], [12, 7, 7], brassPlate),
      // Raised pectoral armor crest & collar guard on chest front (strictly proud of z=-3.8)
      B([-4.5, 19.0, -4.3], [9, 4, 1], brassTrim),
      B([-3.5, 24.5, -3.0], [7, 1, 6], darkBronze),
      // Mechanical bronze shoulder & hip socket housings
      B([-7.8, 21.0, -2.0], [2, 4, 4], darkBronze),
      B([5.8, 21.0, -2.0], [2, 4, 4], darkBronze),
    ],
  },

  // Rounded golden clockwork head with recessed glowing wrap-around electric-cyan optic visor (`head`)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 25.5, 0],
    cubes: [
      // Armored brass helmet skull
      B([-3.0, 25.5, -3.2], [6, 6, 6], brassPlate),
      // Rounded dome crown cap & bronze vent crest
      B([-2.0, 31.5, -2.2], [4, 1, 4], brassTrim),
      B([-0.5, 32.0, -2.8], [1, 1, 5], darkBronze),
      // Dark recessed visor channel wrapping front and cheeks (cleanly offset +0.15px outside skull)
      B([-3.2, 27.6, -3.4], [6, 2, 3], visorRecess, { inflate: 0.18 }),
      // Luminous glowing electric-cyan wrap-around optic bar (`glow()`)
      B([-3.1, 28.0, -3.65], [6, 1, 2], cyanVisor, { inflate: 0.2 }),
    ],
  },

  // MASSIVE weighted brass & dark-bronze boxing gauntlets held proudly forward & high in guard (`arm_l`, `arm_r`)
  ...[['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
    const sx = s * 8.2;
    return [
      {
        name: n,
        parent: 'body',
        pivot: [sx, 22.8, 0],
        rot: [-48, 0, -s * 10], // raised forward-up in classic boxer guard, splayed gently outward clear of chest!
        cubes: [
          // Riveted brass shoulder pauldron cap
          B([sx - 2.0, 21.0, -2.0], [4, 4, 4], brassPlate),
          // Dark bronze upper arm piston strut
          B([sx - 1.0, 16.0, -1.0], [2, 5, 2], darkBronze),
          // Armored brass elbow joint cuff
          B([sx - 1.5, 14.2, -1.5], [3, 2, 3], brassTrim),
        ],
      },
      // Bent forearm & ENORMOUS weighted boxing gauntlet angled upward to guard the face!
      {
        name: n + '_gauntlet',
        parent: n,
        pivot: [sx, 15.0, 0],
        rot: [-56, 0, s * 14], // curls inward slightly like real boxing gloves up in guard!
        cubes: [
          // Armored brass wrist collar
          B([sx - 2.0, 10.5, -2.0], [4, 4, 4], brassPlate),
          // MASSIVE weighted brass-and-bronze boxing fist!
          B([sx - 3.0, 4.5, -3.0], [6, 6, 6], brassPlate),
          // Heavy dark-bronze reinforced striking knuckle cap on the front/bottom of the boxing glove
          B([sx - 2.5, 3.5, -3.4], [5, 3, 6], darkBronze, { inflate: 0.15 }),
          // Heavy thumb block tucked on the inner edge of the boxing glove
          B([s < 0 ? sx + 2.5 : sx - 4.5, 6.0, -2.2], [2, 3, 3], darkBronze),
        ],
      },
    ];
  }),

  // Sturdy, wide-stanced clockwork boxer legs planted squarely on y = 0 (`leg_l`, `leg_r` — ZERO knock-knees!)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => {
    const lx = s * 3.4;
    return {
      name: n,
      parent: 'body',
      pivot: [lx, 12.0, 0],
      cubes: [
        // Bronze hip ball joint & plated brass thigh
        B([lx - 1.5, 7.2, -1.5], [3, 5, 3], brassPlate),
        // Dark-bronze mechanical knee cylinder
        B([lx - 1.0, 5.5, -1.2], [2, 2, 2], darkBronze),
        // Armored brass boxer greave shin
        B([lx - 1.5, 2.0, -1.5], [3, 4, 3], brassPlate),
        // Heavy weighted bronze-trimmed mechanical boot planted flat on y = 0
        B([lx - 2.0, 0.0, -3.2], [4, 2, 6], darkBronze),
        B([lx - 1.0, 1.9, -3.1], [2, 1, 2], brassTrim), // inset toe plate accent (zero coplanar face with 3px shin!)
      ],
    };
  }),
];

module.exports = { punch_construct: { render: 'cutout', glow: true, bones } };
