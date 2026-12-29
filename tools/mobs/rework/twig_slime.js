// Twig Slime (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 19 px tall, 22 px wide:
//   * a rounded cone of opaque pale lime jelly, widest just above the ground (20 px) and tucked in at the foot; a bright field in
//     the middle, a greener band round it, white gloss at the upper left and down the right side;
//   * fourteen thin dark olive-brown twigs stuck into it, most of them forked, standing out in all directions from the upper half
//     and the sides; the thickest one is rooted high in the middle, leans to the left and forks;
//   * the cross face: a short thick bent twig like a frown (a roof shape) on the left of the front, a long forked one beside it;
//   * a field of thirteen seeds low on the belly: dark green ovals with salmon cores, two of them big;
//   * pale olive shadows of the buried twig ends inside the jelly.
// Bones the animation moves (SpireMobModel.slime): cube, inside (the seeds, they lag behind), twig_a .. twig_d.
const { model, solid, mottle3, clamp, smooth, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

// Built 1.35 times as large as the art's own 19 px, so that a twig one pixel thick is as thin as in the art.
const K = 1.35, rad = d => d * Math.PI / 180;
// The art is seen from azimuth 16 (0 = the front, + = toward +x), 13 degrees from above; its axis stands at x = 11.5, ground 2.6.
const PSI = rad(16), TILT = rad(13), CX = 11.5, CY = 2.6, cs = Math.cos(PSI), sn = Math.sin(PSI);
const at = (sx, sy, d) => { const X = sx - CX; return [X * cs + d * sn, (sy - CY + d * Math.sin(TILT)) / Math.cos(TILT), X * sn - d * cs].map(v => v * K); };
const see = q => { const p = q.map(v => v / K), d = p[0] * sn - p[2] * cs; return [p[0] * cs + p[2] * sn + CX, p[1] * Math.cos(TILT) - d * Math.sin(TILT) + CY, d]; };
const line = (pts, v) => { let i = 0; while (i + 2 < pts.length && v > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((v - a[0]) / (b[0] - a[0])); };

// ---- colour: walls are painted lighter to make up for the game's shade; a colour that would leave the scale by that loses
// its hue (lime turns olive), so it is held back as a whole instead
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const hold = (c, n, gain = 1) => { const up = n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1], k = (0.8 / up) ** 0.6, v = hex(c), g = Math.min(gain * (0.8 / up) ** 0.4, 254 / k / Math.max(...v)); return toHex(v.map(q => q * g)); };
/** paint(p, n) returns the colour itself. */
const coat = (paint, gain) => solid(['#888888', '#888888'], { paint: (p, n) => hold(paint(p, n), n, gain) });

const PROFILE = [[0, 9.9], [1.48, 9.9], [3, 9.8], [5.5, 9.3], [8.2, 8.2], [10.8, 6.8], [12.8, 4.7], [14.1, 1.8]], TOP = 14.1;
const radius = (t, y) => line(PROFILE, y) * 1.015;
const dir = t => [Math.sin(rad(t)), 0, -Math.cos(rad(t))];
const skin = (t, y, out = 0) => scl(add(scl(dir(t), radius(t, y) + out), [0, y, 0]), K);   // y and out in pixels of the art
const surface = (sx, sy) => { for (let d = 14; d > -14; d -= 0.1) { const p = at(sx, sy, d), y = p[1] / K; if (y > 0 && y < TOP && Math.hypot(p[0], p[2]) <= K * radius(0, y)) return p; } return at(sx, sy, 0); };
const normal = p => { const y = p[1] / K, k = (radius(0, y - 0.6) - radius(0, y + 0.6)) / 1.2, h = Math.hypot(p[0], p[2]) || 1; return norm([p[0] / h, k, p[2] / h]); };
const near = (x, y, pts) => Math.min(...pts.slice(1).map((b, i) => { const a = pts[i], v = [b[0] - a[0], b[1] - a[1]], k = clamp(((x - a[0]) * v[0] + (y - a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2)); return Math.hypot(x - a[0] - v[0] * k, y - a[1] - v[1] * k); }));

// ---- the jelly: the twig ends seen through it, the gloss, one light field with a greener band round it
const BURIED = [[[[11, 11.4], [14, 10], [14.3, 8.8]], 0.75], [[[13.7, 11.4], [13.2, 10.6]], 0.6], [[[9.6, 11], [9, 10.5]], 0.6], [[[11.4, 8.6], [12.4, 7.4]], 0.75], [[[15.3, 10], [14.6, 9.6]], 0.5], [[[4.8, 7.1], [6.3, 7.7]], 0.4], [[[14.2, 6.3], [16, 5.7]], 0.45], [[[7.4, 11.6], [8.6, 12]], 0.6]];
// the gloss down the right side, as a line in space
const SHINE = [[20.1, 6.6], [20.7, 5.4], [20.7, 4.2], [20.1, 2.9]].map(q => surface(...q)), away = (p, a, b) => { const v = sub(b, a), k = clamp(dot(sub(p, a), v) / dot(v, v)); return len(sub(p, add(a, scl(v, k)))); };
const jelly = coat((p, n) => {
  const [x, y, d] = see(p), Y = p[1] / K;
  if (d > 0 && (near(x, y, [[9.2, 14.4], [9.9, 14.8]]) < 0.65 || near(x, y, [[6.6, 13.3], [7.6, 12.8]]) < 0.5 || near(x, y, [[6.1, 12], [5.6, 11.2]]) < 0.55)) return '#f2ffdc';
  if (SHINE.some((q, i) => i && away(p, SHINE[i - 1], q) < 0.85)) return '#f0ffd2';
  const side = blend('#bfe66c', '#aed65f', smooth((x - 13) / 6));                               // the band: darker toward the right
  if (Y < 0.74) return blend(side, '#b4dc64', 0.6);
  const v = Math.hypot((x - 11.6) / 7.7, (y - 7.8) / (y < 7.8 ? 6.5 : 7));
  const c = d > 0 ? blend(side, '#cff57c', smooth((1.06 - v) / 0.14)) : side;
  return d > 0 && v < 1 && BURIED.some(([pts, r]) => near(x, y, pts) < r) ? '#bcd873' : c;
}, 1.12);
const bark = solid(['#aaa644', '#95913b', '#807d32', '#6a6828'], { y: [2, 23], grad: 2, start: 0.4, paint: [mottle3(1, 2.2, 6)] }), barkDark = solid(['#898637', '#76732d', '#636024'], { y: [2, 18], paint: mottle3(0.7, 2, 2) });
const frown = solid(['#5c5e22', '#54561e', '#45471a'], { y: [10, 13], paint: mottle3(0.4, 2, 2) });

const m = model();
m.joint('cube', null, [0, 0, 0]);
/**
 * One facet of a round body: a sheet that shows only its outer side, cut to the exact outline between two azimuths, so that
 * neighbours meet in a clean edge. It starts at height y0 and is `l` model pixels long. Returns the height it reaches.
 */
const facet = (name, parent, t0, t1, y0, l, mat) => {
  const row = y => [skin(t0, y), skin(t1, y)], mid = y => scl(add(...row(y)), 0.5);
  let lo = y0, hi = TOP;
  for (let j = 0; j < 30; j++) { const c = (lo + hi) / 2; if (len(sub(mid(c), mid(y0))) < l) lo = c; else hi = c; }
  const a = mid(y0), b = mid(lo), up = norm(sub(b, a)); let n = norm(cross(up, sub(row(y0)[1], row(y0)[0]))); if (dot(n, dir((t0 + t1) / 2)) < 0) n = scl(n, -1);
  const half = [y0, lo].map(y => len(sub(...row(y))) / 2), w = Math.ceil(half[0] * 2 - 0.2);
  m.bar(name, parent, sub(a, scl(n, 0.5)), sub(b, scl(n, 0.5)), [w, 1], mat, { ref: n, mask: (f, u, v, W, L) => f === 'south' && Math.abs(u + 0.5 - W / 2) - 0.5 < half[0] + (half[1] - half[0]) * (L - v - 0.5) / L - 0.2 });
  return lo;
};
let rim = 0;
for (let k = 0; k < 12; k++) { let y = 0; [2, 4, 5, 5, 5, 3].forEach((l, i) => { y = facet(`gel${k}_${i}`, 'cube', k * 30 - 15, k * 30 + 15, y, l, jelly); }); rim = y; }
// a small lid closes the dome, and a core stands close behind the sheets
m.box('cube', [-2, rim * K - 0.9, -2], [4, 1, 4], jelly); m.tilt('lid', 'cube', [0, rim * K - 0.45, 0], [4, 1, 4], [0, 45, 0], jelly);
m.box('cube', [-7, 1, -7], [14, 11, 14], jelly);

// the seeds: dark ovals, lighter at one end, a salmon dot in the middle; [x, y, slope of the long axis in degrees, size]
m.joint('inside', 'cube', [0, 5, 0]);
const SEEDS = {   // width, length; rows from one end of the oval to the other: . cut, l light hull, d dark hull, p salmon
  tiny: { size: [1, 2], art: ['d', 'q'] },
  small: { size: [1, 3], art: ['l', 'q', 'd'] },
  mid: { size: [3, 3], art: ['.l.', 'lqd', '.d.'] },
  big: { size: [3, 4], art: ['.l.', 'lpd', 'dpd', '.d.'] },
  huge: { size: [3, 5], art: ['.l.', 'lpd', 'lpd', 'ddd', '.d.'] },
};
const INK = { l: '#86a344', d: '#5a7828', p: '#f0967a', q: '#cb7058' };
const seed = (i, c, along, kind) => {
  const n = normal(c), v = norm(sub(along, scl(n, dot(along, n)))), { size: [w, l], art } = SEEDS[kind], x = cross(v, n), o = add(c, scl(n, -0.2));
  // which letter lies at a point of the oval
  const pick = p => { const q = sub(p, c), r = art[Math.max(0, Math.min(l - 1, Math.floor(dot(q, v) + l / 2)))], u = Math.max(0, Math.min(w - 1, Math.floor(dot(q, x) + w / 2))); return r[u]; };
  m.bar('seed' + i, 'inside', add(o, scl(v, -l / 2)), add(o, scl(v, l / 2)), [w, 1], coat(p => INK[pick(p)] || INK.d), { ref: n, mask: (f, u, r, W, L) => f === 'south' && art[L - 1 - r][W - 1 - u] !== '.' });
};
const right = [cs, 0, sn], above = [0, 1, 0];
[[5.3, 4.8, -42, 'big'], [11.3, 4.6, 32, 'huge'], [3.25, 5.25, -30, 'tiny'], [4.3, 3.5, -38, 'small'], [6.9, 6.2, -5, 'mid'], [7.45, 3.55, 0, 'small'], [9.3, 5.5, 28, 'small'], [10.9, 2.85, 22, 'small'], [13.8, 3.8, 18, 'mid'], [13.7, 5.5, 25, 'tiny'], [15.3, 4.65, 5, 'tiny'], [15.1, 2.4, 0, 'small']]
  .forEach(([x, y, g, kind], i) => seed(i, surface(x, y), add(scl(right, Math.cos(rad(g))), scl(above, Math.sin(rad(g)))), kind));
[[92, 3, 10, 'small'], [112, 5.6, -20, 'small'], [136, 3.4, 30, 'big'], [158, 5, -10, 'small'], [178, 2.8, 20, 'small'], [-162, 5.4, -35, 'big'], [-138, 2.8, 5, 'small'], [-122, 5.2, 25, 'small'], [-100, 3, -25, 'small'], [-78, 4.6, 15, 'small']]
  .forEach(([t, y, g, kind], i) => seed(20 + i, skin(t, y), add(scl([Math.cos(rad(t)), 0, Math.sin(rad(t))], Math.cos(rad(g))), scl(above, Math.sin(rad(g)))), kind));

// the twigs: points on the art [x, y, depth against the root], width; the root sits on the skin and sinks in
const twig = (name, parent, pts, widths, mat = bark, rootDepth) => {
  const s = surface(pts[0][0], pts[0][1]), d = rootDepth ?? see(s)[2], P = pts.map(([x, y, k = 0]) => at(x, y, d + k));
  if (rootDepth === undefined) P[0] = add(P[0], scl(norm(sub(P[0], P[1])), 1));
  return m.chain(name, parent, P, widths, mat);
};
const main = (letter, x, y) => m.joint('twig_' + letter, 'cube', surface(x, y));
main('a', 9.9, 12);
twig('big', 'twig_a', [[9.9, 12], [6.9, 14.6, 1.5], [4.6, 17, 1.7], [2.7, 18.4, 1.6]], [[2, 2], [2, 1], 1], barkDark); twig('big_f', 'big', [[7.3, 14.6, 0], [7.5, 16, 0.4], [6.5, 18.4, 0.4]], [1, 1], bark, see(surface(9.9, 12))[2] + 1.4);
main('b', 10.6, 14.2);
twig('tw_b', 'twig_b', [[10.6, 14.2], [12.4, 16.2, 0.8], [12.9, 17.3, 0.9], [14.9, 18.8, 1]], [1]);
main('c', 13.9, 12.4);
twig('tw_c', 'twig_c', [[13.9, 12.4], [14.2, 14, 1.6], [15.3, 16, 2.4], [16, 18.4, 2.8]], [1]); twig('tw_c_f', 'twig_c', [[15.4, 16.1, 0], [16.2, 16.9, 0.6]], [1], bark, see(surface(13.9, 12.4))[2] + 2.4);
main('d', 15.6, 11);
twig('tw_d', 'twig_d', [[15.6, 11], [17.4, 13, 1.2], [19.5, 15.8, 1.6]], [1], barkDark); twig('tw_d_f', 'twig_d', [[17.4, 13, 0], [19.1, 14.2, 0.6]], [1], bark, see(surface(15.6, 11))[2] + 1.2);
twig('tw_e', 'cube', [[17.4, 9.9], [18.6, 10.8, 0.5], [19.1, 11.5, 0.5], [19.8, 12.6, 0.2]], [1]); twig('tw_e_f', 'cube', [[18.6, 10.7, 0], [20, 11.2, 0.6]], [1], bark, see(surface(17.4, 9.9))[2] + 0.5);
twig('tw_g', 'cube', [[19.3, 8.3, 0], [21.8, 9.5, -0.6]], [1], bark, -1.5); twig('tw_g_f', 'cube', [[20.5, 8.7, 0], [20.6, 9.6, -0.6]], [1], bark, -1.8);
twig('face_r', 'cube', [[13.5, 8], [16, 7.8, 0.3], [17.5, 7.1, -0.2], [19.3, 7.3, -0.7]], [1], barkDark); twig('face_r_f', 'cube', [[14.8, 7.8, 0], [15.6, 6.9, 0.2]], [1], bark, see(surface(13.5, 8))[2] + 0.3); twig('face_r_g', 'cube', [[16.9, 7.3, 0], [18.3, 7.8, 0]], [1], bark, see(surface(13.5, 8))[2] + 0.2);
twig('tw_h', 'cube', [[16.3, 5.4], [18.3, 4.2, 0.2], [20.6, 3.6, 0]], [1], barkDark); twig('tw_h_f', 'cube', [[18.3, 4.2, 0], [18.9, 5, 0.3]], [1], bark, see(surface(16.3, 5.4))[2] + 0.3);
// the frown: two thick halves like a roof, a thin twig to the left
{ const f = ([x, y], o = 0.2) => add(surface(x, y), scl(normal(surface(x, y)), o)), a = f([7.5, 8.05]), b = f([9.6, 9.3]), c = f([11, 8.1]); m.bar('frown_l', 'cube', a, b, [2, 1], frown, { ref: normal(b), over: 0.5 }); m.bar('frown_r', 'cube', b, c, [2, 1], frown, { ref: normal(b) }); m.bar('frown_s', 'cube', f([9.3, 9.85], 0), f([6.7, 9.95], 0), [1, 1], frown, { ref: normal(b) }); }
twig('tw_i', 'cube', [[4.1, 7], [2, 7, 0.8], [0, 6.6, 0.8]], [1]); twig('tw_i_f', 'cube', [[1.9, 7, 0], [0.6, 7.8, 0]], [1], bark, see(surface(4.1, 7))[2] + 0.8);
twig('tw_j', 'cube', [[6.7, 11.3], [4.3, 10, 1.8], [2.6, 9.7, 2], [1.2, 10.3, 2]], [1]);
twig('tw_k', 'cube', [[5.9, 12.9], [3.9, 14.1, 0.8]], [1]);
twig('tw_l', 'cube', [[4.2, 10.2, 0], [2.9, 11.6, -0.8], [1.2, 12.3, -1]], [1], bark, -2); twig('tw_l_f', 'cube', [[2.9, 11.5, 0], [2.9, 12.5, 0]], [1], bark, -2.8);
twig('tw_m', 'cube', [[10.6, 15.6, 0], [8.9, 16.7, -0.6], [8.3, 17.9, -0.7]], [1], bark, -2); twig('tw_m_f', 'cube', [[9.6, 16.2, 0], [9.3, 17.1, -0.4]], [1], bark, -2.3);
// the far side: more of the same
[[150, 9.5, 4.6, 3], [-140, 10.8, 4.4, 3.2], [178, 6.2, 4.6, 1.4], [110, 7, 3.6, 2], [-105, 6.4, 3.8, 1.6], [-165, 12, 3, 2.4]].forEach(([t, y, l, up], i) => {
  const a = skin(t, y, -0.8), b = add(a, add(scl(dir(t + 8), l * 0.6 * K), [0, up * 0.45 * K, 0])), c = add(b, add(scl(dir(t - 20), l * 0.5 * K), [0, up * 0.7 * K, 0])), d = add(b, add(scl(dir(t + 60), 1.7), [0, 1.2, 0]));
  m.chain('back' + i, 'cube', [a, b, c], [1], i % 2 ? barkDark : bark); m.bar('back_f' + i, 'cube', b, d, [1, 1], bark);
});

module.exports = { twig_slime: m.done() };
