// Ruby Raider (Axe) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 30 px tall, 32 px wide:
//   1. a double-bitted axe held out in front, head up: two broad closed crescents (9 px across each) on a riveted socket with a rust spike;
//   2. a kite shield (9 x 12) on the other arm, pale green, darker rim, a three-tongued flame with two drops scratched into it;
//   3. a verdigris helmet: round dome, black eye slit, five thin breathing slits on each side, a slim pointed beak, a small chin point,
//      and behind the dome a comb with three spikes and a torn nape flap;
//   4. one big dark slate pauldron on each side, a four-sided point up and out, a smaller plate with a corner below it;
//   5. a purple-grey sash falling from the shoulder to the opposite hip, wrapped arms, a green gorget, a broad green belt with two rows of rivets;
//   6. wide crouching stance, green greaves of chevron plates, round knee cops, narrow ankles, long pointed sabatons;
//   7. a ragged black skirt behind the legs, one long tatter at the side.
// Bones the animation moves: body, head, arm_r (the axe: the strike swings arm_r), arm_l (the shield), leg_l, leg_r, cape (the skirt).
// The axe is in its right hand, on the left of the picture, so here _r is x < 0.
const { model, solid, mottle3, stripe3, spot3, topLight, fade3, spikeShape, sub, add, scl, norm, cross, dot } = require('../sculpt');

// art coordinates -> model: the art shows it turned by YAW; u = across the picture, v = up, w = toward the viewer
const YAW = 50, U0 = 20, C = Math.cos(YAW * Math.PI / 180), S = Math.sin(YAW * Math.PI / 180), T = [S, 0, -C];
const P = (u, v, w = 0) => [(u - U0) * C + w * S, v, (u - U0) * S - w * C];
const U = p => p[0] * C + p[2] * S + U0;

