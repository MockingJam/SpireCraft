// Queen (Act 3, boss) - rebuilt from the STS2 art and its idle / cast frames, 2026-12-29. Read off the art at 67 px tall, 39 px wide
// (she faces the viewer):
//   1. no face: a black hole in a maroon hood, with two acid-yellow flames in it (an eye that licks up over the crown band, a drop
//      below it for a mouth);
//   2. a crown like dead twigs: a thin gold band, one very long crooked spike at the front, a branch beside it, a darker one at the side;
//   3. two high purple collar horns curving up beside the head, the one on her left with a barb;
//   4. a very long mauve-grey coat in narrow pleats, shoulders 12 px, hem 30 px wide and torn, over a longer maroon one;
//   5. the coat opens from the breast down in a narrow triangle: black cloth with grey-green hands grasping up and down it;
//   6. a deep purple capelet of two lobes, a maroon scarf wound round the neck, a gold chain across it;
//   7. wide hanging sleeves with black inside, thin grey-green hands;
//   8. a tall crooked wooden staff whose head opens in a long hook, a lime crystal floating in it.
// Bones the animation moves: body, head, arm_l, arm_r, cape (the back of the coat). She has no feet to be seen: no legs.
// The staff is in the hand on the left of the picture. That is arm_l here, on purpose: her curses are CALL, which lifts arm_l out
// to the side at x < 0 - the picture of her cast; an arm_r on that side would swing in through her body.
const { model, solid, stripe3, fade3, mottle3 } = require('../sculpt');

const K = 1.4;                                              // finer than the art grid: the face and the hands need it
const P = (x, y, z = 0) => [x * K, y * K, z * K], Q = pts => pts.map(q => P(...q)), k = v => (Array.isArray(v) ? v.map(q => q * K) : v * K);
const deg = p => Math.atan2(p[0], -p[2]) * 180 / Math.PI;   // 0 = front, 180 = back

// ---- colours. Pleats are lines that fan out from the shoulders to the hem
const pleat = (color, period, width, amount) => (p, n) => {
  const v = ((deg(p) % period) + period) % period, d = Math.abs(v - period / 2) - width / 2, low = Math.min(1, Math.max(0, (41 * K - p[1]) / (14 * K)));
  const t = Math.max(0, Math.min(1, 0.5 - d / 2)) * amount * low;
  return t > 0.03 ? { color, t } : 0;
};
const coat = solid(['#6b5b6e', '#5e5062', '#514455', '#423646', '#322836'], { y: [6 * K, 46 * K], grad: 0.9, start: 1.0, paint: [mottle3(0.4, 9, 3), pleat('#2d2430', 15, 2.6, 0.75), pleat('#64566a', 30, 3, 0.4), p => (Math.abs(deg(p)) > 75 && Math.abs(deg(p)) < 120 ? 0.5 : 0)] });
const sleeve = solid(['#6f5f73', '#625467', '#55485a', '#463a4b', '#352b3a'], { y: [18 * K, 46 * K], grad: 0.8, start: 0.6, paint: [mottle3(0.5, 7, 8), fade3('#2f2636', { at: p => p[1], from: 25 * K, to: 20 * K, amount: 0.6 })] });
const maroon = solid(['#5c3943', '#4f303b', '#412731', '#331e27'], { y: [0, 36 * K], grad: 0.9, start: 0.7, paint: [mottle3(0.4, 7, 5), pleat('#2f1b24', 20, 2.6, 0.6)] });
const wine = solid(['#5f3c48', '#50313c', '#412630', '#321c25'], { y: [44 * K, 60 * K], grad: 1.3, start: 0.7, paint: [mottle3(0.45, 5, 9), stripe3('#321c25', { at: p => p[1] + p[0] * 0.55, period: 4.4, width: 0.8, soft: 1.2, amount: 0.55, where: p => p[1] < 50.5 * K })] });
const purple = solid(['#523a5b', '#45304f', '#392642', '#2c1c34'], { y: [37 * K, 47 * K], grad: 1.4, start: 0.5, paint: [mottle3(0.35, 6, 4), stripe3('#241430', { at: p => p[0] + 100, period: 200, width: 0.7, soft: 0.7, amount: 0.9 })] });
const horn = solid(['#523a5b', '#45304f', '#392642', '#2c1c34'], { y: [37 * K, 47 * K], grad: 1.2, start: 1.0, paint: [mottle3(0.3, 4, 6), fade3('#33203b', { from: 45 * K, to: 50 * K })] });
const seam = solid(['#2f1b3a', '#28172f'], { grad: 0 });
const black = solid(['#0b1019', '#080c14', '#05080e']);
const skin = solid(['#5e6c60', '#4d5a50', '#3e4941', '#303932'], { grad: 0, start: 1, paint: mottle3(0.6, 3, 5) });
const gold = solid(['#b8a678', '#a1936d', '#857650', '#665a3c'], { y: [55 * K, 67 * K], grad: 0.4, start: 0.8, paint: mottle3(0.6, 3, 2) });
const goldDark = solid(['#8d7e58', '#746743', '#5a4f34'], { y: [55 * K, 64 * K], paint: mottle3(0.5, 3, 2) });
const chainA = solid(['#c2ac74', '#a3905d']), chainB = solid(['#7a6a44', '#5e5136']);
const wood = solid(['#bba674', '#a08d61', '#83734e', '#64573c'], { grad: 0, start: 1.2, paint: [mottle3(0.6, 4, 7), stripe3('#6b5d40', { at: p => p[1] * 0.5 + p[0], period: 6, width: 0.9, amount: 0.5 })] });
const flame = solid(['#eaff4a', '#d8fb2c'], { glow: true, grad: 0, start: 0.5 });
const crystal = solid(['#e8ee7c', '#d2da4c', '#b4bc38', '#949b2c'], { glow: true, grad: 0, start: 1.2, paint: [(p, n) => n[0] * 1.5 + n[2] * 0.4 - n[1] * 0.5] });

