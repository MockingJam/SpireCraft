// Vantom (Act 1 boss, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 61 px tall, 52 px long (a side
// view, it looks to the left):
//   * a creature of black ink: one huge lumpy mass like a drooping tree crown (length 1..30, height 22..44), its front running
//     down in thick drops almost to the ground;
//   * about twenty glowing cream eyes of every size all over it, the big ones with a thin tan edge: a big round one and an oval on the side,
//     a slanted pair on the brow, one very tall one (8 px) down the front drop;
//   * the mass stands on a thin twisted stem that splits into two legs, each growing out of its own mound in a wide ink puddle;
//   * from the stem one very long thin tail: straight back, then up in a big loop behind it and forward over the head;
//   * the tail ends in a big pale green blade (22 px) with an orange edge, forked at its root, pointing forward;
//   * tiny red, blue and amber sparks and faint grey highlights in the black.
// Bones the animation moves: body, head (the mass), tail, tail_1, tent_0..5 (the hanging drops). The legs are one with the
// puddle and do not walk: it glides.
const { model, solid, spot3, fade3, mottle3, dot, sub, add, scl, norm } = require('../sculpt');

const Z = x => x - 22;   // x of the art -> z of the model (front = small)
const sparks = [spot3('#a8322a', { cell: 7, r: 0.5, seed: 3, chance: 0.35, soft: 0.5 }), spot3('#3a5ec8', { cell: 7, r: 0.5, seed: 21, chance: 0.35, soft: 0.5 }), spot3('#c88a2a', { cell: 8, r: 0.5, seed: 47, chance: 0.4, soft: 0.5 })];
// a soft grey sheen on what looks up, as the art has on the lumps
const sheen = (p, n) => (n[1] > 0.4 ? { color: '#262724', t: 0.35 } : 0);
const ink = solid(['#191a18', '#11110f', '#0b0b0a', '#080807'], { y: [0, 45], grad: 1.6, start: 0.5, paint: [mottle3(0.8, 5, 4), sheen, ...sparks] });
const pool = solid(['#1c1d1a', '#121210', '#0b0b0a'], { y: [0, 14], grad: 1.4, start: 0.6, paint: [mottle3(0.8, 5, 7), sheen, ...sparks] });
const rope = solid(['#171816', '#10100f', '#0a0a09'], { y: [17, 58], grad: 1, start: 0.6, paint: [mottle3(0.8, 4, 9), ...sparks, fade3('#6f7a50', { at: p => p[2] * -1 + p[1] * 0.2, from: -10.5, to: -5, where: p => p[1] > 52 })] });
const steel = solid(['#c6d299', '#bbc48f', '#a9b47e'], { y: [55, 61.5], grad: 1.2, start: 0.4, paint: [mottle3(0.4, 5), fade3('#6f7a50', { at: p => p[2] - (p[1] - 58.5) * 1.6, from: -5, to: 11, amount: 0.95 })] });
const eyeM = solid(['#e8f7b5', '#dff0a6'], { y: [0, 60], grad: 0.6, glow: true });

const m = model();
m.joint('body', null, [0, 14, 0]);

// ---- lumps, remembered so that the eyes can be laid on their skin
const lumps = [];
function lump(name, parent, c, s, mat, cut, flat) {
  const k = lumps.length + 1;
  c = [c[0] + (k * 0.383) % 0.5 - 0.25, c[1] + (k * 0.237) % 0.5 - 0.25, c[2] + (k * 0.319) % 0.5 - 0.25];   // no two lumps share a plane
  m.ball(name, parent, c, s, mat, { cut, flat });
  lumps.push({ c, h: s.map(v => v / 2), n: cut });
}
/** a small lump: three boxes crossing */
function knob(name, parent, c, [w, h, d], mat) {
  m.joint(name, parent, c);
  for (const [a, b, e] of [[w, h - 2, d - 2], [w - 2, h, d - 2], [w - 2, h - 2, d]]) m.box(name, [c[0] - a / 2, c[1] - b / 2, c[2] - e / 2], [a, b, e], mat);
  lumps.push({ c, h: [w / 2, h / 2, d / 2], n: 1 });
}
/** how far out the skin is at a point of the side plane: axis 0 = the sides, 2 = the front; gives the distance and the slope */
function skin(axis, s, u, v) {
  const o = axis === 0 ? 2 : 0;
  let best = null;
  for (const { c, h, n } of lumps) {
    const a = Math.abs(u - c[o]), b = Math.abs(v - c[1]);
    if (a > h[o] || b > h[1] || a + b > h[o] + h[1] - n) continue;
    const cand = [[h[axis], 0, 0], [h[axis] + h[1] - n - b, 0, Math.sign(v - c[1])], [h[axis] + h[o] - n - a, Math.sign(u - c[o]), 0]].sort((p, q) => p[0] - q[0])[0];
    const at = s * c[axis] + cand[0];
    if (!best || at > best[0]) best = [at, cand[1], cand[2]];
  }
  return best;
}
let eyes = 0;
const TAN = Object.fromEntries(['south', 'east', 'west', 'up', 'down'].map(f => [f, () => '#bd8d50']));
/**
 * An eye: a cream plate that stands a quarter pixel off the skin at c, n = the way it looks. roll > 0 tips its top forward (or
 * to +x on the front). 'round': four crossing bars, an octagon. rim: the thin tan edge of the big ones, [side, up].
 */
