// Lagavulin Matriarch (boss, Act 2 Underdocks) - rebuilt from the STS2 art, 2026-12-28. The art (92 x 68 px) shows her from the
// front left at about yaw -65, a little from above. at(u, y, x) takes a point of the art back into space, so all numbers below
// can be read off the picture; art([x, y, z]) goes the other way and paints the veins where the picture has them.
//   * the shell: a towering heap of separate round cream eggs of all sizes, five with a cut-off flat end, taller than long;
//   * orange veins branching over several eggs; dark olive only where eggs meet, the lowest row grey-green;
//   * a big round pale head low at the front: folds over the eye, thick curved spikes on top and behind, a collar plate;
//   * one huge black almond eye on each side, turned forward, in it a small glowing teal ring;
//   * two long jointed orange arms ending in one curved, serrated blade each: the near one low, the far one raised;
//   * a second, thin pair of arms with small blades; black rings at every joint; three thin bent legs a side, spread wide,
//     the middle one coming out of a black socket ringed with cream lashes.
// Bones the animation moves (generic): body, head, arm_l, arm_r, leg_l0..2, leg_r0..2.
const { model, solid, mottle3, topLight, hash3, clamp, add, sub, scl, dot, cross, norm, fromAngles } = require('../sculpt');

const S = 0.906, C = 0.423, SP = 0.208, CP = 0.978;
const at = (u, v, x) => { const z = (u - 50 - C * x) / S; return [x, (v - 4.7 - (-S * x + C * z) * SP) / CP, z]; };
const art = ([x, y, z]) => [50 + C * x + S * z, 4.7 + y * CP + (-S * x + C * z) * SP];
const segDist = (u, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((u - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(u - a[0] - t * dx, y - a[1] - t * dy); };
const linesDist = (u, y, LL) => { let d = 9; for (const L of LL) for (let i = 0; i + 1 < L.length; i++) d = Math.min(d, segDist(u, y, L[i], L[i + 1])); return d; };
const m = model();

// ---------------------------------------------------------------- colours
const VEINS = [[[64, 64], [70, 64], [73, 62.5], [75, 60], [76, 64], [76.5, 67]], [[75, 60], [75.5, 57], [77, 56], [72, 54.5], [70, 58], [66.5, 60]], [[77, 56], [80, 58], [85, 55]], [[80, 58], [80, 61]],
  [[72, 54.5], [74, 53], [75.5, 49.5], [74.5, 47], [71, 46.5], [69.5, 43]], [[74.5, 47], [78, 45.5], [79.5, 43.5]], [[79, 53], [79, 50], [82, 50]],
  [[61, 60], [61, 57], [57, 55.5], [53, 53]], [[61, 57], [65, 53], [66, 50], [64, 47]], [[52, 54], [51.5, 50], [53, 48], [56, 48.5], [56.5, 43]], [[46.5, 56], [48, 53.5], [49, 50], [50.5, 47]], [[44, 50.5], [49, 52]],
  [[36.5, 37], [39.5, 41], [43, 45]], [[42, 37], [42, 39], [47, 39], [48, 46]], [[59, 33], [61, 31], [62.5, 28], [64.5, 25], [65, 22.5]], [[65, 24], [69, 22], [73, 22.5]], [[63, 38], [69, 34.5], [74, 36.5]], [[69, 34.5], [68.5, 32], [71, 30], [71.5, 27], [73.5, 24]],
  [[77.5, 37], [79, 41], [81, 43.5], [84, 45], [89, 40]], [[78, 24], [79, 31], [80, 33], [83, 33]], [[76, 23], [77, 20.5], [81, 20], [84, 24], [82.5, 28]], [[57, 17], [60, 17.5], [61, 15], [66, 14]], [[64, 16], [65, 20], [70, 21]]];
const back = z => 2 + z * 1.06, front = z => (z - 2) / 1.06;   // the shell stands a little further back and is a little longer than at() says; and the way back
// a vein is drawn where the art has it; the faces that look forward, up or back, which the picture does not show, get the same
// net laid on from their own side (not on top), so that the lines stay thin there too
const vein = (p, n) => {
  const [a, , c] = n.map(Math.abs), s = Math.abs(p[0]);
  const [u, y] = a > 0.55 ? art([s, p[1], front(p[2])]) : c > 0.7 ? (n[2] > 0 ? [70 - p[0], p[1] + 5] : [62 + p[0], p[1] + 5]) : [0, 0];
  const d = linesDist(u, y, VEINS);
  return d < 0.62 ? { color: '#f0973a', t: clamp((0.62 - d) / 0.28) * 0.9 } : 0;
};
// Walls are painted brighter than they look here (their dim light is taken out), so on them no colour may go over 219 or it clips
// to grey: the ramps keep their first two steps for faces that look up, and topLight(1.4) brings those there.
// Undersides are painted brighter still, so there the limit is 170.
const under = (p, n) => (n[1] < -0.25 ? { color: '#c1bc8e', t: clamp(-n[1] * 1.3) } : 0);
const EGG = ['#f2eebf', '#e9e4b2', '#ded8a6', '#cbc592', '#a8a379'];
// all eggs as [centre, radius]: where another one is close, the surface gets the soft dark line that sets them apart in the art
const HEAP = [];
/** One egg, shaded by the place on it and not by the face: lightest at the upper front, a soft rim where it meets its neighbours. */
const eggM = (c, size, into, seed, veins = true) => { const me = [c, size / 2]; HEAP.push(me); const L = norm([Math.sign(c[0]) * 0.35, 0.72, -0.6]);
  return solid(EGG, { y: [2, 62], grad: 0.3, start: 0.1, paint: [mottle3(0.2, 6, seed), topLight(0.4), p => { const q = sub(p, c), l = Math.hypot(...q) || 1; return 0.25 + (1 - dot(q, L) / l) * 0.85 + clamp(dot(q, into) / (size / 2), 0, 0.6) * 0.15; }, under, p => (p[1] < 14 ? { color: '#8f9477', t: clamp((14 - p[1]) / 10) * 0.6 } : 0), ...(veins ? [vein] : []),
    p => { let g = 9; for (const o of HEAP) if (o !== me) g = Math.min(g, Math.hypot(...sub(p, o[0])) - o[1]); return g < 1.1 ? { color: '#97925f', t: clamp((1.1 - g) / 1.2) * 0.65 } : 0; }] }); };
const pith = solid(['#d6d0a2', '#c8c294', '#b2ac7e'], { y: [4, 60], paint: mottle3(0.5, 5, 3) });

m.joint('body', null, [0, 16, 0]);
// ---------------------------------------------------------------- the shell
const RX = 19, RY = 31, RZ = 28.5, CY = 33.5, cz = y => 15 + (y - 34) * 0.24;
const depthIn = (p, r) => Math.abs(p[0] / (RX - r)) ** 2.3 + Math.abs((p[1] - CY) / (RY - r)) ** 2.3 + Math.abs((p[2] - cz(p[1])) / (RZ - r)) ** 2.3;
/** The place on the shell where the picture shows (u, y). */
function onShell(u, v, r) { let best = null, e = 1e9; for (let x = 20; x > -16; x -= 0.5) { const p = at(u, v, x), k = depthIn(p, r); if (k <= 1) return p; if (k < e) { e = k; best = p; } } return best; }
let eggs = 0;
/** A round egg of d pixels: a ball, and a plate over each corner that shows. What looks into the heap is left out, it is never seen. */
function egg([x, y, z], d) {
  const c = [x, y, back(z)], n = 'egg' + eggs++, into = norm([-x, (CY - y) * 0.5, cz(y) - z]), mat = eggM(c, d, into, eggs), cut = Math.max(2, Math.round(d * 0.3));
  m.ball(n, 'body', c, [d, d, d], mat, { cut });
  // a small turn of its own, so that the heap does not look like a wall of squares
  const e = m.map[n], turn = [(hash3(eggs, 0, 5) - 0.5) * 12, (hash3(eggs, 1, 5) - 0.5) * 34, (hash3(eggs, 2, 5) - 0.5) * 12], T = fromAngles(turn), rot = v => T.map(r => dot(r, v)), far = v => dot(v, into) > 0.05 || (y < 14 && v[1] < -0.5);
  for (const b of m.bones.filter(q => q.parent === n)) { const k = m.map[b.name], out = norm(sub(k.P, c)); k.P = add(c, rot(sub(k.P, c))); const cols = [0, 1, 2].map(j => rot(k.Q.map(r => r[j]))); k.Q = [0, 1, 2].map(i => cols.map(q => q[i])); if (far(rot(out))) { m.bones.splice(m.bones.indexOf(b), 1); delete m.map[b.name]; } }
  e.Q = T; e.bone.rot = turn.map(a => +a.toFixed(2));
  // and a plate over each corner that shows, one of its own corners pointing along an edge, so that no pit is left
  const h = (1.5 * d - 2 * cut) / Math.sqrt(3) - 0.3, w = cut * 0.98;
  for (let i = 0; i < 8; i++) { const v0 = norm([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]), v = rot(v0), a = norm(sub([0, Math.sign(v0[1]), 0], scl(v0, dot(v0, [0, Math.sign(v0[1]), 0])))), r = rot(norm(add(a, cross(v0, a)))); if (dot(v, into) < 0 && !(y < 14 && v[1] < 0)) m.taper(n + '_c' + i, 'body', [add(c, scl(v, h - 2)), add(c, scl(v, h))], w, w, mat, { parts: 1, ref: r }); }
}
m.box('body', [-10.3, 21, 0.6], [21, 21, 35], pith); m.box('body', [-8, 8.2, 0.6], [16, 13, 34], pith); m.box('body', [-7.3, 9.2, -5.4], [15, 32, 46], pith); m.box('body', [-7.8, 40.3, 8.6], [16, 14, 28], pith);
// the eggs of the art as (u, y, size), set apart so that each one reads; the big ones again on the far side
for (const [u, v, d, both] of [[73, 47, 18, 1], [70, 30, 18, 1], [71, 59, 12, 1], [80, 58, 12, 1], [85, 39, 15, 1], [80, 23, 14, 1], [56, 29, 13, 1], [59, 39.4, 11, 1], [74, 64, 10, 0], [51, 41, 8, 0], [82, 47.5, 10, 0]]) {
  const c = onShell(u, v, d * 0.4);
  egg(c, d);
  if (both) egg([-c[0], c[1] + (eggs % 3) - 1, c[2] + (eggs * 5 % 3) - 1], d);
}
// between the two flanks: over the head, along the top, down the back
for (const [x, y, z, d] of [[-9, 43, 7, 12], [4, 41, -6, 11], [-6.4, 38, -5.4, 10], [9, 33, -3, 10], [0.6, 48.6, 4, 12], [-1, 53, 16, 13], [0, 53, 34, 11], [0, 43.4, 36, 14], [0, 25, 37, 12]]) egg([x, y, z], d);
// low and far back on both flanks, where the picture foreshortens them
for (const [x, y, z, d] of [[9.83, 35.27, 28.13, 12], [7.4, 9.6, 6, 14], [8.4, 9.4, 26.4, 13], [11, 17.4, 13.4, 13], [8.8, 9.6, 16.4, 10], [9.67, 23.81, 26.87, 9]]) { egg([x, y, z], d); egg([-x - 0.17, y + 0.89, z + 0.57], d); }
/** An eight-sided stick from a to b: four flat bars through each other, turned by 45 degrees. */
function octagon(n, parent, a, b, w, mat) {
  const v = norm(sub(b, a)), z = norm(cross(v, Math.abs(v[0]) > 0.8 ? [0, 1, 0] : [1, 0, 0])), x = cross(v, z), k = Math.max(1, Math.round(w * 0.414));
  for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4, o = scl(v, (i - 1.5) * 0.05); m.bar(n + 'pqrs'[i], parent, add(a, o), add(b, o), [w, k], mat, { ref: add(scl(z, Math.cos(g)), scl(x, Math.sin(g))) }); }
}
/** An egg with its end cut off flat, pointing up and out: a round belly (or none) and an eight-sided end. */
function stub(n, a0, b0, w, belly, veins = true) {
  const a = [a0[0], a0[1], back(a0[2]) + 1], b = [b0[0], b0[1], back(b0[2]) + 1], v = norm(sub(b, a)), mat = eggM(a, belly || w * 1.4, scl(v, -1), 90 + n.length, veins);
  if (belly) m.ball(n + '_belly', 'body', a, [belly, belly, belly], mat, { cut: Math.round(belly * 0.3) });
  octagon(n, 'body', a, b, w, mat);
}
stub('stub_a', at(47.2, 50, 6), at(45.6, 59.4, 5), 8, 10);
stub('stub_b', at(58.6, 51.4, 9.4), at(55.2, 63, 7.4), 11, 16);
stub('stub_c', at(82, 48, 4), at(88.6, 51, 4), 8);
stub('stub_e', [-9, 40, 28], [-14.5, 49, 37], 9, 0, false);

// ---------------------------------------------------------------- underbody
const brown = solid(['#b56c30', '#a35f28', '#8a4f21', '#683e18'], { y: [6, 20], grad: 1.4, start: 0.5, paint: [mottle3(0.4, 4, 2), (p, n) => (Math.abs(n[1]) < 0.4 && (Math.abs(n[2]) < 0.5 || p[2] < -23.4) && [10.6, 13.2, 15.8].some(y => Math.abs(p[1] - y) < 0.5) ? { color: '#4c2c12', t: 0.85 } : 0)] }), cream = solid(['#e8e4b8', '#d4cf9f', '#b9b586', '#98966b'], { y: [6, 36], paint: mottle3(0.3, 5, 6) });
m.box('body', [-9, 9, -10], [18, 9, 16], brown); octagon('belly', 'body', [0, 13.6, -6], [0, 13.6, -23], 11, brown); m.box('body', [-4.5, 10.1, -23.6], [9, 7, 1], brown); m.box('body', [-9, 8, -10], [18, 1, 13], cream);

// ---------------------------------------------------------------- the head

const headM = solid(['#fcfbec', '#f3f2d8', '#dcdabd', '#cfcca6', '#b2af87'], { y: [15, 36], grad: 0.9, start: 1.7, paint: [mottle3(0.3, 5, 8), topLight(1.4), under,
  p => (p[2] > -5.4 ? { color: '#8f8c66', t: clamp((p[2] + 5.4) / 1.6) } : 0)] });   // a dark edge where the head goes into the shell
const spikeM = solid(['#f8f9eb', '#f1f1de', '#dedfba'], { y: [12, 40], grad: 0.2, start: 0.3, paint: under }), plate = solid(['#e6e2b8', '#d8d3a8', '#c4bf92', '#a7a480'], { y: [5, 32], paint: [mottle3(0.5, 6, 12), topLight(0.4), under] });
m.joint('head', 'body', [0, 24, -6]);
// a broad low front and a crown behind it, all corners closed: one smooth dome
for (const [n, c, z, cut] of [['skull', [0, 23.8, -13], [19, 16, 21], 5], ['crown', [0, 27.6, -9.6], [15, 14, 16], 4]]) {
  m.ball(n, 'head', c, z, headM, { cut });
  for (const s of [-1, 1]) for (const q of [-1, 1]) { const v = norm([s, 1, q]), p = add(c, [s * (z[0] / 2 - cut * 0.667), z[1] / 2 - cut * 0.667, q * (z[2] / 2 - cut * 0.667)]); m.taper(n + '_c' + (s + 1) + (q + 1), 'head', [sub(p, scl(v, 2)), sub(p, scl(v, 0.12))], cut * 1.05, cut * 1.05, headM, { parts: 1, ref: [s, 0, -q] }); }
}
// eight single thorns, rooted in the bone, bowed forward a little, sharp
for (const [n, u, v, U, V, x] of [['a', 33.4, 31, 34.5, 37.6, 1], ['b', 37, 32, 39, 38.7, 4], ['c', 44, 31, 47.6, 37.6, 5.6], ['d', 39, 28.6, 41, 33.4, 7], ['e_l', 46.6, 26.6, 49.6, 33, 9], ['f_l', 42.6, 25.4, 45.6, 31, 9], ['g_l', 48.8, 18.4, 52.2, 23.4, 12.6], ['h_l', 46.8, 13.4, 50.2, 18.4, 13.4]]) {
  const s = n.endsWith('_l') ? -1 : 1, a = at(u, v, x), b = at(U, V, x + (x > 6 ? 2.6 : 0)), mid = add(scl(add(a, b), 0.5), [x > 6 ? 0.7 : 0, 0.3, -1]), put = p => [p[0] * s, p[1], p[2]];
  m.taper('spike_' + n, 'head', [a, mid, b].map(put), 2.8, 0.4, spikeM, { parts: 3 });
}
m.tilt('collar_l', 'head', [-11.6, 20, -7.4], [3, 17, 11], [-8, 8, -8], plate); m.tilt('collarlow_l', 'head', [-13, 11.6, -5.6], [2, 7, 8], [-6, 6, -6], plate);
// the eye: a black almond set into the front corner of the skull, a thick lid over it, a small teal ring at its front end
const black = solid(['#2e2f2c', '#242622', '#1a1b19'], { y: [19, 28] }), ringM = solid(['#a0f0e0', '#86dcc6'], { y: [19, 28], glow: true });
const E = [-6.8, 23.4, -20.6], turn = 48, dir = [Math.sin(turn * Math.PI / 180), 0, Math.cos(turn * Math.PI / 180)];   // dir: from the eye into the head
const out = k => [E[0] - dir[0] * k, E[1], E[2] - dir[2] * k];
const ALMOND = [[4, 9], [2, 11], [1, 12], [0, 13], [1, 12], [2, 11], [4, 8]];                          // first and last pixel of every row
m.tilt('socket_l', 'head', out(-1.6), [15, 11, 4], [0, turn, 0], headM);
m.tilt('eye_l', 'head', out(0.2), [13, 7, 1], [0, turn, 0], black, { mask: (f, x, y) => f === 'north' && x >= 13 - ALMOND[y][1] && x < 13 - ALMOND[y][0] });
m.tilt('ring_l', 'eye_l', out(0.8), [3, 3, 0], [0, turn, 0], ringM, { mask: (f, x, y) => f === 'north' && !(x === 1 && y === 1) });
m.map.ring_l.bone.cubes.forEach(c => { c.from = [c.from[0] + 3, c.from[1] + 0, c.from[2]]; });   // toward the front end of the eye
const along = [Math.cos(turn * Math.PI / 180), 0, -Math.sin(turn * Math.PI / 180)], rimAt = (k, y, o) => add(add(out(o), scl(along, k)), [0, y, 0]);   // k: along the eye, toward its front end
[[[-7.4, 0.4], [-3.6, 3.6]], [[-3.6, 3.6], [2.6, 4.2]], [[2.6, 4.2], [7.2, 1.2]]].forEach(([a, b], q) => m.bar('lid_l' + q, 'head', rimAt(a[0], a[1], 0.3), rimAt(b[0], b[1], 0.3), [2, 4], headM, { ref: dir, over: 0.5 }));
[[[-7.4, -0.4], [-3, -4]], [[-3, -4], [3, -4]], [[3, -4], [7.2, -0.6]]].forEach(([a, b], q) => m.bar('bag_l' + q, 'head', rimAt(a[0], a[1], 0.2), rimAt(b[0], b[1], 0.2), [2, 3], headM, { ref: dir, over: 0.5 }));
// two folds over the eye, a thin shaded line under each
const crease = solid(['#b9b792', '#aeab86'], { y: [15, 36] });
for (const [i, y, o] of [[0, 6.6, -0.6], [1, 9, -2.4]]) {
  const arc = (h, e) => [rimAt(-6.6 + i, h - 2.2, o + e), rimAt(-2.6, h, o + e), rimAt(2.8, h, o + e), rimAt(6.6 - i, h - 2.4, o + e)];
  m.chain('brow_l' + i, 'head', arc(y, 0), [[2, 4]], headM, { ref: dir }); m.chain('brow_l' + (i + 2), 'head', arc(y - 1.3, -0.3), [[1, 4]], crease, { ref: dir });
}

// ---------------------------------------------------------------- limbs: smooth orange stones with black rings at the joints
const orange = solid(['#ffac4c', '#f79a3c', '#e88a33', '#c86e29', '#9c5723'], { y: [0, 40], grad: 1.2, start: 0.3, paint: [mottle3(0.5, 5, 21), (p, n) => (n[1] < -0.3 ? 1.1 : 0) - n[1] * 0.4] });
const dusk = solid(['#d48436', '#bf742f', '#ab6529', '#8e5323', '#70411c'], { y: [0, 44], grad: 1.2, start: 0.4, paint: [mottle3(0.5, 5, 25), (p, n) => (n[1] < -0.3 ? 0.9 : 0)] });
const joint = solid(['#2a2826', '#161614'], { y: [0, 40] });
/** A limb through the points: rounded pieces with a black ring where two of them meet. */
function limb(n, parent, pts, widths, mat) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], v = norm(sub(b, a)), w = widths[i], A = i ? add(a, scl(v, 0.9)) : a, B = i + 2 < pts.length ? sub(b, scl(v, 0.9)) : b, nm = n + '_' + 'abcd'[i];
    if (w >= 5) octagon(nm, parent, A, B, w, mat); else m.bar(nm, parent, A, B, [w, w], mat);
    if (i) m.bar(nm + 'o', parent, sub(a, scl(norm(sub(a, pts[i - 1])), 1.3)), add(a, scl(v, 1.3)), [Math.max(2, w - 1), Math.max(2, w - 1)], joint, { over: 0.5 });
  }
}
/** A curved blade through the points, with saw teeth along its inner edge (inner: direction from the back of the blade to the teeth). */
function sickle(n, parent, pts, widths, mat, inner, teeth) {
  m.bar(n + '_o', parent, sub(pts[0], scl(norm(sub(pts[1], pts[0])), 1)), pts[0], [widths[0][0], widths[0][1]].map(v => Math.max(2, v - 1)), joint, { over: 0.8, ref: inner });
  const [w, d] = widths[0]; inner = norm(inner);
  m.taper(n + '_0', parent, pts, [w, d], [0.5, 0.5], mat, { ref: inner, parts: d > 4 ? 8 : 5 });
  // saw teeth: short thorns on the inner edge, leaning toward the tip
  teeth.forEach(([t, s], k) => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), v = norm(sub(pts[i + 1], pts[i])), q = add(add(pts[i], scl(sub(pts[i + 1], pts[i]), f - i)), scl(inner, (d * (1 - t) + 0.5 * t) / 2 - 1)); m.taper(n + '_t' + k, parent, [q, add(q, add(scl(inner, s + 1), scl(v, s * 0.9)))], d > 4 ? 2.4 : 1.4, 0.3, mat, { parts: 3, ref: v }); });
}
const dirOf = (u, v, U, V, x) => norm(sub(at(U, V, x), at(u, v, x)));
// the near arm: low, reaching forward, its blade curving down to the ground
m.joint('arm_r', 'body', at(40.5, 19.6, 8));
limb('claw_r', 'arm_r', [at(42, 20, 7), at(32, 16, 13), at(17, 19.4, 18)], [8, 8], orange);
sickle('sickle_r', 'arm_r', [at(16.4, 20, 18), at(12, 17, 18.4), at(8.6, 12, 18.4), at(6, 6.6, 18)], [[6, 7], [5, 6], [3, 4]], orange, dirOf(10, 14, 14, 11, 18), [[0.3, 2.6], [0.55, 2.4], [0.8, 2]]);
// the far arm: raised in front of the head
m.joint('arm_l', 'body', at(34, 20, -8));
limb('claw_l', 'arm_l', [at(35, 20, -6), at(25, 21.6, -11), at(14.6, 32.4, -14)], [8, 8], dusk);
sickle('sickle_l', 'arm_l', [at(14.4, 33.4, -14), at(10, 35, -14.4), at(4.6, 31, -14.4), at(0.4, 24.4, -14)], [[6, 7], [5, 6], [3, 4]], dusk, dirOf(6, 34, 9, 29.6, -14), [[0.25, 2.6], [0.5, 2.6], [0.8, 2]]);
// the thin pair
limb('thin_r', 'body', [at(38.4, 14, 15), at(42.6, 24.6, 16)], [3], orange);
sickle('small_r', 'body', [at(43, 24.8, 16), at(50, 23.6, 17), at(58, 20.6, 18)], [[2, 3], [2, 2]], orange, dirOf(50, 24, 49, 21, 17), [[0.35, 1.6], [0.65, 1.4]]);
limb('thin_l', 'body', [at(28, 20, -6), at(24.6, 26, -9), at(25, 37.6, -10)], [4, 3], dusk);
sickle('small_l', 'body', [at(24.6, 38, -10), at(20, 41.4, -10.6), at(16.2, 44.2, -11)], [[2, 3], [2, 2]], dusk, dirOf(20, 41, 18.6, 38.6, -10), [[0.35, 1.6], [0.65, 1.4]]);