// black cloth; far down in it more arms, hardly to be seen
const arms = [[-3, 24, -1.6, 13, 1], [2.8, 20, 0.8, 9, 1], [-4, 13, -1.5, 3, 1.1], [3.6, 15, 1.6, 3, 0.9]];
const dress = solid(['#0b1019', '#080c14', '#05080e'], { paint: p => {
  const u = p[0] / K, y = p[1] / K;
  return arms.some(([a, b, d, e, r]) => { const dx = d - a, dy = e - b, t = Math.max(0, Math.min(1, ((u - a) * dx + (y - b) * dy) / (dx * dx + dy * dy))); return Math.hypot(u - a - dx * t, y - b - dy * t) < r; }) ? { color: '#1c2420', t: 1 } : 0;
} });
const ghost = c => solid(c, { grad: 0, start: 0.8, paint: mottle3(0.5, 4, 3) });
const [pale, grey, dim] = [ghost(['#59675e', '#4c5951', '#3e4942']), ghost(['#46534b', '#3a453e', '#2e3731']), ghost(['#343d36', '#2a322c', '#212823'])];

const m = model();
m.joint('body', null, P(0, 22));
// what fills her: a chest and a yoke, so that nothing is hollow
m.ball('chest', 'body', P(0, 40.5, 0.2), [15, 14, 10], coat, { cut: 3 });
m.ball('yoke', 'body', P(0, 43.8, 0.2), [17, 7, 12], purple, { cut: 3 });