const rust = spot3('#77694a', { cell: 5, r: 1.5, chance: 0.4, seed: 4, amount: 0.6 });
const helm = solid(['#7ea69b', '#678c82', '#55756c', '#445e57', '#364b45'], { y: [20, 30], start: 0.6, paint: [mottle3(0.35, 3, 2), spot3('#77694a', { cell: 5, r: 1.2, chance: 0.3, seed: 4, amount: 0.3 })] });
// the thorns of the comb: their end faces a little darker, so that the pieces run into one another
const thorny = solid(['#7ea69b', '#678c82', '#55756c', '#445e57'], { y: [20, 30], start: 0.8, paint: topLight(-0.9) });
const beak = solid(['#5f7f74', '#547167', '#48625a'], { y: [22, 25], paint: fade3('#5a553c', { at: p => p[2], from: -8.4, to: -10.6 }) });
const gorget = solid(['#5f7f70', '#4e6a5c', '#3f574b'], { y: [16, 22], paint: mottle3(0.5, 3, 9) });
const plate = solid(['#6b9f92', '#588679', '#487066', '#38584f', '#2d463e'], { y: [0, 12], start: 0.6, paint: [mottle3(0.5, 3, 7), spot3('#6d6a47', { cell: 5, r: 1.4, chance: 0.35, seed: 8, amount: 0.6 })] });
const boot = toe => solid(['#6b9f92', '#588679', '#487066'], { y: [0, 3], paint: [mottle3(0.5, 3, 3), fade3('#5a553c', { at: p => Math.hypot(...sub(p, toe)), from: 3.2, to: 0.9 })] });
const edge = solid(['#6a9a8b', '#5f8c7e', '#4d7469'], { y: [0, 15] }), cop = solid(['#5e8f80', '#4f7a6d', '#42665c'], { y: [7, 11] });
const belt = solid(['#74a497', '#5f8c80', '#4b7067'], { y: [11, 14], paint: [mottle3(0.35, 3, 3), rust] });
const rivets = (x, y) => (x % 3 === 1 && y === 1 ? { color: '#9cc4b8', t: 0.45 } : null), riveted = { detail: { north: rivets, south: rivets, east: rivets, west: rivets } };
// the sash: folds run along it, down from its right shoulder (x < 0) to the other hip, in front and behind
const FALL = [0.79, -0.61], across = p => p[1] * FALL[0] - p[0] * FALL[1];
const cloth = solid(['#767e87', '#636b75', '#535a64', '#454b54'], { y: [9, 21], start: 0.5, paint: [mottle3(0.4, 4, 5), stripe3('#3b4648', { at: across, period: 2.7, width: 0.5, soft: 0.9, amount: 0.45 })] });
const sash = solid(['#7b838c', '#666e78', '#555d66'], { y: [13, 21], start: 0.4, paint: mottle3(0.4, 3, 6) });
const wrap = solid(['#7c848e', '#666d77', '#535962'], { y: [9, 19], paint: mottle3(0.4, 3, 8) });
const turn = (x, y) => (y % 2 === 1 ? { color: '#434952', t: 0.5 } : null), wound = { detail: { north: turn, south: turn, east: turn, west: turn } };
const slate = solid(['#516063', '#425053', '#344244', '#273538'], { y: [15, 24], start: 0.7, grad: 1, paint: [topLight(0.2), (p, n) => n[2] * 0.9, mottle3(0.25, 3, 1)] });
const ridge = solid(['#57686c', '#465659', '#364548'], { y: [15, 24], grad: 1 });
const black = solid(['#36373a', '#2c2d30', '#232426'], { y: [3, 14], paint: stripe3('#1e1f21', { at: p => p[0] + p[2] * 0.4, period: 3, width: 0.9, amount: 0.3 }) });
const slit = solid(['#0c1110', '#070a0a']), haft = solid(['#2f4d4d', '#213a3a', '#182c2c'], { y: [7, 15] });
// a soft patch of colour round a point of the art
const patch = (u, v, r, color, t) => p => { const k = 1 - Math.hypot(U(p) - u, p[1] - v) / r; return k > 0 ? { color, t: Math.min(1, k * 1.8) * t } : 0; };
// the two blades: discs round a centre in the art; lighter bevel outside, soft rust on one edge of each and at the horns
const blades = [{ n: 'u', c: [6, 18.6], from: -45, to: 134, studs: [[6.7, 20.2], [8.4, 18.1]], rust: [[7, 22.4, 2.4], [8.8, 17.6, 1.6], [3.6, 21.8, 1.4]] }, { n: 'd', c: [4.1, 16.9], from: 138, to: 309, studs: [[2.8, 16.2], [4.7, 14.9]], rust: [[3, 17.5, 2.2], [1.8, 14.6, 1.3], [1, 19.2, 1.4]] }];
const bladeMat = ({ c, rust }) => solid(['#87968c', '#75857c', '#64756c'], { y: [12, 23], start: 0.6, paint: [mottle3(0.3, 3, 6), p => (Math.hypot(U(p) - c[0], p[1] - c[1]) > 3.4 ? -0.35 : 0), ...rust.map(([u, v, r]) => patch(u, v, r, '#6b6350', 0.55))] });
const socket = solid(['#8ea69c', '#758c83', '#5e736b'], { y: [13, 21], paint: mottle3(0.5, 2, 4) });
const brown = solid(['#6b6350', '#5a594c', '#4a483a'], { y: [18, 21], paint: topLight(-0.6) }), stud = solid(['#55675f', '#4d5e57', '#43524c'], { y: [13, 21] });
// the shield hangs a little askew: a = across it, d = down from the middle of its top edge
const SH = (a, d) => [27.5 + a * 0.989 + d * 0.148, 18.8 + a * 0.148 - d * 0.989];
// what is scratched into it, read off the art: a flame with three tongues, two drops below
const flame = [[[26.7, 16.1], [26.5, 14.8], [27.3, 15.4], [27.6, 17], [28, 15.6], [28.7, 14.8], [28.8, 16.3], [29.4, 15.4], [30.3, 14.2], [28.9, 14.2], [27.9, 14.4], [26.6, 13.9], [25.8, 13], [25.5, 13.9], [26.1, 15], [26.7, 16.1]],
  [[27.2, 13.3], [26.8, 12.3], [26.9, 11.4], [27.6, 11], [28.1, 11.6], [27.9, 12.5], [27.2, 13.3]], [[29.3, 13.3], [28.95, 12.3], [29.1, 11.4], [29.8, 11], [30.3, 11.6], [30.1, 12.5], [29.3, 13.3]]];
const shield = solid(['#7f978d', '#718a80', '#647c72', '#586e65'], { y: [7, 20], start: 0.6, paint: [mottle3(0.25, 4, 2), patch(31.5, 18.9, 2, '#66634f', 0.85), patch(31.9, 16.4, 1.4, '#66634f', 0.6), patch(24.8, 17.2, 1.7, '#726c56', 0.6), patch(29.2, 11, 2, '#6d7059', 0.35), patch(25.6, 10.4, 1.2, '#66634f', 0.45)] });
const scratch = solid(['#485b54', '#3c4e47'], { y: [10, 18] }), groove = solid(['#43564f', '#3a4b45'], { y: [8, 19] });

