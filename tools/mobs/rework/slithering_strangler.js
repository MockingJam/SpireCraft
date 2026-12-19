// Slithering Strangler — Act 1 Overgrowth rework (Issue #64)
// STS2 art: a thick, menacing crimson-russet thorny serpent — heavy muscular scaled body coiled continuously
// on the ground with tapering tail, bristling with sharp curved ivory rose-thorns along its outer curves;
// a powerful rearing S-curved neck rising high out of the coil with a jagged dark-crimson nape frill;
// crowned by an iconic swept-back pale-grey bony blade-skull with horned cheek-plates, dark eye slits, and narrow snout.
//
// Required animated bones (SpireMobModel.scripted): body (root), head, seg_1, seg_2, seg_3, tail, tail_1, jaw.
// Size target: STS2 [300, 240] -> ~1.50 tall x 1.20 wide blocks (~24 px tall x 22 px long at ~0.95x scale).
const { S, pat, all, spots, stripes, shine, B, rotBox } = require('../kit2');

// Crimson-terracotta thorny viper scales: warm russet-red ramp + darker crimson diamond spots & glossy scale sheen
const scales = pat(
  S('#ee8c72', '#d26850', '#b24b3a', '#8e372b', '#68261e'),
  all(
    spots('#5e1e18', { cell: 4, r: 1.3, seed: 23, amount: 0.55, faces: ['up', 'east', 'west', 'north', 'south'] }),
    shine(0.55, 0.32)
  )
);
const belly = pat(
  S('#e8b896', '#d09a78', '#b07a5c', '#8c5c44'),
  stripes('#7c4e38', { period: 3, width: 1, axis: 'y', amount: 0.5, faces: ['north', 'down'] })
);
// Sharp curved ivory-white bramble thorns
const thornM = S('#fffef4', '#f0e6cc', '#d4c4a2', '#ae9e7c');
// Dark crimson serrated dorsal nape frill
const frillM = S('#a63228', '#80201a', '#5a1410');
// Iconic pale-grey carved bone blade-skull
const boneM = pat(
  S('#f2f4f0', '#d6dad6', '#b4bac0', '#8f969e', '#6c737c'),
  shine(0.85, 0.28)
);
const boneDark = S('#a8aeb4', '#868d96', '#666d76', '#4a5058');

// Menacing recessed dark-crimson eye slit painted onto both sides of the bone skull (6x4 face)
const skullEye = frontLeft => (x, y) => {
  const ox = frontLeft ? x - 1 : x - 3;
  if (y === 1 && ox >= 0 && ox <= 1) return ox === (frontLeft ? 0 : 1) ? '#f0a030' : '#2a0808';
  if (y === 0 && ox >= 0 && ox <= 2) return '#5c626a';
  return null;
};

// Helper for angled thorn spines with real thickness (never flat paper triangles)
const thorn = (name, parent, center, rot, h = 3) =>
  rotBox(name, parent, center, [1, h, 1], rot, thornM);