function plate(parent, c, n, w, h, { roll = 0, round = false, rim } = {}) {
  n = norm(n);
  const u0 = norm(sub([0, 1, 0], scl(n, n[1]))), ahead = Math.abs(n[0]) < 0.3 ? [1, 0, 0] : [0, 0, -1], f0 = norm(sub(sub(ahead, scl(n, dot(ahead, n))), scl(u0, dot(ahead, u0)))), r = roll * Math.PI / 180;
  const up = add(scl(u0, Math.cos(r)), scl(f0, Math.sin(r))), front = add(scl(f0, Math.cos(r)), scl(u0, -Math.sin(r))), id = 'eye_' + eyes++;
  const piece = (nm, at, dir, W, H, deep, extra) => { const q = add(at, scl(n, deep)), v = scl(dir, H / 2); m.bar(nm, parent, sub(q, v), add(q, v), [W, 1], eyeM, { ref: n, ...extra }); };
  if (round) for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4; piece(id + '_' + i, c, add(scl(up, Math.cos(g)), scl(front, Math.sin(g))), 2, 4, 0, { inflate: -0.25 }); }
  else piece(id, c, up, w, h, -0.25);
  if (rim) { const side = rim[0] !== 0; piece(id + '_rim', add(c, add(scl(front, rim[0] * (round ? 1.6 : w / 2 - 0.05)), scl(up, rim[1] * (h / 2 - 0.05)))), up, side ? 1 : w - 1, side ? (round ? 2 : h - 2) : 1, round ? -0.33 : -0.27, { detail: TAN }); }
}
/** an eye on a side (s = 1: x > 0, -1: x < 0): art x, y, width, height; x0: how far out, where the skin is not one of the lumps */
function eye(parent, s, ax, y, w, h, roll = 0, x0, o = {}) {
  const k = x0 !== undefined ? [x0, 0, 0] : skin(0, s, Z(ax), y);
  if (!k) return;
  plate(parent, [s * k[0], y, Z(ax)], o.n ? [s, ...o.n] : k[1] ? [s, 0, k[1]] : k[2] ? [s, k[2], 0] : [s, 0, 0], w, h, { roll, ...o });
}
/** an eye on the front: x, y, width, height */
function eyeF(parent, x, y, w, h, o) {
  const k = skin(2, -1, x, y);
  if (k) plate(parent, [x, y, -k[0]], k[1] ? [k[1], 0, -1] : k[2] ? [0, k[2], -1] : [0, 0, -1], w, h, o);
}

