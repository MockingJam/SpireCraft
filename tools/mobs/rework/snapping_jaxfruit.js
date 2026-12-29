// Snapping Jaxfruit (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 29 px tall, 23 px wide;
// the art shows it straight from the front:
//   * a round fruit (17 wide, 1-15 high), lit from inside: coral pink in the middle of the front, wine red at the sides, a
//     cobble of rounded scales with thin darker joints; thin orange seams from pole to pole (two frame the front, 8 wide);
//   * a crown of seven clean pointed petals: rust-orange at the root, wine red above, the ones behind darker with violet tips;
//     one bends far out to the left, the rest stand up to 22-23, clear gaps between them;
//   * two big olive leaves with veins, broad ovals with a pointed tip, rising from the crown and folding down over the front of
//     the fruit, the left one down to half its height; on either side a narrow rolled leaf hanging out like an arm;
//   * three thin olive stalks out of the crown, each ending in a little round disc with a notch (27-29);
//   * a frill of small green blades round the foot and a few larger pale leaves on the ground.
// All coordinates are those of the art; the model is built K times as large, for petals and veins finer than a pixel of it.
// Bones the animation moves (generic): body, head, tent_0, tent_1, tent_2 (the stalks).
const { model, solid, fade3, mottle3, basis, sub, add, scl, cross, norm, len, hash3, smooth } = require('../sculpt');

const K = 1.5, at = p => scl(p, K);
const m = model();
/** A round skin of plain slabs, no pixel-cut edges; each slab gets its exact width through `inflate`, so that neighbours meet, and
 * an odd number of texels, so that a seam down its middle runs on from pole to pole. Only the outer faces are drawn. */
function shell(name, parent, rings, n, mat, detail) {
  const h = Math.PI / n;
  for (let s = 0; s + 1 < rings.length; s++) for (let k = 0; k < n; k++) {
    const g = 2 * h * k, a = rings[s](g), b = rings[s + 1](g), [ta, tb] = [rings[s], rings[s + 1]].map(r => scl(sub(r(g + h), r(g - h)), 1 / Math.cos(h))), la = len(ta), lb = len(tb);
    const W = Math.max(la, lb), w = Math.max(1, 2 * Math.round((W - 1) / 2) + 1), inflate = +((W - w) / 2).toFixed(3), out = norm(cross(sub(b, a), la > lb ? ta : tb)), off = scl(out, -0.5 - inflate);
    m.bar(`${name}_${s}_${k}`, parent, add(a, off), add(b, off), [w, 1], mat, { ref: out, over: 0.05 - inflate, inflate, mask: f => f === 'south', detail: detail(k) });
  }
}
const O = (y, r) => g => at([Math.cos(g) * r, y, Math.sin(g) * r]);
/**
 * A leaf or petal as one closed blade along a smooth curve through pts. half(s): half its width in pixels, s = 0 root .. 1 tip. cuts:
 * where one plate ends and the next begins (s). Every plate is a slab as wide as the narrower end, and along either side lies a bar whose outer
 * edge is the outline, so that the outline is straight and closed; the last piece runs out into a point. face: the way it
 * looks, one vector or several along the length. draw(c, i): a marking on the slabs; c = column from the middle, i = pixel along it.
 */
