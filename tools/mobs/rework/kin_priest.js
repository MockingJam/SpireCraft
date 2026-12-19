// Kin Priest, Boss rework (Act 1 Overgrowth; issue #66).
// STS2 identity: a towering tribal high-shaman echoing Kin Follower, almost engulfed in a magnificent layered
// haystack mantle of sweeping olive-gold palm fronds fanning high above and behind the shoulders; wearing an
// elaborate carved ivory bird-skull totem mask with a long hooked beak, bone antlers, and ONE eerie glowing
// teal spirit eye peering from its hollow socket; dark woven ceremonial robes with a warm leather-and-gold sash;
// green clawed hands and feet grounded cleanly at y = 0; gripping a tall rope-bound ritual staff topped with a
// carved totem cradle holding a vivid 3D glowing emerald-teal spirit flame.
//
// ScriptedDefs: grounded (hover = false). Auto-animated bones: body, head, arm_l, arm_r, leg_l, leg_r, cape, tent_0..7.
// Render: cutout, glow() on mask spirit eye & staff spirit flame (auto-detected into MobLayers.GLOW).
const { S, pat, glow, all, shine, folds, stripes, spots, B, rotBox } = require('../kit2');
const { horn, ragged } = require('./helpers');

// Layered olive-gold & sage palm fronds (midrib highlight + soft leaf ribs)
const frondRibs = (f, x, y, w) => {
  if (f === 'up' || f === 'down') return (x === Math.floor(w / 2) ? -0.9 : (x % 2 ? 0.45 : -0.15));
  return (x === Math.floor(w / 2) ? -0.8 : (x % 2 ? 0.4 : 0)) + (y < 2 ? 0.4 : 0);
};
const frondLight = pat(S('#e4e896', '#c8ce72', '#a8b256', '#889442', '#6a7630'), all(frondRibs, shine(0.55, 0.35)));
const frondDark = pat(S('#bcc46c', '#9ca852', '#7e8c3e', '#62702e', '#485420'), all(frondRibs, spots('#505e24', { cell: 6, r: 1.6, seed: 13, amount: 0.35 })));
const frondStalk = S('#a6b058', '#849040', '#64702e', '#485420');

// Carved aged ivory bird-skull mask & dark tribal ceremonial robe
const skullM = pat(S('#fffef4', '#f2ead6', '#dcd2b8', '#c0b498', '#9e9278'), shine(0.9, 0.3));
const beakM = pat(S('#ece4cc', '#d4cab0', '#b6aa90', '#92866e', '#6e6450'), shine(0.75, 0.3));
const robeM = pat(S('#545a46', '#404636', '#2e3428', '#20241c', '#141812'), folds(3));
const sashM = pat(S('#c48e54', '#a4703c', '#82542a', '#603c1c'), shine(0.65, 0.3));
const goldM = pat(S('#ffe888', '#eab840', '#c48c20', '#906210'), shine(1.1, 0.3));
const kinSkin = pat(S('#9ad492', '#78ba74', '#5b9c5a', '#427c44', '#2e5e32'), shine(0.65, 0.35));
const clawM = S('#3a4030', '#242a1e', '#141810');
// Rope-wrapped ritual staff wood
const staffM = pat(S('#b88c5c', '#966e44', '#745230', '#543a20'), stripes('#e2cea2', { period: 4, width: 1, axis: 'y', amount: 0.85 }));
// Emissive teal spirit eye & blazing emerald-mint spirit flame
const spiritEye = glow(S('#f0ffff', '#96fff0', '#4ae4cc', '#20b09e'));
const spiritFlame = glow(S('#f4fff8', '#a8ffd8', '#5ae8a8', '#28bc80', '#168a5c'));

// Tapered leaf blade mask for arched palm fronds (mx/y along blade length)
const palmBladeMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2;
  const t = y / Math.max(1, h - 1);
  const half = (w / 2) * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08));
  // subtle serrated palm leaflets along the outer edges
  const notch = (y % 3 === 1 && Math.abs(x - cx) > half - 0.8) ? 0.8 : 0;
  return Math.abs(x - cx) <= half - notch + 0.25;
};

// Sculpted tribal markings & hollow sockets on the 8x7 bird-skull mask front
const maskFace = (x, y) => {
  // Two deep hollow eye sockets (x=1..2 and x=5..6, y=2..4)
  if ((x >= 1 && x <= 2 && y >= 2 && y <= 4) || (x >= 5 && x <= 6 && y >= 2 && y <= 4)) return '#161412';
  // Red-ochre tribal forehead chevron & nasal stripe
  if (y === 0 && (x === 3 || x === 4)) return '#9e3c28';
  if (y === 1 && (x === 2 || x === 5)) return '#9e3c28';
  if (y === 5 && (x === 2 || x === 5)) return '#8a7e68';
  return null;
};

