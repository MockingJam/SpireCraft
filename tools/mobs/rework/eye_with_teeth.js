// Eye With Teeth — Act 1 Misty Overgrowth rework (Issue #64, docs/REWORK.md M19)
// STS2 art: a ghostly, floating translucent pale-mint eldritch blossom summoned by Fogmog — a plump 3D
// luminescent eyeball bulb with a vertical dark-emerald slit pupil, ringed by sharp ivory-white teeth
// inside two cupped forward-curving layers of pointed translucent petals, with five wavy 3D beaded
// spectral tendrils trailing outward and back (NO paper-flat 2D wafer!).
//
// Required animated bones (SpireMobModel.scripted, hover=true): body (root), tent_0..tent_4.
// Size target: compact floating blossom core (~13x13x10 px) + graceful tendrils spanning ~28 px (~1.75 blocks).
const { S, pat, glow, shine, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// Translucent ghostly seafoam-mint flower tissue (layered inner bulb + translucent petals + glowing pupil)
const bulbM = pat(
  jelly(205, '#f2fff9', '#cef8e6', '#a0e8cc', '#76cfa8', '#52ae88'),
  shine(0.75, 0.3)
);
const calyxM = pat(jelly(195, '#c6f4e0', '#96deb8', '#68be96', '#469674'), shine(0.5, 0.35));
const petalM = pat(
  jelly(178, '#f6fffb', '#d4faea', '#a8ebd0', '#7ed4b2', '#58b490'),
  (f, x, y, w) => (x === Math.floor(w / 2) ? -0.65 : 0)
);
const tendM = pat(
  jelly(190, '#ecfff7', '#c2f4de', '#92e0be', '#66c29c'),
  (f, x, y) => (x % 3 === 0 ? -0.7 : 0)
);
const beadGlow = glow(S('#ffffff', '#d8ffee', '#98f8cc'));
const toothM = S('#ffffff', '#f4f0e0', '#dcd4be');
// Emissive staring green eye surface so the slit pupil pierces the misty forest gloom
const eyeM = glow(S('#e8fff0', '#bdf6d2', '#8ee6b2', '#60cc8e'));

// Piercing vertical emerald cat-slit pupil painted on the 6x6 central eyeball front face
const slitEye = (x, y) => {
  const dx = x - 2.5, dy = y - 2.5, d = Math.hypot(dx, dy);
  if (d > 2.9) return '#58b48a';
  if (x === 2 && y === 1) return '#ffffff';                        // bright spectral glint
  if ((x === 2 || x === 3) && y >= 1 && y <= 4) {
    return (y === 2 || y === 3) ? '#082418' : '#185c3a';           // deep vertical dark-emerald slit pupil
  }
  if (d > 2.0) return '#38a06e';                                   // lush emerald iris rim
  return '#7ce8a8';
};

// Pointed petal mask: full at base (y = h - 1), tapering smoothly to sharp petal tip at top (y = 0)
const petalMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2, t = y / Math.max(1, h - 1); // 0 at tip, 1 at base
  const half = Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.05)) * (w / 2);
  return Math.abs(x - cx) <= half + 0.25;
};

// Cupped ring of pointed petals leaning forward (-Z) around the 3D eyeball calyx!
function petalRing(prefix, count, radius, zOff, tiltFwd, sizeW, sizeH, phaseDeg) {
  const out = [];
  for (let k = 0; k < count; k++) {
    const deg = k * (360 / count) + phaseDeg;
    const rad = deg * Math.PI / 180;
    const px = +(Math.sin(rad) * radius).toFixed(2);
    const py = +(15 + Math.cos(rad) * radius).toFixed(2);
    // Parent wrapper rotated around Z to radial spoke, then child petal pitched forward around local X
    out.push({
      name: `${prefix}_s${k}`,
      parent: 'body',
      pivot: [0, 15, zOff],
      rot: [0, 0, deg],
      cubes: [],
    });
    out.push({
      name: `${prefix}${k}`,
      parent: `${prefix}_s${k}`,
      pivot: [0, 15 + radius * 0.65, zOff],
      rot: [tiltFwd, 0, 0],
      cubes: [
        B([-sizeW / 2, 15 + radius * 0.65, zOff], [sizeW, sizeH, 0], petalM, { mask: petalMask }),
      ],
    });
  }
  return out;
}

