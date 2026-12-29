// Ruby Raider (Brute) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 39 px tall, 21 px wide:
//   1. a giant with a small head: a pale bone helmet like a pointed egg (4 x 6 px), a black face, two tiny glowing yellow eyes,
//      two thin horns in a long S-curve from beside the eyes up to the height of its tip; dark red hood and scarf round the neck;
//   2. one great shoulder guard (x > 0), a dark brown dome with a thick brick-red rim curving round it and two big horns;
//      a smaller one on the other side, also two horns;
//   3. a barrel of a cuirass in dark red leather, seams down and across, 12 px wide;
//   4. a flaring quilted skirt of nearly square brick tiles in three rows, plum on one side, with a straight hem;
//   5. thick arms wound in pinkish bandages, spiked dark bracers, big fists hanging at the height of the skirt hem;
//   6. heavy legs set wide apart: near-black trousers, brown knee guards with red rims and spikes, bandaged shins and feet;
//   7. one thin black braid hanging over the chest (x > 0).
// Bones the animation moves: body, head, arm_l, arm_r (the great shoulder guard; the strike), leg_l, leg_r.
const { model, solid, mottle3, stripe3, fade3, topLight, sub, add, scl, norm, cross, dot, len } = require('../sculpt');

// art coordinates: the art shows it turned by YAW; u = across the picture
const YAW = 20, U0 = 9.3, C = Math.cos(YAW * Math.PI / 180), S = Math.sin(YAW * Math.PI / 180), U = p => p[0] * C + p[2] * S + U0;

const bone = solid(['#ab9d96', '#98877f', '#85736c', '#6c5c57'], { y: [32, 39], start: 0.6, paint: [mottle3(0.35, 3, 2), fade3('#a0a798', { at: p => U(p), from: 9.5, to: 6.5, amount: 0.5 })] });
const horn = solid(['#a3a497', '#96908a', '#867672', '#725f5a'], { y: [30, 39], start: 0.2, grad: 2.6, paint: topLight(-0.9) });
const black = solid(['#17100f', '#0d0909']), eye = solid(['#fff79a', '#f4e65a'], { glow: true });
const hood = solid(['#7a3335', '#62282b', '#4c1f22', '#381719'], { y: [29, 35], start: 0.5, paint: [mottle3(0.5, 2, 3), stripe3('#2a1013', { at: p => p[1] - p[0] * 0.3, period: 1.9, width: 0.5, amount: 0.5 })] });
const seam = (p, n) => (Math.abs(p[1] - 26) < 0.5 || (n[2] < -0.5 && Math.abs(p[0] + 0.8) < 0.5) ? { color: '#3a1b1c', t: 0.35 } : 0);
const leather = solid(['#aa5257', '#91444a', '#78383c', '#602c30', '#482225'], { y: [21, 32], start: 0.5, paint: [mottle3(0.2, 5, 5), fade3('#3b2020', { at: p => U(p), from: 10.5, to: 16, amount: 0.6 }), seam] });
const tiles = solid(['#ab5643', '#9b493a', '#893d35', '#73302f'], { y: [12, 21], start: 0.4, grad: 1.6, paint: [mottle3(0.2, 4, 7), fade3('#65252f', { at: p => U(p), from: 8.5, to: 15, amount: 0.9 })] });
const dark = solid(['#4d2526', '#3e1d1e', '#301617'], { y: [8, 15], paint: mottle3(0.5, 4, 2) });
const guard = solid(['#6d5352', '#5c4544', '#4d3938', '#3f2f2e'], { y: [25, 33], start: 0.5, paint: [mottle3(0.45, 4, 3), topLight(0.3)] });
const knee = solid(['#7a6160', '#675150', '#554342'], { y: [7, 13], paint: mottle3(0.5, 3, 3) }), brace = solid(['#7c6262', '#665050', '#513f3f'], { y: [16, 20] });
const rim = solid(['#a65a4c', '#924f43', '#7a433a'], { y: [7, 33], paint: mottle3(0.3, 3, 6) }), stud = solid(['#c3c7b4', '#a5a294', '#877b72'], { y: [7, 20] });
const wrap = solid(['#a8928a', '#9a857e', '#8a7772', '#7a6761'], { y: [0, 30], start: 0.3, paint: mottle3(0.15, 4, 4) });
// the turns of the bandage: faint lines that run on round the limb
const turn = (x, y) => (y === 0 ? { color: '#6a5652', t: 0.4 } : null), wound = { detail: { north: turn, south: turn, east: turn, west: turn } };
const fist = solid(['#c39592', '#aa7e7d', '#8c6564'], { y: [12, 17], start: 0.5, paint: mottle3(0.4, 3, 2) }), hair = solid(['#241a1b', '#171011', '#0d0909'], { y: [23, 33], paint: stripe3('#3b2c2d', { at: p => p[1], period: 1.9, width: 0.5, amount: 0.7 }) });
const nail = solid(['#7a5656', '#6c4b4b']);
const stud2 = solid(['#8d7472', '#735c5b'], { y: [8, 12] });

