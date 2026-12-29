// Terror Eel (Act 1, Underdocks, elite) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 37 px tall, 78 px long:
//   * a gulper eel: more than half of it is the head, one long wedge that climbs from a hooked beak on the ground to a high skull;
//   * the mouth runs slanting up along the whole head: black gaps between ragged teeth in the colours of the jaws;
//   * bulging pale eyeballs of every size over both flanks and the back, red irises, some with two in one ball;
//   * behind the corner of the jaw a deep sagging belly with three gill slashes, then the tail climbs steeply and hooks over;
//   * one smooth half-moon fin on the skull, yellow with a burning orange rim, two small lobes like it at the end of the tail;
//   * slate-blue hide with dark mottling behind, sand-coloured belly; red slashes on the snout, jagged stripes from orange to yellow.
// Points are written as [gx, gy], the grid of the art (gx 0 = tip of the beak); z = gx - 39.
// Bones the animation moves (SpireMobModel.eel): body, head, body_2, tail, tail_tip.
const { model, solid, spot3, mottle3, noise3, smooth, sub, scl, len } = require('../sculpt');

const Z = 39, at = ([gx, gy], x = 0) => [x, gy, gx - Z], art = p => [p[2] + Z, p[1]];
const line = pts => v => { let i = 0; while (i < pts.length - 2 && v > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]); };
const segDist = ([x, y], [a, b], [c, d]) => { const k = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(x - a - k * (c - a), y - b - k * (d - b)); };
/** Is q inside the outline (or closer to it than `m`)? */
const inside = (poly, q, m = 0.3) => {
  let c = false, d = 99;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [e, f] = poly[j]; if ((b > q[1]) !== (f > q[1]) && q[0] < (e - a) * (q[1] - b) / (f - b) + a) c = !c; d = Math.min(d, segDist(q, poly[i], poly[j])); }
  return c || d < m;
};

