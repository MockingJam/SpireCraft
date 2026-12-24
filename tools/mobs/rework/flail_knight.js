// Flail Knight (Glory Elite — Knight Gang, issue #65) — rework 2026-12-19 (Round 2 polish).
// STS2 identity (docs/design/glory.md, specs_glory_v2a.js, official STS2 art): stout heavy-armored black-iron
//   juggernaut knight — layered riveted dark-iron plate over chainmail skirt, weathered crimson heraldic tabard accent,
//   spiked visored greathelm with glowing yellow-green eye slit & breather slits, towering multi-lame spiked pauldrons,
//   wide battle stance, dual heavy spiked teal-iron morningstar flails on 3D chains (weapon on arm_r, weapon_l on arm_l).
// Animated bones (SCRIPTED): body, head, arm_l (+ _low), arm_r (+ _low), leg_l (+ _low), leg_r (+ _low), weapon, weapon_l.
const { S, pat, glow, all, shine, plate, mail, folds, stripes, B, rotBox } = require('../kit2');
const { ragged } = require('./helpers');

// ---- Palette: battered forged black-iron, brushed steel trim, chainmail, deep crimson heraldry, teal-patina flail iron
const ironPlate  = pat(S('#c4a8b6', '#a68a9a', '#866e7e', '#665262', '#463846'), plate({ rows: 4, rivet: true }));
const ironFlat   = pat(S('#caaebc', '#ac90a0', '#8c7484', '#6a5666', '#4a3c48'), plate({ rows: 0, rivet: true }));
const darkPlate  = pat(S('#7a6070', '#5e4856', '#46343e', '#30242c', '#1e161c'), plate({ rows: 0, rivet: false }));
const steelTrim  = pat(S('#d2bcc6', '#b49eaa', '#94808c', '#74626e', '#544650'), shine(1.2, 0.3));
const mailIron   = pat(S('#8a7482', '#6c5866', '#50404a', '#362a32'), mail);
const crimson    = pat(S('#7a5c6a', '#604652', '#48343e', '#32242a', '#20161c'), folds(3));
const woodHaft   = pat(S('#b8804a', '#906032', '#684220', '#462a14'), stripes('#462a14', { period: 3, width: 1, amount: 0.45 }));
const chainSteel = pat(S('#e6ecf4', '#b4bcc8', '#828a98', '#565c68'), shine(1.1, 0.4));
const flailTeal  = pat(S('#9eb4bc', '#7e96a0', '#627a84', '#4a5e68', '#34444c'), all(shine(1.25, 0.3), plate({ rows: 0, rivet: true })));
const spikeIron  = pat(S('#d4c0ca', '#b09aa6', '#8a7682', '#665660'), shine(1.3, 0.25));
const visorGlow  = glow(S('#fff0a0', '#f2d250', '#d0a428', '#9a7414'));

// Glowing menacing yellow-green eye slit inside recessed black visor shadow
const visorDetail = (x, y, w) => {
  if (y === 0) return '#121418';
  if (x === 0 || x === w - 1) return '#181a20';
  if (x === 2 || x === w - 3) return '#ffffc0';
  return '#ccf248';
};
// Vertical breathing slits punched into the lower steel chin-bevor
const bevorDetail = (x, y, w) => (y >= 1 && y <= 2 && x >= 1 && x <= w - 2 && x % 2 === 1 ? '#14161a' : null);

// ---- Wide planted juggernaut legs (outward A-stance, flat sabatons cleanly grounded at y=0)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const sx = s * 5.8;
  return [
    {
      name: n, parent: 'body', pivot: [sx, 17, 0], rot: [0, 0, s * -7],
      cubes: [
        B([sx - 3, 9, -3], [6, 8, 6], ironPlate),
        B([sx + (s < 0 ? -3.8 : 1.8), 10, -2.5], [2, 6, 5], darkPlate),
      ],
    },
    {
      name: n + '_low', parent: n, pivot: [sx, 9, 0], rot: [0, 0, s * 7],
      cubes: [
        B([sx - 2.5, 7.5, -2.5], [5, 2, 5], mailIron),
        // Heavy steel knee poleyn cop (width 4 != mail width 5 -> zero coplanar overlap)
        B([sx - 2, 7.2, -4], [4, 3, 2], steelTrim),
        B([sx - 3, 2, -3], [6, 6, 6], ironPlate),
        B([sx - 3.5, 0, -4], [7, 2, 7], darkPlate),
        B([sx - 3, 0, -6], [6, 2, 2], steelTrim),
      ],
    },
    rotBox(n + '_kspike', n + '_low', [sx, 8.8, -5], [1, 3, 1], [62, 0, 0], spikeIron),
  ];
});

