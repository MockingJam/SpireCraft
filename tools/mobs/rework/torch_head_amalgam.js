// Torch Head Amalgam (Glory Boss, issue #66) — rework 2026-12-19 (Round 2).
// STS2 identity: the Queen's towering crouching quadruped horror — a gnarled charred ash-wood trunk fused with scorched
// wrought-iron armor plates, embedded broken knight's shield, iron bindings & swaying chains, standing on four massive
// arched spider-root legs cleanly grounded at y=0; crowned by a horrific wrought-iron skull-cage brazier head roaring
// with layered green-gold eldritch flames and four asymmetric swaying branch-arms carrying caged green-fire lanterns.
//
// Bone tree (SCRIPTED auto-animated: body, head, leg_fl, leg_fr, leg_bl, leg_br, tent_0..5):
//   body (0, 15, 0)         gnarled twisted ash-wood core, recessed green furnace chest, fused iron plates & broken shield
//   ├─ head (0, 26, -1)     wrought-iron skull-cage brazier head (browed eyes + tooth-grate jaw), roaring layered flame plume
//   ├─ tent_0..3            4 asymmetric gnarled branch-arms each holding a wrought-iron caged green-fire brazier lantern
//   ├─ tent_4..5            dangling scorched iron chains hanging beneath the fused trunk
//   └─ leg_fl/fr/bl/br      4 planar-aligned crouching spider-root legs (arched femur, iron knee, heavy shin, 3-claw root foot y=0)
const { S, pat, glow, all, spots, stripes, shine, plate, B, rotBox } = require('../kit2');

// ---- Palette (charred ash-grey gnarled wood, scorched black wrought iron, weathered steel, eldritch green-gold fire)
const barkBase = S('#9e9e90', '#808074', '#646458', '#4c4c42', '#36362e');
const wood = pat(barkBase, all(
  stripes('#38382e', { period: 3, width: 1, axis: 'x', amount: 0.6 }),
  spots('#525246', { cell: 5, r: 1.6, seed: 7, amount: 0.55 }),
  shine(0.45, 0.3)
));
const charred = pat(S('#6e6e64', '#54544c', '#3e3e38', '#2a2a26'), all(
  stripes('#242420', { period: 3, width: 1, axis: 'x', amount: 0.65 }),
  spots('#6aa834', { cell: 7, r: 1.1, seed: 19, amount: 0.28 })
));
const iron = pat(S('#767a84', '#585c66', '#40444c', '#2a2c32', '#1a1c20'), all(
  plate({ rows: 0, rivet: true, shineAt: 0.3 }),
  spots('#48382c', { cell: 6, r: 1.5, seed: 31, amount: 0.35 })
));
const darkIron = pat(S('#50545e', '#3a3e46', '#26282e', '#16181c'), plate({ rows: 0, rivet: false, shineAt: 0.35 }));
const shieldMat = pat(S('#9276a4', '#705682', '#523c62', '#382646'), all(
  plate({ rows: 0, rivet: true, shineAt: 0.35 }),
  (f, x, y, w, h) => {
    if (f !== 'north' && f !== 'east' && f !== 'west') return 0;
    if (x === 0 || x === w - 1 || y === 0 || y === h - 1) return { color: '#dfb852', t: 0.88 };
    return 0;
  }
));
const fireCore = glow(S('#ffffff', '#f6ffc8', '#d4ff68', '#9ae834'));
const fireMid = glow(S('#ecffa0', '#bcf44c', '#7ad026', '#4a9814'));
const fireOuter = glow(S('#bcf454', '#7ed42c', '#4a9c18', '#2a640c'));
const ember = glow(S('#f4ffc0', '#b4f044', '#68b820'));

// Helper: detailed wrought-iron caged green-fire brazier lantern (ZERO coplanar overlaps!)
function lantern(name, parent, c, rot = [0, 0, 0], scaleBig = false) {
  const [cx, cy, cz] = c;
  const bw = scaleBig ? 6 : 5;
  const fw = scaleBig ? 4 : 3;
  const fh = scaleBig ? 5 : 4;
  const hw = bw / 2;
  return [
    {
      name, parent, pivot: c, rot,
      cubes: [
        B([cx - 1.5, cy - 2.6, cz - 1.5], [3, 2, 3], darkIron),
        B([cx - hw, cy - 1.2, cz - hw], [bw, 1, bw], iron),
        B([cx - hw, cy + fh - 0.6, cz - hw], [bw, 1, bw], iron, {
          mask: (f, x, y, w, h) => !(f === 'up' || f === 'down') || x === 0 || x === w - 1 || y === 0 || y === h - 1,
        }),
        B([cx - hw + 0.15, cy - 0.5, cz - hw + 0.15], [1, fh + 1, 1], darkIron),
        B([cx + hw - 1.15, cy - 0.5, cz - hw + 0.15], [1, fh + 1, 1], darkIron),
        B([cx - hw + 0.15, cy - 0.5, cz + hw - 1.15], [1, fh + 1, 1], darkIron),
        B([cx + hw - 1.15, cy - 0.5, cz + hw - 1.15], [1, fh + 1, 1], darkIron),
        B([cx - fw / 2, cy - 0.3, cz - fw / 2], [fw, fh, fw], fireCore),
        B([cx - 1, cy + fh - 0.8, cz - 1], [2, 3, 2], fireMid),
      ],
    },
    rotBox(name + '_fl1', name, [cx - 0.9, cy + fh + 1.5, cz - 0.4], [1, 3, 1], [12, 0, -18], fireOuter),
    rotBox(name + '_fl2', name, [cx + 0.9, cy + fh + 1.9, cz + 0.5], [1, 4, 1], [-14, 0, 16], fireMid),
  ];
}