function blade(name, parent, pts, half, face, mat, cuts, { draw, under, tip = 3 } = {}) {
  const P = pts.map(at), fine = [], last = P.length - 1, dist = [0];
  for (let i = 0; i < last; i++) for (let j = 0; j < 16; j++) {
    const t = j / 16, [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(last, i + 2)]];
    fine.push([0, 1, 2].map(k => (last > 1 ? 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) : b[k] + (c[k] - b[k]) * t)));
  }
  fine.push(P[last]);
  for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + len(sub(fine[i], fine[i - 1])));
  const total = dist[dist.length - 1], on = s => { const D = s * total, i = Math.max(1, dist.findIndex(v => v >= D - 1e-6)); return add(fine[i - 1], scl(sub(fine[i], fine[i - 1]), (D - dist[i - 1]) / (dist[i] - dist[i - 1]))); };
  const F = Array.isArray(face[0]) ? s => { const u = s * (face.length - 1), i = Math.min(face.length - 2, Math.floor(u)); return norm(add(scl(norm(face[i]), 1 - u + i), scl(norm(face[i + 1]), u - i))); } : () => face;
  // a plate from a to b, w wide (odd number of texels), its upper side `up` above the line; it reaches back under the one before
  const plate = (nm, a, b, f, w, up, first, marks) => {
    const v = sub(b, a), l = len(v), W = Math.max(1, 2 * Math.round((w - 1) / 2) + 1), g = +Math.max(-0.42, Math.min(0.5, (w - W) / 2)).toFixed(3), T = W > 1 && g < -0.1 ? 2 : 1, N = Math.max(1, Math.round(l + 0.4 - 2 * g));
    const side = fn => fn && ((x, y, fw, fh) => fn(x - (fw - 1) / 2, Math.round(first + l - 0.5) - y));
    m._put(m._add(nm, parent, a, basis(v, f)), [-W / 2, l + 0.12 - N - g, up - T - g], [W, N, T], mat, { inflate: g, detail: marks ? { ...(draw ? { south: side(draw) } : {}), ...(under ? { north: side(under) } : {}) } : {} });
  };
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [s0, s1] = [cuts[i], cuts[i + 1]], a = on(s0), b = on(s1), v = norm(sub(b, a)), f0 = F((s0 + s1) / 2), Q = basis(v, f0), side = Q.map(r => r[0]), f = Q.map(r => r[2]), [ha, hb] = [half(s0), half(s1)], lift = (i % 2) * 0.03;
    plate(`${name}_${i}`, a, b, f0, 2 * Math.min(ha, hb), -lift, s0 * total, true);
    const e = Math.max(1, Math.ceil(Math.abs(ha - hb) + 0.4));
    for (const q of [-1, 1]) {
      const A = add(a, scl(side, q * ha)), B = add(b, scl(side, q * hb)), d = norm(sub(B, A)), L = len(sub(B, A)) + 0.16, N = Math.max(1, Math.round(L)), g = +((L - N) / 2).toFixed(3), into = scl(norm(sub(side, scl(d, side[0] * d[0] + side[1] * d[1] + side[2] * d[2]))), -q * (e / 2 + g)), o = add(into, scl(f, 0.06 - lift - 0.5 - g));
      m.bar(`${name}_${i}${q < 0 ? 'l' : 'r'}`, parent, add(add(A, o), scl(d, -0.08 - g + g)), add(add(B, o), scl(d, 0.08)), [e, 1], mat, { ref: f, inflate: g, over: -g });
    }
  }
  const s0 = cuts[cuts.length - 1];
  for (let i = 0; i < tip; i++) { const [p, q] = [s0 + (1 - s0) * i / tip, s0 + (1 - s0) * (i + 1) / tip]; plate(`${name}_t${i}`, on(Math.max(0, p - 0.012)), on(q), F(q), Math.max(0.35, 2 * half((p + q) / 2)), 0.02 - 0.02 * i, p * total, false); }
}

