// Skulking Colony (Act 1 Underdocks Elite — #65 rework)
// STS2 art: massive asymmetrical living reef-coral colossus — encrusted rust-red staghorn branching coral forming
// limbs, flanks, and sweeping dorsal branches fused with translucent icy lilac-blue knobby sea-coral clusters across
// the hulking shoulder, chest shelves, and smasher gauntlet; deep shadowed reef-shell recesses hiding multiple
// glowing eerie cyan colony eyes inside the organic coral chest cavity; encrusted pale barnacles; and an iconic
// porous bleached bone-coral chimney tube head rising from a jagged coral collar.
//
// SCRIPTED bones: body (root), head, arm_l, arm_r, leg_l, leg_r.
// Render: translucent + glow (auto-detected). Grounded at yMin = 0.
const { S, pat, glow, all, spots, shine, B, rotBox } = require('../kit2');
const { horn, jelly } = require('./helpers');

const coralRed = pat(
  S('#f89680', '#e06e5c', '#c04e42', '#9a3832', '#742624', '#501818'),
  all(spots('#5a1c1a', { cell: 4, r: 1.35, seed: 21, amount: 0.72 }), shine(0.65, 0.3))
);
const coralRedDark = pat(
  S('#c65648', '#a23e36', '#7e2c28', '#5c1e1c'),
  spots('#401212', { cell: 4, r: 1.3, seed: 9, amount: 0.7 })
);
const coralBlue = pat(
  jelly(222, '#f2f6ff', '#ccdcf8', '#a2bcee', '#7c98d8', '#5a74b8'),
  all(spots('#6880c4', { cell: 5, r: 1.5, seed: 14, amount: 0.55 }), shine(0.85, 0.35))
);
const coralBlueSolid = pat(
  S('#eaf0ff', '#c2d4f4', '#98b2e6', '#728ecc', '#526ca8'),
  all(spots('#5a74b4', { cell: 5, r: 1.5, seed: 17, amount: 0.55 }), shine(0.8, 0.35))
);
const boneCoral = pat(
  S('#fffcf4', '#eee6d6', '#d6ccb8', '#b8ae9a', '#968c78'),
  all(spots('#867c68', { cell: 4, r: 1.2, seed: 33, amount: 0.55 }), shine(0.7, 0.3))
);
const recessDark = S('#181420', '#100c16', '#08060c');
const colonyEye = glow(S('#e8fff6', '#78ffe0', '#28d8b8'));

