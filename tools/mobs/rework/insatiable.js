// The Insatiable, Boss rework (Act 2 The Hive / Quicksand Cavern; issue #66).
// STS2 identity: a terrifying gargantuan burrowing desert sandworm / lamprey-leviathan bursting upward out of
// a churned golden desert sand crater; thick sinuous multi-ringed steel-blue chitin-armored body with a warm
// tan segmented belly stripe and jagged dorsal ridge spikes arching dramatically forward; its crest flares
// wide into a cavernous circular terracotta-orange trumpet maw lined with fleshy mucosal folds, two menacing
// concentric rings of 3D sharp curved ivory fangs, and 8 long curving spiny sapphire-blue sensory feelers.
//
// ScriptedDefs: grounded (hover = false), yellow Boss bar.
// Auto-animated bones: body, seg_1, seg_2, seg_3, head, tent_0..7.
// Render: cutout (organic desert sandworm).
const { S, pat, all, shine, plate, spots, stripes, B, rotBox } = require('../kit2');
const { horn } = require('./helpers');

// Churned golden desert sand dune & sandstone crater ridges
const sandM = pat(S('#f8eab8', '#e8d498', '#d0b678', '#b4985e', '#927846'), all(spots('#c4a66a', { cell: 7, r: 2.2, seed: 5, amount: 0.4 }), shine(0.5, 0.35)));
const sandDark = S('#5a4224', '#3c2b16', '#22170a');

// Heavy steel-blue / slate-indigo armored sandworm chitin with smooth segmented ring grooves & warm tan belly!
const ringGroove = (f, x, y, w, h) => {
  if (f === 'down') return { color: '#dcc698', t: 0.92 };
  if (f === 'east' || f === 'west') {
    if (y >= h - 3) return { color: '#d8c090', t: y === h - 1 ? 0.9 : 0.6 };
    return (x % 4 === 0 ? 1.05 : x % 4 === 1 ? -0.5 : 0);
  }
  return (y % 4 === 0 ? 0.95 : y % 4 === 1 ? -0.45 : 0);
};
const wormBlue = pat(S('#bfd4ea', '#9cb4d0', '#7a94b4', '#5b7696', '#425a78', '#2e425a'), all(ringGroove, shine(0.85, 0.3)));
const wormRidge = pat(S('#92acc8', '#708ca8', '#526c88', '#384e68', '#24364a'), shine(0.75, 0.3));
const bellyTan = pat(S('#f0dec0', '#dbc49c', '#bfa67c', '#9e845c'), stripes('#886e48', { period: 4, width: 1, axis: 'x', amount: 0.65 }));

// Terracotta-orange fleshy trumpet maw & deep crimson-black abyssal throat (clean organic radial folds, NO spot blobs!)
const mawOuter = pat(S('#ffe4b0', '#ffcc8c', '#ffb46c', '#fa9c54', '#ec8442', '#d06c32'), all(shine(0.85, 0.3), spots('#c85a28', { cell: 6, r: 1.8, seed: 19, amount: 0.3 })));
const mawInner = pat(S('#ffa060', '#f07c3c', '#d05a26', '#a03c18', '#6a220c'), (f, x, y) => (f === 'north' ? (x % 2 === 0 ? -0.35 : 0.45) : 0));
const throatVoid = S('#380a0a', '#200406', '#100204');

// Sharp curved 3D ivory fangs & spiny deep-sapphire feelers
const fangM = pat(S('#fffdf4', '#f4ebd4', '#dfd0b0', '#bea984'), shine(1.0, 0.25));
const feelerBlue = pat(S('#6c9ce0', '#4c7cc2', '#3460a2', '#224680', '#16305c'), shine(0.95, 0.3));

