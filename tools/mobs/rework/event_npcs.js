// The ten event NPCs, first batch (docs/design/ancients.md §4, 2026-12-23), each built on npc_base.js from the STS2
// event art's description. Each NPC's own file (tea_master.js ...) re-exports its spec for the build's loader.
const { npc, B, rotBox, S, pat, glow, shine, folds, stripes } = require('./npc_base');

const SKIN = ['#f6d6b8', '#e8bc98', '#d4a07c', '#b88262'];
const OLD = ['#eed6c0', '#dcbea4', '#c4a286', '#a6846a'];
const GREY = ['#c8ccc0', '#adb2a4', '#90968a', '#747a6e'];
const BOOTS = ['#6a4e38', '#523a28', '#3c2a1c', '#2a1c12'];

const specs = {
  // Tea Master: a well-dressed gentleman - deep green coat with gold trim, a small round black cap, a neat moustache,
  // a teapot in his hand
  tea_master: npc({
    skin: SKIN, coat: ['#5a8a62', '#467250', '#345a3e', '#24422c'], trim: ['#f2d27a', '#d6ae4a', '#ae8630'], pants: ['#3a3a44', '#2c2c34', '#202026'], boots: BOOTS,
    eyes: { iris: '#4a6a3a', brow: '#3a2a1e' }, mouth: [7, 4, { color: '#5a3a2a' }],
    faceExtra: (x, y, w) => (y === 6 && x >= 2 && x <= w - 3 ? '#4a3424' : null),   // the moustache
    hat: (b, m) => b.push({ name: 'hat', parent: 'head', pivot: [0, 32, 0], cubes: [B([-3.5, 32, -3.5], [7, 2, 7], pat(S('#3a3640', '#2a2830', '#1c1a20'), shine(0.5)))] }),
    armR: [-40, 0, 0],
    prop: (b) => b.push({ name: 'teapot', parent: 'arm_r', pivot: [6, 9, -2], cubes: [
      B([4, 5, -5], [5, 4, 5], pat(S('#f4f0e6', '#dcd6c8', '#bcb4a2'), shine(0.9))), B([9, 7, -3.5], [2, 1, 1], S('#dcd6c8', '#bcb4a2')), B([5.5, 9, -3.5], [2, 1, 2], S('#f2d27a', '#c89c3a'))] }),
  }),
  // Ranwid the Elder: a very old man, bald on top with white hair round the sides, a long white beard, a patched brown
  // robe to the ground, stooped over a crooked cane
  ranwid: npc({
    skin: OLD, coat: ['#a88a66', '#8c6e4e', '#70563a', '#56402a'], trim: ['#6a5a44', '#56482e', '#40341e'], pants: ['#70563a', '#56402a', '#3e2c1c'], boots: BOOTS,
    eyes: { size: 2, iris: '#5a7a8a', lid: '#c4a286', brow: '#e8e4dc' }, hunch: 14, robe: 9,
    hair: { ramp: ['#f6f4ee', '#e2ded4', '#c8c2b4', '#aaa496'], sides: 5, back: 6 },
    beard: { ramp: ['#f6f4ee', '#e2ded4', '#c8c2b4', '#aaa496'], len: 9 },
    armR: [-25, 0, 0],
    prop: (b) => b.push(rotBox('cane', 'arm_r', [6, 5, -5], [1, 14, 1], [15, 0, 0], pat(S('#9c7a52', '#7e6040', '#62482c'), (f, x, y) => (y % 4 === 0 ? 0.5 : 0)))),
  }),
  // Relic Trader: a shadowy figure in a deep violet hooded cloak, nothing of the face but two glowing eyes
  relic_trader: npc({
    skin: ['#4a4054', '#3a3244', '#2a2434', '#1c1824'], coat: ['#5a4874', '#46385e', '#342a48', '#241c34'], trim: ['#c8a04a', '#a07c30', '#7a5c1e'],
    pants: ['#342a48', '#241c34', '#181224'], boots: ['#2a2434', '#1c1824', '#100c16'], glowEyes: '#ffd86a', robe: 10,
    hat: (b, m) => b.push({ name: 'hood', parent: 'head', pivot: [0, 30, 0], cubes: [
      B([-5.5, 23, -5], [11, 10, 1], m.coat, { mask: (f, x, y, w, h) => !(f === 'north' && x >= 2 && x < w - 2 && y >= 2 && y < h - 1) }),
      B([-5.5, 32, -5], [11, 1, 11], m.coat), B([-5.5, 22, -4], [1, 10, 10], m.coat), B([4.5, 22, -4], [1, 10, 10], m.coat), B([-5.5, 21, 4.5], [11, 11, 1], m.coat),
      B([-1.5, 33, 1], [3, 2, 4], m.coat)] }),
    extra: (b, m) => b.push({ name: 'relics', parent: 'body', pivot: [0, 12, -3], cubes: [B([-3, 13, -3.5], [2, 2, 1], glow(S('#7ad6f6', '#3aaee0'))), B([1, 15, -3.5], [2, 2, 1], m.trim)] }),
  }),
  // Wongo: the bored clerk of Wongo's Bargain Bin - red-and-white striped shirt, a green visor, droopy half-shut eyes
  wongo: npc({
    skin: SKIN, coat: ['#f4f0ea', '#dcd6cc', '#bcb4a8', '#9c9488'], trim: ['#d84a3a', '#b8362a', '#922a20'], pants: ['#4a5a8a', '#3a4870', '#2c3656'], boots: BOOTS,
    eyes: { lid: '#d4a07c', iris: '#6a4a2a' }, mouth: [7, 3, { color: '#7a4a3a' }],
    hair: { ramp: ['#8a5a32', '#6e4424', '#543218'], top: 1, back: 3 },
    hat: (b, m) => b.push({ name: 'visor', parent: 'head', pivot: [0, 31, 0], cubes: [B([-5, 31, -5], [10, 1, 10], pat(S('#6ac46a', '#4aa04a', '#347a34'), shine(0.4))), B([-4, 30.5, -8], [8, 1, 3], pat(S('#8ad88a', '#5ab85a'), shine(0.4)))] }),
    extra: (b) => { const st = pat(S('#f4f0ea', '#dcd6cc', '#bcb4a8'), stripes('#c83a2c', { period: 2, width: 1, axis: 'x', amount: 1 })); b[0].cubes[0] = B([-4.5, 13, -2.5], [9, 9, 5], st); },
  }),
  // The scribe of the Waterlogged Scriptorium: thin and withered, grey skin, an ink-blue robe dark with damp, a quill
  // behind the ear, ink-stained fingers
  scribe: npc({
    skin: GREY, coat: ['#5a6a8a', '#465472', '#343f58', '#242c40'], trim: ['#2a3040', '#1c2030', '#121620'], pants: ['#343f58', '#242c40', '#181e2c'], boots: BOOTS,
    eyes: { iris: '#2a3a5a', lid: '#90968a', brow: '#5a5e56' }, hunch: 10, robe: 10,
    hair: { ramp: ['#9a9c94', '#7c7e76', '#5e605a'], top: 1, back: 4, sides: 3 },
    armR: [-35, 0, 0],
    prop: (b) => b.push(rotBox('quill', 'head', [5, 31, 0], [1, 6, 1], [0, 0, -25], pat(S('#f6f4ee', '#dcd8ce', '#bcb8ac'), (f, x, y) => (y > 3 ? 0.4 : 0)))),
    extra: (b) => b.push({ name: 'book', parent: 'arm_r', pivot: [6, 9, -3], cubes: [B([3.5, 7, -7], [6, 2, 5], pat(S('#6a3a2a', '#542c20', '#3e2016'), shine(0.4))), B([4, 7.5, -6.5], [5, 1, 4], S('#f0e6cc', '#d8caa8'))] }),
  }),
  // The fortune teller of the Crystal Sphere: a purple headscarf with gold coins, big gold hoop earrings, a fringed
  // shawl, and the glowing crystal ball held out in both hands
  fortune_teller: npc({
    skin: ['#e8c0a0', '#d4a482', '#bc8866', '#9c6c4c'], coat: ['#9a5aa8', '#7e4690', '#623474', '#48245a'], trim: ['#f2d27a', '#d6ae4a', '#ae8630'], pants: ['#623474', '#48245a', '#341842'], boots: BOOTS,
    eyes: { iris: '#5a2a6a', brow: '#2a1a1e', size: 2 }, mouth: [7, 2, { color: '#a83a4a' }], robe: 9,
    hat: (b, m) => b.push({ name: 'scarf', parent: 'head', pivot: [0, 31, 0], cubes: [
      B([-5, 29, -5], [10, 4, 10], m.coat), B([-5, 22, 3.5], [10, 8, 2], m.coat, { mask: m.ragged(2, 3) }),
      B([-4, 29, -5.3], [8, 1, 1], m.trim, { detail: { north: (x) => (x % 2 === 0 ? '#ffe68a' : null) } })] }),
    armL: [-45, 0, 0], armR: [-45, 0, 0],
    prop: (b) => b.push({ name: 'orbit', parent: 'body', pivot: [0, 15, -7], cubes: [B([-2.5, 13, -10], [5, 5, 5], glow({ ramp: ['#e6fbff', '#a8ecf8', '#6ad0ec', '#3aaee0'], smooth: true }))] }),
    extra: (b, m) => b.push(rotBox('earring_l', 'head', [-5, 24.5, -1], [1, 2, 2], [0, 0, 0], m.trim), rotBox('earring_r', 'head', [5, 24.5, -1], [1, 2, 2], [0, 0, 0], m.trim)),
  }),
  // The chef of the Endless Conveyor: a big round cook with FOUR arms, a tall white toque, a white double-breasted
  // jacket, a red neckerchief, a ladle and a cleaver
  chef: npc({
    skin: SKIN, coat: ['#fbfaf6', '#eceae2', '#d6d2c6', '#b8b2a4'], trim: ['#e05a4a', '#c0402e', '#9a3022'], pants: ['#4a4a52', '#36363e', '#26262c'], boots: BOOTS,
    eyes: { iris: '#5a3a2a', brow: '#4a3424' }, mouth: [7, 4, { color: '#8a3a2a', teeth: [1, 2] }],
    hat: (b, m) => b.push({ name: 'toque', parent: 'head', pivot: [0, 32, 0], cubes: [B([-4.5, 32, -4.5], [9, 2, 9], m.coat), B([-5.5, 34, -5.5], [11, 5, 11], m.coat)] }),
    extra: (b, m) => {
      b[0].cubes.push(B([-5.5, 12, -3.5], [11, 9, 7], m.coat));   // the round belly
      b.push({ name: 'arm_l2', parent: 'body', pivot: [-6, 16, 0], rot: [-40, 0, -20], cubes: [B([-8.5, 9, -2], [3, 7, 4], m.coat), B([-8.5, 6, -2], [3, 3, 4], m.skin)] });
      b.push({ name: 'arm_r2', parent: 'body', pivot: [6, 16, 0], rot: [-40, 0, 20], cubes: [B([5.5, 9, -2], [3, 7, 4], m.coat), B([5.5, 6, -2], [3, 3, 4], m.skin)] });
      b.push(rotBox('ladle', 'arm_l2', [-7, 4, -4], [1, 9, 1], [60, 0, 0], S('#c8c4bc', '#a8a49c', '#88847c')));
      b.push(rotBox('cleaver', 'arm_r2', [7, 4, -5], [1, 4, 5], [0, 0, 0], pat(S('#e8ecf0', '#c8ccd2', '#a4a8ae'), shine(1.0))));
    },
  }),
  // The doorman of the Doors of Light and Dark: a suit split down the middle - white on one side, black on the other -
  // a tall top hat, white gloves, a polite smile
  doorman: npc({
    skin: SKIN, coat: ['#f2f0ea', '#dad6cc', '#bcb6a8', '#9a9488'], trim: ['#f2f0ea', '#dad6cc', '#bcb6a8'], pants: ['#2c2a30', '#201e24', '#16141a'], boots: ['#2c2a30', '#1c1a20', '#100e14'],
    eyes: { iris: '#4a4a6a', brow: '#2a2420' }, mouth: [7, 4, { color: '#7a3a3a' }],
    hat: (b) => b.push({ name: 'top_hat', parent: 'head', pivot: [0, 32, 0], cubes: [B([-5.5, 32, -5.5], [11, 1, 11], S('#2c2a30', '#1c1a20', '#100e14')), B([-3.5, 33, -3.5], [7, 7, 7], S('#2c2a30', '#1c1a20', '#100e14')), B([-3.6, 33, -3.6], [7, 1, 7], S('#c84a5a', '#a03040'))] }),
    extra: (b) => {
      const dark = pat(S('#3a3840', '#2c2a30', '#1c1a20'), folds(4));
      b[0].cubes.push(B([0, 13, -2.5], [5, 9, 5], dark, { inflate: 0.05 }));   // the dark half of the jacket
      b.find(x => x.name === 'arm_r').cubes[0] = B([4.5, 15, -2], [3, 7, 4], dark);
      b.find(x => x.name === 'arm_r').cubes[1] = B([4, 12, -2.5], [4, 4, 5], dark);
    },
  }),
  // Repy, the war historian: a bespectacled scholar in a worn brown coat, a grey goatee, a book clutched to his chest
  repy: npc({
    skin: SKIN, coat: ['#9a7a5a', '#7e6044', '#624832', '#483422'], trim: ['#c8b48a', '#aa966a', '#8a764c'], pants: ['#5a5048', '#463e36', '#322c26'], boots: BOOTS,
    eyes: { iris: '#3a5a7a', brow: '#6a6a6a', glint: '#ffffff' },
    faceExtra: (x, y, w) => (y === 2 && x >= 1 && x <= w - 2 && x !== 4 ? '#3a3a40' : null),   // the spectacles' rims
    hair: { ramp: ['#b4b4b0', '#969692', '#787874'], top: 1, back: 3, sides: 3 },
    beard: { ramp: ['#b4b4b0', '#969692', '#787874'], len: 3 },
    armL: [-50, 0, 15], armR: [-50, 0, -15],
    prop: (b) => b.push({ name: 'book', parent: 'body', pivot: [0, 16, -4], cubes: [B([-3, 14, -5], [6, 7, 2], pat(S('#8a2a2a', '#6a1e1e', '#4e1414'), shine(0.5)))] }),
  }),
  // Tinker: a mad scientist - wild white hair standing up, brass goggles pushed up on the forehead, a stained lab coat,
  // black rubber gloves, a wrench
  tinker: npc({
    skin: SKIN, coat: ['#f0f2ec', '#d8dcd2', '#bcc2b6', '#9aa294'], trim: ['#3a3a40', '#2a2a30', '#1c1c22'], pants: ['#5a4a3a', '#463a2c', '#322a1e'], boots: BOOTS,
    eyes: { iris: '#2a8a6a', brow: '#d8d8d4', size: 2 }, mouth: [7, 3, { color: '#6a2a2a', teeth: [1] }], robe: 6,
    hair: { ramp: ['#ffffff', '#ececea', '#d4d4d0', '#b8b8b4'], top: 4, back: 6, sides: 5 },
    hat: (b) => b.push({ name: 'goggles', parent: 'head', pivot: [0, 30, 0], cubes: [B([-5, 29, -5], [10, 2, 1], pat(S('#e8b860', '#c89a3e', '#9a7428'), shine(1.0)),
      { detail: { north: (x, y, w) => ((x === 2 || x === 3 || x === w - 3 || x === w - 4) ? '#7ad6f6' : null) } })] }),
    armR: [-30, 0, 0],
    prop: (b) => b.push(rotBox('wrench', 'arm_r', [6, 5, -4], [1, 8, 2], [20, 0, 0], pat(S('#c8ccd2', '#a4a8ae', '#80848a'), shine(0.9)))),
  }),
};
module.exports = specs;
