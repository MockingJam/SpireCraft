// Shrinker Beetle (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28/29. Read off the art at 20 px tall, 26 px long:
//   * two long yellow wing cases, together one smooth teardrop dome 15 px long that ends in a low point; two orange leaf-shaped
//     marks on the side of each (a slim one, a big one, both darker at the lower end) and two more on top; a strip of green back
//     shows between them;
//   * a yellow collar plate in front of them with its own peak, narrowing downward, orange below;
//   * a mossy green wedge head that rises in one line from a rounded nose to a pointed hood; big oval mint eyes with a glint;
//   * two slim curved yellow mandibles; two very long antennae of separate pale ice-blue beads on a thin dark thread, thrown up
//     and forward, each ending in a V of two beads;
//   * green belly with pale seams, six thin bent legs: slate thighs, olive feet; the hind thighs thick, their knees high.
// The art is seen from about yaw -70: across = 16 + 0.36 x + 0.93 z.
// Built 1.5 times as large as the art grid (K), so that eyes and marks have enough pixels; all numbers below are art pixels.
// Bones the animation moves (SpireMobModel.beetle): body, shell_l, shell_r, head, antennae, leg_l0..2, leg_r0..2.
const { model, solid, stripe3, fade3, mottle3, noise3, smooth, add, sub, scl, dot, cross, norm, len } = require('../sculpt');

const K = 1.5, k = p => p.map(v => v * K), art = f => (p, n) => f(p.map(v => v / K), n);
const mat = (ramp, { y, paint = [], ...o }) => solid(ramp, { ...o, y: y.map(v => v * K), paint: [].concat(paint).map(art) });
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => rgb(a).map((v, i) => v + (rgb(b)[i] - v) * Math.max(0, Math.min(1, t)));
/** A colour with its hue kept: the painter lightens faces that are not lit from above, and a red that is cut off at 255 turns yellow olive. */
const hue = (c, n) => { const lit = n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1], up = (0.8 / lit) ** 0.6, f = Math.min(1, 255 / up / Math.max(...c)); return '#' + c.map(v => Math.round(Math.min(255, v * f)).toString(16).padStart(2, '0')).join(''); };
const brush = p => (noise3(p, 4, 3) - 0.5) * 0.5;
const gold = f => mat(['#ebdd7d', '#e5bf67'], { y: [3, 12], paint: (p, n) => hue(f(p, n), n) });
const shell = gold(p => mix('#fbec86', '#f4c974', smooth((6 - p[1]) / 2.4) * 0.8 + brush(p)));
const mark = gold(p => mix('#eeb552', '#cba14c', smooth((6 - p[1] + (p[2] < 0.6 ? 0.8 : 0)) / 1.3) * 0.85));
const collar = gold(p => mix('#fbec8c', '#efb268', smooth((8.7 - p[1]) / 1.6) + brush(p)));
const moss = mat(['#a9b660', '#9ca85c', '#909a5c', '#848d58'], { y: [4, 12], grad: 2, start: 0.5, paint: [mottle3(0.4, 4, 2), fade3('#8c9c3e', { at: p => p[2] - p[1] * 0.4, from: -11, to: -14, amount: 0.7 })] });
const belly = mat(['#919964', '#838b56', '#767e4c', '#6a7244'], { y: [2, 11], grad: 2, start: 0.6, paint: stripe3('#a9b468', { at: p => p[2] + p[1] * 0.15, period: 3, width: 0.5, soft: 0.5, amount: 0.8 }) });
const bead = mat(['#d4f4f4', '#c9eceb', '#b8e0e2'], { y: [8, 20], grad: 0.8, start: 0.6, glow: true }), thread = mat(['#4a5a4c', '#36453a'], { y: [8, 20] });
const EYE = [-3.45, 7.1, -9], ED = norm([-1, 0.22, -0.42]), EU = norm(sub([0, 1, 0], scl(ED, ED[1]))), EF = cross(ED, EU);   // out, up, forward
const eyeRim = mat(['#c4f8d8', '#b8efcd'], { y: [5.5, 8.7], glow: true }), eye = mat(['#aee6bd', '#a4ddb3', '#98d2a8'], { y: [5.8, 8.4], glow: true }), glint = mat(['#fafffc', '#f2fcf6'], { y: [5, 9], glow: true });
const horn = mat(['#fff084', '#f8e270', '#f0c45c'], { y: [3, 6], grad: 1.6 });
const thigh = mat(['#7f939c', '#6c8088', '#6c787a', '#71756c'], { y: [0, 7], grad: 2.2, start: 0.4, paint: mottle3(0.4, 2.5, 4) }), foot = mat(['#8a856c', '#77725c', '#6a6654'], { y: [0, 3], grad: 1.2 });

