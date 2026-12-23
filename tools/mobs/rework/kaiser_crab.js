// Kaiser Crab, Boss rework (Act 2 The Hive; issue #66).
// STS2 identity: a colossal armored dual-clawed monarch crustacean — wide deep-purple double-lobed royal
// carapace with gilded crown ridges and notched overhanging brow; recessed menacing face with triangular
// toothed mouth, palps, bristle crests, glowing green eye cluster, and stalked glowing eyes; two massive
// asymmetric Boss claws: on +X (crab's right) "The Crusher", a riveted steel-blue mechanical armored capsule
// crusher with hinged iron jaw and glowing seams; on -X (crab's left) "The Rocket", a giant knobbly purple
// serrated monster pincer with glowing thruster ports and huge curved blades; supported on 8 heavy weight-
// bearing articulated crab legs firmly grounded at y = 0.
//
// HARD-REQUIRED bones (SpireMobModel.CRAB — ALL 22!):
//   body, face, eye_l, eye_r, claw_crusher (+X, ALL crusher parts descend from it!),
//   claw_rocket (-X, ALL rocket parts descend from it!),
//   leg_l0..3, leg_r0..3, leg_l0_tip..leg_l3_tip, leg_r0_tip..leg_r3_tip.
// SpireMobRenderer.KAISER_CRAB: cutout, glow = true (eyes + mechanical/thruster cores use glow()).
const { S, pat, glow, all, shine, plate, spots, B, rotBox } = require('../kit2');

// Deep royal imperial-purple crustacean carapace with smooth mottled chitin sheen
const shellPurple = pat(S('#9480c4', '#7560a8', '#5c498c', '#463670', '#332656', '#23193e'), all(plate({ rows: 6, rivet: false, shineAt: 0.3 }), spots('#3c2c64', { cell: 9, r: 2.6, seed: 13, amount: 0.35 })));
const shellDark = pat(S('#604e8e', '#483872', '#352858', '#251a40', '#18102c'), shine(0.6, 0.3));
const bellyM = S('#382b58', '#291e42', '#1b132e');
const goldTrim = pat(S('#ffe88c', '#e8b642', '#c08a22', '#8e6012'), all(plate({ rows: 0, rivet: true, shineAt: 0.25 }), shine(1.0, 0.25)));
const ivoryBarnacle = pat(S('#faf4e4', '#e0d6be', '#beb298', '#988c74'), shine(0.7, 0.3));

// "The Crusher" (+X): riveted blue-steel mechanical armored capsule claw
const crusherSteel = pat(S('#dce8f6', '#b8cae0', '#92a8c4', '#6f84a2', '#506480', '#384860'), all(plate({ rows: 5, rivet: true, shineAt: 0.28 }), shine(0.95, 0.28)));
const crusherDark = pat(S('#8aa0bc', '#667a96', '#4a5c76', '#334256'), plate({ rows: 4, rivet: true }));
const crusherFace = pat(S('#f4f8ff', '#dce6f4', '#b8c8dc', '#92a4bc'), shine(1.1, 0.3));

// "The Rocket" (-X): knobbly royal-violet monster pincer claw
const rocketViolet = pat(S('#d4b4fc', '#b490e4', '#946ec8', '#7652aa', '#5b3c8a', '#42286a'), all(spots('#664498', { cell: 7, r: 2.2, seed: 23, amount: 0.4 }), shine(0.85, 0.3)));
const rocketDark = pat(S('#a27ed4', '#805cb2', '#624290', '#482e6e'), shine(0.65, 0.3));

// Emissive glowing chartreuse-green crab eyes & glowing mechanical/thruster cores
const eyeGlow = glow(S('#f8ffe0', '#c8ff80', '#7ee448', '#48b024'));
const coreGlow = glow(S('#e0ffff', '#7ef0ff', '#30c4ec', '#1888bc'));
const thrusterGlow = glow(S('#fff6c0', '#ffc050', '#f07824', '#c04410'));

// Recessed triangular fanged crab maw on face front (14x7)
const crabMaw = (x, y, w, h) => {
  const cx = (w - 1) / 2;
  const half = (y + 1) * 0.65;
  if (Math.abs(x - cx) > half) return null;
  if (y >= 1 && Math.abs(Math.abs(x - cx) - half) < 0.85 && y % 2 === 1) return '#f6f0dc';
  return y < 3 ? '#1c0c20' : '#100614';
};

