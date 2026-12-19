// Guardbot — Glory Normal rework (issue #64 / #63).
// STS2 design: a hovering pale-cyan enameled brass clockwork orb drone with riveted brass trim, a recessed dark
// CRT visor displaying its glowing orange "play" triangle, and twin articulated brass projector arms flanking
// left & right that project tall, beveled translucent cyan holographic kite/triangle energy shields with glowing
// emitter nodes.
//
// Bone tree (SpireMobModel.scripted uses body, wing_l, wing_r; hover=true):
//   body (0, 10, 0)           — flush-cap cyan enameled orb, brass crown & equator trim, CRT play screen, bottom emitter
//   └─ wing_l / wing_r (±5.5, 10, 0) — brass projector struts + beveled translucent cyan holographic energy shields
const { S, pat, glow, all, shine, plate, B } = require('../kit2');

const cyanShell = pat(
  S('#dcfcff', '#a4e8f0', '#6ecad6', '#48a4b4', '#307c8a'),
  all(shine(1.1, 0.3), plate({ rows: 0, rivet: true, rim: false, shineAt: 0.3 })),
);
const brassTrim = pat(S('#fff0a8', '#e6be58', '#bc9034', '#8a641e'), plate({ rows: 0, rivet: true, rim: true }));
const darkIron = pat(S('#6e7682', '#505662', '#383d46', '#24282e'), shine(0.75, 0.3));
const screenGlow = glow(S('#ffd898', '#ffa83e', '#e46c18'));
const emitterGlow = glow(S('#ffffff', '#b8fcff', '#62e8ff', '#28bddc'));
const shieldGlass = {
  ramp: ['#f0ffff', '#bff6ff', '#84e4f4', '#4ec4dc'],
  smooth: true,
  alpha: 155,
  pattern: all(
    shine(1.0, 0.3),
    (f, x, y, w, h) => (x === 0 || x === w - 1 || y === 0 || y === h - 1 ? -1.1 : 0),
  ),
};

const PLAY = ['.O...', '.OO..', '.OOO.', '.OO..', '.O...'];
const playIcon = (x, y) => (PLAY[y] && PLAY[y][x] === 'O' ? '#ffb848' : '#1b1b24');

// Crisp diamond-kite holographic energy shield mask (0-thickness card, 10d x 14h on east/west face)
const shieldMask = (f, x, y, w, h) => {
  const cx = (w - 1) / 2;
  const t = y / Math.max(1, h - 1); // 0 top, 1 bottom
  const half = t < 0.28 ? (0.35 + (t / 0.28) * 0.65) * (w / 2) : (1 - (t - 0.28) / 0.72) * (w / 2);
  return Math.abs(x - cx) <= half + 0.3;
};

const shieldWing = s => {
  const side = s < 0 ? 'l' : 'r';
  const sx = s * 7.8;
  return {
    name: 'wing_' + side,
    parent: 'body',
    pivot: [s * 5, 10, 0],
    rot: [0, s * -22, 0],
    cubes: [
      // Articulated brass projector arm reaching cleanly from sphere to shield emitter hub (flush step-by-step!)
      B([s < 0 ? -7 : 5, 9, -1], [2, 2, 2], brassTrim),
      B([s < 0 ? -8 : 7, 8.5, -1.5], [1, 3, 3], darkIron),
      // Glowing cyan holographic projector node flush outside iron hub
      B([s < 0 ? -9 : 8, 9, -1], [1, 2, 2], emitterGlow),
      // Translucent cyan holographic kite-shield plane offset cleanly outside emitter node
      B([s < 0 ? -9.2 : 9.2, 3, -5], [0, 14, 10], shieldGlass, { mask: shieldMask }),
      // Upper & lower glowing hard-light frame accents (straddling shield cleanly, clear of body Y seams)
      B([s < 0 ? -9.7 : 8.7, 13.2, -3], [1, 1, 6], emitterGlow),
      B([s < 0 ? -9.7 : 8.7, 5.8, -1.5], [1, 1, 3], emitterGlow),
    ],
  };
};

const bones = [
  {
    name: 'body',
    pivot: [0, 10, 0],
    cubes: [
      // Flush-cap spherical pale-cyan automaton chassis (ZERO Z-fighting!)
      B([-4, 6, -4], [8, 8, 8], cyanShell),
      B([-3, 14, -3], [6, 1, 6], cyanShell),
      B([-1.5, 15, -1.5], [3, 1, 3], brassTrim),         // brass halo dome nut
      B([-0.5, 16, -0.5], [1, 2, 1], emitterGlow),       // tiny top beacon pin
      B([-3, 5, -3], [6, 1, 6], darkIron),               // lower hover thruster base
      B([-1.5, 4, -1.5], [3, 1, 3], emitterGlow),        // subtle cyan hover repulsor ring
      B([-3, 7, -5], [6, 6, 1], darkIron),               // recessed dark CRT bezel
      B([-3, 7, 4], [6, 6, 1], cyanShell),
      B([-5, 7, -3], [1, 6, 6], cyanShell),
      B([4, 7, -3], [1, 6, 6], cyanShell),
      // Riveted brass equatorial trim collar (centered symmetrically)
      B([-4, 9.5, -4], [8, 1, 8], brassTrim, { inflate: 0.35 }),
      // Glowing orange CRT "play" screen
      B([-2.5, 7.5, -5.2], [5, 5, 0], screenGlow, { detail: { north: playIcon } }),
      // Rear generator grille
      B([-2, 8, 5], [4, 4, 1], darkIron),
    ],
  },
  shieldWing(-1),
  shieldWing(1),
];

module.exports = { guardbot: { render: 'translucent', glow: true, bones } };