// walking legs, built on the left side and mirrored
const X1 = onShell(61.6, 10.5, -2.4)[0];
const L = (u, v, x, y) => { const p = at(u, v, x); return [-p[0], y ?? Math.max(1, p[1]), p[2]]; };
const legM = solid(['#e58c34', '#d27a2b', '#ba6827', '#a05a25', '#80491f'], { y: [0, 16], grad: 2, start: 0.4, paint: mottle3(0.5, 3, 14) });
const foot = (n, a, tip, w) => { const v = sub(tip, a); m.taper(n + '_t', n, [a, add(add(a, scl(v, 0.42)), [v[0] * 0.22, 0.9, v[2] * 0.22]), tip], w, 0.4, legM, { parts: 5 }); };
m.joint('leg_l0', 'body', L(44, 13, 9)); limb('leg_l0s', 'leg_l0', [L(45, 15, 8), L(43.4, 8.4, 14), L(37.4, 7.4, 16)], [4, 4], legM); foot('leg_l0', L(37, 7, 16), L(32, 0, 15, 0), 3);
m.joint('leg_l1', 'body', L(61, 10, X1)); limb('leg_l1s', 'leg_l1', [L(61, 10, X1 - 1), L(66.6, 10, X1 + 5)], [5], legM); m.bar('leg_l1_o', 'leg_l1', L(66, 10, X1 + 4.4), L(67.4, 10, X1 + 6), [4, 4], joint, { over: 0.4 }); foot('leg_l1', L(67.4, 9.6, X1 + 6), L(68, 0, X1 + 7.6, 0), 3);
m.joint('leg_l2', 'body', L(82, 11, 10)); limb('leg_l2s', 'leg_l2', [L(80, 11.6, 8), L(82, 10.6, 11), L(87.6, 13, 15)], [4, 4], legM); m.bar('leg_l2_o', 'leg_l2', L(87, 12.8, 14.6), L(88.4, 13, 15.6), [3, 3], joint, { over: 0.4 }); foot('leg_l2', L(88.6, 12.8, 16), L(91, 3, 17, 0), 3);
const hole = L(61.6, 10, X1);
m.tilt('pad_l', 'body', add(hole, [1.6, 0, 0]), [6, 11, 8], [0, 0, 0], cream); m.tilt('pad_l2', 'body', add(hole, [1.5, 0, 0]), [6, 8, 11], [0, 0, 0], cream); m.tilt('hole_l', 'body', add(hole, [0.6, 0, 0]), [5, 7, 7], [45, 0, 0], joint);
for (let i = 0; i < 7; i++) { const g = (i * 32 - 10) * Math.PI / 180, r = k => add(hole, [-1.2, Math.sin(g) * k, -Math.cos(g) * k]); m.bar('lash_l' + i, 'body', r(4.2), add(r(7), [-1.4, 0, 0]), [2, 1], spikeM); }
m.mirror(/^(spike_[a-z]_l|collar_l|collarlow_l|socket_l|eye_l|lid_l|brow_l|bag_l|leg_l|hole_l|pad_l|lash_l)/);