// ---- the puddle: flat and thin at its rim, sloping up to the two legs that grow out of it
m.ball('pool_a', 'body', [-1, 1.2, Z(11)], [15, 3, 16], pool, { cut: 1, flat: 'down' }); m.ball('pool_b', 'body', [1, 1.1, Z(27)], [14, 3, 17], pool, { cut: 1, flat: 'down' });
m.tilt('pool_f', 'body', [-1, 0.95, Z(5.6)], [8, 2, 8], [0, 45, 0], pool); m.tilt('pool_g', 'body', [1.5, 0.9, Z(33.4)], [7, 2, 7], [0, 45, 0], pool);
m.tilt('pool_l', 'body', [-8.4, 0.85, Z(13)], [8, 2, 8], [0, 40, 0], pool); m.tilt('pool_r', 'body', [8, 0.8, Z(26)], [8, 2, 8], [0, 52, 0], pool);
const flow = (n, a, b, w) => m.bar(n, 'body', a, b, [w, 3], pool, { ref: [0, 1, 0] });
flow('flow_af', [-1.4, 5.2, Z(11)], [-1, 0.7, Z(1.4)], 9); flow('flow_ab', [-1, 4.4, Z(14.6)], [0, 1.9, Z(20.6)], 9); flow('flow_al', [-4, 4.6, Z(12.6)], [-10.6, 0.4, Z(13)], 9); flow('flow_ar', [1, 4.6, Z(12.6)], [7, 0.6, Z(12.4)], 9);
flow('flow_bb', [1.5, 5, Z(30)], [1.4, 0.7, Z(38)], 8); flow('flow_bf', [1, 4.8, Z(27)], [0, 2, Z(21)], 8); flow('flow_br', [4, 4.8, Z(28.6)], [10.4, 0.4, Z(28)], 9); flow('flow_bl', [-1, 4.8, Z(28.6)], [-6.6, 0.6, Z(28.4)], 9);
// each leg widens evenly to the ground: four leaning bars
const leg = (n, x, zf, zb, zt, yt, spread) => {
  m.bar(n + '_f', 'body', [x, 3.4, Z(zf)], [x, yt, Z(zt - 0.6)], [5, 3], pool, { over: 0.4 }); m.bar(n + '_b', 'body', [x, 3.4, Z(zb)], [x, yt, Z(zt + 0.6)], [5, 3], pool, { over: 0.4 });
  for (const s of [-1, 1]) m.bar(n + (s < 0 ? '_l' : '_r'), 'body', [x + s * spread, 3.4, Z((zf + zb) / 2)], [x + s * 0.8, yt, Z(zt)], [3, 5], pool, { over: 0.4 });
};
leg('leg_a', -1.5, 10, 15.6, 13.9, 12, 3.6); leg('leg_b', 1.5, 26.2, 30.8, 25.2, 14, 3.4);
knob('knob', 'body', [-1.4, 12.3, Z(13.7)], [7, 5, 5], pool); knob('hip_b', 'body', [1.45, 10.2, Z(28)], [7, 5, 5], pool);
m.bar('leg_a2', 'body', [-1.4, 12.4, Z(14)], [-0.3, 17.6, Z(20.6)], [4, 4], pool, { over: 1 }); m.bar('leg_a3', 'body', [-1, 14.6, Z(16.6)], [0, 19.6, Z(21.6)], [3, 5], pool, { over: 0.5 });
m.bar('leg_b2', 'body', [1.3, 11, Z(26.4)], [0, 18, Z(22.8)], [4, 4], pool, { over: 1 });
// ---- the stem
m.bar('stem', 'body', [0, 15.4, Z(21.6)], [0, 25, Z(21.4)], [5, 6], ink, { over: 0.5 }); m.bar('stem_t', 'body', [0, 16, Z(21.8)], [0.4, 24.5, Z(22)], [6, 4], ink, { over: 0.4 });
lumps.push({ c: [0, 20, Z(22)], h: [2.6, 5, 3], n: 0 });
m.joint('tent_5', 'body', [0, 16, Z(22.6)]);
m.bar('drip_s', 'tent_5', [0, 16.4, Z(22.4)], [0.4, 9.4, Z(23.2)], [3, 2], ink); m.box('tent_5', [-0.6, 7.4, Z(23.4) - 1.5], [2, 3, 3], ink);

// ---- the mass
m.joint('head', 'body', [0, 24, 0]);
lump('crown', 'head', [0, 32, Z(18.6)], [22, 20, 20], ink, 6);
lump('top', 'head', [1, 39, Z(21.4)], [14, 11, 11], ink, 4);
lump('top_f', 'head', [-2, 37.4, Z(14.2)], [14, 11, 11], ink, 4);
lump('brow', 'head', [0, 30.6, Z(7.2)], [18, 13, 12], ink, 4);
lump('back', 'head', [0.3, 32.4, Z(25.4)], [17, 13, 9], ink, 3);
knob('back_low', 'head', [3.1, 28.3, Z(27.5)], [9, 7, 5], ink);
lump('cheek_l', 'head', [-9.6, 30, Z(17)], [7, 12, 11], ink, 3); lump('cheek_r', 'head', [9.6, 28.6, Z(15)], [7, 12, 12], ink, 3);
lump('belly', 'head', [0, 23.4, Z(10.6)], [14, 11, 9], ink, 3);
lump('droop', 'head', [3.5, 21, Z(5.4)], [8, 16, 9], ink, 3); lump('droop_l', 'head', [-4.6, 22, Z(5.8)], [8, 13, 8], ink, 3);
// the drops that hang from it
const drop = (n, top, end, w, parent = 'head') => { m.joint(n, parent, top); m.bar(n + '_a', n, [top[0], top[1] + 1, top[2]], end, [w, w], ink); const e = [end[0], end[1] + 0.2, end[2]]; m.box(n, add(e, [-w / 2, -w / 2 - 1, -w / 2]), [w, w + 2, w], ink); m.box(n, add(e, [-w / 2 - 0.5, -w / 2, -w / 2 - 0.5]), [w + 1, w, w + 1], ink); };
drop('tent_0', [2.4, 15, Z(2.8)], [2.2, 12.4, Z(1.9)], 2); drop('tent_1', [4.6, 14.6, Z(4.4)], [4.8, 9.6, Z(3.4)], 2);
drop('tent_2', [-5, 17, Z(5.6)], [-5.2, 13.2, Z(5.2)], 2); drop('tent_3', [-10, 25, Z(17)], [-10.2, 20.6, Z(17.4)], 2);
drop('tent_4', [3.4, 26, Z(27.4)], [3.6, 24.6, Z(27)], 1);
knob('wart', 'head', [5.4, 19.4, Z(10)], [5, 5, 6], ink); m.bar('drip_u', 'head', [2, 23, Z(15)], [2, 19.6, Z(14.8)], [2, 2], ink);

