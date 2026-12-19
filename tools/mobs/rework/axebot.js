// Axebot — Glory Normal rework (issue #64 / #63).
// STS2 + Glory v2 design: a heavy foundry war-automaton cast from blackened netherite scrap & dark iron,
// with glowing molten-orange forge seams and furnace chest vents, broad sloped riveted pauldrons, a sunken
// anvil-shaped forge helm with a blazing orange visor slit, a massive double-headed steel battle-axe mounted
// directly as its right arm, a heavy reinforced furnace crusher-fist on its left, and stout hydraulic legs
// planted on heavy steel clawed stomper feet.
//
// Bone tree (SpireMobModel.scripted uses body, head, arm_l, arm_r, leg_l, leg_r):
//   body (0, 11, 0)    — waist hydraulic core, broad armored furnace torso, glowing molten vents, collar gorget
//   ├─ head (0, 26, -2) — sunken anvil helm, riveted brow flange, crest ridge, glowing molten visor slit, vents
//   ├─ arm_r (10, 23, 0) — sloped pauldron, armored bicep/forearm, riveted axe-mount, beveled double-headed axe
//   ├─ arm_l (-10, 23, 0) — sloped pauldron, armored bicep, heavy piston crusher gauntlet + glowing wrist vent
//   └─ leg_l / leg_r (±4.5, 11, 0) — armored thighs, riveted knee guards, hydraulic shins, clawed steel feet (y=0)
const { S, pat, glow, all, shine, plate, B, rotBox } = require('../kit2');

// Cast netherite-scrap dark metal with riveted plate seams & warm foundry sheen (NO per-pixel noise)
const scrapPlate = pat(
  S('#7e6c66', '#62524e', '#483c39', '#332a28', '#211b1a'),
  plate({ rows: 5, rivet: true, rim: true, shineAt: 0.3 }),
);
const scrapSmooth = pat(
  S('#85736c', '#685752', '#4d403d', '#362d2b', '#231d1c'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.28 }),
);
const darkIron = pat(
  S('#5e5454', '#463e3e', '#322b2c', '#221d1e', '#161314'),
  plate({ rows: 0, rivet: false, rim: true, shineAt: 0.32 }),
);
const forgeBronze = pat(
  S('#d69c5c', '#b47c42', '#8e5e2e', '#68421e'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.3 }),
);
const steelBlade = pat(
  S('#f4f7fc', '#d4dce6', '#acb6c4', '#828c9c', '#5b6370'),
  all(
    shine(1.15, 0.25),
    (f, x, y, w, h) => (f !== 'up' && f !== 'down' && (x === 0 || x === w - 1 || y === 0 || y === h - 1) ? -0.9 : 0),
  ),
);
const steelFoot = pat(
  S('#bcc4d0', '#969eaa', '#727986', '#525864', '#383d46'),
  plate({ rows: 0, rivet: true, rim: true, shineAt: 0.3 }),
);
const molten = glow(S('#fff6b0', '#ffbe48', '#f67e1c', '#cc480c'));
const moltenEdge = glow(S('#ffe890', '#ffa434', '#e46214'));

// Furnace chest grille detail on the 8x6 recessed boiler vent (alternating dark cast-iron bars over molten glow)
const furnaceGrille = (x, y) => {
  if (y === 0 || y === 5 || x === 0 || x === 7) return '#241c1b';
  if (y === 2 || y === 3) return x % 2 === 0 ? '#2b2221' : '#ffcf58';
  return '#f27818';
};

// Sunken anvil helm front face (10x5): dark shadowed brow cavity + riveted cheek flanges
const helmFace = (x, y, w) => {
  if (y === 0 && (x === 1 || x === w - 2)) return '#b47c42';
  if (y === 2 && x >= 1 && x <= w - 2) return '#181314';
  if (y === 4 && (x === 3 || x === 6)) return '#2c2424';
  return null;
};

