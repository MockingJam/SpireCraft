// Globe Head (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 42 px tall, 26 px long, seen from
// about yaw -50. K makes the model larger so that the fingers get enough pixels; sizes.js scales it back.
//   * the head is a plasma globe, 12 px across: clear blue glass, dark inside, one small black electrode in the
//     middle and white-blue lightning running out from it to the glass;
//   * it hangs far in front of the body at the end of a thick grey ribbed neck; the back is stooped, the chest pushed forward;
//   * two ribbed blue-grey hoses arch from the back of the globe over the neck into the shoulders;
//   * a cream shirt with full sleeves, blue light of the globe on its collar and shoulders;
//   * a dark green apron: bib with straps, very narrow waist, a skirt flaring to the calves, longer and nearly black behind;
//   * arms that hang below the knees; huge grey rubber gauntlets, slotted cuffs, four long ringed fingers and a thumb;
//   * heavy black boots in mid stride, the far one well ahead.
// Bones the animation moves (scripted): body, head, arm_l, arm_r, leg_l, leg_l_low, leg_r, leg_r_low.
const { model, solid, stripe3, mottle3, smooth, add, scl, sub, norm, cross, dot } = require('../sculpt');

const K = 1.25, P = (x, y, z) => [x * K, y * K, z * K];
const glow = stripe3('#93cdf0', { at: p => p[1] * 0.9 - p[2] * 0.5 + Math.abs(p[0]) * 0.35, period: 3.6, width: 0.9, soft: 0.8, amount: 0.8, where: p => Math.abs(p[0]) > 4.4 * K && p[1] > 29.5 * K && p[1] < 34.6 * K && p[2] < -3.4 * K });
const shirt = solid(['#dccfae', '#c9ba98', '#b0a182', '#94876c', '#786d57'], { y: [18 * K, 36 * K], grad: 1.9, start: 0.3, paint: [mottle3(0.5, 6, 4), stripe3('#8f8268', { at: p => p[1] + Math.abs(p[0]) * 0.3 + p[2] * 0.3, period: 7.5, width: 0.7, soft: 1, amount: 0.45 }), glow] });
const apron = solid(['#506156', '#445448', '#36453b', '#28342c', '#1d2520'], { y: [6 * K, 33 * K], grad: 1.4, start: 0.6, paint: [mottle3(0.5, 6, 2), (p, n) => (n[2] > 0.3 ? 1.2 : 0)] });
const bibM = solid(['#465349', '#38423a', '#2c352f'], { y: [22 * K, 33 * K], grad: 1.2, start: 0.4, paint: [mottle3(0.4, 5, 2), stripe3('#222b26', { at: p => p[1] + p[0] * 0.12, period: 3.1, width: 0.6, soft: 0.7, amount: 0.6, where: p => p[1] < 27 * K })] });
const strapM = solid(['#2b3c33', '#1f2d26'], { y: [25, 45] });
const steel = solid(['#8d959b', '#757d83', '#5e656b', '#4a5056'], { y: [36, 48], grad: 1.6, start: 0.4 }), steelDark = solid(['#646b71', '#525960', '#40464b'], { y: [36, 48], grad: 1.6, start: 0.4 });
const hoseA = solid(['#7c98a4', '#647f8c', '#4f6672', '#3f515b'], { y: [40, 52], grad: 1.6, start: 0.4 }), hoseB = solid(['#5b7683', '#4a616d', '#3b4d57'], { y: [40, 52], grad: 1.6, start: 0.4 });
const slot = solid(['#33322f', '#272625'], { y: [10, 26] });
// the gauntlets: a dark cuff, fingers of alternating rings; the far hand (_l) a step darker
const gloves = ['_l', '_r'].map(q => { const k = q === '_l' ? 0.86 : 1, c = v => { const h = Math.round(v * k).toString(16).padStart(2, '0'); return '#' + h + h + h; }, y = [5 * K, 19 * K]; return {
  cuff: solid([c(112), c(98), c(84), c(70)], { y, grad: 1.4, start: 0.4, paint: mottle3(0.3, 4, 5) }), a: solid([c(142), c(130), c(114)], { y, grad: 1, start: 0.3 }), b: solid([c(130), c(119), c(104)], { y, grad: 1, start: 0.3 }) }; });
const fold = p => { const y = p[1] / K, d = Math.min(Math.abs(y - 4.7 - p[2] * 0.02), Math.abs(y - 6.5 + p[2] * 0.02)); return d < 0.4 ? { color: '#1f1f1f', t: 0.55 } : 0; };
const leather = solid(['#4a4948', '#3a3938', '#2e2e2e', '#232323'], { y: [0, 12], grad: 1.6, start: 0.3, paint: [mottle3(0.4, 4, 7), fold] }), sole = solid(['#2a2928', '#1c1b1b'], { y: [0, 3] });
const trousers = solid(['#3a3b3b', '#2c2d2e', '#212223'], { y: [6, 26] });