const m = model();
/** A bar w pixels thick that ends exactly in b. */
const point = (n, parent, a, b, inflate, mat, ref) => { const d = norm(sub(b, a)), k = Math.ceil(len(sub(b, a)) - 2 * inflate - 0.2), e = add(b, scl(d, -inflate)); return m.bar(n, parent, sub(e, scl(d, k)), e, [1, 1], mat, { inflate, ref }); };
/** A horn: one smooth rod that thins out to its point. */
const curl = (n, parent, pts, w, mat = horn) => m.taper(n, parent, pts, w, 0.3, mat, { parts: 9 });
/** A flat strip whose outer side lies on the line a-b: n = outward, w may be a fraction; pin: it starts exactly at a. */
const strip = (name, parent, a, b, n, w, mat, pin, extra = {}, over = 0.15) => {
  const W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), d = norm(sub(b, a)), N = Math.max(1, Math.round(len(sub(b, a)) + over * 2 - 2 * g)), z = norm(sub(n, scl(d, dot(n, d)))), c = add(scl(add(a, b), 0.5), scl(z, -0.5 - g)), h = pin ? (N + 2 * g - len(sub(b, a))) / 2 : 0;
  return m.bar(name, parent, add(c, scl(d, h - N / 2)), add(c, scl(d, h + N / 2)), [W, 1], mat, { ref: z, inflate: g, ...extra });
};
/** A round shell of strips from an oval base (half axes rx, rz round c) to a top; prof: [share of the radius, share of the height]; soft < 1 squares the oval. */
const shell = (name, parent, c, [rx, rz], top, prof, angles, step, mat, soft = 1, cover = 1, extra) => {
  const sq = v => Math.sign(v) * Math.abs(v) ** soft, at = (g, [r, h]) => [c[0] + (top[0] - c[0]) * h + sq(Math.sin(g * Math.PI / 180)) * rx * r, c[1] + (top[1] - c[1]) * h, c[2] + (top[2] - c[2]) * h - sq(Math.cos(g * Math.PI / 180)) * rz * r];
  angles.forEach((g, j) => { for (let i = 0; i + 1 < prof.length; i++) {
    const a = at(g, prof[i]), b = at(g, prof[i + 1]), up = prof[i + 1][0] > prof[i][0], low = prof[i].map((v, k) => v * (up ? 0.4 : 0.6) + prof[i + 1][k] * (up ? 0.6 : 0.4)), side = sub(at(g + step / 2, low), at(g - step / 2, low)), out = [sq(Math.sin(g * Math.PI / 180)), 0, -sq(Math.cos(g * Math.PI / 180))];
    let n = cross(side, sub(b, a)); if (dot(n, out) < 0) n = scl(n, -1);
    strip(name + '_' + j + '_' + i, parent, a, b, n, len(side) * cover, mat, i === 0, extra);
  } });
};
const round = (n, from = 0) => Array.from({ length: n }, (_, i) => from + i * 360 / n);
/** A rounded lump turned about its middle, with everything that hangs on it. */
const tipped = (n, parent, c, size, rot, mat, o) => { m.ball(n, parent, c, size, mat, o); m.map[n].bone.rot = rot; };
m.joint('body', null, [0, 14, 0]);
// the barrel, leaning in at the waist
m.ball('chest', 'body', [0, 27.9, 0], [12, 7, 8], leather, { cut: 2 }); m.box('body', [-5, 25.4, -3], [10, 5, 6], leather);
shell('barrel', 'body', [0, 21, 0], [6, 4.1], [0, 26.2, 0], [[0.8, 0], [0.95, 0.5], [1, 1]], round(12), 30, leather, 0.7); m.box('body', [-4, 21.1, -2.5], [8, 5, 5], leather);
m.bar('slope_l', 'body', [-1.5, 31.2, 0.3], [-5, 29.4, 0.3], [6, 2], leather, { ref: [0, 1, 0] }); m.bar('slope_r', 'body', [1.5, 31.2, 0.3], [5, 29.4, 0.3], [6, 2], leather, { ref: [0, 1, 0] });
// the quilted skirt: three rows of twelve flat tiles; each has a thin seam along its lower edge and one side
const sewn = (x, y, w, h) => (y === h - 1 ? { color: '#4c2324', t: 0.42 } : x === 0 ? { color: '#4c2324', t: 0.36 } : null);
shell('tile', 'body', [0, 12.9, 0], [7.4, 5.9], [0, 21.5, 0], [[1, 0], [0.876, 0.3], [0.748, 0.63], [0.63, 1]], round(12), 30, tiles, 1, 1.06, { detail: { south: sewn } });
m.box('body', [-4, 13.5, -3], [8, 4, 6], tiles, { inflate: -0.1 }); m.box('body', [-3, 17.4, -2.5], [6, 4, 5], tiles);
// braid
m.chain('braid', 'body', [[3.4, 32.4, -2.6], [3.2, 30, -4.4], [2.7, 26.6, -4.6], [2.6, 23.4, -4.4]], [1], hair, { over: 0.3 });

