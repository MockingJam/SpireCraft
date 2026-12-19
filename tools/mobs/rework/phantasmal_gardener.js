// Phantasmal Gardener (Act 1 Underdocks Elite — #65 rework)
// STS2 art: eerie hovering spectral garden-eel / marine spirit — a tall, slender ringed warm-tan eel-stalk curving
// gracefully in a sinuous S from a misty translucent tapered spectral tail up to a crowning coral-crimson anemone
// frill of radiating petal-spines; glowing cyan-aqua phantom eyes peeking beneath the floral crown; and long
// billowing translucent aqua ghost-ribbons & wispy lantern-tendrils streaming along the body's curves.
//
// SCRIPTED bones: body (root), seg_1..4 (S-curve wave), head, tent_0..3 (waving ghost ribbons).
// hover=true (SpireMobModel lifts root.y -= 2 + bob). Render: translucent + glow (auto-detected).
const { S, pat, glow, all, stripes, shine, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

const stalkM = pat(
  S('#fce8c2', '#e8ca9c', '#cca878', '#aa865a', '#866642'),
  all(stripes('#886640', { period: 3, width: 1, axis: 'y', amount: 0.65 }), shine(0.65, 0.32))
);
const stalkGhost = pat(
  jelly(195, '#d8f6f2', '#a8dfd8', '#7cc0b8', '#5a9e98'),
  all(stripes('#4c8882', { period: 3, width: 1, axis: 'y', amount: 0.5 }), shine(0.7))
);
const petalOuter = pat(S('#ffbaa8', '#f68674', '#dc564c', '#b43838', '#882428'), shine(0.85, 0.3));
const petalInner = pat(S('#ffe0c8', '#ffa490', '#eb6c5e', '#c64642'), shine(0.9, 0.35));
const wispM = jelly(142, '#e8ffff', '#a8f4ff', '#6cdcf0', '#44b8d8');
const wispGlow = glow(S('#f0ffff', '#90fcff', '#48dcf4'));
const lanternM = glow(S('#fff8d4', '#a8fff4', '#4ee8dc'));

// Billowing curving translucent ghost ribbon (3 chained tilted cuboids, distinct thicknesses -> ZERO Z-fighting!)
function ghostRibbon(name, parent, base, baseRot, segs) {
  const [x, y, z] = base;
  const bones = [];
  let cy = y, prev = parent;
  segs.forEach(([len, w, d, rx, rz, isGlow, inf], i) => {
    const bn = i === 0 ? name : name + '_' + i;
    bones.push({
      name: bn, parent: prev, pivot: [x, cy, z], rot: i === 0 ? baseRot : [rx, 0, rz],
      cubes: [B([x - w / 2, cy - len, z - d / 2], [w, len + 1, d], isGlow ? wispGlow : wispM, inf ? { inflate: inf } : undefined)],
    });
    cy -= len;
    prev = bn;
  });
  return bones;
}

const bones = [
  // ---- Hovering translucent spectral tail base (yMin ≈ 2) ----
  { name: 'body', pivot: [0, 8, 0], rot: [12, 0, 0], cubes: [
    B([-1, 2.2, -1], [2, 3, 2], stalkGhost),
    B([-1.5, 4.6, -1.5], [3, 5, 3], stalkGhost),
    B([-0.5, 1.8, -0.5], [1, 1, 1], wispGlow),
  ] },
  // ---- Graceful S-curved ringed garden-eel stalk (alternating inflate 0.06 eliminates joint east/west coplanarity!) ----
  { name: 'seg_1', parent: 'body', pivot: [0, 9.2, 0], rot: [22, 0, 0], cubes: [
    B([-2, 8.8, -2], [4, 7, 4], stalkM),
    B([-0.5, 11.5, 1.8], [1, 2, 1], wispGlow),
  ] },
  { name: 'seg_2', parent: 'seg_1', pivot: [0, 15.2, 0], rot: [-36, 0, 0], cubes: [
    B([-2, 14.8, -2], [4, 7, 4], stalkM, { inflate: 0.06 }),
    B([-0.5, 17.5, -2.2], [1, 2, 1], wispGlow),
  ] },
  { name: 'seg_3', parent: 'seg_2', pivot: [0, 21.2, 0], rot: [-26, 0, 0], cubes: [
    B([-1.5, 20.8, -1.5], [3, 7, 3], stalkM),
    B([-0.5, 23.5, 1.4], [1, 2, 1], wispGlow),
  ] },
  { name: 'seg_4', parent: 'seg_3', pivot: [0, 27.2, 0], rot: [36, 0, 0], cubes: [
    B([-1.5, 26.8, -1.5], [3, 6, 3], stalkM, { inflate: 0.06 }),
  ] },

  // ---- Spectral Eel Head + Glowing Phantom Eyes + Lush Flaring Coral-Red Floral Crest ----
  { name: 'head', parent: 'seg_4', pivot: [0, 32.2, 0], rot: [-14, 0, 0], cubes: [
    B([-2, 31.8, -2.5], [4, 4, 5], stalkM),
    B([-1.5, 32.2, -4.2], [3, 2, 2], stalkM),
    B([-2.2, 33.6, -2.0], [1, 1, 2], lanternM),
    B([1.2, 33.6, -2.0], [1, 1, 2], lanternM),
    // glowing floral lantern stamen core (width 2: x=-1..+1)
    B([-1, 35.6, -1], [2, 3, 2], lanternM),
  ] },
  // 8-petal flaring 3D coral-crimson anemone/floral crown (petal_b width 3 clears stamen width 2 -> ZERO Z-fighting!)
  rotBox('petal_f', 'head', [0, 38.4, -3.5], [3, 7, 1], [34, 0, 0], petalOuter),
  rotBox('petal_fl', 'head', [-2.8, 38.2, -2.5], [2, 7, 1], [26, 42, -26], petalInner),
  rotBox('petal_fr', 'head', [2.8, 38.2, -2.5], [2, 7, 1], [26, -42, 26], petalInner),
  rotBox('petal_l', 'head', [-3.8, 38.0, 0.2], [1, 8, 3], [-8, 0, -40], petalOuter),
  rotBox('petal_r', 'head', [3.8, 38.0, 0.2], [1, 8, 3], [-8, 0, 40], petalOuter),
  rotBox('petal_bl', 'head', [-2.6, 38.4, 2.6], [2, 8, 1], [-32, -38, -24], petalOuter),
  rotBox('petal_br', 'head', [2.6, 38.4, 2.6], [2, 8, 1], [-32, 38, 24], petalOuter),
  rotBox('petal_b', 'head', [0, 38.8, 3.8], [3, 9, 1], [-38, 0, 0], petalInner),

  // ---- 4 Long Billowing Translucent Spectral Aqua Ghost-Ribbons / Lantern Veils (tent_0..3) ----
  ...ghostRibbon('tent_0', 'seg_2', [-2.4, 19.5, 0.2], [16, 0, -40], [[6, 1, 4, 20, -14, false, 0.06], [6, 1, 3, -24, 18, false, 0], [5, 1, 2, 18, -12, true, 0]]),
  ...ghostRibbon('tent_1', 'seg_2', [2.4, 18.2, -0.4], [-14, 0, 38], [[6, 1, 4, -18, 14, false, 0.06], [6, 1, 3, 22, -18, false, 0], [5, 1, 2, -16, 12, true, 0]]),
  ...ghostRibbon('tent_2', 'seg_4', [-2.0, 31.0, 0.6], [-20, 0, -36], [[6, 1, 4, -16, -12, false, 0.06], [6, 1, 3, 24, 16, false, 0], [5, 1, 2, -18, 10, true, 0]]),
  ...ghostRibbon('tent_3', 'seg_4', [2.0, 30.4, 0.4], [18, 0, 34], [[6, 1, 4, 20, 12, false, 0.06], [6, 1, 3, -22, -16, false, 0], [5, 1, 2, 16, -10, true, 0]]),
];

module.exports = { phantasmal_gardener: { render: 'translucent', glow: true, scale: 1.0, bones } };