const m = model(), len = v => Math.hypot(...v);
/**
 * A pointed plate with straight edges: the faces are triangles drawn on their outer side only, a thin bar lies along every
 * edge that runs to the point, solid bars fill it. at = middle of the base, a / b = half its sides.
 */
const spike = (name, parent, at, a, b, tip, mat, rib) => {
  const q = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => at.map((v, k) => v + a[k] * i + b[k] * j)), heart = add(scl(at, 0.75), scl(tip, 0.25));
  q.forEach((c, i) => {
    const d = q[(i + 1) % 4], f = scl(add(add(c, d), tip), 1 / 3), pull = p => add(p, scl(norm(sub(f, p)), 0.45));
    m.tri(name + '_f' + i, parent, pull(c), pull(d), pull(tip), mat);
    const e = m.map[name + '_f' + i], cube = e.bone.cubes[0], shape = cube.mask, side = dot(e.Q.map(r => r[2]), sub(f, heart)) > 0 ? 'south' : 'north';
    cube.mask = (g, ...r) => g === side && shape(g, ...r);
    m.bar(name + '_r' + i, parent, c, tip, [1, 1], rib, { ref: sub(scl(add(c, tip), 0.5), heart), inflate: -0.16, over: 0.1 });
  });
  const to = k => add(at, scl(sub(tip, at), k));
  m.bar(name + '_c0', parent, to(-0.05), to(0.38), [3, 3], mat); m.bar(name + '_c1', parent, to(0.3), to(0.58), [2, 2], mat);
};
/** A square plate lying on its corner, the corner at `tip`: d = the way it points, side = the other direction in its plane. */
const corner = (name, parent, tip, d, side, s, th, mat, extra) => {
  const D = norm(d), E = norm(sub(side, scl(D, dot(side, D)))), c = sub(tip, scl(D, s * Math.SQRT1_2)), e = scl(add(D, E), Math.SQRT1_2 * s / 2);
  return m.bar(name, parent, sub(c, e), add(c, e), [s, th], mat, { ref: cross(D, E), ...extra });
};
/** A flat strip whose outer side lies on the line a-b: n = outward, w may be a fraction; pin: it starts exactly at a. */
const strip = (name, parent, a, b, n, w, mat, pin, over = 0.15) => {
  const W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), d = norm(sub(b, a)), N = Math.max(1, Math.round(len(sub(b, a)) + over * 2 - 2 * g)), z = norm(sub(n, scl(d, dot(n, d)))), c = add(scl(add(a, b), 0.5), scl(z, -0.5 - g)), h = pin ? (N + 2 * g - len(sub(b, a))) / 2 : 0;
  return m.bar(name, parent, add(c, scl(d, h - N / 2)), add(c, scl(d, h + N / 2)), [W, 1], mat, { ref: z, inflate: g });
};
/** A dome of strips that bend from a rounded base (half axes rx, rz round c) up to its top; prof: [share of the radius, share of the height]. */
const shell = (name, parent, c, [rx, rz], top, prof, angles, step, mat) => {
  const soft = v => Math.sign(v) * Math.abs(v) ** 0.62, at = (g, [r, h]) => [c[0] + (top[0] - c[0]) * h + soft(Math.sin(g * Math.PI / 180)) * rx * r, c[1] + (top[1] - c[1]) * h, c[2] + (top[2] - c[2]) * h - soft(Math.cos(g * Math.PI / 180)) * rz * r];
  angles.forEach((g, j) => { for (let i = 0; i + 1 < prof.length; i++) {
    const a = at(g, prof[i]), b = at(g, prof[i + 1]), low = prof[i].map((v, k) => v * 0.75 + prof[i + 1][k] * 0.25), side = sub(at(g + step / 2, low), at(g - step / 2, low));
    let n = cross(side, sub(b, a)); if (dot(n, sub(a, [c[0], a[1] - 1, c[2]])) < 0) n = scl(n, -1);
    strip(name + '_' + j + '_' + i, parent, a, b, n, len(side) * 1.04, mat, i === 0);
  } });
};
m.joint('body', null, [0, 11, 0]);
// chest, the sash wound around it, gorget, belt
m.ball('chest', 'body', [0, 17.6, 0], [10, 7, 7], cloth, { cut: 2 });
m.box('body', [-4, 12.5, -3], [8, 4, 6], cloth);
for (const [z, k] of [[-3.45, 'f'], [3.45, 'b']]) [[-2.7, 20.6, 4.1, 15.7], [-4.3, 19.2, 3.4, 13.7], [-4.7, 16.7, -0.9, 13.9]].forEach(([x0, y0, x1, y1], i) => m.bar('sash_' + k + i, 'body', [x0, y0, z + (i - 1) * 0.12], [x1, y1, z + (i - 1) * 0.12], [2, 1], sash, { inflate: 0.05 }));
m.box('body', [-4.5, 12.2, -4], [9, 2, 8], belt, riveted); m.box('body', [-5, 10.4, -4.5], [10, 2, 9], belt, riveted);
m.tilt('bib', 'body', [1.4, 19.5, -3.6], [6, 3, 1], [-12, 0, 0], gorget);
m.tilt('bib_point', 'body', [1.6, 18.5, -3.75], [3, 3, 1], [-12, 0, 45], gorget);
m.box('body', [-3.5, 20, -3], [7, 1, 6], gorget); m.tilt('collar_b', 'body', [0, 20.9, 2.8], [7, 2, 1], [-14, 0, 0], gorget); m.tilt('collar_l', 'body', [3.4, 20.7, 0.6], [1, 2, 5], [0, 0, 14], gorget);
m.box('body', [-3.5, 9.6, -2.5], [7, 2, 5], cloth);
// ragged black skirt behind the legs
m.joint('cape', 'body', [0, 12, 2.4]);
// broad tongues, each a little askew, so that their straight ends slant
for (const [n, a, b, w, face] of [['b', [0.8, 12, 2.9], [0.2, 5.9, 5], 5, [0, 0.2, 1]], ['bl', [3, 12, 2.5], [4.6, 5.8, 4.5], 5, [0.4, 0.2, 1]], ['br', [-2.4, 12, 2.6], [-3.9, 6.3, 4.4], 5, [-0.4, 0.2, 1]],
  ['l', [4.4, 12, 2], [6.6, 6.2, 5.9], 4, [0.8, 0.2, 1]], ['r', [-4.2, 12, 1.6], [-5.5, 6.4, 3.8], 4, [-1, 0.2, 0.7]]]) m.card('skirt_' + n, 'cape', a, b, w, black, { face });
