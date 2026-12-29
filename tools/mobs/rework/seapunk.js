// Seapunk (Act 1, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 29 px tall, 31 px wide; the art
// shows it from the front, turned about 20 degrees to its right:
//   * a shaggy round mound of seaweed (12.5 wide, 4-14.4 high): wavy ropes hanging from the crown all around, two greens side
//     by side, their tips pale mint, some lifting off at the sides;
//   * one huge open mouth across the front (8 wide, 6.5-11.3), rust red at the edge, almost black deep inside; a fringe of
//     tapering strands hangs over it, one long one in the middle; a teal tongue at the bottom, a low kelp lip below;
//   * eight very long thin stalks, lime at the root and sea green at the end, arching out in a wide fan up to 29, each with a
//     plump emerald bud that runs out in a needle point, a lime streak on it; no eyes;
//   * it stands on two thick legs of twisted strands; each foot is two long flat pointed mint leaves.
// Bones the animation moves (SpireMobModel.seapunk): body, stalk_0 .. stalk_7.
const { model, solid, fade3, mottle3, stripe3, sub, add, scl, cross, norm, len } = require('../sculpt');

const YAW = 20 * Math.PI / 180, P = (u, y, z = 0) => [((u - 11.4) - Math.sin(YAW) * z) / Math.cos(YAW), y, z];   // a point of the art, at depth z
const m = model();
/** A round skin of plain slabs, no pixel-cut edges; each slab gets its exact width through `inflate`. Only the outer faces are drawn. */
function shell(name, parent, rings, n, mat, { over = 0.1, skip } = {}) {
  const h = Math.PI / n;
  for (let s = 0; s + 1 < rings.length; s++) for (let k = 0; k < n; k++) {
    if (skip && skip(s, k)) continue;
    const g = 2 * h * k, a = rings[s](g), b = rings[s + 1](g), [ta, tb] = [rings[s], rings[s + 1]].map(r => scl(sub(r(g + h), r(g - h)), 1 / Math.cos(h))), la = len(ta), lb = len(tb);
    const W = Math.max(la, lb), w = Math.max(1, Math.round(W)), inflate = +((W - w) / 2).toFixed(3), out = norm(cross(sub(b, a), la > lb ? ta : tb)), off = scl(out, -0.5 - inflate);
    m.bar(`${name}_${s}_${k}`, parent, add(a, off), add(b, off), [w, 1], mat, { ref: out, over: over - inflate, inflate, mask: f => f === 'south' });
  }
}
const Rz = 0.92, O = (y, r) => g => [Math.cos(g) * r, y, Math.sin(g) * r * Rz];

