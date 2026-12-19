// Soul Fysh, rework 2026-12-17 (docs/REWORK.md M11; workflow D:/Downloads/mob_model_advice.md).
// Blueprint: ChatGPT turnaround sheet (scratchpad mob/bp/soul_fysh/sheet.png) from the STS2 art.
// User notes: "too crude"; per the review the visibility of the innards, the fin thickness and the snout proportions.
// The game draws it at 1.8x (SpireMobRenderer FYSH); scale 1.8 here only makes the preview report the real size.
// GREY=1 renders the greybox.
//
// Bone tree (animation needs body head jaw fin_top fin_bottom fin_l fin_r tail):
//   body (0,16,0)       organs: big peach stomach, coiled purple gut, yellow roe clusters, two tan tubes
//   ├─ shell            the translucent skin box around them (+ rounded top/bottom/back slabs)
//   ├─ peduncle         narrow glass tail stalk
//   ├─ head (0,16,-11)  dense skin block, big side eyes with a yellow ring, dark mouth cavity
//   │   ├─ upper_lip    thick blunt lip, pushed forward
//   │   └─ jaw          the protruding lower jaw, longer than the lip
//   ├─ fin_top          tall dorsal fan, 2 slabs leaning back
//   ├─ tail             broad tail fan with a forked edge
//   ├─ fin_l / fin_r    pectoral fins behind the head, swept back and down
//   └─ fin_bottom       ventral fin
//
// Size table (model px, drawn x1.8):   from                size          rot
//   shell                             [-5, 6, -11]        [10, 21, 23]
//   shell top / bottom / back slabs   [-4.5, 27, -8] [9,2,17] / [-4.5, 4, -8] [9,2,16] / [-4.5, 9, 12] [9,15,2]
//   head block                        [-5.5, 7, -16]      [11, 19, 6]
//   upper lip / jaw                   [-4.5, 18, -21] [9,4,6] (rx -8) / [-4.5, 8, -23] [9,4,8] (rx 8)
//   mouth cavity                      [-3.5, 12, -17]     [7, 6, 2]
//   stomach                           [-3.5, 11, -8]      [7, 9, 9]
//   dorsal fan                        2 x 9 x 17, 2 x 6 x 11     rx -16
//   tail fan                          2 x 22 x 5 + forks 2 x 7 x 3
//   pectoral / ventral                1 x 5 x 9 / 1 x 6 x 8
// Anti z-fighting: organs stay >= 0.5 px inside the shell; lips and jaw stick out of the head block on every side
// they touch; the head block is 0.5 px wider than the shell.
const { S, pat, shine, B } = require('../kit2');
const GREY = !!process.env.GREY;
const G = { body: S('#c8c8c8', '#b0b0b0', '#989898', '#808080'), head: S('#e8e0d0', '#d0c8b8', '#b8b0a0', '#a09888'), limb: S('#a0a0a0', '#888888', '#707070', '#585858'), app: S('#b8c8e0', '#a0b0c8', '#8898b0', '#708098') };
const M = (m, k = 'body') => (GREY ? G[k] : m);
const D = d => (GREY ? {} : { detail: d });

const glass = GREY ? { ...G.body, alpha: 90 } : { ramp: ['#86ead6', '#64d0bc', '#48b4a2', '#34988a', '#267c72'], smooth: true, alpha: 92 };
const skin = M(pat(S('#86ead6', '#64d0bc', '#48b4a2', '#34988a', '#267c72'), shine(0.6)), 'head');
const rays = (f, x) => (f === 'east' || f === 'west' ? (x % 3 === 0 ? 0.8 : -0.2) : 0);
const finM = a => (GREY ? { ...G.app, alpha: a } : { ramp: ['#eef8b0', '#cceea0', '#a4deb0', '#7cc8ae', '#5eac9c'], smooth: true, alpha: a, pattern: rays });
const stomach = M(pat(S('#ffd8c4', '#f6b09c', '#e48e80', '#c46e66'), shine(1.0, 0.4)), 'limb');
const roe = M(S('#fbf27a', '#e6d444', '#c4b02e'), 'limb');
const gut = M(S('#aea8f4', '#8e86e0', '#7068c2', '#585098'), 'limb');
const tube = M(S('#eee0bc', '#d6c49c', '#b4a27e'), 'limb');
const dark = M(S('#123c3a', '#0c2e2e', '#082020'), 'head');
// the eye: 5x5 on the side of the head block, yellow ring, dark iris, white glint, heavy teal lid on top
const eyeAt = x0 => (x, y) => {
  const u = x - x0, v = y - 4;
  if (u < 0 || u > 4 || v < 0 || v > 4) return null;
  if (v === 0) return '#1e6a60';
  const ring = u === 0 || u === 4 || v === 4;
  if (ring) return (u === 0 || u === 4) && v === 4 ? null : '#f0c030';
  return u === 1 && v === 1 ? '#ffffff' : '#0c0c24';
};

