// The Lost — Glory Normal rework (issue #64 / #63).
// STS2 design: an eerie hovering ancient carved wooden mask suspended in midair — rich warm orange-ochre
// woodgrain with darker carved contour bands and creeping olive moss patches, 3D curved cheek wings (NOT a
// flat wooden plank!), raised carved nose bridge & furrowed brooding brow, deeply shadowed ocular hollows
// housing glowing sickly chartreuse eyes, a grim carved wooden mouth slit, a carved wooden crown crest &
// hanging suspension ring on top, and gently swaying wooden-bead & faded-cloth tassels dangling beneath the chin.
//
// Bone tree (SpireMobModel.scripted uses body, head, tent_0..2; hover=true):
//   body (0, 12, 0)         — sculpted 3D carved wooden mask core, angled cheek wings, brow, nose, glowing eyes
//   ├─ head (0, 19.5, 0)    — carved wooden crown crest & hanging suspension ring
//   └─ tent_0..2            — 3 gently swaying dangling wooden-bead & faded-cloth tassels beneath the chin
const { S, pat, glow, all, spots, stripes, shine, B, rotBox } = require('../kit2');

// Warm carved orange-ochre antique mask wood with horizontal grain bands & creeping olive moss patches!
const maskWood = pat(
  S('#ffd69a', '#f2b874', '#d89652', '#b87438', '#8e5224'),
  all(
    stripes('#985a2c', { period: 4, width: 1, axis: 'y', amount: 0.45 }),
    spots('#7e9a38', { cell: 5, r: 1.5, seed: 13, amount: 0.68 }),
    shine(0.6, 0.32),
  ),
);
const woodDark = pat(
  S('#c68446', '#a46630', '#7e4a20', '#5a3214'),
  spots('#6a862e', { cell: 4, r: 1.3, seed: 29, amount: 0.6 }),
);
const mossClump = pat(S('#b8d458', '#90b03c', '#6a8a28', '#4a661c'), shine(0.4, 0.3));
const hollowDark = S('#2a2016', '#1a120c', '#100a06');
const sicklyGlow = glow(S('#ffffd0', '#ecff78', '#b8e030', '#7aa418'));
const tasselCloth = pat(S('#d6b88e', '#b4946c', '#8e704e', '#6a5036'), (f, x, y) => (y % 2 === 0 ? 0.45 : -0.25));

// Recessed dark ocular hollows & grim carved mouth slit on 8x10 central mask north face
const maskFrontDetail = (x, y, w, h) => {
  // Twin shadowed ocular eye-socket cutouts
  const inL = x >= 1 && x <= 2 && y >= 2 && y <= 4;
  const inR = x >= w - 3 && x <= w - 2 && y >= 2 && y <= 4;
  if (inL || inR) return '#1c240c';
  // Grim downturned carved mouth slit across lower mask
  if (y === 7 && x >= 2 && x <= w - 3) return '#28160c';
  if (y === 8 && (x === 2 || x === w - 3)) return '#3c2010';
  return null;
};

const bones = [
  {
    name: 'body',
    pivot: [0, 12, 0],
    cubes: [
      // Sculpted contoured central wooden mask core (8x10x3)
      B([-4, 8, -1.5], [8, 10, 3], maskWood, { detail: { north: maskFrontDetail } }),
      B([-3, 9, 1.5], [6, 8, 1], hollowDark),            // hollowed dark rear mask cavity
      // Tapered carved forehead tier & tapered pointed wooden chin (flush, all whole-number sizes!)
      B([-3, 18, -1.5], [6, 1, 3], maskWood),
      B([-3, 6, -1.5], [6, 2, 3], maskWood),
      B([-1.5, 5, -1], [3, 1, 2], woodDark),
      // Brooding carved wooden brow ridge & raised central tribal nose ridge protruding in front
      B([-4, 16, -2.5], [8, 2, 1], woodDark),
      B([-1, 12, -2.5], [2, 4, 1], maskWood),
      // Twin eerie glowing sickly chartreuse eyes hovering cleanly inside the ocular hollows (z = -1.8)
      B([-3, 13.5, -1.8], [2, 2, 0], sicklyGlow, {
        detail: { north: (x, y) => (x === 1 && y === 1 ? '#ffffff' : null) },
      }),
      B([1, 13.5, -1.8], [2, 2, 0], sicklyGlow, {
        detail: { north: (x, y) => (x === 0 && y === 1 ? '#ffffff' : null) },
      }),
      // Creeping lush olive moss patches clinging asymmetrically to temple & jaw
      B([-4.5, 16.5, -1.8], [2, 2, 2], mossClump),
      B([2.5, 7, -1.8], [2, 2, 2], mossClump),
    ],
  },
  // 3D curved wooden cheek-wings angled gently backward around Y so the mask wraps like a real carved theater mask!
  rotBox('cheek_l', 'body', [-4.6, 12.8, -0.2], [2, 9, 2], [0, -24, 0], maskWood, { inflate: -0.05 }),
  rotBox('cheek_r', 'body', [4.6, 12.8, -0.2], [2, 9, 2], [0, 24, 0], maskWood, { inflate: -0.05 }),
  // Carved wooden crown crest & hanging wooden suspension ring on top (head)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 19, 0],
    cubes: [
      B([-2, 19, -1], [4, 1, 2], woodDark),
      B([-2.5, 20, -0.5], [1, 3, 1], maskWood),
      B([1.5, 20, -0.5], [1, 3, 1], maskWood),
      B([-2, 23, -0.5], [4, 1, 1], maskWood),
    ],
  },
  // 3 gently swaying dangling wooden-bead & faded-cloth tassels hanging below the chin (yMin = 2.0 -> hovers cleanly!)
  ...[
    [-2.5, 6, -0.5, -6],
    [0, 5, -0.5, 0],
    [2.5, 6, -0.5, 6],
  ].map(([x, y, z, rz], i) => ({
    name: 'tent_' + i,
    parent: 'body',
    pivot: [x, y, z],
    rot: [0, 0, rz],
    cubes: [
      B([x - 0.5, y - 1, z - 0.5], [1, 1, 1], woodDark), // carved wooden charm bead
      B([x - 0.5, y - 3, z - 0.5], [1, 2, 1], tasselCloth),
    ],
  })),
];

module.exports = { the_lost: { render: 'cutout', glow: true, bones } };