m.joint('head', 'body', [0, 31, -0.6]);
m.box('head', [-2.5, 29.6, -1.8], [5, 5, 4], hood); m.box('head', [-3, 29.6, -2], [6, 4, 4], hood); m.tilt('scarf', 'head', [0, 30.2, -1.2], [6, 2, 4], [12, 0, 0], hood);
// the scarf in front falls in a V, the black of the face runs down into it
for (const s of [-1, 1]) m.bar('scarf' + s, 'head', [s * 2.9, 31.6, -2.6], [0, 29.4, -3.9], [2, 2], hood, { ref: [0, 0.5, 1], over: 0.4 });
m.box('head', [-1.5, 31.15, -3.55], [3, 3, 2], black, { inflate: 0.04 }); m.box('head', [-1.5, 33.9, -3.6], [3, 1, 2], bone); m.tilt('face_pt', 'head', [0, 31.4, -3.4], [2, 2, 1], [0, 0, 45], black, { inflate: 0.05 });
// the helmet: a pointed egg - a round band, on it a steep cap with flat sides, one rib from the brow over the front to the tip
m.box('head', [-2, 33, -2.7], [4, 1, 4], bone); m.box('head', [-1.5, 33.6, -3.2], [3, 2, 4], bone); m.box('head', [-1, 35.5, -2.2], [2, 2, 2], bone, { inflate: -0.1 });
shell('egg', 'head', [0, 33.9, -1], [2.1, 2.65], [0, 38.7, -0.9], [[1, 0], [0.93, 0.3], [0.64, 0.68], [0.1, 1]], round(8), 45, bone, 0.8);
m.taper('rib', 'head', [[0, 33.8, -3.6], [0, 35.4, -3.4], [0, 37.2, -2.6], [0, 38.8, -1]], 0.6, 0.4, bone, { parts: 5 });
// brow: a V between two eye holes, flush with the egg; cheek pieces running down beside the face
for (const s of [-1, 1]) {
  m.bar('brow' + s, 'head', [0, 33.7, -3.3], [s * 1.8, 35.1, -2.9], [1, 1], bone, { over: 0.2 });
  m.bar('cheek' + s, 'head', [s * 1.9, 35, -2.8], [s * 1.6, 32.3, -3.1], [1, 2], bone, { ref: [0, 0, 1], inflate: -0.08 });
  m.box('head', [s * 0.8 - 0.5, 32.8, -4.12], [1, 1, 1], eye, { inflate: -0.32 });
  // the horns: slim, out of the cheek, close along the egg and only then out and back
  m.taper('horn' + s, 'head', [[s * 2.1, 32.7, -2.4], [s * 2.5, 34.3, -2], [s * 2.4, 36.2, -1.3], [s * 2.95, 38.9, -0.4]], [1.2, 1.4], 0.3, horn, { parts: 7, ease: 1.3 });
}

