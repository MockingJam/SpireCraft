// Ceremonial Beast, rework 2026-12-17 (docs/REWORK.md M13; workflow D:/Downloads/mob_model_advice.md).
// Blueprint: ChatGPT turnaround sheet (scratchpad mob/bp/ceremonial_beast/sheet.png) from the STS2 art.
// User notes: ONE eye only; it must look noble; legs were thin, the body all rectangles, the front half must be bigger;
// eyes and mouth were crude; taller than a man.
// GREY=1 renders the greybox.
//
// Bone tree (animation needs body neck head leg_fl leg_fr leg_bl leg_br):
//   body (0,26,0)          barrel + heavier chest/shoulders + rump; gold chains painted on the flanks
//   ├─ mane                thick moss mane over chest and shoulders (ragged hem)
//   ├─ neck (0,32,-11)     tilted forward, mossy
//   │   └─ head (0,44,-13) long narrow skull + muzzle, one green eye on the forehead
//   │        └─ antler_l / antler_r  beam chains (antler_*_0..2) + tines + hanging gold bead strings
//   ├─ tail
//   └─ leg_fl/fr (front, straight, strong) ; leg_bl/br (thigh → leg_b*_low angled hock) ; dark hooves
//
// Size table (model px, scale 1.4):   from                size          rot
//   chest / shoulders                [-7, 19, -13]       [14, 14, 10]
//   barrel                           [-6, 21, -4]        [12, 11, 12]
//   rump                             [-6.5, 21, 7]       [13, 12, 6]
//   mane chest / neck                [-7.5, 15, -14.5]   [15, 19, 7]  /  [-5, 28, -15] [10, 12, 7]
//   neck                             [-3.5, 30, -15]     [7, 14, 7]     rx 22
//   skull / muzzle                   [-3.5, 42, -17]     [7, 6, 7]  /  [-2.5, 41, -26] [5, 5, 9]
//   antler beam segs                 2 px thick, 9 / 8 / 7 long, fanning out 35° then up
//   front leg upper / lower / hoof   5x8x5 / 4x12x4 / 4x2x4 (+0.5 wider hoof rim)
//   back thigh / shank / hoof        6x10x7 / 4x12x4 (rx 14) / 4x2x4
// Anti z-fighting: the mane boxes are inflated 0.1 over the body; the hooves sit inside the shank by 0.05.
const { S, pat, all, shine, B } = require('../kit2');
const GREY = !!process.env.GREY;
const G = { body: S('#c8c8c8', '#b0b0b0', '#989898', '#808080'), head: S('#e8e0d0', '#d0c8b8', '#b8b0a0', '#a09888'), limb: S('#a0a0a0', '#888888', '#707070', '#585858'), app: S('#b8c8e0', '#a0b0c8', '#8898b0', '#708098') };
const M = (m, k = 'body') => (GREY ? G[k] : m);
const D = d => (GREY ? {} : { detail: d });
const hh = (x, s) => { let v = Math.imul(x * 374761393 + s * 668265263, 1274126177); v ^= v >>> 15; return (v >>> 0) % 997; };
const ragged = (depth, seed) => (f, x, y, w, h) => f === 'up' || f === 'down' || y < h - (hh(x, seed) % (depth + 1));

// gold chain sagging across a flank face: a dotted arc
const chain = (y0, sag) => (x, y, w) => { const t = (x - w / 2) / (w / 2); const cy = Math.round(y0 + sag * (1 - t * t)); return y === cy ? (x % 2 ? '#f2c440' : '#b88a1c') : null; };
const hide = M(pat(S('#eef8ff', '#d4ecfa', '#b8daf0', '#9cc4e2', '#80aacc'), shine(0.7)));
const moss = M(pat(S('#a6d27a', '#88bc5e', '#6ea448', '#568a38', '#44702c'), (f, x, y) => (f === 'up' ? 0 : ((x * 7 + y * 3) % 5 === 0 ? 0.8 : 0))), 'app');
const headM = M(pat(S('#f4fbff', '#dcefff', '#c0def4', '#a2c8e6'), shine(0.9)), 'head');
const antlerM = M(pat(S('#c4e8fa', '#a2d4f0', '#80bce4', '#62a2d2', '#4a88bc'), shine(0.6)), 'app');
const gold = M(S('#ffe070', '#f2c440', '#d4a024', '#a87814'), 'app');
const hoof = M(S('#6a90a8', '#557a92', '#42647a', '#324e62'), 'limb');
const legM = M(pat(S('#e6f4ff', '#cce6f8', '#b0d4ee', '#94c0e0', '#78a8cc'), shine(0.5)), 'limb');
const eye = (x, y, w) => { const c = Math.floor(w / 2) - 1; return y >= 1 && y <= 2 && x >= c && x <= c + 1 ? (y === 1 && x === c ? '#e4ffb0' : '#3cae22') : (y === 0 || y === 3) && x >= c - 1 && x <= c + 2 ? '#6a92ac' : (y === 1 || y === 2) && (x === c - 1 || x === c + 2) ? '#6a92ac' : null; };