// Helper: beveled muscular worm body segment (central core + dorsal armor crown + belly keel + dorsal spine spikes)
function wormSegment(name, parent, pivot, rot, zStart, len, w, h) {
  const zMid = zStart - len / 2;
  const ringPlates = [];
  const rw = w + 2, rh = Math.round(h * 0.6);
  const bands = Math.max(2, Math.floor(len / 5));
  for (let i = 0; i < bands; i++) {
    const bz = zStart - 2.5 - i * ((len - 2) / bands);
    ringPlates.push(
      B([-rw / 2, 1 + Math.floor((h - rh) / 2), bz - 1.5], [rw, rh, 3], wormRidge),
    );
  }
  return [
    {
      name, parent, pivot, rot,
      cubes: [
        // Muscular rounded core
        B([-w / 2, 1, zStart - len], [w, h, len], wormBlue),
        // Raised dorsal carapace ridge crown
        B([-(w - 4) / 2, 1 + h, zStart - len + 0.5], [w - 4, 2, len - 1], wormRidge),
        // Plated golden-tan segmented belly keel
        B([-(w - 4) / 2, -0.4, zStart - len + 0.5], [w - 4, 2, len - 1], bellyTan),
        ...ringPlates,
      ],
    },
    // Jagged dorsal ridge spine protruding proudly off the upper back of each segment
    rotBox(name + '_sp0', name, [0, h + 3.8, zMid + 2], [2, 5, 3], [-24, 0, 0], fangM),
    rotBox(name + '_sp1', name, [0, h + 3.5, zMid - 3], [2, 4, 3], [-28, 0, 0], fangM),
  ];
}

// 8 sculpted terracotta-orange fleshy trumpet lip-petals arranged radially around the cavernous circular maw
const mawCenterY = 9;
const mawZ = -29;
// 2026-12-22 round 3: STS2's maw is a big, continuous orange trumpet bell - 16 wider petals, no gaps
const mawPetals = Array.from({ length: 16 }, (_, k) => {
  const deg = k * 22.5;
  const rad = deg * Math.PI / 180;
  const px = Math.cos(rad) * 12;
  const py = mawCenterY + Math.sin(rad) * 12;
  // Tilt petal outward away from the throat axis (-Z)
  const rxDeg = Math.round(-Math.sin(rad) * 50);
  const ryDeg = Math.round(Math.cos(rad) * 50);
  return rotBox('petal_' + k, 'head', [px, py, mawZ - 4], [8, 14, 2], [rxDeg, ryDeg, deg + 90], mawOuter, {
    faceMat: { north: mawInner },
  });
});

// Two concentric rings of 3D curved ivory fangs (8 LARGE outer fangs + 8 inner throat teeth pointing into the gullet!)
const outerFangs = Array.from({ length: 8 }, (_, k) => {
  const deg = k * 45 + 22.5;
  const rad = deg * Math.PI / 180;
  const fx = Math.cos(rad) * 7.8;
  const fy = mawCenterY + Math.sin(rad) * 7.8;
  const rxDeg = Math.round(Math.sin(rad) * 30);
  const ryDeg = Math.round(-Math.cos(rad) * 30);
  return rotBox('fang_out_' + k, 'head', [fx, fy, mawZ - 3.6], [2, 2, 6], [rxDeg, ryDeg, deg], fangM);
});
const innerFangs = Array.from({ length: 8 }, (_, k) => {
  const deg = k * 45;
  const rad = deg * Math.PI / 180;
  const fx = Math.cos(rad) * 4.4;
  const fy = mawCenterY + Math.sin(rad) * 4.4;
  const rxDeg = Math.round(Math.sin(rad) * 22);
  const ryDeg = Math.round(-Math.cos(rad) * 22);
  return rotBox('fang_in_' + k, 'head', [fx, fy, mawZ - 2.4], [1, 1, 4], [rxDeg, ryDeg, deg], fangM);
});

