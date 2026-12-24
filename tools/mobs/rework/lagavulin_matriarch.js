// Lagavulin Matriarch, Boss rework (Act 1 Underdocks; issue #66).
// STS2 identity: a gigantic brooding orange-armored hermit-crab matriarch carrying a towering heaped dome-shell
// of smooth pale ivory/sandstone river boulders veined with warm amber cracks; peering out beneath the heavy
// stone brow is her sculpted ivory-helmeted head with a dark visor slit, glowing icy-cyan eyes, and curving
// orange antennae; armed with a colossal raised serrated right crusher/scythe claw, a compact guarding left
// pincer claw, and six powerful segmented orange crustacean legs with dark joint bands firmly grounded at y = 0.
//
// ScriptedDefs: grounded (hover = false), sleep = 3, plating = 12.
// Auto-animated bones: body, head, arm_l, arm_r, leg_l0..2, leg_r0..2.
// Render: cutout, glow() on glaring visor eyes (auto-detected into MobLayers.GLOW).
const { S, pat, glow, all, shine, plate, spots, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// Smooth pale travertine/ivory river-boulders veined with clean warm-amber mineral cracks (ZERO polka-dot noise!)
const amberVeins = (f, x, y) => {
  if (f === 'down') return 0.5;
  // Continuous thin geological mineral veins (no speckled gaps)
  const v1 = Math.abs(((x * 2 + y * 3) % 24 + 24) % 24 - 12);
  const v2 = Math.abs(((x * 3 - y * 2) % 28 + 28) % 28 - 14);
  if (v1 === 0) return { color: '#d68238', t: 0.52 };
  if (v2 === 0) return { color: '#be6e2c', t: 0.42 };
  return 0;
};
const stoneBright = pat(S('#fffef5', '#f3ead2', '#dfd2b2', '#c4b490', '#a49472', '#827458'), all(amberVeins, shine(0.65, 0.3), spots('#cfc09e', { cell: 9, r: 2.8, seed: 5, amount: 0.3 })));
const stoneWarm = pat(S('#f6ecd4', '#e4d6b6', '#ccb894', '#b09c78', '#8e7c5c'), all(amberVeins, shine(0.55, 0.35)));
const shellShadow = S('#4a3c30', '#342a22', '#201814');

// Plated burnt-orange / crimson-terracotta crustacean chitin + dark obsidian-mahogany joints
const chitin = pat(S('#ffd29a', '#ffb468', '#ffa04a', '#f4883a', '#de6e26', '#b8561a'), all(plate({ rows: 2, rivet: false, shineAt: 0.32 }), shine(0.75, 0.3)));
const chitinDeep = pat(S('#ffa458', '#f28a3c', '#dc7028', '#b8561a'), shine(0.6, 0.3));
const jointM = pat(S('#5c3828', '#40261a', '#281610', '#180c08'), shine(0.5, 0.3));
const clawTooth = S('#fff4dc', '#ebd6b0', '#ccb288');

// Sculpted ivory bone-helmet head carapace + glaring glowing icy-cyan eyes inside dark visor slit
const helmetM = pat(S('#ffffff', '#efece4', '#d8d2c6', '#bab2a4', '#968e80'), shine(0.95, 0.28));
const visorDark = S('#181822', '#0e0e16', '#06060a');
const eyeGlow = glow(S('#ffffff', '#d8f8ff', '#80e4ff', '#3cbce8'));

// Towering cohesive heaped pale-stone hermit-crab shell dome (13 sculpted boulders, cleanly layered & angled)
const shellBoulders = [
  // Wide heavy lower shell skirt sheltering the crab thorax & forming the cave arch
  [0, 17, 13, 28, 18, 22, [4, 0, 0], stoneWarm],
  [-12, 16, 20, 15, 16, 16, [-8, 22, -12], stoneBright],
  [12, 16, 20, 15, 16, 16, [-8, -22, 12], stoneBright],
  [0, 15, 27, 20, 16, 13, [20, 0, 0], stoneWarm],
  // Overhanging stone brow arch framing the head
  [0, 26, 1, 20, 10, 12, [-14, 0, 0], stoneBright],
  [-11, 24, 5, 12, 11, 13, [8, 18, -16], stoneWarm],
  [11, 24, 5, 12, 11, 13, [8, -18, 16], stoneWarm],
  // Massive mid-dome tier rising high
  [-8, 33, 12, 16, 14, 16, [12, 16, -10], stoneBright],
  [9, 32, 14, 16, 13, 16, [-10, -20, 12], stoneBright],
  [0, 31, 22, 16, 13, 14, [18, 6, 0], stoneWarm],
  // Crowning cathedral peak boulders
  [0, 42, 13, 16, 12, 15, [14, 24, -4], stoneBright],
  [-5, 49, 14, 11, 9, 11, [-8, 18, -16], stoneWarm],
  [4, 47, 16, 10, 8, 10, [16, -22, 12], stoneBright],
];

// 6 powerful segmented crustacean legs curving UP from thorax then angling decisively DOWN to y = 0.00!
// Math check for grounded leg tips:
//   Femur bone `leg_l0` pivots at [s*7.5, 11.5, z] with rz = s * -22 (lifts outward tip UP by sin(22)*11 = +4.12 px):
//     Wait: remember +X pointing outward: rz < 0 lifts UP (+Y), rz > 0 dips DOWN!
//     For s = +1 (+X), rz = -20 lifts knee to y = 11.5 + 11*sin(20) = 15.26, x = 7.5 + 11*cos(20) = 17.84.
//     For s = -1 (-X), rz = +20 lifts knee to y = 11.5 + 11*sin(20) = 15.26, x = -17.84.
//   Tibia/tarsus bone `leg_*_low` pivots at knee [s*(7.5 + 11), 11.5, z] with rz = s * +44 (net rz = s * +24 from horizontal?
//     No! A cube hanging DOWN along -Y from knee has vertical angle from vertical!
//     When parent has rz = s * -20, a child pointing DOWN (-Y) already tilts OUTWARD by 20 deg!
//     Adding child rz = s * +4 (net s * -16 from vertical -> tilts outward by 16 deg):
//     Vertical drop of length L along rotated -Y = L * cos(16) = 0.961 * L.
//     Since knee is at world y = 15.26, for tip to reach world y = 0.00 we need L = 15.26 / 0.961 = 15.88 px!
//     So shin (11 px) + pointed claw tip (5 px) = 16 px -> world yMin ≈ 0.00! Clean, crisp, and solidly grounded!
function crabLeg(name, s, z, femurLen, yawDeg) {
  const x0 = s * 7.5, y0 = 11.5;
  const kx = s * (7.5 + femurLen);
  // Note: for +X pointing outward, ry > 0 swings FORWARD (-Z); for -X pointing outward, ry < 0 swings FORWARD (-Z).
  // So s * yawDeg with yawDeg > 0 swings BOTH sides' legs FORWARD, and yawDeg < 0 swings BOTH sides BACKWARD!
  return [
    {
      name, parent: 'body', pivot: [x0, y0, z], rot: [0, s * yawDeg, s * -20],
      cubes: [
        B([s < 0 ? x0 - femurLen : x0, y0 - 2, z - 2], [femurLen, 4, 4], chitin),
        B([s < 0 ? x0 - femurLen - 1 : x0 + femurLen - 1, y0 - 2.5, z - 2.5], [2, 5, 5], jointM),
      ],
    },
    {
      name: name + '_low', parent: name, pivot: [kx, y0, z], rot: [0, 0, s * 4],
      cubes: [
        B([kx - 1.5, y0 - 10, z - 1.5], [3, 10, 3], chitin),
        B([kx - 2, y0 - 10.5, z - 2], [4, 2, 4], jointM),
        B([kx - 1, y0 - 14.5, z - 1], [2, 5, 2], chitinDeep),
        B([kx - 0.5, y0 - 15.4, z - 0.5], [1, 2, 1], jointM),
      ],
    },
  ];
}

const bones = [
  // Armored hermit-crab thorax sheltered inside the towering pale-stone shell dome
  { name: 'body', pivot: [0, 11, 0], cubes: [
    B([-8, 5.5, -9], [16, 10, 14], chitin),
    B([-9, 10, -7.5], [18, 6, 10], shellShadow),                       // deep dark interior shadow under stone shell arch
    B([-6.5, 4.5, -7.5], [13, 2, 11], chitinDeep),                     // armored ventral sternum
  ] },
  // 13 towering pale-stone shell boulders
  ...shellBoulders.map(([x, y, z, w, h, d, r, m], i) => rotBox('stone_' + i, 'body', [x, y, z], [w, h, d], r, m)),

  // Sculpted ivory bone-helmeted crustacean head with menacing dark visor slit & glaring icy-cyan glowing eyes
  { name: 'head', parent: 'body', pivot: [0, 11, -9], cubes: [
    // Heavy ivory helmet cranium
    B([-5.5, 7, -17.5], [11, 9, 9], helmetM),
    // Recessed pitch-dark visor slit across the front of the helmet
    B([-4.5, 10, -18.2], [9, 3, 2], visorDark),
    // Two glaring glowing icy-cyan eyes peering from inside the dark visor slit!
    B([-3.5, 10.6, -18.7], [2, 2, 1], eyeGlow, { detail: { north: (x, y) => (x === 0 && y === 0 ? '#ffffff' : null) } }),
    B([1.5, 10.6, -18.7], [2, 2, 1], eyeGlow, { detail: { north: (x, y) => (x === 0 && y === 0 ? '#ffffff' : null) } }),
    // Armored orange lower mandibles beneath the visor
    B([-4, 5.5, -18], [8, 2, 6], chitinDeep),
    B([-3, 5.2, -19], [2, 2, 2], clawTooth),
    B([1, 5.2, -19], [2, 2, 2], clawTooth),
  ] },
  // Sculpted overhanging helmet brow crest & sagittal fin ridge
  rotBox('helmet_brow', 'head', [0, 15.8, -15], [12, 3, 9], [-12, 0, 0], helmetM),
  rotBox('helmet_crest', 'head', [0, 18.5, -13.5], [3, 5, 8], [-18, 0, 0], helmetM),
  // Twin gracefully curved orange crustacean antennae
  ...horn('ant_l', 'head', [-3.5, 16, -17], [[5, 1, 24, -18], [5, 1, 22, -22], [4, 1, 14, -16]], chitin),
  ...horn('ant_r', 'head', [3.5, 16, -17], [[5, 1, 24, 18], [5, 1, 22, 22], [4, 1, 14, 16]], chitin),

  // COLOSSAL raised RIGHT crusher/scythe claw (arm_r, swings forward on STRIKE/SLAM!)
  { name: 'arm_r', parent: 'body', pivot: [8, 12, -10], rot: [-14, -18, 6], cubes: [
    B([6.5, 9, -20], [6, 6, 11], chitin),                              // heavy plated upper arm
    B([6, 8.5, -22], [7, 7, 3], jointM),                               // dark armored elbow band
    B([4.5, 7, -34], [11, 12, 13], chitin),                            // swollen ribbed crusher palm
    B([5.5, 19.2, -32], [8, 2, 9], chitinDeep),                        // dorsal carapace ridge on claw
    // Lower fixed serrated scythe blade with ivory crushing teeth
    B([5.5, 6.5, -45.5], [8, 4, 12], chitinDeep),
    B([6.5, 10.6, -44], [2, 2, 2], clawTooth),
    B([10.5, 10.6, -42], [2, 2, 2], clawTooth),
    B([7.5, 10.6, -39], [2, 2, 2], clawTooth),
  ] },
  // Upper movable curved crusher pincer blade angled menacingly open above the lower jaw
  rotBox('claw_r_upper', 'arm_r', [9.5, 16.5, -39.5], [7, 5, 13], [-16, 0, 0], chitin),
  rotBox('claw_r_tip', 'claw_r_upper', [9.5, 15.2, -46.8], [5, 4, 6], [28, 0, 0], clawTooth),

  // Fierce compact LEFT guarding pincer claw (arm_l)
  { name: 'arm_l', parent: 'body', pivot: [-8, 10.5, -10], rot: [8, 22, -6], cubes: [
    B([-11.5, 8, -19], [5, 5, 10], chitin),
    B([-12, 7.5, -21], [6, 6, 2], jointM),
    B([-13.5, 6.5, -29.5], [8, 8, 9], chitin),
    B([-12.5, 6.2, -37], [6, 3, 8], chitinDeep),
    B([-11.5, 9.3, -35.5], [2, 1, 2], clawTooth),
  ] },
  rotBox('claw_l_upper', 'arm_l', [-9.5, 12.8, -34], [5, 3, 9], [-18, 0, 0], chitin),

  // 6 heavy grounded articulated crustacean legs fanning out cleanly (front +24 fwd, mid 0, rear -24 back -> 0 Z-fights, yMin ≈ 0!)
  ...crabLeg('leg_l0', -1, -7, 11, 26),
  ...crabLeg('leg_r0', 1, -7, 11, 26),
  ...crabLeg('leg_l1', -1, -0.5, 12, 0),
  ...crabLeg('leg_r1', 1, -0.5, 12, 0),
  ...crabLeg('leg_l2', -1, 6, 11, -26),
  ...crabLeg('leg_r2', 1, 6, 11, -26),
];

module.exports = { lagavulin_matriarch: { render: 'cutout', tone: { sat: 0.9, knee: 0.78, keep: 0.55 }, bones } };   // 2026-12-22: bright orange crab, cream eggs (STS2)