m.card('tatter', 'cape', [-5.6, 8.2, 1.8], P(14.9, 3.6, -5), 2, black, { face: [-1, 0, -0.6], shape: spikeShape });
m.card('tatter_l', 'cape', [5.8, 8.6, 3.4], P(30.2, 5.6, 2), 3, black, { face: [1, 0, -0.3], shape: spikeShape });

// head: helmet with beak and comb
m.joint('head', 'body', [0, 21, -1]);
m.bar('neck', 'head', [0, 19.8, -0.6], [0, 23.4, -1.6], [4, 4], wrap);
// the dome: strips that bend from the brow up to its top, a core of the same colour inside
shell('dome', 'head', [0, 25.25, -2], [2.6, 3.25], [0, 28.6, -1.4], [[1, 0], [0.8, 0.44], [0.46, 0.83], [0.08, 1]], [0, 36, 72, 108, -36, -72, -108], 36, helm);
m.box('head', [-1.5, 25.3, -4.5], [3, 1, 5], helm); m.box('head', [-2, 25.2, -3.9], [4, 2, 5], helm, { inflate: -0.1 }); m.box('head', [-1, 26, -3.4], [2, 2, 3], helm);
for (const s of [-1, 1]) m.box('head', [s * 0.12 - 2.5, 24.42, -4.9], [5, 1, 4], slit, { inflate: -0.16 }); m.tilt('slit_f', 'head', [0, 24.92, -3.75], [3, 1, 3], [0, 45, 0], slit, { inflate: -0.17 });
m.box('head', [-2.5, 21.6, -4.8], [5, 3, 5], helm); m.box('head', [-1, 21.6, -6.3], [2, 3, 2], helm);
m.box('head', [-2, 21.8, -0.8], [4, 4, 2], helm);
// the muzzle narrows to the beak; on each side five thin breathing slits, low and in front
for (const s of [-1, 1]) {
  const A = [s, 0, -6.3], B = [s * 2.5, 0, -4.7], along = norm(sub(B, A)), out = norm([s * 1.6, 0, -1.5]), mid = add(scl(add(A, B), 0.5), scl(out, -0.5));
  m.bar('muzzle' + s, 'head', [mid[0], 21.6, mid[2]], [mid[0], 24.6, mid[2]], [2, 1], helm, { ref: out, inflate: 0.03 });
  for (let i = 0; i < 5; i++) { const at = (k, y) => add(add(add(A, scl(along, 0.2 + i * 0.43 + k)), scl(out, 0.03)), [0, y + i * 0.1, 0]); m.bar('breath' + s + '_' + i, 'head', at(-0.12, 22.9), at(0.12, 21.8), [1, 1], slit, { inflate: -0.38, over: 0.3 }); }
}
// the beak: slim, standing on its edge
const roll = [Math.SQRT1_2, Math.SQRT1_2, 0];
/** A thin bar that ends exactly in b; what the whole pixels add goes to its root. */
const taper = (name, parent, a, b, inflate, mat, ref) => { const d = norm(sub(b, a)), n = Math.ceil(len(sub(b, a)) - 2 * inflate), end = add(b, scl(d, -inflate)); return m.bar(name, parent, sub(end, scl(d, n)), end, [1, 1], mat, { ref, inflate }); };
// four bars run together from the corners of a diamond, so that its sides are straight
[[0, 0.75], [0, -0.75], [0.6, 0], [-0.6, 0]].forEach(([x, y], i) => taper('beak_' + i, 'head', [x, 23.4 + y, -6], [x * 0.04, 23.5 + y * 0.04, -11.2], -0.16, beak, roll));
m.bar('beak_core', 'head', [0, 23.4, -5.9], [0, 23.45, -8.9], [1, 1], beak, { ref: roll, inflate: 0.04 });
m.taper('chin', 'head', [[0, 22.6, -4.2], [0, 21.3, -5], [0, 20, -5.6]], [3, 2.2], 0.5, helm);
// the comb behind the dome, its three thorns bent back
m.tilt('comb', 'head', [0, 25.6, -1.5], [3, 5, 4], [-20, 0, 0], helm); m.tilt('comb2', 'head', [0, 25.8, -1.2], [2, 5, 4], [25, 0, 0], helm);
m.taper('spike_a', 'head', [[0, 27.2, -1.1], [0, 28.6, -1.1], [0, 30.2, -1.3]], [1.3, 1.7], 0.25, thorny, { parts: 7 }); m.taper('spike_b', 'head', [[0, 26.8, -0.4], [0, 28.1, 0.6], [0, 29.7, 1.7]], [1.3, 1.7], 0.25, thorny, { parts: 7 }); m.taper('spike_c', 'head', [[0, 25.6, 0], [0, 26.5, 1.4], [0, 27.9, 3.4]], [1.3, 1.7], 0.25, thorny, { parts: 7 });

