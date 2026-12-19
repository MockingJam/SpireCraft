// The Obscura, Act 3 Hive rework (issue #64 / #63).
// STS2 design: an abyssal floating ice-blue sea-wyrm / eel-worm rearing gracefully up from a sinuous coil —
// pale ice-blue segmented body studded with golden bioluminescent eye-spots, scalloped deep-cobalt dorsal & tail
// fins, a sleek angler-wyrm head with glowing cyan eyes and cheek-fins, and a curved angler stalk arching over its
// brow to dangle a blazing emissive cyan lantern lure in front of its snout.
//
// Bone tree (ScriptedMobModel uses body, seg_1, seg_2, head, tail; hover = true):
//   body (0,5,2)          — floating coiled ice-blue lower body + cobalt dorsal fin spines + golden eye-spots
//   ├─ seg_1 (0,5.5,-3)   — rearing mid-torso arching steeply upward + cobalt fin crest
//   │   └─ seg_2 (0,5.5,-10) — tapering upper neck continuing the graceful S-curve
//   │       └─ head (0,5.5,-16) — forward-facing abyssal angler-wyrm head, glowing cyan eyes, arched stalk + lantern lure
//   └─ tail (0,5,9)       — sinuous sweeping coiled tail with cobalt dorsal fin ridge
//
// Note: glow: true emits obscura_glow.png via MobLayers (emissive cyan lantern lure & glowing abyssal eyes).
const { S, pat, all, spots, stripes, shine, glow, B, rotBox } = require('../kit2');

// --- Luminous ice-blue abyssal skin with golden eye-spots, deep-cobalt fins, emissive cyan angler lantern
const obsSkin = pat(
  S('#f2f8ff', '#cde2fa', '#a0c2ec', '#749cd4', '#4e76b4'),
  all(
    spots('#f6e898', { cell: 6, r: 1.6, seed: 27, amount: 0.78 }),           // golden bioluminescent eye-spots!
    stripes('#628ac4', { period: 4, width: 1, axis: 'y', amount: 0.45 }),
    shine(1.0, 0.26),
  ),
);
const obsBelly = pat(S('#dceeff', '#b4d2f4', '#86aedc', '#5e88be'), shine(0.7, 0.3));
const finCobalt = pat(
  S('#8ab0f8', '#5e84dc', '#3e62ba', '#284490'),
  all(stripes('#20387a', { period: 3, width: 1, axis: 'x', amount: 0.65 }), shine(1.0, 0.25)),
);
const stalkMat = pat(S('#b8d6f6', '#84aadc', '#567eb8', '#365890'), shine(0.9, 0.26));

// Blazing emissive cyan-white angler lure & glowing abyssal eyes
const lureGlow = glow(
  pat(
    S('#ffffff', '#c8ffff', '#74f0ff', '#38cce8', '#189cc6'),
    shine(1.5, 0.2),
  ),
);