// ---- the skin of the fruit: it shines from inside, so light and dark are painted; scales
const CELL = 3.6;
function scales(p) {
  const q = p.map(v => v / CELL), i = q.map(Math.floor);
  let d1 = 9, d2 = 9, id = 0;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
    const [x, y, z] = [i[0] + a, i[1] + b, i[2] + c], d = Math.hypot(x + 0.15 + 0.7 * hash3(x, y, z, 3) - q[0], y + 0.15 + 0.7 * hash3(x, y, z, 4) - q[1], z + 0.15 + 0.7 * hash3(x, y, z, 5) - q[2]);
    if (d < d1) { d2 = d1; d1 = d; id = hash3(x, y, z, 6); } else if (d < d2) d2 = d;
  }
  return { edge: d2 - d1, id };
}
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const RAMP = [[0, '#ff8d90'], [3, '#fb7a80'], [5, '#e0626b'], [6.6, '#b9464f'], [7.8, '#8a2f3b'], [9.2, '#6d2530'], [12, '#5f212b']];
const glowAt = d => { let i = 0; while (i < RAMP.length - 2 && d > RAMP[i + 1][0]) i++; return mix(RAMP[i][1], RAMP[i + 1][1], Math.max(0, Math.min(1, (d - RAMP[i][0]) / (RAMP[i + 1][0] - RAMP[i][0])))); };
const fruitPaint = q => {
  const p = scl(q, 1 / K), back = p[2] > 0, d = Math.hypot(p[0] - (back ? 0 : 0.5), (p[1] - 7.3) * 0.86);
  const D = back ? 3.2 + d * 0.72 : d, base = glowAt(D), light = Math.max(0, 1 - D / 9), { edge, id } = scales(p), t = smooth(edge / 0.36);   // 0 in a joint, 1 in the middle of a scale
  return t < 0.5 ? mix(mix(base, '#7a2433', 0.34), base, t * 2) : mix(base, '#ffc0c0', (t - 0.5) * (0.12 + 0.24 * id) * (0.35 + light));
};
const fruit = solid(['#a33d49', '#6b1e2c'], { paint: fruitPaint, glow: true });
/** The orange seam: the middle column of every side but the front and the back one, a groove beside it. */
const seam = k => {
  const away = Math.min(Math.abs(k - 9), 12 - Math.abs(k - 9));   // 0 = the front side, 6 = the back
  if (away === 0 || away === 6) return {};
  const color = ['', '#ea6c43', '#c25034', '#9c3c2a', '#a5422d', '#b84b31'][away];
  return { south: (x, y, w) => (x === (w - 1) / 2 ? { color, t: 0.95 } : Math.abs(x - (w - 1) / 2) === 1 ? { color: '#4f1722', t: 0.22 } : null) };
};
// ---- petals and leaves
const petal = dark => solid(dark ? ['#8a3a26', '#6b2430'] : ['#b04a2c', '#a6343f'], { grad: 0, start: 0, paint: [fade3(dark ? '#6a2839' : '#a53848', { at: p => (p[1] + Math.abs(p[0]) * 0.12) / K, from: 18.4, to: 20.2 }), fade3(dark ? '#55243a' : '#8c2c3e', { at: p => p[1] / K, from: 20.6, to: 23.2, amount: 0.8 }), mottle3(0.25, 5, 4)] });
const red = petal(false), wine = petal(true);
const leafM = solid(['#b2c06e', '#a4b263', '#96a359', '#84914c'], { y: [13, 28], grad: 1.0, start: 0.5, paint: mottle3(0.12, 6, 9) });
// one midrib, and side veins that leave it slanting toward the tip, every fourth plate; darker below
const veins = (c, i) => (c === 0 ? { color: '#5f6e35', t: 0.75 } : (i - Math.round(Math.abs(c) * 0.6) + 40) % 4 === 1 ? { color: '#66743a', t: 0.55 } : null), below = () => ({ color: '#56642f', t: 0.55 });
const plain = solid(['#a4b262', '#94a257', '#82904c'], { y: [16, 25], grad: 1.2, start: 0.3, paint: mottle3(0.15, 4, 9) }), under = solid(['#66763a', '#566630', '#465427'], { y: [20, 28], grad: 1.4, start: 0.2 });
const stalk = solid(['#a9b767', '#9aa85c', '#87964f'], { y: [22, 42], grad: 0.8, start: 0.3 }), joint = solid(['#66733a', '#59662f'], {});
const frill = solid(['#74843f', '#64743a', '#55652f'], { y: [0, 4], grad: 1.4, start: 0.2, paint: mottle3(0.3, 3, 5) }), pale = solid(['#a9b868', '#98a65b', '#84924c'], { y: [0, 5], grad: 1, start: 0.4 });

m.joint('body', null, at([0, 1, 0]));
shell('fruit', 'body', [[0.6, 4.2], [2.3, 6.35], [4.6, 7.9], [7, 8.5], [9.6, 8.5], [11.8, 7.9], [13.6, 6.4], [14.9, 4.2]].map(q => O(...q)), 12, fruit, seam);
m.box('body', [-6, 2, -6], [12, 19, 12], fruit);

