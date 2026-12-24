// Test Subject (Glory Boss, issue #66) — rework 2026-12-19 (Round 2).
// STS2 identity: terrifying 3-phase escaped Prison Lab Colosseum boss — a hulking, muscular yellow-green mutated
// quadruped lizard-abomination with dark reptilian striping, stitched crimson mutation scars, a jagged crest of orange
// dorsal bone spikes, riveted leather & rusted-iron colosseum X-harness, bolted spine bio-alchemical injector rig with
// caged glowing cracked toxic-lime & crimson specimen vials, iron shackles with broken steel chains, and THREE sculpted
// roaring fanged heads (`head` always visible; `head_2` Phase 2; `head_3` Phase 3 — SpireMobModel L691-694!).
//
// Bone tree (SCRIPTED auto-animated: body, head, jaw, head_2, head_3, leg_fl, leg_fr, leg_bl, leg_br, tail, tail_1):
//   body (0, 10.5, 0)       massive hunched muscular shoulders/ribcage, tapered waist, armored belly, X-harness + chains,
//                           spine bio-injector rig w/ caged glowing specimen vials, curving orange dorsal spines
//   ├─ head (0, 13.8, -9)   Phase 1+ center roaring yellow lizard head on shackled neck, fierce forward-angled glowing eyes
//   │   └─ jaw              articulated gaping crimson-pink lower jaw w/ ivory tusks (auto-animates!)
//   ├─ head_2 (-5.8,13,-7)  Phase 2+ mutated left head flaring outward at ry=+38° (100% self-contained, 0 holes when hidden!)
//   ├─ head_3 (+5.8,13,-7)  Phase 3  mutated right head flaring outward at ry=-38° (100% self-contained, 0 holes when hidden!)
//   ├─ tail → tail_1        muscular armored reptilian tail curling boldly upward w/ orange bone spikes
//   └─ leg_fl/fr/bl/br      heavy muscular splayed quadruped limbs w/ rusted iron shackles, broken chains & orange claws (y=0)
const { S, pat, glow, all, spots, stripes, shine, plate, stitched, B, rotBox } = require('../kit2');

// ---- Palette
const hideBase = S('#eef49a', '#d4e070', '#b4c24e', '#8c9a34', '#626e20');
const hide = pat(hideBase, all(
  stripes('#3c5e1e', { period: 5, width: 2, axis: 'x', amount: 0.62, faces: ['up', 'east', 'west'] }),
  spots('#58842c', { cell: 6, r: 1.8, seed: 11, amount: 0.45 }),
  shine(0.5, 0.3)
));
const hideScar = pat(hideBase, all(
  stripes('#3c5e1e', { period: 5, width: 2, axis: 'x', amount: 0.55, faces: ['up', 'east', 'west'] }),
  spots('#a83244', { cell: 7, r: 1.8, seed: 23, amount: 0.55 })
));
const belly = pat(S('#f6fcc0', '#dfea94', '#c2d070', '#9cae52'), stripes('#9aaa4c', { period: 3, width: 1, axis: 'y', amount: 0.45 }));
const headYellow = pat(S('#fffca8', '#f2ec72', '#d8cf48', '#b4a830', '#8a7e1e'), all(
  spots('#9eb030', { cell: 5, r: 1.6, seed: 19, amount: 0.5 }),
  shine(0.65, 0.32)
));
const mawPink = pat(S('#ee7a8c', '#ce5268', '#a6344a', '#781e30'), spots('#681626', { cell: 4, r: 1.2, seed: 7, amount: 0.45 }));
const scarFlesh = pat(S('#d65668', '#b0384c', '#862236', '#5c1422'), stitched);
const spikeMat = pat(S('#ffe098', '#ffae48', '#ea7820', '#ba4e10', '#843008'), shine(0.95, 0.3));
const toothMat = S('#fffdf2', '#ece6ce', '#c8bfa4');
const leather = pat(S('#8c623e', '#6c482c', '#50341e', '#362212'), all(stitched, shine(0.4, 0.3)));
const rustIron = pat(S('#888a90', '#686a72', '#4c4e56', '#34363c', '#222428'), all(
  plate({ rows: 0, rivet: true, shineAt: 0.32 }),
  spots('#7a3e20', { cell: 5, r: 1.6, seed: 37, amount: 0.48 })
));
const darkIron = S('#4e5058', '#363840', '#22242a');
const eyeGlow = glow(S('#ffffff', '#fff296', '#ff9a24', '#d84210'));
const vialToxic = glow(pat(S('#f4ffc8', '#c0ff54', '#74dc24', '#3c9610'), shine(1.0, 0.3)));
const vialCrimson = glow(pat(S('#ffd4dc', '#ff6478', '#dc223c', '#961024'), shine(1.0, 0.3)));

