// The ten event NPCs, second batch (combat and curse events; docs/design/ancients.md §4, 2026-12-23). Humanoids are
// built on npc_base.js; the creatures (dummy, cocoon spirit, wisp, Wuppy, leech) are their own small rigs. Each
// NPC's own file (dummy.js ...) re-exports its spec for the build's loader.
const { npc, B, rotBox, S, pat, glow, shine, folds, stripes } = require('./npc_base');
const { all, eyes, face, mouth } = require('../kit2');
const { ragged, tufts, jelly } = require('./helpers');

const SKIN = ['#f6d6b8', '#e8bc98', '#d4a07c', '#b88262'];
const TAN = ['#e0b08a', '#c8946c', '#ac7852', '#8e5e3c'];
const BOOTS = ['#6a4e38', '#523a28', '#3c2a1c', '#2a1c12'];
const STEEL = ['#dfe3e8', '#c2c8d0', '#a2aab4', '#828a96', '#646c78'];
const GOLD = ['#f6dc8a', '#dcb658', '#b88e36', '#8e6a22'];
const SOUL = ['#e6fcff', '#a6eef8', '#62d2ec', '#2ea8d6', '#1a7ab0'];   // blue soul fire
const steel = pat(S(...STEEL), shine(1.0, 0.35));

const specs = {
  // Battleworn Dummy: the Glory factory's training automaton - a battered canvas punching bag on a brass post and
  // wheeled base, two stubby padded arms, a round brass head with a glowing screen face showing two angry eyes,
  // patches and stitches all over, an antenna sparking on top
  dummy: (() => {
    const canvas = pat(S('#e8d6b0', '#d4bc92', '#b89e74', '#9a8058'), shine(0.5, 0.3));
    const brass = pat(S(...GOLD), shine(1.0, 0.35));
    const patch = (x, y, w) => ((x === 2 && y === 9) || (x === 7 && y === 3) ? '#8a6a4a' : (y === 6 && x > 1 && x < w - 2 && x % 2 ? '#7a5a40' : null));   // a patch and a stitched seam
    const screen = glow(S('#2a3a34', '#22302a', '#1a2620'));
    const screenFace = (x, y, w, h) => {
      if ((y === 2 || y === 3) && (x === 1 || x === 2 || x === w - 2 || x === w - 3)) return '#ff6a4a';   // the angry eyes
      if (y === 1 && (x === 1 || x === w - 2)) return '#ff6a4a';                                        // the slanted brows
      if (y === 5 && x >= 2 && x <= w - 3) return '#ffb04a';                                            // the shouting mouth
      return null;
    };
    return { render: 'cutout', bones: [
      { name: 'body', pivot: [0, 0, 0], cubes: [
        B([-5, 0, -5], [10, 2, 10], pat(S('#5a5e66', '#464a52', '#34383e'), shine(0.6))),       // the wheeled base
        B([-1, 2, -1], [2, 6, 2], brass),                                                      // the post
        B([-5, 8, -4], [10, 16, 8], canvas, { detail: { north: patch, south: patch } }),        // the punching bag
        B([-5.5, 15, -4.5], [11, 2, 9], brass),                                                // the brass band
      ] },
      { name: 'head', parent: 'body', pivot: [0, 24, 0], cubes: [
        B([-4, 24, -4], [8, 7, 8], brass),
        B([-3, 25, -4.5], [6, 6, 1], screen, { detail: { north: screenFace } }),
        B([-0.5, 31, -0.5], [1, 4, 1], steel),
      ] },
      rotBox('spark', 'head', [0, 35.5, 0], [2, 2, 2], [45, 45, 0], glow(S('#ffffff', '#fff2a0', '#ffd04a'))),
      { name: 'arm_l', parent: 'body', pivot: [-5, 20, 0], rot: [0, 0, -10], cubes: [B([-10, 17, -2.5], [5, 5, 5], canvas), B([-11, 16, -3], [3, 7, 6], pat(S('#c84a3a', '#a8362a', '#86281e'), shine(0.5)))] },
      { name: 'arm_r', parent: 'body', pivot: [5, 20, 0], rot: [0, 0, 10], cubes: [B([5, 17, -2.5], [5, 5, 5], canvas), B([8, 16, -3], [3, 7, 6], pat(S('#c84a3a', '#a8362a', '#86281e'), shine(0.5)))] },
    ] };
  })(),

  // The Trial's judge: a stern old magistrate in a long black robe with a white collar, a powdered grey wig falling in
  // curls over the shoulders, a gold chain of office, a gavel
  judge: npc({
    skin: SKIN, coat: ['#4a4652', '#38343e', '#28252e', '#1a1820'], trim: GOLD, pants: ['#28252e', '#1a1820', '#100e14'], boots: BOOTS,
    eyes: { iris: '#3a3a4a', brow: '#d8d4cc', lid: '#d4a07c' }, mouth: [7, 3, { color: '#6a3a2a' }], robe: 10,
    hair: { ramp: ['#f2efe8', '#dcd8ce', '#c0bab0', '#a29c92'], top: 3, back: 7, sides: 7 },
    armR: [-35, 0, 0],
    extra: (b, m) => {
      b[0].cubes.push(B([-3, 19, -3], [6, 3, 1], S('#fbfaf6', '#e8e6de')));                                      // the white bands
      b[0].cubes.push(B([-4, 17, -2.8], [8, 1, 1], m.trim), B([-1, 15, -3], [2, 2, 1], m.trim));                   // the chain and badge
      b.push({ name: 'gavel', parent: 'arm_r', pivot: [6, 9, -2], cubes: [B([5.5, 7, -7], [1, 1, 5], pat(S('#8a5a32', '#6e4424', '#543218'), shine(0.5))), B([4.5, 6, -9], [3, 3, 3], pat(S('#8a5a32', '#6e4424', '#543218'), shine(0.6)))] });
    },
  }),

  // The curator of the Museum of Torture: a thin, pale, smiling man in a burgundy waistcoat over a black shirt, slick
  // black hair, a monocle, white gloves, a key ring at the belt
  curator: npc({
    skin: ['#f0dcd0', '#dcc2b4', '#c4a698', '#a6887a'], coat: ['#2c2a30', '#201e24', '#16141a', '#0e0c10'], trim: ['#a83a4a', '#882a38', '#6a1e2a'], pants: ['#2c2a30', '#201e24', '#16141a'], boots: ['#2c2a30', '#1c1a20', '#100e14'],
    eyes: { iris: '#6a2a3a', brow: '#1a1418', glint: '#ffffff' }, mouth: [7, 4, { color: '#8a3a3a', teeth: [1, 2] }],
    faceExtra: (x, y, w) => ((y === 2 || y === 4) && (x === w - 3 || x === w - 2) || (y === 3 && (x === w - 4 || x === w - 1)) ? '#e8c860' : null),   // the monocle
    hair: { ramp: ['#3a3640', '#2a2830', '#1c1a20'], top: 1, back: 3, sides: 2 },
    armL: [-20, 0, 10], armR: [-20, 0, -10],
    extra: (b, m) => {
      const vest = pat(S('#a83a4a', '#882a38', '#6a1e2a', '#4e1420'), folds(4));
      b[0].cubes.push(B([-3.5, 12, -2.8], [7, 9, 1], vest));
      for (const arm of ['arm_l', 'arm_r']) b.find(x => x.name === arm).cubes[2].mat = S('#fbfaf6', '#e8e6de', '#cfccc2');
      b.push(rotBox('keys', 'body', [3.5, 10, -2.6], [2, 2, 1], [0, 0, 20], m.trim));
    },
  }),

  // Bugslayer, the Mighty Rugged Warrior-Man: huge shoulders, a bare chest criss-crossed by leather straps, a horned
  // beetle-shell helmet, a big blond beard, fur boots, a spiked club made from a giant insect leg
  bugslayer: npc({
    skin: TAN, coat: TAN, trim: ['#7a5a3a', '#5e442a', '#46321e'], pants: ['#5a6a3a', '#46542c', '#343f1e'], boots: ['#a8946e', '#8a7654', '#6c5a3e'],
    eyes: { iris: '#3a6a8a', brow: '#c89a4a' }, mouth: [8, 2, { color: '#6a3a2a' }],
    beard: { ramp: ['#f2d488', '#dcb460', '#bc9444', '#9a742e'], len: 6 },
    armR: [-55, 0, 0],
    hat: (b) => {
      const shell = pat(S('#6ac0a0', '#4aa082', '#347e64', '#245e4a', '#163e30'), shine(1.0, 0.4));
      b.push({ name: 'helmet', parent: 'head', pivot: [0, 30, 0], cubes: [B([-5, 29, -5], [10, 4, 10], shell), B([-5, 26, 2], [10, 3, 3], shell)] });
      b.push(rotBox('horn', 'helmet', [0, 34.5, -3], [2, 5, 2], [-25, 0, 0], shell));
    },
    extra: (b, m) => {
      b[0].cubes[0] = B([-5.5, 13, -3], [11, 9, 6], m.coat);                         // the broad bare chest
      b[0].cubes.push(B([-5.6, 13, -3.1], [11, 9, 1], m.coat, { detail: { north: (x, y) => (x === y + 1 || x === 9 - y ? '#5e442a' : null) } }));
      b.push(rotBox('club', 'arm_r', [6, 10.5, -8], [3, 3, 12], [-20, 0, 0], pat(S('#4a3a5a', '#382a46', '#261c32'), (f, x, y) => (y % 3 === 0 ? 0.6 : 0))));
    },
  }),

  // Spirit Grafter: a moth-like fire spirit bursting from its cocoon - a split, charred brown cocoon below, a glowing
  // orange-and-yellow body with ember wings spread above it, two long feathery antennae and three little white eyes
  spirit_grafter: (() => {
    const cocoon = pat(S('#8a6a4a', '#6e5236', '#543c24', '#3c2816'), all(stripes('#2a1a0e', { period: 3, width: 1, axis: 'x', amount: 0.5 }), shine(0.4)));
    const fire = glow({ ramp: ['#fff6c0', '#ffd86a', '#ffa83a', '#f0782a', '#c8501e'], smooth: true });
    const wing = jelly(210, '#ffe6a0', '#ffb860', '#f0803a', '#c0502a');
    return { render: 'translucent', bones: [
      { name: 'body', pivot: [0, 0, 0], cubes: [
        B([-4, 2, -4], [8, 9, 8], cocoon, { mask: (f, x, y, w, h) => !(f === 'up') }),
        B([-3, 0, -3], [6, 2, 6], cocoon),
        B([-2.5, 9, -2.5], [5, 9, 5], fire),                                   // the spirit's body rising from the split
      ] },
      { name: 'head', parent: 'body', pivot: [0, 18, 0], cubes: [
        B([-3, 18, -3], [6, 5, 6], fire, { detail: { north: (x, y, w) => (y === 2 && (x === 1 || x === w - 2) || y === 3 && x === (w - 1) / 2 ? '#ffffff' : null) } }),
      ] },
      rotBox('antenna_l', 'head', [-1.5, 25, -2], [1, 6, 1], [-25, 0, -25], fire),
      rotBox('antenna_r', 'head', [1.5, 25, -2], [1, 6, 1], [-25, 0, 25], fire),
      { name: 'wing_l', parent: 'body', pivot: [-2, 15, 1], rot: [0, -20, 20], cubes: [B([-13, 9, 1], [11, 12, 1], wing)] },
      { name: 'wing_r', parent: 'body', pivot: [2, 15, 1], rot: [0, 20, -20], cubes: [B([2, 9, 1], [11, 12, 1], wing)] },
    ] };
  })(),

  // The Warlord's shade at his shrine: a towering armoured ghost in a horned great-helm, a fur-trimmed red cloak, a
  // great sword planted point-down in front of him; all of it a pale, see-through blue-green
  warlord: npc({
    skin: ['#c8f0e8', '#a6dcd2', '#84c4b8', '#66a89c'], coat: ['#b8e6dc', '#96d0c4', '#74b6a8', '#58988a'], trim: ['#e6fff8', '#c4f2e6', '#9edccc'],
    pants: ['#96d0c4', '#74b6a8', '#58988a'], boots: ['#74b6a8', '#58988a', '#3e7a6c'], glowEyes: '#ffffff', robe: 8,
    hat: (b, m) => {
      b.push({ name: 'helm', parent: 'head', pivot: [0, 28, 0], cubes: [
        B([-5, 22.5, -5], [10, 10, 10], m.trim, { mask: (f, x, y, w, h) => !(f === 'north' && y >= 3 && y <= 4 && x >= 2 && x <= w - 3) }),
        B([-1, 32.5, -5], [2, 2, 10], m.trim)] });
      b.push(rotBox('horn_l', 'helm', [-6, 31, 0], [2, 6, 2], [0, 0, -40], m.trim), rotBox('horn_r', 'helm', [6, 31, 0], [2, 6, 2], [0, 0, 40], m.trim));
    },
    armL: [-50, 0, 15], armR: [-50, 0, -15],
    extra: (b, m) => {
      b[0].cubes.push(B([-6, 19, -3], [12, 3, 6], m.trim));                                    // the pauldrons
      b.push({ name: 'sword', parent: 'body', pivot: [0, 10, -7], cubes: [B([-0.5, 0, -7.5], [1, 14, 1], m.trim), B([-3, 14, -8], [6, 1, 2], m.trim), B([-0.5, 15, -7.5], [1, 3, 1], m.coat)] });
      b.push({ name: 'cape_back', parent: 'body', pivot: [0, 22, 3], cubes: [B([-5, 4, 2.5], [10, 18, 1], pat(S('#e8a8a0', '#d08a82', '#b46e66'), folds(3)), { mask: ragged(2, 7) })] });
    },
  }),

  // The forgotten warrior's soul above its grave: a proud, broken knight made of blue soul fire - a dented helm with a
  // tall plume of flame, a cracked breastplate, a broken sword in hand, legs trailing off into flame
  forgotten: npc({
    skin: SOUL.slice(1), coat: SOUL.slice(1), trim: SOUL, pants: SOUL.slice(2), boots: SOUL.slice(2), glowEyes: '#ffffff', robe: 10,
    armR: [-30, 0, 0],
    hat: (b, m) => b.push({ name: 'plume', parent: 'head', pivot: [0, 32, 0], cubes: [B([-1, 32, -3], [2, 5, 8], glow({ ramp: SOUL, smooth: true }), { mask: tufts(1, 3) })] }),
    extra: (b, m) => {
      b.find(x => x.name === 'leg_l').cubes = [B([-4, 3, -2], [4, 8, 4], m.pants, { mask: ragged(1, 3) })];
      b.find(x => x.name === 'leg_r').cubes = [B([0, 3, -2], [4, 8, 4], m.pants, { mask: ragged(1, 5) })];
      b.push({ name: 'blade', parent: 'arm_r', pivot: [6, 9, -2], cubes: [B([5.5, 8, -9], [1, 2, 7], m.trim), B([4.5, 7, -3], [3, 4, 1], m.trim)] });
    },
  }),

  // The Lost Wisp: a small floating mote of golden fire - a bright core with a little face, tongues of flame licking
  // upward, a ring of sparks circling it
  wisp: (() => {
    const fire = glow({ ramp: ['#ffffff', '#fff6c0', '#ffd86a', '#ffa83a', '#f0782a'], smooth: true });
    const flame = jelly(220, '#fff2b0', '#ffc860', '#ff9a3a', '#e0602a');
    return { render: 'translucent', bones: [
      { name: 'body', pivot: [0, 6, 0], cubes: [
        B([-3, 4, -3], [6, 6, 6], fire, { detail: { north: (x, y, w) => (y === 2 && (x === 1 || x === w - 2) ? '#7a3a1a' : y === 4 && x >= 2 && x <= w - 3 ? '#a8501e' : null) } }),
      ] },
      rotBox('flame_0', 'body', [0, 12, 0.5], [4, 5, 4], [0, 45, 0], flame),
      rotBox('flame_3', 'body', [0, 7, 3.5], [5, 5, 2], [-20, 0, 0], flame),
      rotBox('flame_1', 'body', [-2, 11.5, 1], [2, 4, 2], [10, 0, -20], flame),
      rotBox('flame_2', 'body', [2, 11.5, -1], [2, 4, 2], [-10, 0, 20], flame),
      { name: 'orbit', parent: 'body', pivot: [0, 7, 0], cubes: [
        B([-7, 7, -0.5], [1, 1, 1], fire), B([6, 6, -0.5], [1, 1, 1], fire), B([-0.5, 8, -7], [1, 1, 1], fire), B([-0.5, 5, 6], [1, 1, 1], fire)] },
    ] };
  })(),

  // Wuppy: a small, round, fluffy creature in trouble - pale cream fur, huge glossy black eyes, little floppy ears, a
  // pink nose, stubby paws, a bandage across one ear, a curly tail
  wuppy: (() => {
    const fur = pat(S('#fffaf0', '#f4ead6', '#e4d4b8', '#ccb898', '#b09a7a'), all(folds(3), shine(0.5, 0.35)));
    const wFace = face((x, y, w) => { for (const ex of [1, w - 4]) if (x >= ex && x < ex + 3 && y >= 2 && y < 5) return x === ex && y === 2 ? '#ffffff' : (y === 4 ? '#2a2430' : '#141016'); return null; }, (x, y, w) => (y === 6 && (x === (w >> 1) || x === (w >> 1) - 1) ? '#f08aa0' : null));
    return { render: 'cutout', bones: [
      { name: 'body', pivot: [0, 0, 0], cubes: [B([-4, 1, -3], [8, 6, 8], fur)] },
      { name: 'head', parent: 'body', pivot: [0, 6, -2], cubes: [B([-4.5, 5, -6], [9, 8, 8], fur, { detail: { north: wFace } })] },
      rotBox('ear_l', 'head', [-5, 11, -2], [2, 4, 3], [0, 0, 50], fur),
      { name: 'ear_r', parent: 'head', pivot: [5, 11, -2], rot: [0, 0, -50], cubes: [B([4, 9, -3.5], [2, 4, 3], fur), B([3.9, 10, -3.6], [2, 1, 3], S('#fbfaf6', '#e2ddd0'), { inflate: 0.05 })] },
      rotBox('leg_l', 'body', [-2.5, 1, -2], [2, 2, 2], [0, 0, 0], fur),
      rotBox('leg_r', 'body', [2.5, 1, -2], [2, 2, 2], [0, 0, 0], fur),
      rotBox('tail', 'body', [0, 5, 5.5], [2, 3, 2], [-40, 0, 0], fur),
    ] };
  })(),

  // Brain Leech: a fat purple-grey leech with a round mouth ringed by teeth on top of its head, a wrinkled brain-pink
  // crown, four little grasping feelers, a slimy shine
  brain_leech: (() => {
    const hide = pat(S('#b4a0c0', '#9882a6', '#7c668c', '#604c70', '#463656'), all(stripes('#3a2a4a', { period: 2, width: 1, axis: 'y', amount: 0.35 }), shine(1.0, 0.4)));
    const brain = pat(S('#f6c8d0', '#e8a8b6', '#d48a9a', '#b86e80'), folds(2));
    return { render: 'cutout', bones: [
      { name: 'body', pivot: [0, 0, 0], cubes: [B([-4, 0, -3], [8, 5, 10], hide), B([-3, 0, 7], [6, 3, 4], hide)] },
      { name: 'head', parent: 'body', pivot: [0, 4, -2], cubes: [
        B([-4.5, 3, -6], [9, 6, 7], brain),
        B([-2.5, 9, -4], [5, 1, 4], S('#3a1a2a', '#2a1020'), { detail: { up: (x, y, w, h) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#f4f0e6' : null) } })] },
      rotBox('feeler_0', 'head', [-4.5, 5, -6], [1, 4, 1], [-50, 0, -20], hide),
      rotBox('feeler_1', 'head', [4.5, 5, -6], [1, 4, 1], [-50, 0, 20], hide),
      rotBox('feeler_2', 'head', [-2, 4, -7], [1, 3, 1], [-70, 0, -10], hide),
      rotBox('feeler_3', 'head', [2, 4, -7], [1, 3, 1], [-70, 0, 10], hide),
      { name: 'eyes', parent: 'head', pivot: [0, 6, -6], cubes: [B([-3, 6, -6.5], [6, 2, 1], S('#1a1014', '#1a1014'), { detail: { north: (x, y, w) => (x === 1 || x === w - 2 ? (y === 0 ? '#ffffff' : '#ff4a6a') : null) } })] },
    ] };
  })(),
};
module.exports = specs;