m.card('nape_l', 'head', [1.2, 24.6, -0.1], [1.7, 22.6, 1.4], 3, helm, { face: [1, 0, 0.3], mask: (x, y, w, h) => y < h - 1 || x !== 1 }); m.card('nape_r', 'head', [-1.2, 24.6, -0.1], [-1.7, 22.6, 1.4], 3, helm, { face: [-1, 0, 0.3], mask: (x, y, w, h) => y < h - 1 || x !== 1 });

// arms; each pauldron a four-sided point on the shoulder cap and one plate with its corner out below it
const arm = (n, s, tip, low) => {
  m.joint(n, 'body', [s * 6, 19, 0]);
  m.tilt(n + '_cap', n, [s * 6.3, 18.1, 0], [4, 4, 5], [0, 0, s * 35], slate);
  const at = [s * 6.7, 18.9, 0], ax = norm(sub(tip, at));
  spike(n + '_spike', n, at, [ax[1] * 2.7, -ax[0] * 2.7, 0], [0, 0, 2.6], tip, slate, ridge);
  corner(n + '_lame', n, low, sub(low, [s * 6.2, 18, 0]), [0, 0, 1], 4, 2, slate, { inflate: -0.2 });
};
arm('arm_r', -1, [-11.1, 21.6, 0.2], [-9.8, 15.6, 0]); arm('arm_l', 1, [10.3, 24, 0.2], [10.8, 17.6, 1]);
// the axe arm: straight down and forward to a fist on the haft
const W = -2.8, fist = P(12.3, 11, W);
m.bar('arm_r_up', 'arm_r', [-6.4, 18, 0], [-7.4, 14.6, -0.8], [3, 4], wrap, { over: 0.4, ...wound });
m.bar('arm_r_low', 'arm_r', [-7.4, 14.8, -0.8], fist, [3, 3], wrap, { over: 0.4, ...wound });
m.bar('fist', 'arm_r', P(14, 12.4, W), P(11.2, 9.6, W), [4, 3], wrap, { ref: T }); m.bar('fist2', 'arm_r', P(14, 11.6, W), P(11, 10.4, W), [3, 4], wrap, { ref: T });
m.bar('haft', 'arm_r', P(15.2, 7.8, W), P(7.5, 15.6, W), [1, 1], haft, { ref: T }); m.bar('haft2', 'arm_r', P(12.3, 11.1, W), P(8, 15.2, W), [2, 1], haft, { ref: T, inflate: -0.15 });
m.bar('socket', 'arm_r', P(8.6, 14.4, W), P(3.6, 19.2, W), [3, 3], socket, { ref: T, inflate: -0.3 });
[[4.6, 18.3], [5.3, 17.5], [6.1, 16.8], [6.9, 15.9], [7.8, 15.2]].forEach(([u, v], i) => m.bar('nail' + i, 'arm_r', P(u, v, W - 1.4), P(u, v, W + 1.4), [1, 1], stud, { inflate: -0.24 }));
m.taper('tip', 'arm_r', [P(4.5, 18.7, W), P(2.5, 20.6, W)], 2.3, 0.3, brown, { ref: T, parts: 6 });
// a blade: a solid crescent, six pieces side by side along the outer edge; along each bite one curved rod that runs out into the horn
const horns = { u: [[[5.8, 18.6], [6, 19.9], [5.3, 21.2], [3.2, 21.95]], [[7.1, 17.5], [8.3, 17.6], [9.4, 16.9], [9.5, 15.3]]], d: [[[4.3, 16.8], [2.7, 16.8], [1.3, 17.6], [0.95, 19.5]], [[5.4, 15.4], [5.4, 14.3], [5.9, 13.4], [7.15, 13.25]]] };
for (const b of blades) {
  const mat = bladeMat(b), at = (g, r) => P(b.c[0] + Math.cos(g * Math.PI / 180) * r, b.c[1] + Math.sin(g * Math.PI / 180) * r, W), deep = [1, 2, 3, 4, 4, 3, 2, 1], step = (b.to - b.from) / 8, mid = (b.from + b.to) / 2;
  m.bar('plate_' + b.n, 'arm_r', at(mid, -1.4), at(mid, 3.6), [4, 1], mat, { ref: T, inflate: -0.02 });
  for (let i = 1; i < 7; i++) { const w = deep[i], r = 4.6 - w / 2, g = b.from + step * i; m.bar('blade_' + b.n + i, 'arm_r', at(g, r), at(g + step, r), [w, 1], mat, { ref: T, over: w / 2 * Math.tan(step * Math.PI / 360) }); }
  horns[b.n].forEach((h, i) => m.taper('horn_' + b.n + i, 'arm_r', h.map(([u, v]) => P(u, v, W)), [1.2, 1.15], [0.3, 0.35], mat, { ref: T, parts: 7, ease: 1.8 }));
  b.studs.forEach(([u, v], i) => m.bar('stud_' + b.n + i, 'arm_r', P(u, v, W - 1), P(u, v, W + 1), [1, 1], stud, { inflate: -0.27 }));
}

