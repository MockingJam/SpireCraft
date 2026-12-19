// Turret Operator — Glory Normal rework (issue #64 / #63).
// STS2 design: a squat, burly, wide-shouldered blue-grey ogre/orc gunner standing half a man's height,
// with a wide heavy-browed head perched low on hunched shoulders, fierce glaring eyes, a prominent pink
// pig snout with dark nostrils, wide toothy grin with two upward-curving ivory tusks, 3D tilted pointed
// orc ears, a round pot belly peeking beneath a stitched tan leather vest, stout bowed legs in buckled
// boots grounded at y = 0, and massive forearms hugging a heavy six-barrel brass-and-steel Gatling turret
// fed by an oversized golden ammo drum marked with a blue emblem cross.
//
// Bone tree (SpireMobModel.scripted uses body, head, arm_l/r, leg_l/r):
//   body (0, 8, 0)           — squat pelvis, pale pot-belly, stitched tan leather gunner vest, ammo strap
//   ├─ head (0, 19.5, -1)    — wide orc skull, heavy brow ridge, pig snout, twin ivory tusks, 3D pointed ears
//   ├─ gun (0, 11.5, -6.5)   — 6-barrel steel rotary Gatling turret, brass cooling shroud, iron receiver & golden ammo drum
//   ├─ arm_l / arm_r (±9, 17, 0) — massive orc shoulders & forearms reaching forward to cradle the rotary turret
//   └─ leg_l / leg_r (±4, 8, 0)  — short thick bowed legs & heavy strapped leather boots grounded at y = 0
const { S, pat, all, spots, shine, plate, folds, stitched, eyes, face, mouth, B, rotBox } = require('../kit2');

// Blue-grey orc/ogre skin with subtle soft mottled blotches
const ogreSkin = pat(
  S('#d2e0ec', '#b0c4d6', '#90a6bc', '#72889e', '#566a80'),
  spots('#7288a0', { cell: 6, r: 2.0, seed: 3, amount: 0.48 }),
);
const ogreBelly = S('#e2ecf2', '#c8d6e2', '#acc0d0', '#8fa6ba');
const snoutPink = S('#f0c2ca', '#d8a2ae', '#bc8290', '#96606e');
const vestLeather = pat(S('#e4cc8e', '#c8ac6c', '#a88c4e', '#826a36'), all(folds(4), stitched));
const beltLeather = pat(S('#8c5e3a', '#6e462a', '#50321c', '#382012'), stitched);
const bootMat = pat(S('#6c5646', '#524034', '#3c2e24', '#281e18'), stitched);
const tuskIvory = S('#fffef4', '#ece4cc', '#cec2a4');

// Rotary Gatling turret metals
const brassPlate = pat(S('#fff2b2', '#f0cf72', '#d0a444', '#a47a2a', '#76521a'), plate({ rows: 0, rivet: true, rim: true }));
const steel = pat(S('#f4f7fc', '#cfd7e2', '#a0aab8', '#747e8c', '#4e5664'), shine(1.15, 0.25));
const darkIron = pat(S('#747a86', '#545a66', '#3c404a', '#262930'), plate({ rows: 0, rivet: true, rim: true }));
const ammoGold = pat(S('#fff4a8', '#fad45c', '#dfae36', '#b28420'), shine(1.2, 0.3));

// Blue cross emblem painted onto the outer face of the chunky golden ammo drum (6x6 cap)
const drumEmblem = (x, y, w, h) => {
  if (x === 0 || x === w - 1 || y === 0 || y === h - 1) return '#9c7218';
  if (Math.abs(x - y) <= 0.5 || Math.abs(x - (w - 1 - y)) <= 0.5) return '#2d5ec2';
  return null;
};

// Fierce wide orc face (12x8 north face): intense eyes under heavy brow + broad grimace mouth
const ogreFace = face(
  eyes({ y: 2, gap: 4, size: 2, white: '#fffbe6', iris: '#d87a1c', pupil: '#120a06', brow: '#4d6074', browOut: true }),
  mouth(6, 8, { color: '#381a22', teeth: [1, 3, 5, 7], tooth: '#fff6e0' }),
);

// Pig snout nostrils on 5x3 snout front face
const snoutNostrils = (x, y) => (y === 1 && (x === 1 || x === 3) ? '#4e202a' : null);

// Short thick bowed orc legs grounded firmly at y = 0
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 4.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 8, 0],
      rot: [0, 0, s * -6],
      cubes: [
        B([lx - 2.5, 4.5, -2.5], [5, 4, 5], beltLeather),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 4.5, 0],
      rot: [0, 0, s * 6],
      cubes: [
        B([lx - 2.5, 2, -2.5], [5, 3, 5], ogreSkin, { inflate: -0.05 }),
        B([lx - 3, 0, -4], [6, 2, 8], bootMat),
        B([lx - 3, 1.5, -3], [6, 1, 6], brassPlate, { inflate: 0.08 }),
      ],
    },
  ];
});

// Massive burly arms reaching forward & inward to cradle the rotary Gatling turret!
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
  const ax = s * 9.5;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [ax, 17, 0],
      rot: [-34, s * 10, s * 4],
      cubes: [
        // Heavy orc shoulder & muscular upper arm
        B([ax - 2.5, 11, -2.5], [5, 7, 5], ogreSkin),
        B([ax - 3, 15, -3], [6, 3, 6], vestLeather, { inflate: 0.08 }), // vest shoulder cap
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [ax, 11.5, 0],
      rot: [-44, s * 18, 0],
      cubes: [
        B([ax - 3, 6, -3], [6, 6, 6], ogreSkin, { inflate: -0.04 }),
        B([ax - 3, 6.5, -3], [6, 2, 6], beltLeather, { inflate: 0.12 }), // studded leather bracer
        B([ax - 3, 2, -3], [6, 4, 6], ogreSkin),                         // flush big beefy gunner fist (y=2..6)
      ],
    },
  ];
});