// ---- Towering multi-lame spiked pauldrons (crisp tapered iron spikes)
const pauldrons = [['arm_l', 'pauldron_l', -1], ['arm_r', 'pauldron_r', 1]].flatMap(([arm, pn, s]) => [
  rotBox(pn, arm, [s * 13.0, 31.2, 0], [9, 6, 10], [0, 0, s * -16], ironFlat),
  rotBox(pn + '_top', pn, [s * 12.2, 34.4, 0], [7, 2, 8], [0, 0, s * -10], steelTrim),
  rotBox(pn + '_lame', pn, [s * 14.5, 27.6, 0], [6, 3, 9], [0, 0, s * -8], darkPlate),
  // 4 tapered iron spikes: socket collar [2,2,2] + sharp tip [1,3,1]
  ...[
    [s * 14.5, 35.4, -2.5,  20, s * 26],
    [s * 14.5, 35.4,  2.5, -20, s * 26],
    [s * 17.8, 32.0,  0.0,   0, s * 62],
    [s * 17.2, 28.8, -2.6,  24, s * 66],
  ].flatMap(([px, py, pz, rx, rz], k) => [
    rotBox(pn + '_sb' + k, pn, [px, py, pz], [2, 2, 2], [rx, 0, rz], darkPlate),
    rotBox(pn + '_sp' + k, pn + '_sb' + k, [px, py + 2.2, pz], [1, 3, 1], [0, 0, 0], spikeIron),
  ]),
]);

// ---- Overlapping riveted iron hip tassets
const tassets = [
  rotBox('tasset_fl', 'body', [-5.2, 16.0, -5.6], [5, 6, 1], [-14, 14, 10], ironFlat),
  rotBox('tasset_fr', 'body', [ 5.2, 16.0, -5.6], [5, 6, 1], [-14, -14, -10], ironFlat),
  rotBox('tasset_l',  'body', [-8.6, 16.2,  0.0], [1, 6, 8], [0, 0, 18], ironFlat),
  rotBox('tasset_r',  'body', [ 8.6, 16.2,  0.0], [1, 6, 8], [0, 0, -18], ironFlat),
  rotBox('tasset_bl', 'body', [-5.0, 16.0,  5.6], [5, 6, 1], [14, -10, 8], darkPlate),
  rotBox('tasset_br', 'body', [ 5.0, 16.0,  5.6], [5, 6, 1], [14,  10, -8], darkPlate),
];

