// Gremlin Merc — Act 2 Underdocks rework (Issue #64)
// STS2 art: upright wiry cutthroat gremlin hidden beneath an ENORMOUS horned burnt-orange leather/bronze bucket hood
// (sculpted beveled crown, brow ridge, stitched seams, deep shadowy face recess with subtle lurking amber eyes &
// dark gaping maw, thick curved ivory horns — NOT a cardboard speaker box!), slate-blue folded mercenary tunic with
// a warm gold sash, billowing ragged crimson war-cape (`cape`), slender dark limbs grounded at y = 0, and a hefty
// notched steel cutthroat dagger gripped ready in `arm_r`.
//
// Scripted animated bones (SpireMobModel.scripted): body, head, arm_l, arm_r, leg_l, leg_r, cape.
// Render: cutout, glow=false.
// Size target: STS2 [320, 317] -> ~1.60 tall x 1.59 wide blocks (~26 px tall including horned bucket helm).
const { S, pat, all, folds, shine, stitched, spots, B, rotBox } = require('../kit2');
const { horn, ragged } = require('./helpers');

// Sculpted weathered burnt-orange leather/bronze bucket hood with stitched seams & soft sheen
const hoodMat = pat(
  S('#f2a864', '#d2823e', '#ac6026', '#844418', '#5e2e10'),
  all(stitched, shine(0.7, 0.3), spots('#743a14', { cell: 5, r: 1.4, seed: 17, amount: 0.25 }))
);
const hoodRim = pat(S('#d88c48', '#b0662a', '#86481a', '#5e3010'), shine(0.65, 0.35));

// Thick curved ivory bone horns
const hornMat = pat(
  S('#faf0d4', '#e0d0aa', '#bfa880', '#96805c'),
  all((f, x, y) => (f !== 'up' && f !== 'down' && y % 2 === 0 ? -0.45 : 0.3), shine(0.7, 0.3))
);

// Slate-blue folded mercenary tunic, warm gold sash & ragged crimson cape
const tunicMat = pat(S('#92b2ca', '#6c8ea8', '#4e708a', '#36546c'), all(folds(3), shine(0.45, 0.35)));
const sashMat = pat(S('#f2c868', '#cfa042', '#a67a2a', '#7c581c'), shine(0.75, 0.32));
const kiltMat = pat(S('#8aa29a', '#68827a', '#4c6660', '#364a46'), folds(3));
const capeMat = pat(
  S('#d65644', '#b03c2e', '#882a20', '#601c16'),
  all(folds(3), shine(0.4, 0.35))
);

// Wiry dark-espresso gremlin limbs & dark leather boots
const skinDark = pat(S('#4e382a', '#38261c', '#261812', '#180e0a'), shine(0.45, 0.35));
const bootMat = pat(S('#34241a', '#241812', '#160e0a'), shine(0.5, 0.3));
const steelMat = pat(S('#f0f4fa', '#c6d2de', '#96a6b8', '#68788a'), shine(1.2, 0.25));
const hiltMat = pat(S('#d6a84c', '#a87e2e', '#7a581c'), shine(0.9, 0.3));

// Deep recessed shadowy face aperture on the bucket hood: menacing dark void with faint glinting amber eyes & gaping mouth
const hoodFace = (x, y, w, h) => {
  const cx = (w - 1) / 2;
  const dx = (x - cx) / 3.3, dy = (y - 4.8) / 3.6;
  const d = Math.hypot(dx, dy);
  if (d > 1.05) return null;
  if (d > 0.86) return '#522810'; // thick leather cut-out rim
  // Faint lurking amber eyes gleaming from inside the shadowy bucket!
  if (y === 3 && (x === 3 || x === 6)) return '#f4a830';
  if (d < 0.56 && y >= 5) return '#080404'; // deep black gaping mouth void
  return '#180c08';
};