const m = model();
/** Panels round an oval from ring A to ring B: [middle, half width, half depth]; lower: how much deeper the back of A hangs. */
const shell = (n, parent, A, B, mat, N, w, lower = 0) => {
  for (let i = 0; i < N; i++) {
    const g = i * 2 * Math.PI / N, c = Math.cos(g), s = Math.sin(g), at = ([o, a, b], l) => add(o, [c * a, -l * s, s * b]), nn = norm([c / A[1], 0, s / A[2]]);
    m.bar(n + i, parent, sub(at(A, lower), scl(nn, 0.5)), sub(at(B, 0), scl(nn, 0.5)), [w, 1], mat, { ref: nn, over: 0.3 });
  }
};
/** A strip of cloth lying on the back or chest: its outer face runs through the points, `lift` px above them. */
const strip = (n, pts, look, w, t, mat, lift = 0) => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = P(...pts[i]), b = P(...pts[i + 1]), d = norm(sub(b, a)), o = norm(sub(look, scl(d, dot(look, d)))), k = scl(o, lift - t / 2);
    m.bar(n + (i ? '_' + i : ''), 'body', add(a, k), add(b, k), [w, t], mat, { ref: o, over: 0.5 });
  }
};

m.joint('body', null, P(0, 21, 0));
// ---- the stooping trunk: narrow at the waist, the chest far forward, one round back over it
m.taper('waist', 'body', [P(0, 19.5, -1), P(0, 23.4, -1.8), P(0, 26.6, -2.6)], [7, 5.6], [8, 7.4], bibM, { parts: 4 });
m.taper('chest', 'body', [P(0, 25.4, -2), P(0, 29.4, -3.2), P(0, 33, -4.8)], [9, 7], [11, 8], bibM, { parts: 3 });
strip('back', [[0, 24.2, 0.4], [0, 28.4, 1.4], [0, 31.8, 0.2], [0, 34.2, -2.2], [0, 34.9, -4.6]], [0, 0.4, 1], 9, 2, shirt);
for (const s of [-1, 1]) {
  const q = s < 0 ? '_l' : '_r';
  strip('flank' + q, [[s * 3.8, 24.4, -0.4], [s * 4.8, 28.4, 0.1], [s * 5.1, 31.8, -1], [s * 4.8, 33.9, -3.2]], [s * 0.6, 0.3, 0.8], 6, 2, shirt);
  strip('side' + q, [[s * 3.5, 24, -1.9], [s * 5, 28.4, -3.6], [s * 5.4, 31.6, -4.4]], [s, 0, 0], 6, 2, bibM);
  // two unbroken straps over the shoulders down to the waist
  strip('strap' + q, [[s * 4.3, 31.8, -7], [s * 3.9, 34.4, -5.2], [s * 3.4, 34.4, -2.2], [s * 3, 31.8, 0.3], [s * 2.5, 28.4, 1.45], [s * 1.8, 23.6, 0.4]], [0, 0.5, 0.3], 2, 1, strapM, 0.6);
  // the bib: a middle shield and two turned sides that run up to the shoulders
  strip('bib' + q, [[s * 2.2, 23.4, -3.7], [s * 3.9, 28.4, -6.5], [s * 4.5, 32.4, -6.6]], [s * 0.6, 0.1, -0.8], 6, 1, bibM);
}
strip('bib', [[0, 23.4, -4.2], [0, 26.4, -5.8], [0, 29.6, -8.6]], [0, 0.3, -1], 6, 1, bibM, 0.05);
// the skirt: wide panels that hide the legs, longer behind
m.joint('cape', 'body', P(0, 22.6, 0));
shell('skirt_a', 'cape', [P(0, 15.4, -0.4), 4.9 * K, 5.4 * K], [P(0, 23, -1.4), 3.1 * K, 3.2 * K], apron, 12, 4);
shell('skirt_b', 'cape', [P(0, 8.1, 0.7), 6 * K, 6.5 * K], [P(0, 15.8, -0.4), 4.9 * K, 5.4 * K], apron, 12, 4, 0.8);