const bones = [
  // --- Floating coiled ice-blue abyssal sea-wyrm lower body (hovering cleanly above ground)
  {
    name: 'body',
    pivot: [0, 5.5, 2],
    cubes: [
      B([-4, 2.8, -3], [8, 6, 12], obsSkin),                                 // plump lower abyssal coil
      B([-3.5, 2.0, -2], [7, 1, 10], obsBelly),                              // smooth pale underbelly
      // scalloped cobalt dorsal fin rays rising along the floating body coil
      B([-0.5, 8.8, -2], [1, 3, 3], finCobalt),
      B([-0.5, 8.8,  2], [1, 4, 3], finCobalt),
      B([-0.5, 8.8,  6], [1, 3, 3], finCobalt),
    ],
  },
  // graceful coiled flank sweep hugging the side of the body
  rotBox('coil_side', 'body', [-4.6, 5.0, 6.2], [4, 5, 6], [0, 26, -10], obsSkin),
  // --- Rearing S-curve segment 1 arching steeply up
  {
    name: 'seg_1',
    parent: 'body',
    pivot: [0, 5.8, -3],
    rot: [-52, 0, 0],
    cubes: [
      B([-3, 3.0, -10], [6, 6, 7], obsSkin),
      B([-0.5, 9.0, -9.2], [1, 3, 5], finCobalt, { inflate: 0.02 }),         // dorsal cobalt fin crest
    ],
  },
  // --- Tapering S-curve segment 2 continuing gracefully upward
  {
    name: 'seg_2',
    parent: 'seg_1',
    pivot: [0, 5.8, -10],
    rot: [-24, 0, 0],
    cubes: [
      B([-2.5, 3.4, -16], [5, 5, 6], obsSkin),
      B([-0.5, 8.4, -15.2], [1, 3, 4], finCobalt, { inflate: 0.04 }),
    ],
  },
  // --- Forward-facing angler-wyrm head with emissive eyes, cheek-fins, & arched glowing lantern lure!
  {
    name: 'head',
    parent: 'seg_2',
    pivot: [0, 5.8, -16],
    rot: [68, 0, 0],
    cubes: [
      B([-3, 3.2, -22], [6, 5, 6], obsSkin),                                 // sculpted abyssal angler head
      B([-2.5, 2.2, -21.2], [5, 1, 5], obsBelly, { inflate: 0.03 }),         // lower jaw line
      // blazing emissive cyan predator eyes on upper corners of snout
      B([-3.4, 5.4, -21.2], [1, 2, 2], lureGlow),
      B([2.4, 5.4, -21.2], [1, 2, 2], lureGlow),
      // dark abyssal frown/mouth shadow slit on nose
      B([-2, 3.5, -22.5], [4, 1, 1], finCobalt),
    ],
  },
  // delicate swept cobalt cheek-fins flaring back from head sides
  rotBox('cheek_l', 'head', [-3.6, 5.4, -17.8], [1, 4, 4], [-14, -28, -18], finCobalt),
  rotBox('cheek_r', 'head', [3.6, 5.4, -17.8], [1, 4, 4], [-14, 28, 18], finCobalt),
  // curved anglerfish esca stalk arching high & forward from forehead, dangling blazing cyan lantern orb!
  { name: 'lure_stalk_0', parent: 'head', pivot: [0, 8.0, -19.5], rot: [22, 0, 0], cubes: [B([-0.5, 7.0, -20.0], [1, 5, 1], stalkMat, { inflate: 0.08 })] },
  { name: 'lure_stalk_1', parent: 'lure_stalk_0', pivot: [0, 12.0, -19.5], rot: [44, 0, 0], cubes: [B([-0.5, 11.0, -20.0], [1, 5, 1], stalkMat, { inflate: 0.04 })] },
  { name: 'lure_stalk_2', parent: 'lure_stalk_1', pivot: [0, 16.0, -19.5], rot: [56, 0, 0], cubes: [B([-0.5, 15.0, -20.0], [1, 4, 1], stalkMat)] },
  {
    name: 'lure_orb',
    parent: 'lure_stalk_2',
    pivot: [0, 19.0, -19.5],
    cubes: [
      B([-1.5, 18.0, -21.0], [3, 3, 3], lureGlow),                           // glowing emissive cyan lantern bulb!
      B([-1, 17.5, -20.5], [2, 4, 2], lureGlow, { inflate: 0.04 }),          // luminous teardrop glow tip
    ],
  },
  // --- Sweeping coiled abyssal tail curling sideways & rearward with scalloped cobalt fin crest
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 5.2, 9],
    rot: [8, 42, 0],
    cubes: [
      B([-2.5, 3.4, 9], [5, 4, 7], obsSkin),
      B([-0.5, 7.4, 9.8], [1, 3, 6], finCobalt),
    ],
  },
  rotBox('tail_whip', 'tail', [1.4, 5.0, 18.2], [3, 3, 6], [10, 30, 0], obsSkin),
  rotBox('tail_fin', 'tail_whip', [1.4, 6.8, 20.5], [1, 4, 5], [16, 0, 0], finCobalt),
];

module.exports = { obscura: { render: 'cutout', glow: true, bones } };