// 8 heavy weight-bearing articulated crab legs fanning cleanly outward and grounded at y = 0.00!
// Math check:
//   Femur pivots at [s*21, 13.5, z] with rz = s * -16 (lifts outward knee UP by 11*sin(16) = +3.03 px -> knee y = 16.53).
//   Tibia/tip `leg_*_tip` pivots at knee [s*32, 13.5, z] with rz = s * +4 (net outward tilt 12 deg from vertical -> cos(12)=0.978):
//   Total drop below knee = 16.9 px -> world yMin = 16.53 - 16.9 * 0.978 = 0.00!
//   Note yaw: for +X pointing outward, ry > 0 swings FORWARD (-Z); for -X, ry < 0 swings FORWARD (-Z) -> s * yawDeg!
const legConfigs = [
  [-11, 11, 24],
  [-3.5, 12, 8],
  [4, 12, -8],
  [11.5, 11, -24],
];
const crabLegs = [-1, 1].flatMap(s => legConfigs.flatMap(([z, len, yaw], i) => {
  const x0 = s * 21, y0 = 13.5;
  const kx = s * (21 + len);
  const name = 'leg_' + (s < 0 ? 'l' : 'r') + i;
  const drop = Math.floor((y0 + len * Math.sin(16 * Math.PI / 180)) / Math.cos(12 * Math.PI / 180));
  return [
    {
      name, parent: 'body', pivot: [x0, y0, z], rot: [0, s * yaw, s * -16],
      cubes: [
        B([s < 0 ? x0 - len : x0, y0 - 2, z - 2], [len, 4, 4], shellPurple),
        B([s < 0 ? x0 - len - 1 : x0 + len - 1, y0 - 2.5, z - 2.5], [2, 5, 5], shellDark),
      ],
    },
    {
      name: name + '_tip', parent: name, pivot: [kx, y0, z], rot: [0, 0, s * 4],
      cubes: [
        B([kx - 1.5, y0 - drop + 6, z - 1.5], [3, drop - 6, 3], shellPurple),
        B([kx - 2, y0 - drop + 5.5, z - 2], [4, 2, 4], goldTrim),
        B([kx - 1, y0 - drop + 1, z - 1], [2, 5, 2], shellDark),
        B([kx - 0.5, y0 - drop, z - 0.5], [1, 2, 1], ivoryBarnacle),
      ],
    },
  ];
}));

