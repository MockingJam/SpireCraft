// Haunted Ship — Act 2 Underdocks rework (Issue #64)
// STS2 art: massive ghostly wrecked wooden galleon scuttling on eight jointed pale-grey barnacled crab legs
// (`leg_l0..3`, `leg_r0..3`) — weathered clinker-plank timber hull with tapered prow, jutting splintered bowsprit,
// raised stern castle, broken keel, recessed dark broadside portholes, glowing heap of cursed treasure gold in the
// open hold (`glow()`), splintered main mast & crossyard carrying a billowing ragged translucent ghostly cyan sail
// (strictly offset clear of the mast -> zero Z-fighting!), and 8 tapering 3-part crab legs with zero coplanar seams.
//
// Scripted animated bones (SpireMobModel.scripted): body, leg_l0..3, leg_r0..3.
// Render: translucent, glow: true (`hover = true` in ScriptedDefs).
// Size target: STS2 [752, 610] -> ~3.76 tall x 3.05 long blocks (~41 px tall x 38 px long).
const { S, pat, all, glow, shine, spots, folds, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// Weathered clinker-plank ship timber: crisp horizontal plank seams + smooth wood grain (zero random pixel noise!)
const plankGrain = (f, x, y) => {
  if (f === 'up' || f === 'down') return (x % 3 === 0 ? 0.65 : Math.sin(y * 0.6 + x) * 0.2);
  const seam = (y % 3 === 0 ? 0.95 : y % 3 === 1 ? -0.35 : 0.1);
  const joint = (x % 7 === (Math.floor(y / 3) * 3) % 7 ? 0.55 : 0);
  return seam + joint;
};

const hullWood = pat(
  S('#ba8c5e', '#946a42', '#724e2e', '#543820', '#3a2414'),
  all(plankGrain, shine(0.4, 0.35), spots('#2e4a3c', { cell: 7, r: 1.8, seed: 19, amount: 0.28 })) // sea-rot patina
);

const trimWood = pat(
  S('#8a623c', '#684628', '#4a301a', '#322010'),
  all(plankGrain, shine(0.45, 0.3))
);

const deckWood = pat(S('#a47a50', '#7e5a36', '#5e4024', '#422c18'), plankGrain);

// Pale spectral-grey barnacled crab carapace legs
const crabMat = pat(
  S('#e2e8ec', '#bcc4cc', '#949ea8', '#707a84', '#505862'),
  all(shine(0.85, 0.3), spots('#68747e', { cell: 5, r: 1.3, seed: 31, amount: 0.3 }))
);
const clawMat = pat(S('#c4ccd4', '#9aa4ae', '#727c86', '#4e565e'), shine(0.75, 0.3));

// Recessed dark gunports/portholes & spectral glowing treasure gold heap
const portDark = S('#201818', '#120c0c', '#080608');
const ghostGold = glow(pat(
  S('#fffad0', '#ffe26a', '#eab430', '#c48618'),
  all(shine(1.1, 0.3), spots('#fff8e0', { cell: 3, r: 1.0, seed: 11, amount: 0.5 }))
));

// Billowing translucent ghostly seafoam-cyan sail (subtle spectral folds + ragged tatters)
const ghostSail = pat(
  { ramp: ['#eafffa', '#c2f4e8', '#90e0d0', '#64c2b4'], smooth: true, alpha: 138 },
  all(folds(4), shine(0.7, 0.35))
);
const ghostPennant = glow({ ramp: ['#e0fff8', '#a0f0e0', '#68d4c4'], smooth: true, alpha: 180 });

// 8 articulated tapering pale-grey crab legs (`leg_l0..3`, `leg_r0..3`)
// Distinct cross-sections: femur [3, 9, 3] -> tibia [2, 11, 2] -> tarsus claw [1, 4, 1] -> ZERO coplanar Z-fighting!
const crabLegs = [-1, 1].flatMap(s =>
  [
    // [k, z, yawSpread]
    [0, -9.5, 26],
    [1, -3.5, 10],
    [2, 2.5, -10],
    [3, 8.5, -26],
  ].flatMap(([k, z, spread]) => {
    const name = 'leg_' + (s < 0 ? 'l' : 'r') + k;
    const hx = s * 7.5;
    return [
      {
        name,
        parent: 'body',
        pivot: [hx, 11.5, z],
        rot: [0, s * spread, 0],
        cubes: [
          // Jointed hip socket tucked into hull underside
          B([hx - 1.5, 10.0, z - 1.5], [3, 3, 3], clawMat),
        ],
      },
      // Femur rising dramatically UP and OUT like a real crab leg (3x9x3)
      // Note: +rz tips +Y toward +X! So left leg (s=-1) needs rz < 0 to lean UP-OUT toward -X; right leg (s=+1) needs rz > 0!
      rotBox(name + '_femur', name, [s * 11.5, 14.5, z], [3, 9, 3], [0, 0, s * 52], crabMat),
      // Tibia plunging steeply down from the high crab knee toward the floor (2x11x2 -> strictly narrower than 3x9x3 femur!)
      rotBox(name + '_tibia', name, [s * 15.8, 10.2, z], [2, 11, 2], [0, 0, -s * 16], crabMat),
      // Tapered pointed crab claw tip reaching cleanly down to y = 0 (1x5x2 -> strictly narrower than 2x11x2 tibia!)
      rotBox(name + '_tip', name, [s * 16.8, 2.55, z], [1, 5, 2], [0, 0, -s * 6], clawMat),
    ];
  })
);

const bones = [
  // Grand wrecked galleon hull, bowsprit, stern castle, portholes, glowing hold treasure & ghostly main sail
  {
    name: 'body',
    pivot: [0, 14, 0],
    cubes: [
      // Broken timber keel running underneath the hull
      B([-1, 6.5, -13], [2, 3, 27], trimWood),
      // Lower curved bilge hull
      B([-6.5, 8.5, -11.5], [13, 4, 24], hullWood),
      // Broad main clinker-planked midship hull
      B([-8, 12.5, -11], [16, 7, 23], hullWood),
      // Tapered forward prow hull & raised forecastle deck (-Z)
      B([-6, 11.5, -16], [12, 8, 5], hullWood),
      B([-4, 13.5, -19.5], [8, 7, 4], hullWood),
      B([-2.5, 15.5, -21.5], [5, 5, 2], trimWood),
      // Raised stern quarterdeck / captain's castle (+Z)
      B([-7.5, 19.5, 4.5], [15, 5, 8], hullWood),
      B([-8.2, 24.0, 4.0], [16, 1, 9], trimWood),
      // Ornate rear stern cabin window glow
      B([-4.5, 20.5, 12.6], [9, 3, 0], ghostGold, {
        mask: (f, x, y) => x !== 2 && x !== 6,
      }),
      // Gunwale side railings framing the open cargo deck
      B([-8.4, 19.5, -11], [1, 2, 15], trimWood),
      B([7.4, 19.5, -11], [1, 2, 15], trimWood),
      B([-6.4, 19.5, -16], [1, 2, 5], trimWood),
      B([5.4, 19.5, -16], [1, 2, 5], trimWood),
      // Sunken deck planking
      B([-7, 18.0, -10.5], [14, 1, 15], deckWood),

      // 3 dark cannon/portholes cleanly inset outside each broadside (x = ±8.1, non-coplanar with ±8.0 hull!)
      ...[-1, 1].flatMap(s =>
        [-8, -2, 4].map(z =>
          B([s < 0 ? -8.3 : 7.8, 15.0, z], [1, 2, 2], portDark)
        )
      ),

      // Glowing pile of cursed spectral treasure gold spilling up from the open deck hold (`glow()`)
      B([-4.5, 19.0, -8.5], [9, 3, 8], ghostGold),
      B([-3.0, 22.0, -7.0], [6, 2, 5], ghostGold),
      B([-1.5, 24.0, -5.8], [3, 1, 3], ghostGold),

      // Splintered main mast rising high from mid-deck (x = -1..1, z = 1..3)
      B([-1, 19.0, 1.0], [2, 19, 2], trimWood),
      B([-0.5, 38.0, 1.5], [1, 3, 1], trimWood), // jagged splintered mast peak
      // Horizontal timber crossyard spar mounted forward of the mast (z = 0.2..1.2, lashed to it)
      B([-9.5, 34.0, 0.2], [19, 1, 1], trimWood),
      // Secondary lower stub yard
      B([-7.0, 23.0, 0.2], [14, 1, 1], trimWood),
      // Glowing spectral pennant streaming from masthead
      B([0.8, 37.5, 1.8], [0, 3, 7], ghostPennant, {
        mask: (f, x, y, w, h) => y >= Math.floor(x / 3) && y < h - Math.floor(x / 4),
      }),
    ],
  },

  // Jutting broken timber bowsprit rising cleanly FORWARD and UPWARD directly out of the prow (-rx lifts -Z tip UP!)
  rotBox('bowsprit', 'body', [0, 20.2, -23.2], [2, 2, 10], [-22, 0, 0], trimWood),

  // Billowing tattered translucent ghostly cyan sail hanging directly from the crossyard (zero gap & zero Z-fighting!)
  rotBox('sail_main', 'body', [0, 28.4, -0.2], [16, 11, 0], [-6, 0, 0], ghostSail, {
    mask: (f, x, y, w, h) => {
      // Torn bottom tatters & ragged holes along the edges
      if (!ragged(3, 91)(f, x, y, w, h)) return false;
      if ((x === 0 || x === w - 1) && y % 3 === 1) return false;
      if (x >= 11 && x <= 13 && y >= 5 && y <= 7) return false; // dramatic cannonball tear!
      return true;
    },
  }),
  // Upper smaller tattered topsail puff
  rotBox('sail_top', 'body', [-0.5, 36.2, 0.2], [10, 4, 0], [-5, 0, 0], ghostSail, {
    mask: ragged(2, 97),
  }),

  // 8 scuttling pale-grey barnacled crab legs
  ...crabLegs,
];

module.exports = { haunted_ship: { render: 'translucent', glow: true, bones } };