// Fierce mirror-symmetric glowing predator eye detail (vertical slit pupil + fierce inner-top glare!)
const predatorEye = isLeft => (x, y) => {
  const px = isLeft ? 1 : 0;
  const gx = isLeft ? 0 : 1;
  if (x === px && y === 1) return '#1a0402'; // sharp focused pupil
  if (x === px && y === 0) return '#581206'; // fierce angry inward brow slant
  if (x === gx && y === 0) return '#ffffff'; // starlight glint
  return null;
};

// Self-contained mutated roaring lizard head for `head_2` (Phase 2) and `head_3` (Phase 3)!
// Every child bone parents to `name`, so hiding `head_2`/`head_3` in Phase 1 leaves zero orphans and zero holes!
function sideHead(name, pivot, rot, isLeft) {
  const [px, py, pz] = pivot;
  const s = isLeft ? -1 : 1;
  const zNeck = pz - 4.0;
  const zSkull = pz - 10.2;
  return [
    {
      name, parent: 'body', pivot, rot,
      cubes: [
        // stitched crimson mutation collar hugging shoulder cleanly
        B([px - 2.5, py - 2.2, pz - 2.0], [5, 5, 4], scarFlesh),
        // sinuous scaly muscular neck extending outward
        B([px - 2.0, py - 1.6, zNeck - 2.5], [4, 4, 6], hide),
        // rusted iron broken restraint collar ring around neck
        B([px - 2.5, py - 2.0, zNeck - 0.8], [5, 5, 2], rustIron),
        // sculpted yellow-chartreuse mutated cranium (nostrils low on snout tip!)
        B([px - 3.5, py - 0.4, zSkull - 2.4], [7, 4, 7], headYellow, {
          detail: {
            north: (x, y) => (y === 2 && (x === 1 || x === 5) ? '#5a5010' : null),
          },
        }),
        // overhanging heavy angry brow crest
        B([px - 3.2, py + 3.3, zSkull - 1.8], [6, 1, 5], hide),
        // fierce bulging forward-facing & side-visible glowing orange-amber predator eyes!
        B([px - 3.9, py + 1.4, zSkull - 2.6], [2, 2, 2], eyeGlow, { detail: { north: predatorEye(true), east: predatorEye(false) } }),
        B([px + 1.9, py + 1.4, zSkull - 2.6], [2, 2, 2], eyeGlow, { detail: { north: predatorEye(false), west: predatorEye(true) } }),
        // upper jagged ivory fangs lining upper snout (offset clearly from inner maw!)
        B([px - 2.9, py - 1.3, zSkull - 2.3], [1, 2, 1], toothMat),
        B([px - 0.5, py - 1.2, zSkull - 2.3], [1, 2, 1], toothMat),
        B([px + 1.9, py - 1.3, zSkull - 2.3], [1, 2, 1], toothMat),
        B([px - 3.2, py - 1.1, zSkull + 0.3], [1, 2, 1], toothMat),
        B([px + 2.2, py - 1.1, zSkull + 0.3], [1, 2, 1], toothMat),
        // raw gaping crimson-pink inner mouth cavity
        B([px - 2.5, py - 2.1, zSkull - 1.0], [5, 2, 5], mawPink),
      ],
    },
    // sleek roaring lower jaw with lower tusks
    {
      name: name + '_jaw', parent: name, pivot: [px, py - 1.6, zSkull + 2.4], rot: [18, 0, 0],
      cubes: [
        B([px - 3.0, py - 3.3, zSkull - 2.0], [6, 2, 5], mawPink, { faceMat: { down: headYellow } }),
        B([px - 2.4, py - 2.0, zSkull - 1.8], [1, 2, 1], toothMat),
        B([px + 1.4, py - 2.0, zSkull - 1.8], [1, 2, 1], toothMat),
      ],
    },
    // jagged backward-swept orange head crest horns
    rotBox(name + '_horn_l', name, [px - 2.0, py + 4.5, zSkull + 2.6], [1, 3, 1], [-36, 0, -18], spikeMat),
    rotBox(name + '_horn_r', name, [px + 2.0, py + 4.5, zSkull + 2.6], [1, 3, 1], [-36, 0, 18], spikeMat),
    // asymmetric Lab horror: dangling jaw chain on head_2 / iron skull-bolt on head_3
    ...(isLeft
      ? [rotBox(name + '_chain', name + '_jaw', [px - 2.5, py - 4.4, zSkull - 0.5], [1, 3, 1], [12, 0, -16], darkIron)]
      : [rotBox(name + '_bolt', name, [px + s * 3.8, py + 3.1, zSkull + 1.0], [2, 1, 1], [0, 0, 22], rustIron)]),
  ];
}

