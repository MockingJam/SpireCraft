// Decimillipede (Act 2 Hive Elite — #65 rework)
// STS2 art: massive armored segmented centipede/millipede — broad overlapping dark navy-indigo arched carapace
// plates with beveled steel-blue rim highlights over a warm ribbed honey-orange segmented belly; dense rows of
// articulated jointed orange-and-ebony centipede legs cleanly grounded at y = 0; rounded armored orange head seamlessly
// attached to thorax with fierce glowing amber eyes, sweeping curved antennae, and serrated pincer mandibles; and a
// matching rounded orange armored tail-head with defensive pincer cerci at the rear.
//
// SCRIPTED bones: body (root, anterior thorax), head (parent body), seg_1..6 (chained articulated body segments),
// tail (parent seg_6), leg_l0..3 / leg_r0..3 (animated scuttling pairs!) + secondary grounded leg pairs.
// Render: cutout + glow (auto-detected). Grounded cleanly at yMin = 0.
const { S, pat, glow, all, stripes, shine, plate, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

const carapaceM = pat(
  S('#7e92ce', '#5e72ae', '#465892', '#324072', '#222d54', '#161e3c'),
  all(plate({ rows: 4, rivet: false, rim: true, shineAt: 0.3 }), shine(0.8, 0.32))
);
const carapaceFlank = pat(
  S('#667ab8', '#4c609c', '#38487c', '#26325c', '#1a2242'),
  all(plate({ rim: true, rivet: false }), shine(0.65))
);
const orangeM = pat(
  S('#ffdaa8', '#f8b26e', '#e48c44', '#c26a2a', '#964c1a'),
  all(stripes('#a85822', { period: 3, width: 1, axis: 'y', amount: 0.5 }), shine(0.75, 0.3))
);
const orangeDark = pat(S('#dc8842', '#b86628', '#904a1a', '#6a3210'), shine(0.55));
const clawM = pat(S('#4e382c', '#34241c', '#201610', '#120c08'), shine(0.7));
const eyeGlow = glow(S('#fff8b0', '#ffd440', '#f09418'));

// Articulated 2-part jointed centipede leg cleanly touching y = 0 (distinct Z inflates -> ZERO coplanar Z-fighting!)
function centiLeg(name, parent, z, side, yAttach = 4.2, reach = 4.6) {
  const s = side < 0 ? -1 : 1;
  const x0 = s * reach;
  return {
    name, parent, pivot: [x0, yAttach, z], rot: [0, s * 8, 0],
    cubes: [
      // upper femur extending outward (inflate 0.14 so north/south clearly proud of tibia)
      B([s < 0 ? x0 - 3.6 : x0 - 0.4, yAttach - 0.9, z - 0.5], [4, 2, 1], orangeM, { inflate: 0.14 }),
      // bent knee + descending tibia reaching ground (inflate 0.05 so clearly proud of claw)
      B([s < 0 ? x0 - 4.5 : x0 + 2.5, 1.0, z - 0.5], [2, Math.max(2, Math.round(yAttach - 0.6)), 1], orangeDark, { inflate: 0.05 }),
      // pointed dark tarsus foot cleanly planted on y = 0
      B([s < 0 ? x0 - 4.8 : x0 + 3.8, 0, z - 0.5], [1, 2, 1], clawM),
    ],
  };
}

// One articulated armored centipede segment (alternating inflate 0.08 on even segments prevents adjacent coplanarity!)
function segmentBones(idx, zStart, yBase, legAnimIdx) {
  const name = 'seg_' + idx;
  const parent = idx === 1 ? 'body' : 'seg_' + (idx - 1);
  const wTop = idx === 6 ? 9 : 10;
  // Dramatic muscular dorsal centipede arch across mid-segments (5 -> 6 -> 7 -> 8 -> 7 -> 6 -> 5)
  const hPlate = [0, 6, 7, 8, 7, 6, 5][idx];
  const yTop = yBase + 3.0;
  const zMid = zStart + 2.5;
  const inf = idx % 2 === 0 ? 0.08 : 0;
  const out = [
    { name, parent, pivot: [0, yBase + 2.5, zStart], cubes: [
      B([-4, yBase, zStart + 0.3], [8, 3, 5], orangeM, inf ? { inflate: inf } : undefined),
      B([-wTop / 2, yTop, zStart - 0.3], [wTop, hPlate, 6], carapaceM, inf ? { inflate: inf } : undefined),
      B([-(wTop - 4) / 2, yTop + hPlate - 0.5, zStart + 0.4], [wTop - 4, 2, 4], carapaceM, inf ? { inflate: inf } : undefined),
    ] },
    rotBox(name + '_fl', name, [-(wTop / 2 + 0.6), yTop + 1.4, zMid], [2, 4, 5], [0, 0, 24], carapaceFlank),
    rotBox(name + '_fr', name, [wTop / 2 + 0.6, yTop + 1.4, zMid], [2, 4, 5], [0, 0, -24], carapaceFlank),
  ];
  if (legAnimIdx !== null) {
    out.push(centiLeg('leg_l' + legAnimIdx, name, zStart + 1.4, -1, yBase + 1.5, 4.4));
    out.push(centiLeg('leg_r' + legAnimIdx, name, zStart + 1.4, 1, yBase + 1.5, 4.4));
  } else {
    out.push(centiLeg(name + '_ll0', name, zStart + 1.4, -1, yBase + 1.5, 4.4));
    out.push(centiLeg(name + '_lr0', name, zStart + 1.4, 1, yBase + 1.5, 4.4));
  }
  out.push(centiLeg(name + '_ll1', name, zStart + 3.8, -1, yBase + 1.5, 4.4));
  out.push(centiLeg(name + '_lr1', name, zStart + 3.8, 1, yBase + 1.5, 4.4));
  return out;
}

const bones = [
  // ---- Root body: anterior armored thorax (inflate 0.08 clears seg_1 & head -> ZERO coplanar!) ----
  { name: 'body', pivot: [0, 5, -6], cubes: [
    B([-4, 2.5, -8.8], [8, 3, 6], orangeM, { inflate: 0.08 }),
    B([-4.5, 5.2, -9.2], [9, 5, 6], carapaceM, { inflate: 0.08 }),
    B([-2.5, 9.8, -8.5], [5, 2, 4], carapaceM, { inflate: 0.08 }),
  ] },
  rotBox('body_fl', 'body', [-5.2, 6.6, -6.2], [2, 4, 5], [0, 0, 24], carapaceFlank),
  rotBox('body_fr', 'body', [5.2, 6.6, -6.2], [2, 4, 5], [0, 0, -24], carapaceFlank),
  centiLeg('leg_l0', 'body', -7.2, -1, 3.8, 4.3),
  centiLeg('leg_r0', 'body', -7.2, 1, 3.8, 4.3),
  centiLeg('body_ll1', 'body', -4.8, -1, 3.8, 4.3),
  centiLeg('body_lr1', 'body', -4.8, 1, 3.8, 4.3),

  // ---- Head: seamlessly attached armored orange centipede head + glowing eyes + mandibles + curved antennae ----
  { name: 'head', parent: 'body', pivot: [0, 5.5, -9.0], cubes: [
    B([-4.5, 2.7, -13.5], [9, 7, 5], orangeM),
    B([-3.5, 3.2, -14.8], [7, 5, 2], orangeM),
    B([-4, 9.0, -13.2], [8, 2, 5], carapaceM),
    B([-4.0, 5.8, -14.6], [2, 2, 1], eyeGlow),
    B([2.0, 5.8, -14.6], [2, 2, 1], eyeGlow),
    B([-2.5, 2.9, -15.0], [5, 2, 1], clawM),
  ] },
  rotBox('mand_l0', 'head', [-3.4, 3.4, -16.2], [2, 2, 4], [8, 22, 0], orangeDark),
  rotBox('mand_l1', 'mand_l0', [-2.2, 3.0, -18.8], [1, 2, 3], [12, -28, 0], clawM),
  rotBox('mand_r0', 'head', [3.4, 3.4, -16.2], [2, 2, 4], [8, -22, 0], orangeDark),
  rotBox('mand_r1', 'mand_r0', [2.2, 3.0, -18.8], [1, 2, 3], [12, 28, 0], clawM),
  ...horn('ant_l', 'head', [-3.0, 9.0, -13.6], [[4, 1, 56, -24], [4, 1, 24, -18], [3, 1, 18, -10]], orangeDark),
  ...horn('ant_r', 'head', [3.0, 9.0, -13.6], [[4, 1, 56, 24], [4, 1, 24, 18], [3, 1, 18, 10]], orangeDark),

  // ---- 6 Chained Articulated Armored Segments (seg_1..6, muscular centipede hump + grounded legs!) ----
  ...segmentBones(1, -3.5, 2.8, null),
  ...segmentBones(2, 1.5, 3.0, 1),
  ...segmentBones(3, 6.5, 3.2, null),
  ...segmentBones(4, 11.5, 3.0, 2),
  ...segmentBones(5, 16.5, 2.8, null),
  ...segmentBones(6, 21.5, 2.5, 3),

  // ---- Matching Armored Rear Tail Capsule + Curved Defensive Pincer Cerci ----
  { name: 'tail', parent: 'seg_6', pivot: [0, 5.2, 26.5], cubes: [
    B([-4, 2.7, 26.2], [8, 6, 4], orangeM),
    B([-3, 3.2, 29.5], [6, 4, 2], orangeM),
    B([-3.5, 8.0, 26.5], [7, 2, 4], carapaceM),
  ] },
  rotBox('cerci_l0', 'tail', [-2.8, 4.2, 31.8], [2, 2, 4], [-10, -20, 0], orangeDark),
  rotBox('cerci_l1', 'cerci_l0', [-2.0, 4.6, 34.4], [1, 1, 3], [-14, 26, 0], clawM),
  rotBox('cerci_r0', 'tail', [2.8, 4.2, 31.8], [2, 2, 4], [-10, 20, 0], orangeDark),
  rotBox('cerci_r1', 'cerci_r0', [2.0, 4.6, 34.4], [1, 1, 3], [-14, -26, 0], clawM),
];

module.exports = { decimillipede: { render: 'cutout', glow: true, scale: 1.2, bones } };