const m = model();
const taper = (name, parent, pts, w0, w1, mt, o) => { const x = v => (Array.isArray(v) ? k(v) : v * K); return m.taper(name, parent, pts.map(k), x(w0), x(w1), mt, o); };
/**
 * A smooth surface: rows of points (cross-sections), over every facet between two rows a slab whose outer face lies on it. wide:
 * 0 = as wide as the narrower end (no corner stands out), 1 = as the wider end (no gap).
 */
const skin = (name, parent, rows, mt, { close = false, t = 2, over = 0.25, wide = 0.65 } = {}) => rows.slice(1).forEach((R1, i) => {
  const R0 = rows[i], n = R0.length, mid = scl([...R0, ...R1].reduce(add), 1 / n / 2);
  for (let j = 0; j < n - (close ? 0 : 1); j++) {
    const q = (j + 1) % n, A = scl(add(R0[j], R0[q]), 0.5), B = scl(add(R1[j], R1[q]), 0.5), y = norm(sub(B, A)), flat = v => sub(v, scl(y, dot(v, y)));
    const a0 = flat(sub(R0[q], R0[j])), a1 = flat(sub(R1[q], R1[j]));
    let z = norm(cross(y, add(a0, a1))); if (dot(z, sub(scl(add(A, B), 0.5), mid)) < 0) z = scl(z, -1);
    const x = cross(y, z), w = (Math.min(len(a0), len(a1)) * (1 - wide) + Math.max(len(a0), len(a1)) * wide + 0.1) * K, W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2);
    const l = len(sub(B, A)) * K, N = Math.max(1, Math.round(l + 2 * over - 2 * g));
    m._put(m._add(`${name}${i}${'abcdefgh'[j]}`, parent, k(A), [0, 1, 2].map(c => [x[c], y[c], z[c]])), [-W / 2, (l - N) / 2, -t - g], [W, N, t], mt, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
  }
});
/** The same rows drawn n times as fine, along a smooth curve; and rows moved d inward. */
const finer = (rows, n) => Array.from({ length: n + 1 }, (_, q) => {
  const L = rows.length - 1, f = q / n * L, i = Math.min(L - 1, Math.floor(f)), t = f - i, R = c => rows[Math.max(0, Math.min(L, c))];
  return rows[0].map((_, j) => [0, 1, 2].map(o => { const [a, b, c, d] = [-1, 0, 1, 2].map(e => R(i + e)[j][o]); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); }));
});
const inward = (rows, d, c = R => [0, 1, 2].map(i => (Math.min(...R.map(p => p[i])) + Math.max(...R.map(p => p[i]))) / 2)) => rows.map(R => R.map(p => { const v = sub(p, c(R)); return sub(p, scl(norm(v), Math.min(d, len(v) * 0.6))); }));
/**
 * A marking laid on a surface of rows: thin flat pieces along a smooth line, each lying on the facet under it, so that their
 * own straight edges are the outline. pts are given in the picture that see(p) makes of a point; size(t) = width from 0 to 1.
 */
const decal = (name, parent, rows, see, pts, size, n, mt) => {
  const find = q => { let best = [1e9]; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[0].length - 1; j++) for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) {
    const e = (R, t) => add(scl(R[j], 1 - t), scl(R[j + 1], t)), p = add(scl(e(rows[i], b / 8), 1 - a / 8), scl(e(rows[i + 1], b / 8), a / 8)), v = see(p), d = Math.hypot(v[0] - q[0], v[1] - q[1]);
    if (d < best[0]) { const z = norm(cross(sub(e(rows[i + 1], 0.5), e(rows[i], 0.5)), sub(rows[i][j + 1], rows[i][j]))); best = [d, p, dot(z, [-0.6, 0.8, 0]) < 0 ? scl(z, -1) : z]; }
  } return best; };
  const line = finer(pts.map(p => [[...p, 0]]), n).map(R => find(R[0]));
  for (let i = 0; i < n; i++) {
    const [, a, na] = line[i], [, b, nb] = line[i + 1], z0 = norm(add(na, nb)), v = sub(b, a), l = len(v) * K, w = size((i + 0.5) / n) * K, W = Math.max(1, Math.round(w + 0.6)), g = Math.max(-0.42, (w - W) / 2), N = Math.max(1, Math.round(l + 0.5 - 2 * g)), y = norm(v), z = norm(sub(z0, scl(y, dot(z0, y)))), x = cross(y, z);
    m._put(m._add(name + '_' + i, parent, k(a), [0, 1, 2].map(c => [x[c], y[c], z[c]])), [-W / 2, (l - N) / 2, -1 - g + 0.16], [W, N, 1], mt, { inflate: +g.toFixed(3) });
  }
};