// ---- colours
const ropes = stripe3('#508351', { at: p => Math.atan2(p[0], -p[2]) * 6 + Math.sin(p[1] * 0.8) * 0.7, period: 2.1, width: 0.45, soft: 0.6, amount: 0.75 });
const under = solid(['#8ccb5c', '#79b95a', '#70ab54', '#669d4c'], { y: [3, 15], grad: 1.2, start: 0.6, paint: [ropes, mottle3(0.6, 3, 5)] });
const LIGHT = ['#aeea7a', '#9cdd6a', '#8cd05f', '#7abd53'], DEEP = ['#8ccc68', '#7cbc5c', '#6cac50', '#5c9a46'];
/** A strand that hangs down to y0: two greens, mint in its last bit. */
const strandMat = (deep, y0, tint = 1.6) => solid(deep ? DEEP : LIGHT, { y: [2, 15], grad: 1.0, start: 0.5, paint: [mottle3(0.5, 3, deep ? 8 : 7), ...(tint ? [fade3('#9be4b4', { at: p => p[1], from: y0 + tint, to: y0 + 0.2, amount: 0.95 })] : [])] });
/** A box that ends exactly at B and reaches back about to A. */
const beam = (name, parent, A, B, w, inflate, mat, ref) => { const L = len(sub(B, A)), e = norm(sub(B, A)), n = Math.max(1, Math.round(L - 2 * inflate)), b = sub(B, scl(e, inflate)); return m.bar(name, parent, sub(b, scl(e, n)), b, w, mat, { ref, inflate }); };
const maw = solid(['#8a3e30', '#6a2f25'], { grad: 0, start: 0.4, paint: p => { const t = Math.hypot((p[0] - 0.9) / 4.4, (p[1] - 8.9) / 3.5); return { color: '#33241a', t: Math.max(0, Math.min(1, 1.35 - t * 1.15 + (p[2] + 2.2) * 0.12)) }; } });
const tongue = solid(['#58b0a0', '#469a8c', '#398275'], { y: [5, 8], grad: 1, start: 0.2, paint: mottle3(0.6, 2, 3) });
const stem = solid(['#a2e268', '#92d65c'], { grad: 0.6, start: 0.2, paint: fade3('#5cc478', { at: p => Math.hypot(p[0], p[1] - 8), from: 8, to: 14, amount: 0.95 }) });
const bud = solid(['#6cd592', '#5cc681', '#4fb674', '#44a368'], { grad: 0.5, start: 0.7, paint: mottle3(0.7, 2, 5) }), streak = solid(['#a4e268', '#8ed45c'], { grad: 0.4, start: 0.3 });
const leg = i => solid(i ? DEEP : LIGHT, { y: [0, 6], grad: 1.0, start: 0.5, paint: mottle3(0.6, 2, 4 + i) });

// ---- the mound; the front three panels are open: the mouth
m.joint('body', null, [0, 5.5, 0]);
shell('mound', 'body', [O(4.4, 3.8), O(5.8, 5.1), O(11.7, 5.2), O(13.2, 3.4), O(13.9, 1.2)], 12, under, { skip: (s, k) => s === 1 && (k === 8 || k === 9 || k === 10) });
m.box('body', [-1.5, 12.9, -1.5], [3, 1, 3], under);
m.box('body', [-3.5, 4.4, -3.2], [7, 1, 6], under);
// the hollow: a dark wall deep inside, walls running back from the opening, a roof and a floor
m.box('body', [-4.5, 5.3, -1.6], [9, 7, 3], maw);
for (const s of [-1, 1]) m.bar('wall' + (s < 0 ? 'a' : 'b'), 'body', [s * 4.0, 8.5, -3.4], [s * 3.9, 8.5, -1], [1, 6], maw, { ref: [0, 1, 0] });
m.box('body', [-2.5, 11.3, -3.8], [5, 1, 3], maw); m.box('body', [-3.5, 4.8, -4], [7, 1, 3], maw);
m.tilt('tongue', 'body', [0.9, 6.15, -3.0], [6, 1, 3], [-8, 0, 0], tongue); m.tilt('tongue_b', 'body', [1.3, 6.6, -2.4], [4, 1, 3], [-8, 0, 0], tongue);