// ---- skirts: long flat pleats from the breast to the floor, side by side round her, torn at the hem
const torn = seed => (f, x, y, w) => { if (f === 'up') return false; const c = (Math.imul(x + 1 + seed * 7, 2654435761) >>> 9) % 7; return y >= (f === 'east' || f === 'west' ? 1 : c < 2 ? 0 : c < 5 ? 1 : c < 6 ? 2 : 3); };
const round = (a, y, rx, rz, cz) => P(Math.sin(a * Math.PI / 180) * rx + (y < 9 ? 1.9 : 0), y, cz - Math.cos(a * Math.PI / 180) * rz);
const skirt = (name, parent, a, top, hem, w, mat, seed) => m.bar(name, parent, round(a, ...top), round(a, ...hem), [w, 1], mat, { ref: [Math.sin(a * Math.PI / 180) * 0.8, 0, -Math.cos(a * Math.PI / 180)], mask: torn(seed) });
// the black dress
m.bar('dress_u', 'body', P(0, 39, -4.5), P(0, 19, -7.1), [7, 1], dress);
m.bar('dress_d', 'body', P(0.2, 23, -6.65), P(1.1, 1.2, -9.5), [17, 1], dress);
// the hands on it, in low relief: x, y of the palm, where it points, size, length of the arm
[[1.5, 23, -108, 1, 6, grey], [-1.7, 19.6, -72, 1.15, 6, dim], [-0.35, 29.8, -96, 0.85, 7, pale], [2.1, 14.6, -168, 1, 3, pale], [-1.5, 9.2, -60, 1.15, 7, grey], [3.1, 6.4, -103, 1.05, 6, pale]].forEach(([x, y, a, z, arm, mat], i) => {
  const at = (g, d, up = 0) => { const v = y + Math.sin(g * Math.PI / 180) * d * z; return P(x + Math.cos(g * Math.PI / 180) * d * z, v, -4.95 - (39 - v) * 0.131 - up - i * 0.03); }, o = { ref: [0, 0.13, -1], parts: 1 };
  m.taper('ghost' + i, 'body', [at(a + 180, 0.5 + arm / z), at(a + 180, 0.3)], [1.7 * z, 0.5], [1.5 * z, 0.5], mat, o);
  m.taper('ghost' + i + '_p', 'body', [at(a + 180, 0.8), at(a, 1.1)], [2.7 * z, 0.8], [2.9 * z, 0.8], mat, o);
  [[-26, 1.2, -30, 3], [-9, 1.3, -10, 3.7], [9, 1.3, 11, 3.6], [26, 1.2, 32, 2.9], [75, 0.8, 52, 2.4]].forEach(([g, d, h, e], j) => m.taper('ghost' + i + '_f' + j, 'body', [at(a + g, d, 0.05), at(a + h, e)], [0.8, 0.8], [0.7, 0.6], mat, o));
});
// the maroon coat: two edges along the opening, then round to the back; long at the back, where the grey one swings
for (const s of [-1, 1]) m.bar('lining' + (s < 0 ? '_a' : '_b'), 'body', P(s * 1.9, 39, -4.8), P(s * 7.4 + 1, 0.8, -11), [7, 1], maroon, { ref: [s * 0.3, 0, -1], mask: torn(s + 3) });
[50, 74, 98, 122, 146, 169].forEach((a, i) => { for (const s of [-1, 1]) skirt('under' + i + (s < 0 ? '_a' : '_b'), 'body', s * a, a > 115 ? [42, 4.6, 3.6, 0.4] : [24, 8.4, 6.6, 0.8], [0.4 + (i % 2) * 0.5, 15.8, 12.4, 1.8], 11, maroon, i * 2 + s + 5); });
// the grey coat
for (const s of [-1, 1]) m.bar('front' + (s < 0 ? '_a' : '_b'), 'body', P(s * 3.2, 43, -4.7), P(s * 8.6 + 1, 6.8, -11.2), [9, 1], coat, { ref: [s * 0.38, 0, -1], mask: torn(s + 20) });
m.joint('cape', 'body', P(0, 43, 3));
[57, 81, 105, 130, 155, 180].forEach((a, i) => { for (const s of a === 180 ? [1] : [-1, 1]) skirt('coat' + i + (s < 0 ? '_a' : '_b'), a > 115 ? 'cape' : 'body', s * a, [43.5, 5.9 + (i % 2) * 0.4, 4.7 + (i % 2) * 0.4, 0.3], [7.2 + (i % 2) * 0.9, 13.4 + (i % 2) * 0.6, 11.3 + (i % 2) * 0.6, 1.2], a === 105 ? 12 : 10, coat, i * 3 + s + 30); });

