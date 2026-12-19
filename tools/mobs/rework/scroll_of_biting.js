// Scroll of Biting — Glory Normal rework (issue #64 / #63).
// STS2 design: a hovering, curling royal-purple enchanted parchment scroll unrolled between two ornate spiked
// golden scroll rollers; its center splits cleanly open into a snapping dark-crimson maw lined top and bottom
// with jagged, glowing fiery orange-gold flame-shaped fangs! Faint golden arcane script lines rule the purple
// parchment, and curled scroll rolls wrap around each gilded rod so the side profile has rich 3D volume.
//
// Bone tree (SpireMobModel.scripted uses body, head, jaw; hover=true):
//   body (0, 6, 0)         — curled lower purple parchment leaf, dark maw cavity backing, ornate lower gold roller
//   ├─ rod_low (0, 4.5, -1) — turned golden roller rod, flanged brass collars, crimson silk bands & tapered golden spikes
//   ├─ jaw (0, 10, -1)      — lower jagged row of glowing fiery orange-gold flame-fangs (snaps automatically via jaw!)
//   └─ head (0, 13.5, 0)    — tilted upper purple parchment leaf, upper fiery flame-fangs, curled top roll & rod_high
const { S, pat, glow, all, stripes, shine, B, rotBox } = require('../kit2');

// Royal enchanted violet-purple parchment with faint arcane gold ruled script & antique darkened border edge
const parchment = pat(
  S('#dcc8fa', '#bc9ee8', '#9e7ed0', '#7e5eb2', '#5f4290'),
  all(
    stripes('#eed474', { period: 3, width: 1, amount: 0.38, offset: 1, faces: ['north', 'south'] }),
    (f, x, y, w, h) => {
      if (f === 'up' || f === 'down') return 0;
      if (x === 0 || x === w - 1) return 0.9; // dark gilded parchment hem
      if (x === 1 || x === w - 2) return { color: '#f2d878', t: 0.55 }; // thin gold trim line
      return 0;
    },
  ),
);
const parchmentRoll = pat(
  S('#cbb2f0', '#a88cd8', '#866ab8', '#664a98'),
  shine(0.8, 0.35),
);
const mawDark = S('#4a1428', '#300a1a', '#1a040e');
const goldRod = pat(S('#fff8c4', '#f8d870', '#d8a840', '#a67622', '#744e12'), shine(1.15, 0.35));
const silkBand = S('#e65048', '#be3432', '#8e2024');
const flameFang = glow(S('#fffce0', '#ffd85c', '#ff9624', '#e05810'));

// Jagged glowing flame-tooth silhouette mask (12w x 5h)
const flameMask = up => (f, x, y, w, h) => {
  const k = x % 3;
  const toothH = k === 1 ? h : k === 0 ? h - 1 : h - 3;
  return up ? y >= h - toothH : y < toothH;
};

// Ornate turned golden scroll roller with flush-stacked silk rings, flanged collars & spiked finials (ZERO Z-fighting!)
function scrollRoller(name, parent, y, z) {
  return {
    name,
    parent,
    pivot: [0, y, z],
    cubes: [
      // Curled parchment wrap clinging around the golden roller (proud by 0.05px over flat sheet edges -> zero Z-fighting!)
      B([-6, y - 1.5, z - 1.5], [12, 3, 3], parchmentRoll, { inflate: 0.05 }),
      // Crimson silk binding collars flush outside parchment roll
      B([-7, y - 1.5, z - 1.5], [1, 3, 3], silkBand),
      B([6, y - 1.5, z - 1.5], [1, 3, 3], silkBand),
      // Turned golden roller axles flush outside silk rings
      B([-8, y - 1, z - 1], [1, 2, 2], goldRod),
      B([7, y - 1, z - 1], [1, 2, 2], goldRod),
      // Ornate wide flanged end-caps flush outside axles
      B([-10, y - 1.5, z - 1.5], [2, 3, 3], goldRod),
      B([8, y - 1.5, z - 1.5], [2, 3, 3], goldRod),
      // Sharp tapered golden end-finial spikes
      B([-12, y - 0.5, z - 0.5], [2, 1, 1], goldRod),
      B([10, y - 0.5, z - 0.5], [2, 1, 1], goldRod),
    ],
  };
}

const bones = [
  // Lower unrolled purple parchment leaf curling forward at the bottom (hovering cleanly with yMin = 3.0!)
  {
    name: 'body',
    pivot: [0, 7, 0],
    cubes: [
      B([-6, 5.5, -1], [12, 5, 1], parchment),
      // Deep dark-crimson gaping throat interior behind lower jaw
      B([-5, 10, 0.2], [10, 4, 1], mawDark),
    ],
  },
  // Lower roller angled slightly forward so side view reads like a natural curled parchment scroll!
  { ...scrollRoller('rod_low', 'body', 4.5, -1.7) },
  // Snapping lower row of separated sharp glowing fiery orange-gold fangs (alternating heights = unmistakable biting teeth!)
  {
    name: 'jaw',
    parent: 'body',
    pivot: [0, 10.5, -1],
    rot: [16, 0, 0],
    cubes: [
      B([-5, 10.5, -1.2], [1, 3, 1], flameFang),
      B([-3, 10.5, -1.2], [1, 2, 1], flameFang),
      B([-0.5, 10.5, -1.2], [1, 4, 1], flameFang),
      B([2, 10.5, -1.2], [1, 2, 1], flameFang),
      B([4, 10.5, -1.2], [1, 3, 1], flameFang),
    ],
  },
  // Upper enchanted parchment jaw hinging menacingly open with interlocking descending fiery fangs!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 14.5, 0],
    rot: [-18, 0, 0],
    cubes: [
      B([-6, 15.5, -1], [12, 6, 1], parchment),
      // Shadowy upper palate throat shadow (inset in X from lower maw backing)
      B([-4.5, 13.5, 0.2], [9, 2, 1], mawDark),
      // Interlocking descending fiery orange-gold fangs with crisp dark gaps between every tooth!
      B([-5.5, 13.5, -1.2], [1, 2, 1], flameFang),
      B([-3.5, 12.5, -1.2], [1, 3, 1], flameFang),
      B([-1.5, 13.5, -1.2], [1, 2, 1], flameFang),
      B([0.5, 13.5, -1.2], [1, 2, 1], flameFang),
      B([2.5, 12.5, -1.2], [1, 3, 1], flameFang),
      B([4.5, 13.5, -1.2], [1, 2, 1], flameFang),
    ],
  },
  // Upper golden roller perched flush at the curled top edge of the scroll (z=-1.7 clears head back z=0!)
  { ...scrollRoller('rod_high', 'head', 22.5, -1.7) },
  // Curling torn purple parchment ear-tabs at jaw hinges for wild magical life!
  rotBox('tear_l', 'head', [-6.5, 15.5, -1.2], [2, 2, 1], [12, -25, -24], parchment),
  rotBox('tear_r', 'head', [6.5, 15.5, -1.2], [2, 2, 1], [12, 25, 24], parchment),
];

module.exports = { scroll_of_biting: { render: 'cutout', glow: true, bones } };
