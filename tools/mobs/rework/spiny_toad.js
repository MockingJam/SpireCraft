// Spiny Toad, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a squat, heavy warty toad brute — huge round pale-cream puffed throat and belly, dark blue-green
// skin dappled with burgundy-red toad warts, a wide scowling toad head with two bulging fiery-orange slit-pupil
// eyes on raised lids, two massive sweeping curved black bull-horns, sharp 3D dark spines along brow/back/legs,
// properly outward-splayed clawed muscular front legs and heavy folded haunches grounded at y = 0, plus a spiked
// tapering tail. Upgrades the earlier specs_rework draft (fixes inward-tilted legs, boxy torso, & coplanar faces).
//
// Bone tree (ScriptedMobModel uses body, head, jaw, leg_fl, leg_fr, leg_bl, leg_br, tail, tail_1):
//   body (0,9,2)          — sculpted hunched warty teal toad trunk, huge puffed cream throat/belly, dorsal spikes
//   ├─ head (0,13.5,-6.5) — broad flat warty toad head, bulging orange slit eyes + lids, sweeping curved black bull-horns
//   │   └─ jaw (0,10,-7.5)— wide pale-cream hinged lower toad jaw
//   ├─ leg_fl / leg_fr    — outward-splayed thick clawed front toad legs with outer leg-spikes grounded at y = 0
//   ├─ leg_bl / leg_br    — heavy folded muscular toad haunches & clawed hind feet grounded at y = 0
//   └─ tail -> tail_1     — tapering spiny toad tail ridge
const { S, pat, all, spots, shine, B, rotBox } = require('../kit2');
const { horn, spike } = require('./helpers');

// --- Spotted warty teal toad skin, pale-cream puffed belly, fiery orange eyes, obsidian horns & claws
const skin = pat(
  S('#9adcc2', '#74bfa6', '#56a088', '#3c806c', '#286050'),
  all(
    spots('#882c32', { cell: 7, r: 2.2, seed: 5, amount: 0.78 }),            // iconic dark burgundy-red toad warts
    shine(0.65, 0.3),
  ),
);
const skinDark = pat(S('#60a48c', '#44826e', '#2e6252', '#1e463a'), shine(0.45, 0.3));
const belly = pat(
  S('#fffbe4', '#f0e6be', '#dcd09e', '#bfa878'),
  all((f, x, y) => (f !== 'up' && y % 3 === 2 ? 0.55 : 0), shine(0.5, 0.32)),
);
const hornMat = pat(S('#6c6e7c', '#4c4e5a', '#30323c', '#1a1c22'), shine(0.95, 0.25));
const clawDark = S('#383a44', '#22242c', '#12141a');
const eyeOrange = pat(S('#ffdc78', '#ffa830', '#e47212', '#b64a08'), shine(1.25, 0.22));

// Fiery orange toad eye with fierce dark horizontal-slit pupil (5 x 5 north face)
const toadEyeDetail = (x, y) => {
  if (y === 2 && x >= 1 && x <= 3) return '#180802';                         // fierce dark toad slit pupil
  if (x === 0 && y === 0) return '#fff8d4';                                  // bright glossy specular dot
  if ((x === 0 || x === 4) && (y === 0 || y === 4)) return '#286050';        // rounded socket corners
  return null;
};

// --- Outward-splayed thick muscular front toad legs with black claws & outer spikes (grounded cleanly at y ≈ 0.0!)
// Note Y-down sign: for downward left leg (s=-1), rz > 0 swings bottom OUTWARD (-X) -> rot: [0, 0, s * -10]!
const frontLegs = [['leg_fl', -1], ['leg_fr', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 8.6, 9.2, -3.5],
    rot: [0, s * -10, s * -10],
    cubes: [
      B([s * 8.6 - 3, 4.2, -6.5], [6, 7, 6], skin, { inflate: 0.06 }),       // muscular upper toad arm
      B([s * 9.0 - 2.5, 1.3, -6.5], [5, 4, 5], skinDark),                    // thick forearm
      B([s * 9.0 - 3, 0.3, -9.2], [6, 1, 5], skinDark),                      // splayed front toad palm
      // 3 solid dark claws flush at front edge of palm (z = -9.2, zero coplanar overlap!)
      B([s * 9.0 - 2.6, 0.3, -11.2], [1, 1, 2], clawDark),
      B([s * 9.0 - 0.5, 0.3, -12.2], [1, 1, 3], clawDark),
      B([s * 9.0 + 1.6, 0.3, -11.2], [1, 1, 2], clawDark),
    ],
  },
  // fierce outward-jutting horn spike on each elbow
  spike(n + '_sp', n, [s * 11.4, 7.2, -3.5], 4, 2, [0, 0, s * 64], hornMat),
]);

// --- Heavy folded muscular toad haunches & clawed hind feet (grounded cleanly at y = 0.0!)
const hindLegs = [['leg_bl', -1], ['leg_br', 1]].flatMap(([n, s]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 8.8, 8.6, 8.8],
    rot: [0, s * 14, 0],
    cubes: [
      B([s * 9.2 - 3, 2.0, 4.5], [6, 8, 9], skin, { inflate: 0.04 }),        // heavy folded muscular thigh
      B([s * 9.6 - 3, 0.0, 2.0], [6, 2, 7], skinDark),                       // broad grounded hind foot
      // 3 sturdy hind claws flush at front edge of foot (z = 2.0, zero coplanar overlap!)
      B([s * 9.6 - 2.5, 0.0, 0.0], [1, 2, 2], clawDark),
      B([s * 9.6 - 0.5, 0.0, -1.0], [1, 2, 3], clawDark),
      B([s * 9.6 + 1.5, 0.0, 0.0], [1, 2, 2], clawDark),
    ],
  },
  spike(n + '_sp', n, [s * 11.8, 7.5, 8.5], 3, 2, [-14, 0, s * 48], hornMat),
]);

