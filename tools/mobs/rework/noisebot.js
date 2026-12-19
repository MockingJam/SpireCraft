// Noisebot — Glory Normal rework (issue #64 / #63).
// STS2 design: a grounded sage-green enameled brass clockwork orb drone with riveted brass trim, a recessed dark
// CRT visor showing its glowing orange "play" triangle, two chunky beveled dark-steel loudspeaker cabinets
// mounted low on its flanks as wheel/foot pods (detailed concentric woofer cones, brass corner brackets & mesh),
// and twin articulated periscope optic stalks rising from its crown with glowing cyan sensor lenses.
//
// Bone tree (SpireMobModel.scripted uses body, leg_l, leg_r, tent_0, tent_1):
//   body (0, 9, 0)           — flush-cap sage-green orb, brass equator band, CRT play screen, acoustic back vent
//   ├─ leg_l / leg_r (±9, 4, 0) — brass axle mounts + beveled steel loudspeaker pods grounded cleanly at y = 0
//   └─ tent_0 / tent_1 (±2, 14, 0) — articulated green/brass periscope stalks with hooded glowing cyan lenses
const { S, pat, glow, all, shine, plate, B } = require('../kit2');

const greenShell = pat(
  S('#daf0ce', '#b0cca6', '#8aa884', '#668664', '#486448'),
  all(shine(1.05, 0.3), plate({ rows: 0, rivet: true, rim: false, shineAt: 0.3 })),
);
const brassTrim = pat(S('#fff0a8', '#e6be58', '#bc9034', '#8a641e'), plate({ rows: 0, rivet: true, rim: true }));
const cabinet = pat(
  S('#7e848e', '#5e646e', '#444852', '#2f323a', '#1e2026'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.28 }),
);
const copperCone = pat(S('#f0b078', '#ce8650', '#a66234', '#7a4420'), shine(0.9, 0.3));
const screenGlow = glow(S('#ffd898', '#ffa83e', '#e46c18'));
const lensGlow = glow(S('#e8ffff', '#86e8ff', '#32b8ec'));

const PLAY = ['.O...', '.OO..', '.OOO.', '.OO..', '.O...'];
const playIcon = (x, y) => (PLAY[y] && PLAY[y][x] === 'O' ? '#ffb848' : '#1b1b24');

// Concentric loudspeaker woofer cone + mesh grille detail on 8x8 north cabinet face
const speakerFace = (x, y, w, h) => {
  if ((x === 0 || x === w - 1) && (y === 0 || y === h - 1)) return '#e6be58'; // brass corner rivets
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  const d = Math.hypot(x - cx, y - cy);
  if (d < 1.15) return '#e6be58';                    // bright brass center dome cap
  if (d < 2.2) return '#1c1e24';                     // deep inner cone
  if (d < 3.15) return (x + y) % 2 === 0 ? '#3a3e46' : '#2a2e36'; // ribbed woofer surround
  if (d < 3.7) return '#8e949e';                     // metallic speaker bezel ring
  return null;
};

// Flanking heavy loudspeaker pods (animated as leg_l / leg_r, grounded at y = 0!)
const speakers = [['leg_l', -1], ['leg_r', 1]].map(([n, s]) => {
  const sx = s < 0 ? -13.5 : 5.5;
  return {
    name: n,
    parent: 'body',
    pivot: [s * 6, 4.5, 0],
    cubes: [
      // Heavy brass axle connecting orb flank to speaker cabinet
      B([s < 0 ? -5.5 : 4.5, 6.5, -1], [1, 2, 2], brassTrim),
      // Main loudspeaker cabinet resting cleanly on rubberized feet (y = 1..9)
      B([sx, 1, -3], [8, 8, 6], cabinet, { detail: { north: speakerFace } }),
      // Brass side trim cap & acoustic copper horn rim on top of speaker
      B([sx + 1, 9, -2], [6, 1, 4], brassTrim),
      B([sx + 2, 1, 3], [4, 6, 1], copperCone),
      // Grounded stabilizer treads/feet at y = 0..1
      B([sx + 0.5, 0, -3.5], [7, 1, 7], cabinet),
    ],
  };
});

// Articulated twin periscope optic stalks (animated as tent_0 / tent_1!)
const stalks = [-1, 1].map(s => {
  const px = s * 2.5;
  return {
    name: 'tent_' + (s < 0 ? 0 : 1),
    parent: 'body',
    pivot: [px, 14, 0],
    rot: [0, 0, s * 18],
    cubes: [
      B([px - 1, 13.5, -1], [2, 1, 2], brassTrim),
      B([px - 0.5, 14.5, -0.5], [1, 5, 1], greenShell),
      B([px - 1, 16.5, -1], [2, 1, 2], brassTrim),
      // Hooded periscope lens head box
      B([px - 2, 19.5, -2.5], [4, 3, 5], greenShell),
      B([px - 2, 22.5, -2.5], [4, 1, 4], brassTrim),     // sun-hood visor lip
      // Glowing cyan optical lens inset cleanly in front (z = -2.7)
      B([px - 1.5, 20, -2.7], [3, 2, 0], lensGlow, {
        detail: { north: (x, y) => (x === 0 && y === 0 ? '#ffffff' : null) },
      }),
    ],
  };
});

const bones = [
  {
    name: 'body',
    pivot: [0, 9, 0],
    cubes: [
      // Flush-cap spherical sage-green automaton chassis (ZERO Z-fighting!)
      B([-4, 5, -4], [8, 8, 8], greenShell),
      B([-3, 13, -3], [6, 1, 6], greenShell),
      B([-3, 4, -3], [6, 1, 6], cabinet),
      B([-3, 6, -5], [6, 6, 1], cabinet),                // recessed dark CRT bezel
      B([-3, 6, 4], [6, 6, 1], greenShell),
      B([-5, 6, -3], [1, 6, 6], greenShell),
      B([4, 6, -3], [1, 6, 6], greenShell),
      // Riveted brass equatorial belt (centered symmetrically)
      B([-4, 8.5, -4], [8, 1, 8], brassTrim, { inflate: 0.35 }),
      // Glowing orange CRT play screen
      B([-2.5, 6.5, -5.2], [5, 5, 0], screenGlow, { detail: { north: playIcon } }),
      // Rear acoustic amplifier battery pack
      B([-2.5, 7, 5], [5, 4, 2], cabinet),
      B([-1.5, 8, 7], [3, 2, 1], copperCone),
    ],
  },
  ...speakers,
  ...stalks,
];

module.exports = { noisebot: { render: 'cutout', glow: true, bones } };