// ---- eyes: the side the art shows, then a like set for the far side and some for the front
const TOP = { rim: [0, 1] }, BACK = { rim: [-1, 0], round: true }, FRONT = { rim: [1, 0] };
for (const s of [1, -1]) {
  const j = s > 0 ? 0 : 1, q = v => v - j * 0.8;
  eye('head', s, 22.4, 33.2, 4, 4, 0, undefined, BACK); eye('head', s, 27.2, 36.3, 2, 2); eye('head', s, q(5.2), 34.3, 4, 2, 24, undefined, TOP); eye('head', s, 5.6, 32, 2, 1, 14);
  eye('head', s, q(16), 41, 3, 1); eye('head', s, 23.2, 43, 1, 1); eye('head', s, 24.4, 40.8, 1, 1); eye('head', s, 28.6, 28, 1, 2); eye('head', s, 27, 26.8, 1, 1);
  eye('body', s, 23.3, 21.4, 2, 3, -20, s > 0 ? 3.35 : 2.85); eye('body', s, 23.4, 18.6, 1, 1, 0, s > 0 ? 3.35 : 2.85); eye('body', s, 13.4, 12.2, 2, 2, 0, 3.5 - s * 1.4); eye('body', s, 28.2, 10.3, 2, 1, -24, 3.5 + s * 1.45); eye('body', s, 29.4, 8.2, 1, 1, 0, 3.7 + s * 1.5, { n: [0.33, 0] });
}
eye('head', 1, 4.4, 18.4, 2, 8, 5, undefined, FRONT); eye('head', -1, 5.4, 20.4, 2, 5, 5, undefined, FRONT); eye('head', 1, 10, 19, 2, 2); eye('head', 1, 11.8, 20.2, 1, 1); eye('head', -1, 16, 27.4, 3, 2); eye('head', 1, 13, 27, 1, 1);
eyeF('head', -4.2, 30.8, 4, 4, { round: true, rim: [1, 0] }); eyeF('head', 5, 29, 2, 3); eyeF('head', 0.6, 33.4, 2, 1); eyeF('head', -4.4, 21.6, 2, 5); eyeF('head', 4.6, 23, 2, 2); eyeF('head', -3.4, 41.4, 2, 1);
// and at the back
plate('head', [-3, 34, Z(29.9)], [0, 0, 1], 4, 4, { round: true }); plate('head', [3.4, 36, Z(29.9)], [0, 0, 1], 2, 1); plate('head', [-1, 29.8, Z(29.9)], [0, 0, 1], 1, 2);

// ---- the tail: back, round and up, forward over the head
const loop = [[0, 19.6, Z(22.6)], [0, 19.5, Z(30)], [0.3, 19.6, Z(36)], [0.6, 21.8, Z(41)], [0.8, 27, Z(44.6)], [0.8, 33, Z(46.8)], [0.6, 39, Z(49.3)], [0.4, 44.6, Z(50.2)], [0.2, 49.6, Z(48.8)], [0, 53.8, Z(45)], [0, 56.6, Z(41)], [0, 58.4, Z(37)]];
const bends = m.chain('tail', 'body', loop, [4, 4, 4, 5, 5, 4, 4, 4, 4, [3, 4], [2, 3]], rope, { ref: [1, 0, 0] });
// eyes on the tail, on both flanks of the piece they sit on
for (const [i, ax, y, w, h, roll] of [[1, 29.6, 21, 1, 1, 0], [2, 35.8, 19, 1, 1, 0], [4, 43.8, 28.2, 2, 1, 30], [4, 45, 27.6, 1, 1, 0], [6, 48.2, 37.7, 1, 2, -20], [8, 48.2, 46.7, 1, 2, 0], [9, 46.6, 52.8, 1, 1, 0], [10, 41.4, 54.4, 1, 2, 40]])
  for (const s of [1, -1]) eye(bends[i], s, ax, y, w, h, roll, (i === 4 ? 2.6 : i === 10 ? 1.2 : i === 9 ? 1.7 : 2.1) + 0.1 + s * loop[i][0]);