// ---- the markings, traced on the art
const STRIPES = [
  ['#ff6b00', [[43, 28.5], [46.6, 28.5], [46.8, 23.5], [44.7, 20.2], [45.2, 23.6]]],
  ['#ff7a00', [[49.3, 18], [51.8, 17.9], [50, 15.4], [47.3, 14], [47.9, 16.6]]],
  ['#ff9a12', [[54, 22.2], [57, 22.2], [57.9, 17], [56.4, 13.2], [53.3, 12], [55.4, 14.6], [56, 17]]],
  ['#ffab10', [[57, 23], [60.2, 23.4], [64, 20.4], [64.2, 17], [62.9, 18], [61.4, 20.2], [59, 21.4]]],
  ['#ffab10', [[62.8, 16], [64.2, 16], [63.4, 13.2], [62.6, 13.6]]],
  ['#ffac14', [[61, 26], [61.6, 28], [66, 26.3], [67.7, 24.2], [64.4, 24.9]]],
  ['#ffb21c', [[61.8, 30.3], [62.8, 33.6], [65, 31.4], [67, 29.5], [64, 30.4]]],
  ['#ffb820', [[65.2, 36.2], [67.9, 37.5], [67.5, 34], [66.8, 32.6], [66.3, 35]]],
  ['#ffb820', [[69, 35], [70, 37.4], [71.6, 36.4], [70.2, 34.8]]],
];
const SLASHES = [[[7, 12.8], [7.5, 11.8]], [[9.1, 14.2], [9.4, 12.8]], [[10.8, 15.6], [10.9, 13.9]], [[12.6, 17.2], [13.3, 13.9]], [[19, 21], [19.8, 16]], [[21, 21.6], [21.5, 15.6]]];
const GILLS = [[[48.8, 9.4], [49.1, 8]], [[50.2, 10], [51.4, 5.2]], [[53, 9], [52, 4]], [[54.6, 8.8], [54.6, 4.2]]];
const EYES = [];   // filled below: a shadow lies round every one of them
const sandLine = line([[0, -2], [5, 1.6], [9, 4.6], [14, 5], [20, 7], [27, 9], [35, 10.4], [43, 13], [44.5, 12.6], [47, 9.8], [51, 8.3], [56, 7.6], [61, 8.6], [65, 12], [67.4, 17], [68.4, 23], [66.8, 33], [67.6, 34], [70, 34]]);
const hide = solid(['#7898b5', '#6c8ba8', '#62809d', '#57738e', '#4c667e'], { y: [0, 37], grad: 2.4, start: 0.4, paint: [
  mottle3(0.5, 6, 3),
  p => { const [x, y] = art(p); return x < 12 && y < 9 ? { color: '#35506a', t: 0.5 * smooth((9 - y) / 7) } : 0; },             // the beak is darker
  spot3('#3b5268', { cell: 2.6, r: 1.15, seed: 5, chance: 0.9, amount: 1, where: p => { const [x, y] = art(p); return x > 24 && y > Math.max(sandLine(x) + 4, x < 43 ? 21.5 + (43 - x) * 0.1 : 0) && x < 66; } }),
  p => { const q = art(p); let t = 0; for (const [c, r] of EYES) t = Math.max(t, smooth((r + 1.5 - Math.hypot(q[0] - c[0], q[1] - c[1])) / 1.4)); return t > 0.05 ? { color: '#3d566d', t: t * 0.75 } : 0; },
  p => { const [x, y] = art(p), d = x > 62 ? (x - (line([[8, 62], [12, 65.4], [17, 67.6], [24, 68.4], [30, 67.2], [33, 67.4], [40, 80]])(y))) * 1 : sandLine(x) - y, t = smooth((d + (noise3(p, 3, 7) - 0.5) * 2.4) / 2.2 + 0.5);
    if (t < 0.04) return 0;
    const k = noise3(p, 5, 9) * 0.35 + smooth((9 - y) / 8) * 0.65, m = (a, b) => Math.round(a + (b - a) * k).toString(16).padStart(2, '0');
    return { color: '#' + m(0xc4, 0xa6) + m(0xb7, 0x9a) + m(0xa3, 0x8a), t: t * 0.96 }; },
  p => { const q = art(p); for (const [a, b] of GILLS) if (segDist(q, a, b) < 0.5) return '#26303a'; return 0; },
  p => { const q = art(p); for (const [a, b] of SLASHES) if (segDist(q, a, b) < 0.62) return '#ff2c12'; return 0; },
  p => { const q = art(p); for (const [c, poly] of STRIPES) if (inside(poly, q)) return c; return 0; },
] });
const dark = solid(['#1d1814', '#14110f'], { y: [0, 16] });
const finFill = solid(['#dcb458', '#d0a84e', '#c2973f'], { y: [25, 33], grad: 1.6, start: 0.4 });
const rim = solid(['#ffb052', '#ff933a', '#f46a34'], { y: [25, 33], grad: 1.4, start: 0.6, glow: true });
const veil = solid(['#93a5b0', '#7f929f', '#6b7f8d'], { y: [25, 33], grad: 1.5, start: 0.5 });

const m = model();
/**
 * A piece of the profile: its edge runs from A to B on the art, the flesh lies below it (side -1) or above it (side 1).
 * layers: [width, distance from the edge, thickness] - a wide one and a narrow higher one make a round back.
 */