// ---- wavy ropes: from the crown over the shoulder and down, their angle swinging from side to side, the last piece lifting off
const at = (a, r, y) => [Math.sin(a * Math.PI / 180) * r, y, -Math.cos(a * Math.PI / 180) * r * Rz];
let sn = 0;
/** a: its angle (0 = front) at the shoulder, low = height of the tip, out = how far the tip stands off, w = 1 or 2 pixels. */
function rope(a, low, out, w = 1, shift = 0) {
  const i = sn++, q = i % 2 ? 1 : -1, sw = 8.5 * q, r = 5.75 + (i % 3) * 0.2, mid = (10.6 + low) / 2;
  const pts = [at(a - shift - sw * 2, 1.5, 14.0), at(a - shift * 0.4 + sw, 4.3, 12.7), at(a - sw, r, 10.4), at(a + sw * 0.9, r + 0.25 + out * 0.3, mid), at(a - sw * 0.5, r + out, low)];
  const M = strandMat(i % 2, low, out > 1 ? 2.6 : 1.5);
  m.chain('rope' + i, 'body', pts.slice(0, 4), [[w, 1]], M, { ref: at(a, 1, 0.3), over: 0.3 });
  m.bar('rope_t' + i, 'body', pts[3], add(pts[3], scl(sub(pts[4], pts[3]), 0.62)), [w, 1], M, { ref: at(a, 1, 0.2), over: 0.25, inflate: -0.08 });
  m.bar('rope_u' + i, 'body', add(pts[3], scl(sub(pts[4], pts[3]), 0.5)), pts[4], [1, 1], M, { ref: at(a, 1, 0.2), over: 0.1, inflate: -0.27 });
}
for (const [a, low, out, w, shift] of [[-50, 4.8, 0.2, 1, 10], [-61, 4.4, 0.8, 1, 8], [-73, 4.6, 2.6, 2, 6], [-85, 5.4, 0.8, 1, 0], [-96, 4.6, 2.9, 1, 0], [-109, 3.8, 0.6, 2, 0], [-122, 6.0, 2.6, 1, 0], [-135, 3.4, 0.5, 1, 0], [-148, 4.2, 1.4, 1, 0], [-161, 3.2, 0.6, 2, 0], [-174, 4.4, 1.3, 1, 0],
  [173, 3.4, 0.5, 1, 0], [160, 4.4, 1.5, 1, 0], [147, 3.4, 0.5, 2, 0], [134, 4.4, 1.2, 1, 0], [121, 5.8, 2.7, 1, 0], [108, 3.8, 0.6, 2, 0], [96, 5.2, 2.9, 1, 0], [84, 4.4, 0.8, 1, -4], [72, 5.4, 2.6, 2, -8], [60, 4.0, 0.7, 1, -8], [49, 5.0, 0.2, 1, -10]]) rope(a, low, out, w, shift);

// the fringe over the mouth: tapering tongues from the crown, each of its own length, dark gaps between them, mint only at the very tip. [x at the crown, x at the lip, tip x, tip y]
[[-1.4, -3.1, -2.7, 10.3], [-0.7, -1.7, -1.2, 10.0], [-0.1, -0.4, 0.0, 10.0], [0.5, 0.9, 1.6, 8.2], [1.1, 2.3, 3.0, 9.8], [1.7, 3.7, 4.0, 10.6]].forEach(([x0, x1, x2, low], i) => {
  const z = -5.35 + x1 * x1 * 0.09, M = solid(i % 2 ? DEEP : LIGHT, { y: [2, 15], grad: 1, start: 0.3, paint: [mottle3(0.5, 3, 7), fade3('#8fd49a', { at: p => p[1], from: low + 1.3, to: low + 0.3, amount: 0.95 })] }), k = [(x1 * 2 + x2) / 3 + (i % 2 ? -0.2 : 0.15), 11.7 - (11.7 - low) * 0.5, z - 0.15];
  m.chain('fringe' + i, 'body', [[x0, 14.0, -0.9], [(x0 + x1) / 2, 13.2, -3.5], [x1, 11.7, z]], [[2, 1], [1, 1]], M, { ref: [0, 0.7, -1], over: 0.25, inflate: 0.1 });
  m.bar('fringe_m' + i, 'body', [x1, 11.9, z], k, [1, 1], M, { ref: [0, 0, -1], over: 0.15, inflate: -0.06 });
  beam('fringe_t' + i, 'body', add(k, [0, 0.2, 0]), [x2, low, z], [1, 1], -0.25, M, [0, 0, -1]);
});
// the lip under the mouth: thin strands curling over its lower edge, swinging to one side and the other, two greens in turn
[3.9, 3.3, 4.0, 2.9, 3.8, 2.3, 4.0, 2.7, 3.9, 1.9, 3.6, 1.7].forEach((low, i) => {
  const x = -4.15 + i * 0.76, z = -5.0 + x * x * 0.07 - (i % 2) * 0.2, q = (i % 2 ? 0.45 : -0.4) * (i % 4 > 1 ? 0.6 : 1), y = 5.7 + (i % 3) * 0.14, k = [x + q, (y + low) / 2 + 0.3, z];
  const M = solid(i % 2 ? ['#8fd46c', '#79b95a', '#6cac50'] : ['#7cbc5c', '#6cac50', '#5c9a46'], { y: [1, 7], grad: 1, start: 0.2, paint: [mottle3(0.4, 2, 8), fade3('#8fd49a', { at: p => p[1], from: low + 1.2, to: low + 0.1, amount: 0.9 })] });
  m.bar('lip' + i, 'body', [x, y, z + 0.6], k, [1, 1], M, { ref: [0, 0.2, -1], over: 0.15 });
  beam('lip_t' + i, 'body', add(k, [0, 0.3, 0]), [x - q * 0.9, low, z - 0.25], [1, 1], -0.27, M, [0, 0, -1]);
});