m.joint('body', null, k([0, 4, 1]));
// ---- the green body under the shells
m.bar('trunk', 'body', k([0, 6.2, -5.4]), k([0, 6, 3.6]), [11, 8], belly);
skin('belly', 'body', [[-6.4, 3.4, 5.4, 4.2], [-3, 5.6, 4.6, 2.7], [2.5, 6, 4, 2.3], [6.5, 4.6, 4.2, 2.8], [9.4, 1.9, 4.9, 4]].map(([z, h, y, b]) => [[-h, y, z], [-h * 0.6, b, z], [h * 0.6, b, z], [h, y, z]]), belly);
m.bar('back', 'body', k([0, 9.1, -3.6]), k([0, 9.1, 4]), [5, 4], belly); m.bar('back_b', 'body', k([0, 9.1, 3.6]), k([0, 6.8, 8.4]), [4, 3], belly, { over: 0.3 });
// ---- collar: a clean plate over the shoulders, broad above, running to a point below; its front rim stands up in a peak
m.box('body', [-6, 6.5, -9], [12, 7, 3], belly);
for (const s of [1, -1]) {
  const side = p => [p[0] * s, p[1], p[2]], n = s > 0 ? 'l' : 'r';
  taper('collar_' + n, 'body', [[0.3, 10.9, -3.9], [-3, 10.4, -4.1], [-5.2, 8.7, -4.7], [-6.1, 6.7, -5.4], [-6, 4.9, -5.9]].map(side), [2.4, 1.4], [0.7, 1.2], collar, { ref: [0, 1, 0], parts: 6 });
  taper('nape_' + n, 'body', [[0.3, 9.6, -4.9], [-2.8, 9.1, -4.9], [-4.6, 7.4, -5], [-5, 5.4, -5]].map(side), [2, 1.8], [2, 1.6], belly, { ref: [0, 1, 0], parts: 5 });
  taper('rim_' + n, 'body', [[0.3, 11.5, -4.8], [-2.6, 11, -5], [-5, 9.2, -5.4], [-6.1, 7, -5.8]].map(side), [0.8, 1.4], [0.5, 1], collar, { ref: [0, 1, 0], parts: 5 });
}

// ---- wing cases: half a dome each, turned in and down to a low point at the back
m.joint('shell_l', 'body', k([-0.8, 10.6, -3]));
const dome = finer([
  [[-1.1, 10, -2.6], [-3, 10.5, -2.9], [-5.1, 8.9, -3.5], [-6.2, 6.6, -4.4], [-6.2, 4.7, -5]],
  [[-1.2, 10.7, 0], [-3, 11.3, -0.3], [-5.7, 9.2, -0.7], [-6.9, 6.4, -1.2], [-6.9, 3.7, -1.5]],
  [[-1.2, 10.6, 3], [-3, 11, 2.8], [-5.5, 8.9, 2.5], [-6.7, 6, 2.2], [-6.7, 3.1, 2]],
  [[-1, 9.6, 6], [-2.5, 10, 5.8], [-4.7, 8.1, 5.6], [-5.7, 5.7, 5.3], [-5.7, 3.1, 5.1]],
  [[-0.7, 8.1, 8.4], [-1.9, 8.4, 8.3], [-3.4, 7, 8], [-4.1, 5.4, 7.8], [-4.1, 3.6, 7.6]],
  [[-0.4, 6.9, 10], [-1.1, 6.9, 9.9], [-1.8, 6.2, 9.7], [-2.1, 5.4, 9.6], [-2.1, 4.4, 9.4]],
  [[-0.1, 5.9, 10.9], [-0.4, 5.8, 10.9], [-0.7, 5.6, 10.8], [-0.8, 5.3, 10.8], [-0.7, 5, 10.7]]], 9);
