// Owl Magistrate — Glory Normal rework (issue #64 / #63).
// STS2 design: a regal, imposing rust-brown judiciary owl standing tall — plump sculpted scalloped plumage
// torso with a warm horizontally barred cream breast, a crisp pleated white judge's jabot (folded magistrate
// cravat) with a golden clasp at the throat, a broad rounded owl head crowned with angled sweeping ear-tufts,
// a warm cream heart-shaped facial disc framing HUGE fierce piercing golden-amber eyes and a sharp hooked dark
// raptor beak, majestic 3-tier overlapping layered feather wings fanning outward into long pale silver-white
// primary flight feathers, a fanned barred tail, and feathered owl legs gripping the ground with curved orange
// talons at y = 0.
//
// Bone tree (SpireMobModel.scripted uses body, head, wing_l, wing_r, tail, leg_l, leg_r):
//   body (0, 12, 0)         — sculpted rust-brown owl torso, horizontally barred cream breast, pleated white jabot
//   ├─ head (0, 26, -1)     — broad owl skull, heart facial disc, huge fierce golden eyes, hooked dark beak, ear-tufts
//   ├─ wing_l / wing_r (±7, 24, -1) — 3-tier overlapping layered feather wings (coverts -> secondaries -> long pale primaries!)
//   ├─ tail (0, 10, 6)      — layered fanned barred tail feathers sweeping down behind
//   └─ leg_l / leg_r (±3.5, 9, 0) — feathered owl thighs/shins + 3-toed curved orange-gold talons grounded at y = 0
const { S, pat, all, stripes, shine, B, rotBox } = require('../kit2');

// Scalloped rust-brown owl plumage (warm auburn highlight -> deep mahogany shadow, layered feather rows!)
const scallop = (f, x, y) => (f === 'up' || f === 'down' ? 0 : ((y + (x % 4 < 2 ? 0 : 1)) % 3 === 0 ? 0.85 : 0));
const plumage = pat(
  S('#e09066', '#be6e48', '#985234', '#743c24', '#522816'),
  all(scallop, shine(0.55, 0.32)),
);
const plumageDark = pat(
  S('#b86844', '#924e32', '#6e3822', '#4c2414'),
  scallop,
);
// Horizontally barred warm-cream owl breast feathers
const breastM = pat(
  S('#fff0d8', '#eed0ae', '#d4ae88', '#b08864'),
  all(stripes('#7c4c30', { period: 3, width: 1, axis: 'y', amount: 0.65, faces: ['north'] }), shine(0.4, 0.3)),
);
const facialDisc = S('#fff8e8', '#f2dec2', '#dac09c', '#bc9c76');
// 3-tier layered wing feather palette: warm rust coverts -> soft taupe secondaries -> long silver-white primaries
const wingSec = pat(
  S('#d4bc9e', '#b69c80', '#967c64', '#725c48'),
  (f, x, y) => (f !== 'up' && f !== 'down' ? (x % 2 === 0 ? 0.45 : -0.3) : 0),
);
const flightPrimary = pat(
  S('#ffffff', '#eaeef4', '#ccd2dc', '#a4acb8', '#78808e'),
  (f, x, y, w, h) => (f !== 'up' && f !== 'down' ? (x % 2 === 0 ? 0.55 : -0.25) + (y >= h - 3 ? 1.1 : 0) : 0),
);
// Pleated crisp white judge's magistrate jabot & golden clasp
const jabotWhite = pat(S('#ffffff', '#f2f4fa', '#d8dce6', '#b8becb'), (f, x) => (x % 2 === 0 ? 0.65 : -0.25));
const goldClasp = pat(S('#fff4b0', '#ecc858', '#c49630', '#90681a'), shine(1.1, 0.3));
const beakDark = pat(S('#5e544c', '#423a34', '#2c2622', '#1a1614'), shine(0.8, 0.25));
const talonOrange = pat(S('#ffd488', '#f6a84c', '#d87e28', '#a85a16'), shine(0.8, 0.3));

// Heart-shaped cream facial disc + HUGE fierce piercing golden-amber judge's eyes on 12x9 north face!
const owlFaceDetail = (x, y, w, h) => {
  // Dark rufous facial-disc border frame
  if (x === 0 || x === w - 1 || y === h - 1 || (y === 0 && (x === 1 || x === w - 2))) return '#6e3822';
  // Stern angled magistrate brow ridge plunging inward above the eyes (V-shape!)
  if ((y === 1 && (x === 2 || x === 3 || x === w - 3 || x === w - 4)) || (y === 2 && (x === 4 || x === w - 5))) return '#4c2414';
  // HUGE piercing golden owl eyes (each 3x3 with dark outer iris ring, black pupil & crisp white catchlight!)
  for (const cx of [3, w - 4]) {
    const dx = x - cx, dy = y - 4;
    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) {
      if (dx === 0 && dy === 0) return '#120a04';        // fierce round pupil
      if (dx === -1 && dy === -1) return '#ffffff';      // bright lens catchlight
      if (dy === -1) return '#ffea70';
      return '#f6b822';
    }
  }
  return null;
};

