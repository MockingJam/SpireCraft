// Fogmog — Act 1 Misty Overgrowth rework (Issue #64)
// STS2 art: a stout walking fly-agaric / amanita toadstool — huge broad scarlet-red domed cap with
// drooping sloped eaves, pale ribbed cream gills underneath, and raised chartreuse-lime mossy warts;
// a thick fibrous cream-parchment trunk torso narrowing at the waist with hollow dark eyes & gaping
// haunted mouth tucked under the cap; stout crooked stalk-arms and sturdy mossy olive root feet.
//
// Required animated bones (SpireMobModel.scripted): body (root), head, arm_l, arm_r, leg_l, leg_r.
// Size target: STS2 [224, 236] -> ~1.12 tall x 1.18 wide blocks (~20 px tall x 20 px wide at ~0.9x scale).
const { S, pat, all, spots, folds, shine, B, rotBox } = require('../kit2');

// Scarlet-vermilion fly-agaric cap: warm coral-red highlight -> deep crimson-burgundy shadow + soft lime-green spots
const capM = pat(
  S('#ff9070', '#ef6348', '#d24330', '#a92e24', '#7e201b'),
  all(
    spots('#b8ec6c', { cell: 5, r: 1.5, seed: 7, amount: 0.85, faces: ['up', 'north', 'south', 'east', 'west'] }),
    shine(0.55, 0.3)
  )
);
// Raised mossy chartreuse-lime warts dotting the scarlet crown
const wartM = pat(S('#d6f684', '#b4de58', '#8eb83c', '#6a8e28'), shine(0.4, 0.3));
// Warm ribbed mushroom gills beneath the cap
const gillM = pat(
  S('#faecd0', '#e6cf9e', '#ccb07c', '#ae905e'),
  (f, x, y) => (f === 'down' && ((x + y) % 2 === 0 ? 0.6 : -0.25)) || 0
);
// Fibrous pale cream-parchment stalk with soft vertical folds (NO random speckle noise!)
const trunkM = pat(
  S('#fff2d4', '#f0dab0', '#dcc090', '#c0a070', '#9c7e52'),
  all(folds(3), shine(0.45, 0.3))
);
// Mossy olive-green root feet
const rootM = pat(
  S('#b0ca74', '#8eaa56', '#708c40', '#546e2e', '#3c5220'),
  spots('#5c7830', { cell: 4, r: 1.3, seed: 19, amount: 0.45 })
);

// Haunted hollow face painted onto the upper stalk front (8x6 face): two deep dark hollow eye sockets + dark oval mouth
const hollowFace = (x, y) => {
  // Deep sunken dark-brown/charcoal eye hollows (2x2 each with softer shadow rim)
  if ((x === 1 || x === 2) && (y === 1 || y === 2)) return y === 1 && x === 1 ? '#3a2216' : '#180d08';
  if ((x === 5 || x === 6) && (y === 1 || y === 2)) return y === 1 && x === 6 ? '#3a2216' : '#180d08';
  // Gaping dark haunted oval mouth centered below eyes
  if ((x === 3 || x === 4) && y >= 3 && y <= 5) return y === 4 ? '#120806' : '#2c170f';
  return null;
};

const bones = [
  // Stout fibrous mushroom stalk torso (root): wide hips -> pinched waist -> broad upper face
  {
    name: 'body',
    pivot: [0, 8, 0],
    cubes: [
      // Lower bulbous base sitting above legs
      B([-4, 3, -3.5], [8, 4, 7], trunkM),
      // Pinched mid-waist
      B([-3.5, 7, -3], [7, 3, 6], trunkM),
      // Upper trunk holding the hollow face under the cap shadow
      B([-4, 10, -3.5], [8, 6, 7], trunkM, { detail: { north: hollowFace } }),
      // Subtle mossy skirt collar near the base
      B([-4.5, 3, -4], [9, 1, 8], rootM, { inflate: -0.02 }),
    ],
  },
  // Huge broad domed scarlet Amanita cap (head bone turns gently!) with CLEAN drooping eaves (zero Z-fighting!)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 15.5, 0],
    cubes: [
      // Underside ribbed cream gills
      B([-9, 14.5, -8.5], [18, 1, 17], gillM),
      // Broad main scarlet dome base
      B([-9.5, 15.5, -9], [19, 3, 18], capM),
      // Smooth mid-dome tier & rounded top crown
      B([-7.5, 18.5, -7], [15, 2, 14], capM),
      B([-5, 20.5, -4.5], [10, 1, 9], capM),
      // Raised 3D lime-green warts sitting cleanly on exterior dome surfaces (zero burial or coplanar overlap!)
      B([-1.5, 21.5, -1.5], [3, 1, 3], wartM),
      B([-7, 20.5, -3], [2, 1, 3], wartM),
      B([5, 20.5, 1], [2, 1, 3], wartM),
      B([-2, 20.5, -6.5], [3, 1, 2], wartM),
      B([1, 20.5, 4.5], [3, 1, 2], wartM),
      B([7.5, 18.5, -4], [2, 1, 2], wartM),
      B([-9.5, 18.5, 2], [2, 1, 2], wartM),
    ],
  },
  // Cleanly angled drooping red eaves tucked flush around the broad scarlet dome (zero overhang tabs!)
  rotBox('eave_n', 'head', [0, 15.6, -8.8], [17, 2, 2], [-30, 0, 0], capM, { inflate: 0.02 }),
  rotBox('eave_s', 'head', [0, 15.6, 8.8], [17, 2, 2], [30, 0, 0], capM, { inflate: 0.02 }),
  rotBox('eave_w', 'head', [-9.3, 15.6, 0], [2, 2, 16], [0, 0, 30], capM, { inflate: 0.02 }),
  rotBox('eave_e', 'head', [9.3, 15.6, 0], [2, 2, 16], [0, 0, -30], capM, { inflate: 0.02 }),

  // Expressive stout crooked stalk-arms hanging down & slightly outward below the cap rim
  ...[['arm_l', -1], ['arm_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 4, 11.5, -0.5],
    rot: [-10, 0, -s * 24],
    cubes: [
      B([s * 4 - (s < 0 ? 2 : 0), 6.5, -1.5], [2, 5, 2], trunkM),
      // Plump gnarled mossy root-hand hanging naturally outward
      B([s * 4 - (s < 0 ? 2.5 : 0.5), 4.5, -2], [3, 2, 3], rootM),
    ],
  })),

  // Sturdy mossy olive root feet planted solidly at y = 0 with splayed root-toes (flush, zero coplanar overlap!)
  ...[['leg_l', -1], ['leg_r', 1]].map(([n, s]) => ({
    name: n,
    parent: 'body',
    pivot: [s * 2.3, 3, 0],
    cubes: [
      B([s * 2.3 - 1.5, 1, -2], [3, 2, 4], rootM),
      // Broad grounded root-foot pad with splayed toes placed flush in front (z = -5..-3)
      B([s * 2.3 - 2, 0, -3], [4, 1, 5], rootM),
      B([s * 2.3 - 2, 0, -5], [1, 1, 2], rootM),
      B([s * 2.3 - 0.5, 0, -5], [1, 1, 2], rootM),
      B([s * 2.3 + 1, 0, -5], [1, 1, 2], rootM),
    ],
  })),
];

module.exports = { fogmog: { render: 'cutout', bones } };