const arm = (n, sh, el, wr, hand, big) => {
  const s = Math.sign(sh[0]);
  m.joint(n, 'body', sh);
  m.taper(n + '_up', n, [sh, el], [big ? 5 : 4.4, 4.6], [4, 4], wrap, { parts: 3, ...wound }); m.taper(n + '_low', n, [[el[0], el[1] + 0.7, el[2]], wr], [4, 4], [3.6, 3.6], wrap, { parts: 3, ...wound });
  const b = [wr[0], wr[1] - 0.8, wr[2]];
  m.bar(n + '_brace', n, [b[0], b[1] + 1.4, b[2]], [b[0], b[1] - 1.4, b[2]], [5, 5], brace);
  for (const [i, x, y, z] of [[0, 0, 0.7, -1], [1, 0.75, -0.6, -1], [2, -0.75, -0.6, -1], [3, 1, 0.5, 0], [4, -1, 0.5, 0], [5, 0, 0.6, 1]]) m.taper(n + '_stud' + i, n, [[b[0] + x * 2.3, b[1] + y, b[2] + z * 2.3], [b[0] + x * 3.9, b[1] + y + 0.5, b[2] + z * 3.9]], 1.1, 0.3, stud, { parts: 2 });
  m.box(n, [hand[0] - 2, hand[1] - 2, hand[2] - 2.5], [4, 4, 5], fist); m.box(n, [hand[0] - 2.5, hand[1] - 1.5, hand[2] - 2], [5, 3, 4], fist); m.box(n, [hand[0] - s * 1.6 - 1, hand[1] - 0.6, hand[2] - 3], [2, 2, 1], fist);
  m.box(n, [hand[0] - 2, hand[1] - 2.6, hand[2] - 1.8], [4, 1, 3], fist); for (const x of [-1, 0, 1]) m.bar(n + '_finger' + (x + 1), n, [hand[0] + x, hand[1] + 0.7, hand[2] - 2.42], [hand[0] + x, hand[1] - 1.9, hand[2] - 2.42], [1, 1], nail, { inflate: -0.4, over: 0.4 });
  const hoop = (pts, end) => [-1, 1].forEach(k => { for (let i = 0; i + 1 < pts.length; i++) m.bar(n + '_rim' + (k < 0 ? 'f' : 'b') + i, n, [pts[i][0], pts[i][1], k * pts[i][2]], [pts[i + 1][0], pts[i + 1][1], k * pts[i + 1][2]], [1, 1], rim, { over: 0.35, ref: [0, 0, 1] }); if (k > 0) m.bar(n + '_rim_o', n, [end[0], end[1], -end[2]], end, [1, 1], rim, { over: 0.3 }); });
  if (big) {
    // one round shell that faces the front; its thick rim runs from the top down the inner side, round the bottom and out along the lower edge
    tipped(n + '_guard', n, [7.2, 29.2, 0], [7, 6, 9], [0, 0, -20], guard, { cut: 2 });
    hoop([[6, 32.6, 0], [6.2, 32.4, 3.2], [4.4, 31.3, 4.4], [3.9, 29.4, 4.5], [4.6, 27.1, 4.5], [6.6, 26.1, 4.5], [8.7, 27.2, 4.4], [10.7, 29.4, 3.6]], [10.7, 29.4, 3.6]);
    curl(n + '_h1', n, [[7.3, 29.8, -3.8], [7.8, 32.1, -4.7], [7.1, 34.4, -4.4]], 2.3);
    curl(n + '_h2', n, [[8.8, 30.8, 0.6], [9.6, 32.5, 0.7], [9.3, 34.3, 0.2]], 2.1);
  } else {
    tipped(n + '_guard', n, [-5.5, 29.4, 0.3], [5, 4, 6], [0, 0, 18], guard, { cut: 1, flat: 'down' });
    hoop([[-4.2, 31.8, 0], [-3.6, 31, 2.8], [-3.3, 29.4, 3.6], [-4.2, 27.3, 3.7], [-5.8, 27.6, 3.6], [-7.1, 28.4, 3.4]], [-7.1, 28.4, 3.4]);
    curl(n + '_h1', n, [[-5.7, 30, -1.6], [-6.3, 31.4, -2.1], [-5.6, 33, -1.9]], 1.8);
    curl(n + '_h2', n, [[-4.6, 30.8, 1.4], [-5.2, 32.6, 1.7], [-4.4, 34.5, 1.3]], 1.8);
  }
};
arm('arm_r', [7.2, 28.6, 0], [10.1, 23.2, 0.6], [10.5, 18.6, 0], [10.4, 14.4, -0.4], true);
arm('arm_l', [-5.4, 28.4, 0.6], [-6.6, 23.2, 1], [-7.2, 18.8, 0.4], [-7.4, 15, 0.2], false);