const bones = [
  // Upright wiry cutthroat torso with slate-blue mercenary tunic & warm gold sash
  {
    name: 'body',
    pivot: [0, 9.5, 0],
    cubes: [
      // Slate-green lower tunic skirt / waist
      B([-3.5, 6.0, -2.5], [7, 3, 5], kiltMat),
      // Gold waist sash (centered & cleanly inflated +0.25 on every face!)
      B([-3.5, 8.8, -2.5], [7, 1, 5], sashMat, { inflate: 0.25 }),
      // Banded slate-blue mercenary chest
      B([-4.0, 9.5, -2.8], [8, 5, 5], tunicMat),
      // Gold collar / shoulder strap accent (centered & cleanly inflated +0.22 on every face!)
      B([-4.0, 13.8, -2.8], [8, 1, 5], sashMat, { inflate: 0.22 }),
      // Short dark neck under the massive hood
      B([-1.5, 14.5, -1.5], [3, 1, 3], skinDark),
    ],
  },

  // Flowing tattered crimson war-cape hanging from shoulder back (`cape` animates in scripted()!)
  {
    name: 'cape',
    parent: 'body',
    pivot: [0, 14.5, 2.6],
    rot: [10, 0, 0],
    cubes: [
      B([-4.5, 1.5, 2.6], [9, 13, 0], capeMat, { mask: ragged(3, 83) }),
    ],
  },

  // Enormous sculpted horned burnt-orange bucket hood (`head`)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 15.2, 0],
    cubes: [
      // Main sculpted bucket hood body with deep recessed dark face cavity
      B([-5, 15.0, -4.8], [10, 9, 9], hoodMat, { detail: { north: hoodFace } }),
      // Beveled upper bucket dome (inset so zero coplanar faces!)
      B([-4, 24.0, -3.8], [8, 2, 7], hoodMat),
      // Sculpted overhanging brow visor & flared lower cowl collar breaking up the cube silhouette!
      B([-5.5, 22.2, -5.5], [11, 2, 2], hoodRim),
      B([-5.4, 14.2, -4.4], [11, 1, 8], hoodRim),
    ],
  },
  // Thick curved ivory bone horns sweeping boldly OUT and UP from the bucket hood!
  ...horn('horn_l', 'head', [-4.8, 21.8, -0.5], [
    [3, 2, -6, -64],
    [3, 2, -8, 28],
    [2, 1, -6, 26],
  ], hornMat),
  ...horn('horn_r', 'head', [4.8, 21.8, -0.5], [
    [3, 2, -6, 64],
    [3, 2, -8, -28],
    [2, 1, -6, -26],
  ], hornMat),

  // Left arm (`arm_l`) with slate-blue sleeve & dark gremlin hand
  {
    name: 'arm_l',
    parent: 'body',
    pivot: [-4.8, 13.5, 0],
    rot: [-12, 0, 12],
    cubes: [
      B([-6.0, 10.5, -1.2], [2, 4, 2], tunicMat),
      B([-5.8, 6.8, -1.0], [2, 4, 2], skinDark),
    ],
  },

  // Right arm (`arm_r`) wielding a hefty notched steel cutthroat dagger angled forward!
  {
    name: 'arm_r',
    parent: 'body',
    pivot: [4.8, 13.5, 0],
    rot: [-36, 0, -10],
    cubes: [
      B([4.0, 10.5, -1.2], [2, 4, 2], tunicMat),
      B([3.8, 6.8, -1.0], [2, 4, 2], skinDark),
      // Hefty steel cutthroat dagger (brass crossguard + solid 1px broad notched blade extending forward!)
      B([4.3, 6.95, -2.5], [1, 2, 2], hiltMat),
      B([3.8, 6.3, -3.5], [2, 3, 1], hiltMat),
      B([4.3, 6.5, -9.5], [1, 2, 6], steelMat),
      B([4.3, 7.0, -11.5], [1, 1, 2], steelMat),
    ],
  },

  // Wiry booted mercenary legs grounded squarely on y = 0 (`leg_l`, `leg_r`)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 2.0, 6.2, 0],
    cubes: [
      B([s * 2.0 - 1.0, 1.5, -1.0], [2, 5, 2], skinDark),
      B([s * 2.0 - 1.5, 0.0, -2.5], [3, 2, 4], bootMat),
    ],
  })),
];

module.exports = { gremlin_merc: { render: 'cutout', bones } };
