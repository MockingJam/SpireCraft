// Soul Fysh (boss, Act 1 Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 58 px tall, 69 px long
// (u = pixels from the left edge of the art, z = u - 34):
//   * one high, rounded block of a fish, no neck and no tail stalk: u 2..61, y 2..46, a steep rounded forehead, a flat back;
//   * glass: a bright teal rim all round the outline, a dark hollow inside, and in it the organs, plain to see:
//     a two-lobed pink stomach, a beaded violet gut, a bunch of olive-gold roe, three clay tubes with orange mouths, all in a
//     brown membrane with a rust-coloured edge;
//   * a down-turned pout at the very front: thick upper lip sloping down and back, straight lower lip, dark wedge between;
//   * a big sleepy eye: black-violet, half a golden ring, cut off by a heavy teal lid;
//   * a broad ragged sail leaning back over the back; a square, unforked tail fin as high as the body, both going to pale green;
//   * fan-shaped side fins far back, long belly fins trailing under the tail end; the curved edge of the gill cover.
// Bones the animation moves (SpireMobModel.fysh): body, head, jaw, fin_top, tail, fin_l, fin_r, fin_bottom.
const { model, solid, stripe3, fade3, mottle3, clamp } = require('../sculpt');

const Z = u => u - 34;
// see-through sheets are painted on one side only: two faces in one spot would be laid over each other in stripes
const one = (shape = () => 1) => (x, y, w, h) => Math.abs(x + 0.5 - w / 2) <= Math.max(0.5, shape((y + 0.5) / h) * w / 2);
const outer = shape => { const keep = one(shape); return { mask: (f, x, y, w, h) => f === 'south' && keep(x, h - 1 - y, w, h) }; };
const m = model();

