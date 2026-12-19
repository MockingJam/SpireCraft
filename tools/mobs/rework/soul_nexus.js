// Soul Nexus (Glory Elite — Soul Sand Valley, issue #65) — rework 2026-12-19 (Round 2 polish).
// STS2 identity (docs/design/glory.md, specs_glory_v2b.js) + monumental Glory relic depth:
//   giant blazing crimson eye (head, tracks player!) set deep inside a sculpted dark-violet calyx & thorny eyelids,
//   framed by a fierce radiating double-tiered 12-petal spiky purple starburst blossom crown, borne atop a sinuous
//   S-curved violet eldritch stalk cinched by gilded-obsidian relic collars & hovering grasping root-talons (yMin>=2),
//   8 gracefully tapered animated curling purple tendrils with crimson-tipped leafy buds (tent_0..7),
//   and a wide orbiting gilded-obsidian runic halo carrying 4 glowing crimson/amethyst Maelstrom soul-orbs (orbit).
// Animated bones (SCRIPTED): body, head, tent_0..tent_7, orbit.
const { S, pat, glow, all, stripes, shine, plate, B, rotBox } = require('../kit2');

// ---- Palette: eldritch amethyst-violet stalk & petals, deep velvet calyx, obsidian & burnished gold relic rings, blazing crimson eye
const stalkMat    = pat(
  S('#d4b4fc', '#aa84dc', '#845cb8', '#623e94', '#44286c'),
  all(stripes('#341c56', { period: 4, width: 1, amount: 0.55 }), shine(0.85, 0.3)),
);
const calyxMat    = pat(
  S('#b88ee8', '#8c60be', '#663e96', '#46266e', '#2c1648'),
  all(stripes('#2a1246', { period: 3, width: 1, axis: 'x', amount: 0.45 }), shine(0.8, 0.35)),
);
const petalIn     = pat(S('#f6d8ff', '#d09cf6', '#a066da', '#723ea8', '#4e267a'), shine(1.15, 0.35));
const petalOut    = pat(S('#d69ef6', '#a466d4', '#783ea6', '#52267a', '#361654'), shine(0.95, 0.3));
const obsidian    = pat(S('#645a76', '#463e56', '#2e283a', '#1c1826', '#100d18'), plate({ rows: 0, rivet: true }));
const relicGold   = pat(S('#fff4b8', '#f2cc62', '#cc9a34', '#92681c'), shine(1.2, 0.3));
const crimsonGlow = glow(S('#fff2f0', '#ff8a92', '#f0283c', '#b41022'));
const petalTipGlow = glow(S('#ffb8d0', '#f65078', '#c41c48', '#820c2c'));
const soulOrb     = glow(S('#fff4ff', '#ff98dc', '#d848b8', '#981e80'));
const eyeBase     = glow(S('#fff4f4', '#ffc4cc', '#f05064', '#b8182c'));

// 9x9 blazing eldritch crimson eye: pearlescent sclera, fiery scarlet iris, vertical obsidian slit pupil & white glint
const giantEyeDetail = (x, y, w, hh) => {
  const cx = (w - 1) / 2, cy = (hh - 1) / 2;
  const dx = x - cx, dy = y - cy;
  const d = Math.hypot(dx, dy);
  if (d > 4.6) return '#3c1638';
  if ((x === 2 && y === 2) || (x === 3 && y === 2 && d < 2.5)) return '#ffffff';
  if (Math.abs(dx) <= 0.6 && Math.abs(dy) <= 2.3) return '#120206';
  if (Math.abs(dx) <= 1.2 && Math.abs(dy) <= 2.6 && d < 2.4) return '#ff6a38';
  if (d < 2.9) return '#ff2436';
  if (d < 3.6) return '#b80c1e';
  return d > 4.1 ? '#f4b0bc' : '#fff0f2';
};

// ---- Hovering grasping dark-obsidian & amethyst root-talons beneath the gilded relic base collar (yMin >= 2.0)
const roots = [0, 1, 2, 3, 4, 5].flatMap(k => {
  const a = (k / 6) * Math.PI * 2 + 0.25;
  const rx = Math.round(Math.sin(a) * 32), rz = Math.round(-Math.cos(a) * 32);
  const cx = Math.cos(a) * 4.4, cz = Math.sin(a) * 4.4;
  return [
    rotBox('root_' + k, 'body', [cx, 5.5, cz], [2, 5, 2], [rx, 0, rz], calyxMat),
    rotBox('root_' + k + '_tip', 'root_' + k, [cx * 1.15, 2.8, cz * 1.15], [1, 3, 1], [-rx * 0.5, 0, -rz * 0.5], obsidian),
  ];
});