// ---- the capelet: two lobes in front, two behind; the lower edge rises from the outer corners to the seam in the middle, a dark
// hem lies along it. The slabs beside them turn round the shoulder
const lobeCut = (s, z) => (f, x, y, w) => {
  if (f === 'up') return false;
  if (f === 'down') return true;
  const flat = f === 'south' ? x : f === 'north' ? w - 1 - x : f === 'west' ? w - 1 : 0, c = z < 0 ? flat : w - 1 - flat, u = s > 0 ? c / (w - 1) : 1 - c / (w - 1);
  return y >= Math.round(3.6 * (1 - u) ** 1.5);
};
for (const [n, z] of [['f', -1], ['b', 1]]) for (const s of [-1, 1]) {
  const t = s < 0 ? '_a' : '_b', g = z > 0 ? 0.5 : 0, at = (x, y, d) => P(s * x, y, z * d + g);
  m.bar('lobe_' + n + t, 'body', at(2.5, 45.6, 4.6), at(2.5, 38, 6.9), [7, 1], purple, { ref: [s * 0.28, 0, z], mask: lobeCut(s, z) });
  m.bar('wrap_' + n + t, 'body', at(4.7, 45.4, 3.1), at(5.55, 37.9, 5.2), [4, 1], purple, { ref: [s, 0, z * 0.62] });
  m.taper('hem_' + n + t, 'body', [at(0.05, 41, 6.95), at(1.6, 39.3, 7.15), at(3.4, 38.4, 7.0), at(4.9, 38.05, 6.5)], [1.1, 1.4], [1.1, 1.4], seam, { parts: 4, ref: [s * 0.28, 0, z] });
  m.taper('hem_s' + n + t, 'body', [at(4.75, 38.05, 6.6), at(6.25, 37.95, 4.1)], [1.1, 1.4], [1.1, 1.4], seam, { parts: 1, ref: [s, 0, z * 0.62] });
}
// collar horns: they rise out of the lobes. Three thin slats that run together in the tip, so that both edges are smooth curves
for (const [n, pts] of [['horn_a', [[-4.5, 41.5, -4.4], [-5.5, 45, -4.2], [-6.1, 48.5, -3.7], [-6, 51.5, -3], [-5.3, 54.4, -2.2]]], ['horn_b', [[4.5, 41.5, -4.4], [5.2, 45, -4.2], [5.7, 48.5, -3.7], [6.1, 51.5, -3], [6, 54.4, -2.2]]]])
  [-1, 0, 1].forEach((g, i) => m.taper(n + i, 'body', pts.map(([x, y, z], j) => P(x + g * [1, 0.95, 0.52, 0.2, 0][j], y, z)), [2, g ? 2.4 : 3.2], [0.4, 0.4], horn, { parts: 6, ref: [0.25 * g, 0, 1], ease: 1.3 }));
m.taper('barb', 'body', Q([[6, 52.4, -2.9], [6.75, 51, -2.95], [7.15, 48.7, -2.9]]), k([1.3, 1.2]), 0.4, horn, { parts: 4 });

// ---- scarf: three wide bands wound round a cone, each lying over the next, all slanting the same way
[[45.1, 47.6, 4.35, 3.35, 0.12], [46.6, 49.1, 3.75, 2.9, 0.2], [48.2, 50.6, 3.2, 2.45, 0.15]].forEach(([lo, hi, r0, r1, sl], i) => {
  for (let j = 0; j < 8; j++) {
    const a = j * Math.PI / 4, x = Math.sin(a), z = Math.cos(a), at = (y, r) => P(x * r, y - x * r * sl, z * r + 0.1);
    m.bar('scarf' + i + '_' + j, 'body', at(lo, r0), at(hi, r1), [Math.ceil(r0 * K * 0.83), 2], wine, { ref: [x, 0, z] });
  }
});
m.ball('neck', 'body', P(0, 48, 0.1), [6, 8, 6], wine, { cut: 2 });
m.taper('chain', 'body', Q([[-3.6, 46.8, -4], [-2.4, 45.2, -5.5], [0, 44.4, -6.35], [2.4, 45.2, -5.5], [3.6, 46.8, -4]]), 1, 1, i => (i % 2 ? chainB : chainA), { parts: 12 });