// Layered 3-tier majestic owl wings (overlapping non-coplanar feather tiers, ZERO Z-fighting!)
function owlWing(side) {
  const s = side === 'l' ? -1 : 1;
  const n = 'wing_' + side;
  const x0 = s < 0 ? -9 : 7;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [s * 7, 23.5, -1],
      rot: [8, s * -12, s * -14],
      cubes: [
        // Tier 1: thick sculpted rust-brown wing shoulder coverts
        B([x0, 14, -5], [2, 11, 10], plumage),
        // Tier 2: longer taupe secondary feathers stepped 0.8px outward & trailing down-back
        B([s < 0 ? -10 : 9, 8, -3], [1, 13, 11], wingSec),
        // Tier 3: majestic pale silver-white primary flight feathers fanning outward & down!
        B([s < 0 ? -11 : 10, 3, 0], [1, 14, 11], flightPrimary, {
          mask: (f, x, y, w, h) => {
            if (f === 'up' || f === 'down') return true;
            // Stepped jagged primary feather tips along lower trailing edge
            const cut = Math.floor((x / Math.max(1, w - 1)) * 4) + (x % 2);
            return y < h - cut;
          },
        }),
      ],
    },
    // Sweeping outer primary wingtip blade fanning cleanly for unmistakable owl wingspan!
    rotBox(n + '_tip', n, [s * 12, 8.5, 4], [1, 12, 6], [14, s * -8, s * -18], flightPrimary, { inflate: -0.04 }),
  ];
}

// Feathered owl legs gripping ground cleanly at y = 0 with 3 curved orange-gold raptor talons (flush joints!)
const legs = [['leg_l', -1], ['leg_r', 1]].map(([n, s]) => {
  const lx = s * 3;
  return {
    name: n,
    parent: 'body',
    pivot: [lx, 9, 0],
    cubes: [
      // Fluffy feathered owl thigh (inset cleanly from body pelvis x=±5.5) & lower shank
      B([lx - 2, 4.5, -2], [4, 5, 4], breastM),
      B([lx - 1.5, 2, -1.5], [3, 3, 3], talonOrange),
      // Foot pad + 3 spread curved orange talons flush at z=-2.5 + rear hallux talon grounded flat at y = 0
      B([lx - 2, 0, -2.5], [4, 2, 4], talonOrange),
      B([lx - 2.2, 0, -5.5], [1, 2, 3], talonOrange),
      B([lx - 0.5, 0, -5.5], [1, 2, 3], talonOrange),
      B([lx + 1.2, 0, -5.5], [1, 2, 3], talonOrange),
      B([lx - 0.5, 0, 1.5], [1, 2, 2], talonOrange),
    ],
  };
});

const bones = [
  {
    name: 'body',
    pivot: [0, 12, 0],
    cubes: [
      // Tapered lower feathered owl belly/pelvis
      B([-5.5, 8, -4], [11, 3, 9], plumageDark),
      // Plump regal sculpted owl torso (14x14x11)
      B([-7, 11, -5], [14, 14, 11], plumage),
      // Broad horizontally barred cream owl breast bulging softly in front
      B([-5.5, 11.5, -6], [11, 13, 1], breastM),
      // Sculpted rust-brown upper back mantle tapering into neck
      B([-6, 25, -4], [12, 2, 9], plumageDark),
    ],
  },
  // Crisp pleated white Magistrate's Judge Jabot & golden brooch clasp at the throat!
  {
    name: 'jabot',
    parent: 'body',
    pivot: [0, 24, -6],
    cubes: [
      B([-4, 23, -7], [8, 2, 1], jabotWhite),
      B([-3, 18, -7.2], [6, 5, 1], jabotWhite, {
        mask: (f, x, y, w, h) => f === 'up' || f === 'down' || y < h - Math.floor(Math.abs(x - 2.5) * 0.9),
      }),
      B([-1, 23.2, -7.8], [2, 2, 1], goldClasp),
    ],
  },
  // Expressive Judicial Owl Head with heart facial disc, HUGE fierce golden eyes, hooked beak & sweeping ear-tufts!
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 27, -1],
    cubes: [
      // Broad rounded owl skull (14x10x11) + softly crowned top
      B([-7, 27, -6], [14, 10, 11], plumage),
      B([-5.5, 37, -5], [11, 1, 9], plumageDark),
      // Warm cream heart-shaped facial disc set flush in front (z = -7..-6)
      B([-6, 27.5, -7], [12, 9, 1], facialDisc, { detail: { north: owlFaceDetail } }),
      // Feathered cheek ruffs framing the facial disc
      B([-7.5, 28, -5.5], [1, 7, 4], plumageDark),
      B([6.5, 28, -5.5], [1, 7, 4], plumageDark),
    ],
  },
  // Sharp hooked dark raptor beak curving downward between the golden eyes!
  rotBox('beak_upper', 'head', [0, 30.8, -8], [2, 3, 3], [22, 0, 0], beakDark),
  rotBox('beak_hook', 'beak_upper', [0, 29, -9.2], [1, 2, 2], [35, 0, 0], beakDark),
  // Dramatic sweeping magistrate owl ear-tufts (plumicorns) flaring up and outward!
  rotBox('tuft_l', 'head', [-6.5, 38.5, -3], [3, 5, 2], [-14, 0, -28], plumageDark),
  rotBox('tuft_r', 'head', [6.5, 38.5, -3], [3, 5, 2], [-14, 0, 28], plumageDark),
  ...owlWing('l'),
  ...owlWing('r'),
  // Layered fanned owl tail feathers sweeping cleanly behind
  {
    name: 'tail',
    parent: 'body',
    pivot: [0, 11, 6],
    rot: [32, 0, 0],
    cubes: [
      B([-4, 4, 6], [8, 8, 1], wingSec),
      B([-3, 2, 7], [6, 7, 1], flightPrimary),
    ],
  },
  ...legs,
];

module.exports = { owl_magistrate: { render: 'cutout', bones } };
