// Living Fog — Act 2 Underdocks rework (Issue #64)
// STS2 art: billowing leaning plume of translucent mauve-lavender smog, dense and rounded in front and curving up
// and back into wispy trailing tendrils (`tent_0..2`); low in front sits a menacing circular lamprey maw (`head`)
// ringed with sharp ivory teeth, encircled by hovering glowing rose-pink spectral pearls (`orbit`, emissive).
//
// Scripted animated bones (SpireMobModel.scripted): body, head, orbit (spins!), tent_0..2 (sway!).
// Render: translucent, glow: true (`hover = true` in ScriptedDefs).
// Size target: STS2 [326, 309] -> ~1.63 tall x 1.55 long blocks (~26 px tall x 20 px wide).
const { S, pat, all, glow, shine, spots, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// Swirling translucent mauve-lavender smog (smooth billowy cloud gradients, zero pixel noise!)
const fogSwirl = (f, x, y, w, h) => {
  const s = Math.sin(x * 0.55 + y * 0.45) * 0.5 + Math.cos(x * 0.35 - y * 0.6) * 0.35;
  return s * 0.55;
};

const fogDense = pat(
  jelly(198, '#eadced', '#ccb8d4', '#ac94b8', '#8a7298', '#685278'),
  all(fogSwirl, spots('#dcd0e6', { cell: 6, r: 2.0, seed: 12, amount: 0.38 }))
);

const fogWisp = pat(
  jelly(155, '#f2e6f6', '#d8c4e0', '#b8a0c4', '#947ca4'),
  fogSwirl
);

const lipMat = pat(S('#7e506e', '#5e3652', '#42223a', '#2c1426'), shine(0.6, 0.32));
const pearlMat = glow(pat(S('#fff0fc', '#ffb8ea', '#eb7ece', '#c854ac'), shine(1.1, 0.3)));

// Crisp circular lamprey maw painted onto the 8x8 north mouth face: dark crimson-plum abyss ringed with ivory teeth
const lampreyMaw = (x, y, w, h) => {
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  const d = Math.hypot(x - cx, y - cy);
  if (d > 3.9) return null;
  if (d > 3.0) return '#562a42'; // fleshy circular lamprey lip
  if (d > 2.0) {
    // Alternating razor-sharp ivory lamprey teeth pointing inward around the ring
    const ang = Math.atan2(y - cy, x - cx);
    const tooth = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12) % 2 === 0;
    return tooth ? '#fffaf2' : '#3a1426';
  }
  if (d > 1.1) return '#2c0c1c';
  return '#16040e';
};

// 6 glowing rose-pink spectral pearls arranged cleanly in a ring around the lamprey mouth (`orbit` rotates around Z/Y!)
const pearlRing = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2;
  const cx = Math.cos(a) * 5.2;
  const cy = Math.sin(a) * 5.0;
  return B([cx - 1, 7.5 + cy - 1, -10.2], [2, 2, 2], pearlMat);
});

const bones = [
  // Dense billowing foreground smog plume hovering cleanly above y = 0
  {
    name: 'body',
    pivot: [0, 11, 0],
    cubes: [
      // Core heavy forward fog belly
      B([-6.5, 3, -7], [13, 11, 11], fogDense),
    ],
  },
  // Layered rising billowing smog puffs curving gracefully up and back (each uniquely rotated & sized, zero Z-fighting!)
  rotBox('puff_side_l', 'body', [-6.0, 10.5, 1.5], [7, 8, 8], [10, -22, 16], fogDense),
  rotBox('puff_side_r', 'body', [5.8, 12.0, 2.2], [8, 9, 8], [14, 20, -14], fogDense),
  rotBox('puff_mid', 'body', [1.5, 15.5, 4.5], [10, 9, 9], [18, 14, -8], fogDense),
  rotBox('puff_upper', 'body', [3.2, 21.0, 9.0], [8, 7, 7], [26, 22, -16], fogWisp),
  rotBox('puff_crown', 'body', [-1.8, 17.5, 2.5], [6, 6, 6], [12, -18, 14], fogWisp),

  // Trailing smoky wispy tails curling up & backward (`tent_0..2` gently undulate in scripted()!)
  {
    name: 'tent_0',
    parent: 'body',
    pivot: [4.5, 23.5, 11.5],
    rot: [32, 22, -18],
    cubes: [
      B([3.0, 23.5, 10.5], [3, 5, 3], fogWisp),
      B([3.5, 28.5, 11.0], [2, 4, 2], fogWisp),
    ],
  },
  {
    name: 'tent_1',
    parent: 'body',
    pivot: [-3.5, 19.5, 5.5],
    rot: [24, -26, 22],
    cubes: [
      B([-4.5, 19.5, 4.5], [2, 5, 2], fogWisp),
    ],
  },
  {
    name: 'tent_2',
    parent: 'body',
    pivot: [6.5, 15.5, 6.5],
    rot: [28, 28, -24],
    cubes: [
      B([5.5, 15.5, 5.5], [2, 5, 2], fogWisp),
    ],
  },

  // Menacing circular lamprey tooth-ring mouth embedded cleanly in the lower front cloud (`head`)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 7.5, -7.2],
    cubes: [
      // Solid rounded dark-mauve mouth collar housing the circular tooth-ring void
      B([-4, 3.5, -8.5], [8, 8, 2], lipMat, { detail: { north: lampreyMaw } }),
    ],
  },

  // Hovering luminous pink spectral pearls circling near the fog body (`orbit` spins via yRot in scripted())
  {
    name: 'orbit',
    parent: 'body',
    pivot: [0, 9.0, -2.0],
    cubes: [
      ...pearlRing,
      B([-8.5, 12.5, -2.0], [2, 2, 2], pearlMat),
      B([6.8, 14.5, -1.0], [2, 2, 2], pearlMat),
    ],
  },
];

module.exports = { living_fog: { render: 'translucent', glow: true, bones } };