const bones = [
  // Colossal monarch crab body & ventral armored sternum
  { name: 'body', pivot: [0, 14, 0], cubes: [
    B([-21, 9, -15], [42, 4, 30], bellyM),                             // deep recessed ventral shell
    B([-23, 12.5, -17], [46, 10, 34], shellPurple),                    // massive primary carapace hull
    B([-20, 22, -14], [40, 4, 28], shellPurple),                       // elevated mid-carapace crown deck
    // Gilded royal rim plates bordering the left/right carapace edges (y 14.5..18.5 -> distinct from claw_crusher y 10..19)
    B([-24, 14.5, -14], [2, 4, 28], goldTrim),
    B([22, 14.5, -14], [2, 4, 28], goldTrim),
    // Barnacled royal crown spikes along the central dorsal crest
    B([-6, 26.2, -12], [3, 3, 3], ivoryBarnacle),
    B([3, 26.2, -12], [3, 3, 3], ivoryBarnacle),
    B([-1.5, 26.2, -6], [3, 4, 3], goldTrim),
    B([-9, 25.8, 8], [3, 3, 3], ivoryBarnacle),
    B([6, 25.8, 8], [3, 3, 3], ivoryBarnacle),
  ] },
  // Sculpted sloped armor skirts & double-lobed royal carapace domes (0 Z-fights)
  rotBox('carapace_lobe_l', 'body', [-10.5, 26, 1], [17, 5, 24], [0, 0, -8], shellPurple),
  rotBox('carapace_lobe_r', 'body', [10.5, 26, 1], [17, 5, 24], [0, 0, 8], shellPurple),
  rotBox('brow_l', 'body', [-12, 19.5, -19], [20, 5, 6], [-28, 8, 0], shellPurple),
  rotBox('brow_r', 'body', [12, 19.5, -19], [20, 5, 6], [-28, -8, 0], shellPurple),
  rotBox('brow_trim_l', 'body', [-12, 22, -19.5], [18, 2, 2], [-28, 8, 0], goldTrim),
  rotBox('brow_trim_r', 'body', [12, 22, -19.5], [18, 2, 2], [-28, -8, 0], goldTrim),
  rotBox('rear_skirt', 'body', [0, 18, 19.5], [40, 8, 6], [26, 0, 0], shellDark),
  rotBox('side_skirt_l', 'body', [-24.5, 19, 0], [4, 7, 30], [0, 0, -24], shellDark),
  rotBox('side_skirt_r', 'body', [24.5, 19, 0], [4, 7, 30], [0, 0, 24], shellDark),

  // Menacing recessed crustacean face under the notched royal brow
  { name: 'face', parent: 'body', pivot: [0, 12, -17.5], cubes: [
    B([-8, 7, -21], [16, 8, 5], shellDark, { detail: { north: crabMaw } }),
    // Glowing green auxiliary eye cluster flanking the fanged triangular mouth
    B([-7.5, 11.5, -21.6], [2, 2, 1], eyeGlow, { detail: { north: (x, y) => (x === 0 && y === 0 ? '#ffffff' : x === 1 && y === 1 ? '#122808' : null) } }),
    B([5.5, 11.5, -21.6], [2, 2, 1], eyeGlow, { detail: { north: (x, y) => (x === 0 && y === 0 ? '#ffffff' : x === 1 && y === 1 ? '#122808' : null) } }),
    B([-8.5, 8.5, -21.4], [2, 2, 1], eyeGlow),
    B([6.5, 8.5, -21.4], [2, 2, 1], eyeGlow),
    // Twin articulated mouthpart palps below the jaw
    B([-3.5, 3, -21.5], [2, 5, 2], shellPurple),
    B([1.5, 3, -21.5], [2, 5, 2], shellPurple),
  ] },
  // Sculpted armored cheek-bristle crests flanking the face
  rotBox('bristle_l', 'face', [-11.5, 13, -19.5], [6, 5, 2], [0, 16, -18], shellDark),
  rotBox('bristle_r', 'face', [11.5, 13, -19.5], [6, 5, 2], [0, -16, 18], shellDark),
  // Twin armored eyestalks rising forward with large glowing green eyes (animated by SpireMobModel.crab!)
  ...[['eye_l', -3.5], ['eye_r', 3.5]].map(([n, x]) => ({
    name: n, parent: 'face', pivot: [x, 14.5, -19], rot: [22, 0, x * 4],
    cubes: [
      B([x - 1, 14, -20], [2, 4, 2], shellPurple),
      B([x - 1.5, 17.5, -20.8], [3, 3, 3], eyeGlow, { detail: {
        north: (px, py) => (px === 0 && py === 0 ? '#ffffff' : px === 1 && py === 1 ? '#0e2408' : null),
      } }),
      B([x - 2, 20, -20.5], [4, 1, 3], goldTrim),
    ],
  })),

  ...crabLegs,

  // ======================== "THE CRUSHER" (+X, crab's right) ========================
  // ALL crusher sub-bones MUST descend from claw_crusher so crusher.visible toggles the ENTIRE claw cleanly!
  { name: 'claw_crusher', parent: 'body', pivot: [24, 14, -10], rot: [0, -14, 0], cubes: [
    B([22, 10, -15], [9, 9, 9], crusherSteel),                         // heavy bolted shoulder pauldron
    B([21.5, 12, -14], [10, 5, 7], goldTrim),                          // gilded shoulder band
  ] },
  rotBox('crusher_arm', 'claw_crusher', [27.5, 10.5, -22], [7, 7, 13], [-16, -6, 0], crusherDark),
  rotBox('crusher_piston', 'claw_crusher', [31.5, 11.5, -23], [2, 3, 10], [-16, -6, 0], goldTrim),
  rotBox('crusher_wrist', 'claw_crusher', [29, 7.5, -31.5], [9, 9, 6], [0, -6, 0], crusherSteel),
  // Colossal armored mechanical crusher capsule (beveled layered plating + glowing cyan core seams + pale steel face)
  { name: 'crusher_capsule', parent: 'claw_crusher', pivot: [30, 8, -44], rot: [0, -6, 0], cubes: [
    B([23, 2, -53], [14, 13, 20], crusherSteel),                       // colossal central steel capsule
    B([24.5, 15.1, -51], [11, 2, 14], crusherDark),                    // beveled upper carapace deck
    B([24.5, 0.2, -51], [11, 2, 14], crusherDark),                     // beveled lower skid plate
    B([22, 4, -50], [1, 9, 13], goldTrim),                             // inner gilded armor ribs
    B([37, 4, -50], [1, 9, 13], goldTrim),                             // outer gilded armor ribs
    // Glowing cyan hydraulic core strips visible along the capsule sides
    B([37.2, 7.5, -49], [1, 2, 10], coreGlow),
    B([21.8, 7.5, -49], [1, 2, 10], coreGlow),
    // Reinforced pale-steel ramming crusher face
    B([24, 3, -55], [12, 10, 2], crusherFace),
  ] },
  // Hinged armored upper crushing jaw angled menacingly open above the steel capsule
  rotBox('crusher_jaw', 'crusher_capsule', [30, 17, -49], [9, 4, 14], [22, 0, 0], crusherSteel),
  rotBox('crusher_jaw_tip', 'crusher_jaw', [30, 15.5, -56], [7, 3, 4], [-18, 0, 0], crusherFace),

  // ======================== "THE ROCKET" (-X, crab's left) ========================
  // ALL rocket sub-bones MUST descend from claw_rocket so rocket.visible toggles the ENTIRE claw cleanly!
  { name: 'claw_rocket', parent: 'body', pivot: [-24, 14, -10], rot: [0, 16, 0], cubes: [
    B([-32, 9.5, -15.5], [10, 10, 10], rocketViolet),                  // massive armored purple shoulder
    B([-31, 19.6, -13], [6, 3, 6], ivoryBarnacle),                     // spiky shoulder ridge
  ] },
  rotBox('rocket_arm', 'claw_rocket', [-29.5, 10.5, -24], [10, 10, 13], [-14, 8, 0], rocketViolet),
  rotBox('rocket_wrist', 'claw_rocket', [-31.5, 8, -33], [9, 9, 6], [0, 8, 0], rocketDark),
  // Swollen royal-purple monster pincer palm with glowing rocket thruster exhaust ports on the rear!
  { name: 'rocket_palm', parent: 'claw_rocket', pivot: [-33, 8.5, -44], rot: [0, 8, 0], cubes: [
    B([-41, 2, -52], [16, 14, 16], rocketViolet),                      // giant swollen pincer palm
    B([-39.5, 16.1, -50], [13, 2, 12], rocketDark),                    // dorsal ridged crest
    B([-39.5, 0.2, -50], [13, 2, 12], rocketDark),                     // ventral ridge
    B([-42, 5, -49], [1, 7, 10], goldTrim),                            // armored side plate
    // Glowing orange-gold rocket thruster ports at the back of the palm (for ROCKET_CLAW!)
    B([-39, 6, -35.8], [4, 4, 2], thrusterGlow),
    B([-32, 6, -35.8], [4, 4, 2], thrusterGlow),
  ] },
  // Enormous extra-long curving lower serrated pincer blade
  rotBox('rocket_low', 'rocket_palm', [-33.5, 3.5, -58.5], [8, 5, 14], [-6, 4, 0], rocketViolet),
  rotBox('rocket_low_tip', 'rocket_low', [-32, 4.5, -69], [5, 4, 11], [-16, -16, 0], rocketDark),
  rotBox('rocket_tooth_l0', 'rocket_low', [-33.5, 6.8, -56], [3, 2, 3], [0, 0, 0], ivoryBarnacle),
  rotBox('rocket_tooth_l1', 'rocket_low', [-33.5, 6.8, -62], [3, 2, 3], [0, 0, 0], ivoryBarnacle),
  // Massive curving upper serrated pincer jaw opened menacingly wide!
  rotBox('rocket_up', 'rocket_palm', [-33.5, 14.5, -56.5], [7, 4, 13], [30, 4, 0], rocketViolet),
  rotBox('rocket_up_tip', 'rocket_up', [-32.5, 11.5, -66], [5, 3, 10], [-28, -12, 0], ivoryBarnacle),
];

module.exports = { kaiser_crab: { render: 'cutout', scale: 1.5, bones } };