// ---- Radiating double-tiered spiky purple petal crown (12 sculpted angled petals flaring OUTWARD around the giant eye!)
// Note: rz > 0 tips an upward part (+Y) toward +X, so outward radial angle from +X is deg = 90 - aDeg!
const petals = [
  // Inner tier: 6 bold spiky bright-amethyst petals radiating outward and cupping slightly forward
  ...[0, 1, 2, 3, 4, 5].flatMap(k => {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const deg = 90 - Math.round((a * 180) / Math.PI);
    const r = 6.6;
    const px = Math.cos(a) * r, py = 27.5 + Math.sin(a) * r;
    return [
      rotBox('petal_in_' + k, 'head', [px, py, -1.3], [3, 5, 1], [16, 0, deg], petalIn),
      rotBox('petal_in_' + k + 't', 'petal_in_' + k, [px, py + 3.6, -1.3], [2, 3, 1], [12, 0, 0], petalTipGlow),
    ];
  }),
  // Outer tier: 6 longer sweeping dark-violet spiky petals offset by 30°, flaring gracefully outward behind inner tier
  ...[0, 1, 2, 3, 4, 5].flatMap(k => {
    const a = (k / 6) * Math.PI * 2;
    const deg = 90 - Math.round((a * 180) / Math.PI);
    const r = 7.4;
    const px = Math.cos(a) * r, py = 27.5 + Math.sin(a) * r;
    return [
      rotBox('petal_out_' + k, 'head', [px, py, 1.6], [4, 6, 1], [-18, 0, deg], petalOut),
      rotBox('petal_out_' + k + 't', 'petal_out_' + k, [px, py + 4.2, 1.6], [2, 4, 1], [-14, 0, 0], petalIn),
    ];
  }),
];

// ---- 8 gracefully tapered animated curling tendrils (tent_0..tent_7 — ALL 8 waved automatically by SpireMobModel.scripted()!)
// Tapering [2,6,2] -> [1,5,1] -> leaf [3,4,1] gives organic elegance AND zero coplanar Z-fighting!
const tendrilDefs = [
  // [parent, y, yawDeg, outSide, spreadAngle, curlMid, curlLeaf]
  ['body',     10.0,   32, -1, 78, -38, -26],  // tent_0: lower front-left wide sweep
  ['body',     10.0,  -32,  1, 78, -38, -26],  // tent_1: lower front-right wide sweep
  ['body',     13.2,    8, -1, 68, -42, -30],  // tent_2: mid-left graceful S-curl
  ['body',     13.2,   -8,  1, 68, -42, -30],  // tent_3: mid-right graceful S-curl
  ['stem_mid', 17.0,  -34, -1, 56, -44, -28],  // tent_4: upper-back-left framing blossom
  ['stem_mid', 17.0,   34,  1, 56, -44, -28],  // tent_5: upper-back-right framing blossom
  ['body',     10.8,  -66, -1, 74, -40, -24],  // tent_6: rear-left balancing silhouette
  ['body',     10.8,   66,  1, 74, -40, -24],  // tent_7: rear-right balancing silhouette
];
const tendrils = tendrilDefs.flatMap(([par, y, ry, s, spread, cMid, cLeaf], i) => {
  const n = 'tent_' + i;
  const x0 = s * 2.2;
  return [
    {
      name: n, parent: par, pivot: [x0, y, 0], rot: [0, ry, s * spread],
      cubes: [B([x0 - 1, y, -1], [2, 6, 2], stalkMat)],
    },
    {
      name: n + '_mid', parent: n, pivot: [x0, y + 5.8, 0], rot: [6, 0, s * cMid],
      cubes: [B([x0 - 0.5, y + 5.8, -0.5], [1, 5, 1], calyxMat)],
    },
    {
      name: n + '_leaf', parent: n + '_mid', pivot: [x0, y + 10.6, 0], rot: [6, 0, s * cLeaf],
      cubes: [
        B([x0 - 1.5, y + 10.6, -0.5], [3, 4, 1], petalIn),
        B([x0 - 0.5, y + 14.6, -0.5], [1, 2, 1], petalTipGlow),
      ],
    },
  ];
});

// ---- Wide orbiting gilded-obsidian runic halo & 4 glowing Maelstrom soul-orbs (placed at 45° diagonals so eye & stalk stay 100% clear!)
const orbitParts = [0, 1, 2, 3].flatMap(k => {
  const a = (k / 4) * Math.PI * 2 + Math.PI / 4;   // 45°, 135°, 225°, 315° -> never blocks center eye!
  const R = 14.2;
  const ox = Math.cos(a) * R, oz = Math.sin(a) * R;
  const oy = 20.5 + (k % 2 === 0 ? 2.5 : -2.5);
  // Sleek tilted dark-obsidian & gold runic ward-shard orbiting cleanly below each Maelstrom orb (zero coplanar faces!)
  const yaw = Math.round((-a * 180) / Math.PI);
  return [
    rotBox('orb_' + k, 'orbit', [ox, oy, oz], [2, 2, 2], [24, 45, 24], k % 2 === 0 ? crimsonGlow : soulOrb),
    rotBox('orb_ring_' + k, 'orb_' + k, [ox, oy, oz], [3, 1, 3], [0, 0, 0], relicGold),
    rotBox('halo_arc_' + k, 'orbit', [ox * 0.96, oy - 3.6, oz * 0.96], [1, 4, 2], [0, yaw, 16], obsidian),
    rotBox('halo_trim_' + k, 'halo_arc_' + k, [ox * 0.96, oy - 3.6, oz * 0.96], [2, 1, 3], [0, 0, 0], relicGold),
  ];
});

