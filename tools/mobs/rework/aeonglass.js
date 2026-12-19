// Aeonglass (Glory Boss, issue #66) — rework 2026-12-19 (Round 2).
// STS2 identity: awe-inspiring monumental floating celestial End-Boss hourglass construct — ornate gilded gold-and-obsidian
// double-bulb chassis with bowed arcane support pillars, glossy translucent teal-crystal glass chambers holding luminous
// glowing golden sand cones & falling sand stream, an ominous watching Celestial Eye-Dial centered at spec y = 31.0
// (matching ScriptedMonster.drawAimLine's getEyeY()-0.1 = 31.5 to within 0.5 px!), a crowning glowing teal celestial orb
// (`head`), and sweeping seamless circular gilded astrolabe orbital rings (`orbit` rotates continuously around Y).
//
// Bone tree (SCRIPTED auto-animated: body, head, orbit):
//   body (0, 27.5, 0)       ornate tiered gilded-obsidian base & crown capitals, hanging pendulum finial (yMin = 6.0 for ASLEEP!),
//                           4 bowed gilded support pillars, waist astrolabe collar, ominous watching Celestial Eye-Dial (y ≈ 31)
//   ├─ glass                translucent glossy teal-aquamarine double hourglass chambers (render: 'translucent', alpha 118)
//   ├─ sand                 blazing luminous golden upper sand, falling sand stream, and lower sand cone
//   ├─ orbit (0, 27.5, 0)   seamless 12-segment circular gilded halo ring w/ rune clasps + tilted seamless astrolabe hoop
//   └─ head (0, 44.8, 0)    4-petal gilded lotus cradle + radiant glowing teal Celestial Orb finial (tracks player!)
const { S, pat, glow, all, spots, stripes, shine, plate, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// ---- Palette
const goldBase = S('#fff6c0', '#f4d678', '#d6a846', '#a87c28', '#745016');
const gold = pat(goldBase, all(
  plate({ rows: 0, rivet: true, shineAt: 0.32 }),
  stripes('#8a621c', { period: 4, width: 1, axis: 'x', amount: 0.45 })
));
const brightGold = pat(S('#fffbe0', '#fae08a', '#deb24e', '#ae802a'), shine(1.15, 0.3));
const obsidian = pat(S('#4a4468', '#342e4e', '#221d38', '#141024', '#0a0814'), all(
  plate({ rows: 0, rivet: false, shineAt: 0.35 }),
  spots('#6a5a96', { cell: 5, r: 1.2, seed: 13, amount: 0.45 })
));
const glass = {
  ...jelly(118, '#ecfffc', '#b4f6e8', '#76e0cc', '#44bca8', '#289282'),
  pattern: all(shine(1.1, 0.28), stripes('#e0fff9', { period: 6, width: 1, axis: 'x', amount: 0.2 })),
};
// Rich radiant amber-gold sand so it shines vibrantly through the translucent teal glass!
const sandGlow = glow(pat(S('#fff8cc', '#ffdc6c', '#ecac2e', '#be7c16'), spots('#ffefb0', { cell: 4, r: 1.2, seed: 29, amount: 0.4 })));
const sandStream = glow(S('#ffffff', '#fff6c0', '#ffe066', '#e8a828'));
const tealOrb = glow(pat(S('#f4fffe', '#a8f8ec', '#52dcce', '#24a89e', '#147874'), shine(1.2, 0.3)));
const cyanGlow = glow(S('#ffffff', '#c8fff8', '#68ece0', '#2ab8b0'));

// Ominous watching Celestial Eye face detail (7x5 dial centered at y = 31.0 = exact beamEyeSpecY!)
const eyeDialDetail = (x, y, w, h) => {
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  const dx = (x - cx) / (w / 2), dy = (y - cy) / (h / 2);
  const d = Math.hypot(dx, dy);
  if (d > 1.05) return '#1c1730';
  if (d > 0.85) return '#f6d470';
  if (Math.abs(x - cx) <= 0.55 && Math.abs(y - cy) <= 1.65) return '#0a0716'; // razor vertical slit pupil
  if (x === Math.floor(cx) - 1 && y === Math.floor(cy) - 1) return '#ffffff'; // piercing starlight glint
  if (d < 0.55) return '#88fff4';
  return '#2ec8bc';
};

// 4 sleek bowed gilded support pillars curving gracefully outward around the glass bulbs
const pillars = [
  ['nw', -1, -1], ['ne', 1, -1], ['sw', -1, 1], ['se', 1, 1],
].flatMap(([tag, sx, sz]) => {
  const yaw = sx * sz * -45;
  const bx = sx * 6.0, bz = sz * 6.0;
  return [
    { name: 'pil_' + tag + '_dir', parent: 'body', pivot: [bx, 27.5, bz], rot: [0, yaw, 0], cubes: [] },
    // lower bowed gilded strut
    rotBox('pil_' + tag + '_lo', 'pil_' + tag + '_dir', [bx + sx * 1.4, 18.8, bz], [2, 13, 2], [0, 0, sx * 12], gold),
    // sculpted compact obsidian-and-gold waist knuckle (leaves glass waist open & readable!)
    rotBox('pil_' + tag + '_mid', 'pil_' + tag + '_dir', [bx + sx * 2.5, 27.5, bz], [3, 5, 3], [0, 0, 0], obsidian),
    rotBox('pil_' + tag + '_gem', 'pil_' + tag + '_dir', [bx + sx * 3.8, 27.5, bz], [1, 3, 2], [0, 0, 0], cyanGlow),
    // upper bowed gilded strut
    rotBox('pil_' + tag + '_hi', 'pil_' + tag + '_dir', [bx + sx * 1.4, 36.2, bz], [2, 13, 2], [0, 0, sx * -12], gold),
  ];
});

// Seamless 12-segment circular gilded halo ring + seamless tilted equatorial astrolabe hoop (0 Z-fighting!)
function buildOrbitRings() {
  const out = [];
  const cy = 27.5;
  // Grand vertical circular gilded halo ring (R = 16.8 clears caps cleanly by > 1 px, segLen = 9 makes it seamless!)
  const R = 16.8, N = 12;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    const x = Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    const rzDeg = Math.round(-(a * 180 / Math.PI));
    // Alternate slight negative inflate (-0.08) on odd arcs so overlapping joints have ZERO coplanar Z-fighting!
    out.push(rotBox('ring_arc_' + k, 'orbit', [x, y, 0], [2, 9, 2], [0, 0, rzDeg], gold, { inflate: k % 2 ? -0.08 : 0 }));
    const av = ((k + 0.5) / N) * Math.PI * 2;
    const vx = Math.cos(av) * (R + 0.1);
    const vy = cy + Math.sin(av) * (R + 0.1);
    const vrz = Math.round(-(av * 180 / Math.PI));
    const isCardinal = k % 3 === 0;
    if (vy < 43.4 && vy > 11.4) {
      out.push(rotBox('ring_node_' + k, 'orbit', [vx, vy, 0], [3, 2, 3], [0, 0, vrz], isCardinal ? brightGold : obsidian));
      if (isCardinal) {
        // diamond-tilted glowing teal star-gem hovering cleanly outside cardinal clasp (0 coplanar planes!)
        out.push(rotBox('ring_gem_' + k, 'orbit', [Math.cos(av) * (R + 2.8), cy + Math.sin(av) * (R + 2.8), 0], [2, 2, 2], [0, 0, vrz + 45], cyanGlow));
      }
    }
  }
  // Seamless tilted equatorial astrolabe hoop (8 overlapping segments len=11 at R=12.8, alternating inflate -> 0 Z-fighting!)
  out.push({ name: 'orbit_tilt', parent: 'orbit', pivot: [0, cy, 0], rot: [22, 0, 20], cubes: [] });
  const R2 = 12.8, N2 = 8;
  for (let k = 0; k < N2; k++) {
    const a = (k / N2) * Math.PI * 2;
    const x = Math.cos(a) * R2;
    const z = Math.sin(a) * R2;
    const ryDeg = Math.round(-(a * 180 / Math.PI));
    out.push(rotBox('eq_arc_' + k, 'orbit_tilt', [x, cy, z], [1, 1, 11], [0, ryDeg, 0], brightGold, { inflate: k % 2 ? -0.07 : 0 }));
    if (k % 2 === 0) {
      out.push(rotBox('eq_pip_' + k, 'orbit_tilt', [Math.cos(a) * (R2 + 1.1), cy, Math.sin(a) * (R2 + 1.1)], [2, 2, 2], [0, ryDeg, 45], cyanGlow));
    }
  }
  return out;
}