// ---- the blade
const tip = bends[bends.length - 1];
// one crescent: [art x, top line, bottom line], a bar between every two of them, as deep as the blade is there; the orange back
// is a thin strip sunk into its top, the keen edge one sunk into its lower side
const line = [[34, 60.8, 55.5], [31, 61, 56.2], [28, 61, 56.6], [25, 60.8, 56.8], [22.4, 60.1, 57], [20, 59.2, 57], [17.6, 58, 56.9], [15, 56.8, 56.2]];
const flame = solid(['#c98f52', '#b98548'], { y: [55, 62] }), keen = solid(['#d6e5a2', '#c4d48e'], { y: [55, 62] });
line.slice(1).forEach((b, i) => {
  const a = line[i], mid = l => [0, (l[1] + l[2]) / 2, Z(l[0])], d = [5, 5, 4, 4, 3, 2, 1][i], ridge = (x, y, w) => (w > 4 && x === 2 ? '#c9d798' : null), strip = (n, k, mat, up) => m.bar(n + i, tip, [0, a[k] + up, Z(a[0])], [0, b[k] + up, Z(b[0])], [1, 1], mat, { over: 0.3, ref: [0, 1, 0], inflate: i < 4 ? 0 : -0.07 });
  m.bar('blade' + i, tip, mid(a), mid(b), [i < 4 ? 2 : 1, d], steel, { over: 0.35, ref: [0, 1, 0], detail: { east: ridge, west: ridge } });
  strip('back_edge', 1, flame, -0.1); if (i < 5) strip('front_edge', 2, keen, 0.12);
});
m.bar('tang', tip, [0, 58.6, Z(33)], [0, 58.5, Z(37.4)], [2, 3], steel); m.bar('fork_a', tip, [0, 60, Z(33.4)], [0, 60.4, Z(38)], [1, 1], flame); m.bar('fork_b', tip, [0, 56.7, Z(33)], [0, 55.1, Z(35)], [1, 1], keen, { over: 0.2 });

// ---- the lumps lie deep in one another: leave out the boxes nobody can see
const root = n => { for (; n; n = m.map[n].parent) if (/^(body|head|tent_\d|tail)$/.test(n)) return n; };
const solidBoxes = m.bones.flatMap(b => b.cubes.filter(c => !c.mask && !c.size.includes(0)).map(c => { const e = m.map[b.name], half = scl(c.size, 0.5), A = [0, 1, 2].map(i => e.Q.map(r => r[i])), lo = add(sub(c.from, b.pivot), half); return { b, c, A, half, root: root(b.name), at: add(e.P, [0, 1, 2].map(k => lo[0] * A[0][k] + lo[1] * A[1][k] + lo[2] * A[2][k])), bulk: c.size[0] * c.size[1] * c.size[2] }; })).sort((p, q) => p.bulk - q.bulk);
for (const q of solidBoxes) {
  const others = solidBoxes.filter(o => o !== q && !o.gone && o.root === q.root), inside = p => others.some(o => { const d = sub(p, o.at); return o.A.every((a, i) => Math.abs(dot(a, d)) <= o.half[i] + 0.12); });
  let hidden = true;
  for (let f = 0; f < 3 && hidden; f++) for (const s of [-1, 1]) for (let i = 0; i <= 6 && hidden; i++) for (let j = 0; j <= 6 && hidden; j++) {
    const k = [0, 0, 0]; k[f] = s; k[(f + 1) % 3] = i / 3 - 1; k[(f + 2) % 3] = j / 3 - 1;
    hidden = inside([0, 1, 2].map(x => q.at[x] + q.A.reduce((t, a, n) => t + a[x] * k[n] * q.half[n], 0)));
  }
  if (hidden) { q.gone = true; q.b.cubes.splice(q.b.cubes.indexOf(q.c), 1); }
}

module.exports = { vantom: m.done() };