// Helper: massive muscular grounded quadruped leg (`leg_fl/fr/bl/br`) planted flat at y = 0.00 (0 Z-fighting!)
function beastLeg(name, sx, sz, isFront) {
  const hx = sx * (isFront ? 6.6 : 6.2);
  const hy = isFront ? 11.2 : 10.4;
  const hz = isFront ? -5.8 : 7.4;
  const ox = sx * (isFront ? 8.6 : 8.3); // cleanly outside body waist (±5.5) -> 0 Z-fighting!
  return [
    {
      name, parent: 'body', pivot: [hx, hy, hz],
      cubes: [
        // bulging muscular upper thigh/shoulder
        B([ox - 2.5, 5.2, hz - 3.0], [5, 7, 6], isFront ? hideScar : hide),
        // heavy forearm/shin column driving cleanly down
        B([ox - 2.0, 1.4, hz - 2.0], [4, 5, 4], hide),
        // rusted-iron Prison Lab shackle clamped around front wrists!
        ...(isFront ? [B([ox - 2.6, 2.8, hz - 2.5], [5, 2, 5], rustIron)] : []),
        // wide reptilian paw pad lifted 0.35 px above ground (depth 5 spans hz-2.8..hz+2.2 -> no shared Z with shin!)
        B([ox - 2.5, 0.35, hz - 2.8], [5, 2, 5], hide),
        // 3 thick curved orange-amber talons planted flat at y = 0.00 (overlapping cleanly into front of paw pad!)
        B([ox - 2.3, 0.0, hz - 4.6], [1, 2, 2], spikeMat),
        B([ox - 0.5, 0.0, hz - 4.9], [1, 2, 2], spikeMat),
        B([ox + 1.3, 0.0, hz - 4.6], [1, 2, 2], spikeMat),
      ],
    },
    ...(isFront
      ? [
          rotBox(name + '_chain1', name, [ox + sx * 3.1, 2.5, hz - 0.5], [1, 3, 1], [10, 0, sx * -24], darkIron),
          rotBox(name + '_chain2', name + '_chain1', [ox + sx * 3.7, 1.1, hz - 0.1], [1, 2, 1], [-8, 0, sx * 12], rustIron),
        ]
      : []),
  ];
}

