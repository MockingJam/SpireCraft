// Leaf Slime (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 18 px tall, 24.5 px wide:
//   * a wide low mound of opaque blue-grey jelly, steep in front, running out behind; its foot spreads into a wet rim that is
//     wider than the body, with two pale gloss strokes on it (front left, right);
//   * a thick moss cap over the whole top: yellow-green in front with a scalloped edge (highest over the eye) and a light
//     streak, a much darker olive lobe that hangs far down the right side and the back;
//   * ONE big sleepy eye: a dark teal bowl shape with a flat lid line, half an orange iris hanging from the lid at its left;
//   * single bright blades stand up out of the moss: a long thin one front left, three broad leaves on top and left, one leaf
//     pointing out at the right, a two-leaved seedling on the back, short grass between them;
//   * two or three grey-green moss stains on the jelly.
// Bones the animation moves (SpireMobModel.slime): cube, inside (the iris, it lags behind), sprout (the blades).
const { model, solid, noise3, clamp, smooth, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

// Built 1.3 times as large as the art's own 18 px, so that a blade one pixel wide is as thin as in the art.
const K = 1.3, rad = d => d * Math.PI / 180;
// The art is seen from azimuth 28 (0 = the front, + = toward +x), 13 degrees from above; its axis stands at x = 11, ground 2.9.
const PSI = rad(28), TILT = rad(13), CX = 11, CY = 2.9, cs = Math.cos(PSI), sn = Math.sin(PSI);
const at = (sx, sy, d) => { const X = sx - CX; return [X * cs + d * sn, (sy - CY + d * Math.sin(TILT)) / Math.cos(TILT), X * sn - d * cs].map(v => v * K); };
const see = q => { const p = q.map(v => v / K), d = p[0] * sn - p[2] * cs; return [p[0] * cs + p[2] * sn + CX, p[1] * Math.cos(TILT) - d * Math.sin(TILT) + CY, d]; };
const VIEWER = [sn * Math.cos(TILT), Math.sin(TILT), -cs * Math.cos(TILT)];
const line = (pts, v) => { let i = 0; while (i + 2 < pts.length && v > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((v - a[0]) / (b[0] - a[0])); };
const near = (x, y, pts) => Math.min(...pts.slice(1).map((b, i) => { const a = pts[i], v = [b[0] - a[0], b[1] - a[1]], k = clamp(((x - a[0]) * v[0] + (y - a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2)); return Math.hypot(x - a[0] - v[0] * k, y - a[1] - v[1] * k); }));

// ---- colour: walls are painted lighter to make up for the game's shade; a colour that would leave the scale by that loses
// its hue (light green turns olive), so it is held back as a whole instead
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const hold = (c, n, gain = 1) => { const up = n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1], k = (0.8 / up) ** 0.6, v = hex(c), g = Math.min(gain * (0.8 / up) ** 0.25, 252 / k / Math.max(...v)); return toHex(v.map(q => q * g)); };
/** paint(p, n) returns the colour itself. */
const coat = (paint, gain) => solid(['#888888', '#888888'], { paint: (p, n) => hold(paint(p, n), n, gain) });

// ---- the mound: radius by height, longer behind; its front is one flat facet (the eye lies on it), the rest 30 degrees each
const PROFILE = [[0, 11.4], [1.54, 11.4], [2.2, 9.9], [5, 9.5], [8.4, 8.6], [10.2, 7.4], [12, 5], [13.4, 2.2], [13.8, 0]], EYE = 8;
const SPANS = [[EYE - 30, EYE + 30], ...[...Array(10).keys()].map(i => [EYE + 30 + i * 30, EYE + 60 + i * 30])];
const bulge = t => { const e = Math.abs(((t - EYE + 540) % 360) - 180); return 1 + 0.055 * clamp((60 - Math.abs(e - 30)) / 30 - 1); };
const radius = (t, y) => line(PROFILE, y) * bulge(t) * (1.015 + (0.2 * Math.max(0, -Math.cos(rad(t))) + 0.08 * Math.max(0, Math.sin(rad(t)))) * clamp(1.05 - y / 10));
const dir = t => [Math.sin(rad(t)), 0, -Math.cos(rad(t))];
const skin = (t, y, out = 0) => scl(add(scl(dir(t), radius(t, y) + out), [0, y, 0]), K);   // y and out in pixels of the art
const azimuth = p => Math.atan2(p[0], -p[2]) * 180 / Math.PI;
const surface = (sx, sy) => { for (let d = 14; d > -14; d -= 0.1) { const p = at(sx, sy, d); if (p[1] < 13.7 * K && Math.hypot(p[0], p[2]) <= K * radius(azimuth(p), p[1] / K)) return p; } return at(sx, sy, 0); };

// where the moss ends: measured on the art for the side it shows, by azimuth and height for the rest
const HEM = [[1.2, 8.7], [2.2, 9], [2.9, 9.9], [4.4, 9.7], [5, 10.1], [5.5, 11], [6.5, 11.2], [7.5, 10.8], [8.3, 10.8], [8.9, 10.2], [9.8, 9.6], [10.8, 9.5], [12.3, 9.9], [12.9, 8.9], [13.4, 8], [14.2, 7.3], [15.2, 6.8], [16.2, 6.7], [17.2, 7.1], [18, 7.3], [18.7, 6.8], [19.9, 6.6], [20.6, 6.9]]
  .map(([x, y]) => { const p = surface(x, y); return [azimuth(p), p[1] / K]; });
const EDGE = [[-180, 4.2], [-165, 5.2], [-148, 5.8], [-132, 4.4], [-112, 4], [-95, 5.4], [-78, 5.9], ...HEM.filter(h => h[0] > -74 && h[0] < 108), [122, 4.8], [138, 4], [155, 5.2], [168, 5], [180, 4.2]];
const hem = t => line(EDGE, t);

// ---- the jelly
const eyeMid = scl(dir(EYE), 1), eyeRight = [Math.cos(rad(EYE)), 0, Math.sin(rad(EYE))];
// the eye by rows of the facet, from its foot (2.2) up: [first column, last column] of 13
const BOWL = { 2: [4, 8], 3: [2, 10], 4: [1, 11], 5: [1, 12], 6: [1, 4], 7: [1, 1] };
const jellyColour = (p, n) => {
  const [x, y, d] = see(p), t = azimuth(p), Y = p[1] / K;
  if (Math.abs(t - EYE) < 31 && Y > 2.2 && dot(n, eyeMid) > 0.9) {
    const row = Math.floor((Y - 2.2) * K / 0.985), c = Math.floor(dot(p, eyeRight) + 6.5), b = BOWL[row];
    if (b && c >= b[0] && c <= b[1]) return c >= 8 ? '#2f5a60' : '#3b6a70';
    if (row === 0 && c >= 3 && c <= 9) return '#4e757b';                                       // the bag under the eye
    if (row === 6 && c >= 5 && c <= 9) return '#5f898f';                                      // the crease of the lid
  }
  if (n[1] > -0.5 && d > -2 && near(x, y, [[1.4, 3.9], [1.6, 3], [3.1, 2]]) < 0.6) return '#9cc6ca';   // gloss
  if (d > -4 && near(x, y, [[20.4, 2.2], [21.8, 2.9], [22.8, 3.8]]) < 0.6) return '#9cc6ca';
  if (d > 0 && (near(x, y, [[15.1, 6], [16.6, 5.2]]) < 0.85 || near(x, y, [[7, 10.6], [7.5, 9.6]]) < 0.5 || near(x, y, [[4.6, 9.6], [6, 9.3]]) < 0.4 || near(x, y, [[11.6, 9.4], [12.2, 9.1]]) < 0.4)) return '#61806f';
  if (d < 0 && Y > 2.4 && noise3(p, 3.2, 21) > 0.7) return '#61806f';
  // one light field in the middle, a darker band round it, the rim a little lighter again
  if (Y > hem(t) + 0.7) return '#566d20';                                                     // under the moss
  let c = Y < 2.3 ? '#6a9095' : '#5d8389';
  if (d > 0) { const v = Math.max(Math.abs(x - 11.8) / 8.6, y < 6 ? Math.hypot((x - 11.8) / 8.6, (y - 6) / 4.2) : 0); c = blend(c, '#729da3', smooth((1.04 - v) / 0.12)); } else if (Y > 2.3) c = blend(c, '#6c969b', clamp((noise3(p, 7, 5) - 0.35) * 4));
  return blend(c, noise3(p, 5, 3) > 0.5 ? '#86b0b5' : '#5a8087', Math.abs(noise3(p, 5, 3) - 0.5) * 0.7);
};
const jelly = coat(jellyColour, 1.12);

// ---- the moss
const STROKES = [[[9, 12.3], [9.4, 11.2], [10, 10.5]], [[9.8, 12.6], [10, 11.2]], [[13.6, 11], [14.1, 10.1]], [[14, 11.8], [14.4, 10.4]], [[15.4, 11], [15.6, 10]], [[17.9, 9.1], [17.9, 8.5]], [[18.7, 9.5], [18.5, 8.5]], [[1, 10.8], [1.5, 10.2]], [[14.3, 9.4], [14.7, 9]]];
const dark = p => {
  const [x, y, d] = see(p), t = azimuth(p), Y = p[1] / K;
  if (d > 0) return Math.max(smooth((x - 12.6) / 0.8) * smooth((13 - y) / 1.2), smooth((2 - x) / 0.6) * smooth((10.8 - y) / 0.8));
  return smooth((10.6 - Y) / 1.4) * Math.max(smooth((t + 20) / 60), smooth((-t - 88) / 14));
};
const mossColour = (p, n) => {
  const [x, y, d] = see(p), k = dark(p), v = noise3(p, 1.7, 5), w = noise3(p, 4, 9);
  if (d > -1 && k < 0.5 && (near(x, y, [[3.9, 12.3], [4.4, 13.2], [5.6, 13.9], [9.2, 14.1]]) < 0.68 || Math.hypot(x - 10.8, y - 14.1) < 0.6)) return '#8fa740';   // the light streak
  if (d > 0 && STROKES.some(s => near(x, y, s) < 0.36)) return blend('#7f9a32', '#6b882c', k);
  if (d < 0 && noise3([p[0] * 1.6, p[1] * 0.45, p[2] * 1.6], 1.7, 31) > 0.76) return blend('#7f9a32', '#67852a', k);
  const light = blend(blend('#788c30', '#6b7f2a', v), '#80953a', clamp((w - 0.5) * 1.4)), deep = blend(blend('#587420', '#4d691b', v), '#64802a', clamp((w - 0.5) * 1.2));
  return blend(light, deep, k);
};
const moss = coat(mossColour, 1.08);
const grass = solid(['#94b03a', '#89a636', '#78922f'], { y: [10, 22], grad: 1.6, start: 0.3 }), iris = coat(() => '#c79c56', 1), core = coat(p => (p[1] / K > hem(azimuth(p)) + 0.3 ? '#566d20' : '#668f95'));

const m = model();
m.joint('cube', null, [0, 0, 0]);
/**
 * One facet of a round body: a sheet that shows only its outer side, cut to the exact outline between two azimuths, so that
 * neighbours meet in a clean edge. It starts at height y0 and is `l` model pixels long. Returns the height it reaches.
 */
const facet = (name, parent, [t0, t1], y0, l, out, mat, keep) => {
  const row = y => [skin(t0, y, out), skin(t1, y, out)], mid = y => scl(add(...row(y)), 0.5);
  // straight up the facet, square to its lower edge
  const chord = norm(sub(row(y0)[1], row(y0)[0])), rise = y => { const v = sub(mid(y), mid(y0)); return sub(v, scl(chord, dot(v, chord))); };
  let lo = y0, hi = 13.8;
  for (let j = 0; j < 30; j++) { const c = (lo + hi) / 2; if (len(rise(c)) < l) lo = c; else hi = c; }
  const a = mid(y0), b = add(a, rise(lo)), up = norm(sub(b, a)); let n = norm(cross(up, sub(row(y0)[1], row(y0)[0]))); if (dot(n, dir((t0 + t1) / 2)) < 0) n = scl(n, -1);
  const right = cross(up, n), ends = [y0, lo].map(y => row(y).map(p => dot(sub(p, a), right)).sort((p, q) => p - q)), w = Math.ceil(Math.max(...ends.flat().map(Math.abs)) * 2 - 0.2);
  m.bar(name, parent, sub(a, scl(n, 0.5)), sub(b, scl(n, 0.5)), [w, 1], mat, { ref: n, mask: (f, u, v, W, L) => {
    if (f !== 'south') return false;
    const x = u + 0.5 - W / 2, h = L - v - 0.5, k = h / L, from = ends[0][0] + (ends[1][0] - ends[0][0]) * k, to = ends[0][1] + (ends[1][1] - ends[0][1]) * k;
    return x + 0.5 > from + 0.2 && x - 0.5 < to - 0.2 && (!keep || keep(add(a, add(scl(right, x), scl(up, h)))));
  } });
  return lo;
};
m.joint('sprout', 'cube', [0, 9, 0]);
// the rim: twelve narrow facets, and a ledge behind it where the flat facet of the eye steps back
const foot = [];
for (let k = 0; k < 12; k++) { let y = 0; [2, 2].forEach((l, i) => { y = facet(`rim${k}_${i}`, 'cube', [EYE + k * 30, EYE + 30 + k * 30], y, l, 0, jelly); }); foot.push(y); }
m.tilt('ledge', 'cube', add(scl(dir(EYE), 9), [0, foot[0] * K - 1.15, 0]), [14, 2, 6], [0, -EYE, 0], jelly);
SPANS.forEach((s, k) => {
  let y = foot[k];
  [8, 4].forEach((l, i) => { if (i < 1 || k < 1) y = facet(`gel${k}_${i}`, 'cube', s, y, l, 0, jelly); });
  y = 2.7;
  [8, 4, 4, 4].forEach((l, i) => { y = facet(`moss${k}_${i}`, 'cube', s, y, l, 0.45, moss, p => p[1] / K > hem(azimuth(p))); });
});
m.box('cube', [-1.5, 16.8, -1.4], [3, 1, 3], moss);
// what stands close behind the sheets
m.box('cube', [-7, 0.5, -7], [14, 9, 16], core);

// lumps along the hem: pads of moss, thicker than the rest: [x, bottom y on the art, width, height], or by azimuth for the far side
const pad = (i, p, w, h, out = 0.45) => {
  const t = azimuth(p), y = p[1] / K, flat = Math.abs(t - EYE) < 30 ? 1 - Math.cos(rad(30)) / Math.cos(rad(t - EYE)) : 0, o = q => out - flat * radius(t, q), a = skin(t, y, o(y)), b = skin(t, y + h / K, o(y + h / K)), up = norm(sub(b, a)); let n = norm(cross(up, [Math.cos(rad(t)), 0, Math.sin(rad(t))])); if (dot(n, dir(t)) < 0) n = scl(n, -1);
  const put = (nm, w1, h1, o) => { const c = add(add(a, scl(up, h / 2)), scl(n, o - 1)); m.bar(nm, 'cube', sub(c, scl(up, h1 / 2)), add(c, scl(up, h1 / 2)), [w1, 2], moss, { ref: n }); };
  put('pad' + i, w, h - 1, 0.2); put('pad_b' + i, w - 2, h + 1, 0.45);
};
[[1.7, 8.8, 4, 3], [4, 9.7, 4, 3], [10.7, 9.5, 6, 3], [15.4, 6.8, 7, 4], [19.6, 6.7, 5, 4]].forEach(([x, y, w, h], i) => pad(i, surface(x, y), w, h));
[[136, 4.1, 6, 4], [-178, 4.3, 7, 4], [-122, 4.2, 6, 4]].forEach(([t, y, w, h], i) => pad(5 + i, skin(t, y), w, h));

// the iris lies on the facet of the eye, in the left third of the bowl, right under the lid
m.joint('inside', 'cube', [0, 6.5, 0]);
{
  const s = SPANS[0], mid = y => scl(add(skin(s[0], y), skin(s[1], y)), 0.5), foot = mid(2.2), up = norm(sub(mid(6), foot)), n = norm(cross(up, eyeRight)), out = dot(n, eyeMid) < 0 ? scl(n, -1) : n;
  const q = h => add(add(foot, scl(up, h)), add(scl(eyeRight, -3 + 0.5), scl(out, -0.4)));
  m.bar('iris', 'inside', q(4), q(6), [4, 1], iris, { ref: out });
}

// blades and leaves: root and tip off the art, [width, material, how far the tip leans toward the viewer]
// a leaf: a broad lower part, a bent narrow tip
const grow = (name, a, b, w, mat, face) => {
  if (w < 2) return m.card(name, 'sprout', a, b, 1, mat, { face });
  const mid = add(a, add(scl(sub(b, a), 0.6), [0, 0.35, 0])); m.card(name, 'sprout', a, mid, 2, mat, { face }); m.card(name + '_tip', name, mid, b, 1, mat, { face, over: 0.2 });
};
const blades = [
  [[5.7, 13.4], [4.6, 18.4], 1, 0.5], [[2.4, 12], [1.6, 15], 2, 1], [[11.4, 15], [10.1, 17.8], 2, -1], [[12.6, 13], [13.4, 16.7], 2, 1], [[19, 8.8], [20.9, 10.4], 2, 1],
  [[3.7, 13.2], [3.1, 14.7], 1, 0], [[9.4, 15], [9.3, 16.5], 1, 0], [[14.8, 13.6], [14.4, 15.2], 1, 0], [[1.6, 10.6], [1, 11.9], 1, 0.4],
];
blades.forEach(([r, tip, w, lean], i) => { const a = surface(r[0], r[1]), d = see(a)[2], b = at(tip[0], tip[1], d + lean); grow('blade' + i, add(a, scl(norm(sub(a, b)), 0.4)), b, w, grass, [i % 2 ? 0.9 : 0.1, 0.1, -0.8]); });
// the same on the far side, where the art cannot look
[[-155, 9, 2, 3.6], [165, 6.5, 2, 3], [-125, 10.5, 1, 2.6], [130, 11, 2, 3], [-95, 8, 2, 2.8], [175, 11.4, 1, 3], [-170, 5.4, 1, 1.8], [140, 7.8, 1, 2]].forEach(([t, y, w, l], i) => {
  const a = skin(t, y, -0.2), b = add(a, add(scl(dir(t), l * 0.55 * K), [0, l * 0.85 * K, 0])); grow('tuft' + i, a, b, w, grass, [Math.cos(rad(t)) * 0.5 + dir(t)[0], 0.3, Math.sin(rad(t)) * 0.5 + dir(t)[2]]);
});
// the seedling: a stalk with two round leaves, bright with a darker heart
{
  const a = at(17.1, 12, -1.5), b = at(17.2, 14, -1.5), round = (u, v, w, h) => !(v === h - 1 && u === 0), heart = { north: (x, y, w, h) => (y === h - 2 && x === 0 ? '#66802a' : null) };
  m.bar('stalk', 'sprout', a, b, [1, 1], grass, { over: 0.2 });
  m.card('seed_a', 'sprout', b, at(15.9, 15.7, -1.2), 2, grass, { face: VIEWER, mask: round, detail: heart }); m.card('seed_b', 'sprout', at(17.3, 13.9, -1.5), at(19.5, 14, -1.8), 2, grass, { face: VIEWER, mask: round, detail: heart });
}

module.exports = { leaf_slime: m.done() };
