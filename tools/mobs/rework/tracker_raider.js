// Tracker Raider (Ruby Raider - Tracker), Act 1 Overgrowth rework (issue #64 / #63).
// STS2 design: a weathered, crouched-shouldered houndmaster in a layered tan-ochre hooded leather cloak with a
// crimson Ruby Raider scarf, leather satchel & coiled snare-net, gaunt grey hooded face with sharp eyes,
// long sleeved arms gripping a hunting snare-goad & bola, and a bristled black boar-hound prowling at heel.
//
// Bone tree (SCRIPTED animation uses body, head, arm_l, arm_r, leg_l, leg_r, tail [boar-hound]; plus _low, weapon):
//   body (0,10,0) upright (NO awkward 45° global lean!) — coat hem, belt, satchel, net coil, tan mantle, backpack, scarf
//   ├─ head (0,21.5,-1.5) — gaunt pale-grey hunter face framed in a sculpted deep tan hood with trailing tip
//   ├─ arm_l (-7,20,0)    — tan sleeve → arm_l_low (leather cuff + weighted rope snare-bola)
//   ├─ arm_r (7,20,0)     — tan sleeve → arm_r_low → weapon (barbed iron-tipped hunting goad/prod)
//   ├─ leg_l / leg_r (±3,10,0) — weathered hunting trousers → leg_*_low (strapped woodsman boots at y = 0)
//   └─ tail (11.5,4,-1)   — grounded black bristle-maned boar-hound (muscular body, spiky mane, tusked snout, red eyes, 4 legs)
//
// Anti z-fighting: outer hood walls, mantle capelet, belt, satchel, and boar shoulder plates use clean offsets or inflate 0.02..0.05.
const { S, pat, all, shine, folds, stitched, B, rotBox } = require('../kit2');
const { ragged, tufts } = require('./helpers');

// --- Smooth materials
const tanCloak = pat(
  S('#e2c594', '#c7a674', '#a88758', '#886a42', '#684e2e'),
  all(folds(3), shine(0.35, 0.3)),
);
const tanHood = pat(
  S('#d6b684', '#ba9868', '#9a7a4e', '#7a5e3a', '#5c4428'),
  all(folds(4), stitched),
);
const crimsonScarf = pat(S('#a85a4c', '#8a463c', '#6a342e', '#4c2622'), folds(3));
const leather = pat(S('#8c5d3a', '#6e462a', '#52331e', '#3a2214'), stitched);
const trousers = pat(S('#84725a', '#6a5a46', '#524434', '#3c3124'), folds(4));
const bootDark = pat(S('#584434', '#423226', '#2e221a', '#1e1610'), stitched);
const skinGrey = pat(S('#d6d2c6', '#b8b4a8', '#989488', '#787468'), shine(0.35, 0.35));
const ropeM = pat(S('#e6d4a4', '#cab684', '#a89464', '#867248'), (f, x, y) => ((x + y) % 2 === 0 ? 0.5 : -0.3));
const ironTip = pat(S('#dce2ea', '#b2bac6', '#868e9c', '#5c6472'), shine(1.2, 0.3));
const brass = pat(S('#b4a07a', '#96825e', '#786646', '#5a4c32'), shine(1.0, 0.3));

// Boar-hound materials (rich warm charcoal-slate fur with sleek dorsal bristles, NOT flat black!)
const boarFur = pat(
  S('#625a56', '#4a4340', '#35302e', '#24201f', '#171414'),
  all(
    (f, x, y) => (f === 'up' || f === 'down' ? 0 : (x % 3 === 0 ? 0.65 : x % 3 === 1 ? -0.35 : 0)),
    shine(0.45, 0.3),
  ),
);
const boarMane = pat(S('#423c3a', '#2e2a28', '#1e1b1a', '#121010'), (f, x) => (x % 2 === 0 ? -0.4 : 0.6));
const boarSnout = pat(S('#927c76', '#76625d', '#5c4b47', '#443634'), shine(0.5, 0.35));
const ivoryTusk = S('#fff9e8', '#e8dec4', '#c8bc9e');

// --- Weathered tracker face (7 x 6 north face): stern furrowed brow, separated intense 2x2 amber eyes, grim jaw
const trackerFace = (x, y) => {
  if (y === 1 && x >= 1 && x <= 5) return '#4a463e';                         // grim furrowed brow
  if ((x === 1 || x === 2) && (y === 2 || y === 3)) {
    if (x === 1 && y === 2) return '#fff4b0';
    if (x === 2 && y === 2) return '#e8a228';
    return x === 2 ? '#1a120a' : '#c6821c';
  }
  if ((x === 4 || x === 5) && (y === 2 || y === 3)) {
    if (x === 5 && y === 2) return '#fff4b0';
    if (x === 4 && y === 2) return '#e8a228';
    return x === 4 ? '#1a120a' : '#c6821c';
  }
  if (y === 3 && x === 3) return '#8c887e';                                  // shadowed nose bridge
  if (y === 5 && x >= 2 && x <= 4) return '#524e46';                         // gaunt mouth line
  return null;
};