const bones = [
  { name: 'body', pivot: [0, 16, 0], cubes: [
    B([-3.5, 11, -8], [7, 9, 9], stomach), B([-3, 12, 1], [6, 6, 2], stomach),
    // roe: a grape cluster low at the front
    ...[[-9, 8], [-7, 7], [-8, 10], [-6, 9], [-10, 10], [-5, 7]].map(([z, y]) => B([-3.5, y, z], [7, 2, 2], roe)),
    // the gut: a coil of 2x2 links over and behind the stomach
    ...[[-6, 21], [-4, 22], [-2, 22], [0, 21], [2, 21], [4, 20], [6, 19], [7, 17], [5, 15], [4, 13], [6, 11], [8, 12], [9, 14], [9, 17], [3, 18]].map(([z, y]) => B([-3.5, y, z], [7, 2, 2], gut)),
    B([-3, 18, 9], [2, 7, 2], tube), B([1, 15, 10], [2, 6, 2], tube)] },
  { name: 'shell', parent: 'body', pivot: [0, 16, 0], cubes: [
    B([-5, 6, -11], [10, 21, 23], glass),
    B([-4.5, 27, -8], [9, 2, 17], glass), B([-4.5, 4, -8], [9, 2, 16], glass), B([-4.5, 9, 12], [9, 15, 2], glass)] },
  { name: 'peduncle', parent: 'body', pivot: [0, 16, 14], cubes: [B([-3, 11, 14], [6, 10, 4], glass)] },
  { name: 'head', parent: 'body', pivot: [0, 16, -11], cubes: [
    B([-5.5, 7, -16], [11, 19, 6], skin, D({ east: eyeAt(0), west: eyeAt(1) })),
    B([-3.5, 12, -17], [7, 6, 2], dark)] },
  { name: 'upper_lip', parent: 'head', pivot: [0, 20, -16], rot: [-8, 0, 0], cubes: [B([-4.5, 18, -21], [9, 4, 6], skin)] },
  { name: 'jaw', parent: 'head', pivot: [0, 10, -16], rot: [8, 0, 0], cubes: [B([-4.5, 8, -23], [9, 4, 8], skin, D({ up: () => '#1a4a46' }))] },
  { name: 'fin_top', parent: 'body', pivot: [0, 28, -2], rot: [-16, 0, 0], cubes: [
    B([-1, 28, -6], [2, 9, 17], finM(190)), B([-1, 37, -1], [2, 6, 11], finM(190))] },
  { name: 'tail', parent: 'body', pivot: [0, 16, 18], cubes: [
    B([-1, 5, 18], [2, 22, 5], finM(190)), B([-1, 1, 21], [2, 7, 3], finM(190)), B([-1, 24, 21], [2, 7, 3], finM(190))] },
  ...[['fin_l', -1], ['fin_r', 1]].map(([n, s]) => ({ name: n, parent: 'body', pivot: [s * 5.5, 12, -6], rot: [20, s * -28, 0], cubes: [
    B([s * 5.5 - 0.5, 9, -6], [1, 5, 9], finM(205))] })),
  { name: 'fin_bottom', parent: 'body', pivot: [0, 5, 0], rot: [24, 0, 0], cubes: [B([-0.5, -1, -2], [1, 6, 8], finM(200))] },
];
module.exports = { soul_fysh: { render: 'translucent', glow: true, scale: 1.8, bones } };