// the shield arm: bent behind the shield
const X = 8.2;
m.bar('arm_l_up', 'arm_l', [6.8, 18, 0], [7.6, 14.6, 1], [4, 4], wrap, { over: 0.4, ...wound });
m.bar('arm_l_low', 'arm_l', [7.6, 14.8, 1], P(28, 13.5, X - 2.2), [3, 3], wrap, { over: 0.2 });
const on = (a, d, w = 0) => P(...SH(a, d), X + w);
m.bar('shield', 'arm_l', on(0, 0), on(0, 7.2), [8, 1], shield, { ref: T });
m.bar('shield_pt', 'arm_l', on(-2.12, 4.98), on(2.12, 9.22), [6, 1], shield, { ref: T, inflate: -0.03 });
m.bar('shield_top', 'arm_l', on(-4, 0.4), on(4, 0.4), [1, 1], shield, { ref: T, inflate: 0.06 });
const line = (n, pts, mat) => { for (let i = 0; i + 1 < pts.length; i++) m.bar(n + '_' + i, 'arm_l', pts[i], pts[i + 1], [1, 1], mat, { ref: T, inflate: -0.37, over: 0.33 }); };
line('rim', [[-3.1, 0.95], [3.1, 0.95], [3.1, 6.9], [0, 10.1], [-3.1, 6.9], [-3.1, 0.95]].map(([a, d]) => on(a, d, 0.46)), groove);
flame.forEach((l, k) => line('flame' + k, l.map(q => P(...q, X + 0.46)), scratch));