// ---- the masses lie deep in one another: leave out the boxes nobody can see
const root = n => { for (; n; n = m.map[n].parent) if (/^(body|head|cape|tent_\d|arm_[lr]|leg_[a-z0-9]+)$/.test(n)) return n; };
const solidBoxes = m.bones.flatMap(b => b.cubes.filter(c => !c.mask && !c.size.includes(0) && !(c.mat && c.mat.alpha)).map(c => { const e = m.map[b.name], g = c.inflate || 0, half = c.size.map(v => v / 2 + g), A = [0, 1, 2].map(i => e.Q.map(r => r[i])), lo = add(sub(c.from, b.pivot), scl(c.size, 0.5)); return { b, c, A, half, root: root(b.name), at: add(e.P, [0, 1, 2].map(k => lo[0] * A[0][k] + lo[1] * A[1][k] + lo[2] * A[2][k])), bulk: half[0] * half[1] * half[2] }; })).sort((p, q) => p.bulk - q.bulk);
for (const q of solidBoxes) {
  const others = solidBoxes.filter(o => o !== q && !o.gone && o.root === q.root), inside = p => others.some(o => { const d = sub(p, o.at); return o.A.every((a, i) => Math.abs(dot(a, d)) <= o.half[i] + 0.12); });
  let seen = 0;
  for (let f = 0; f < 3 && seen < 26; f++) for (const s of [-1, 1]) for (let i = 0; i <= 6 && seen < 26; i++) for (let j = 0; j <= 6 && seen < 26; j++) {
    const k = [0, 0, 0]; k[f] = s; k[(f + 1) % 3] = i / 3 - 1; k[(f + 2) % 3] = j / 3 - 1;
    if (!inside([0, 1, 2].map(x => q.at[x] + q.A.reduce((t, a, n) => t + a[x] * k[n] * q.half[n], 0)))) seen++;
  }
  if (seen < 26) { q.gone = true; q.b.cubes.splice(q.b.cubes.indexOf(q.c), 1); }
}
for (let again = true; again;) { again = false; for (const b of [...m.bones]) if (!b.cubes.length && root(b.name) !== b.name && !m.bones.some(o => o.parent === b.name)) { m.bones.splice(m.bones.indexOf(b), 1); again = true; } }

module.exports = { lagavulin_matriarch: m.done() };
