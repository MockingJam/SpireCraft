// Entomancer (Act 2 Hive Elite — #65 rework)
// STS2 art: upright agile hive-mage in a fitted dark forest-green chitin undersuit and armored dark boots; crowned
// by a towering sculpted yellow-gold chitinous carapace hood covered in bold ebony hive-leopard spots with curved
// mandible cheek-guards and glowing amber eyes peeking from deep hood shadow; overlapping spotted elytra carapace
// plates draping into a flowing ragged spotted cloak; asymmetrical massive three-clawed spotted chitin hive-pincer
// on the left arm (raises to summon bees); right arm gripping a long dark-wood staff topped with a 3D glowing
// golden solar sun-wheel head.
//
// Required bones (SpireMobModel.entomancer): body, head, arm_l, arm_r, leg_l, leg_r, cloak, spear.
// Render: cutout + glow (FLAG @eb-verifier to enable glow=true on SpireMobRenderer.ENTOMANCER!). Grounded at yMin = 0.
const { S, pat, glow, all, spots, stripes, shine, plate, folds, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

const carapaceSpot = all(
  spots('#22180c', { cell: 5, r: 1.45, seed: 11, amount: 0.92 }),
  spots('#5a3e14', { cell: 7, r: 1.8, seed: 23, amount: 0.45 }),
  shine(0.75, 0.3)
);
const hoodMat = pat(S('#fff488', '#f6da4a', '#deb82c', '#ba941e', '#8e6e14'), carapaceSpot);
const cloakMat = pat(S('#fff07c', '#f2d244', '#d8b028', '#b48c1c', '#886612'), all(
  spots('#22180c', { cell: 5, r: 1.45, seed: 17, amount: 0.9 }),
  folds(4),
  shine(0.55)
));
const suitMat = pat(S('#6a8252', '#526a3e', '#3e5230', '#2c3c22', '#1e2a16'), all(
  stripes('#2a3a20', { period: 4, width: 1, axis: 'y', amount: 0.5 }),
  shine(0.55, 0.32)
));
const bootMat = pat(S('#424a32', '#303824', '#22281a', '#161a10'), plate({ rim: true, rivet: false }));
const bronzeMat = pat(S('#e2b85a', '#c2943c', '#987028', '#6e4e18'), plate({ rim: true, rivet: false }));
const clawTip = pat(S('#483828', '#302418', '#1e160e', '#100c08'), shine(0.8, 0.3));
const skinMat = S('#f0ccb0', '#daa888', '#be886a', '#9c6a50');
const shadowFace = S('#2a1e16', '#1c140e', '#120c08');
const eyeGlow = glow(S('#fff8b0', '#ffda48', '#f0a418'));
const shaftMat = pat(S('#6c5036', '#523c26', '#3c2a1a', '#281c10'), stripes('#302014', { period: 5, width: 1, axis: 'y', amount: 0.55 }));
const sunGold = glow(pat(S('#fffad0', '#ffe470', '#f6c238', '#d8981c'), shine(1.0, 0.35)));
const wingMembrane = pat(S('#f0d884', '#d4b458', '#b08e38', '#866824'), shine(0.85, 0.4));

// Deep shadow on upper face beneath hood brow, clean nose bridge & firm mouth below
const faceDetail = (x, y) => {
  if (y <= 2) return '#18110c';
  if (y === 3 && (x === 0 || x === 5)) return '#18110c';
  if (y === 5 && x >= 2 && x <= 3) return '#b0785c';
  return null;
};

const bones = [
  // ---- Upright lean athletic hive-mage torso ----
  { name: 'body', pivot: [0, 15, 0], cubes: [
    // armored pelvis wider than thighs (x=-4.5..+4.5 vs legs -4.0..+4.0) -> ZERO coplanar overlap
    B([-4.5, 14, -2.5], [9, 4, 5], suitMat),
    B([-4.8, 17, -2.9], [10, 2, 6], bronzeMat),
    B([-3.5, 18.5, -2.2], [7, 5, 4], suitMat),
    B([-4.5, 22.8, -3], [9, 7, 6], suitMat),
    B([-5, 28.2, -3.2], [10, 3, 6], hoodMat),
    B([-1.5, 30.8, -1.5], [3, 2, 3], skinMat),
  ] },
  // Sculpted angled wasp-chitin shoulder pauldrons (depth 7 > chest depth 6 -> ZERO coplanar overlap)
  rotBox('pauldron_l', 'body', [-6.2, 29.2, 0], [4, 4, 7], [0, 0, -18], hoodMat),
  rotBox('pauldron_r', 'body', [6.2, 29.2, 0], [4, 4, 7], [0, 0, 18], hoodMat),
  // Buzzing chitinous wing-crests tucked behind shoulder blades
  rotBox('winglet_l', 'body', [-4, 28.5, 4.4], [3, 7, 1], [24, -28, -22], wingMembrane),
  rotBox('winglet_r', 'body', [4, 28.5, 4.4], [3, 7, 1], [24, 28, 22], wingMembrane),

  // ---- Head: mysterious shadowed face + distinct piercing glowing amber eyes + sleek swept carapace hood ----
  { name: 'head', parent: 'body', pivot: [0, 32, 0], cubes: [
    B([-3, 32, -3], [6, 6, 6], skinMat, { detail: { north: faceDetail } }),
    // two distinct crisp glowing golden eyes separated by a dark 2px bridge!
    B([-2.2, 35.1, -3.3], [1, 1, 1], eyeGlow),
    B([1.2, 35.1, -3.3], [1, 1, 1], eyeGlow),
    // dark inner hood recess
    B([-3.5, 32.5, -2.1], [7, 7, 6], shadowFace),
  ] },
  // Swept-back predatory wasp-carapace hood (sleek continuous flow, no awkward turret stack)
  rotBox('hood_back', 'head', [0, 37.5, 3.2], [8, 10, 3], [-16, 0, 0], hoodMat),
  rotBox('hood_l', 'head', [-4.1, 36.8, 0], [2, 10, 8], [0, 0, -10], hoodMat),
  rotBox('hood_r', 'head', [4.1, 36.8, 0], [2, 10, 8], [0, 0, 10], hoodMat),
  rotBox('hood_brow', 'head', [0, 40.0, -1.6], [8, 3, 7], [14, 0, 0], hoodMat),
  // Sweeping backward carapace crest ridge
  rotBox('hood_crest', 'head', [0, 42.2, 1.5], [6, 4, 9], [-24, 0, 0], hoodMat),
  rotBox('hood_tail', 'head', [0, 43.8, 4.8], [4, 3, 6], [-42, 0, 0], hoodMat),
  // Curved chitinous mandible cheek-guards
  rotBox('cheek_l', 'head', [-3.3, 33.2, -3.4], [1, 4, 2], [22, 12, 16], bronzeMat),
  rotBox('cheek_r', 'head', [3.3, 33.2, -3.4], [1, 4, 2], [22, -12, -16], bronzeMat),

  // ---- Cloak: layered spotted carapace elytra + trailing ragged spotted hive-mantle ----
  { name: 'cloak', parent: 'body', pivot: [0, 29, 3.2], rot: [12, 0, 0], cubes: [
    B([-5.5, 10, 3.2], [11, 19, 1], cloakMat, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, 19)(f, x, y, w, h) }),
  ] },
  rotBox('elytron_l', 'cloak', [-3.2, 23, 4.5], [5, 13, 2], [6, -10, -8], hoodMat),
  rotBox('elytron_r', 'cloak', [3.2, 23, 4.5], [5, 13, 2], [6, 10, 8], hoodMat),

  // ---- Left Arm: MASSIVE asymmetrical three-clawed spotted chitinous hive-pincer ----
  { name: 'arm_l', parent: 'body', pivot: [-5.8, 28, 0], rot: [12, 0, 10], cubes: [
    B([-7.8, 21.5, -1.8], [4, 7, 4], suitMat),
    B([-8.6, 14.5, -3.2], [5, 8, 6], hoodMat),
    B([-9.3, 13.8, -3.8], [6, 3, 7], hoodMat),
  ] },
  rotBox('claw_l0', 'arm_l', [-7.4, 10.6, -3.2], [2, 5, 2], [20, 0, -14], hoodMat),
  rotBox('claw_l0t', 'claw_l0', [-7.8, 7.6, -4.1], [1, 3, 2], [26, 0, -10], clawTip),
  rotBox('claw_l1', 'arm_l', [-7.0, 10.2, -0.4], [2, 6, 2], [12, 0, -8], hoodMat),
  rotBox('claw_l1t', 'claw_l1', [-7.4, 6.8, -1.1], [1, 4, 2], [24, 0, -6], clawTip),
  rotBox('claw_l2', 'arm_l', [-7.4, 10.8, 2.2], [2, 5, 2], [-10, 0, -14], hoodMat),
  rotBox('claw_l2t', 'claw_l2', [-7.8, 7.8, 2.4], [1, 3, 2], [-18, 0, -10], clawTip),

  // ---- Right Arm + Tall Golden Solar Hive-Spear (angled slightly outward for crisp silhouette separation!) ----
  { name: 'arm_r', parent: 'body', pivot: [5.8, 28, 0], rot: [14, 0, -10], cubes: [
    B([4.4, 21, -1.5], [3, 7, 3], suitMat),
    B([4.2, 14.8, -1.8], [3, 7, 4], suitMat),
    B([3.9, 15.8, -2.1], [4, 3, 4], bronzeMat),
    B([4.5, 12.8, -1.5], [3, 3, 3], skinMat),
  ] },
  // Solar Hive-Spear (cleanly non-coplanar 3D sun-wheel: horizontal bars width 2, vertical bars width 1!)
  { name: 'spear', parent: 'arm_r', pivot: [6.2, 14, -0.5], rot: [58, -10, 6], cubes: [
    B([5.7, -2, -1], [1, 33, 1], shaftMat),
    B([5.2, -3.5, -1.5], [2, 3, 2], bronzeMat),
    B([4.7, 29.8, -2], [3, 2, 3], bronzeMat),
    // horizontal top/bottom arcs (width 2: x=5.2..7.2)
    B([5.2, 31.5, -3], [2, 2, 5], sunGold),
    B([5.2, 37.5, -3], [2, 2, 5], sunGold),
    // vertical front/back arcs (width 1 + inflate 0.25 -> x=5.45..6.95, NEVER coplanar with x=5.2..7.2!)
    B([5.7, 33, -4.5], [1, 5, 2], sunGold, { inflate: 0.25 }),
    B([5.7, 33, 1.5], [1, 5, 2], sunGold, { inflate: 0.25 }),
    // glowing solar core gem
    B([5.7, 34.5, -1.5], [1, 2, 2], sunGold),
  ] },
  // Radiating solar sun-spikes around the golden wheel
  rotBox('sun_sp0', 'spear', [6.2, 41.2, -0.5], [1, 4, 2], [0, 0, 0], sunGold),
  rotBox('sun_sp1', 'spear', [6.2, 39.2, -4.6], [1, 4, 1], [45, 0, 0], sunGold),
  rotBox('sun_sp2', 'spear', [6.2, 39.2, 3.6], [1, 4, 1], [-45, 0, 0], sunGold),
  rotBox('sun_sp3', 'spear', [6.2, 35.5, -6.2], [1, 2, 4], [0, 0, 0], sunGold),
  rotBox('sun_sp4', 'spear', [6.2, 35.5, 5.2], [1, 2, 4], [0, 0, 0], sunGold),
  rotBox('sun_sp5', 'spear', [6.2, 31.8, -4.6], [1, 4, 1], [135, 0, 0], sunGold),
  rotBox('sun_sp6', 'spear', [6.2, 31.8, 3.6], [1, 4, 1], [-135, 0, 0], sunGold),

  // ---- Articulated Agile Legs & Armored Boots (grounded at y = 0) ----
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => {
    const lx = s * 2.1;
    return {
      name: n, parent: 'body', pivot: [lx, 14.5, 0],
      cubes: [
        B([lx - 1.9, 7.5, -2], [4, 8, 4], suitMat),
        B([lx - 1.5, 6.8, -2.5], [3, 2, 1], bronzeMat, { inflate: 0.1 }),
        B([lx - 1.5, 1.8, -1.7], [3, 6, 3], bootMat),
        B([lx - 1.9, 0, -3.2], [4, 2, 5], bootMat),
      ],
    };
  }),
];

module.exports = { entomancer: { render: 'cutout', glow: true, scale: 1.15, bones } };
