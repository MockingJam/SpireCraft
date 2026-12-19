// Nibbit, rework 2026-12-17 (docs/REWORK.md M16; workflow D:/Downloads/mob_model_advice.md).
// Blueprint: ChatGPT turnaround sheet (scratchpad mob/bp/nibbit/sheet.png) from the STS2 art.
// GREY=1 renders the untextured greybox for the silhouette check.
//
// Bone tree (animation needs body head jaw tail tail_tip leg_fl leg_fr leg_bl leg_br; ridge fin_l fin_r kept):
//   body (0,7,0)
//   ├─ ridge         lime dorsal plates, 2 tilted slabs
//   ├─ head (0,7,-6) skull + tilted snout plate + brow; eyes painted on the sides
//   │   └─ jaw (0,5,-6)
//   ├─ fin_l / fin_r flat blue-teal sails behind the head, rising backwards and leaning out
//   ├─ tail (0,6,7) → tail_tip (0,5,15)
//   └─ leg_fl/fr/bl/br (±5,6,z) → leg_*_up (tilted upper leg) ; flat foot with toes
//
// Size table (pixels):            from                 size          rot
//   torso                         [-5, 3, -6]          [10, 7, 13]
//   back                          [-4, 10, -5]         [8, 1, 11]
//   ridge front slab   centre     [0, 12, -1]          [2, 2, 8]     rx -8
//   ridge back slab    centre     [0, 11, 7]           [2, 2, 7]     rx 10
//   skull                         [-4.5, 5, -15]       [9, 4, 9]
//   snout plate        centre     [0, 9, -12]          [8, 1, 7]     rx 10 (wedge)
//   brow                          [-4, 9, -9]          [8, 2, 4]
//   jaw                           [-4, 3, -14.5]       [8, 2, 9]
//   fin (each)         plate      1 x 5 x 11           rx 18, rz ±28
//   tail / tail_tip / tip         6x5x8, 4x4x7, 2x2x5  rx -6 / -6
//   upper leg                     3 x 5 x 3            rz ∓25 (splayed out)
//   foot                          5 x 1 x 5
// Anti z-fighting: the back slab is 1 px narrower than the torso on every side; the snout plate gets inflate 0.02.
const { S, pat, all, stripes, shine, B, rotBox } = require('../kit2');
const GREY = !!process.env.GREY;
// greybox tones per part group so the parts read apart: body, head, limbs, appendages
const G = { body: S('#c8c8c8', '#b0b0b0', '#989898', '#808080'), head: S('#e8e0d0', '#d0c8b8', '#b8b0a0', '#a09888'), limb: S('#a0a0a0', '#888888', '#707070', '#585858'), app: S('#b8c8e0', '#a0b0c8', '#8898b0', '#708098') };
const M = (m, k = 'body') => (GREY ? G[k] : m);

const skin = M(pat(S('#5ad0ae', '#3cb594', '#2c9a7e', '#207e68', '#166452'), all(stripes('#145a4a', { period: 4, width: 2, axis: 'x', amount: 0.55, faces: ['east', 'west', 'up'] }), shine(0.5))));
const plain = M(S('#5ad0ae', '#3cb594', '#2c9a7e', '#207e68', '#166452'));
const headM = M(S('#5ad0ae', '#3cb594', '#2c9a7e', '#207e68', '#166452'), 'head');
const limb = M(S('#5ad0ae', '#3cb594', '#2c9a7e', '#207e68', '#166452'), 'limb');
const belly = M(S('#7ed6b0', '#5cbf98', '#44a482'));
const frill = M(S('#c8ec6a', '#a8d648', '#86b834', '#689828'), 'app');
const fin = M(pat(S('#6ad4ec', '#44b4d6', '#2e94bc', '#2276a0', '#1a5c84'), shine(0.9, 0.35)), 'app');
const D = d => (GREY ? {} : { detail: d });
// side eye: 3x2 yellow with a dark pupil towards the front
const eye = front => (x, y) => (y < 0 || y > 1 || x < 0 || x > 2 ? null : (front ? x === 0 : x === 2) ? '#1a1a10' : y === 0 ? '#f8e040' : '#d8bc18');
const teethRow = (x, y, w, hh) => (y === hh - 1 ? (x % 2 === 0 ? '#f2ecd2' : '#2a0c10') : null);

const legs = [['leg_fl', -1, -3], ['leg_fr', 1, -3], ['leg_bl', -1, 4], ['leg_br', 1, 4]].flatMap(([n, s, z]) => [
  { name: n, parent: 'body', pivot: [s * 5, 6, z], cubes: [
    B([s * 7 - 2.5, 0, z - 3], [5, 1, 5], limb, D({ north: x => (x % 2 === 0 ? '#145a4a' : null) }))] },
  rotBox(n + '_up', n, [s * 6, 3.5, z - 0.5], [3, 5, 3], [0, 0, s * -25], limb),
]);

const bones = [
  { name: 'body', pivot: [0, 7, 0], cubes: [
    B([-5, 3, -6], [10, 7, 13], skin, GREY ? {} : { faceMat: { down: belly } }),
    B([-4, 10, -5], [8, 1, 11], skin)] },
  rotBox('ridge', 'body', [0, 11.5, -1], [4, 2, 9], [-6, 0, 0], frill),
  rotBox('ridge_b', 'ridge', [0, 11, 7.5], [3, 2, 8], [8, 0, 0], frill),
  { name: 'head', parent: 'body', pivot: [0, 7, -6], cubes: [
    B([-4.5, 5, -15], [9, 3, 9], headM, D({ north: teethRow, east: (x, y) => eye(false)(x - 3, y - 0), west: (x, y, w) => eye(true)(x - (w - 6), y - 0) })),
    B([-4, 8, -9], [8, 3, 4], headM)] },
  rotBox('snout', 'head', [0, 8.6, -12.5], [8, 1, 8], [14, 0, 0], headM, { inflate: 0.02 }),
  { name: 'jaw', parent: 'head', pivot: [0, 5, -6], cubes: [
    B([-4, 3, -14.5], [8, 2, 9], belly, D({ up: () => '#6a1a22', north: (x, y) => (y === 0 ? (x % 2 === 1 ? '#f2ecd2' : '#3a1016') : null) }))] },
  ...[['fin_l', -1], ['fin_r', 1]].map(([n, s]) => ({ name: n, parent: 'body', pivot: [s * 4.5, 9, -6], rot: [16, s * -10, s * 32],
    cubes: [B([s * 4.5 - 0.5, 8, -6], [1, 6, 12], fin)] })),
  { name: 'tail', parent: 'body', pivot: [0, 6, 7], rot: [-6, 0, 0], cubes: [B([-3, 3.5, 7], [6, 5, 8], skin)] },
  rotBox('ridge_t', 'tail', [0, 9, 11], [2, 1, 7], [6, 0, 0], frill),
  { name: 'tail_tip', parent: 'tail', pivot: [0, 5, 15], rot: [-6, 0, 0], cubes: [
    B([-2, 4, 15], [4, 4, 7], skin), B([-1, 4.5, 22], [2, 2, 5], plain)] },
  ...legs,
];
module.exports = { nibbit: { render: 'cutout', bones } };