// --- Boar-hound fierce face (6 x 5 north face): glowing 2x2 crimson eyes & furrowed snout brow
const houndFace = (x, y) => {
  if ((x === 0 || x === 1) && (y === 1 || y === 2)) return x === 0 && y === 1 ? '#ffc0a0' : x === 1 && y === 2 ? '#801014' : '#ef3834';
  if ((x === 4 || x === 5) && (y === 1 || y === 2)) return x === 5 && y === 1 ? '#ffc0a0' : x === 4 && y === 2 ? '#801014' : '#ef3834';
  if (y === 0 && (x === 1 || x === 4)) return '#181414';
  return null;
};

// --- Tracker legs (grounded cleanly at y = 0)
const legs = [['leg_l', -1], ['leg_r', 1]].flatMap(([n, s]) => {
  const lx = s * 3;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [lx, 10, 0],
      rot: [0, 0, s * -4],
      cubes: [
        B([lx - 1.5, 5, -1.5], [3, 5, 3], trousers),
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [lx, 5.5, 0],
      rot: [0, 0, s * 4],
      cubes: [
        B([lx - 1.5, 2, -1.5], [3, 4, 3], bootDark),
        B([lx - 2, 4.8, -2], [4, 1, 4], leather, { inflate: 0.04 }),         // leather boot cuff
        B([lx - 2, 0, -3.5], [4, 2, 5], bootDark),                           // sturdy woodsman boot
      ],
    },
  ];
});

// --- Hunting snare-goad (parented to arm_r_low)
const weaponBone = {
  name: 'weapon',
  parent: 'arm_r_low',
  pivot: [7, 10, -1],
  rot: [62, 0, 10],
  cubes: [
    B([6.5, 2, -1.5], [1, 18, 1], leather),                                  // notched wooden goad shaft
    B([6, 15, -2], [2, 3, 2], ropeM),                                        // hemp binding
    B([6.5, 20, -1.5], [1, 4, 1], ironTip),                                  // iron spear point
    B([6.5, 19, -3.5], [1, 2, 2], ironTip),                                  // hooked snare barb
  ],
};

// --- Long weathered tracker arms
const arms = [['arm_l', -1], ['arm_r', 1]].flatMap(([n, s]) => {
  const ax = s * 7;
  return [
    {
      name: n,
      parent: 'body',
      pivot: [ax, 20, -0.5],
      rot: [s > 0 ? -18 : -10, 0, s * -10],
      cubes: [
        B([ax - 1.5, 14, -2], [3, 6, 3], tanCloak),
        B([ax - 2, 18, -2.5], [4, 3, 5], tanHood, { inflate: 0.04 }),        // layered shoulder mantle cap
      ],
    },
    {
      name: n + '_low',
      parent: n,
      pivot: [ax, 14.5, -0.5],
      rot: [s > 0 ? -28 : -20, 0, 0],
      cubes: [
        B([ax - 1.5, 9, -2], [3, 5, 3], leather),                            // leather forearm bracer
        B([ax - 1.5, 7, -2], [3, 2, 3], skinGrey),                           // gaunt gnarled hand
        ...(s < 0 ? [
          // weighted rope bola / trap snare gripped in left hand (centered clear of hand front face)
          B([ax - 0.5, 4, -1.5], [1, 4, 1], ropeM),
          B([ax - 1, 2.5, -2], [2, 2, 2], ironTip),
        ] : []),
      ],
    },
  ];
});

// --- Bristled black boar-hound prowling cleanly at y = 0 beside the Tracker (driven by SCRIPTED `tail` bone)
const houndBones = [
  {
    name: 'tail',
    parent: 'body',
    pivot: [12, 4, -1],
    cubes: [
      B([9, 3.5, -5.5], [6, 5, 11], boarFur),                                // muscular boar-hound trunk
      B([8.5, 4, -6], [7, 5, 5], boarFur, { inflate: 0.02 }),                // heavy broad fore-shoulders
      // fierce tusked head & broad boar snout
      B([9, 4.5, -10.5], [6, 5, 5], boarFur, { detail: { north: houndFace } }),
      B([10, 4, -13], [4, 3, 3], boarSnout, { detail: { north: (x, y) => (y === 1 && (x === 1 || x === 2) ? '#261a18' : null) } }),
      // 4 sturdy grounded hound legs inset cleanly from trunk flanks (x=9..15) so zero coplanar side overlap!
      B([9.15, 0, -5], [2, 4, 2], boarFur),
      B([12.85, 0, -5], [2, 4, 2], boarFur),
      B([9.15, 0, 3], [2, 4, 2], boarFur),
      B([12.85, 0, 3], [2, 4, 2], boarFur),
    ],
  },
  // spiky bristled dorsal boar mane (3 solid angled ridge tufts — no hollow mask artifacts!)
  rotBox('hound_mane_0', 'tail', [12, 9.5, -4.5], [2, 3, 3], [-24, 0, 0], boarMane),
  rotBox('hound_mane_1', 'tail', [12, 9.4, -1], [2, 3, 3], [-28, 0, 0], boarMane),
  rotBox('hound_mane_2', 'tail', [12, 9, 2.2], [2, 2, 3], [-32, 0, 0], boarMane),
  // curved ivory tusks, pointed hound ears, and curled boar tail
  rotBox('hound_tusk_l', 'tail', [9.5, 5.2, -12.6], [1, 3, 1], [16, 0, -20], ivoryTusk),
  rotBox('hound_tusk_r', 'tail', [14.5, 5.2, -12.6], [1, 3, 1], [16, 0, 20], ivoryTusk),
  rotBox('hound_ear_l', 'tail', [9.2, 9.6, -7.8], [1, 3, 2], [-15, 0, -22], boarMane),
  rotBox('hound_ear_r', 'tail', [14.8, 9.6, -7.8], [1, 3, 2], [-15, 0, 22], boarMane),
  rotBox('hound_tail', 'tail', [12, 7.2, 6.2], [1, 3, 1], [-45, 0, 0], boarMane),
];