const bones = [
  // --- Squat hunched toad torso + huge puffed pale-cream belly/throat + sloped back hump
  {
    name: 'body',
    pivot: [0, 9.5, 2],
    cubes: [
      B([-8.5, 5.2, -5.8], [17, 11, 18], skin),                              // broad squat warty toad body
      B([-7.5, 16.2, -3.5], [15, 3, 12], skin),                              // rounded hunched dorsal crest
      B([-6.5, 2.6, -4.5], [13, 3, 14], belly),                              // broad low cream underbelly
    ],
  },
  // huge rounded cream puffed throat-sac bulging proudly forward & sloped dark rump behind
  rotBox('throat_sac', 'body', [0, 7.4, -7.2], [15, 9, 5], [-16, 0, 0], belly, { inflate: 0.02 }),
  rotBox('rump_slope', 'body', [0, 9.6, 13.6], [13, 9, 5], [-18, 0, 0], skinDark),
  // sharp 3D obsidian spines bristling across the hunched warty back in two asymmetrical organic rows
  ...[
    [-4.8, 18.8, -2.0, -14, -18], [4.8, 18.8, -2.0, -14, 18],
    [0.0, 19.0, 1.5, -18, 0],
    [-4.2, 18.6, 4.5, -24, -16], [4.2, 18.6, 4.5, -24, 16],
    [-5.8, 15.8, 8.5, -28, -26], [5.8, 15.8, 8.5, -28, 26],
    [0.0, 17.6, 8.2, -30, 0],
    [-3.6, 13.4, 13.8, -36, -16], [3.6, 13.4, 13.8, -36, 16],
  ].map(([x, y, z, rx, rz], i) => spike(`spine_${i}`, 'body', [x, y, z], i % 2 === 0 ? 4 : 3, 2, [rx, 0, rz], hornMat)),
  // --- Wide flat warty toad head + scowling lip + hinged pale cream jaw
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 13.2, -6.5],
    cubes: [
      B([-8, 11.4, -12.6], [16, 7, 8], skin, {
        detail: { north: (x, y, w, h) => (y === h - 1 && x >= 1 && x <= w - 2 ? '#182822' : null) },
      }),
      B([-7, 18.4, -11.4], [14, 1, 6], skinDark),                            // sloped skull brow plate
    ],
  },
  {
    name: 'jaw',
    parent: 'head',
    pivot: [0, 11.0, -7.2],
    cubes: [
      B([-7, 9.0, -12.2], [14, 2, 7], belly),                                // wide pale-cream hinged lower jaw
    ],
  },
  // bulging fiery orange eyes on top of head with warty upper eyelids + sweeping curved black bull-horns!
  ...[-1, 1].flatMap((s) => [
    {
      name: s < 0 ? 'eye_l' : 'eye_r',
      parent: 'head',
      pivot: [s * 5.2, 19.2, -9.8],
      cubes: [
        B([s * 5.2 - 2.5, 17.6, -12.4], [5, 5, 5], eyeOrange, { detail: { north: toadEyeDetail } }),
        B([s * 5.2 - 3, 22.0, -12.0], [6, 1, 5], skin, { inflate: 0.04 }),   // heavy hooded warty eyelid
      ],
    },
    // iconic massive black bull horns curving OUTWARD, then UP & slightly INWARD!
    // Note Y-down for upward horn: rz < 0 tips left (-X) horn outward (-X), rz > 0 tips right (+X) horn outward (+X)!
    ...horn(
      s < 0 ? 'horn_l' : 'horn_r',
      'head',
      [s * 7.2, 18.2, -7.4],
      [[5, 3, -10, s * 36], [5, 2, -6, s * -30], [4, 1, 4, s * -34]],
      hornMat,
    ),
  ]),
  // 3 small brow spikes between eyes
  spike('brow_l', 'head', [-2.2, 19.0, -9.2], 3, 1, [16, 0, -16], hornMat),
  spike('brow_r', 'head', [2.2, 19.0, -9.2], 3, 1, [16, 0, 16], hornMat),
  spike('brow_c', 'head', [0, 19.2, -6.8], 3, 2, [-14, 0, 0], hornMat),
  ...frontLegs,
  ...hindLegs,
  // --- Spiked tapering toad tail (tail -> tail_1)
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 8.2, 15.8],
    rot: [16, 0, 0],
    cubes: [
      B([-3, 6.2, 15.8], [6, 5, 7], skin),
      B([-0.5, 11.2, 17.2], [1, 2, 1], hornMat),
      B([-0.5, 11.2, 20.4], [1, 2, 1], hornMat),
    ],
  },
  {
    name: 'tail_1',
    parent: 'tail',
    pivot: [0, 8.2, 22.8],
    rot: [12, 0, 0],
    cubes: [
      B([-2, 6.8, 22.8], [4, 3, 6], skinDark),
      B([-0.5, 9.8, 24.4], [1, 2, 1], hornMat),
      B([-1, 7.2, 28.8], [2, 2, 3], skinDark),
    ],
  },
];

module.exports = { spiny_toad: { render: 'cutout', bones } };
