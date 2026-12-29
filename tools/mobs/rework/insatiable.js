// The Insatiable (Act 2, boss) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 72 px tall, 84 px wide; it is seen
// about 40 degrees off its face:
//   * a colossal worm that rears out of the sand; its whole front is one funnel of a mouth, a tall uneven oval (47 px high, 45
//     wide) with a dent in one side, wider than the body is thick, looking forward and a little up;
//   * the funnel in rings: a pale ochre lip cut by thin radial creases, bright orange, burnt orange, brick red, and a dark red
//     throat with black in it, below the middle; no teeth, no eyes;
//   * eight thin dark blue insect legs with bristles that come from behind the lip and bend forward over it, the biggest pair
//     out of the fur of the flanks, reaching round under the mouth;
//   * a shaggy blue pelt over the back and flanks: long pointed locks that overlap, darker along the ridge;
//   * a tan belly with a few long folds; a low drift of peach sand round the foot.
// Bones (generic animation): body seg_1 seg_2 seg_3 head tent_0..7.
const { model, solid, mottle3, topLight, noise3, hash3, smooth, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

// ---- the middle line of the body, from the sand to the neck
const PATH = [[0, 3, 9], [0, 11, 8.5], [0, 20.5, 3.5], [0, 29.5, -5], [0, 35.5, -14], [0, 37.6, -21.5]], DIAM = [39, 39, 36, 34, 32, 31];
const spot = t => { const i = Math.min(PATH.length - 2, Math.max(0, Math.floor(t))), f = t - i; return add(PATH[i], scl(sub(PATH[i + 1], PATH[i]), f)); };
const tang = t => norm(sub(spot(Math.min(5, t + 0.5)), spot(Math.max(0, t - 0.5))));
const back = t => { const d = tang(t); return [0, -d[2], d[1]]; };   // away from the belly
const LINE = Array.from({ length: 51 }, (_, i) => ({ t: i / 10, c: spot(i / 10), b: back(i / 10) }));
/** Where a point lies on the body: t along it, phi = degrees away from the ridge of the back. */
const where = p => { let best = null, d = 1e9; for (const s of LINE) { const q = len(sub(p, s.c)); if (q < d) { d = q; best = s; } } const v = sub(p, best.c); return { t: best.t, phi: Math.acos(Math.max(-1, Math.min(1, dot(v, best.b) / Math.max(0.1, len(v))))) * 180 / Math.PI }; };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const FUR = ['#86aec7', '#7299b2', '#5d8199', '#48677b', '#38525f'];
const fur = k => { k = Math.max(0, Math.min(3.99, k)); return mix(FUR[Math.floor(k)], FUR[Math.floor(k) + 1], k % 1); };
/** Long soft strands along the body, darker toward the ridge of the back. */
const furAt = (p, tone = 0) => { const { t, phi } = where(p), arc = phi * 0.3 * Math.sign(p[0] || 1); return fur(1.0 + tone + smooth((48 - phi) / 48) * 1.1 + (noise3([arc / 1.5, t * 1.3, 4], 1, 8) - 0.5) * 1.5 + (noise3(p, 8, 3) - 0.5) * 1.1 + Math.max(0, 12 - p[1]) * 0.05); };
const EDGE = 98;
// ---- the plane of the mouth: C its middle, V up, N the way it looks
const C = [0, 40, -37], N = norm([0, 0.26, -0.966]), V = [0, -N[2], N[1]], H = (u, v, w) => add(add(C, scl(V, v)), add(scl(N, w), [u, 0, 0]));

// ---- materials
const HIDE = ['#dccaa0', '#cfbd92', '#c2b086', '#b4a279'];
/** Faces that look down are lifted by the painter: a warm colour there, or they turn olive. */
const warm = (p, n) => (n[1] < 0 ? { color: '#c8a978', t: Math.min(1, -n[1] * 4) } : 0);
/** The skin of one piece of the body; its folds are single rows of texels right round it. */
const hide = (A, dir, rows) => solid(HIDE, { y: [2, 40], grad: 1.5, start: 0.4, paint: [mottle3(0.45, 8, 4), warm, (p, n) => {
  const { phi } = where(p);
  if (phi < EDGE - 4 + (noise3(p, 4, 6) - 0.5) * 8) return furAt(p, 0.9);
  if (Math.abs(dot(n, dir)) > 0.6) return { color: '#8d7d5c', t: 0.7 };
  const s = dot(sub(p, A), dir);
  return rows.some(r => Math.abs(s - r) < 0.5) ? { color: '#5d4f35', t: 0.42 } : 0;
}] });
const neck = solid(HIDE, { y: [2, 40], grad: 1.5, start: 0.6, paint: [mottle3(0.4, 8, 4), warm, p => (where(p).phi < EDGE - 2 ? furAt(p, 0.7) : 0)] });
const PELT = [-0.25, 0, 0.25].map(k => [0.3, 0, 0.2].map(j => solid(['#7da5bd', '#527992'], { paint: p => furAt(p, k + j) })));
/** The light is weak on faces that look down or level; those that look up take the brighter colour. */
const lift = color => (p, n) => ({ color, t: smooth(n[1] / 0.26) });
const lip = solid(['#dd9c4c', '#d59548', '#cb8c44'], { y: [16, 64], grad: 0.6, start: 0.2, paint: [mottle3(0.5, 7, 7), lift('#f8ae52')] });
const rim = solid(['#e0a24f', '#d99b4b', '#cf9247'], { y: [16, 64], grad: 0.6, start: 0.2, paint: lift('#fbb55a') });
const ring1 = solid(['#e58234', '#dc7930', '#d1702c'], { y: [20, 60], grad: 0.6, start: 0.2, paint: [mottle3(0.4, 6, 8), lift('#f58b37')] });
const ring2 = solid(['#e06a30', '#d6632c', '#c95a28'], { y: [24, 56], grad: 0.6, start: 0.2, paint: [mottle3(0.4, 5, 9), lift('#da672c')] });
const ring3 = solid(['#de522b', '#d44a27', '#c44223'], { y: [26, 50], grad: 0.8, start: 0.2, paint: mottle3(0.4, 5, 10) });
const ring4 = solid(['#a83320', '#8f2a18', '#4a140c'], { y: [27, 41], grad: 2.6, start: 0.2 });
const black = solid(['#0c0504', '#080303'], { y: [28, 42] });
const limb = solid(['#2a6b95', '#20597f', '#184a6a', '#133f5a'], { y: [12, 72], grad: 1.5, start: 0.5, paint: [mottle3(0.5, 4, 13), topLight(0.4)] });
const sand = solid(['#e0bc99', '#d4ae8c', '#c8a280'], { y: [0, 7], grad: 1.0, start: 0.4, paint: mottle3(0.5, 7, 15) });

const m = model();
m.joint('body', null, [0, 0, 5]);
// ---- the drift of sand: tongues that thin out to nothing, of uneven length
for (let i = 0; i < 4; i++) m.tilt('drift' + i, 'body', [0, 0.5 + i * 0.03, 8], [42, 1, 17], [0, i * 45, 0], sand);
for (let i = 0; i < 14; i++) {
  const a = (i + 0.5) * Math.PI / 7, S = Math.sin(a), K = Math.cos(a), R = 23.4 + 1.8 * hash3(i, 1, 1, 2), y = 7.6 + 1.2 * hash3(i, 2, 1, 3);
  m.bar('dune' + i, 'body', [S * 14, y, 8 + K * 14], [S * R, 0.5, 8 + K * R], [12, 1], sand, { ref: [S * 0.55, 1, K * 0.55], over: 0 });
}
// ---- the body: every piece four boxes through each other, an eight-sided tube (the fourth ends early, or it comes through the throat when the head bends down)
m.joint('seg_1', 'body', PATH[1]); m.joint('seg_2', 'seg_1', PATH[2]); m.joint('seg_3', 'seg_2', PATH[3]); m.joint('head', 'seg_3', PATH[4]);
const owner = t => (t < 1 ? 'body' : t < 2 ? 'seg_1' : t < 3 ? 'seg_2' : t < 4 ? 'seg_3' : 'head');
for (let i = 0; i < 5; i++) {
  const D = DIAM[i], side = Math.round(D * 0.4142), b = back(i + 0.5), v = sub(PATH[i + 1], PATH[i]), L = len(v), n = Math.ceil(L + 5.2 - 0.3), lo = (L - n) / 2;
  const skin = hide(PATH[i], norm(v), [0.6, L * 0.52].map(s => lo + Math.floor(s - lo) + 0.5));
  for (let k = 0; k < 4; k++) { const g = k * Math.PI / 4; m.bar(`tube${i}_${k}`, owner(i), PATH[i], i === 3 ? sub(PATH[4], scl(norm(v), 4.8)) : PATH[i + 1], [D, side], skin, { ref: add(scl(b, Math.cos(g)), [Math.sin(g), 0, 0]), over: 2.6, detail: { north: () => '#8d7d5c', south: () => '#8d7d5c' } }); }
}
// ---- the pelt: long pointed locks, thick in the middle, in staggered rows of uneven length
const radius = t => { const i = Math.min(4, Math.max(0, Math.floor(t))); return (DIAM[i] + (DIAM[i + 1] - DIAM[i]) * (t - i)) / 2; };
const furPoint = (t, phi, r) => { t = Math.max(0.12, t); const g = phi * Math.PI / 180, d = radius(t) + r; return add(spot(t), add(scl(back(t), Math.cos(g) * d), [Math.sin(g) * d, 0, 0])); };
// a few dark and light hairs down the length of every lock
const hair = (x, y, w) => (w < 3 ? null : x % 3 === 1 ? { color: '#33505f', t: 0.3 } : x % 3 === 2 && w > 3 ? { color: '#8fb6ce', t: 0.16 } : null);
let lock = 0;
for (let row = 0; row < 7; row++) {
  const T = 5.05 - row * 0.6, count = row % 2 ? 11 : 12;
  for (let j = 0; j < count; j++) {
    const h = k => hash3(row, j, k, 7), phi = (j - (count - 1) / 2) * 17.6 + (h(1) - 0.5) * 7, t = T + (h(2) - 0.5) * 0.5, l = 1.35 + h(3) * 0.6, sway = (h(4) - 0.5) * 14, up = 0.9 + h(5) * 1.1;
    if (Math.abs(phi) > 101) continue;
    const g = phi * Math.PI / 180, n = add(scl(back(t), Math.cos(g)), [Math.sin(g), 0, 0]), shade = PELT[Math.floor(h(6) * 3)];
    m.taper('fur' + lock++, owner(Math.max(0, t - 0.4)), [furPoint(t, phi, -2), furPoint(t - l * 0.5, phi + sway * 0.4, up), furPoint(t - l, phi + sway, 0.9)], [6.4, 2], [0.6, 0.8], i => shade[i], { parts: 3, ease: 1.9, ref: n, detail: { south: hair, north: hair } });
  }
}

// some longer ones hang over the roots of the big pair of legs
for (const s of [-1, 1]) [[70, 3.7], [82, 3.5], [93, 3.75], [103, 3.6]].forEach(([phi, t], j) => m.taper((s < 0 ? 'fringe_a' : 'fringe_b') + j, 'seg_3', [furPoint(t, s * phi, -0.4), furPoint(t - 0.7, s * (phi + 2), 3), furPoint(t - 1.4, s * (phi + 5), 2.6)], [7, 2], [0.8, 0.8], PELT[j % 3][1], { parts: 4, ease: 1.9, ref: add(scl(back(t), Math.cos(phi * Math.PI / 180)), [s * Math.sin(phi * Math.PI / 180), 0, 0]), detail: { south: hair, north: hair } }));

// ---- the mouth: rings between uneven ovals [middle right, middle up, half width, half height, depth, how uneven, how much shallower above than below]
const SEG = 20;
const OVAL = [[0, 0, 22, 23.8, 1, 1, 0], [-0.6, 0, 15.8, 17, 0.3, 0.6, 0], [-1, -0.4, 11.4, 13.7, -2.1, 0.4, 1.8], [-1.2, -1.2, 7.5, 10.2, -4.4, 0.2, 3.1], [-0.6, -3.8, 4.5, 5.8, -7.8, 0, 3.4], [0.6, -5.2, 2.6, 3.4, -11.4, 0, 1]];
const hump = (a, at, w) => { const d = ((a - at + 540) % 360) - 180; return Math.exp(-((d / w) ** 2)); };
const oval = ([cu, cv, rx, ry, w, k, up], deg, more = 0, back2 = 0) => {
  const a = deg * Math.PI / 180, e = k * (-2 * hump(deg, 76, 24) + 1.5 * hump(deg, 118, 24) + 0.45 * Math.sin(a * 3 + 1)) + more, v = cv + (ry + e) * Math.cos(a);
  return H(cu + (rx + e) * Math.sin(a) - v * 0.23, v, w + up * Math.cos(a) - back2);
};
const cone = (name, P, Q, thick, mat, { outside, lines, edge = '#8f2a18', n: count = SEG } = {}) => {
  for (let i = 0; i < count; i++) {
    const g = (i + 0.5) * 360 / count, h = 180 / count, A = P(g), T = sub(P(g + 1), P(g - 1)), B0 = Q(g), B = sub(B0, scl(T, dot(sub(B0, A), T) / dot(T, T))), d = norm(sub(B, A));   // square to the inner edge, so that this edge runs smooth
    let n = norm(cross(T, d)); if ((dot(n, N) < 0) !== !!outside) n = scl(n, -1);
    const wide = Math.ceil(Math.max(len(sub(P(g + h), P(g - h))), len(sub(Q(g + h), Q(g - h)))) + (outside ? 0.6 : 1.2)), r = k => hash3(i, k, 3, name.length + name.charCodeAt(name.length - 1));
    // creases: one straight line of texels from edge to edge
    const col = 1 + Math.floor(r(1) * (wide - 2));
    const south = lines && (x => {
      if (r(2) < lines[2] && x === col) return { color: lines[0], t: lines[1] };
      return null;
    });
    m.bar(name + i, 'head', sub(A, scl(n, thick / 2)), sub(B, scl(n, thick / 2)), [wide, thick], mat, { ref: n, over: 0.3, detail: { ...(south ? { south } : {}), ...(outside ? {} : { east: () => edge, west: () => edge }) } });
  }
};
cone('lip', g => oval(OVAL[1], g, -0.3), g => oval(OVAL[0], g, -1.7), 2, lip, { lines: ['#94692f', 0.34, 0.75], edge: '#d0914a' });
// the rim: bars that lie along the edge, a thin dark line on their inner side
for (let i = 0; i < SEG; i++) m.bar('rim' + i, 'head', oval(OVAL[0], i * 18, -0.9, 0.7), oval(OVAL[0], i * 18 + 18, -0.9, 0.7), [2, 3], rim, { ref: N, over: 0.3 });

cone('ringa', g => oval(OVAL[2], g, -0.3), g => oval(OVAL[1], g, 0, 0.6), 1, ring1, { lines: ['#a2561f', 0.35, 0.7], edge: '#d3742e' });
cone('ringb', g => oval(OVAL[3], g, -0.3), g => oval(OVAL[2], g, 0, 0.5), 1, ring2, { lines: ['#8f421c', 0.32, 0.6], edge: '#c95a28' });
cone('ringc', g => oval(OVAL[4], g, -0.2), g => oval(OVAL[3], g, 0, 0.5), 1, ring3);
cone('ringd', g => oval(OVAL[5], g), g => oval(OVAL[4], g, 0.4, 0.5), 1, ring4, { edge: '#4a140c' });
for (const g of [0, 90]) m.tilt('throat' + g, 'head', H(0.7, -5, -12.9), g ? [9, 11, 1] : [11, 9, 1], [-15, 0, 0], black);
const throatBack = g => { const a = g * Math.PI / 180; return H(15.9 * Math.sin(a), 0.6 + 15.9 * Math.cos(a), -14); }, half = g => add(scl(add(oval(OVAL[0], g, -1.6, 2), throatBack(g)), 0.5), scl(norm(sub(oval(OVAL[0], g), H(0, 0, 1))), -0.6));
cone('rimback', g => oval(OVAL[0], g, -1.6, 2), half, 1, neck, { outside: true, n: 16 }); cone('collar', half, throatBack, 1, neck, { outside: true, n: 16 });

// ---- the legs, in the frame of the mouth: right, up, forward of its middle
const leg = (i, parent, pts, w, first) => {
  const Q = pts.map(p => H(...p)), n = 'tent_' + i;
  m.joint(n, parent, Q[0]);
  for (let k = 0; k + 1 < Q.length; k++) {   // every part thick in the middle, thin at the joints, the last one a claw
    const dir = norm(sub(Q[k + 1], Q[k])), a = k ? sub(Q[k], scl(dir, w * 0.3)) : Q[k], b = Q[k + 1], last = k + 2 === Q.length, W = w * (1 - k * 0.08), mid = add(a, scl(sub(b, a), 0.45));
    if (k) { const s = Math.max(1, Math.round(W * 0.8)); m.tilt(`${n}_${k}j`, n, Q[k], [s, s, s], [45, 20, 0], limb); }
    if (last) { m.taper(`${n}_${k}`, n, [a, b], W * 0.8, 0.4, limb, { parts: 4 }); continue; }
    if (!k && first) m.taper(`${n}_0a`, n, first.map(p => H(...p)), first.w0, W * 0.8, limb, { parts: 7, ease: 1.3 });
    else { m.taper(`${n}_${k}a`, n, [a, add(mid, scl(dir, 0.5))], W * 0.7, W, limb, { parts: 2 }); m.taper(`${n}_${k}b`, n, [sub(mid, scl(dir, 0.5)), b], W, W * 0.72, limb, { parts: 2 }); }
    const d = norm(sub(b, a)), o = norm(sub([hash3(i, k, 1) - 0.5, 0.6, -0.5], scl(d, dot([hash3(i, k, 1) - 0.5, 0.6, -0.5], d))));   // bristles
    if (!first || k) for (const f of [0.3, 0.62]) { const p = add(a, scl(sub(b, a), f)); m.taper(`${n}_${k}h${f * 100}`, n, [p, add(p, add(scl(o, W / 2 + 1.7), scl(d, 1.2)))], 0.4, 0.2, limb, { parts: 1 }); }
  }
};
leg(0, 'head', [[1, 20, -4], [-2.5, 32, -1], [-4.5, 26, 4], [-5, 19.5, 8], [-3.5, 14, 9], [-1.5, 9.5, 10]], 2.8);
leg(1, 'head', [[-15, 14, -4], [-26, 17, 4], [-26.5, 9, 6], [-27, 2.5, 9], [-29.5, -1, 12], [-29, -7.5, 13]], 3);
leg(2, 'head', [[17, 1, -8], [22, 5, -5], [30, 7, -5], [26.5, 16, 2], [20, 13, 9.5], [19, 4.5, 11]], 3);
leg(3, 'head', [[-9, -17.5, -3], [-18.5, -18, 2], [-17.5, -10.5, 5], [-11, -6.5, 5]], 2.8);
leg(4, 'head', [[-4, -20, -4], [-10, -23.5, 3], [-15.5, -23, 7], [-21, -19.5, 10]], 2.8);
// the big pair grows out of the fur of the flanks, thickest there
const thigh = pts => { const q = pts.slice(); q.w0 = 5.4; return q; };
const R0 = [10.5, 1.5, -37], R1 = [17, -4.4, -30.5], R2 = [21.4, -14, -19.6], R3 = [22, -22.6, -7.4];
leg(5, 'seg_3', [R0, R3, [18, -26.4, 3], [8, -27, 9.6], [-3, -18, 9]], 4, thigh([R0, R1, R2, R3]));
const M0 = [-10.5, 1.5, -37], M1 = [-17, -4, -30.5], M2 = [-24.5, -9, -22], M3 = [-28.5, -15, -13];
leg(6, 'seg_3', [M0, M3, [-24, -20, -8], [-19, -22, -4]], 3.8, thigh([M0, M1, M2, M3]));
leg(7, 'head', [[-13, 9, -9], [-22, 15, -13], [-26, 8, -20], [-21, 1, -24]], 2.8);

module.exports = { insatiable: m.done() };