// ---- Iconic dual spiked teal-iron flails (held OUTWARD & FORWARD in each gauntlet, chain hanging DOWN under gravity!)
function makeFlail(name, parent, s) {
  const x = s * 12.0;
  // Arm cumulative rot: rx = -16 + (-24) = -40°, rz = s * -20° (outward!).
  // Weapon local rot [124, 0, s * 10] -> cumulative rx = +84° (haft points FORWARD & slightly UP out of fist!).
  // Chain parented at haft tip y=21.5, local cubes hang DOWN (y=21.5 -> 8.5), counter-rot [-84, 0, s * 8] -> hangs vertically DOWN!
  return [
    {
      name, parent, pivot: [x, 11.8, -0.5], rot: [110, 0, s * 8],
      cubes: [
        // Heavy iron pommel & studded hardwood haft extending forward & slightly upward out of the gauntlet
        B([x - 1, 7.5, -1.5], [2, 2, 2], steelTrim),
        B([x - 1, 9.5, -1.5], [2, 11, 2], woodHaft),
        // Reinforced steel flail head cap & chain swivel ring
        B([x - 1.5, 20.5, -2], [3, 2, 3], steelTrim),
        B([x - 1, 22.5, -1.5], [2, 1, 2], chainSteel),
      ],
    },
    // Articulated 3D steel chain hanging straight DOWN from the tip of the haft under gravity (clears ground by >3 px!)
    {
      name: name + '_chain', parent: name, pivot: [x, 22.5, -0.5], rot: [-70, 0, s * 10],
      cubes: [
        // 3 alternating 3D steel chain links hanging DOWN (y = 22.5 -> 15.5)
        B([x - 1, 19.5, -1], [2, 3, 1], chainSteel),
        B([x - 0.5, 17.5, -1.5], [1, 3, 2], chainSteel),
        B([x - 1, 15.5, -1], [2, 3, 1], chainSteel),
        // Massive teal-patina iron morningstar flail ball (y = 10.5..15.5, center y=13.0)
        B([x - 2.5, 10.5, -3], [5, 5, 5], flailTeal),
        B([x - 3, 12, -3.5], [6, 2, 6], darkPlate),
        B([x - 2, 10, -2.5], [4, 6, 4], flailTeal),
      ],
    },
    // 8 razor iron morningstar spikes radiating from each teal flail ball (1x3x1 -> zero coplanar overlap!)
    rotBox(name + '_sp0', name + '_chain', [x, 8.8, -0.5], [1, 3, 1], [180, 0, 0], spikeIron),
    rotBox(name + '_sp1', name + '_chain', [x, 13.0, -4.5], [1, 3, 1], [90, 0, 0], spikeIron),
    rotBox(name + '_sp2', name + '_chain', [x, 13.0,  3.5], [1, 3, 1], [-90, 0, 0], spikeIron),
    rotBox(name + '_sp3', name + '_chain', [x - 4.0, 13.0, -0.5], [1, 3, 1], [0, 0, -90], spikeIron),
    rotBox(name + '_sp4', name + '_chain', [x + 4.0, 13.0, -0.5], [1, 3, 1], [0, 0, 90], spikeIron),
    rotBox(name + '_sp5', name + '_chain', [x - 2.8, 10.5, -3.3], [1, 3, 1], [135, 0, -45], spikeIron),
    rotBox(name + '_sp6', name + '_chain', [x + 2.8, 10.5, -3.3], [1, 3, 1], [135, 0, 45], spikeIron),
    rotBox(name + '_sp7', name + '_chain', [x + s * 2.8, 15.5, 2.3], [1, 3, 1], [-45, 0, s * 45], spikeIron),
  ];
}

// ---- Spiked greathelm crown spikes (4 sharp tapered iron spikes)
const helmSpikes = [
  [-3.8, 40.6, -3.8,  24, -24],
  [ 3.8, 40.6, -3.8,  24,  24],
  [-3.8, 40.6,  3.8, -24, -24],
  [ 3.8, 40.6,  3.8, -24,  24],
].flatMap(([hx, hy, hz, rx, rz], i) => [
  rotBox('helm_sb_' + i, 'head', [hx, hy, hz], [2, 2, 2], [rx, 0, rz], darkPlate),
  rotBox('helm_sp_' + i, 'helm_sb_' + i, [hx, hy + 2.2, hz], [1, 3, 1], [0, 0, 0], spikeIron),
]);