// Helper: exact planar-aligned crouching spider-root leg grounded at y = 0.00!
// `leg_*` has rot=[0,0,0] so SpireMobModel's xRot stride swings forward/back cleanly.
// Child `leg_*_dir` rotates pure yaw around the hip so femur/knee/shin/foot lie in one exact radial plane!
function spiderLeg(name, sx, sz) {
  const hx = sx * 4.6, hz = sz * 2.8;
  // Yaw so local +sx*X points radially outward along (sx, sz*0.72)
  const yaw = sx * sz * -35;
  const kx = hx + sx * 7.6;  // knee radial X in yawed local frame
  const ky = 18.6;
  const fx = hx + sx * 11.4; // foot radial X in yawed local frame
  return [
    {
      name, parent: 'body', pivot: [hx, 14.5, hz],
      cubes: [
        // gnarled hip root knot embedded into torso (staggered Y so 0 coplanar with iron girdle!)
        B([hx - 2, 12.6, hz - 2], [4, 4, 4], charred),
      ],
    },
    {
      name: name + '_dir', parent: name, pivot: [hx, 14.5, hz], rot: [0, yaw, 0],
      cubes: [],
    },
    // arched upper femur rising cleanly from hip (hx,14.5) to knee (kx,18.6) (depth 4 -> tapers to shin depth 3, 0 Z-fighting!)
    rotBox(name + '_femur', name + '_dir', [(hx + kx) / 2, 16.6, hz], [9, 3, 4], [0, 0, sx * -28], wood),
    // secondary root tendon bracing underside of femur
    rotBox(name + '_tendon', name + '_dir', [(hx + kx) / 2, 14.6, hz], [7, 2, 2], [0, 0, sx * -34], charred),
    // riveted iron knee cap & gnarled elbow knot dead-center at (kx, ky, hz)
    rotBox(name + '_knee', name + '_dir', [kx, ky, hz], [4, 4, 5], [0, 0, sx * 14], iron),
    // heavy downward-sloping shin from (kx, 18.6) to (fx, 1.8) — exact planar slope atan2(3.8, 16.8) ≈ 12.7°!
    rotBox(name + '_shin', name + '_dir', [(kx + fx) / 2, 10.2, hz], [3, 18, 3], [0, 0, sx * -13], wood),
    // scorched iron ankle shackle wrapping lower shin cleanly
    rotBox(name + '_cuff', name + '_dir', [fx - sx * 0.9, 5.2, hz], [4, 2, 4], [0, 0, sx * -13], darkIron),
    // splayed 3-clawed root foot: wide ankle hub lifted 0.4 px above ground while 3 root talons plant flat at y = 0.00!
    {
      name: name + '_foot', parent: name + '_dir', pivot: [fx, 2, hz],
      cubes: [
        B([fx - 2.0, 0.4, hz - 2.0], [4, 3, 4], charred),
        // outer front claw (extends outward along local +sx*X)
        B([fx + (sx > 0 ? 1.2 : -4.2), 0.0, hz - 1.0], [3, 2, 2], wood),
        // flanking splayed root claws on -Z and +Z sides
        B([fx - 1.0, 0.0, hz - 3.6], [2, 2, 2], wood),
        B([fx - 1.0, 0.0, hz + 1.6], [2, 2, 2], wood),
      ],
    },
  ];
}