const bones = [
  // ---- BODY: ornate gilded-obsidian base & crown capitals, pendulum finial (yMin = 6.0!), waist ring & Celestial Eye-Dial
  {
    name: 'body', pivot: [0, 27.5, 0],
    cubes: [
      // === LOWER CAPITAL & HANGING CELESTIAL PENDULUM (strictly y >= 6.0 so ASLEEP stays cleanly hovering!) ===
      B([-1.0, 6.0, -1.0], [2, 2, 2], cyanGlow),
      B([-2.0, 7.6, -2.0], [4, 2, 4], brightGold),
      B([-5.0, 9.2, -5.0], [10, 2, 10], obsidian),
      B([-7.5, 10.8, -7.5], [15, 2, 15], gold),
      B([-6.0, 12.5, -6.0], [12, 2, 12], obsidian),

      // === CENTRAL WAIST ASTROLABE COLLAR & PINCH ===
      B([-4.5, 25.8, -4.5], [9, 3, 9], obsidian),
      B([-5.2, 26.5, -5.2], [10, 2, 10], gold),

      // === OMINOUS WATCHING CELESTIAL EYE-DIAL CENTERPIECE (y = 28.0..33.6, center y = 30.8 ≈ beamEyeSpecY 31.5!) ===
      B([-4.0, 28.0, -5.8], [8, 6, 2], gold),
      B([-3.5, 28.5, -6.2], [7, 5, 1], cyanGlow, { detail: { north: eyeDialDetail } }),
      // mirrored gilded clockwork seal on back (+Z)
      B([-3.5, 28.2, 4.6], [7, 5, 2], obsidian),
      B([-2.5, 29.2, 6.2], [5, 3, 1], brightGold),

      // === UPPER CROWN CAPITAL ===
      B([-6.0, 40.6, -6.0], [12, 2, 12], obsidian),
      B([-7.5, 42.2, -7.5], [15, 2, 15], gold),
      B([-4.5, 43.8, -4.5], [9, 1, 9], obsidian),
    ],
  },
  // sculpted golden eye-crest chevrons above & below the front Celestial Eye
  rotBox('eye_brow_l', 'body', [-2.2, 34.4, -6.0], [4, 1, 1], [0, 0, -18], brightGold),
  rotBox('eye_brow_r', 'body', [2.2, 34.4, -6.0], [4, 1, 1], [0, 0, 18], brightGold),
  rotBox('eye_chin_l', 'body', [-2.2, 27.6, -6.0], [4, 1, 1], [0, 0, 18], brightGold),
  rotBox('eye_chin_r', 'body', [2.2, 27.6, -6.0], [4, 1, 1], [0, 0, -18], brightGold),

  // 8 decorative corner golden cap spires flaring from top & bottom capitals
  ...[[-7.5, -7.5, -1, -1], [7.5, -7.5, 1, -1], [-7.5, 7.5, -1, 1], [7.5, 7.5, 1, 1]].flatMap(([x, z, sx, sz], i) => [
    rotBox('cap_lo_fin_' + i, 'body', [x, 10.0, z], [2, 3, 2], [sz * -22, 0, sx * -22], brightGold),
    rotBox('cap_hi_fin_' + i, 'body', [x, 44.8, z], [2, 3, 2], [sz * 22, 0, sx * 22], brightGold),
  ]),
  ...pillars,

  // ---- TRANSLUCENT TEAL-CRYSTAL DOUBLE HOURGLASS CHAMBERS (all Y/XZ bounds staggered from sand -> 0 Z-fighting!)
  {
    name: 'glass', parent: 'body', pivot: [0, 27.5, 0],
    cubes: [
      // Lower translucent glass chamber (y = 14.1..26.3)
      B([-5.2, 14.1, -5.2], [10, 6, 10], glass),
      B([-4.2, 19.7, -4.2], [8, 4, 8], glass),
      B([-2.8, 23.3, -2.8], [6, 3, 6], glass),
      // Upper translucent glass chamber (y = 29.0..41.1)
      B([-2.8, 29.0, -2.8], [6, 3, 6], glass),
      B([-4.2, 31.6, -4.2], [8, 4, 8], glass),
      B([-5.2, 35.1, -5.2], [10, 6, 10], glass),
    ],
  },

  // ---- LUMINOUS GLOWING GOLDEN SAND INSIDE THE GLASS (strictly >= 0.7 px inside walls & staggered Y -> 0 Z-fighting!)
  {
    name: 'sand', parent: 'body', pivot: [0, 27.5, 0],
    cubes: [
      // Fallen luminous golden sand mound in bottom bulb (y = 14.6..21.0)
      B([-4.0, 14.6, -4.0], [8, 3, 8], sandGlow),
      B([-2.8, 17.3, -2.8], [6, 2, 6], sandGlow),
      B([-1.5, 19.0, -1.5], [3, 2, 3], sandGlow),
      // Blazing continuous stream of falling golden sand pouring through center choke (y = 20.6..33.6!)
      B([-0.5, 20.6, -0.5], [1, 13, 1], sandStream),
      // Suspended luminous golden sand mass draining in upper bulb (y = 32.4..38.8!)
      B([-1.5, 32.4, -1.5], [3, 2, 3], sandGlow),
      B([-3.0, 34.1, -3.0], [6, 2, 6], sandGlow),
      B([-4.0, 35.8, -4.0], [8, 3, 8], sandGlow),
    ],
  },

  // ---- ORBITING CELESTIAL GOLDEN HALO & TILTED ASTROLABE HOOP (`orbit` rotates continuously around Y!)
  { name: 'orbit', parent: 'body', pivot: [0, 27.5, 0], cubes: [] },
  ...buildOrbitRings(),

  // ---- HEAD: Crowning Glowing Teal Celestial Orb cradled in 4 gilded lotus petals (staggered cubes -> 0 Z-fighting!)
  {
    name: 'head', parent: 'body', pivot: [0, 44.8, 0],
    cubes: [
      B([-1.5, 44.4, -1.5], [3, 2, 3], brightGold),
      B([-2.5, 46.1, -2.5], [5, 5, 5], tealOrb),
      B([-3.0, 47.0, -1.5], [6, 3, 3], tealOrb),
      B([-1.5, 47.4, -3.0], [3, 2, 6], tealOrb),
      B([-1.0, 45.7, -1.0], [2, 6, 2], cyanGlow),
    ],
  },
  rotBox('lotus_n', 'head', [0, 47.2, -3.8], [3, 4, 1], [34, 0, 0], brightGold),
  rotBox('lotus_s', 'head', [0, 47.2, 3.8], [3, 4, 1], [-34, 0, 0], brightGold),
  rotBox('lotus_l', 'head', [-3.8, 47.2, 0], [1, 4, 3], [0, 0, -34], brightGold),
  rotBox('lotus_r', 'head', [3.8, 47.2, 0], [1, 4, 3], [0, 0, 34], brightGold),
];

module.exports = { aeonglass: { render: 'translucent', glow: true, scale: 0.98, bones } };