const bones = [
  // ---- Main stout juggernaut torso: chainmail waist, crimson tabard, riveted black-iron cuirass
  {
    name: 'body', pivot: [0, 17, 0],
    cubes: [
      B([-6.5, 14.5, -4.5], [13, 6, 9], mailIron),
      B([-7.5, 18.2, -5.2], [15, 2, 10], darkPlate),
      // Brushed steel belt buckle (width 4 != crimson tabard width 5 -> zero coplanar overlap)
      B([-2, 17.8, -6], [4, 3, 1], steelTrim),
      // Weathered deep-crimson heraldic loin-tabard hanging front & back between iron tassets
      B([-2.5, 8.5, -5.4], [5, 10, 1], crimson, { mask: ragged(2, 5) }),
      B([-3, 9.5, 4.9], [6, 9, 1], crimson, { mask: ragged(2, 11) }),
      // Massive broad black-iron barrel cuirass
      B([-9.5, 20.5, -5.5], [19, 11, 11], ironPlate),
      // Layered protruding pectoral breastplate + central gothic keel ridge
      B([-8.5, 24.5, -6.7], [17, 6, 2], ironFlat),
      B([-3, 21.2, -7.3], [6, 9, 1], steelTrim),
      // Heavy armored back carapace & dorsal spine plate
      B([-8, 21.5, 5.2], [16, 9, 2], darkPlate),
      B([-2, 22.5, 6.8], [4, 7, 1], steelTrim),
      // Thick dark-iron gorget collar cradling the greathelm (y=30.7..32.7, cleanly below bevor y=32.8)
      B([-6, 31.5, -5], [12, 2, 10], darkPlate),
      B([-5.5, 30.7, -5.8], [11, 2, 1], steelTrim),
    ],
  },
  ...tassets,

  // ---- Head: sculpted spiked visored greathelm with glowing yellow-green eye slit & breathing slits
  {
    name: 'head', parent: 'body', pivot: [0, 32.5, 0],
    cubes: [
      B([-4.5, 32.5, -4.5], [9, 8, 9], ironFlat),
      B([-5.5, 38.8, -5.5], [11, 2, 11], darkPlate),
      B([-4.5, 32.8, -5.6], [9, 4, 1], steelTrim, { detail: { north: bevorDetail } }),
      B([-3.5, 36.8, -5.3], [7, 2, 1], visorGlow, { detail: { north: visorDetail } }),
      B([-5.2, 33.5, -3.5], [1, 5, 7], darkPlate),
      B([4.2, 33.5, -3.5], [1, 5, 7], darkPlate),
      B([-1, 40.8, -4.5], [2, 2, 9], steelTrim),
    ],
  },
  ...helmSpikes,

  // ---- Left arm (wide outward battle stance + heavy teal spiked flail)
  {
    name: 'arm_l', parent: 'body', pivot: [-12, 29.5, 0], rot: [-16, 0, 20],
    cubes: [
      B([-13.5, 27.5, -2], [3, 3, 4], darkPlate),
      B([-14.5, 21.5, -2.5], [5, 7, 5], ironPlate),
      B([-14, 19.5, -2], [4, 3, 4], mailIron),
    ],
  },
  {
    name: 'arm_l_low', parent: 'arm_l', pivot: [-12, 21, 0], rot: [-24, 0, 0],
    cubes: [
      B([-15, 13.5, -3], [6, 7, 6], ironPlate),
      B([-15.5, 14, -3.5], [7, 2, 7], steelTrim),
      B([-14.5, 10, -2.5], [5, 4, 5], darkPlate),
    ],
  },
  rotBox('elbow_l', 'arm_l_low', [-15.2, 20.5, 2.2], [2, 3, 3], [0, 0, 24], steelTrim),

  // ---- Right arm (wide outward battle stance + heavy teal spiked flail)
  {
    name: 'arm_r', parent: 'body', pivot: [12, 29.5, 0], rot: [-16, 0, -20],
    cubes: [
      B([10.5, 27.5, -2], [3, 3, 4], darkPlate),
      B([9.5, 21.5, -2.5], [5, 7, 5], ironPlate),
      B([10, 19.5, -2], [4, 3, 4], mailIron),
    ],
  },
  {
    name: 'arm_r_low', parent: 'arm_r', pivot: [12, 21, 0], rot: [-24, 0, 0],
    cubes: [
      B([9, 13.5, -3], [6, 7, 6], ironPlate),
      B([8.5, 14, -3.5], [7, 2, 7], steelTrim),
      B([9.5, 10, -2.5], [5, 4, 5], darkPlate),
    ],
  },
  rotBox('elbow_r', 'arm_r_low', [15.2, 20.5, 2.2], [2, 3, 3], [0, 0, -24], steelTrim),

  ...makeFlail('weapon', 'arm_r_low', 1),
  ...makeFlail('weapon_l', 'arm_l_low', -1),
  ...pauldrons,
  ...legs,
];

module.exports = { flail_knight: { render: 'cutout', glow: true, bones } };