// ---- two legs: three twisted strands each; two long flat pointed leaves for toes and a short one behind
const toe = solid(['#a8eac0', '#98dcb0', '#88cda2'], { y: [0, 3], grad: 0.8, start: 0.4, paint: mottle3(0.5, 2, 4) });
for (const [n, hip, foot, toes] of [['leg_a', [-3.4, 5.6, -0.5], [-3.2, 1.7, -1.6], [P(4.1, 1.5, -2.6), P(5.5, 0.5, -4.4), [-3.6, 0.4, 2.0]]], ['leg_b', [4.0, 5.6, -0.4], [5.2, 1.7, -1.5], [P(19.8, 1.3, -2.4), P(18.5, 0.3, -4.2), [5.0, 0.4, 2.2]]]]) {
  const mid = add(scl(add(hip, foot), 0.5), [hip[0] > 0 ? 0.3 : -0.3, 0, -0.4]);
  [[-0.9, -0.5, 0.5, -0.8], [0.9, -0.6, -0.7, 0.3], [0, 1.0, 0.6, 0.8]].forEach(([x0, z0, x1, z1], i) => {
    m.bar(`${n}_a${i}`, 'body', add(hip, [x0, 0, z0]), add(mid, [(x0 + x1) / 2 + (i % 2 ? 0.3 : -0.3), 0, (z0 + z1) / 2]), [2, 2], leg(i % 2), { over: 0.3 });
    m.bar(`${n}_b${i}`, 'body', add(mid, [(x0 + x1) / 2 + (i % 2 ? 0.3 : -0.3), 0, (z0 + z1) / 2]), add(foot, [x1, -0.3, z1]), [2, 2], leg(i % 2), { over: 0.3, inflate: -0.1 });
  });
  toes.forEach((t, i) => {
    if (i === 2) { m.bar(`${n}_heel`, 'body', add(foot, [0, -0.6, 0.4]), t, [1, 1], toe, { inflate: -0.1 }); return; }
    // a long flat leaf that bulges a little and runs out in a point
    const k = q => { const v = add(scl(foot, 1 - q), scl(t, q)); return [v[0], v[1] + (i ? -0.3 : 0.15) * Math.sin(q * Math.PI), v[2]]; }, up = [0, 1, -0.35], M = solid(['#b0eebf', '#9fe2b0', '#8dd2a0'], { y: [0, 3], grad: 0.8, start: 0.4, paint: [mottle3(0.5, 2, 4), fade3('#96dc78', { at: p => len(sub(p, foot)), from: 3.2, to: 1.0, amount: 0.9 })] });
    beam(`${n}_toe${i}`, 'body', k(0), k(0.58), [2, 1], -0.08, M, up); beam(`${n}_mid${i}`, 'body', k(0.45), k(0.8), [1, 1], 0.03, M, up); beam(`${n}_tip${i}`, 'body', k(0.7), k(1), [1, 1], -0.27, M, up);
  });
}

