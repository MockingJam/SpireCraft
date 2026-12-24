// Wriggler — Act 1 Overgrowth rework (Issue #64)
// STS2 art: a plump, juicy pale-yellow segmented grub-worm (spawns in packs or bursts from Phrog Parasite),
// thick arched front behind a wide symmetric circular maw lined with 8 sharp ivory fangs, tapering back
// through wriggling ringed segments with subtle olive-amber creases to a pointed fleshy tail tip.
//
// Required animated bones (SpireMobModel.scripted): body (root), head, seg_1..seg_4 (wave in yRot), jaw.
// Size target (sizes.js, re-measured 2026-12-23): 129 x 146 px -> 0.67 tall x 0.75 long blocks: a stubby grub, barely longer
// than it is tall. The rings are short and coil sideways, so the body does not trail out behind it.
const { S, pat, all, spots, shine, B } = require('../kit2');

// Plump buttery-yellow grub skin: smooth warm-yellow-to-amber-olive ramp + clean segment creases & glossy shine
const ringPat = (f, x, y) => {
  if (f === 'up' || f === 'down') return y % 3 === 1 ? 0.75 : y % 3 === 0 ? -0.35 : 0;
  if (f === 'east' || f === 'west') return x % 3 === 1 ? 0.75 : x % 3 === 0 ? -0.35 : 0;
  return 0;
};
const grub = pat(
  S('#fff5b8', '#f3dc80', '#ddb956', '#be943c', '#947029'),
  all(ringPat, spots('#b68e34', { cell: 5, r: 1.4, seed: 13, amount: 0.35 }), shine(0.65, 0.3))
);
const grubBelly = S('#faea9e', '#e4ca6c', '#c8a64e');
const lipM = pat(S('#f5c076', '#e09e58', '#c07a40', '#98582b'), shine(0.5, 0.35));
const bumpM = pat(S('#fae692', '#dfbe5a', '#bc963c'), shine(0.5, 0.35));

// Explicit symmetric 8-fang circular lamprey maw on a 9x9 front face (center 4,4)
const FANGS = new Set(['4,1', '4,7', '1,4', '7,4', '2,2', '6,2', '2,6', '6,6']);
const mawDetail = (x, y) => {
  const dx = x - 4, dy = y - 4, d = Math.hypot(dx, dy);
  if (d < 1.65) return '#240605';      // deep dark throat
  if (d < 2.6) return '#56130e';       // crimson lining
  if (FANGS.has(x + ',' + y)) return '#fffbf0';
  if (d < 3.45) return '#702016';      // inner gum rim
  if (d > 4.65) return '#a06030';      // soft shaded rounded corners
  return null;
};

const bones = [
  // Plump anterior torso (root) resting cleanly on y = 0, arched robustly behind the head
  {
    name: 'body',
    pivot: [0, 4, -2],
    cubes: [
      B([-4, 0, -4], [8, 7, 5], grub, { faceMat: { down: grubBelly } }),
      // Rounded dorsal hump + lateral fleshy bulge so silhouette reads plump, not rectangular
      B([-3, 7, -3.5], [6, 2, 4], bumpM),
      B([-4.5, 1.5, -3], [9, 4, 3], grub),
    ],
  },
  // Bold 9x9 symmetric toothy circular maw facing forward & slightly upward (tracks player & lunges!)
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 4.5, -4],
    rot: [-6, 0, 0],
    cubes: [
      B([-4.5, 0.5, -6], [9, 9, 3], lipM, { detail: { north: mawDetail } }),
      B([-3.5, 8.8, -5.5], [7, 1, 2], grub),
    ],
  },
  // Subtle fleshy chin/lower lip jaw bone (moves slightly in idle gape)
  {
    name: 'jaw',
    parent: 'head',
    pivot: [0, 1.8, -5],
    cubes: [
      B([-3, 0.7, -6.3], [6, 1, 2], lipM),
    ],
  },
  // Sinuous tapering ringed body segments trailing in a lively wriggling S-curve & gentle arch
  {
    name: 'seg_1',
    parent: 'body',
    pivot: [0, 3.5, 0.5],
    rot: [0, 20, 0],
    cubes: [
      B([-3.5, 0, 0.5], [7, 7, 3], grub, { faceMat: { down: grubBelly } }),
      B([-2.5, 7, 1], [5, 1, 2], bumpM),
    ],
  },
  {
    name: 'seg_2',
    parent: 'seg_1',
    pivot: [0, 3, 3],
    rot: [0, 26, 0],
    cubes: [
      B([-3, 0, 3], [6, 6, 3], grub, { faceMat: { down: grubBelly } }),
      B([-2, 6, 3.5], [4, 1, 2], bumpM),
    ],
  },
  {
    name: 'seg_3',
    parent: 'seg_2',
    pivot: [0, 2, 5.5],
    rot: [0, 34, 0],
    cubes: [
      B([-2, 0, 5.5], [4, 4, 3], grub, { faceMat: { down: grubBelly } }),
    ],
  },
  {
    name: 'seg_4',
    parent: 'seg_3',
    pivot: [0, 1.5, 8],
    rot: [0, 36, 0],
    cubes: [
      B([-1.5, 0, 8], [3, 3, 2], grub),
      B([-1, 0.5, 9.5], [2, 2, 2], lipM),
    ],
  },
];

module.exports = { wriggler: { render: 'cutout', bones } };