// ---------------------------------------------------------------- measuring in the picture (u, y)
const segDist = (u, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((u - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(u - a[0] - t * dx, y - a[1] - t * dy); };
const lineDist = (u, y, L) => { let d = 1e9; for (let i = 0; i + 1 < L.length; i++) d = Math.min(d, segDist(u, y, L[i], L[i + 1])); return d; };
const inside = (u, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && u < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** Mask of an upright sheet that looks sideways, its front edge at u0, its lower edge at y0. squeeze: a sheet that is turned. */
const sheet = (u0, y0, keep, squeeze = 1) => (f, x, y, w, h) => f === 'east' && keep(u0 + (w - 1 - x + 0.5) * squeeze, y0 + h - 1 - y + 0.5);

// the outline of the body, from the upper lip over the back and the belly to the lower lip
const TOP = [[2.2, 27.4], [3.4, 33], [5.2, 37], [7.4, 40], [10.6, 42.6], [17, 45.4], [24, 46], [40, 45.4], [56.5, 44.4], [59.6, 42.4], [60.8, 36], [61.2, 25]];
const LOW = [[61.2, 25], [60.4, 12], [59, 7.4], [56, 5.2], [44, 3.6], [24, 2.3], [17, 2.9], [10.4, 4.6], [6.4, 7.2], [4.2, 10.4], [2.6, 14.6]];
const OUT = [...TOP, ...LOW.slice(1)];
const half = u => (u < 17 ? 5.2 + (u - 2) * 0.187 : u < 44 ? 8 : 8 - (u - 44) * 0.21);          // half its width
const mouthGap = (u, y) => u < 13 && y > 14.6 && y < 27.6 - (u - 2) * 0.62 - Math.max(0, u - 10) * 0.9;

// ---------------------------------------------------------------- the glass
const glassRamp = ['#74b3a7', '#659f94', '#558d83', '#467b72', '#396a63'], glass = (alpha, paint = []) => solid(glassRamp, { y: [2, 46], grad: 2.6, start: 0.5, alpha, paint: [mottle3(0.35, 8, 4), ...paint] });
const rim = glass(208), rim2 = glass(186), band1 = glass(168), band2 = solid(['#5c8b82', '#4c7a71', '#3f6b63', '#345c56'], { y: [2, 46], alpha: 120, paint: mottle3(0.4, 7, 2) }), clear = solid(['#5f958b', '#4f837a', '#41736b', '#37655e'], { y: [2, 46], alpha: 62, paint: mottle3(0.4, 7, 2) });
const vein = solid(['#7cbcae', '#65a598', '#4f8c81'], { y: [8, 36], alpha: 120 });

m.joint('body', null, [0, 24, 0]);
m.joint('head', 'body', [0, 23, Z(17)]);
for (let i = 0; i + 1 < OUT.length; i++) {
  const [a, b] = [OUT[i], OUT[i + 1]], u = (a[0] + b[0]) / 2, on = u < 17 ? 'head' : 'body', L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];   // n points into the body
  const h = half(u), c = Math.min(4, h * 0.52), at = (p, k, x) => [x(half(p[0]), Math.min(4, half(p[0]) * 0.52)), p[1] + n[1] * k, Z(p[0] + n[0] * k)];
  m.bar('edge' + i, on, at(a, 0, () => 0), at(b, 0, () => 0), [Math.max(2, Math.round((h - c) * 2)), 0], rim, { ref: [0, -n[1], -n[0]], over: 0.2, mask: f => f === 'south' });
  m.bar('bevel_l' + i, on, at(a, c / 2, (w, q) => -(w - q / 2)), at(b, c / 2, (w, q) => -(w - q / 2)), [Math.round(c * 1.414) + 2, 0], rim2, { ref: [-1, -n[1], -n[0]], over: 0, mask: f => f === 'south' });
}
// the sides: a rim, a middle band and a clear window, all in one plane, cut out of three sheets (snout, middle, tail end)
const depth = (u, y) => (inside(u, y, OUT) && !mouthGap(u, y) ? lineDist(u, y, OUT) : -1);
const bands = [[3.4, 6.2, band1], [6.2, 9, band2], [9, 99, clear]];
const GILL = [[21.6, 34.4], [22.6, 31], [24, 25], [24.6, 20], [24, 15.4], [21.6, 12.6], [17.4, 9.8]];
bands.forEach(([lo, hi, mat], i) => {
  const part = (from, to) => (u, y) => { const d = depth(u, y); return u >= from && u < to && d >= lo && d < hi; };
  m.tilt('snout_l' + i, 'head', [-(half(9.5) + 0.02), 24, Z(9.5)], [0, 44, 15], [0, -10.6, 0], mat, { mask: sheet(2, 2, part(0, 17), 0.983) });
  m.tilt('flank_l' + i, 'body', [-8, 24, Z(30.5)], [0, 44, 27], [0, 0, 0], mat, { mask: sheet(17, 2, part(17, 44)) });
  m.tilt('rear_l' + i, 'body', [-half(52.5), 24, Z(52.5)], [0, 44, 17], [0, 11.9, 0], mat, { mask: sheet(44, 2, part(44, 61), 0.979) });
});
m.tilt('gill_l', 'body', [-8.1, 22, Z(22)], [0, 26, 10], [0, 0, 0], vein, { mask: sheet(17, 9, (u, y) => lineDist(u, y, GILL) < 0.62) });

// ---------------------------------------------------------------- the hollow: a skin through the middle that carries the dark and the membrane
const SAC = [[17, 17.6], [19.6, 19], [21.4, 24], [21, 28], [19.4, 31], [20.4, 35], [23, 38.4], [28, 40.4], [34, 41.2], [44, 41], [50.5, 40], [53.6, 37.4], [53, 34.4], [55, 33.4], [56, 30], [54.6, 26.6], [53, 25], [55.6, 24.2], [56.4, 21.6], [54.6, 19.4], [50.4, 18.8], [47.6, 21.4], [45.6, 21.6], [42.4, 17.6], [38, 14.8], [33, 14.2], [27, 15.8], [22, 16.6]];
const LOOP = [[46, 16.2], [42.4, 13.4], [39.8, 10.4], [40.6, 8.6]];
const hollow = solid(['#46655e', '#38564f', '#2c4843', '#243d39'], { y: [6, 42], alpha: 222, paint: [mottle3(0.7, 6, 6), p => {
  const u = p[2] + 34, y = p[1], d = depth(u, y), out = Math.min(lineDist(u, y, [...SAC, SAC[0]]), Math.abs(lineDist(u, y, LOOP) - 2.2));
  if (out < 0.6) return '#9a6f48';
  if (inside(u, y, SAC) || lineDist(u, y, LOOP) < 2.2) return { color: u > 38 && y < 34 ? '#4a3a26' : '#625c49', t: 0.82 };
  return { color: '#5c968b', t: Math.max(clamp((9.5 - d) / 4.5), clamp((17 - u) / 5)) * 0.9 };
}] });
m.tilt('hollow', 'body', [0, 24, Z(36)], [0, 38, 48], [0, 0, 0], hollow, { mask: sheet(12, 5, (u, y) => depth(u, y) >= 5) });

// ---------------------------------------------------------------- the organs
const upper = solid(['#f0c4aa', '#deab94', '#c8927b', '#ac7a64'], { y: [27, 36], paint: [mottle3(0.8, 4, 3), fade3('#d98f72', { at: p => p[2], from: -3, to: 5, amount: 0.55 })] });
const lower = solid(['#f0a68b', '#e08468', '#c96a52', '#a85643'], { y: [17, 28], paint: [mottle3(0.7, 4, 9), fade3('#b9a48f', { at: p => p[2], from: -4, to: -10, amount: 0.7 }), fade3('#cf6349', { at: p => p[2], from: 0, to: 5, amount: 0.6 })] });
m.ball('stomach_a', 'body', [0, 31.4, Z(31)], [10, 9, 13], upper, { cut: 3 });
m.ball('stomach_b', 'body', [0, 23.2, Z(31)], [11, 12, 13], lower, { cut: 4 });
const gut = solid(['#a19bdc', '#8781c6', '#706aae', '#58538f'], { y: [16, 40], paint: stripe3('#4c4a78', { at: p => p[2] + p[1] * 0.8, period: 2.2, width: 0.5, soft: 0.6, amount: 0.75 }) });
const GUT = [[31, 36.5], [31.6, 38.4], [34, 38.4], [36, 36], [38, 35], [39.6, 38], [41.4, 36.4], [44, 37.2]], GUT2 = [[44.4, 31.4], [41.4, 31.4], [40.6, 29.6], [44.6, 28], [44.4, 26.2], [40, 25.6], [40, 23.6], [43.6, 23], [43.6, 21], [40.4, 21.8], [39.4, 19], [37.6, 20.4], [36.6, 18], [34.6, 17.4]];
m.chain('gut_a', 'body', GUT.map(([u, y]) => [0, y, Z(u)]), [[5, 2]], gut, { over: 0.8 });
m.chain('gut_b', 'body', GUT2.map(([u, y]) => [0, y, Z(u)]), [[6, 2]], gut, { over: 0.8 });
const roeM = solid(['#d9c45c', '#c4ad4a', '#a9943f', '#8d7a35'], { y: [9, 21], start: 0.4 });
const dot4 = (x, y, w, h) => (h === 2 ? (x === 0 || x === w - 1 ? '#96863a' : x === 1 && y === 0 ? '#eee08a' : null) : y === 3 ? '#85752f' : null);
m.joint('roe_l', 'body', [-4, 15, Z(26)]);
[[18.5, 16, 1], [23.4, 18.4, 0], [21.8, 15.4, 0.4], [21.8, 18, -0.6], [25, 15.6, 1], [23.8, 13.4, 1.4], [27.3, 17, 0], [26.2, 11.6, 0.6], [28.2, 13.2, 1.6], [29.6, 15.2, 0.8], [31.4, 12.8, 0.4], [30, 10.8, 1]].forEach(([u, y, k]) => {
  m.box('roe_l', [-6.4 + k, y - 2, Z(u) - 1], [3, 4, 2], roeM, { detail: { east: dot4, west: dot4 } }); m.box('roe_l', [-6.4 + k, y - 1, Z(u) - 2], [3, 2, 4], roeM, { detail: { east: dot4, west: dot4 } });
});
const tube = solid(['#d6cdb4', '#b9b39b', '#9b9a86', '#7f8172'], { y: [24, 38], paint: mottle3(0.4, 3) }), tubeEnd = solid(['#f0a448', '#dc923a'], { y: [24, 38] });
const seam = { east: x => (x === 0 ? '#6d6f60' : null), west: (x, y, w) => (x === w - 1 ? '#6d6f60' : null) };
[[43.4, 32.8, 47.4, 36.8], [45.4, 29.4, 49, 33.4], [46.6, 25.8, 49.8, 29.8]].forEach(([u, y, U, Y], i) => {
  m.bar('tube_l' + i, 'body', [-3.6, y, Z(u)], [-3.6, Y, Z(U)], [4, 3], tube, { over: 0.3, detail: seam });
  m.bar('tubefoot_l' + i, 'tube_l' + i, [-3.6, y + 0.3, Z(u) + 0.3], [-3.6, y + 2.4, Z(u) + 2.4], [5, 4], tube, { over: 0.6, detail: seam });
  m.bar('tubemouth_l' + i, 'tube_l' + i, [-3.6, Y, Z(U)], [-3.6, Y + 0.6, Z(U) + 0.6], [4, 3], tubeEnd, { detail: { up: (x, z, w, h) => (x > 0 && x < w - 1 && z > 0 && z < h - 1 ? '#3a2a1c' : null) } });
});

// ---------------------------------------------------------------- the face
const lip = solid(['#82c4b7', '#6bafa2', '#57998d', '#46857b', '#377067'], { y: [13, 29], grad: 2.8, start: 0.3, paint: mottle3(0.4, 4, 5) }), throat = solid(['#1b2f38', '#13222a'], { y: [14, 26] });
m.box('head', [-5, 17, Z(5.4)], [10, 6, 7], throat);
const wide = [[8, 5, 0], [11, 4, 0.18], [14, 3, 0.5]];                      // nested bars: the lips are round when seen from above
const UP = [[1.8, 25.8], [6.6, 23.6], [10.6, 20.6], [12.4, 17.2]];
wide.forEach(([w, d, back], k) => {
  const pts = UP.map(([u, y], i) => [0, y, Z(i ? u : u + (UP[1][0] - u) * back)]);
  m.chain('lip' + k, 'head', pts, [[w, d]], lip, { over: 0.7 });
});
m.joint('jaw', 'head', [0, 16.5, Z(12.4)]);
wide.forEach(([w, d, back], k) => m.bar('low' + k, 'jaw', [0, 16.5, Z(1 + back * 5)], [0, 16.3, Z(12.8)], [w, d - 1], lip, { over: 0.4 }));
m.box('jaw', [-4, 17.4, Z(4)], [8, 1, 8], throat);

// the eye: a black-violet lens in the cheek, a golden half ring in it, the lid over the upper half
const lens = solid(['#26223f', '#1a1730', '#120f24'], { y: [24, 30] }), lid = solid(['#82c2b5', '#69aa9d', '#549488', '#438075'], { y: [28, 32], start: 0.4 }), lash = solid(['#1d3a3c', '#16292e'], { y: [24, 30] });
const gold = solid(['#d2ad45', '#b8953a', '#9c7f35'], { y: [25, 29], glow: true });
m.joint('eye_l', 'head', [-7.6, 27.5, Z(16)]);
m.box('eye_l', [-8.7, 25, Z(12)], [2, 4, 8], lens); m.box('eye_l', [-8.6, 24, Z(13)], [2, 6, 6], lens); m.box('eye_l', [-8.4, 25.4, Z(11.4)], [1, 3, 9], lash);
m.box('eye_l', [-8.76, 25, Z(13)], [0, 4, 6], gold, { mask: sheet(13, 25, (u, y) => { const d = Math.hypot(u - 16.5, (y - 28.6) * 1.05); return d > 1.6 && d < 2.7; }) });
m.tilt('lid_l', 'eye_l', [-8.3, 30.2, Z(16.2)], [3, 2, 9], [-7, 0, 0], lid); m.tilt('lidtop_l', 'eye_l', [-8, 31.4, Z(16.2)], [2, 2, 6], [-4, 0, 0], lid);
m.tilt('lidline_l', 'eye_l', [-8.35, 29.1, Z(16.2)], [2, 1, 8], [-7, 0, 0], lash);

// ---------------------------------------------------------------- the fins
const finRamp = ['#75ada0', '#639c90', '#538b7f', '#467a70'], pale = '#a3c98f';
const RAYS = [30, 41];
const sail = solid(finRamp, { y: [45, 58], alpha: 168, paint: [p => ({ color: pale, t: clamp((Math.hypot(p[2] + 34 - 24, p[1] - 40) - 11) / 13) * 0.95 }), p => { const a = Math.atan2(p[1] - 36, p[2] + 34 - 12) * 21, v = ((a % 2.1) + 2.1) % 2.1; return v < 0.6 ? { color: '#5f9f8c', t: 0.4 } : 0; }] });
const SAIL = [[15.6, 44], [20, 49.5], [24, 53], [29, 56], [32.6, 57.8], [35, 58], [36.6, 57.2], [38.4, 57.6], [40, 56.6], [42, 56.6], [43.2, 55.4], [45, 55.2], [46, 54], [47.4, 53.6], [49.8, 51.9], [48.4, 50.8], [46, 49.4], [44.4, 47.4], [43.8, 44]];
m.joint('fin_top', 'body', [0, 45, Z(30)]);
m.box('fin_top', [0, 44, Z(15)], [0, 14, 35], sail, { mask: sheet(15, 44, (u, y) => inside(u, y, SAIL)) });
const TAIL = [[56, 44.2], [61, 44.6], [63, 43.8], [65, 43.4], [66.6, 41.4], [67.8, 39.6], [68.2, 37], [69, 34.6], [68.4, 31], [68, 27], [67.2, 24], [67.6, 20], [67, 16], [68, 11], [67.2, 7], [65.6, 5.4], [62, 4.8], [56, 4.6]];
const tailM = solid(finRamp, { y: [2, 46], grad: 1.4, alpha: 172, paint: [fade3(pale, { at: p => p[2] + Math.max(0, p[1] - 38) * 0.4, from: 28.5, to: 34.5 }), stripe3('#5f9f8c', { at: p => p[1], period: 3.4, width: 0.6, soft: 0.6, amount: 0.35 })] });
m.joint('tail', 'body', [0, 25, Z(58)]);
m.box('tail', [0, 4, Z(57)], [0, 41, 12], tailM, { mask: sheet(57, 4, (u, y) => inside(u, y, TAIL)) });
const fanM = solid(['#7fb39c', '#6ba088', '#598c77'], { y: [10, 20], alpha: 190, paint: [fade3('#9dc285', { at: p => p[2], from: 16, to: 23 }), stripe3('#a5dcc4', { at: p => (p[1] - 16) * 14 / Math.max(3, p[2] - 9), period: 3, width: 0.7, soft: 0.6, amount: 0.6 })] });
m.bar('fin_l', 'body', [-7.4, 16.4, Z(45.6)], [-12.4, 14, Z(57)], [8, 0], fanM, { ref: [-1, 0, -0.4], ...outer(t => (t < 0.72 ? 0.5 + t * 0.7 : Math.sqrt(Math.max(0, 1 - ((t - 0.72) / 0.3) ** 2)))) });
const trail = solid(['#74b3a5', '#619f92', '#518c80'], { y: [0, 9], alpha: 200, paint: [fade3(pale, { at: p => p[2], from: 15, to: 25 }), stripe3('#589a8d', { at: p => p[1] * 1.4 + p[2] * 0.42, period: 2.6, width: 0.5, soft: 0.6, amount: 0.4 })] });
m.joint('fin_bottom', 'body', [0, 5, Z(42)]);
m.bar('belly_l', 'fin_bottom', [-7.9, 7.6, Z(38)], [-10, 1.8, Z(59.2)], [7, 0], trail, { ref: [-1, -0.25, 0], ...outer(t => (t < 0.62 ? 0.6 + t * 0.65 : Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.4) ** 2)))) });
m.mirror(/^(bevel_l|snout_l|flank_l|rear_l|gill_l|roe_l|tube_l|eye_l|fin_l|belly_l)/);

module.exports = { soul_fysh: m.done({ render: 'translucent' }) };