// ---- the eight stalks: points of the art with a depth, then the bud from b to its tip
const S = [
  [[[6.6, 11.2, 1.5], [3.4, 12.0, 2.0], [1.3, 14.2, 2.4], [0.4, 17.4, 2.6], [0.9, 21.1, 2.6]], [1.75, 25, 2.6]],
  [[[6.3, 9.4, -1], [3.4, 8.7, -1.5], [1.4, 9.8, -2.0], [0.8, 12, -2.2], [1.45, 17.9, -2.4]], [1.85, 21.7, -2.4]],
  [[[7.2, 13.0, -0.5], [5.7, 15.9, -0.8], [5.3, 19, -1.2], [5.9, 22.4, -1.5], [7.2, 25.4, -1.7]], [8.9, 29, -1.9]],
  [[[9.8, 14, -1], [9.5, 16.2, -1.4], [10.2, 18.6, -1.9], [11.8, 20.2, -2.4], [14.0, 20.8, -2.9], [16.0, 20.6, -3.2], [17.7, 19.9, -3.4]], [21.3, 18.1, -3.6]],
  [[[13, 13.6, 1.2], [14.1, 17.9, 2], [15.7, 20.9, 2.6], [17.8, 23.1, 3.0], [20.1, 24.4, 3.2]], [23.7, 26.3, 3.4]],
  [[[14.6, 12.4, 1.6], [17.4, 16.3, 2.4], [20.4, 19.5, 3.2], [22.3, 20.9, 3.6], [24.4, 21.7, 3.8]], [28.1, 23.3, 4.0]],
  [[[15.8, 11.3, 0], [19.2, 13.0, 0.4], [23.2, 14.8, 0.6], [27.2, 16.5, 0.8]], [31, 18.1, 0.8]],
  [[[17.0, 8.9, -1], [19.6, 9.3, -1.5], [21.1, 11.5, -2.0], [22.2, 14.8, -2.3], [23.3, 18.2, -2.5]], [24.4, 21.7, -2.5]]];
S.forEach(([line, tip], i) => {
  const pts = line.map(q => P(...q)), names = m.chain('stalk_' + i, 'body', pts, [1], stem, { inflate: -0.27, over: 0.35 }), last = names[names.length - 1];
  const b = pts[pts.length - 1], t = P(...tip), d = sub(t, b), q = k => add(b, scl(d, k)), small = i === 1 || i === 7, g = small ? -0.14 : 0;
  const y = norm(d), v = norm(sub([-0.33, 0.1, -0.94], scl(y, -0.33 * y[0] + 0.1 * y[1] - 0.94 * y[2]))), u = cross(y, v), side = (p, a, c) => add(p, add(scl(u, a), scl(v, c)));   // v looks at the viewer
  // a teardrop: four slats opening from the stalk to a third of the length, four closing toward the point, a core turned by 45 degrees between them
  const wide = 0.62 + g, four = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  four.forEach(([a, c], k) => { beam(`bud${i}_a${k}`, last, side(q(0), a * 0.18, c * 0.18), side(q(0.37), a * wide, c * wide), [1, 1], -0.15, bud, v); beam(`bud${i}_b${k}`, last, side(q(0.33), a * (wide + 0.05), c * (wide + 0.05)), side(q(0.93), a * 0.03, c * 0.03), [1, 1], -0.2, bud, v); });
  beam(`bud${i}_c`, last, q(0.24), q(0.56), [1, 1], 0.03 + g, bud, add(u, v));
  beam(`bud${i}_t`, last, q(0.72), q(1), [1, 1], -0.35, streak, v);
  beam(`bud${i}_s`, last, side(q(0.42), 0, wide + 0.24), side(q(0.95), 0, 0.2), [1, 1], -0.33, streak, v);
});

module.exports = { seapunk: m.done() };