// ---- head
m.joint('head', 'body', P(0, 49, 0.4));
m.ball('hood', 'head', P(0, 54.2, -0.2), [8, 14, 9], wine, { cut: 3 });
m.taper('hood_back', 'head', Q([[0, 57, 2.1], [0, 52.5, 2.6], [0, 48.6, 2.5]]), [5, 2], [6, 2], wine, { parts: 3 });
m.box('head', [-3, 51.3 * K, -5.0], [6, 8, 2], black); m.box('head', [-1, 50.2 * K, -5.0], [2, 2, 2], black);                                    // where a face should be
for (const s of [-1, 1]) {
  m.bar('rim' + (s < 0 ? '_a' : '_b'), 'head', P(s * 2.32, 56.6, -2.5), P(s * 2.32, 51.2, -2.5), [1, 4], wine, { over: 0.2 });
  m.bar('chin' + (s < 0 ? '_a' : '_b'), 'head', P(s * 2.05, 51.45, -3.1), P(0, 49.9, -3.3), [2, 2], wine, { over: 0.2 });
}
// the two flames in it
m.taper('flame_u', 'head', Q([[0.55, 54.2, -3.68], [0.75, 55.2, -3.75], [0.15, 56.4, -4.1], [0.45, 58.2, -4.3]]), [2.4, 0.7], [0.4, 0.6], flame, { parts: 7, ease: 0.75 });
m.taper('flame_v', 'head', Q([[0.6, 54.6, -3.66], [-0.5, 54.7, -3.66], [-0.75, 55.4, -3.66]]), [0.9, 0.6], [0.4, 0.5], flame, { parts: 3 });
for (const [i, [lo, hi, w]] of [[51.3, 53.6, 1.4], [51.6, 53.25, 2], [51.95, 52.9, 2.5]].entries()) m.taper('drop' + i, 'head', Q([[-0.65, lo, -3.66], [-0.5, hi, -3.66]]), [w, 0.7 - i * 0.05], [w, 0.7 - i * 0.05], flame, { parts: 1 });
// the crown of twigs
m.ring('crown', 'head', P(0, 56.7, -0.2), 3.15 * K, 8, [1, 1], gold, { axis: [0, 1, 0] });
m.bar('band', 'head', P(-2.5, 56.7, -3.75), P(2.5, 56.7, -3.75), [1, 1], gold);
m.taper('twig_c', 'head', Q([[-0.9, 56.4, -3.8], [-0.75, 59, -3.4], [-1, 61.2, -2.9], [-0.45, 63.4, -2.8], [-0.7, 65.2, -2.7], [-0.6, 67, -2.6]]), 1.5, 0.3, gold, { parts: 12, curve: false });
m.taper('twig_l', 'head', Q([[-2.6, 56.4, -2.6], [-2.5, 58.4, -2.6], [-1.8, 60, -2.8], [-1.3, 61.4, -2.8], [-1.35, 63.2, -2.6]]), 1.4, 0.3, gold, { parts: 9, curve: false });
m.taper('twig_r', 'head', Q([[2.4, 56.4, -2.2], [2.5, 58.4, -2.2], [2.3, 60, -2.2], [1.5, 61.6, -2.1], [1.4, 63.3, -2]]), 1.5, 0.3, goldDark, { parts: 9, curve: false });
m.taper('twig_t', 'head', Q([[2.5, 58.4, -2.2], [3.3, 59.3, -2]]), 0.9, 0.3, goldDark, { parts: 2 });
m.taper('twig_b', 'head', Q([[0.6, 56.4, 2.9], [0.9, 58, 2.9], [0.3, 59.6, 2.7], [0.4, 61.2, 2.5]]), 1.3, 0.3, goldDark, { parts: 6, curve: false });

