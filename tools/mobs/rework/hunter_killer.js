// Hunter Killer, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a ferocious crouching crimson wyvern-wasp — sleek scarlet scaled body with warm gold underbelly
// and dorsal bone spikes, long arched neck rising to a horned dragon head with blazing emissive golden eyes and
// an iconic glowing golden ring clamped in its jaws, swept rose-crimson wyvern wings, agile clawed forelegs,
// powerful crouched hind haunches grounded at y = 0, and a long arching segmented tail ending in a sharp stinger.
//
// Bone tree (ScriptedMobModel uses body, neck, head, wing_l, wing_r, leg_fl, leg_fr, leg_bl, leg_br, tail, tail_1):
//   body (0,10,0)         — crouching crimson torso, golden belly, dorsal spine spikes
//   ├─ neck (0,12,-5.5)   — sinuous arched crimson neck
//   │   └─ head (0,16,-11)— horned dragon-wasp head, glowing golden eyes, solid 3D glowing gold ring clamped in jaws
//   ├─ wing_l / wing_r    — swept scarlet wyvern wing spars + angled rose-amber membrane blades
//   ├─ leg_fl/fr, leg_bl/br — clawed predator forelegs & muscular crouched hind legs grounded at y = 0
//   └─ tail -> tail_1     — whipping segmented scarlet tail arching high to a sharp golden wasp stinger
const { S, pat, all, stripes, shine, glow, B, rotBox } = require('../kit2');
const { horn, spike } = require('./helpers');

// --- Crimson wyvern scales, warm gold belly, bone crests, rose wing membranes, emissive golden ring & eyes
const crimson = pat(
  S('#ff9e8c', '#ee6c5e', '#cc443e', '#a22c2e', '#761c22'),
  all(stripes('#8c2228', { period: 4, width: 1, axis: 'y', amount: 0.5 }), shine(0.95, 0.28)),
);
const crimsonDark = pat(S('#c4423c', '#9a2a2c', '#701a20', '#4c1016'), shine(0.65, 0.3));
const bellyGold = pat(S('#ffe4a8', '#e8be78', '#c69650', '#9c6e34'), shine(0.6, 0.3));
const boneCrest = pat(S('#fff0bc', '#e4c478', '#be964a', '#8e6a2c'), shine(1.0, 0.26));
const wingMembrane = pat(S('#ffe0d0', '#f4a898', '#d67070', '#a84852'), shine(0.9, 0.28));
const hornDark = S('#4a322a', '#301e18', '#1c100c');

// Emissive golden ring & glowing predator eyes (detected automatically by MobLayers -> hunter_killer_glow.png!)
const glowGold = glow(pat(S('#ffffd0', '#fff078', '#f8c828', '#d89810'), shine(1.4, 0.22)));

// --- Agile clawed forelegs & muscular crouching hind haunches (grounded cleanly at y ≈ 0.0)
const foreLegs = [['leg_fl', -1], ['leg_fr', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 4.2, 8.8, -4.2],
    cubes: [
      B([s * 4.2 - 1, 5.2, -5.2], [2, 4, 2], crimsonDark, { inflate: 0.06 }),
    ],
  },
  {
    name: n + '_low',
    parent: n,
    pivot: [s * 4.4, 5.4, -4.2],
    rot: [-8, 0, s * -6],
    cubes: [
      B([s * 4.4 - 1, 1.25, -5.2], [2, 4, 2], crimson),
      B([s * 4.4 - 1.5, 0.25, -7.2], [3, 1, 4], hornDark),                   // clawed predator forefoot
    ],
  },
]);

const hindLegs = [['leg_bl', -1], ['leg_br', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 4.6, 9.6, 4.2],
    cubes: [
      B([s * 4.6 - 1.5, 5.8, 1.8], [3, 5, 5], crimson, { inflate: 0.06 }),   // muscular crouched haunch
    ],
  },
  rotBox(n + '_shin', n, [s * 5.0, 3.8, 5.6], [2, 5, 2], [-22, 0, s * -4], crimsonDark, { inflate: 0.02 }),
  {
    name: n + '_foot',
    parent: n,
    pivot: [s * 5.0, 1.2, 4.5],
    cubes: [
      B([s * 5.0 - 1.5, 0.0, 1.8], [3, 1, 5], hornDark),                     // grounded heavy hind claws
    ],
  },
]);