// ---- neck and globe
m.joint('head', 'body', P(0, 33, -6.4));
const C = P(0, 36.5, -14.5), GR = 7.5, N0 = P(0, 31.2, -5.6), N1 = P(0, 34.2, -9.7), nd = norm(sub(N1, N0));
// the tall pale collar round the neck, lit blue by the globe
const cd = norm([0, 0.68, -0.73]), CC = P(0, 31.6, -6.7);
const collarM = solid(['#cdd6d2', '#b8c4c0', '#9dabaa', '#83918f'], { y: [28 * K, 35 * K], grad: 1.4, start: 0.3, paint: p => { const v = dot(sub(p, CC), cd) + Math.abs(p[0]) * 0.22; return Math.abs(v - 1.9) < 0.5 || Math.abs(v + 0.5) < 0.5 ? { color: '#92bcd0', t: 0.9 } : 0; } });
m.ring('collar', 'body', CC, 3.3 * K, 8, [2, 5], collarM, { axis: cd });
for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4, u = [1, 0, 0], v = cross(nd, u); m.bar('neck' + i, 'head', N0, N1, [3, 6], steelDark, { ref: add(scl(u, Math.cos(g)), scl(v, Math.sin(g))) }); }
for (let i = 0; i < 3; i++) m.ring('rib' + i, 'head', add(N0, scl(nd, 3.6 + i * 1.6)), 2.75 * K, 8, [1, 1], steel, { axis: nd });