// 8 long curved spiny cobalt-blue feelers FLARING OUTWARD around the cavernous maw rim (tent_0..7 auto-sway in scripted()!)
// Note: for -Z feelers, rx < 0 lifts UP (+Y), and ry < 0 swings toward +X (outward on right), ry > 0 swings toward -X (outward on left)!
const feelerAngles = [0, 45, 90, 135, 180, 225, 270, 315];
const feelers = feelerAngles.flatMap((deg, i) => {
  const rad = deg * Math.PI / 180;
  const bx = Math.cos(rad) * 11.4;
  const by = mawCenterY + Math.sin(rad) * 11.4;
  const outRx = Math.round(-Math.sin(rad) * 32);
  const outRy = Math.round(-Math.cos(rad) * 32);
  return [
    {
      name: 'tent_' + i, parent: 'head', pivot: [bx, by, mawZ - 1.5], rot: [outRx, outRy, 0],
      cubes: [
        B([bx - 0.5, by - 0.5, mawZ - 10.5], [1, 1, 9], feelerBlue),   // 2026-12-22: thin wavy feelers like STS2, no knuckles
      ],
    },
    {
      name: 'tent_' + i + '_tip', parent: 'tent_' + i, pivot: [bx, by, mawZ - 10.5], rot: [Math.round(outRx * 0.55), Math.round(outRy * 0.55), 0],
      cubes: [
        B([bx - 0.5, by - 0.5, mawZ - 19.5], [1, 1, 9], feelerBlue),
      ],
    },
  ];
});

// Sculpted desert sand crater mound encircling the bursting burrow pit (all tilted corners cleanly >= y = 0.00!)
const craterBerms = [
  [-11, 4.2, 4, 10, 5, 14, [0, 14, 18]],
  [11, 4.2, 5, 10, 5, 14, [0, -16, -18]],
  [0, 4.3, -5.5, 16, 5, 8, [-18, 0, 0]],
  [0, 4.6, 15.5, 16, 6, 8, [18, 0, 0]],
  [-9, 3.8, -3, 9, 4, 9, [-14, 38, 14]],
  [9, 3.8, -2.5, 9, 4, 9, [-14, -38, -14]],
  [-9.5, 3.8, 13, 9, 4, 9, [14, -38, 14]],
  [9.5, 3.8, 13, 9, 4, 9, [14, 38, -14]],
];

const bones = [
  // ======================== BURSTING SAND CRATER BASE (grounded cleanly at y = 0.00!) ========================
  { name: 'body', pivot: [0, 0, 5], cubes: [
    B([-13, 0, -6], [26, 2, 22], sandM),                               // wide grounded desert dune apron (y = 0)
    B([-9.5, 0.5, -2], [19, 2, 14], sandDark),                         // dark shadowed burrow mouth pit (distinct width 19 vs dune 16 -> 0 Z-fight)
  ] },
  ...craterBerms.map(([x, y, z, w, h, d, r], i) => rotBox('dune_' + i, 'body', [x, y, z], [w, h, d], r, sandM)),

  // ======================== ARCHING SINUOUS ARMORED WORM SEGMENTS ========================
  // Raise seg_1 base slightly inside the bursting sand crater so tilted rear rim stays >= y = 0.00!
  ...wormSegment('seg_1', 'body', [0, 8, 5], [-42, 12, 0], 5, 12, 17, 15),
  ...wormSegment('seg_2', 'seg_1', [0, 8, -7], [-26, -20, 0], -7, 11, 16, 14),
  ...wormSegment('seg_3', 'seg_2', [0, 8.5, -18], [-10, 12, 0], -18, 8, 15, 13),

  // ======================== GARGANTUAN CIRCULAR TRUMPET-MAW HEAD ========================
  { name: 'head', parent: 'seg_3', pivot: [0, 9, -26], rot: [46, 0, 0], cubes: [
    // Muscular flaring terracotta neck collar (width 18 vs seg_3 ring width 17 -> 0 Z-fight)
    B([-9, 1, -29.5], [18, 16, 5], mawOuter),
    // Deep recessed pitch-crimson abyssal gullet cavity
    B([-6, 3, -31.2], [12, 12, 3], throatVoid),
    // Inner fleshy throat rim framing the fangs (width 14 vs seg_3 width 15 -> 0 Z-fight)
    B([-7, 1.5, -30.5], [14, 2, 2], mawInner),
    B([-7, 14.5, -30.5], [14, 2, 2], mawInner),
    B([-8, 3.5, -30.5], [2, 11, 2], mawInner),
    B([6, 3.5, -30.5], [2, 11, 2], mawInner),
  ] },
  ...mawPetals,
  ...outerFangs,
  ...innerFangs,
  ...feelers,
];

module.exports = { insatiable: { render: 'cutout', tone: { sat: 0.92, knee: 0.75 }, bones } };   // 2026-12-22: keep the orange maw bright