skin('case_l', 'shell_l', dome, shell, { wide: 0.35 });
skin('fill_l', 'shell_l', inward(finer(dome, 6), 0.32), shell, { wide: 0.85 });   // the same colour just under it, so that no seam shows dark
// the marks: a slim leaf and a big one on the flank, as the art shows them (across, up), two on top (length, out)
const flank = p => [16 - 0.36 * p[0] + 0.93 * p[2], p[1]], above = p => [p[2], -p[0]], lens = (a, w, b) => t => (t < 0.5 ? a + (w - a) * Math.sin(Math.PI * t) : b + (w - b) * Math.sin(Math.PI * t));
decal('slim_l', 'shell_l', dome, flank, [[15.5, 9.2], [16.5, 7.4], [17.6, 5.7], [18.8, 4.4]], lens(0.3, 1.8, 0.25), 7, mark);
decal('biga_l', 'shell_l', dome, flank, [[17.9, 8.9], [19.1, 7.2], [20.2, 5.6], [21.4, 4.6]], lens(0.3, 1.6, 0.3), 7, mark);
decal('bigb_l', 'shell_l', dome, flank, [[17.9, 8.9], [20.2, 7.7], [21.9, 6.1], [23, 4.6]], lens(0.3, 2, 0.6), 7, mark);
decal('bigc_l', 'shell_l', dome, flank, [[17.9, 8.9], [20.8, 8.1], [23, 6.6], [24.2, 4.4]], lens(0.3, 1.5, 0.4), 7, mark);
decal('bigd_l', 'shell_l', dome, flank, [[19.8, 5.4], [21.4, 4.75], [23, 4.4], [24.4, 4.5]], lens(0.3, 0.95, 0.3), 5, mark);
decal('topa_l', 'shell_l', dome, above, [[-1.8, 3.7], [0, 4.1], [1.6, 4.2]], lens(0.3, 1.4, 0.3), 4, mark);
decal('topb_l', 'shell_l', dome, above, [[2.4, 3.6], [4.6, 3.8], [6.8, 3.2], [8.8, 2.2]], lens(0.3, 1.6, 0.3), 7, mark);

// ---- head: a few plain round masses: skull, nose, and a brow that rises in one line to the tip of the hood
m.joint('head', 'body', k([0, 6.5, -6.4]));
const wedge = finer([[-11.4, 1.2, 0.6, 7, 6.1, 5.2], [-10.5, 2.5, 1.1, 8, 6.3, 4.6], [-9.3, 3.3, 1.4, 9.2, 6.8, 4.4], [-8.1, 3.8, 1, 10.6, 7.1, 4.3], [-7.1, 4, 0.45, 11.9, 7.3, 4.4], [-6.3, 4, 0.4, 10.4, 7.3, 4.6]].map(([z, hx, tx, top, mid, bot]) => { const b = [hx * 0.7 + 0.1, mid + (top - mid) * 0.6]; return [[hx * 0.7, bot, z], [-hx * 0.7, bot, z], [-hx, mid, z], [-b[0], b[1], z], [-tx, top, z], [tx, top, z], [b[0], b[1], z], [hx, mid, z], [hx * 0.7, bot, z]]; }), 7);
skin('skull', 'head', wedge, moss, { wide: 0.35 });
skin('brain', 'head', inward(finer(wedge, 4), 0.32), moss, { wide: 0.8 });   // the same colour just under it, so that no seam shows dark
m.tilt('nose', 'head', k([0, 6.1, -11.2]), [3, 2, 1], [0, 0, 0], moss, { inflate: 0.1 });
// the eye: a leaning oval lens, sunk into the cheek: a pale rim, a mint dome, one glint. Each layer is an eight-sided plate
const LEAN = 24 * Math.PI / 180;
[[1.45, 1.12, 0.1, eyeRim], [1.12, 0.82, 0.38, eye]].forEach(([a, c, out, mt], i) => {
  for (let q = 0; q < 4; q++) {
    const t = q * Math.PI / 4, D = 2 * K * Math.hypot(a * Math.cos(t), c * Math.sin(t)), side = 2 * K * Math.min(a, c) * 0.52, y = add(scl(EF, Math.cos(t + LEAN)), scl(EU, Math.sin(t + LEAN))), z = ED, x = cross(y, z);
    const H = Math.ceil(D - 0.01), g = Math.max(-0.42, (D - H) / 2), W = Math.max(1, Math.round(side - 2 * g));
    m._put(m._add(`eye_l${i}${q}`, 'head', k(add(EYE, scl(ED, out))), [0, 1, 2].map(j => [x[j], y[j], z[j]])), [-W / 2, -H / 2, -1 - g], [W, H, 1], mt, { inflate: +g.toFixed(3) });
  }
});
{ const c = add(add(EYE, scl(ED, 0.44)), add(scl(EF, 0.35), scl(EU, 0.38))), y = add(scl(EF, Math.cos(LEAN)), scl(EU, Math.sin(LEAN))); m.bar('eye_l9', 'head', k(sub(c, scl(y, 0.4))), k(add(c, scl(y, 0.4))), [1, 1], glint, { ref: ED, inflate: -0.2 }); }
taper('mandible_l', 'head', [[-2.3, 5.6, -10], [-3.1, 4.8, -9.9], [-3.2, 3.8, -10.6], [-2.5, 3.3, -11.6], [-1.5, 3.8, -12.4]], 1.25, 0.25, horn, { parts: 6, ease: 1.4 });