// ---- the arm with the staff: the sleeve hangs open below the wrist, black inside
m.joint('arm_l', 'body', P(-5.8, 44, 0));
// a bell of long pleats like the coat: narrow at the shoulder, wide at the mouth, on one side hanging down to a point; black inside.
// S = middle of the shoulder, M = middle of the mouth, low = where the point hangs (degrees, 0 = +x, 90 = to the back), y of the mouth's
// upper and lower end
const bell = (n, arm, S, M, low, hi, lo) => {
  m.ball('shoulder' + n, arm, P(S[0] * 0.98, 43.7, 0), [6, 6, 7], sleeve, { cut: 2 });
  m.bar('inside' + n, arm, P(S[0] + (M[0] - S[0]) * 0.3, S[1] + (M[1] - S[1]) * 0.3, S[2] + (M[2] - S[2]) * 0.3), P(S[0] + (M[0] - S[0]) * 0.97, S[1] + (M[1] - S[1]) * 0.97, S[2] + (M[2] - S[2]) * 0.97), [4, 6], black);
  for (let i = 0; i < 10; i++) {
    const a = i * 36, x = Math.cos(a * Math.PI / 180), z = Math.sin(a * Math.PI / 180), y = hi + (lo - hi) * ((1 + Math.cos((a - low) * Math.PI / 180)) / 2) ** 1.8;
    const line = k => { const A = [S[0] + x * 1.8 * k, S[1], S[2] + z * 2.2 * k], B = [M[0] + x * 2.4 * k, M[1], M[2] + z * 3.3 * k]; return e => { const t = (e - A[1]) / (B[1] - A[1]); return P(...A.map((v, q) => v + (B[q] - v) * t)); }; };
    m.bar('pleat' + n + i, arm, line(1)(S[1]), line(1)(y), [4, 1], sleeve, { ref: [x, 0, z * 0.75] });
    if (y < M[1] - 0.8) m.bar('dark' + n + i, arm, line(0.8)(M[1] + 3), line(0.8)(y + 0.4), [4, 1], black, { ref: [x, 0, z * 0.75] });
  }
};
bell('_a', 'arm_l', [-5.7, 44, 0], [-10.2, 26, -2.2], 60, 28.6, 19.2);
m.taper('wrist_a', 'arm_l', Q([[-10, 27.4, -3], [-12.6, 26.4, -4.5]]), k(2), k(1.7), skin, { parts: 3 });
m.ball('palm_a', 'arm_l', P(-13.2, 26, -4.5), [5, 5, 4], skin, { cut: 1 });
[27.3, 26.3, 25.3, 24.3].forEach((y, i) => m.taper('finger_a' + i, 'arm_l', Q([[-12.2, y + 0.3, -5.6], [-13.8, y, -6.5], [-15.2, y - 0.3, -5.6], [-15.1, y - 0.4, -4.4]]), 1.3, 0.8, skin, { parts: 3 }));
m.taper('staff_d', 'arm_l', Q([[-11.2, 7.6, -5.4], [-12.2, 14, -5.2], [-13, 20, -5.4], [-13.8, 26, -5.2], [-14.4, 31, -5.4], [-15.4, 36.5, -5.2], [-16.1, 41.6, -5.2]]), 1.3, 2.3, wood, { parts: 7 });
m.taper('staff_u', 'arm_l', Q([[-16, 40.8, -5.2], [-16.8, 44.2, -5.2], [-19, 47.4, -5.2], [-19.6, 50.4, -5.2], [-19.2, 53.2, -5.2], [-17.4, 55.6, -5.2], [-16.2, 58.2, -5.2], [-16.5, 61.5, -5.2]]), 2.3, 0.4, wood, { parts: 12 });
m.taper('stub', 'arm_l', Q([[-16, 41.4, -5.2], [-16, 44.2, -5.4], [-16.2, 46.8, -5.2]]), 1.9, 0.7, wood, { parts: 4 });
m.taper('knot', 'arm_l', Q([[-15.8, 39.4, -5.4], [-17.7, 41.8, -6], [-17.6, 43.6, -5.8], [-16.2, 45, -5.4]]), 1.5, 0.8, wood, { parts: 5 });
m.taper('thorn', 'arm_l', Q([[-15, 37, -5.2], [-14.8, 38.6, -5.2], [-15, 40.2, -5.2]]), 1.1, 0.3, wood, { parts: 3 });
m.taper('crystal_u', 'arm_l', Q([[-16.2, 49.6, -5.2], [-16.3, 51.6, -5.2], [-16.4, 53.9, -5.2]]), k([2.5, 2.2]), 0.4, crystal, { parts: 5, ease: 1.3 });
m.taper('crystal_d', 'arm_l', Q([[-16.2, 50.4, -5.2], [-16.1, 48.4, -5.2], [-16, 46.4, -5.2]]), k([2.5, 2.2]), 0.7, crystal, { parts: 5, ease: 1.3 });

// ---- the other arm hangs, the hand limp
m.joint('arm_r', 'body', P(5.8, 44, 0));
bell('_b', 'arm_r', [5.7, 44, 0], [10.6, 26, -2.2], 40, 26.6, 19.6);
m.taper('wrist_b', 'arm_r', Q([[10.6, 24, -3.4], [10.8, 21.6, -3.8]]), k(1.8), k([2.2, 1.4]), skin, { parts: 3 });
[[9.6, 0.4, 18.8], [10.5, 0, 17.4], [11.4, 0, 17], [12.1, 0.5, 17.8]].forEach(([x, z, y], i) => m.taper('finger_b' + i, 'arm_r', Q([[10.3 + i * 0.4, 21.8, -3.9], [x, 20, -4.5 + z], [x + 0.2, y, -3.9 + z]]), 1.4, 0.5, skin, { parts: 3 }));
m.taper('thumb_b', 'arm_r', Q([[10.2, 22, -4], [8.8, 21.6, -4.6], [8.3, 20.4, -4.6]]), 1.3, 0.5, skin, { parts: 3 });

module.exports = { queen: m.done() };