// The globe: panes of clear blue glass (18 squares and 8 triangles, edge to edge), in it round dark discs that cross in the
// middle, so that it is navy inside and bright blue at the rim from every side, one black electrode, and the lightning: arcs
// that start at the electrode and end at the glass, where each creeps on a little over the outside.
const EDGE = 6, GH = EDGE * (1 + Math.SQRT2) / 2, one = f => f === 'north';   // one face per pane: it is drawn from both sides anyway
const glass = solid(['#4aa2d2', '#3590c2', '#2b80b2', '#2673a4'], { y: [C[1] - 8, C[1] + 8], grad: 1.6, start: 0.3, alpha: 84 });
const DIRS = [-1, 0, 1].flatMap(x => [-1, 0, 1].flatMap(y => [-1, 0, 1].map(z => [x, y, z]))).filter(d => d.some(v => v));
DIRS.forEach((d, i) => {
  const zeros = d.filter(v => !v).length, n = norm(d);
  if (zeros) {
    const u = zeros === 2 ? (d[1] ? [0, 0, 1] : [0, 1, 0]) : d.map(v => (v ? 0 : 1)), c = add(C, scl(n, GH));
    m.bar('pane' + i, 'head', sub(c, scl(u, EDGE / 2)), add(c, scl(u, EDGE / 2)), [EDGE, 0], glass, { ref: n, mask: one });
  } else {
    const v = k => add(C, d.map((s, j) => s * (j === k ? GH : EDGE / 2)));
    m.bar('pane' + i, 'head', scl(add(v(0), v(2)), 0.5), v(1), [EDGE, 0], glass, { ref: n, mask: (f, x, y, w, h) => one(f) && Math.abs(x + 0.5 - w / 2) <= (y + 0.5) / h * w / 2 + 0.2 });
  }
});
const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// the level disc catches all the light from above, so it is painted a step darker than the upright ones
const insideOf = k => solid(['#182041', '#1b3350'], { y: [C[1] - 8, C[1] + 8], paint: p => { const r = Math.hypot(...sub(p, C)); return mixHex('#000000', r < 2.3 ? '#7d8f96' : mixHex('#161c3c', '#2b80b2', smooth((r - 3.4) / 4)), k); } });
[[0, 0, 1], [Math.sin(Math.PI / 3), 0, 0.5], [Math.sin(Math.PI / 3), 0, -0.5], [0, 1, 0]].forEach((n, i) => {
  const u = n[1] ? [0, 0, 1] : [0, 1, 0];
  m.bar('disc' + i, 'head', sub(C, scl(u, 7)), add(C, scl(u, 7)), [14, 0], insideOf(n[1] ? 0.78 : 1), { ref: n, mask: (f, x, y, w, h) => one(f) && Math.hypot(x + 0.5 - w / 2, y + 0.5 - h / 2) < 7 });
});
m.ball('core', 'head', C, [3, 3, 3], solid(['#22343a', '#1a2a2c'], { y: [C[1] - 2, C[1] + 2] }), { cut: 1, inflate: 0.2 });
const bolt = solid(['#eafaff', '#d3f0ff'], { y: [C[1] - 8, C[1] + 8], glow: true }), shineM = solid(['#c9ecff', '#a9dcf8'], { y: [C[1], C[1] + 8], glow: true });
const skin = d => { const n = norm(d); return Math.min(...DIRS.map(q => { const k = dot(n, norm(q)), h = q.every(v => v) ? (GH + EDGE) / Math.sqrt(3) : GH; return k > 0.01 ? h / k : 99; })); };   // how far the glass is in that direction
const arc = (n, end, bend, { from = [0, 0, 0], reach = 1, creep } = {}) => {
  const e = norm(end), R = skin(e) * reach, tip = scl(e, R), a = from.some(v => v) ? from : scl(e, 1.4), side = sub(bend, scl(e, dot(bend, e))), mid = add(scl(add(a, tip), 0.5), side);
  m.taper(n, 'head', [add(C, a), add(C, mid), add(C, tip)], 0.95, 0.5, bolt, { parts: 4 });
  if (creep) { const q = [0, 0.5, 1].map(t => { const d = norm(add(e, scl(creep, t))); return add(C, scl(d, skin(d) + 0.15)); }); m.taper(n + '_c', 'head', q, 0.7, 0.25, bolt, { parts: 3 }); }
  return mid;
};
const up1 = arc('bolt_a', [0.5, 0.76, -0.4], [0.3, 0.4, 0.6], { creep: [0.1, 0.1, -0.35] });
arc('bolt_a2', [0.1, 0.62, -0.78], [0, 0.4, 0], { from: up1, creep: [-0.1, 0.25, 0] });
arc('bolt_b', [-0.75, 0.42, -0.5], [0.1, 0.9, 0], { creep: [0, 0.3, 0.2] });
arc('bolt_c', [0.8, 0.26, 0.54], [0, 1.1, 0], { creep: [0, -0.3, 0.1] });
arc('bolt_d', [-0.8, 0.12, 0.58], [0, 1, 0], { creep: [0.1, -0.3, 0.1] });
arc('bolt_e', [-0.42, -0.56, -0.7], [0.2, 0.6, 0], { creep: [-0.3, -0.1, 0.1] });
const low = arc('bolt_f', [0.2, -0.95, -0.24], [0.9, 0, -0.9], { creep: [0.2, 0, -0.2] });
arc('bolt_f2', [-0.25, -0.95, 0.15], [-0.2, 0, 0.4], { from: low, creep: [-0.2, 0, 0.2] });
arc('bolt_g', [0.7, -0.5, -0.5], [0, 0.8, 0], { reach: 0.62 });
m.ball('spark', 'head', add(C, scl(norm([0.7, -0.5, -0.5]), skin([0.7, -0.5, -0.5]) * 0.62)), [2, 2, 2], bolt, { cut: 1, inflate: -0.2 });
arc('bolt_h', [-0.1, 0.75, 0.66], [0.8, 0, 0], { creep: [0.3, 0.1, 0] });
arc('bolt_i', [0.62, -0.5, 0.6], [0, 0.8, 0], { creep: [0.2, 0.1, 0.2] });
// a pale reflection up on both sides
for (const k of [1, 3]) { const f = ([x, y, z]) => add(C, [[x, y, z], [-z, y, x], [-x, y, -z], [z, y, -x]][k]); m.bar('shine' + k, 'head', f([-3.2, 5.3, -5.4]), f([-0.8, 5.9, -4.8]), [1, 1], shineM, { ref: sub(f([0, 1, -1]), C), inflate: -0.15 }); }
// the hoses
for (const [n, x, pts] of [['hose_a', 1.5, [[40.2, -10.6], [41.4, -8.2], [40.4, -5.2], [37.6, -3.2], [33.8, -2.6]]], ['hose_b', -1.5, [[39, -10.2], [39.6, -8], [38.4, -5.6], [36.4, -4], [33.6, -3.4]]]])
  m.taper(n, 'body', pts.map(([y, z], i) => P(x * (0.7 + i * 0.12), y, z)), 2.6, 2.8, i => (i % 2 ? hoseB : hoseA), { parts: 12 });

