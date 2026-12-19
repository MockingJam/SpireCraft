// Chomper, Act 3 Hive rework (issue #64 / #63).
// STS2 design: a brass Hive automaton — a blazing glowing cyan plasma orb suspended in a riveted dark-bronze
// gimbal frame with cobalt steel side hubs, crowned by a faceted angular brass diamond helmet, armed with
// massive hinged bear-trap brass clamp jaws lined with 3D interlocking serrated teeth, standing on four splayed
// mechanical brass spider-legs grounded cleanly at y = 0.
//
// Bone tree (SpireMobModel.chomper() hard-requires:
//   body, helmet, jaw_upper, jaw_lower, leg_fl, leg_fr, leg_bl, leg_br):
//   body (0,8,0)          — emissive cyan plasma orb core + dark-bronze cage frame + cobalt side trunnions
//   ├─ helmet (0,13.5,1)  — faceted angled brass diamond crown + crest ridge + side cheek plates
//   ├─ jaw_upper (0,9.5,-3)— heavy riveted brass upper clamp + hooked front beak + 3D serrated teeth (xRot -= open)
//   ├─ jaw_lower (0,6.5,-3)— heavy riveted brass lower clamp + 3D staggered upward teeth (xRot += open)
//   └─ leg_fl/fr/bl/br    — outward-angled brass struts + riveted knee joints + mechanical feet at y = 0
//
// Note: glow: true matches SpireMobRenderer.CHOMPER (glow=true hardcoded — build_mobs emits chomper_glow.png!).
const { S, pat, all, plate, shine, glow, B, rotBox } = require('../kit2');

// --- Antique brass, dark bronze, cobalt trunnion, and glowing cyan orb materials
const brass = pat(
  S('#fff4c4', '#f2d896', '#d8b66c', '#b89248', '#8e6c2e'),
  all(plate(5), shine(1.05, 0.28)),
);
const brassDark = pat(
  S('#c6a058', '#a47e3c', '#805e28', '#5e421a'),
  all(plate(4), shine(0.7, 0.3)),
);
const bronze = pat(
  S('#7e684c', '#604e38', '#463826', '#2e2418'),
  all(plate(4), shine(0.55, 0.3)),
);
const cobaltHub = pat(
  S('#6e92d4', '#4e70b4', '#385490', '#243a68'),
  shine(1.1, 0.25),
);
const toothBrass = pat(S('#fff8d8', '#f2d888', '#d0a850', '#9e7830'), shine(1.25, 0.25));

// Emissive cyan plasma heart (UV-matched into chomper_glow.png by build_mobs.js)
const cyanOrb = glow(
  pat(
    S('#f0ffff', '#a6fbff', '#58e4f6', '#28bddc', '#148ab0'),
    all(
      shine(1.3, 0.25),
      (f, x, y, w, h) => (Math.hypot(x - w * 0.35, y - h * 0.35) < 1.8 ? '#ffffff' : 0),
    ),
  ),
);

// --- 4 splayed mechanical brass spider-legs (grounded cleanly at y ≈ 0.0)
const legs = [['leg_fl', -1, -2], ['leg_fr', 1, -2], ['leg_bl', -1, 3.2], ['leg_br', 1, 3.2]].flatMap(([n, s, z]) => [
  {
    name: n,
    parent: 'body',
    pivot: [s * 4.5, 6.2, z],
    cubes: [
      B([s * 4.5 - 1, 5.2, z - 1], [2, 2, 2], bronze, { inflate: 0.08 }),    // bronze hip socket
    ],
  },
  // angled upper brass strut rising to knee
  rotBox(n + '_fem', n, [s * 7, 7, z], [5, 2, 2], [0, 0, s * -18], brass, { inflate: 0.04 }),
  // riveted bronze knee cap + outward-angled lower leg + wide brass foot pad at y ≈ 0.02
  {
    name: n + '_shin',
    parent: n,
    pivot: [s * 9.2, 7.6, z],
    rot: [0, 0, s * -10],
    cubes: [
      B([s * 9.2 - 1, 6.6, z - 1], [2, 2, 2], bronze, { inflate: 0.1 }),
      B([s * 9.2 - 1, 1.15, z - 1], [2, 6, 2], brassDark),
      B([s * 9.2 - 1.5, 0.15, z - 1.5], [3, 1, 3], bronze),                  // wide mechanical foot pad
    ],
  },
]);