// 8 grand arching palm frond plumes fanning up & out behind the Priest (named tent_0..7 -> all 8 gently rustle in scripted()!)
const plumeSpecs = [
  [-62, -16, -24, 24, 22, 6],
  [-42, -8, -16, 26, 25, 6],
  [-20, 0, -8, 28, 27, 7],
  [0, 6, 0, 29, 28, 7],
  [20, 0, 8, 28, 27, 7],
  [42, -8, 16, 26, 25, 6],
  [62, -16, 24, 24, 22, 6],
  [0, -28, 0, 22, 20, 6],
];
const palmPlumes = plumeSpecs.map(([rz, rx, ry, py, len, bw], i) => {
  const bx = Math.round(Math.sin(rz * Math.PI / 180) * 5.5);
  const bz = 3.5 + (i === 7 ? 3.0 : Math.abs(i - 3) * 0.4);
  return {
    name: 'tent_' + i, parent: 'body', pivot: [bx, py, bz], rot: [-36 + rx, ry, rz],
    cubes: [
      B([bx - 0.5, py, bz - 0.5], [1, len - 3, 1], frondStalk),
      B([bx - bw / 2, py + 2, bz + 0.6], [bw, len, 0], i % 2 === 0 ? frondLight : frondDark, { mask: palmBladeMask }),
    ],
  };
});