const leg = (n, hip, kn, ankle, toe) => {
  const s = Math.sign(hip[0]);
  m.joint(n, 'body', hip);
  m.bar(n + '_thigh', n, hip, [kn[0], kn[1] - 0.8, kn[2]], [5, 5], dark, { over: 0.4 }); m.taper(n + '_shin', n, [kn, ankle], [4.2, 4.2], [3.2, 3.4], wrap, { parts: 4, ...wound });
  m.box(n, [ankle[0] - 1.5, 0, ankle[2] - 1.6], [3, 3, 3], wrap);
  // knee guard: a shell over the front and the outer side, high in the middle, falling to the inner side; the back is open
  const [x, y, z] = [kn[0] + s * 0.2, kn[1], kn[2] - 2.9], o = s * 2.9;
  m.box(n, [x - 3, y - 2, z - 0.5], [6, 2, 1], knee, { inflate: -0.1 }); m.tilt(n + '_knee', n, [x + s * 0.2, y, z], [3, 3, 1], [0, 0, 45], knee, { inflate: -0.05 });
  m.box(n, [x + o - 0.5, y - 2, z], [1, 3, 5], knee, { inflate: -0.1 });
  m.bar(n + '_hem', n, [x - s * 2.9, y - 2.3, z - 0.15], [x + o, y - 1.9, z - 0.15], [1, 1], rim, { inflate: -0.14, over: 0.3 }); m.bar(n + '_hem2', n, [x + o + s * 0.15, y - 1.9, z], [x + o + s * 0.15, y - 1.9, z + 4.6], [1, 1], rim, { inflate: -0.14 });
  m.bar(n + '_trim_t', n, [x - s * 0.7, y + 1.75, z - 0.15], [x + s * 1, y + 1.9, z - 0.15], [1, 1], rim, { inflate: -0.14, over: 0.25, ref: [0, 0, 1] }); m.bar(n + '_trim_i', n, [x - s * 0.7, y + 1.75, z - 0.15], [x - s * 2.9, y - 0.5, z - 0.15], [1, 1], rim, { inflate: -0.14, over: 0.3, ref: [0, 0, 1] }); m.bar(n + '_trim_o', n, [x + s * 1, y + 1.9, z - 0.15], [x + o, y + 0.8, z - 0.15], [1, 1], rim, { inflate: -0.14, over: 0.3, ref: [0, 0, 1] });
  m.bar(n + '_side', n, [x + o + s * 0.15, y + 0.9, z], [x + o + s * 0.15, y + 0.7, z + 4.6], [1, 1], rim, { inflate: -0.14 });
  [[-1.7, -1], [0, 0.8], [1.7, -0.8], [0.1, -1]].forEach(([a, b], i) => m.taper(n + '_k' + i, n, [[x + a, y + b, z - 0.3], [x + a, y + b + 0.6, z - 1.8]], 1.1, 0.3, stud2, { parts: 2 }));
  const f = (k, v) => [ankle[0] + (toe[0] - ankle[0]) * k, v, ankle[2] - 1 + (toe[2] - ankle[2] + 1) * k];
  // the foot: a sole, one smooth slope from the instep to the toe, rounded in front
  m.bar(n + '_sole', n, f(-0.1, 0.52), f(0.92, 0.52), [3, 1], wrap, { ref: [0, 1, 0] }); m.bar(n + '_foot', n, f(-0.05, 2.5), f(0.86, 1.15), [3, 2], wrap, { ref: [0, 1, 0], ...wound }); m.bar(n + '_toe', n, f(0.7, 0.85), f(1.03, 0.75), [2, 1], wrap, { ref: [0, 1, 0], inflate: 0.12 });
};
leg('leg_l', [-3.4, 14, 0], [-4.4, 10, 0], [-5, 3, 0.4], [-6.8, 1, -5.6]);
leg('leg_r', [3.4, 14, 0], [5.5, 10, 0], [8.4, 3, 0.6], [12.6, 1, -2]);

module.exports = { brute_raider: m.done() };