// 5 graceful 3D wavy beaded spectral tendrils radiating outward AND sweeping gently backward (+Z)
function tendrils() {
  const out = [];
  const angles = [-18, 54, 128, 202, 276]; // balanced organic 5-star spread
  angles.forEach((deg, i) => {
    const rad = deg * Math.PI / 180;
    const sx = +(Math.sin(rad) * 4.5).toFixed(2);
    const sy = +(15 + Math.cos(rad) * 4.5).toFixed(2);
    // Root wrapper sets radial spoke direction; tent_i is animated by SpireMobModel.scripted()!
    out.push({
      name: `tent_root_${i}`,
      parent: 'body',
      pivot: [0, 15, 2],
      rot: [0, 0, deg],
      cubes: [],
    });
    out.push({
      name: `tent_${i}`,
      parent: `tent_root_${i}`,
      pivot: [0, 19, 2],
      rot: [-22, 0, 0],
      cubes: [
        B([-0.5, 18.5, 1.5], [1, 5, 1], tendM),
        B([-0.5, 21.5, 1], [1, 1, 1], beadGlow),
      ],
    });
    out.push({
      name: `tent_${i}b`,
      parent: `tent_${i}`,
      pivot: [0, 23.5, 2],
      rot: [-18, 0, (i % 2 === 0 ? 24 : -24)],
      cubes: [
        B([-0.5, 23, 1.5], [1, 5, 1], tendM),
        B([-0.5, 26, 2.2], [1, 1, 1], beadGlow),
      ],
    });
    out.push({
      name: `tent_${i}c`,
      parent: `tent_${i}b`,
      pivot: [0, 28, 2],
      rot: [16, 0, (i % 2 === 0 ? -30 : 30)],
      cubes: [
        B([-0.5, 27.5, 1.5], [1, 4, 1], tendM),
      ],
    });
  });
  return out;
}

const bones = [
  // Plump 3D ghostly flower-eye bulb (REAL thickness in Z: z = -4..+6, never paper-flat!)
  {
    name: 'body',
    pivot: [0, 15, 0],
    cubes: [
      // Prominent forward-bulging luminescent eyeball lens (6x6x3) with piercing vertical emerald slit
      B([-3, 12, -3.5], [6, 6, 3], eyeM, { detail: { north: slitEye } }),
      // Translucent fleshy eye-socket ring & main 3D floral orb behind it
      B([-4, 11, -1.5], [8, 8, 5], bulbM),
      // Tapered ghostly calyx bell tapering back toward the trailing tendrils (gives rich side silhouette!)
      B([-3, 12, 3.5], [6, 6, 3], calyxM),
      B([-2, 13, 6.2], [4, 4, 2], calyxM),
    ],
  },
  // 8 sharp 3D ivory teeth jutting forward around the staring eye rim (the unmistakable "With Teeth" anchor!)
  ...[0, 45, 90, 135, 180, 225, 270, 315].flatMap((deg, k) => [
    { name: `tooth_s${k}`, parent: 'body', pivot: [0, 15, -3], rot: [0, 0, deg], cubes: [] },
    rotBox(`tooth_${k}`, `tooth_s${k}`, [0, 18.4, -3.8], [1, 2, 1], [32, 0, 0], toothM),
  ]),
  // Two cupped 3D layers of pointed ghostly pale-mint flower petals curving forward around the toothed eye!
  ...petalRing('petal_in', 8, 4.2, -1.2, 42, 3, 6, 22),
  ...petalRing('petal_out', 8, 4.8, 1.0, 20, 4, 8, 0),
  // 5 graceful 3D wavy beaded tendrils sweeping outward & back
  ...tendrils(),
];

module.exports = { eye_with_teeth: { render: 'translucent', glow: true, bones } };
