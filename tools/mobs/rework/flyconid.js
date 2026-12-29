// Flyconid (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 29 px tall, 15 px wide; the art
// shows it from the front, turned about 20 degrees to its right:
//   * four tall smooth bell caps, honey yellow with a pale rolled rim, each on its own green stalk and at its own height:
//     the big one in the middle (rim at 18.5-20, tip at 29, 9.7 wide), a broad blunt one low on the left (13-22), a tall
//     finger-like one behind on the right (16.5-27), a small pointed one in front on the right (11.5-18);
//   * the caps shine softly; orange patches and pale specks on them; the left and the tall one are browner on their right;
//   * a slim jade body like a little sack (5-13), running up into the main stalk; the other stalks fork off its shoulders;
//   * three round yellow lights in a column down the front;
//   * thin wavy roots for legs, a clear gap between them; the longest one touches the ground.
// Bones the animation moves (SpireMobModel.flyconid): stem, arm_l, arm_r (the roots), cap, cap_side, cap_small.
const { model, solid, spot3, fade3, mottle3, noise3, basis, smooth, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const YAW = 20 * Math.PI / 180, P = (u, y, z = 0) => [((u - 7.3) - Math.sin(YAW) * z) / Math.cos(YAW), y, z];   // a point of the art, at depth z
const m = model();
/**
 * A round skin of plain slabs, no pixel-cut edges: rings are functions angle -> middle of a side, along the outline from the
 * lowest one up. Each slab gets its exact width through `inflate`, so that neighbours meet edge to edge.
 */
function shell(name, parent, rings, n, mat, { over = 0.1, skip, fill = 1 } = {}) {
  const h = Math.PI / n;
  for (let s = 0; s + 1 < rings.length; s++) for (let k = 0; k < n; k++) {
    if (skip && skip(s, k)) continue;
    const g = 2 * h * k, a = rings[s](g), b = rings[s + 1](g), [ta, tb] = [rings[s], rings[s + 1]].map(r => scl(sub(r(g + h), r(g - h)), 1 / Math.cos(h))), la = len(ta), lb = len(tb);
    const W = Math.min(la, lb) + Math.abs(la - lb) * fill, w = Math.max(1, Math.round(W)), inflate = +Math.max(-0.3, (W - w) / 2).toFixed(3), out = norm(cross(sub(b, a), la > lb ? ta : tb)), off = scl(out, -0.5 - inflate);
    m.bar(`${name}_${s}_${k}`, parent, add(a, off), add(b, off), [w, 1], Array.isArray(mat) ? mat[s] : mat, { ref: out, over: over - inflate, inflate, mask: f => f === 'south' });
  }
}
const O = (y, r, cx = 0, cz = 0) => g => [cx + Math.cos(g) * r, y, cz + Math.sin(g) * r];

const speck = p => { const q = p.map(v => Math.floor(v * 1.3)), h = Math.sin(q[0] * 12.99 + q[1] * 78.23 + q[2] * 37.7) * 43758.5; return h - Math.floor(h) > 0.985 ? { color: '#fff0bd', t: 0.4 } : 0; };
/** A soft patch round a point, its edge a little uneven. */
const patch = (c, r, color, t = 0.85) => p => { const d = len(sub(p, c)) / r + (noise3(p, 2.5, 5) - 0.5) * 0.5; return { color, t: t * smooth((1.3 - d) / 0.65) }; };
/** Cap colours shine by themselves, so the light and the dark side are painted: brightest at the front left, dark behind on the right. */
const capMat = (ramp, base, tip, r, seed, patches) => {
  const y = norm(sub(tip, base));
  return solid(ramp, { y: [base[1], tip[1]], grad: 1.1, start: 0.75, glow: true, paint: [p => { const d = sub(p, base), o = sub(d, scl(y, dot(d, y))); return (o[0] * 0.8 + o[2] * 0.55) / r * 0.95; }, mottle3(0.35, 4, seed), ...patches, speck] });
};
const rimMat = dark => solid(dark ? ['#f6dfa6', '#ecce8c', '#dcb86f', '#c9a25a'] : ['#fce9b2', '#f5dc9a', '#eccb80', '#d9b466'], { glow: true, grad: 0, start: 1.1, paint: [mottle3(0.7, 4, 3), (p, n) => (n[1] < -0.3 ? 1.6 : -0.7 * n[1])] });
const gill = solid(['#cfa75c', '#b78f49'], { glow: true, grad: 0, start: 0.5, paint: mottle3(0.8, 3, 2) });
const angle = p => Math.atan2(p[0], -p[2]) * 180 / Math.PI;
const skin = solid(['#56cb93', '#4dc087', '#46b47c', '#3fa771'], { y: [4, 19], grad: 1.2, start: 0.8, paint: [mottle3(0.3, 4, 5), fade3('#8fc06a', { at: p => Math.hypot(p[0] + 0.3, (p[1] - 9.2) * 0.42) - p[2] * 0.3, from: 2.6, to: 0.8, amount: 0.75, where: p => p[2] < -1 && p[1] < 13 }),
  p => (p[1] > 5.5 && p[1] < 12.4 && Math.abs(angle(p) + 78) < 11 ? { color: '#2ad48c', t: 0.75 } : 0), spot3('#35e09c', { cell: 4, r: 0.45, seed: 3, chance: 0.3, amount: 0.7 })] });
const stalk = solid(['#4cc089', '#42ac75', '#3a9c68'], { y: [11, 20], grad: 1.0, start: 0.5, paint: p => (p[0] < -0.4 ? { color: '#2ad48c', t: 0.35 } : 0) });
const edge = solid(['#30dc94', '#28c684'], { grad: 0.6 });
const root = solid(['#38cd90', '#30ab79', '#2f8a65', '#2a7456'], { y: [0, 6], grad: 1.8, start: 0.4, paint: mottle3(0.7, 2, 6) });
const light = solid(['#ffdc80', '#f8cb6a'], { glow: true, grad: 0.5 });

// ---- body: a sack, drawn in at the bottom, sloping into the main stalk
m.joint('stem', null, [0, 5, 0]);
shell('sack', 'stem', [[4.5, 1.0], [5.5, 2.05], [7.2, 2.5], [11.2, 2.4], [12.7, 1.75], [14.2, 0.95]].map(([y, r]) => O(y, r, y > 12 ? (12 - y) * 0.12 : 0)), 8, skin);
m.box('stem', [-1.5, 4.6, -1.5], [3, 7, 3], skin);
m.bar('neck', 'stem', [-0.25, 13.6, 0], [-0.42, 16.6, 0], [1, 1], stalk, { over: 0.2, inflate: 0.2 });
m.bar('neck_b', 'stem', [-0.42, 16.2, 0], P(6.65, 19.9), [1, 1], stalk, { over: 0.2, inflate: 0.02 });
for (const [i, y] of [11.2, 9.1, 7.1].entries()) m.tilt('light' + i, 'stem', [0.0 - i * 0.14, y, -2.4 + (i ? -0.08 : 0.02)], [1, 1, 1], [0, 0, i * 8 - 4], light, { inflate: 0.03 });

/** A cap on its stalk: base = middle of the rim, tip = the top; prof = [height, radius] ... of the bell above the rim. */
function cap(name, parent, base, tip, rim, prof, mat, rimM, n = 8) {
  const ax = sub(tip, base), y = norm(ax), B = basis(ax), [u, , v] = [0, 1, 2].map(i => B.map(q => q[i])), at = h => add(base, scl(y, h)), H = (h, r) => g => add(at(h), add(scl(u, Math.cos(g) * r), scl(v, Math.sin(g) * r)));
  shell(name + '_skin', parent, prof.map(([h, r]) => H(h, r)), n, mat, { over: 0.05 });
  // the rolled rim: a closed hoop, a little wavy
  const h = Math.PI / n, R = (rim - 0.68) / Math.cos(h), wave = g => 0.3 + 0.32 * Math.sin(2 * g + n * 0.4) + 0.16 * Math.sin(3 * g + 1);
  for (let k = 0; k < n; k++) { const g = 2 * h * k; m.bar(`${name}_rim${k}`, parent, H(wave(g - h), R)(g - h), H(wave(g + h), R)(g + h), [1, 1], rimM, { ref: y, inflate: 0.18, over: 0.68 * Math.tan(h) - 0.18 }); }
  const side = Math.max(2, Math.round((rim - 0.7) * 1.55));
  m.bar(name + '_gill', parent, at(0.3), at(1.3), [side, side], gill); m.bar(name + '_gill2', parent, at(0.28), at(1.28), [side, side], gill, { ref: add(u, v) });
  const end = prof[prof.length - 1];
  m.bar(name + '_top', parent, at(end[0] - 0.75), at(end[0] + 0.2), [1, 1], mat, { inflate: +(end[1] - 0.52).toFixed(3) });
}
// the big one
const B0 = P(6.8, 18.7, 0), BT = P(6.7, 29, 0);
m.joint('cap', 'stem', B0);
cap('big', 'cap', B0, BT, 4.95, [[0.2, 4.45], [2.6, 4.3], [4.7, 3.65], [7.1, 2.3], [9.0, 1.2], [9.95, 0.5]],
  capMat(['#ffe39a', '#f7d277', '#efc463', '#e4b657', '#d2a44b'], B0, BT, 4.4, 4, [patch(P(8.3, 22.2, -3.9), 2.7, '#f1b55c'), patch(P(8.0, 25.3, -2.2), 1.5, '#f1b55c', 0.7), patch(P(3.7, 20.9, -2.6), 1.4, '#f1b55c', 0.7), patch([-1.4, 22.5, 4], 2.5, '#eab05a'), patch([4, 22, 2.6], 1.8, '#eab05a', 0.7)]), rimMat(false), 10);
// left: broad and blunt, a little behind
const L0 = P(2.85, 13.6, 1.6), LT = P(2.35, 22.1, 1.8);
m.bar('fork_l', 'stem', [-1.5, 10.7, 0.3], P(3.9, 12.7, 1), [1, 1], stalk, { over: 0.3, inflate: 0.3 });
m.bar('fork_l2', 'stem', P(4.3, 12.2, 0.9), P(2.9, 14.6, 1.6), [1, 1], stalk, { over: 0.3, inflate: 0 });
m.bar('fork_le', 'stem', add([-1.5, 10.7, 0.3], [-0.55, 0.35, -0.55]), add(P(3.0, 13.8, 1.6), [-0.35, 0, -0.5]), [1, 1], edge, { inflate: -0.35 });
cap('left', 'stem', L0, LT, 2.8, [[0.2, 2.5], [5.0, 2.2], [7.0, 1.5], [8.1, 0.6]],
  capMat(['#f3cf80', '#e6bb63', '#d6a853', '#c49546', '#ad803b'], L0, LT, 2.4, 7, [patch(P(1.6, 17.4, -0.3), 1.9, '#efb35a', 0.8), patch([-4.5, 17, 4], 1.7, '#dba24e', 0.7)]), rimMat(true));
// right, behind: tall as a finger (cap_side)
const S0 = P(10.85, 16.9, 3), ST = P(12.5, 27, 3.6);
m.bar('fork_r', 'stem', [0.9, 11.8, 0.6], P(9.4, 14.8, 2), [1, 1], stalk, { over: 0.3, inflate: 0.3 });
m.joint('cap_side', 'stem', P(9.4, 14.8, 2));
m.bar('fork_r2', 'cap_side', P(9.2, 14.4, 1.9), P(10.9, 17.8, 3), [1, 1], stalk, { over: 0.3, inflate: 0.05 });
m.bar('fork_re', 'cap_side', add(P(8.9, 14.0, 1.7), [-0.4, 0.2, -0.45]), add(P(10.5, 17.2, 2.8), [-0.4, 0.2, -0.45]), [1, 1], edge, { inflate: -0.35 });
cap('tall', 'cap_side', S0, ST, 2.3, [[0.2, 1.95], [5.4, 1.75], [8.2, 1.3], [9.4, 0.85], [10.1, 0.5]],
  capMat(['#f3cb78', '#e2b55e', '#cda04c', '#b98d42', '#a47c39'], S0, ST, 1.9, 11, [patch(P(12.1, 25.8, 2.2), 1.4, '#f0b059', 0.85), patch([3, 21, 5], 1.5, '#dfa850', 0.7)]), rimMat(true));
// right, in front: small and pointed (cap_small)
const C0 = P(12.2, 12.0, -2), CT = P(13.4, 17.8, -2.2);
m.joint('cap_small', 'stem', [2.2, 10.8, -0.6]);
m.bar('fork_s', 'cap_small', [1.8, 10.7, -0.5], P(10.6, 11.4, -1.5), [1, 1], stalk, { over: 0.4, inflate: 0.3 });
m.bar('fork_s2', 'cap_small', P(10.4, 11.3, -1.4), P(12.1, 12.7, -2), [1, 1], stalk, { over: 0.4, inflate: 0.1 });
cap('small', 'cap_small', C0, CT, 2.45, [[0.2, 2.15], [2.7, 1.75], [4.5, 1.05], [5.6, 0.5]],
  capMat(['#ffe298', '#f6d073', '#ebbf5e', '#d9ac50', '#bb903c'], C0, CT, 2, 15, [patch(P(12.4, 14.0, -3.8), 1.6, '#f0b45a', 0.85)]), rimMat(false));

// ---- roots: thin and wavy, two in front and one behind on each side
m.joint('arm_l', 'stem', [-1.4, 5.4, 0]);
m.joint('arm_r', 'stem', [1.4, 5.4, 0]);
const R = (u, y, z) => P(u, y, z);
m.chain('root_a', 'arm_l', [[-1.7, 5.6, -0.8], R(5.75, 4.5, -1.2), R(4.9, 3.9, -1.6), R(4.85, 2.7, -1.8)], [1], root, { inflate: -0.2 });
m.chain('root_b', 'arm_l', [[-0.6, 5.2, -1.4], R(6.85, 3.6, -1.8), R(6.6, 2.5, -1.9), R(5.75, 1.6, -2.1), R(5.85, 0, -2.2)], [1], root, { inflate: -0.2 });
m.chain('root_c', 'arm_r', [[0.5, 5.2, -1.2], R(8.0, 3.6, -1.0), R(7.4, 2.3, -1.2), R(7.5, 1.0, -1.4)], [1], root, { inflate: -0.2 });
m.chain('root_d', 'arm_r', [[1.2, 5.4, 0.2], R(9.5, 4.7, 0.6), R(10.1, 3.4, 0.8), R(9.8, 2.0, 0.9), R(10.1, 1.0, 1.0)], [1], root, { inflate: -0.2 });
m.chain('root_e', 'arm_l', [[-1.2, 5.2, 1.4], [-1.9, 3.6, 2.4], [-1.3, 2, 2.9], [-1.7, 0, 3.3]], [1], root, { inflate: -0.2 });
m.chain('root_f', 'arm_r', [[0.9, 5.2, 1.6], [0.7, 3.4, 2.6], [1.4, 1.8, 2.8], [1.1, 0.4, 3.4]], [1], root, { inflate: -0.2 });

module.exports = { flyconid: m.done() };