const bones = [
  // ---- Hovering gilded-obsidian relic base collar + glowing soul-heart + lower twisted purple stalk
  {
    name: 'body', pivot: [0, 10, 0],
    cubes: [
      // Hovering obsidian & continuous burnished gold relic collar (zero crossing overlaps!)
      B([-4.5, 6.8, -4.5], [9, 2, 9], obsidian),
      B([-5.0, 7.3, -5.0], [10, 1, 10], relicGold),
      // Glowing trapped crimson soul core pulsing underneath the collar
      B([-2.0, 4.2, -2.0], [4, 3, 4], crimsonGlow),
      // Lower ribbed twisted violet stalk shaft
      B([-2.5, 8.8, -2.5], [5, 7, 5], stalkMat),
      // Glowing crimson soul-vein nodes emerging along the lower stalk
      B([-1.0, 10.5, -2.9], [2, 4, 1], crimsonGlow),
      B([-1.0, 10.5,  1.9], [2, 4, 1], crimsonGlow),
    ],
  },
  ...roots,

  // ---- Sinuous S-curved mid stalk with upper gilded relic ring
  {
    name: 'stem_mid', parent: 'body', pivot: [0, 15.2, 0], rot: [8, 0, -10],
    cubes: [
      B([-2.0, 15.0, -2.0], [4, 7, 4], stalkMat),
      B([-3.0, 17.5, -3.0], [6, 2, 6], obsidian),
      B([-3.5, 18.0, -3.5], [7, 1, 7], relicGold),
    ],
  },
  // Upper calyx neck curving back upright to crown the giant eye
  {
    name: 'stem_top', parent: 'stem_mid', pivot: [0, 21.5, 0], rot: [-10, 0, 10],
    cubes: [
      B([-3.0, 20.5, -2.5], [6, 4, 5], calyxMat),
    ],
  },

  // ---- Head: MONUMENTAL 3D GIANT BLAZING CRIMSON EYE inside sculpted dark-violet organic calyx (tracks player!)
  {
    name: 'head', parent: 'stem_top', pivot: [0, 27.5, 0],
    cubes: [
      // Deep thick dark-violet organic blossom calyx housing the eyeball (rich 3D depth from side & back!)
      B([-5.5, 22.0, -2.0], [11, 11, 6], calyxMat),
      // Sculpted rounded dark-obsidian & violet back bulb + glowing crimson dorsal core
      B([-4.5, 23.0, 3.8], [9, 9, 3], obsidian),
      B([-3.0, 24.5, 6.6], [6, 6, 2], calyxMat),
      B([-1.0, 25.5, 8.2], [2, 4, 2], crimsonGlow),
      // Gilded relic brow-socket bezel rim framing the giant eye (width 10 != lid width 11 -> zero overlap!)
      B([-5.0, 22.5, -2.8], [10, 10, 1], relicGold),
      // HUGE luminous blazing crimson eyeball protruding cleanly in front of the bezel!
      B([-4.5, 23.0, -4.0], [9, 9, 2], eyeBase, { detail: { north: giantEyeDetail } }),
    ],
  },
  // Heavy sculpted curved thorny eyelids (width 12 -> east/west at ±6.0, clearing head[0] ±5.5 & bezel ±5.0!)
  rotBox('lid_top',    'head', [0, 32.8, -3.6], [12, 2, 3], [22, 0, 0], calyxMat),
  rotBox('lid_top_l',  'head', [-4.8, 31.8, -3.8], [4, 2, 2], [14, 0, 28], obsidian),
  rotBox('lid_top_r',  'head', [ 4.8, 31.8, -3.8], [4, 2, 2], [14, 0, -28], obsidian),
  rotBox('lid_bottom', 'head', [0, 22.2, -3.6], [12, 2, 3], [-20, 0, 0], calyxMat),
  ...petals,

  // ---- Orbiting gilded runic halo + 4 glowing soul-maelstrom orbs
  { name: 'orbit', parent: 'body', pivot: [0, 18.0, 0], cubes: [] },
  ...orbitParts,

  ...tendrils,
];

module.exports = { soul_nexus: { render: 'cutout', glow: true, bones } };