const bones = [
  // Upright slightly stooped shaman torso grounded solidly through leg_l/leg_r at y = 0
  { name: 'body', pivot: [0, 14, 0], cubes: [
    // Layered dark ceremonial tunic skirt & chest
    B([-5.5, 6, -4], [11, 8, 8], robeM, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 5)(f, x, y, w, h) }),
    B([-6, 13.5, -4.5], [12, 9, 9], robeM),
    // Wide leather tribal sash with central golden totem buckle
    B([-6.5, 11.5, -5], [13, 3, 10], sashM),
    B([-2, 11, -5.6], [4, 4, 1], goldM, { detail: { north: (x, y) => ((x === 1 || x === 2) && (y === 1 || y === 2) ? '#328c7a' : null) } }),
    // Thick woven palm-frond mantle shoulders & upper haystack collar (distinct Z so 0 Z-fight)
    B([-8.5, 19.5, -3.5], [17, 7, 11], frondDark, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 11)(f, x, y, w, h) }),
    B([-7.5, 25.5, -2.0], [15, 5, 9], frondLight, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(1, 17)(f, x, y, w, h) }),
  ] },
  // Sloped woven frond shoulder drapes breaking up boxy shoulders
  rotBox('mantle_l', 'body', [-9, 19, -0.5], [4, 10, 9], [6, 0, 18], frondLight, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, 21)(f, x, y, w, h) }),
  rotBox('mantle_r', 'body', [9, 19, -0.5], [4, 10, 9], [6, 0, -18], frondLight, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(3, 27)(f, x, y, w, h) }),
  // Heavy sweeping frond cape down the back (auto-animates in scripted()!)
  { name: 'cape', parent: 'body', pivot: [0, 23, 5.5], rot: [16, 0, 0], cubes: [
    B([-7.5, 7, 5], [15, 17, 3], frondDark, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(4, 31)(f, x, y, w, h) }),
    B([-6, 9, 8.2], [12, 14, 2], frondLight, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(4, 37)(f, x, y, w, h) }),
  ] },
  ...palmPlumes,

  // Elaborate carved ivory bird-skull ceremonial mask + hooked beak + bone antlers + ONE glowing teal spirit eye
  { name: 'head', parent: 'body', pivot: [0, 23.5, -4], cubes: [
    // Deep green shaman neck/hood core behind the mask
    B([-3.5, 22, -5.5], [7, 7, 6], robeM),
    // Carved ivory bird-skull cranium
    B([-4, 21.5, -9.5], [8, 7, 6], skullM, { detail: { north: maskFace } }),
    // ONE eerie glowing emerald-teal spirit eye gleaming in the right socket (-X side)
    B([-3, 24, -10.1], [2, 2, 1], spiritEye, { detail: { north: (x, y) => (x === 0 && y === 0 ? '#ffffff' : null) } }),
    // Carved frond-and-bone brow diadem atop the skull
    B([-4.5, 28, -9], [9, 2, 6], frondLight),
    B([-2.5, 29.8, -9.6], [5, 2, 2], goldM),
    // Lower mandible beneath the beak
    B([-1.5, 20.5, -14.5], [3, 2, 6], beakM),
  ] },
  // Long curved predatory ivory bird beak (sloped upper bridge + hooked dark tip)
  rotBox('beak_upper', 'head', [0, 23.4, -12.8], [4, 3, 7], [14, 0, 0], skullM),
  rotBox('beak_tip', 'head', [0, 21.5, -16.8], [2, 3, 4], [38, 0, 0], beakM),
  // Small curved carved bone totem antlers crowning the bird-skull mask
  ...horn('antler_l', 'head', [-3.5, 29.5, -6.5], [[5, 1, -10, -28], [4, 1, 8, 20]], skullM),
  ...horn('antler_r', 'head', [3.5, 29.5, -6.5], [[5, 1, -10, 28], [4, 1, 8, -20]], skullM),

  // Left arm: clawed green tribal shaman hand raised slightly in arcane gesture
  { name: 'arm_l', parent: 'body', pivot: [-8, 20, -2], rot: [-28, 0, 14], cubes: [
    B([-9.5, 13, -3.5], [3, 8, 3], kinSkin),
    B([-10, 14, -4], [4, 2, 4], goldM),                               // tribal wrist cuff
    B([-10, 10, -4.5], [4, 3, 4], kinSkin),
    B([-9.8, 8.2, -5.2], [1, 2, 1], clawM),
    B([-8.2, 8.2, -5.4], [1, 2, 1], clawM),
    B([-6.8, 8.2, -5.0], [1, 2, 1], clawM),
  ] },

  // Right arm gripping the tall rope-bound ritual shaman staff with glowing emerald spirit flame
  { name: 'arm_r', parent: 'body', pivot: [8, 20, -2], rot: [-36, 0, -10], cubes: [
    B([6.5, 13, -3.5], [3, 8, 3], kinSkin),
    B([6, 14, -4], [4, 2, 4], goldM),
    B([6, 10, -4.5], [4, 3, 4], kinSkin),
  ] },
  // Staff counter-rotated upright (rx +36 cancels arm_r -36) so staff stands vertically; butt cleanly at y = 0.8 (NEVER underground!)
  { name: 'weapon', parent: 'arm_r', pivot: [8, 11.5, -3], rot: [36, 0, 10], cubes: [
    B([7, 1, -4], [2, 37, 2], staffM),                                // rope-wrapped staff (y 1..38 -> above ground!)
    B([6.5, 0.5, -4.5], [3, 1, 3], goldM),                            // bronze ferrule butt
    B([6, 36.5, -5], [4, 3, 4], goldM),                               // carved lantern collar
    // Four carved bone cradle prongs framing the spirit flame
    B([5.2, 38.5, -4.5], [1, 5, 1], skullM),
    B([9.8, 38.5, -4.5], [1, 5, 1], skullM),
    B([7.5, 38.5, -6.2], [1, 4, 1], skullM),
    B([7.5, 38.5, -1.6], [1, 4, 1], skullM),
    // 3D glowing emerald spirit flame blazing atop the staff!
    B([6.5, 39.5, -4.5], [3, 5, 3], spiritFlame),
    B([7, 44.6, -4], [2, 4, 2], spiritFlame),
    B([7.5, 48.7, -3.5], [1, 3, 1], spiritFlame),
  ] },
  rotBox('flame_wisp_l', 'weapon', [5.8, 43, -3.2], [2, 4, 2], [10, 15, -22], spiritFlame),
  rotBox('flame_wisp_r', 'weapon', [10.2, 42.5, -2.8], [2, 4, 2], [-12, -15, 24], spiritFlame),

  // Grounded green clawed legs & feet sitting dead-flat at y = 0.00
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n, parent: 'body', pivot: [s * 3.2, 7, 0],
    cubes: [
      B([s * 3.2 - 1.5, 2, -1.5], [3, 5, 3], kinSkin),
      B([s * 3.2 - 2, 0, -4], [4, 2, 6], kinSkin),
      B([s * 3.2 - 1.8, 0, -6], [1, 1, 2], clawM),
      B([s * 3.2 - 0.5, 0, -6], [1, 1, 2], clawM),
      B([s * 3.2 + 0.8, 0, -6], [1, 1, 2], clawM),
    ],
  })),
];

module.exports = { kin_priest: { render: 'cutout', bones } };
