// Bygone Effigy (Act 1 Overgrowth Elite — #65 rework)
// STS2 art: towering ancient classical statue in weathered grey-green stone standing on a stepped moss-overgrown
// carved plinth — broad chiseled bare right chest and articulated heavy stone arms, diagonal draped stone toga
// swept over the left shoulder and falling into sculpted pleats and a hanging forearm cloth fold, solemn rune-carved
// idol face beneath curly carved stone hair, faint glowing jade-cyan rune fissures across stone cracks, and a
// monumental carved stone crescent scythe held upright in the right hand.
//
// SCRIPTED bones: body (root, includes plinth + grounded stone legs so legs never clip through plinth when moving),
// head, arm_l, arm_r (weapon scythe parented here). sleep=3. Render: cutout + glow (auto-detected). Grounded yMin = 0.
const { S, pat, glow, all, spots, shine, plate, folds, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

const stoneMoss = all(
  spots('#6a8e48', { cell: 6, r: 1.8, seed: 7, amount: 0.65, faces: ['up', 'north', 'south', 'east', 'west'] }),
  spots('#526050', { cell: 8, r: 2.0, seed: 19, amount: 0.35 }),
  shine(0.55, 0.32)
);
const stoneM = pat(S('#dce4d4', '#c2ccb8', '#a6b29e', '#889480', '#6c7866', '#525e4e'), stoneMoss);
const stoneDark = pat(S('#aab6a2', '#8e9a86', '#727e6c', '#586454', '#404a3e'), stoneMoss);
const plinthM = pat(S('#cfd8c6', '#b2bea8', '#94a08c', '#768270', '#5a6656'), all(
  plate({ rows: 4, rivet: false, rim: true, shineAt: 0.28 }),
  spots('#5e883e', { cell: 5, r: 1.9, seed: 31, amount: 0.8 })
));
const togaM = pat(S('#e8eee0', '#ced8c6', '#b2beb0', '#94a292', '#768474'), all(folds(3), shine(0.6, 0.35)));
const curlM = pat(S('#c4ceb8', '#a6b29c', '#889480', '#6a7664'), (f, x, y) => ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0 ? -0.45 : 0.55));
const mossM = pat(S('#92be56', '#74a040', '#5a8230', '#426422'), spots('#3a561c', { cell: 4, r: 1.4, seed: 5, amount: 0.55 }));
const runeGlow = glow(S('#d4fff6', '#78f2dc', '#38c8b4', '#1e9284'));
const bladeM = pat(S('#edf2e6', '#d2dcc8', '#b2bea8', '#8c9884', '#687462'), all(plate({ rim: true, rivet: false }), shine(0.95, 0.25)));

const idolFace = (x, y) => {
  if (y === 1 && x >= 1 && x <= 5) return '#6e7a68';
  if (y === 2 && (x === 1 || x === 2 || x === 4 || x === 5)) return '#2c362c';
  if (x === 3 && (y === 2 || y === 3)) return '#e2ead8';
  if (y === 4 && (x === 2 || x === 4)) return '#788472';
  if (y === 5 && x >= 2 && x <= 4) return '#5c6858';
  return null;
};

const plinthRune = (x, y, w) => {
  const cx = Math.floor(w / 2);
  if ((x === cx || x === cx - 1) && y >= 1 && y <= 3) return '#58d4be';
  if (y === 2 && (x === cx - 3 || x === cx + 2)) return '#44a896';
  return null;
};