const bones = [
  // ---- Asymmetrical Encrusted Living Reef-Coral Torso ----
  { name: 'body', pivot: [0, 16, 0], cubes: [
    // heavy rust-red coral pelvis & reef hips
    B([-6, 12, -4], [12, 6, 8], coralRed),
    // tapered reef waist
    B([-5, 17.4, -3.5], [10, 5, 7], coralRedDark),
    // deep dark shadowed shell-recess interior across upper chest
    B([-5.2, 21.8, -3.8], [10, 8, 7], recessDark),
    // hidden eerie glowing colony eyes peering from deep inside the dark chest shell hollow!
    B([-3.0, 25.4, -4.1], [2, 1, 1], colonyEye),
    B([0.6, 26.2, -4.1], [2, 1, 1], colonyEye),
    B([-0.8, 23.4, -4.1], [1, 1, 1], colonyEye),
    B([2.6, 23.8, -4.1], [1, 1, 1], colonyEye),
    // thick solid rust-red back & left reef frame (z=-2.5..+4.5)
    B([-6.8, 21.2, -2.5], [13, 9, 7], coralRed),
    // upper bleached bone-coral & barnacle collar ridge
    B([-4.8, 29.2, -3], [10, 3, 7], boneCoral),
  ] },
  // Sculpted angled overlapping coral reef shelves framing the dark chest cavity organically (NO flat split box!)
  rotBox('shelf_r1', 'body', [4.2, 26.5, -4.4], [6, 7, 4], [8, -16, 12], coralBlue),
  rotBox('shelf_r2', 'body', [5.6, 22.8, -3.6], [5, 5, 5], [-10, -12, -8], coralBlueSolid),
  rotBox('shelf_l1', 'body', [-5.4, 25.8, -4.2], [4, 7, 4], [10, 18, -14], coralRed),
  rotBox('shelf_low', 'body', [0.2, 21.4, -4.8], [9, 3, 3], [-16, 4, -6], coralRedDark),
  rotBox('shelf_back', 'body', [2.8, 26.5, 4.6], [7, 8, 4], [-10, 14, 10], coralBlue),

  // Lush branching staghorn coral spires sprouting dramatically from shoulders & back!
  ...horn('stag_l', 'body', [-6.2, 29.8, 0.5], [[6, 3, -12, -28], [5, 2, -16, -24], [4, 1, -12, -18]], coralRed),
  ...horn('stag_l2', 'body', [-4.2, 30.2, 3.2], [[5, 2, -30, -16], [4, 1, -24, -18]], coralRed),
  ...horn('stag_r', 'body', [6.2, 30.4, 1.0], [[6, 3, -14, 30], [5, 2, -18, 24], [4, 1, -14, 16]], coralBlueSolid),
  ...horn('stag_r2', 'body', [4.5, 30.0, 3.4], [[5, 2, -34, 18], [4, 1, -24, 14]], coralBlueSolid),
  ...horn('stag_b', 'body', [0.8, 30.2, 3.8], [[6, 3, -38, 8], [5, 2, -28, 12], [4, 1, -20, 14]], coralRed),
  // Encrusted barnacle clusters
  rotBox('barn_1', 'body', [5.2, 24.5, -5.8], [3, 3, 2], [12, -18, 10], boneCoral),
  rotBox('barn_2', 'body', [-5.8, 16.5, -4.5], [3, 3, 2], [-10, 22, -12], boneCoral),
  rotBox('barn_3', 'body', [4.5, 15.8, 4.3], [3, 3, 2], [15, 12, -8], boneCoral),
  rotBox('barn_4', 'body', [-3.8, 29.8, -3.8], [3, 2, 2], [18, 12, -16], boneCoral),

  // ---- Iconic Organic Bleached Bone-Coral Chimney Tube Head ----
  { name: 'head', parent: 'body', pivot: [0, 31.5, -0.5], rot: [8, 0, -6], cubes: [
    // flared encrusted bone-coral collar
    B([-3.5, 31.0, -3.2], [7, 3, 6], boneCoral),
    // tapered porous bone-coral chimney column
    B([-2.5, 33.6, -2.5], [5, 9, 5], boneCoral),
    // narrow jagged dark vertical reef-slit recess on front of bone chimney (less boxy, more eerie!)
    B([-1.5, 36.4, -2.8], [3, 4, 1], recessDark),
    B([-1.0, 38.6, -3.1], [1, 1, 1], colonyEye),
    B([0.4, 37.2, -3.1], [1, 1, 1], colonyEye),
    // dark hollow chimney crown
    B([-2, 42.2, -2], [4, 2, 4], recessDark),
  ] },
  // Jagged organic bone-coral rim shards & polyp horns ringing the chimney crown (width 4 < chimney 5 -> ZERO coplanar!)
  rotBox('rim_f', 'head', [0, 42.8, -2.8], [4, 3, 1], [18, 0, 0], boneCoral),
  rotBox('rim_b', 'head', [0, 43.2, 2.8], [4, 4, 1], [-16, 0, 0], boneCoral),
  rotBox('rim_l', 'head', [-2.8, 43.0, 0], [1, 4, 4], [0, 0, -18], coralRed),
  rotBox('rim_r', 'head', [2.8, 42.6, 0], [1, 3, 4], [0, 0, 18], coralBlueSolid),

  // ---- Left Arm: Huge Rust-Red Branching Coral Arm with 3 Long Staghorn Claw-Fingers ----
  { name: 'arm_l', parent: 'body', pivot: [-7.8, 28, 0], rot: [12, 0, 14], cubes: [
    B([-11.2, 24.5, -3.2], [5, 6, 6], coralRed),
    B([-10.6, 17.5, -2.5], [4, 8, 5], coralRedDark),
    B([-11.5, 10.5, -3], [5, 8, 6], coralBlue),
  ] },
  rotBox('lclaw_0', 'arm_l', [-9.8, 7.6, -2.8], [2, 6, 2], [18, 0, -14], coralBlueSolid),
  rotBox('lclaw_1', 'arm_l', [-9.2, 7.0, 0], [2, 7, 2], [6, 0, -8], coralRed),
  rotBox('lclaw_2', 'arm_l', [-9.8, 7.8, 2.5], [2, 5, 2], [-16, 0, -16], coralBlueSolid),
  rotBox('lspike', 'arm_l', [-12.2, 20.5, 1.5], [2, 5, 2], [-15, 0, -45], coralRed),

  // ---- Right Arm: Massive Icy Translucent Coral-Crab Smasher Arm with Red Staghorn Tines ----
  { name: 'arm_r', parent: 'body', pivot: [7.8, 28, 0], rot: [14, 0, -14], cubes: [
    B([6.2, 24.5, -3.5], [6, 7, 7], coralBlue),
    B([6.8, 17.5, -2.5], [4, 8, 5], coralBlueSolid),
    B([6.4, 9.8, -3.5], [6, 9, 7], coralRed),
    B([9.8, 12.2, -3.8], [3, 4, 3], boneCoral),
  ] },
  rotBox('rclaw_0', 'arm_r', [9.5, 6.8, -2.6], [2, 6, 2], [22, 0, 12], coralRed),
  rotBox('rclaw_1', 'arm_r', [9.2, 6.4, 0.2], [2, 7, 2], [8, 0, 6], coralRedDark),
  rotBox('rclaw_2', 'arm_r', [9.6, 7.2, 2.6], [2, 5, 2], [-14, 0, 14], coralBlueSolid),
  rotBox('rspike', 'arm_r', [12.8, 16.5, 1.2], [2, 5, 2], [-18, 0, 48], coralRed),

  // ---- Heavy Asymmetrical Coral Reef Legs (cleanly grounded at y = 0, ZERO toe Z-fighting!) ----
  { name: 'leg_l', parent: 'body', pivot: [-3.8, 13, 0], cubes: [
    B([-6.4, 6.5, -2.8], [5, 7, 5], coralRed),
    B([-6.0, 1.6, -2.5], [4, 6, 5], coralBlueSolid),
    B([-6.8, 0.15, -4.2], [6, 2, 7], coralBlueSolid),
    B([-6.6, 0, -5.8], [2, 1, 2], boneCoral),
    B([-3.4, 0, -5.8], [2, 1, 2], boneCoral),
  ] },
  { name: 'leg_r', parent: 'body', pivot: [3.8, 13, 0], cubes: [
    B([1.4, 6.5, -2.8], [5, 7, 5], coralBlueSolid),
    B([2.0, 1.6, -2.5], [4, 6, 5], coralRed),
    B([0.8, 0.15, -4.2], [6, 2, 7], coralRedDark),
    B([1.4, 0, -5.8], [2, 1, 2], boneCoral),
    B([4.6, 0, -5.8], [2, 1, 2], boneCoral),
  ] },
];

module.exports = { skulking_colony: { render: 'translucent', glow: true, scale: 1.2, bones } };