// ---- the crown
m.joint('head', 'body', at([0, 14.6, 0]));
m.ball('heart', 'head', at([0, 15.2, 0]), [11, 5, 11], wine, { cut: 2 });
const petalHalf = (h0, h1, k = 0.36) => s => K * (s < k ? h0 + (h1 - h0) * smooth(s / k) : h1 * (1 - ((s - k) / (1 - k)) ** 1.35)) + 0.1;
const rib = (c, i) => (c === 0 && i > 3 ? { color: '#4d1a26', t: 0.35 } : null);
// root ... tip, half width at the root and at the belly, face
[[[[-1.7, 15.2, -3.0], [-2.7, 19, -3.6], [-3.4, 22.9, -4.8]], 1.5, 2.3, [-0.1, 0.25, -1], red], [[[2.8, 15.4, -2.8], [3.7, 19, -3.4], [4.9, 22.8, -4.6]], 1.6, 2.4, [0.15, 0.25, -1], red],
  [[[5.2, 15.3, -0.9], [7.6, 18.4, -1.2], [8.7, 22.2, -1.6]], 1.4, 2.0, [0.35, 0.2, -1], red], [[[-3.4, 15.4, -1.2], [-6.0, 17.4, -1.8], [-8.6, 18.5, -2.0], [-11.2, 18.9, -1.8]], 1.6, 1.9, [-0.25, 0.7, -1], red],
  [[[-3.6, 15.4, 2.4], [-5.6, 19.4, 3.0], [-7.8, 23, 4.2]], 1.6, 2.4, [-0.4, 0.2, 1], wine], [[[0.4, 15.4, 3.2], [0.5, 19.4, 3.8], [0.9, 23.4, 5.2]], 1.7, 2.5, [0, 0.2, 1], wine], [[[3.8, 15.4, 2.4], [6.0, 19, 3.0], [7.5, 22.6, 4.4]], 1.6, 2.3, [0.4, 0.2, 1], wine]]
  .forEach(([pts, h0, h1, face, mat], i) => blade('petal' + i, 'head', pts, petalHalf(h0, h1), face, mat, [0, 0.34, 0.56, 0.76], { draw: rib, under: rib }));
// a second, shorter row inside, so that the crown is full from above
[[-50, wine], [20, wine], [95, wine], [165, red], [-120, red]].forEach(([a, mat], i) => { const s = Math.sin(a * Math.PI / 180), c = -Math.cos(a * Math.PI / 180); blade('inner' + i, 'head', [[s * 1.4, 16, c * 1.4], [s * 3.0, 20.6, c * 3.0]], petalHalf(1.7, 1.7, 0.1), [s, 0.3, c], mat, [0, 0.45, 0.75], { tip: 2 }); });

// two leaves folding down over the front, two of the same kind behind: ovals with a pointed tip
const oval = (h0, h1, k = 0.5) => s => K * (s < k ? h0 + (h1 - h0) * Math.sin(s / k * Math.PI / 2) : h1 * (1 - ((s - k) / (1 - k)) ** 2.1)) + 0.1;
const leaf = (name, pts, h, faces) => blade(name, 'head', pts, oval(0.9, h), faces, leafM, [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.82, 0.92], { draw: veins, under: below, tip: 2 });
leaf('leaf_a', [[-1.0, 14.8, -3.2], [-2.6, 17.4, -5.6], [-4.4, 15.7, -8.4], [-5.5, 12.9, -9.4], [-6.0, 9.9, -9.6]], 3.0, [[-0.3, 0.5, -1], [-0.25, 1, -0.6], [-0.2, 0.5, -1], [-0.2, 0.1, -1]]);
leaf('leaf_b', [[1.4, 14.8, -3.2], [2.8, 18.1, -5.2], [4.9, 17.2, -7.8], [6.1, 15.4, -8.8], [6.7, 13.2, -9.2]], 2.9, [[0.3, 0.5, -1], [0.3, 1, -0.7], [0.35, 0.6, -1], [0.3, 0.2, -1]]);
const dark = (c, i) => (c === 0 ? { color: '#3b4720', t: 0.6 } : null);
blade('leaf_a_in', 'head', [[-1.2, 17.2, -5.4], [-0.7, 14.2, -6.2]], s => K * 1.2 * (1 - s ** 2) + 0.1, [0.2, 0, -1], under, [0, 0.4, 0.75], { draw: dark, tip: 2 });
blade('leaf_b_in', 'head', [[2.0, 18.0, -5.0], [1.5, 14.0, -6.6]], s => K * 1.7 * (1 - s ** 2) + 0.1, [0.1, 0, -1], under, [0, 0.4, 0.75], { draw: dark, tip: 2 });
leaf('leaf_c', [[-1.4, 14.8, 3.0], [-3.0, 17.4, 5.4], [-5.0, 15.0, 8.2], [-6.2, 10.6, 9.4]], 2.9, [[-0.4, 0.5, 1], [-0.35, 1, 0.6], [-0.3, 0.3, 1]]);
leaf('leaf_d', [[1.4, 14.8, 3.0], [2.8, 17.8, 5.4], [4.6, 15.6, 8.2], [5.4, 11.8, 9.4]], 2.8, [[0.4, 0.5, 1], [0.35, 1, 0.6], [0.3, 0.3, 1]]);
// the rolled leaves at the sides
m.taper('roll_l', 'head', [[-4.4, 15.0, -0.6], [-7.6, 14.7, -1.2], [-9.4, 13.2, -1.5], [-11.1, 11.4, -1.6]].map(at), 3, 1.3, plain, { parts: 8 });
m.taper('roll_r', 'head', [[4.8, 15.2, -0.4], [8.6, 14.8, -0.8], [10.2, 13.7, -1.0], [11.3, 12.0, -1.2]].map(at), 3, 1.3, plain, { parts: 8 });

