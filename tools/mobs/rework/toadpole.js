// Toadpole — Act 2 Underdocks rework (Issue #64)
// STS2 art + real-world tadpole: streamlined plump translucent jade-teal tadpole hovering effortlessly, smooth
// rounded head-body (no octagonal prism, no protruding ear-bricks), large expressive golden-orange eyes nestled
// wide on the sides with dark pupils and white glints, dark spotted dorsal ridge, coiled dark internal viscera
// faintly visible inside the translucent belly, and a tapering muscular tail wrapped in one continuous translucent
// seafoam fin top and bottom.
//
// Hard-required animated bones (SpireMobModel.toadpole): body, tail, tail_tip.
// Render: translucent, glow=false (hardcoded in SpireMobRenderer; floats via body.y -= 2 + bob).
// Size target: STS2 [149, 300] -> ~0.75 tall x 1.50 long blocks (~11 px tall x 24 px long).
const { S, pat, all, shine, spots, B, rotBox } = require('../kit2');
const { jelly } = require('./helpers');

// Smooth translucent jade-teal amphibian jelly skin with dorsal spot line & subtle wet gloss
const tadSkin = pat(
  jelly(215, '#c2f4e4', '#90decb', '#66c4b0', '#48a696', '#32867c', '#226662'),
  all(
    shine(0.85, 0.3),
    (f, x, y, w) => {
      if (f === 'up') {
        const cx = (w - 1) / 2;
        if (Math.abs(x - cx) <= 1.0 && y % 2 === 1) return { color: '#1b403c', t: 0.78 };
      }
      if (f === 'down') return { color: '#b4ecdc', t: 0.35 };
      return 0;
    },
    spots('#265e58', { cell: 5, r: 1.3, seed: 19, amount: 0.38, faces: ['up', 'east', 'west'] })
  )
);

const tadPlain = pat(
  jelly(215, '#c2f4e4', '#90decb', '#66c4b0', '#48a696', '#32867c'),
  shine(0.75, 0.3)
);

// Translucent glassy seafoam tail fin with delicate diagonal ray ribs
const finMat = pat(
  jelly(125, '#e8fff8', '#c6f4e8', '#9ee2d4', '#7ccac0'),
  (f, x, y) => ((x + y) % 3 === 0 ? -0.55 : 0.25)
);

// Dark coiled internal gut visible through the translucent belly
const gutMat = pat(
  S('#4a445e', '#363048', '#262036', '#1a1628'),
  spots('#5c5272', { cell: 3, r: 1.1, seed: 7, amount: 0.5 })
);

// Glossy amber-orange side eye with burnt-orange rim, crisp dark pupil, and bright specular dot
const eyeMat = pat(S('#ffd478', '#f6a030', '#de7618', '#b6520c'), shine(0.9, 0.28));
// Note: in Mojang box UV, east faces -X (left side) and west faces +X (right side)
const eyeDetail = frontIsLeft => (x, y, w, h) => {
  const glintX = frontIsLeft ? 0 : w - 1;
  if (x === glintX && y === 0) return '#fffce8'; // crisp white catchlight
  if (x === 1 && (y === 1 || y === 2)) return '#140c06'; // bold dark amphibian pupil
  if ((x === 0 || x === w - 1) && y === h - 1) return '#c4540c'; // warm lower iris rim
  return y === 0 ? '#ffc454' : '#f48c20';
};

// Smooth continuous curved fin silhouette masks along the horizontal tail (on YZ planes, x=0 is +Z rear, x=w-1 is -Z front)
const rootFinMask = (f, x, y, w, h) => {
  const mid = (h - 1) / 2;
  const t = 1 - x / Math.max(1, w - 1); // 0 at anterior tail root (-Z), 1 at tail_tip joint (+Z)
  const half = (h / 2) * (0.45 + 0.51 * Math.pow(t, 0.7));
  return Math.abs(y - mid) <= half + 0.15;
};

const tipFinMask = (f, x, y, w, h) => {
  const mid = (h - 1) / 2;
  const t = 1 - x / Math.max(1, w - 1); // 0 at tail_tip joint (-Z), 1 at rear fin tip (+Z)
  const half = (h / 2) * (t < 0.25 ? 0.96 : Math.cos(((t - 0.25) / 0.75) * Math.PI * 0.48) * 0.96);
  return Math.abs(y - mid) <= Math.max(0.5, half + 0.15);
};

const bones = [
  // Plump streamlined translucent head-body hovering cleanly above y = 0
  {
    name: 'body',
    pivot: [0, 6.5, -3],
    cubes: [
      // Core plump translucent head-body (single clean glass volume avoids overlapping internal double-wall seams)
      B([-4, 3, -8.5], [8, 7, 10], tadSkin),
      // Smooth rounded snout cap tapering cleanly forward (non-overlapping Z: -10.5..-8.5)
      B([-3, 4, -10.5], [6, 5, 2], tadPlain, {
        detail: {
          north: (x, y) => (y === 3 && x >= 1 && x <= 4 ? '#1e4e48' : null),
        },
      }),
      // Internal dark coiled gut nestled cleanly inside the translucent belly (strictly inset >= 1.5px from every wall)
      B([-2, 3.8, -5.8], [4, 3, 5], gutMat),
      // Big expressive amber-orange amphibian eyes set wide on both sides of the head (MC UV: -X = east, +X = west)
      B([-4.5, 6.4, -7.6], [1, 3, 3], eyeMat, { detail: { east: eyeDetail(true), west: eyeDetail(false), north: () => '#e07a1c' } }),
      B([3.5, 6.4, -7.6], [1, 3, 3], eyeMat, { detail: { east: eyeDetail(true), west: eyeDetail(false), north: () => '#e07a1c' } }),
    ],
  },
  // Tapered posterior transition bridging torso smoothly into the tail root (non-overlapping Z: 1.5..3.5)
  rotBox('body_rear', 'body', [0, 6.5, 2.5], [6, 5, 2], [0, 0, 0], tadSkin),

  // Muscular tail root with continuous upper & lower translucent fin
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 6.5, 3.5],
    cubes: [
      B([-2, 4.5, 3.5], [4, 4, 5], tadSkin),
      B([0, 1.5, 3.5], [0, 10, 5], finMat, { mask: rootFinMask }),
    ],
  },

  // Tapering whip tail tip & tall flowing translucent fin blade
  {
    name: 'tail_tip',
    parent: 'tail',
    pivot: [0, 6.5, 8.5],
    cubes: [
      B([-1, 5.5, 8.5], [2, 2, 5], tadPlain),
      B([0, 1.5, 8.5], [0, 10, 9], finMat, { mask: tipFinMask }),
    ],
  },
];

module.exports = { toadpole: { render: 'translucent', bones } };