// Heavy armored legs planted cleanly at y = 0
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 4.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 11, 0],
      cubes: [
        // Armored upper thigh & hydraulic piston cylinder
        B([lx - 2.5, 6, -3], [5, 5, 6], scrapSmooth),
        // Glowing molten knee joint strip (inset slightly in Y, raised in Z cleanly)
        B([lx - 2, 5.2, -3.4], [4, 1, 1], molten),
        // Heavy armored shin greave
        B([lx - 3, 2, -3.5], [6, 4, 7], darkIron),
        // Riveted bronze knee cap plate
        B([lx - 2.5, 5.5, -4], [5, 3, 1], forgeBronze, { inflate: 0.02 }),
        // Heavy steel foundry stomper foot (y = 0..2)
        B([lx - 3.5, 0, -5], [7, 2, 9], steelFoot),
        // Two armored front toe claws (flush in front of foot at z = -7..-5)
        B([lx - 3, 0, -7], [2, 2, 2], darkIron),
        B([lx + 1, 0, -7], [2, 2, 2], darkIron),
        // Rear heel spur (flush behind foot at z = 4..6)
        B([lx - 1.5, 0, 4], [3, 2, 2], darkIron),
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 11, 0],
    cubes: [
      // Heavy pelvis block & bronze hip axle
      B([-6.5, 10, -4.5], [13, 3, 9], darkIron),
      B([-7.5, 10.5, -2], [15, 2, 4], forgeBronze),
      // Narrower waist piston column with glowing molten furnace band
      B([-5.5, 13, -4], [11, 3, 8], darkIron),
      B([-6, 14, -4.3], [12, 1, 1], molten),
      B([-6, 14, 3.3], [12, 1, 1], molten),
      // Massive cast-netherite broad chest furnace chassis (16x10x11)
      B([-8, 16, -5.5], [16, 10, 11], scrapPlate),
      // Upper stepped shoulder yoke housing the sunken anvil helm
      B([-7, 26, -4.5], [14, 2, 9], darkIron),
      // Glowing molten vertical chest-seam strips & central furnace grate
      B([-4, 17.5, -6.2], [8, 6, 1], molten, { detail: { north: furnaceGrille } }),
      B([-5, 17, -6], [1, 7, 1], forgeBronze),
      B([4, 17, -6], [1, 7, 1], forgeBronze),
      // Molten side & back furnace vents
      B([-8.5, 18.5, -3], [1, 1, 6], molten),
      B([7.5, 18.5, -3], [1, 1, 6], molten),
      B([-5, 18, 5.5], [10, 6, 2], darkIron),
      B([-3.5, 19.5, 7.2], [7, 3, 1], molten, { detail: { south: (x, y) => (y === 1 ? '#241c1b' : null) } }),
      // Twin twin-stack foundry exhaust pipes on upper back (flush atop shoulder yoke y=28)
      B([-5.5, 28, 2], [3, 3, 3], darkIron),
      B([2.5, 28, 2], [3, 3, 3], darkIron),
      B([-6, 31, 1.5], [4, 1, 4], forgeBronze),
      B([2, 31, 1.5], [4, 1, 4], forgeBronze),
    ],
  },
  // Angled upper chest glacis plate for heavy armored silhouette
  rotBox('chest_glacis', 'body', [0, 24.5, -5.5], [12, 3, 2], [-18, 0, 0], scrapSmooth, { inflate: 0.02 }),
  // Sunken anvil-shaped forge helm nestled low between the massive shoulders
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 26, -2.5],
    cubes: [
      B([-5, 24, -8.5], [10, 5, 8], darkIron, { detail: { north: helmFace } }),
      // Blazing molten orange cyclops visor slit
      B([-3.5, 26, -8.8], [7, 1, 1], molten),
      // Heavy overhanging anvil-crown brow slab
      B([-6.5, 29, -9.5], [13, 2, 10], scrapSmooth),
      // Central anvil ridge crest running front-to-back
      B([-2, 31, -8], [4, 2, 8], forgeBronze),
      // Side helm rivet ear-caps (y = 25.4..28.4, clear of shoulder yoke y=28)
      B([-6, 25.4, -6], [1, 3, 3], forgeBronze),
      B([5, 25.4, -6], [1, 3, 3], forgeBronze),
    ],
  },
  // RIGHT ARM: massive integrated double-headed battle-axe foundry arm!
  {
    name: 'arm_r',
    parent: 'body',
    pivot: [10.5, 23, 0],
    rot: [-24, 0, -4],
    cubes: [
      // Heavy shoulder joint drum + armored bicep
      B([8, 21, -3], [5, 5, 6], darkIron),
      B([8.5, 13, -2.5], [5, 8, 5], scrapSmooth),
      // Glowing molten elbow seam ring (centered symmetrically so inflate clears all 4 sides)
      B([8.5, 15.5, -2.5], [5, 1, 5], molten, { inflate: 0.25 }),
      // Heavy bronze axe-head collar socket at forearm end
      B([8, 10, -3], [6, 3, 6], forgeBronze),
      // Reinforced dark-iron central axe spine shaft (clear of ground y >= 1.0)
      B([9.5, 2, -2], [3, 8, 4], darkIron),
      B([9.5, 1, -1.5], [3, 1, 3], forgeBronze),
      // Thick beveled steel double-headed battle-axe core plates (front & back sweeping crescent blades!)
      B([10, 3, -6], [2, 6, 4], steelBlade),
      B([10, 3, 2], [2, 6, 4], steelBlade),
      // Heated glowing orange cutting edge strips along outer blade fronts
      B([10.5, 2, -7], [1, 8, 1], moltenEdge),
      B([10.5, 2, 6], [1, 8, 1], moltenEdge),
    ],
  },
  // Sloped riveted right shoulder pauldron + sweeping upper/lower crescent axe blade tips (tapered inflate avoids coplanar seam)
  rotBox('pauldron_r', 'arm_r', [11.5, 26.5, 0], [8, 3, 9], [0, 0, 18], scrapSmooth, { inflate: 0.02 }),
  rotBox('axe_tip_fu', 'arm_r', [11, 9.2, -5.2], [2, 3, 4], [28, 0, 0], steelBlade, { inflate: -0.05 }),
  rotBox('axe_tip_fl', 'arm_r', [11, 2.8, -5.2], [2, 3, 4], [-28, 0, 0], steelBlade, { inflate: -0.05 }),
  rotBox('axe_tip_bu', 'arm_r', [11, 9.2, 5.2], [2, 3, 4], [-28, 0, 0], steelBlade, { inflate: -0.05 }),
  rotBox('axe_tip_bl', 'arm_r', [11, 2.8, 5.2], [2, 3, 4], [28, 0, 0], steelBlade, { inflate: -0.05 }),

  // LEFT ARM: heavy reinforced hydraulic crusher gauntlet with furnace glow vent!
  {
    name: 'arm_l',
    parent: 'body',
    pivot: [-10.5, 23, 0],
    rot: [-18, 0, 6],
    cubes: [
      B([-13, 21, -3], [5, 5, 6], darkIron),
      B([-13.5, 13, -3], [5, 8, 6], scrapSmooth),
      // Glowing molten shoulder/bicep vent slit on outer & front arm (y=18.4..20.4, clear of y=21)
      B([-13.8, 18.4, -2], [1, 2, 4], molten),
      B([-12.5, 18.4, -3.3], [3, 2, 1], molten),
      // Bronze wrist collar
      B([-14, 11, -3.5], [6, 2, 7], forgeBronze),
      // Massive dark-iron industrial crusher fist
      B([-14.5, 5, -4], [7, 6, 8], darkIron),
      // Steel knuckle plate + three riveted knuckle studs on front face
      B([-14, 6, -4.6], [6, 3, 1], steelFoot),
      B([-13.5, 4, -3.5], [2, 1, 5], steelFoot),
      B([-10.5, 4, -3.5], [2, 1, 5], steelFoot),
    ],
  },
  rotBox('pauldron_l', 'arm_l', [-11.5, 26.5, 0], [8, 3, 9], [0, 0, -18], scrapSmooth, { inflate: 0.02 }),
  ...legs,
];

module.exports = { axebot: { render: 'cutout', glow: true, bones } };