// --- 3D interlocking serrated teeth along upper and lower clamp jaws
const upperTeeth = [-5.5, -8.5, -11.5, -14.2].flatMap((z, i) => [-1, 1].map((s) =>
  rotBox(`ut_${i}_${s < 0 ? 'l' : 'r'}`, 'jaw_upper', [s * 3.8, 8.2, z], [1, 2, 2], [18, 0, s * -8], toothBrass, { inflate: 0.02 })
));
const lowerTeeth = [-7, -10, -13].flatMap((z, i) => [-1, 1].map((s) =>
  rotBox(`lt_${i}_${s < 0 ? 'l' : 'r'}`, 'jaw_lower', [s * 3.3, 8.0, z], [1, 2, 2], [-18, 0, s * 8], toothBrass, { inflate: 0.02 })
));

const bones = [
  // --- Glowing cyan plasma orb encased in dark-bronze frame & cobalt steel side hubs
  {
    name: 'body',
    pivot: [0, 8, 0],
    cubes: [
      B([-4, 4.5, -3.5], [8, 8, 8], cyanOrb),                                // central glowing plasma core
      B([-4.5, 5.5, -2.5], [9, 6, 6], cyanOrb, { inflate: 0.02 }),           // rounded orb side swell
      B([-3, 5.5, -4], [6, 6, 9], cyanOrb, { inflate: 0.04 }),               // rounded orb front-back swell
      // bronze gimbal housing frame
      B([-5, 6, -1.5], [10, 2, 4], bronze),                                  // lower bronze cradle band
      B([-3.5, 12.2, -2.5], [7, 1, 6], bronze),                              // upper helmet collar ring
      B([-3.5, 5, 4.2], [7, 6, 2], bronze),                                  // rear power pack housing
      // cobalt-blue steel side trunnion axles
      B([-5.8, 7.5, -1], [2, 3, 3], cobaltHub),
      B([3.8, 7.5, -1], [2, 3, 3], cobaltHub),
    ],
  },
  // --- Faceted angular brass diamond helmet perched atop the plasma core
  {
    name: 'helmet',
    parent: 'body',
    pivot: [0, 13.2, 0.5],
    cubes: [
      B([-4.5, 13.2, -3.5], [9, 3, 8], brass),                               // wide flared helmet brim
      B([-3.5, 16.2, -2.5], [7, 2, 6], brass),                               // stepped diamond mid-tier
      B([-2, 18.2, -1], [4, 2, 3], brassDark),                               // angular crown peak
    ],
  },
  rotBox('helm_brow', 'helmet', [0, 15.2, -4.2], [8, 3, 2], [22, 0, 0], brass, { inflate: 0.02 }),
  rotBox('helm_fin_l', 'helmet', [-5.2, 15.5, 0.8], [2, 4, 7], [0, 0, -24], brassDark),
  rotBox('helm_fin_r', 'helmet', [5.2, 15.5, 0.8], [2, 4, 7], [0, 0, 24], brassDark),
  rotBox('helm_crest', 'helmet', [0, 19.6, 1.4], [2, 3, 5], [-26, 0, 0], toothBrass),
  // --- Heavy riveted brass upper clamp jaw + hooked front beak (opens UP on xRot < 0)
  {
    name: 'jaw_upper',
    parent: 'body',
    pivot: [0, 9.5, -3],
    rot: [-6, 0, 0],
    cubes: [
      B([-4.5, 9.2, -15.5], [9, 3, 13], brass),                              // massive riveted upper jaw plate
      B([-3.5, 12.2, -13.5], [7, 1, 10], brassDark),                         // armored upper ridge
      B([-3.5, 8.0, -16.5], [7, 4, 2], brass),                               // heavy front jaw block
      B([-3, 6.0, -17], [6, 2, 2], toothBrass, { inflate: 0.04 }),           // hooked crushing front beak
      B([-2.5, 8.8, -13.5], [5, 1, 10], bronze),                             // dark inner mouth roof
    ],
  },
  ...upperTeeth,
  // --- Heavy riveted brass lower clamp jaw (opens DOWN on xRot > 0)
  {
    name: 'jaw_lower',
    parent: 'body',
    pivot: [0, 6.5, -3],
    rot: [5, 0, 0],
    cubes: [
      B([-4, 4.8, -14.8], [8, 3, 11], brassDark),                            // heavy lower jaw slab
      B([-3, 4, -13], [6, 1, 9], bronze),                                    // dark bronze chin keel
      B([-3, 7.6, -15.2], [6, 1, 2], toothBrass),                            // front upturned lower fang plate
    ],
  },
  ...lowerTeeth,
  ...legs,
];

module.exports = { chomper: { render: 'cutout', glow: true, bones } };