// legs, wide apart: x < 0 in front and pointing forward, x > 0 stepped back and turned out
const leg = (n, hip, knee, ankle, toe, out, knob, top) => {
  m.joint(n, 'body', hip);
  const at = t => knee.map((v, i) => v + (ankle[i] - v) * t), down = norm(sub(ankle, knee)), front = norm(sub(out, scl(down, dot(out, down)))), wide = cross(down, front);
  m.bar(n + '_thigh', n, hip, knee, [4, 4], cloth, { over: 0.8 });
  m.taper(n + '_shin', n, [at(-0.12), at(0.5), at(1.04)], [3.6, 3.6], [2, 2], plate, { ref: front, parts: 4 });
  // two plates flat on the shin, corner down, one above the other
  const on = (t, k) => add(at(t), scl(front, k));
  corner(n + '_plate0', n, on(0.54, 1.75), down, wide, 3, 1, edge, { inflate: 0.05 }); corner(n + '_plate1', n, on(0.84, 1.4), down, wide, 3, 1, plate);
  if (top) corner(n + '_plate_t', n, top, [0, 1, 0], wide, 3, 1, plate, { inflate: -0.05 });
  // the round knee cop: an eight-sided button, clear of the plates
  for (const r of [0, 1]) m.bar(n + '_cop' + r, n, add(knob, scl(T, -1)), add(knob, scl(T, 0.5 - r * 0.05)), [2, 2], cop, { ref: r ? [T[2] * 0.7, 0.7, -T[0] * 0.7] : [0, 1, 0], inflate: -0.12 }); m.bar(n + '_cop2', n, knob, add(knob, scl(T, 1)), [1, 1], cop, { inflate: 0.1 });
  // the sabaton: one slope from the ankle to a long point
  const f = (k, y) => [ankle[0] + (toe[0] - ankle[0]) * k, y, ankle[2] + (toe[2] - ankle[2]) * k];
  m.bar(n + '_heel', n, [ankle[0], 3.2, ankle[2] + 0.1], [ankle[0], 0, ankle[2] + 0.3], [2, 2], plate, { ref: out, inflate: 0.1 });
  m.bar(n + '_cuff', n, at(0.88), at(1.06), [3, 3], edge, { ref: front, inflate: -0.15 });
  // straight bars run together from the instep to the point, a core fills them
  const aside = norm([toe[2] - ankle[2], 0, ankle[0] - toe[0]]), skin = boot(toe);
  m.taper(n + '_foot', n, [f(-0.1, 1.25), toe], [2.3, 2.1], 0.3, skin, { ref: [0, 1, 0], parts: 5 });
  for (const [i, x, y, g] of [[0, 0, 2.35, -0.05], [1, 0.8, 1.95, -0.15], [2, -0.8, 1.95, -0.15], [3, 0.85, 0.75, -0.15], [4, -0.85, 0.75, -0.15]]) taper(n + '_ridge' + i, n, add(f(i ? 0.14 : 0, y - (i ? 0.15 : 0)), scl(aside, x)), add(toe, [0, i ? 0 : 0.1, 0]), g - 0.12, skin, [0, 1, 0]);
};
leg('leg_r', [-3, 11, 0], [-4, 8.6, -0.6], [-4.4, 3, 1], [-4.7, 0.4, -5.3], [-0.2, 0, -0.98], P(18.1, 9.3, -0.8), [-4.4, 11, -2.9]);
leg('leg_l', [3, 11, 0.4], [5.6, 8, 1.4], [7.6, 3, 4.6], [12.9, 0.35, 4.1], [0.6, 0, -0.8], P(24.8, 8.9, 6.4));

module.exports = { axe_raider: m.done() };