function slab(name, parent, A, B, side, layers, mat = hide, over = 0.5) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l * side, (B[0] - A[0]) / l * side];
  layers.forEach(([w, inset, t], i) => { const k = inset + t / 2, s = q => at([q[0] + n[0] * k, q[1] + n[1] * k]); m.bar(name + '_' + 'abcd'[i], parent, s(A), s(B), [w, t], mat, { over }); });
}
/** An eyeball: x, middle on the art, its height, its depth, irises as [forward, up, radius] in pixels; big ones are round lumps, small ones three crossing boxes. */
function eye(name, parent, c, x, D, w, irises, { ball, shadow = true, glint = true } = {}) {
  const C = at(c, x), R = D / 2, dir = ([dx, dy, , e]) => { if (e) return scl(e, 1 / len(e)); const a = dx / R, b = dy / R, l = Math.max(1, Math.hypot(a, b)); return [-Math.sqrt(Math.max(0, 1 - (a / l) ** 2 - (b / l) ** 2)), b / l, a / l]; };
  const iris = irises.map(q => [dir(q), q[2] / R]), shine = dir([-0.5 * R, 0.62 * R]);
  const mat = solid(['#f3dcc8', '#e8c4a6', '#dcaf8d', '#c4967a'], { y: [c[1] - R, c[1] + R], grad: 2.6, start: 0.2, paint: p => {
    const v = [(p[0] - C[0]) / (w / 2), (p[1] - C[1]) / R, (p[2] - C[2]) / R], l = len(v) || 1, d = v.map(q => q / l);
    for (const [e, r] of iris) { const k = len(sub(d, e)) / r; if (k < 0.46) return '#291416'; if (k < 1) return k < 0.8 || D < 5 ? '#d8302c' : '#c2412a'; }
    return glint && D > 3.5 && len(sub(d, shine)) < 0.3 ? '#fdf6ef' : 0;
  } });
  if (shadow) EYES.push([c, R]);
  if (ball) return m.ball(name, parent, C, [w, D, D], mat);
  m.joint(name, parent, C);
  const b = (h, d, t) => m.box(name, [C[0] - t / 2, C[1] - h / 2, C[2] - d / 2], [t, h, d], mat);
  if (D < 3.5) { b(D, D, w); return; }
  b(D, D - 2, w - 1); b(D - 2, D, w - 1); b(D - 2, D - 2, w);
}

// ---- body: the skull runs over into a deep sagging belly
m.joint('body', null, at([50, 13]));
m.ball('gut', 'body', at([54, 12.3]), [16, 20, 20], hide, { cut: 6 });
slab('nape', 'body', [41, 27.4], [49.5, 26.6], -1, [[16, 3, 13], [13, 1, 5], [8, 0, 4]]);
slab('back', 'body', [48.5, 26.8], [56.5, 21.9], -1, [[15, 3, 9], [11, 1, 5], [6, 0, 4]]);

// ---- head: everything in front of the corner of the jaw
m.joint('head', 'body', at([44, 14]));
slab('u5', 'head', [32.4, 25.9], [43.5, 27.5], -1, [[16, 3, 8], [13, 1, 5], [8, 0, 4]]);
slab('u4', 'head', [24.8, 22], [33.6, 26.2], -1, [[14, 3, 6], [11, 1, 5], [6, 0, 4]]);
slab('u3', 'head', [17.4, 19.8], [26.2, 22.4], -1, [[12, 2, 6], [8, 0, 4]]);
slab('u2', 'head', [9.6, 14.3], [18.4, 20.2], -1, [[10, 2, 4], [6, 0, 4]]);
slab('u1', 'head', [3.8, 10.2], [10.6, 15], -1, [[8, 2, 3], [5, 0, 4]]);
slab('beak', 'head', [1.3, 5.4], [4.6, 10.8], -1, [[5, 0, 4]], hide, 0.7);
slab('hook', 'head', [0.1, 2], [1.8, 6.2], -1, [[4, 0, 3]], hide, 0.4);
m.bar('nail', 'head', at([1.4, 3]), at([0.7, 0.3]), [2, 2], hide, { over: 0.2 });
// the lower jaw: one long tapering trough, a little narrower
m.joint('jaw', 'head', at([44, 14]));
slab('l1', 'jaw', [4.2, 1.2], [11, 2.7], 1, [[4, 0, 3]]);
m.bar('l_tip', 'jaw', at([5, 2.2]), at([4, 4]), [3, 2], hide, { over: 0.3 });
slab('l2', 'jaw', [10, 2.5], [20.8, 3.2], 1, [[5, 0, 4], [7, 1, 4]]);
slab('l2t', 'jaw', [10, 6.6], [20.5, 11], -1, [[7, 0, 4]]);
slab('l3', 'jaw', [19.8, 3], [31, 5.8], 1, [[6, 0, 4], [9, 1, 7]]);
slab('l4', 'jaw', [30, 5.5], [40.5, 7.8], 1, [[8, 0, 4], [12, 1, 6]]);
slab('l5', 'jaw', [39.5, 7.4], [44.5, 11.6], 1, [[10, 0, 3], [13, 1, 5]]);
// the mouth: black between the jaws, teeth in the colours of the jaw they stand in
const MOUTH = [[4.6, 4.2], [10, 7.6], [16, 11], [25, 13.6], [33, 14.8], [40, 15.4]], UP = [7.6, 9.7, 11.7, 13.7, 15.7], CORE = [6, 8, 10, 12, 14];
for (let i = 0; i + 1 < MOUTH.length; i++) {
  const [A, B] = [MOUTH[i], MOUTH[i + 1]], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], off = k => [M[0] + n[0] * k, M[1] + n[1] * k];
  m.bar('gap' + i, 'head', at(A), at(B), [CORE[i], 3], dark, { over: 0.5 });
  const tooth = k => (u, v) => { const q = (u + k + i) % 4; return q === 1 ? v < 2 : q === 3 ? false : v < 1; };
  m.card('tu' + i + '_l', 'head', at(off(1.5), -UP[i] / 2), at(off(-0.8), -UP[i] / 2 + 0.5), Math.round(l), hide, { face: [-1, 0, 0], mask: tooth(0) });
  m.card('tl' + i + '_l', 'jaw', at(off(-1.5), -CORE[i] / 2 - 0.15), at(off(0.5), -CORE[i] / 2 - 0.15), Math.round(l), hide, { face: [-1, 0, 0], mask: tooth(2) });
}