// ---- antennae: beads on a thread; a bead is a short rod with a thinner, longer one in it, so that its ends are round
m.joint('antennae', 'head', k([0, 8.6, -8.8]));
const feeler = (n, beads, threads) => {
  beads.forEach(([a, b], i) => { const d = norm(sub(b, a)), one = (nm, w, cut) => m.taper(nm, 'antennae', [k(add(a, scl(d, cut))), k(sub(b, scl(d, cut)))], w * K, w * K, bead, { parts: 1 }); one(`bead_${n}${i}`, 0.88, 0.24); one(`core_${n}${i}`, 0.6, 0); });
  threads.forEach(([a, b], i) => m.taper(`thread_${n}${i}`, 'antennae', [k(a), k(b)], 0.34 * K, 0.34 * K, thread, { parts: 1 }));
};
// the far one runs forward and low, the near one straight up and over; each ends in an open V
const A = [[[-1.6, 8.6, -8.4], [-1.8, 10.4, -9]], [[-2.1, 11, -9.3], [-3, 12, -11.1]], [[-3.5, 12.4, -12], [-4.4, 13.1, -13.6]], [[-4.8, 13.8, -14.2], [-5.4, 15.5, -15.1]], [[-5.5, 16.6, -15], [-4.6, 17.2, -13]], [[-5.5, 16.6, -15.2], [-6.1, 18.6, -15.8]]];
const E = [[[1.6, 8.6, -8], [1.4, 10.4, -9.2]], [[1.8, 11.4, -9.9], [2.6, 13.4, -10.4]], [[3, 14.6, -10.9], [3.8, 16.5, -11.6]], [[4.2, 17.4, -12.4], [4.8, 18.7, -14.1]], [[5, 19, -15.6], [5.3, 19.8, -17.5]], [[5, 18.9, -15.6], [4.5, 17.2, -16.7]]];
const link = b => [0, 1, 2, 3].map(i => [b[i][1], i < 3 ? b[i + 1][0] : b[4][0]]);
feeler('a', A, link(A)); feeler('b', E, link(E));

// ---- legs: thigh, thin shin, small foot; the first pair is caught in mid-step, as in the art
const leg = (n, [hip, knee, ankle, toe], w) => {
  m.joint(n, 'body', k(hip));
  taper(n + '_up', n, [hip, scl(add(hip, knee), 0.5), knee], w, w * 0.72, thigh, { parts: 3 }); taper(n + '_low', n, [knee, ankle], 0.95, 0.75, thigh, { parts: 2 }); taper(n + '_foot', n, [ankle, toe], 0.9, 0.5, foot, { parts: 2 });
};
leg('leg_r0', [[4.2, 4.3, -4.8], [5.4, 2.2, -8], [5.9, 1.2, -10.6], [6, 0.6, -12.8]], 1.3);
leg('leg_l0', [[-4.2, 4.3, -4.6], [-5.8, 3, -6.2], [-6.4, 1.4, -7.6], [-6.6, 0.6, -9.6]], 1.3);
leg('leg_l1', [[-5.2, 3.6, -2.4], [-7.8, 5, -2.4], [-8.8, 1.2, -1.6], [-9.3, 0.5, 0.1]], 1.35);
leg('leg_l2', [[-5.2, 3.2, 1.2], [-8.2, 6.6, 3], [-9, 1.4, 3.6], [-9.4, 0.6, 5.6]], 1.9);
m.mirror(/^(shell_l|eye_l\d|mandible_l|leg_l[12])/);

module.exports = { shrinker_beetle: m.done() };