// Helper: asymmetric gnarled branch-arm (`tent_i`) carrying a caged iron green-fire brazier
function torchArm(idx, rootPos, midPos, tipPos, r1, r2, lanternRot, bigLantern = false) {
  const n = 'tent_' + idx;
  return [
    {
      name: n, parent: 'body', pivot: rootPos,
      cubes: [
        B([rootPos[0] - 1.5, rootPos[1] - 1.5, rootPos[2] - 1.5], [3, 3, 3], charred),
      ],
    },
    rotBox(n + '_seg1', n, [(rootPos[0] + midPos[0]) / 2, (rootPos[1] + midPos[1]) / 2, (rootPos[2] + midPos[2]) / 2], [7, 3, 3], r1, wood),
    rotBox(n + '_iron', n, midPos, [3, 3, 3], r1, darkIron),
    rotBox(n + '_seg2', n, [(midPos[0] + tipPos[0]) / 2, (midPos[1] + tipPos[1]) / 2, (midPos[2] + tipPos[2]) / 2], [2, 6, 2], r2, charred),
    ...lantern('lantern_' + idx, n, tipPos, lanternRot, bigLantern),
  ];
}

const bones = [
  // ---- BODY: massive gnarled twisted trunk fused with scorched iron armor, glowing furnace chest & broken shield
  {
    name: 'body', pivot: [0, 15, 0],
    cubes: [
      // inner glowing green furnace heart visible between twisted gnarled ribs
      B([-2.8, 13.5, -3.5], [6, 9, 6], ember),
      // thick gnarled central ash-wood spine & rear trunk
      B([-4.5, 11.0, -1.8], [9, 13, 6], wood),
      // asymmetric hulking upper chest & shoulder root masses (staggered Y so ZERO coplanar with hips!)
      B([-6.2, 16.7, -3.6], [4, 7, 7], charred),
      B([2.2, 15.6, -3.6], [4, 8, 7], charred),
      // lower pelvic root bundle & hanging underside root knots + dripping ember slag
      B([-4.0, 9.4, -2.8], [8, 3, 6], charred),
      B([-2.2, 7.6, -1.5], [2, 3, 2], wood),
      B([0.6, 8.4, 0.8], [2, 3, 2], wood),
      B([-0.5, 7.8, -2.6], [1, 2, 1], fireMid),
      // scorched riveted iron girdle band clamping the amalgam torso
      B([-5.4, 12.2, -4.1], [11, 2, 9], iron),
      // heavy forged neck base socket
      B([-3.2, 23.2, -3.2], [6, 3, 6], darkIron),
    ],
  },
  // twisted diagonal root ribs framing the glowing furnace chest
  rotBox('rib_fl', 'body', [-2.8, 17.8, -4.0], [2, 7, 2], [6, 0, 16], wood),
  rotBox('rib_fr', 'body', [2.8, 17.8, -4.0], [2, 7, 2], [6, 0, -16], wood),
  rotBox('rib_c', 'body', [0.0, 15.0, -4.2], [5, 2, 1], [-8, 0, 10], charred),
  rotBox('rib_hi', 'body', [0.0, 20.6, -4.1], [6, 2, 1], [10, 0, -8], wood),
  // gnarled hunchback spine ridge curving up behind the neck
  rotBox('hump_back', 'body', [0, 21.5, 4.2], [7, 7, 4], [20, 0, 0], wood),
  // fused battered knight's pauldron on right shoulder (asymmetric horror!)
  rotBox('fused_pauldron', 'body', [6.2, 22.8, -1.2], [5, 5, 6], [10, -12, 24], iron),
  rotBox('pauldron_spike', 'fused_pauldron', [7.6, 26.0, -1.2], [1, 3, 1], [0, 0, 32], darkIron),
  // embedded cracked Queen's-guard heater shield half-swallowed into upper left chest/shoulder!
  rotBox('fused_shield', 'body', [-5.8, 20.0, -3.6], [2, 7, 6], [10, 34, -14], shieldMat),
  // embedded broken iron blade jutting out of upper back
  rotBox('broken_blade', 'body', [3.2, 23.8, 4.6], [1, 7, 2], [-34, 12, 22], iron),

  // ---- HEAD: horrific wrought-iron skull-cage brazier crown + roaring layered green-gold flame plume!
  {
    name: 'head', parent: 'body', pivot: [0, 26.0, -1.0],
    cubes: [
      // forged iron brazier base dish
      B([-4.5, 25.6, -5.5], [9, 2, 9], iron),
      // dark iron upper crown ring (hollow top via mask so flames roar out!)
      B([-4.5, 33.4, -5.5], [9, 2, 9], iron, {
        mask: (f, x, y, w, h) => !(f === 'up' || f === 'down') || x <= 1 || x >= w - 2 || y <= 1 || y >= h - 2,
      }),
      // 4 sturdy wrought-iron corner pillars of the skull-cage
      B([-4.2, 27.2, -5.2], [1, 7, 1], darkIron),
      B([3.2, 27.2, -5.2], [1, 7, 1], darkIron),
      B([-4.2, 27.2, 2.2], [1, 7, 1], darkIron),
      B([3.2, 27.2, 2.2], [1, 7, 1], darkIron),
      // ominous iron skull-cage face: overhanging brow visor + nose bridge + 3 grim furnace jaw-grate teeth!
      B([-3.6, 31.8, -5.6], [7, 1, 1], darkIron),
      B([-1.0, 29.6, -5.7], [2, 3, 1], darkIron),
      B([-3.6, 28.8, -5.6], [7, 1, 1], darkIron),
      B([-2.6, 27.2, -5.35], [1, 2, 1], iron),
      B([-0.5, 27.2, -5.35], [1, 2, 1], iron),
      B([1.6, 27.2, -5.35], [1, 2, 1], iron),
      // blazing roaring green-gold furnace heart inside the iron skull-cage!
      B([-3.0, 27.0, -4.0], [6, 7, 6], fireCore),
      // central leaping flame spire rising boldly above the iron crown
      B([-2.0, 33.6, -3.0], [4, 5, 4], fireMid),
      B([-1.0, 38.0, -2.0], [2, 4, 2], fireCore),
    ],
  },
  // jagged flared iron brazier crown spikes around the head cage
  rotBox('head_fin_l', 'head', [-4.8, 35.6, -1.0], [1, 4, 3], [0, 0, -28], darkIron),
  rotBox('head_fin_r', 'head', [4.8, 35.6, -1.0], [1, 4, 3], [0, 0, 28], darkIron),
  rotBox('head_fin_f', 'head', [0.0, 35.8, -5.6], [3, 4, 1], [28, 0, 0], darkIron),
  rotBox('head_fin_b', 'head', [0.0, 35.6, 3.6], [3, 4, 1], [-28, 0, 0], darkIron),
  // dynamic tilted roaring outer flame tongues bursting from the brazier head
  rotBox('head_flame_l', 'head', [-2.6, 37.6, -1.5], [2, 5, 2], [10, 0, -24], fireOuter),
  rotBox('head_flame_r', 'head', [2.6, 38.4, -0.5], [2, 6, 2], [-12, 0, 22], fireMid),
  rotBox('head_flame_f', 'head', [-0.4, 37.2, -3.4], [2, 4, 2], [24, 0, -8], fireOuter),
  rotBox('head_flame_b', 'head', [0.8, 39.2, 1.0], [2, 5, 2], [-20, 0, 10], fireOuter),

  // ---- 4 ASYMMETRIC SWAYING BRANCH-ARMS ENDING IN CAGED GREEN-FIRE LANTERNS (`tent_0..3`)
  ...torchArm(0, [-5.6, 21.5, -1.5], [-10.5, 24.5, -2.5], [-12.5, 30.2, -3.2], [6, 10, -28], [8, 0, -16], [6, 0, -12], true),
  ...torchArm(1, [5.6, 20.5, -1.0], [10.8, 23.2, -2.2], [13.0, 28.8, -3.0], [-4, -12, 26], [6, 0, 18], [4, 0, 14], true),
  ...torchArm(2, [-4.8, 20.0, 3.0], [-8.8, 24.5, 5.5], [-10.2, 30.8, 6.8], [-18, -24, -32], [-14, 0, -12], [-12, 0, -10], false),
  ...torchArm(3, [5.4, 16.5, -2.5], [9.5, 17.5, -5.8], [11.2, 22.0, -7.8], [20, -34, 14], [18, 0, 10], [14, 0, 8], false),

  // ---- DANGLING BROKEN IRON CHAINS (`tent_4`, `tent_5` sway gently under torso; overlapping links -> 0 Z-fighting!)
  {
    name: 'tent_4', parent: 'body', pivot: [-4.6, 12.2, -3.8], rot: [8, 0, -6],
    cubes: [
      B([-5.1, 8.6, -4.3], [1, 4, 1], darkIron),
      B([-5.5, 6.2, -4.0], [2, 3, 1], iron),
      B([-5.1, 4.4, -4.3], [1, 2, 1], darkIron),
    ],
  },
  {
    name: 'tent_5', parent: 'body', pivot: [4.6, 12.2, -3.5], rot: [10, 0, 8],
    cubes: [
      B([4.1, 8.2, -4.0], [1, 4, 1], darkIron),
      B([3.7, 5.6, -3.7], [2, 3, 1], iron),
    ],
  },

  // ---- 4 CROUCHING ARCHED SPIDER-ROOT LEGS (grounded flat at y = 0.00!)
  ...spiderLeg('leg_fl', -1, -1),
  ...spiderLeg('leg_fr', 1, -1),
  ...spiderLeg('leg_bl', -1, 1),
  ...spiderLeg('leg_br', 1, 1),
];

module.exports = { torch_head_amalgam: { render: 'cutout', glow: true, scale: 0.75, bones } };