// the one fin: a half-moon with a burning rim
const MOON = [[31.4, 25.8], [33.8, 28.2], [37, 30.2], [40.8, 31], [43.8, 29.8], [45.6, 28], [46.8, 26.8]], moonTop = line(MOON);
for (const s of [-0.5, 0.5]) m.card('fin' + (s < 0 ? 'a' : 'b'), 'head', at([39.4, 24.6], s), at([39.4, 31.6], s), 15, finFill, { face: [1, 0, 0], mask: (u, v, w) => 24.6 + v + 0.5 < Math.min(moonTop(39.4 + u + 0.5 - w / 2), moonTop(39.4 - u - 0.5 + w / 2)) + 0.3 });
for (let i = 0; i + 1 < MOON.length; i++) m.bar('rim' + i, 'head', at(MOON[i]), at(MOON[i + 1]), [2, 1], rim, { over: 0.3 });

// ---- the belly goes on, the tail climbs out of it and hooks over
m.joint('body_2', 'body', at([59, 13]));
m.ball('haunch', 'body_2', at([62.4, 13.8]), [14, 18, 17], hide, { cut: 6 });
m.bar('t0a', 'body_2', at([66.2, 14]), at([65.9, 22]), [11, 9], hide, { over: 0.5 }); m.bar('t0b', 'body_2', at([66.2, 14]), at([65.9, 22]), [8, 11], hide, { over: 0.5 });
slab('t0c', 'body_2', [55.5, 21.9], [62, 23.4], -1, [[11, 1, 7], [7, 0, 5]]);
m.joint('tail', 'body_2', at([65.9, 20.5]));
const column = (name, bone, A, B, w, d, over = 0.6) => { m.bar(name + 'a', bone, at(A), at(B), [w, d - 2], hide, { over }); m.bar(name + 'b', bone, at(A), at(B), [w - 2, d], hide, { over }); };
column('t1', 'tail', [66, 20.5], [65.8, 26.6], 9, 10);
column('t2', 'tail', [65.7, 26], [65.2, 30.8], 7, 8);
m.joint('tail_tip', 'tail', at([65.2, 30.8]));
column('t3', 'tail_tip', [65, 30.4], [65.8, 34], 6, 6);
column('t4', 'tail_tip', [65.8, 33.6], [68.4, 35.4], 5, 5);
m.bar('t5', 'tail_tip', at([68, 35.5]), at([71.6, 34.6]), [4, 3], hide, { over: 0.5 });
m.bar('t6', 'tail_tip', at([71.2, 34.9]), at([74.8, 31.4]), [2, 2], hide, { over: 0.5 });
// two lobes and a thin grey fin at the very end
for (const [n, A, B, w, x] of [['lobe_u', [72.4, 34.2], [77.6, 32.8], 4, -1], ['lobe_d', [73.4, 33.2], [73.2, 27.6], 4, 1]]) {
  const wide = v => [2, 4, 4, 4, 4, 2, 2][Math.min(v, 6)], keep = (u, v, W, H) => v >= 0 && v < H && Math.abs(u + 0.5 - W / 2) < (v === H - 1 ? 2 : wide(v)) / 2, edge = (u, v, W, H) => keep(u, v, W, H) && !(keep(u - 1, v, W, H) && keep(u + 1, v, W, H) && keep(u, v + 1, W, H) && v > 0);
  for (const s of [0, 1]) { const a = at(A, x * 0.3), b = at(B, x * 1.6 + s * 0.02); m.card(n + s, 'tail_tip', a, b, w, s ? rim : finFill, { face: [1, 0, 0], mask: s ? edge : (...q) => keep(...q) && !edge(...q) }); }
}
m.card('veil_a', 'tail_tip', at([74, 32]), at([78.2, 26.2], 0.8), 4, veil, { face: [1, 0.2, 0], shape: t => (t < 0.5 ? 0.5 + t : 2 - 2 * t) });
m.card('veil_b', 'tail_tip', at([74, 32]), at([77.6, 27], -0.8), 3, veil, { face: [1, -0.2, 0], shape: t => (t < 0.5 ? 0.5 + t : 2 - 2 * t) });

