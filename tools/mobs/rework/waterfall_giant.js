// Waterfall Giant, Boss rework (Act 1 Underdocks; issue #66).
// STS2 identity: a colossal gorilla-stanced four-legged elemental hulk of stacked mossy grey cliff boulders;
// massive asymmetric boulder shoulders rising high behind a recessed craggy stone head with glowing cavernous
// aqua eyes; thick mossy stone-pillar legs cleanly grounded at y = 0; lush fern/moss tufts in the rocky clefts;
// and dramatic multi-layered translucent azure waterfalls with white seafoam crests pouring from its back cleft
// down between its chest and flanks into foaming pools.
//
// ScriptedDefs: grounded (hover = false), steamExplodes = true.
// Auto-animated bones: body, head, leg_fl, leg_fr, leg_bl, leg_br, tent_0..4.
// Render: translucent + glow() on cavernous eyes & chest spring core (both auto-detected into MobLayers).
const { S, pat, glow, all, shine, spots, stripes, B, rotBox } = require('../kit2');
const { ragged, tufts, jelly } = require('./helpers');

// Smooth stratified cliff granite (horizontal rock layers + mossy upper surfaces, ZERO random pixel static!)
const strata = (f, x, y) => {
  if (f === 'up') return ((x * 3 + y * 5) % 9 < 3 ? { color: '#6ea44c', t: 0.7 } : -0.35);
  if (f === 'down') return 0.5;
  const band = (y % 5 === 0) ? 0.8 : (y % 5 === 1 ? -0.45 : 0);
  const mossLip = (y === 0 && (x % 4 !== 2)) ? { color: '#78b054', t: 0.75 } : null;
  return mossLip || band;
};
const cliffLight = pat(S('#ccd4cc', '#adb6ae', '#8d9890', '#6e7a74', '#525e5a', '#3b4542'), all(strata, spots('#58645e', { cell: 9, r: 2.5, seed: 5, amount: 0.3 })));
const cliffDark = pat(S('#aeb8b2', '#8e9a94', '#707c78', '#56625e', '#3e4846', '#2a3230'), all(strata, shine(0.45, 0.35)));
const mossM = pat(S('#9ad46e', '#7ab852', '#5e983c', '#46782a', '#325a1e'), spots('#4e8232', { cell: 5, r: 1.6, seed: 9, amount: 0.45 }));

// Cascading translucent waterfall curtains & churning white seafoam (0-thick masked planes -> zero wireframe edges!)
const waterStream = (f, x, y) => ((x + Math.floor(y / 3)) % 3 === 0 ? -0.8 : (x % 2 === 0 ? 0.55 : -0.15));
const waterM = { ramp: ['#f0feff', '#b8eeff', '#78cef8', '#4aaae6', '#2e88cc'], smooth: true, alpha: 172, pattern: waterStream };
const waterDeep = { ramp: ['#d6f8ff', '#92dafa', '#58b8ec', '#3492d2'], smooth: true, alpha: 148, pattern: waterStream };
const foamM = { ramp: ['#ffffff', '#e8fbff', '#c6eefc', '#9cd8f4'], smooth: true, alpha: 224 };
// Emissive luminous cyan-aqua cavern eyes & spring heart-core
const aquaGlow = glow(S('#ffffff', '#b8ffff', '#60ecff', '#24bce8', '#1488b8'));
const darkCavern = S('#162428', '#0e181c', '#080e10');

// Frothy waterfall curtain mask (continuous rushing water sheet on top, breaking into frothy streams at bottom!)
const fallMask = seed => (f, x, y, w, h) => {
  if (y < h - 6) return true;
  if (y < h - 3) return (x + seed) % 5 !== 0;
  return ragged(3, seed)(f, x, y, w, h) && ((x + seed) % 3 !== 0);
};