// one antler: a 3-segment beam fanning out then up, two forward tines, and two bead strings
function antler(side) {
  const s = side === 'l' ? -1 : 1, n = 'antler_' + side, x = s * 2.5, z = -14;
  const segs = [[10, -10, s * 58], [9, -4, s * -22], [7, -4, s * -22]];
  const bones = [{ name: n, parent: 'head', pivot: [x, 47, z], cubes: [B([x - 1, 46, z - 1], [2, 2, 2], antlerM)] }];
  let y = 47, prev = n;
  segs.forEach(([len, rx, rz], i) => {
    const bn = n + '_' + i;
    bones.push({ name: bn, parent: prev, pivot: [x, y, z], rot: [rx, 0, rz], cubes: [B([x - 1, y - 0.5, z - 1], [2, len + 1, 2], antlerM)] });
    // a tine from the middle of each of the first two segments, angled forward and out, and a bead string hanging from it
    if (i < 2) bones.push({ name: bn + '_tine', parent: bn, pivot: [x, y + len * 0.6, z], rot: [-12, 0, s * -48], cubes: [
      B([x - 0.5, y + len * 0.6, z - 0.5], [1, 6, 1], antlerM)] });
    if (i < 2) bones.push({ name: bn + '_beads', parent: bn, pivot: [x, y + len, z], rot: [-rx, 0, -rz], cubes: [
      B([x + s * 0.5 - 0.5, y + len - 5, z - 0.5], [1, 5, 1], gold, D({ north: (_, yy) => (yy % 2 ? '#6a4a10' : null), south: (_, yy) => (yy % 2 ? '#6a4a10' : null) })),
      B([x + s * 0.5 - 1, y + len - 7, z - 1], [2, 2, 2], gold)] });
    y += len; prev = bn;
  });
  return bones;
}

const frontLeg = (n, s) => ({ name: n, parent: 'body', pivot: [s * 4, 24, -9], cubes: [
  B([s * 4 - 2.5, 14, -11.5], [5, 10, 5], legM),
  B([s * 4 - 2, 2, -11], [4, 12, 4], legM),
  B([s * 4 - 2.5, 0, -11.5], [5, 2, 5], hoof)] });
const backLeg = (n, s) => [
  { name: n, parent: 'body', pivot: [s * 4, 26, 9], cubes: [B([s * 4 - 3, 15, 6], [6, 11, 7], hide)] },
  { name: n + '_low', parent: n, pivot: [s * 4, 15, 9], rot: [14, 0, 0], cubes: [
    B([s * 4 - 2, 2, 7.5], [4, 13, 4], legM),
    B([s * 4 - 2.5, 0, 7], [5, 2, 5], hoof)] },
];

const bones = [
  { name: 'body', pivot: [0, 26, 0], cubes: [
    B([-7, 19, -13], [14, 14, 10], hide, D({ east: chain(4, 6), west: chain(4, 6) })),
    B([-6, 21, -4], [12, 11, 12], hide, D({ east: chain(2, 5), west: chain(2, 5), up: (x, y, w) => (x === 2 || x === w - 3 ? '#f2c440' : null) })),
    B([-6.5, 21, 7], [13, 12, 6], hide)] },
  { name: 'mane', parent: 'body', pivot: [0, 26, -12], cubes: [
    B([-7.5, 15, -14.5], [15, 19, 7], moss, { inflate: 0.1, mask: ragged(3, 5) }),
    B([-6.5, 20, -8], [13, 13, 5], moss, { inflate: 0.1, mask: ragged(3, 9) })] },
  { name: 'neck', parent: 'body', pivot: [0, 32, -11], rot: [22, 0, 0], cubes: [
    B([-3.5, 30, -15], [7, 14, 7], hide),
    B([-5, 28, -16], [10, 12, 7], moss, { inflate: 0.1, mask: ragged(2, 3) })] },
  { name: 'head', parent: 'neck', pivot: [0, 44, -13], rot: [-22, 0, 0], cubes: [
    B([-3.5, 42, -18], [7, 8, 8], headM, D({ north: eye })),
    B([-2.5, 41, -28], [5, 5, 10], headM, D({ north: (x, y, w) => (y === 3 && (x === 1 || x === w - 2) ? '#5a7a90' : null) })),
    B([-2, 46, -15], [4, 2, 3], headM)] },
  ...antler('l'), ...antler('r'),
  { name: 'tail', parent: 'body', pivot: [0, 31, 13], rot: [-30, 0, 0], cubes: [B([-1.5, 26, 12.5], [3, 6, 2], hide)] },
  frontLeg('leg_fl', -1), frontLeg('leg_fr', 1), ...backLeg('leg_bl', -1), ...backLeg('leg_br', 1),
];
module.exports = { ceremonial_beast: { render: 'cutout', scale: 1.4, bones } };