// ---- eyes: [name, bone, middle, x, height, depth, irises]
eye('eye_a_l', 'head', [38, 22.7], -6.8, 8, 6, [[0, 0, 1.8, [-0.85, 0.4, -0.42]], [0, 0, 2, [-0.9, -0.42, 0.05]]], { ball: true });
eye('eye_b_l', 'head', [25, 18.7], -5.4, 5, 5, [[0, 0, 1.7, [-0.95, 0, -0.3]]]);
eye('eye_c_l', 'head', [16, 18], -3.9, 4, 4, [[0, 0, 1.35, [-0.9, -0.05, -0.4]]]);
eye('eye_d_l', 'head', [40, 12], -6.6, 3, 3, [[0, -0.2, 1]]);
eye('eye_e_l', 'head', [27.4, 24], -3.2, 5, 5, [[0, 0, 1.7, [-0.8, 0.45, -0.4]]], { shadow: false });
eye('eye_f_l', 'body', [44.8, 16], -7.4, 4, 4, [[0, -0.5, 1.4]]);
eye('eye_g_l', 'body', [50, 21], -6.6, 6, 6, [[0, 0, 1.9, [-0.96, -0.1, -0.2]]]);
eye('eye_h_l', 'body', [59, 12], -6.8, 7, 5, [[0, 0, 1.75, [-0.88, 0.3, -0.36]], [0, 0, 1.4, [-0.85, -0.4, 0.36]]], { ball: true });
eye('eye_i_l', 'body', [58.5, 19], -5.4, 3, 4, [[0, 0, 1]]);
eye('eye_j_l', 'body', [52.2, 24.4], -3.6, 5, 5, [[0, 0, 1.6, [-0.7, 0.55, -0.45]], [0, 0, 1.2, [-0.75, 0.05, 0.66]]], { shadow: false });
eye('eye_k_l', 'body', [52, 10.6], -7.8, 2, 2, [[0.4, -0.3, 0.8]]);
eye('eye_p_l', 'body_2', [63, 17.4], -6.2, 3, 3, [[0, 0, 1]]);
eye('eye_m_l', 'body_2', [66, 20.6], -5.2, 2, 2, [[0.4, -0.3, 0.8]]);
eye('eye_n_l', 'body_2', [59.6, 23.8], -3, 3, 3, [[0, 0, 1, [-0.8, 0.5, 0]]], { shadow: false });
m.mirror(/^(eye_._l|t[ul]\d_l)$/);

module.exports = { terror_eel: m.done() };