const bones = [
  {
    name: 'body',
    pivot: [0, 8, 0],
    cubes: [
      // Squat leather breeches pelvis (y=7..10)
      B([-6.5, 7, -4.5], [13, 3, 9], beltLeather),
      // Wide bulging pale ogre pot-belly stacked flush above pelvis (y=10..15)!
      B([-7, 10, -5.5], [14, 5, 10], ogreBelly),
      // Heavy buckled leather gunner belt
      B([-7, 9, -5.5], [14, 2, 10], beltLeather, { inflate: 0.12 }),
      B([-2, 8.8, -6.1], [4, 2, 1], brassPlate),
      // Broad barrel chest clad in stitched tan leather vest (y=13.5..19.5)
      B([-7.5, 13.5, -5], [15, 6, 10], vestLeather),
      B([-2.5, 14, -5.3], [5, 5, 1], ogreBelly),         // pale chest peeking through vest v-neck (clear of y=13.5/19.5)
      // Cross-chest leather ammo bandolier strap (y=14..19 clear of vest top/bottom!)
      B([-6.5, 14, -5.6], [2, 5, 1], beltLeather),
      B([-6.5, 19.5, -5], [2, 1, 10], beltLeather),
      B([-6.5, 14, 4.6], [2, 5, 1], beltLeather),
      // Thick hunched neck shoulders
      B([-4.5, 19.5, -3.5], [9, 1, 7], ogreSkin),
    ],
  },
  // Wide menacing ogre head perched low on hunched shoulders
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 20, -1],
    cubes: [
      B([-6, 20, -5.5], [12, 8, 10], ogreSkin, { detail: { north: ogreFace } }),
      // Heavy protruding neanderthal brow ridge (y=25.6..27.6, clear of head top y=28!)
      B([-6.5, 25.6, -6.2], [13, 2, 3], ogreSkin),
      // Prominent upturned pink pig snout with dark nostrils!
      B([-2.5, 21.5, -7.5], [5, 3, 2], snoutPink, { detail: { north: snoutNostrils } }),
      // Two fierce upward-curving ivory tusks flanking the wide grin
      B([-4, 20, -6.6], [1, 3, 1], tuskIvory),
      B([3, 20, -6.6], [1, 3, 1], tuskIvory),
      // Leather gunner skull-strap & rear riveted cap
      B([-5.5, 28, -4.5], [11, 1, 9], beltLeather),
    ],
  },
  // 3D angled pointed orc ears (tilted boxes — NO 0-thickness flat triangles!)
  rotBox('ear_l', 'head', [-7.5, 24.5, -0.5], [4, 3, 2], [0, 12, -26], ogreSkin),
  rotBox('ear_r', 'head', [7.5, 24.5, -0.5], [4, 3, 2], [0, -12, 26], ogreSkin),

  // THE ANCHOR: Heavy 6-Barrel Brass-and-Steel Rotary Gatling Turret + Oversized Golden Ammo Drum!
  {
    name: 'gun',
    parent: 'body',
    pivot: [0, 11.5, -6.5],
    rot: [0, 12, 0],
    cubes: [
      // Heavy riveted dark-iron rotary receiver housing
      B([-5, 8.5, -13], [6, 6, 6], darkIron),
      // Riveted brass barrel-shroud bulkhead & forward muzzle clamp ring
      B([-5.5, 8, -15], [7, 7, 2], brassPlate),
      B([-5, 8.5, -24], [6, 6, 2], brassPlate),
      // Six distinct steel Gatling barrels arranged cleanly in a hexagon ring!
      B([-3.5, 13, -27], [1, 1, 12], steel),
      B([-1.5, 13, -27], [1, 1, 12], steel),
      B([-4.5, 11, -27], [1, 1, 12], steel),
      B([-0.5, 11, -27], [1, 1, 12], steel),
      B([-3.5, 9, -27], [1, 1, 12], steel),
      B([-1.5, 9, -27], [1, 1, 12], steel),
      // Central spindle rod & flush-stacked top carry-handle grip bar (zero coplanar seams!)
      B([-2.5, 11, -26], [1, 1, 11], darkIron),
      B([-3, 14.5, -13], [2, 2, 1], darkIron),
      B([-3, 16.5, -13], [2, 1, 6], beltLeather),
      B([-3, 14.5, -8], [2, 2, 1], darkIron),
      // Oversized Golden Drum Magazine mounted flush on right flank (y=8.4..16.4, clear of shroud y=8!)
      B([1, 8.4, -14], [6, 8, 8], ammoGold),
      B([7, 9.4, -13], [1, 6, 6], ammoGold, { detail: { west: drumEmblem } }), // iconic blue-cross drum face!
      B([2, 16.4, -13], [4, 1, 6], brassPlate),
      B([2, 7.4, -13], [4, 1, 6], brassPlate),
      B([2, 9.4, -15], [4, 6, 1], ammoGold),
      B([2, 9.4, -6], [4, 6, 1], ammoGold),
    ],
  },
  ...arms,
  ...legs,
];

module.exports = { turret_operator: { render: 'cutout', bones } };