const bones = [
  // ---- Root body: classical statue torso + draped stone toga + legs firmly anchored to carved mossy plinth ----
  { name: 'body', pivot: [0, 18, 0], cubes: [
    B([-4.2, 6.8, -2.5], [4, 10, 5], stoneDark),
    B([0.2, 6.8, -2.5], [4, 10, 5], stoneDark),
    B([-4.4, 6.5, -4], [4, 2, 6], stoneM),
    B([0.4, 6.5, -4], [4, 2, 6], stoneM),
    B([-6, 12.5, -4.3], [12, 10, 8], togaM, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 13)(f, x, y, w, h) }),
    // waist belt sash (z = -4.0..+4.0, wider than chest z = -3.6..+3.4 -> ZERO coplanar overlap!)
    B([-5.5, 21.5, -4.0], [11, 3, 8], stoneDark),
    // broad heroic bare stone chest (z = -3.6..+3.4)
    B([-6, 23.8, -3.6], [12, 10, 7], stoneM),
    // sculpted pectoral relief on bare right chest
    B([0.4, 27.2, -4.2], [5, 5, 1], stoneM),
    // glowing jade-cyan rune fissure cracking across bare chest (offset cleanly in Z so zero coplanar!)
    B([1.5, 26.2, -4.4], [1, 4, 1], runeGlow),
    B([2.2, 28.4, -4.55], [2, 1, 1], runeGlow),
    // thick classical neck (x = -2.5..+2.5)
    B([-2.5, 33.2, -2.5], [5, 3, 5], stoneM),
  ] },
  rotBox('toga_sash_f', 'body', [-2.2, 29.2, -3.8], [6, 12, 2], [0, 0, -28], togaM),
  rotBox('toga_sash_b', 'body', [-2.2, 29.2, 3.6], [6, 12, 2], [0, 0, -28], togaM),
  rotBox('toga_shldr', 'body', [-5.8, 33.2, 0], [5, 3, 8], [0, 0, -14], togaM),
  rotBox('moss_back', 'body', [-3.5, 34.4, 1.8], [6, 2, 5], [-10, 8, -12], mossM),

  // ---- Stepped carved mossy stone plinth (child of body, cleanly grounded at y = 0) ----
  { name: 'plinth', parent: 'body', pivot: [0, 3, 0], cubes: [
    B([-9, 0, -9], [18, 2, 18], stoneDark),
    B([-7.5, 1.8, -7.5], [15, 5, 15], plinthM, { detail: { north: plinthRune, east: plinthRune, west: plinthRune } }),
    B([-8.5, 6, -8.5], [17, 1, 17], stoneM),
    B([-8.8, 4.4, -8.8], [4, 3, 4], mossM, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 7)(f, x, y, w, h) }),
    // right corner moss tuft (top at 6.5 vs mid-block top 6.8 -> ZERO coplanar!)
    B([5.2, 4.5, -8.7], [4, 2, 3], mossM),
  ] },

  // ---- Solemn Rune-Carved Classical Stone Head + Curly Hair Crown ----
  { name: 'head', parent: 'body', pivot: [0, 35.5, 0], cubes: [
    B([-3.5, 35.5, -3.5], [7, 7, 7], stoneM, { detail: { north: idolFace } }),
    B([-2.4, 39.6, -3.7], [1, 1, 1], runeGlow),
    B([1.4, 39.6, -3.7], [1, 1, 1], runeGlow),
    // chiseled jaw/beard chin block (width 4 -> x=-2..+2, clears neck x=-2.5..+2.5!)
    B([-2, 34.8, -3.6], [4, 2, 4], stoneDark),
    // lush classical sculpted curly stone hair crown (north at -4.0)
    B([-4, 41.8, -4], [8, 3, 8], curlM),
    // back hair waves (top at 42.1 vs skull top 42.5 -> ZERO coplanar!)
    B([-4.2, 37.1, 1.2], [8, 5, 3], curlM),
  ] },
  // Tilted classical stone curl locks (north at -3.6 vs crown north at -4.0 -> ZERO coplanar!)
  rotBox('curl_l', 'head', [-4.2, 40.5, -1.1], [2, 5, 5], [0, 0, 10], curlM),
  rotBox('curl_r', 'head', [4.2, 40.5, -1.1], [2, 5, 5], [0, 0, -10], curlM),
  rotBox('crown_moss', 'head', [1.5, 44.6, -0.5], [5, 2, 5], [6, 15, -8], mossM),

  // ---- Heavy Articulated Left Arm + Draped Stone Toga Fold ----
  { name: 'arm_l', parent: 'body', pivot: [-7.8, 32, 0], rot: [8, 0, 8], cubes: [
    B([-10.5, 24.5, -2.5], [5, 9, 5], togaM),
    B([-10, 17, -2.2], [4, 8, 4], stoneM),
    B([-10.2, 14.5, -2.4], [4, 3, 4], stoneDark),
    B([-11.2, 10, -2.8], [3, 12, 6], togaM, { mask: (f, x, y, w, h) => f === 'up' || f === 'down' || ragged(2, 23)(f, x, y, w, h) }),
  ] },

  // ---- Heavy Articulated Bare Stone Right Arm + Monumental Carved Stone Crescent Scythe ----
  { name: 'arm_r', parent: 'body', pivot: [7.8, 32, 0], rot: [-14, 0, -6], cubes: [
    B([5.8, 28, -2.8], [5, 6, 6], stoneM),
    B([6.2, 22, -2.2], [4, 7, 4], stoneM),
    B([9.8, 24.5, -1], [1, 3, 1], runeGlow),
    B([6.4, 15, -2.4], [4, 8, 4], stoneDark),
    B([6.2, 12.8, -2.6], [4, 3, 5], stoneM),
  ] },
  // Monumental 3D Carved Stone Scythe (shaft bottom kept >= y=1 so model yMin === 0.00!)
  { name: 'weapon', parent: 'arm_r', pivot: [8.4, 14.5, -0.5], rot: [12, 0, -4], cubes: [
    B([7.4, 2.5, -1.5], [2, 41, 2], stoneDark),
    B([6.9, 1.2, -2], [3, 3, 3], stoneM),
    B([6.6, 40.5, -2.5], [4, 4, 4], stoneM),
    B([7.9, 41.5, -3], [1, 2, 1], runeGlow),
  ] },
  rotBox('scythe_b0', 'weapon', [8.4, 43.8, -6.8], [2, 5, 9], [16, 0, 0], bladeM),
  rotBox('scythe_b1', 'weapon', [8.4, 41.2, -14.2], [2, 4, 8], [40, 0, 0], bladeM, { inflate: -0.08 }),
  rotBox('scythe_b2', 'weapon', [8.4, 35.8, -19.5], [1, 3, 7], [66, 0, 0], bladeM),
  rotBox('scythe_rune', 'weapon', [8.4, 41.8, -8.2], [1, 1, 7], [20, 0, 0], runeGlow, { inflate: 0.08 }),
];

module.exports = { bygone_effigy: { render: 'cutout', glow: true, scale: 1.3, bones } };