// --- Swept crimson wyvern wings (note Y-down: for -X wing, rz > 0 lifts outer tip UP!)
const wings = [['wing_l', -1], ['wing_r', 1]].map(([n, s]) => ({
  name: n,
  parent: 'body',
  pivot: [s * 3.8, 13.6, -2.6],
  rot: [-16, s * -20, s * -30],
  cubes: [
    // thick scarlet wing-arm spar leading edge
    B([s < 0 ? -15.8 : 3.8, 13.1, -4.2], [12, 1, 2], crimsonDark, { inflate: 0.04 }),
    // sweeping layered rose-amber wyvern membrane blades
    B([s < 0 ? -11.8 : 3.8, 13.1, -2.2], [8, 1, 6], wingMembrane),
    B([s < 0 ? -16.8 : 11.8, 13.1, -2.6], [5, 1, 4], wingMembrane),
  ],
}));

const bones = [
  // --- Sleek crouching crimson wyvern-wasp torso
  {
    name: 'body',
    pivot: [0, 10, 0],
    cubes: [
      B([-4, 6.8, -5.8], [8, 7, 13], crimson),                               // muscular crimson chest & torso
      B([-3.5, 5.8, -4.8], [7, 1, 11], bellyGold),                           // warm golden-ochre plated belly
      B([-3, 13.8, -4.5], [6, 1, 10], crimsonDark),                          // armored dorsal ridge
    ],
  },
  // sharp golden-bone dorsal crest spikes along spine
  spike('sp_0', 'body', [0, 14.4, -3.5], 3, 1, [-20, 0, 0], boneCrest),
  spike('sp_1', 'body', [0, 14.4, -0.5], 4, 1, [-24, 0, 0], boneCrest),
  spike('sp_2', 'body', [0, 14.4,  2.5], 3, 1, [-28, 0, 0], boneCrest),
  spike('sp_3', 'body', [0, 13.8,  5.5], 3, 1, [-34, 0, 0], boneCrest),
  // --- Long sinuous arched crimson neck
  {
    name: 'neck',
    parent: 'body',
    pivot: [0, 11.8, -5.5],
    rot: [-30, 0, 0],
    cubes: [
      B([-2.5, 10.2, -12.5], [5, 4, 8], crimson),
      B([-2, 9.2, -11.8], [4, 1, 7], bellyGold),
    ],
  },
  // --- Horned wyvern head with blazing emissive golden eyes & glowing golden ring clamped in jaws!
  {
    name: 'head',
    parent: 'neck',
    pivot: [0, 12.2, -12.2],
    rot: [28, 0, 0],
    cubes: [
      B([-3.5, 10.2, -18.2], [7, 5, 6], crimson),                            // sculpted angular dragon skull
      B([-2.5, 9.8, -22.2], [5, 3, 4], crimson),                             // fierce elongated upper snout
      B([-2, 8.6, -21.4], [4, 1, 4], bellyGold),                             // lower jaw clamping ring
      // blazing emissive golden predator eyes on outer brow corners
      B([-3.9, 12.2, -17.8], [1, 2, 2], glowGold),
      B([2.9, 12.2, -17.8], [1, 2, 2], glowGold),
      // ICONIC SOLID 3D GLOWING GOLD RING clamped horizontally/vertically in jaws (4 clean 1px emissive bars!)
      B([-3.5, 11.2, -23.6], [7, 1, 1], glowGold),                           // top arc of gold ring
      B([-3.5, 5.2, -23.6], [7, 1, 1], glowGold),                            // bottom arc of gold ring
      B([-4.5, 6.2, -23.6], [1, 5, 1], glowGold),                            // left rim of gold ring
      B([3.5, 6.2, -23.6], [1, 5, 1], glowGold),                             // right rim of gold ring
    ],
  },
  // sweeping curved dark wyvern horns arching back from head crest
  ...horn('horn_l', 'head', [-2.6, 14.8, -14.8], [[3, 2, -28, -14], [3, 1, -24, -10]], hornDark),
  ...horn('horn_r', 'head', [2.6, 14.8, -14.8], [[3, 2, -28, 14], [3, 1, -24, 10]], hornDark),
  ...wings,
  ...foreLegs,
  ...hindLegs,
  // --- Long arching segmented wyvern-wasp tail ending in a sharp golden venom stinger
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 10.5, 7.2],
    rot: [-18, 0, 0],
    cubes: [
      B([-2, 9.0, 7.2], [4, 3, 8], crimson),
      B([-1.5, 8.0, 7.8], [3, 1, 7], bellyGold),
    ],
  },
  {
    name: 'tail_1',
    parent: 'tail',
    pivot: [0, 10.5, 15.2],
    rot: [34, 0, 0],
    cubes: [
      B([-1.5, 9.2, 15.2], [3, 3, 7], crimsonDark),
      B([-1, 9.6, 22.2], [2, 2, 4], boneCrest),                              // curved golden wasp stinger base
      B([-0.5, 10.0, 26.2], [1, 1, 3], hornDark),                            // razor-sharp venom needle tip
    ],
  },
];

module.exports = { hunter_killer: { render: 'cutout', glow: true, bones } };