// ---- the snappers: a thin stalk, a dark collar, a round disc with a notch: [points of the stalk, middle of the disc, where the notch opens]
[[[[-1.9, 15.5, 0.6], [-3.6, 20, 0.6], [-3.4, 24.4, 0.4], [-4.2, 27.2, 0.2]], [-4.6, 28.0, 0.2], 108], [[[-0.6, 15.5, -0.4], [-0.6, 20, -1.2], [-0.1, 23.2, -1.4], [-0.1, 26.1, -1.5]], [-0.1, 27.0, -1.5], 90], [[[1.8, 15.5, 0.8], [4.3, 20.4, 1.8], [4.2, 24.4, 2.0], [5.2, 26.9, 2.2]], [5.7, 27.7, 2.2], 66]].forEach(([pts, c, open], i) => {
  m.joint('tent_' + i, 'head', at(pts[0]));
  m.taper('snap' + i, 'tent_' + i, pts.map(at), 1.15, 0.95, stalk, { parts: 7 });
  const d = norm(sub(pts[3], pts[2])), C = at(c), up = [Math.cos(open * Math.PI / 180), Math.sin(open * Math.PI / 180), 0];
  m.bar('collar' + i, 'tent_' + i, sub(at(pts[3]), scl(d, 1.7)), at(pts[3]), [1, 1], joint, { inflate: 0.12 });
  m.ring('claw' + i, 'tent_' + i, C, 0.95, 6, [1, 1], stalk, { from: open + 42, to: open + 318 });
  m.bar('palm' + i, 'tent_' + i, sub(C, scl(up, 0.9)), add(C, scl(up, 0.05)), [1, 1], stalk, { inflate: -0.04 });
});

// ---- the frill round the foot: short upright blades leaning out, a few larger pale leaves lying on the ground
for (let i = 0; i < 16; i++) {
  const a = (i + 0.3 + 0.35 * hash3(i, 1, 2)) / 16 * Math.PI * 2, s = Math.sin(a), c = -Math.cos(a), h = 1.5 + hash3(i, 5, 3) * 1.0, lean = (hash3(i, 7, 7) - 0.5) * 1.2;
  m.taper('blade' + i, 'body', [at([s * 4.9, 0, c * 4.9]), at([s * 5.9 + c * lean, h, c * 5.9 - s * lean])], [2.2, 1], 0.4, frill, { parts: 3, ref: [s, 0.4, c] });
}
[[-28, 8.0, 0.9], [-55, 8.6, 2.6], [32, 7.9, 0.9], [57, 8.9, 2.8], [128, 8.2, 1.4], [-135, 8.2, 1.4]].forEach(([g, r, y], i) => {
  const a = g * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a), P = (q, h) => [s * q, h, c * q]; blade('foot' + i, 'body', [P(5.0, 1.5), P(6.6, (1.9 + y) / 2 + 0.2), P(r, y)], oval(0.7, 1.15, 0.45), [s * 0.5, 1, c * 0.9], pale, [0, 0.45, 0.8], { draw: c => (c === 0 ? { color: '#66743a', t: 0.5 } : null), tip: 1 });
});

module.exports = { snapping_jaxfruit: m.done() };