const bones = [
  // Heavy coiled crimson serpent base hugging y = 0 continuously (NO hollow gapped ring!)
  {
    name: 'body',
    pivot: [0, 2.5, 2],
    cubes: [
      // Main grounded front coil loop (flush segments z = -2..3, 3..8, 8..12 — zero coplanar overlap!)
      B([-5, 0, -2], [10, 4, 5], scales, { faceMat: { down: belly } }),
      // Rear grounded coil arc forming a lush continuous coiled mound
      B([-6, 0, 3], [12, 4, 5], scales, { faceMat: { down: belly } }),
      B([-4.5, 0, 8], [9, 3, 4], scales, { faceMat: { down: belly } }),
      // Upper overlapping inner coil where the rearing neck emerges smoothly
      B([-3.5, 3, -1], [7, 3, 7], scales),
    ],
  },
  // Angled ivory bramble thorns bristling around the outer grounded coil
  thorn('coil_th0', 'body', [-6.2, 2.5, 4.5], [0, 0, -55], 3),
  thorn('coil_th1', 'body', [6.2, 2.5, 4.5], [0, 0, 55], 3),
  thorn('coil_th2', 'body', [-5.2, 3, -0.5], [-20, 0, -45], 3),
  thorn('coil_th3', 'body', [5.2, 3, -0.5], [-20, 0, 45], 3),
  thorn('coil_th4', 'body', [-3.5, 3.5, 10], [35, 0, -30], 3),
  thorn('coil_th5', 'body', [3.5, 3.5, 10], [35, 0, 30], 3),
  thorn('coil_th6', 'body', [0, 6.2, 3.5], [25, 0, 0], 3),

  // Trailing curled serpent tail extending cleanly out of the coil on ground (offset 0.04 in Y to prevent coplanar floor Z-fighting!)
  {
    name: 'tail',
    parent: 'body',
    pivot: [3.5, 2, 10],
    rot: [0, -38, 0],
    cubes: [
      B([2, 0.04, 10], [3, 3, 6], scales, { faceMat: { down: belly } }),
    ],
  },
  thorn('tail_th0', 'tail', [4.5, 2.2, 13], [0, 0, 50], 2),
  {
    name: 'tail_1',
    parent: 'tail',
    pivot: [3.5, 1.5, 15.5],
    rot: [0, -35, 0],
    cubes: [
      B([2.5, 0.08, 15.5], [2, 2, 5], scales),
      B([3, 0.08, 20.5], [1, 1, 3], thornM),
    ],
  },

  // Graceful rearing S-curved viper neck rising boldly up from the coil (waves via seg_1..seg_3!)
  {
    name: 'seg_1',
    parent: 'body',
    pivot: [0, 5, 0],
    rot: [-24, 0, 0],
    cubes: [
      // Lower neck rising upward and slightly back in the first bend of the S
      B([-2.5, 4.5, -2.5], [5, 7, 5], scales, { faceMat: { north: belly } }),
    ],
  },
  thorn('s1_th_l', 'seg_1', [-3, 8, 0], [0, 0, -65], 3),
  thorn('s1_th_r', 'seg_1', [3, 8, 0], [0, 0, 65], 3),
  thorn('s1_th_b', 'seg_1', [0, 9.5, 2.8], [55, 0, 0], 3),

  {
    name: 'seg_2',
    parent: 'seg_1',
    pivot: [0, 11, 0],
    rot: [38, 0, 0],
    cubes: [
      // Mid-neck arching dynamically forward in the dramatic S-bend
      B([-2, 10.5, -2], [4, 7, 4], scales, { faceMat: { north: belly } }),
    ],
  },
  thorn('s2_th_l', 'seg_2', [-2.5, 14, 0], [0, 0, -62], 3),
  thorn('s2_th_r', 'seg_2', [2.5, 14, 0], [0, 0, 62], 3),
  thorn('s2_th_b', 'seg_2', [0, 15, 2.3], [50, 0, 0], 3),

  {
    name: 'seg_3',
    parent: 'seg_2',
    pivot: [0, 17, 0],
    rot: [16, 0, 0],
    cubes: [
      // Upper neck curving forward to strike, backed by a serrated dark-crimson hood frill
      B([-2, 16.5, -2], [4, 5, 4], scales, { faceMat: { north: belly } }),
      B([0, 16.5, 1.8], [0, 5, 3], frillM, { mask: (f, x, y, w, h) => x < w - (y % 2) }),
    ],
  },

  // Iconic swept-back pale-grey bony blade-skull (signature visual anchor!)
  {
    name: 'head',
    parent: 'seg_3',
    pivot: [0, 21, -0.5],
    rot: [-24, 0, 0],
    cubes: [
      // Angular carved bone skull housing narrow glowing amber-crimson slit eyes
      B([-2.5, 19.5, -6], [5, 4, 6], boneM, {
        detail: {
          east: skullEye(false),
          west: skullEye(true),
        },
      }),
      // Tapered bony beak-snout thrusting forward
      B([-1.5, 20, -9], [3, 2, 3], boneM),
      B([-1, 19.5, -9.2], [2, 1, 2], thornM),
    ],
  },
  // Dramatic sweeping dorsal bone-blade crest jutting continuously backward from the skull!
  rotBox('crest_base', 'head', [0, 24, -1.5], [2, 5, 7], [-28, 0, 0], boneM),
  rotBox('crest_tip', 'crest_base', [0, 26, 2.2], [1, 3, 6], [-16, 0, 0], boneDark),
  // Twin swept-back bony cheek-horns tucked snugly along the skull flanks
  rotBox('cheek_l', 'head', [-2.6, 21.5, -1.8], [1, 3, 6], [-18, 16, -10], boneDark),
  rotBox('cheek_r', 'head', [2.6, 21.5, -1.8], [1, 3, 6], [-18, -16, 10], boneDark),
  // Hinged bony lower jaw with fangs (subtly gapes in idle!)
  {
    name: 'jaw',
    parent: 'head',
    pivot: [0, 19.5, -2],
    rot: [10, 0, 0],
    cubes: [
      B([-1.5, 18.5, -7.8], [3, 1, 6], boneDark),
      B([-1.3, 19.2, -7.5], [1, 1, 1], thornM),
      B([0.3, 19.2, -7.5], [1, 1, 1], thornM),
    ],
  },
];

module.exports = { slithering_strangler: { render: 'cutout', bones } };