// ---- arms: full sleeves, slotted cuffs, long ringed fingers. thumb: which way it stands off
const arm = (q, s, shoulder, elbow, wrist, palm, drop, thumb) => {
  const n = 'arm' + q, G = gloves[s < 0 ? 0 : 1], ring = i => (i % 2 ? G.a : G.b);
  m.joint(n, 'body', shoulder);
  m.ball('cap' + q, n, add(shoulder, [0, -0.6, 0]), [6, 6, 7], shirt, { cut: 2 });
  m.taper('sleeve' + q, n, [add(shoulder, [0, 0.4, 0]), elbow, wrist], [6, 6.4], [4.7, 5.2], shirt, { parts: 7 });
  m.bar('hem' + q, n, add(wrist, [0, 1.6, 0]), add(wrist, [0, -0.2, 0]), [5, 6], shirt, { inflate: 0.15 });
  const v = sub(palm, wrist);
  m.bar('gauntlet' + q, n, wrist, palm, [5, 6], G.cuff, { over: 0.4, inflate: -0.15 });
  m.bar('band' + q, n, add(palm, scl(norm(v), -1.6)), add(palm, scl(norm(v), 0.4)), [4, 8], G.cuff, { inflate: 0.1 });
  for (const [i, f] of [[0, -1], [1, 0], [2, 1]]) for (const o of [-1, 1]) m.bar('slot' + i + (o < 0 ? 'i' : 'o') + q, n, add(add(wrist, scl(v, 0.12)), [o * 2.35, 0, f * 1.8]), add(add(wrist, scl(v, 0.62)), [o * 2.35, 0, f * 1.8]), [1, 1], slot, { inflate: -0.1 });
  for (let i = 0; i < 4; i++) {
    const f = i - 1.5, r = add(palm, [s * (Math.abs(f) - 1) * -0.5, 0.4, f * 2.3]), L = drop - [1.6, 0, 0.7, 2.4][i];
    m.taper('finger' + i + q, n, [r, add(r, [s * 0.9, -L * 0.45, f * 0.5]), add(r, [s * (0.2 - f * 0.4), -L, f * 1.0])], [2.2, 1.75], [1.9, 1.6], ring, { parts: 7 });
  }
  m.taper('thumb' + q, n, thumb.map(t => add(palm, t)), [2.5, 2.2], 1.9, ring, { parts: 5 });
};
arm('_l', -1, P(-5.4, 32.4, -4), P(-8, 24.6, -5.7), P(-8, 17, -5.2), P(-8, 12.2, -5.1), 7.4, [[0.4, 4.4, 2.2], [0.8, 2.8, 5], [0.6, 0, 6.6]]);
arm('_r', 1, P(5.3, 33, -3), P(7.9, 26.8, -1.5), P(8, 19, -2.6), P(8, 13.9, -3), 9.6, [[-0.6, 3.6, -2.4], [-0.9, 1.2, -4.8], [-0.6, -2, -5.6]]);

// ---- legs and boots
const leg = (n, hip, kneeAt, ankle, dir) => {
  m.joint(n, 'body', hip);
  m.taper(n + '_up', n, [hip, kneeAt], [4, 5], [4, 4], trousers, { parts: 2 });
  m.joint(n + '_low', n, kneeAt);
  m.taper(n + '_shin', n + '_low', [add(kneeAt, [0, 0.6, 0]), add(ankle, [0, 3, 0])], [4, 4], [4.4, 4.4], trousers, { parts: 2 });
  m.taper(n + '_shaft', n + '_low', [add(ankle, [0, 5.4, 0]), add(ankle, [0, -1, 0])], [5.6, 5.6], [5, 5.2], leather, { parts: 3, ref: dir });
  const at = (t, y) => [ankle[0] + dir[0] * t, y, ankle[2] + dir[2] * t];
  // a flat instep slanting from the shaft to a rounded toe cap
  m.bar(n + '_foot', n + '_low', at(-2.5, 2.2), at(5.6, 2), [5, 3], leather, { ref: [0, 1, 0] });
  m.bar(n + '_instep', n + '_low', at(0.4, 4.4), at(6, 2.7), [4, 2], leather, { ref: [0, 1, 0], inflate: 0.1 });
  m.bar(n + '_cap', n + '_low', at(5, 1.9), at(7.3, 1.8), [3, 3], leather, { ref: [0, 1, 0], inflate: -0.1 });
  for (const s of [-1, 1]) { const w = cross([0, 1, 0], dir); m.bar(n + '_cap' + (s + 1), n + '_low', add(at(4.6, 1.9), scl(w, s * 1.6)), add(at(7, 1.8), scl(w, s * 0.6)), [2, 3], leather, { ref: [0, 1, 0], inflate: -0.05 }); }
  m.bar(n + '_sole', n + '_low', at(-2.6, 0.5), at(6.2, 0.5), [6, 1], sole, { ref: [0, 1, 0], inflate: -0.2 });
  m.bar(n + '_sole_t', n + '_low', at(6, 0.6), at(7.6, 0.6), [4, 1], sole, { ref: [0, 1, 0], inflate: -0.15 });
};
leg('leg_l', P(-2, 20, -0.6), P(-3, 12, -1.8), [-4.4 * K, 4, -3.4 * K], norm([-0.1, 0, -1]));
leg('leg_r', P(2, 20, 0), P(3, 12, 0.8), [4.6 * K, 4, 1.4 * K], norm([0.42, 0, -0.9]));

module.exports = { globe_head: m.done({ render: 'translucent' }) };