const bones = [
  // Colossal gorilla-stanced torso core: huge forward-shifted rocky ribcage + deep glowing spring cleft
  { name: 'body', pivot: [0, 22, 0], cubes: [
    // Massive inner cliff-torso core
    B([-12, 19, -15], [24, 15, 18], cliffDark),
    // Mid-back boulder mass sloping down toward haunches
    B([-10, 17, 2], [20, 12, 13], cliffLight),
    // Broad rocky haunches
    B([-9, 15, 13.5], [18, 10, 9], cliffDark),
    // Glowing cyan water-spring heart visible inside the chest waterfall basin
    B([-5, 18.2, -11.5], [10, 6, 4], aquaGlow),
    // Seafoam spill crest lip right over the back/chest waterfall chute (width 11 -> clear of forelegs at ±6!)
    B([-7, 32, 6.5], [14, 3, 4], foamM),
    B([-5.5, 17.5, -14.8], [11, 2, 3], foamM),
  ] },
  // Asymmetric stacked cliff-boulders forming monumental gorilla shoulders (left higher, right ruggedly tiered)
  rotBox('shoulder_l_main', 'body', [-11.5, 34, -9], [15, 13, 15], [8, 14, -12], cliffLight),
  rotBox('shoulder_l_cap', 'body', [-12, 41, -7.5], [11, 6, 11], [-6, 22, -18], cliffLight),
  rotBox('shoulder_r_main', 'body', [11, 32.5, -8.5], [14, 11, 14], [-8, -16, 14], cliffLight),
  rotBox('shoulder_r_cap', 'body', [10.5, 38.5, -6.5], [10, 5, 10], [10, -24, 10], cliffDark),
  rotBox('crest_center', 'body', [-1, 36.5, -4], [12, 8, 11], [14, 8, -4], cliffLight),
  rotBox('back_slab_l', 'body', [-7.5, 29, 6.5], [10, 8, 10], [16, 18, -14], cliffDark),
  rotBox('back_slab_r', 'body', [7.5, 28, 7.5], [10, 7, 10], [18, -18, 12], cliffLight),
  rotBox('rump_crest', 'body', [0, 26, 16.5], [12, 6, 9], [22, 0, 0], cliffLight),
  // Lush moss drapes & cliff ferns sprouting atop the craggy shoulders
  rotBox('moss_l', 'body', [-12, 44, -8], [9, 3, 9], [-6, 22, -18], mossM, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 7)(f, x, y, w, h) }),
  rotBox('moss_r', 'body', [10.5, 41, -6.5], [8, 2, 8], [10, -24, 10], mossM),
  rotBox('fern_0', 'body', [-9, 46, -10], [4, 5, 0], [-10, 20, -14], mossM, { mask: tufts(3, 11) }),
  rotBox('fern_1', 'body', [-1, 41.5, -4], [5, 5, 0], [8, -15, 10], mossM, { mask: tufts(3, 19) }),
  rotBox('fern_2', 'body', [8, 43, -5], [4, 4, 0], [-12, -30, 18], mossM, { mask: tufts(2, 23) }),

  // Craggy elemental rock head jutting menacingly forward beneath the towering cliff shoulders
  { name: 'head', parent: 'body', pivot: [0, 25, -15.5], cubes: [
    // Heavy carved granite cranium (y 19.4..30.4 -> distinct from body bottom y=19)
    B([-6.5, 19.4, -25.5], [13, 11, 11], cliffLight),
    // Deep recessed dark-cavern eye socket recess across the face
    B([-5.5, 22.5, -26.2], [11, 4, 2], darkCavern),
    // Two piercing glowing cavernous cyan-aqua elemental eyes!
    B([-4.5, 23.5, -26.8], [3, 2, 1], aquaGlow, { detail: { north: (x, y) => (x === 1 && y === 0 ? '#ffffff' : null) } }),
    B([1.5, 23.5, -26.8], [3, 2, 1], aquaGlow, { detail: { north: (x, y) => (x === 1 && y === 0 ? '#ffffff' : null) } }),
    // Heavy projecting craggy lower jaw + water-trickle chin
    B([-5, 16.5, -26.5], [10, 4, 8], cliffDark),
    B([-3.5, 15.8, -27], [7, 2, 1], foamM),
  ] },
  // Overhanging mossy cliff brow ridge framing the glowing cavern eyes
  rotBox('head_brow', 'head', [0, 29.8, -23.5], [15, 4, 10], [-12, 0, 0], cliffLight),
  rotBox('head_moss', 'head', [0, 32, -23], [14, 2, 8], [-12, 0, 0], mossM),
  rotBox('head_cheek_l', 'head', [-7, 22, -22], [3, 7, 7], [6, 16, -10], cliffDark),
  rotBox('head_cheek_r', 'head', [7, 22, -22], [3, 7, 7], [6, -16, 10], cliffDark),

  // Four MASSIVE grounded cliff-pillar limbs (heavier gorilla front arms, sturdy rocky hind legs; ALL flat at y = 0.00!)
  ...[['leg_fl', -1], ['leg_fr', 1]].map(([n, s]) => ({
    name: n, parent: 'body', pivot: [s * 11.5, 22, -10],
    cubes: [
      B([s * 11.5 - 5.5, 12, -15.5], [11, 11, 11], cliffLight),        // huge boulder upper arm
      B([s * 11.5 - 4.5, 3, -14.5], [9, 10, 9], cliffDark),            // sturdy stone forearm
      B([s * 11.5 - 6, 0, -17], [12, 3, 12], cliffLight),              // broad rooted stone knuckle-foot at y = 0
      B([s * 11.5 - 5, 3.1, -16.5], [3, 2, 3], cliffDark),             // front stone toe ridge
      B([s * 11.5 + 1.0, 3.1, -16.5], [3, 2, 3], cliffDark),
    ],
  })),
  ...[['leg_bl', -1], ['leg_br', 1]].map(([n, s]) => ({
    name: n, parent: 'body', pivot: [s * 9.5, 17, 13.5],
    cubes: [
      B([s * 9.5 - 4.5, 9, 9], [9, 9, 9], cliffLight),                 // thick rock haunch thigh
      B([s * 9.5 - 3.5, 3, 10], [7, 7, 7], cliffDark),                 // stone pillar shin
      B([s * 9.5 - 5, 0, 8], [10, 3, 10], cliffLight),                 // grounded rock foot at y = 0
    ],
  })),

  // Multi-layered cascading translucent waterfall sheets + foaming base spray (auto-sway subtly via tent_0..4!)
  // Every translucent sheet sits on a distinct plane (0 Z-fights, 0 translucent overlaps!)
  { name: 'tent_0', parent: 'body', pivot: [0, 18.5, -13], cubes: [
    // Front chest waterfall pouring down between the giant forelegs
    B([-6, 0.5, -14], [12, 18, 0], waterM, { mask: fallMask(3) }),
    B([-5, 0.5, -12.2], [10, 17, 0], waterDeep, { mask: fallMask(7) }),
    B([-7, 0.1, -15.5], [14, 2, 4], foamM),                            // churning splash foam at foot
  ] },
  { name: 'tent_1', parent: 'body', pivot: [0, 32, 9], cubes: [
    // Broad main waterfall spilling off the cleft on the upper back down behind the haunches
    B([-7, 1, 9.5], [14, 31, 0], waterM, { mask: fallMask(11) }),
    B([-6, 1, 11.2], [12, 29, 0], waterDeep, { mask: fallMask(17) }),
  ] },
  { name: 'tent_2', parent: 'body', pivot: [-13, 28, -1], cubes: [
    // Left flank waterfall pouring down the mossy cliff side
    B([-13.8, 1, -7], [0, 26, 16], waterM, { mask: fallMask(23) }),
  ] },
  { name: 'tent_3', parent: 'body', pivot: [13, 28, -1], cubes: [
    // Right flank waterfall pouring down the mossy cliff side
    B([13.8, 1, -7], [0, 26, 16], waterM, { mask: fallMask(29) }),
  ] },
  { name: 'tent_4', parent: 'body', pivot: [0, 18, 0], cubes: [
    // Inner belly curtain hanging beneath the stone ribcage
    B([-8, 1, -1], [16, 17, 0], waterDeep, { mask: fallMask(37) }),
  ] },
];

module.exports = { waterfall_giant: { render: 'translucent', bones } };