const bones = [
  // ---- BODY: massive hunched muscular reptilian torso, armored belly, leather/iron X-harness & spine bio-injector rig
  {
    name: 'body', pivot: [0, 10.5, 0],
    cubes: [
      // broad hunched muscular chest & ribcage (solid shoulders so Phase 1 with hidden head_2/3 has ZERO holes!)
      B([-6.5, 6.8, -9.2], [13, 10, 11], hideScar),
      // high hunched muscular shoulder ridge across upper back
      B([-5.5, 16.4, -8.2], [11, 3, 9], hide),
      // tapered sinuous muscular mid-waist (overlaps leather harness cleanly -> 0 Z-fighting!)
      B([-5.5, 7.2, 0.6], [11, 9, 6], hide),
      // muscular hind pelvis & haunches
      B([-6.0, 6.6, 6.2], [12, 9, 6], hideScar),
      // pale yellow-green segmented reptilian belly armor
      B([-4.8, 5.4, -8.4], [10, 2, 19], belly),
      // stitched crimson bio-experiment scar plate across left ribcage
      B([-6.9, 9.2, -6.2], [1, 5, 6], scarFlesh),

      // === PRISON LAB LEATHER & RUSTED-IRON COLOSSEUM RESTRAINT HARNESS ===
      // thick riveted leather chest strap wrapping ribs
      B([-7.0, 6.3, -1.8], [14, 11, 3], leather),
      // bolted iron chest-plate guard & hanging steel chain anchor ring across front chest (breaks up chest flat!)
      B([-6.8, 7.6, -7.8], [14, 8, 2], rustIron, {
        mask: (f, x, y, w, h) => f === 'up' || f === 'down' || y <= 1 || y >= h - 2 || x === 0 || x === w - 1,
      }),
      B([-3.5, 7.8, -9.7], [7, 4, 1], rustIron),
      B([-1.0, 6.2, -10.1], [2, 3, 1], darkIron),
      // heavy bolted steel dorsal bio-alchemical injector manifold mounted high on spine!
      B([-3.5, 18.0, -3.5], [7, 3, 6], rustIron),
      B([-2.0, 20.6, -2.5], [4, 2, 4], darkIron),
      B([-0.5, 22.2, -1.0], [1, 3, 1], rustIron),
    ],
  },
  // diagonal leather restraint straps crossing the broad front chest
  rotBox('strap_xl', 'body', [-3.4, 10.6, -9.5], [2, 8, 1], [0, 0, 32], leather),
  rotBox('strap_xr', 'body', [3.4, 10.6, -9.5], [2, 8, 1], [0, 0, -32], leather),

  // TWO angled caged glowing bio-alchemical specimen vials jutting out from the spine injector rig (caps inline -> NO double-rot!)
  {
    name: 'vial_l', parent: 'body', pivot: [-3.5, 19.5, -0.8], rot: [-14, 0, -32],
    cubes: [
      B([-5.6, 19.0, -1.8], [2, 5, 2], vialToxic),
      B([-6.1, 23.6, -2.3], [3, 1, 3], darkIron),
      B([-6.1, 20.8, -2.3], [3, 1, 3], rustIron),
    ],
  },
  {
    name: 'vial_r', parent: 'body', pivot: [3.5, 19.5, -0.8], rot: [-14, 0, 32],
    cubes: [
      B([3.6, 19.0, -1.8], [2, 5, 2], vialCrimson),
      B([3.1, 23.6, -2.3], [3, 1, 3], darkIron),
      B([3.1, 20.8, -2.3], [3, 1, 3], rustIron),
    ],
  },

  // Row of menacing curving orange-amber dorsal bone spikes running down the spine (authentic STS2 anchor!)
  ...[
    ['sp_0', 0, 20.2, -7.2, -22, 4, 2],
    ['sp_1', 0, 20.6, -4.4, -26, 4, 2],
    ['sp_2', 0, 17.6, 3.6, -30, 4, 2],
    ['sp_3', 0, 17.0, 7.0, -32, 4, 2],
    ['sp_4', 0, 16.4, 10.2, -36, 3, 2],
  ].map(([n, x, y, z, rx, h, w]) => rotBox(n, 'body', [x, y, z], [w, h, 2], [rx, 0, 0], spikeMat)),

  // ---- PHASE 1+ MAIN CENTER HEAD (`head` + articulated lower `jaw`, ALWAYS visible!)
  {
    name: 'head', parent: 'body', pivot: [0, 13.8, -9.0], rot: [-4, 0, 0],
    cubes: [
      // thick muscular scaly neck thrusting forward
      B([-3.0, 11.2, -14.2], [6, 6, 6], hide),
      // heavy bolted rusted-iron neck shackle collar
      B([-3.6, 10.7, -12.6], [7, 7, 2], rustIron),
      // massive sculpted yellow-chartreuse draconic lizard upper skull (nostrils low on snout tip!)
      B([-4.5, 13.0, -21.0], [9, 5, 8], headYellow, {
        detail: {
          north: (x, y) => (y === 3 && (x === 2 || x === 6) ? '#5a5010' : null),
        },
      }),
      // heavy ridged angry green brow crest above eyes
      B([-4.0, 17.6, -20.2], [8, 1, 6], hide),
      // fierce bulging forward-facing & side-visible glowing orange-amber predator eyes!
      B([-4.9, 15.2, -21.3], [2, 2, 3], eyeGlow, { detail: { north: predatorEye(true), east: predatorEye(false) } }),
      B([2.9, 15.2, -21.3], [2, 2, 3], eyeGlow, { detail: { north: predatorEye(false), west: predatorEye(true) } }),
      // gaping crimson-pink inner mouth roof & throat (staggered Y from neck -> 0 Z-fighting!)
      B([-3.5, 11.4, -19.6], [7, 3, 6], mawPink),
      // fierce jagged ivory upper fangs lining snout (staggered Y/Z -> 0 Z-fighting!)
      B([-3.8, 11.6, -20.8], [1, 2, 1], toothMat),
      B([-1.5, 11.8, -20.8], [1, 2, 1], toothMat),
      B([0.5, 11.8, -20.8], [1, 2, 1], toothMat),
      B([2.8, 11.6, -20.8], [1, 2, 1], toothMat),
      B([-4.1, 11.8, -18.2], [1, 2, 1], toothMat),
      B([3.1, 11.8, -18.2], [1, 2, 1], toothMat),
    ],
  },
  // sleek articulated lower `jaw` (auto-animated chomp in SpireMobModel!)
  {
    name: 'jaw', parent: 'head', pivot: [0, 11.6, -14.4], rot: [18, 0, 0],
    cubes: [
      B([-3.8, 9.4, -20.4], [8, 2, 6], mawPink, { faceMat: { down: headYellow } }),
      B([-1.5, 10.9, -18.8], [3, 1, 4], scarFlesh),
      B([-3.2, 10.9, -20.0], [1, 2, 1], toothMat),
      B([2.2, 10.9, -20.0], [1, 2, 1], toothMat),
      B([-0.5, 10.8, -20.0], [1, 1, 1], toothMat),
    ],
  },
  // swept-back orange skull-crest horns on main head
  rotBox('head_horn_l', 'head', [-2.8, 19.0, -15.4], [2, 4, 2], [-34, 0, -18], spikeMat),
  rotBox('head_horn_r', 'head', [2.8, 19.0, -15.4], [2, 4, 2], [-34, 0, 18], spikeMat),

  // ---- PHASE 2+ MUTATED LEFT HEAD (`head_2`, flares outward at ry=+38° so ZERO collision with `head`!)
  ...sideHead('head_2', [-5.8, 13.0, -7.6], [-8, 38, -10], true),

  // ---- PHASE 3 MUTATED RIGHT HEAD (`head_3`, flares outward at ry=-38° and pitched slightly higher!)
  ...sideHead('head_3', [5.8, 13.6, -7.6], [-12, -38, 10], false),

  // ---- SINUOUS ARMORED SPIKED CURLED TAIL (`tail` → `tail_1`, tightly curled upward for compact massive beast stance!)
  {
    name: 'tail', parent: 'body', pivot: [0, 10.5, 11.6], rot: [18, 0, 0],
    cubes: [
      B([-3.5, 7.6, 11.0], [7, 6, 7], hide),
      B([-2.8, 6.8, 11.6], [6, 1, 6], belly),
    ],
  },
  rotBox('tail_sp0', 'tail', [0, 14.3, 13.5], [2, 3, 2], [-28, 0, 0], spikeMat),
  rotBox('tail_sp1', 'tail', [0, 14.0, 16.5], [2, 3, 2], [-32, 0, 0], spikeMat),
  {
    name: 'tail_1', parent: 'tail', pivot: [0, 11.0, 17.6], rot: [44, 0, 0],
    cubes: [
      B([-2.5, 8.6, 17.0], [5, 4, 6], hideScar),
      B([-1.5, 9.2, 22.2], [3, 3, 4], hide),
    ],
  },
  rotBox('tail_sp2', 'tail_1', [0, 13.4, 20.6], [1, 3, 2], [-26, 0, 0], spikeMat),
  rotBox('tail_barb', 'tail_1', [0, 12.6, 25.4], [2, 4, 2], [-42, 0, 0], spikeMat),

  // ---- 4 HEAVY MUSCULAR GROUNDED QUADRUPED LIMBS (cleanly grounded at y = 0.00!)
  ...beastLeg('leg_fl', -1, -1, true),
  ...beastLeg('leg_fr', 1, -1, true),
  ...beastLeg('leg_bl', -1, 1, false),
  ...beastLeg('leg_br', 1, 1, false),
];

module.exports = { test_subject: { render: 'cutout', glow: true, scale: 0.85, bones } };
