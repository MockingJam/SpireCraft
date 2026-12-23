// Vantom, Boss rework (Act 1 Overgrowth / Ink Well; issue #66).
// STS2 identity: a looming, hunched nightmare phantom of glossy liquid indigo-black ink hovering off the ground;
// its broad hunched head-and-shoulders heave with asymmetrical bubbling ink domes and dripping ragged curtains,
// speckled with glowing chartreuse-yellow blisters (two fierce glowing eyes peering beneath an overhanging brow,
// plus a sinister jagged maw); a heavy dripping clawed left arm; and a towering right ink-whip tentacle rising
// behind and curling high over its head, ending in a seamless curved ghostly chartreuse sickle blade.
//
// ScriptedDefs: hover = true, slippery = 9. Auto-animated bones: body, head, arm_l, arm_r, leg_l, leg_r, tail, tail_1, tent_0..5.
// Render: cutout, glow() on eyes, ink blisters, and sickle blade (auto-detected into MobLayers.GLOW).
const { S, pat, glow, all, shine, spots, folds, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Wet glossy obsidian-indigo liquid ink
const inkGloss = pat(S('#68609a', '#484272', '#302c50', '#1e1a36', '#120f24', '#080612'), all(shine(1.25, 0.28), spots('#524a84', { cell: 7, r: 2.0, seed: 11, amount: 0.35 })));
const inkDeep = pat(S('#504a7c', '#343058', '#201c3a', '#141126', '#0a0816'), all(folds(4), shine(0.9, 0.3)));
// Emissive chartreuse-gold ink blisters & glaring eyes
const blisterGlow = glow(pat(S('#ffffd4', '#eef878', '#c8e044', '#98b428'), shine(0.8, 0.3)));
const eyeGlow = glow(S('#ffffff', '#f8ff98', '#d4f048', '#98c024'));
// Wicked ghostly pale-jade curved sickle blade (emissive edge + bone-jade spine)
const bladeSpine = pat(S('#9ec888', '#78a068', '#56784c', '#3a5434'), shine(0.8, 0.3));
const bladeEdge = glow(S('#f8ffe8', '#d4fca8', '#9ae470', '#68bc48'));

// Wicked jagged ink-maw grin on the lower face front
const mawDetail = (x, y, w) => {
  const cx = (w - 1) / 2;
  const dist = Math.abs(x - cx);
  if (dist > 5.5) return null;
  const curveY = 6 - Math.round(dist * 0.25);
  if (y === curveY) return x % 2 === 0 ? '#d8ee68' : '#06040a';
  if (y === curveY + 1 && dist < 4.5) return '#080610';
  return null;
};

const bones = [
  // Hovering hunched torso core (yMin ~3.0 px so hover bob stays cleanly above ground)
  { name: 'body', pivot: [0, 18, 0], cubes: [
    B([-9, 17, -6.8], [18, 13, 14], inkGloss),
    B([-7.5, 11.5, -5.3], [15, 6, 11], inkDeep, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 3)(f, x, y, w, h) }),
    B([-5.5, 7, -3.8], [11, 5, 8], inkDeep, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, 9)(f, x, y, w, h) }),
    // Glowing chartreuse ink blisters bulging across chest, flanks & back (strictly proud of torso faces, 0 Z-fight)
    B([-7.5, 22, -7.6], [2, 2, 1], blisterGlow),
    B([5.5, 19.5, -7.6], [2, 2, 1], blisterGlow),
    B([-2, 16, -7.4], [2, 2, 1], blisterGlow),
    B([-9.8, 23.5, -2], [1, 2, 2], blisterGlow),
    B([8.8, 24.5, 1.5], [1, 2, 2], blisterGlow),
    B([-5, 25, 7.0], [2, 2, 1], blisterGlow),
    B([3.5, 19.5, 7.0], [2, 2, 1], blisterGlow),
  ] },
  // Asymmetric bubbling liquid-ink domes & draped ink shoulder-folds breaking up boxy corners
  rotBox('hump_back', 'body', [0, 31.5, 2.5], [16, 7, 11], [16, 0, 0], inkGloss),
  rotBox('dome_l', 'body', [-9.5, 28, -1.5], [8, 8, 9], [8, 18, -18], inkGloss),
  rotBox('dome_r', 'body', [9.5, 29, 0.5], [8, 7, 9], [-10, -20, 16], inkGloss),
  rotBox('chest_drape_l', 'body', [-8.2, 20, -6.2], [4, 11, 5], [6, 22, -8], inkGloss),
  rotBox('chest_drape_r', 'body', [8.2, 20.5, -6.0], [4, 10, 5], [6, -22, 8], inkGloss),
  rotBox('bubble_top_l', 'body', [-4, 34.5, 0.5], [7, 5, 7], [-12, 22, -12], inkGloss),
  rotBox('bubble_top_r', 'body', [4.5, 34, -2], [6, 5, 6], [14, -18, 14], inkGloss),
  rotBox('belly_sag', 'body', [0, 14.2, -6.4], [11, 6, 4], [18, 0, 0], inkGloss),
  // Ragged ink curtains draping off front/back waist
  rotBox('skirt_f', 'body', [0, 9.5, -6.2], [12, 6, 1], [-12, 0, 0], inkDeep, { mask: ragged(3, 15) }),
  rotBox('skirt_b', 'body', [0, 10, 6.2], [13, 7, 1], [14, 0, 0], inkDeep, { mask: ragged(3, 21) }),

  // Looming hooded ink head hunched forward out of the upper mass (fierce asymmetric glowing eyes + jagged maw)
  { name: 'head', parent: 'body', pivot: [0, 29, -5.5], rot: [8, 0, 0], cubes: [
    B([-6.2, 23, -11.6], [12, 10, 7], inkDeep, { detail: { north: mawDetail } }),
    B([-7.5, 31.6, -12.9], [15, 3, 9], inkGloss, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(1, 27)(f, x, y, w, h) }),
    // Two large glaring asymmetrical glowing chartreuse eyes peeking right beneath the hood brow
    B([-5, 28, -12.3], [4, 3, 1], eyeGlow, { detail: { north: (x, y) => (y === 0 && x === 3 ? '#100e1e' : y === 1 && x === 2 ? '#121020' : null) } }),
    B([1.5, 28.5, -12.3], [3, 2, 1], eyeGlow, { detail: { north: (x, y) => (y === 0 && x === 0 ? '#100e1e' : null) } }),
    B([2.6, 34.4, -9.8], [2, 2, 2], blisterGlow),
  ] },
  rotBox('hood_crest_l', 'head', [-6.5, 34.8, -7.5], [3, 5, 5], [-28, -16, -24], inkGloss),
  rotBox('hood_crest_r', 'head', [6.5, 34.8, -7.5], [3, 5, 5], [-28, 16, 24], inkGloss),
  rotBox('hood_peak', 'head', [-0.6, 35.8, -5.5], [7, 4, 8], [-22, 0, 0], inkGloss),

  // Heavy dripping left arm with 3 wicked curved spectral ink claws
  { name: 'arm_l', parent: 'body', pivot: [-11.5, 25, -2], rot: [-14, 0, -18], cubes: [
    B([-14.5, 15, -4.5], [5, 11, 5], inkGloss),
    B([-14, 9, -4], [4, 7, 4], inkDeep),
    B([-15.2, 18.5, -3], [1, 2, 2], blisterGlow),
  ] },
  rotBox('claw_l0', 'arm_l', [-13.5, 7.5, -4.4], [1, 5, 2], [-32, 0, -10], bladeEdge),
  rotBox('claw_l1', 'arm_l', [-12, 7, -4.6], [1, 6, 2], [-28, 0, 0], bladeEdge),
  rotBox('claw_l2', 'arm_l', [-10.5, 7.5, -4.2], [1, 5, 2], [-30, 0, 12], bladeEdge),

  // Iconic towering RIGHT ink whip-tentacle rising behind the shoulder, arching over the head into a SEAMLESS chained curved sickle!
  // Every segment's pivot sits strictly at the tip of the previous segment in unrotated coordinates (along +Y), so it ALWAYS stays seamlessly joined!
  { name: 'arm_r', parent: 'body', pivot: [11, 27, 2], rot: [-14, 0, 14], cubes: [
    B([9, 26.5, 0], [4, 14, 4], inkGloss),
    B([12.8, 33, 1], [1, 2, 2], blisterGlow),
  ] },
  { name: 'tail', parent: 'arm_r', pivot: [11, 40, 2], rot: [12, 0, -52], cubes: [
    B([9.5, 39.5, 0.5], [3, 14, 3], inkGloss),
    B([8.8, 46, 1], [1, 2, 2], blisterGlow),
  ] },
  { name: 'tail_1', parent: 'tail', pivot: [11, 53, 2], rot: [18, 0, -58], cubes: [
    B([10, 52.5, 1], [2, 10, 2], inkGloss),
  ] },
  // Chained curved sickle blade continuing cleanly along +Y from tail_1 tip (11, 62, 2), curving forward-down into a wicked crescent hook!
  { name: 'sickle_0', parent: 'tail_1', pivot: [11, 62, 2], rot: [22, 0, -24], cubes: [
    B([9.5, 61.5, 0.2], [3, 4, 4], bladeSpine),                      // collar hilt (distinct Z span 0.2..4.2 vs spine 0.6..3.6 -> 0 Z-fight)
    B([10, 64.5, 0.6], [2, 7, 3], bladeSpine),                       // spine back
    B([10.5, 65.0, -1.2], [1, 6, 2], bladeEdge),                     // inner glowing razor edge (distinct Y span 65..71 vs 64.5..71.5 -> 0 Z-fight)
  ] },
  { name: 'sickle_1', parent: 'sickle_0', pivot: [11, 71, 2], rot: [28, 0, -30], cubes: [
    B([10, 70.5, 0.8], [2, 7, 2], bladeSpine),
    B([10.5, 71.0, -0.8], [1, 6, 2], bladeEdge),
  ] },
  { name: 'sickle_2', parent: 'sickle_1', pivot: [11, 77, 2], rot: [32, 0, -28], cubes: [
    B([10.5, 76.5, 0.2], [1, 7, 2], bladeEdge),
  ] },
  { name: 'sickle_tip', parent: 'sickle_2', pivot: [11, 83, 2], rot: [26, 0, -22], cubes: [
    B([10.5, 82.5, 0.6], [1, 5, 1], bladeEdge),
  ] },

  // Tapered dripping hovering legs dissolving into liquid ink tendrils
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n, parent: 'body', pivot: [s * 4.5, 11, 0], rot: [10, 0, s * 6],
    cubes: [
      B([s * 4.5 - 2, 5.5, -2], [4, 6, 4], inkDeep, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, s < 0 ? 31 : 37)(f, x, y, w, h) }),
      B([s * 4.5 - 1, 3.5, -1], [2, 3, 2], inkGloss),
    ],
  })),

  // 6 swaying liquid-ink tendrils & falling droplets trailing off the mantle (hovering cleanly above y = 3)
  ...[
    [-7.5, 13, -5.5, 6, -12, 10, 3],
    [7.5, 13.5, -5.5, 7, -10, -12, 4],
    [-8.5, 14.5, 2.5, 8, 18, 16, 5],
    [8.5, 14, 3, 7, 16, -16, 6],
    [-3.5, 11.5, 6, 6, 24, 6, 7],
    [4, 12, 6, 7, 26, -8, 8],
  ].map(([x, y, z, len, rx, rz, sd], i) => ({
    name: 'tent_' + i, parent: 'body', pivot: [x, y, z], rot: [rx, 0, rz],
    cubes: [
      B([x - 1, y - len, z - 1], [2, len, 2], inkDeep, { mask: (f, px, py, w, h) => f === 'up' || f === 'down' || ragged(2, sd * 7)(f, px, py, w, h) }),
      B([x - 0.5, y - len - 2, z - 0.5], [1, 2, 1], i % 2 === 0 ? blisterGlow : inkGloss),
    ],
  })),
];

module.exports = { vantom: { render: 'cutout', bones } };