const bones = [
  {
    name: 'body',
    pivot: [0, 10, 0],
    cubes: [
      // pelvis & ragged tan tracker coat hem (mask excludes down face so no floating bar!)
      B([-4.5, 8.5, -3], [9, 4, 6], tanCloak),
      B([-5, 6.5, -3.3], [10, 4, 1], tanCloak, { mask: (f, x, y, w, h) => f !== 'down' && ragged(2, 4)(f, x, y, w, h) }),
      B([-5, 6, 2.3], [10, 5, 1], tanCloak, { mask: (f, x, y, w, h) => f !== 'down' && ragged(2, 9)(f, x, y, w, h) }),
      // waist + sturdy hunter belt + brass buckle + leather satchel + coiled snare-net
      B([-4, 12, -2.5], [8, 4, 5], tanCloak),
      B([-4.5, 12, -3], [9, 2, 6], leather, { inflate: 0.04 }),
      B([-1, 12, -3.6], [2, 2, 1], brass),
      B([-6.5, 8.5, -1.5], [2, 5, 4], leather),                              // leather tracker satchel (left hip)
      B([-6.7, 11, -1], [1, 1, 3], brass),                                   // satchel strap buckle
      B([4.5, 9, -1], [2, 4, 3], ropeM),                                     // coiled hemp snare-net (right hip)
      // broad cloaked torso + heavy layered tan hooded shoulder mantle + prominent crimson Ruby Raider scarf
      B([-5, 16, -3.5], [10, 6, 7], tanCloak),
      B([-6, 17.5, -4], [12, 5, 8], tanHood, { inflate: 0.03 }),             // heavy hunter mantle hump
      B([-4.5, 19, -4.6], [9, 2, 2], crimsonScarf, { inflate: 0.03 }),       // visible crimson Ruby Raider collar scarf
      B([-1.5, 16, -4.6], [3, 3, 1], crimsonScarf),                          // hanging crimson scarf tail
      B([-4.5, 18.5, 3.8], [9, 3, 3], leather),                              // rolled hunter pack on back
      B([-3, 18, 4], [1, 4, 3], ropeM),                                      // pack binding strap L
      B([2, 18, 4], [1, 4, 3], ropeM),                                       // pack binding strap R
    ],
  },
  {
    name: 'head',
    parent: 'body',
    pivot: [0, 21.5, -1.5],
    cubes: [
      // gaunt grey head slightly forward under the deep cowl (upright body!)
      B([-3.5, 20, -5], [7, 6, 6], skinGrey, { detail: { north: trackerFace } }),
      // sculpted 4-wall deep tan hood seated flush with ZERO coplanar overlaps between top/cheeks/back!
      B([-4.5, 26, -6], [9, 2, 9], tanHood),                                 // overhanging brow hood top (y=26..28, z=-6..3)
      B([-4.5, 20, -6], [1, 6, 7], tanHood),                                 // hood left cheek wall (x=-4.5..-3.5, y=20..26, z=-6..1)
      B([3.5, 20, -6], [1, 6, 7], tanHood),                                  // hood right cheek wall (x=3.5..4.5, y=20..26, z=-6..1)
      B([-4.5, 20, 1], [9, 6, 2], tanHood),                                  // hood back wall (y=20..26, z=1..3, flush behind cheeks)
    ],
  },
  // drooping pointed hood tail sweeping back onto shoulders
  rotBox('hood_tail', 'head', [0, 25, 3.5], [5, 3, 4], [-28, 0, 0], tanHood),
  ...arms,
  weaponBone,
  ...legs,
  ...houndBones,
];

module.exports = { tracker_raider: { render: 'cutout', bones } };
