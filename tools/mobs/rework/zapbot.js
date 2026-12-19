// Zapbot — Glory Normal rework (issue #64 / #63).
// STS2 design: a hovering yellow-enameled brass clockwork orb drone with riveted brass trim, a recessed dark
// CRT visor displaying its signature glowing orange "play" triangle, dark hazard-striped crown dome, a pair
// of articulated sweeping golden bat-wings, and a coiled steel Tesla insulator housing underneath ending in
// a crackling glowing cyan plasma electrode spike.
//
// Bone tree (SpireMobModel.scripted uses body, wing_l, wing_r; hover=true lifts gently above ground):
//   body (0, 12, 0)         — flush-cap enameled yellow sphere, riveted brass equator band, CRT visor, Tesla coil + cyan spike
//   └─ wing_l / wing_r (±5, 13.5, 0) — articulated brass shoulder struts + sculpted bat-wing membranes
const { S, pat, glow, all, stripes, shine, plate, B, rotBox } = require('../kit2');

const yellowShell = pat(
  S('#fff6b0', '#fce272', '#ebc246', '#c6982c', '#966e1c'),
  all(shine(1.1, 0.3), plate({ rows: 0, rivet: true, rim: false, shineAt: 0.3 })),
);
const yellowHazard = pat(
  S('#fff4a8', '#f8dc68', '#e2b840', '#ba8e28'),
  all(stripes('#3a2e14', { period: 4, width: 1, axis: 'x', amount: 0.85, faces: ['up', 'north', 'south'] }), shine(0.8, 0.3)),
);
const brassTrim = pat(S('#f4d67c', '#d4aa4c', '#a87e2e', '#7a581c'), plate({ rows: 0, rivet: true, rim: true }));
const darkIron = pat(S('#6c727e', '#4e545e', '#363a42', '#22252b'), shine(0.75, 0.3));
const copperRing = pat(S('#f4ac7a', '#d68652', '#ae6236', '#80421e'), shine(1.0, 0.3));
const wingMembrane = pat(
  S('#fff4a8', '#f8d66a', '#e4b644', '#c2902c', '#94681c'),
  all(
    shine(0.75, 0.3),
    (f, x, y, w, h) => (y === 0 ? -0.9 : x % 3 === 0 ? 0.45 : 0),
  ),
);
const screenGlow = glow(S('#ffd898', '#ffa83e', '#e46c18'));
const plasmaCyan = glow(S('#ffffff', '#b8fcff', '#62e8ff', '#26bce0'));

const PLAY = ['.O...', '.OO..', '.OOO.', '.OO..', '.O...'];
const playIcon = (x, y) => (PLAY[y] && PLAY[y][x] === 'O' ? '#ffb848' : '#1b1b24');

// Scalloped bat-wing silhouette mask for 0-thickness wing membrane (10w x 8h)
const batMask = left => (f, x, y, w, h) => {
  const lx = left ? (w - 1 - x) : x; // 0 at root, w-1 at wingtip
  const topDrop = Math.floor(lx * 0.25);
  if (y < topDrop) return false;
  const scallop = (lx % 3 === 1) ? 0 : (lx % 3 === 2) ? 1 : 2;
  const bottomLimit = h - 1 - scallop - Math.floor((w - 1 - lx) * 0.15);
  return y <= bottomLimit;
};

const bones = [
  {
    name: 'body',
    pivot: [0, 14.5, 0],
    cubes: [
      // Flush-cap spherical yellow automaton chassis (hovering cleanly with yMin = 3.0)
      B([-4, 10.5, -4], [8, 8, 8], yellowShell),
      B([-3, 18.5, -3], [6, 1, 6], yellowHazard),          // hazard-striped top dome cap
      B([-1.5, 19.5, -1.5], [3, 1, 3], brassTrim),         // brass crown finial nut
      B([-3, 9.5, -3], [6, 1, 6], darkIron),               // lower insulator socket base
      B([-3, 11.5, -5], [6, 6, 1], darkIron),              // flush recessed CRT front bezel cap
      B([-3, 11.5, 4], [6, 6, 1], yellowShell),            // flush back dome cap
      B([-5, 11.5, -3], [1, 6, 6], yellowShell),           // flush left dome cap
      B([4, 11.5, -3], [1, 6, 6], yellowShell),            // flush right dome cap
      // Riveted brass equatorial flange collars on sides & back (centered symmetrically)
      B([-4, 14, -4], [8, 1, 8], brassTrim, { inflate: 0.35 }),
      // Glowing orange "play" CRT screen inset cleanly in front of dark bezel (z = -5.2)
      B([-2.5, 12, -5.2], [5, 5, 0], screenGlow, { detail: { north: playIcon } }),
      // Back exhaust cooling fin
      B([-1.5, 13, 5], [3, 3, 1], darkIron),
      // Stepped Tesla insulator coil & glowing cyan plasma electrode spike below chassis (y = 3..9.5)
      B([-2, 7.5, -2], [4, 2, 4], copperRing),
      B([-1.5, 6.5, -1.5], [3, 1, 3], darkIron),
      B([-1, 5.5, -1], [2, 1, 2], copperRing),
      B([-0.5, 3, -0.5], [1, 3, 1], plasmaCyan),
    ],
  },
  // Left & Right articulated golden bat-wings: brass wing-spar connected flush into shoulder hub + scalloped membrane card!
  {
    name: 'wing_l',
    parent: 'body',
    pivot: [-5, 16, 0],
    rot: [0, 10, 18],
    cubes: [
      B([-6, 15, -1], [2, 2, 2], brassTrim),
      B([-14, 16, -0.5], [8, 1, 1], brassTrim),
      B([-15, 9.5, 0.2], [10, 8, 0], wingMembrane, { mask: batMask(true) }),
    ],
  },
  rotBox('wing_l_claw', 'wing_l', [-14.5, 17, 0], [2, 2, 1], [0, 0, -28], darkIron, { inflate: 0.06 }),
  {
    name: 'wing_r',
    parent: 'body',
    pivot: [5, 16, 0],
    rot: [0, -10, -18],
    cubes: [
      B([4, 15, -1], [2, 2, 2], brassTrim),
      B([6, 16, -0.5], [8, 1, 1], brassTrim),
      B([5, 9.5, 0.2], [10, 8, 0], wingMembrane, { mask: batMask(false) }),
    ],
  },
  rotBox('wing_r_claw', 'wing_r', [14.5, 17, 0], [2, 2, 1], [0, 0, 28], darkIron, { inflate: 0.06 }),
];

module.exports = { zapbot: { render: 'cutout', glow: true, bones } };
