// Gas Bomb (Act 2, Underdocks) - rebuilt from the STS2 art and its idle frames, 2026-12-29 (the still picture lost the dark
// ball of smoke; the idle frames show it whole). It is only one block tall, so it is drawn at K = 1.4 (sizes.js scales it back):
//   * a round ball of dark plum smoke with a round magenta glow in the front, bright in the middle, fading out to the rim;
//   * two small upright oval eyes, pink-white, close together in the middle of the glow;
//   * thin jagged white lightning with a magenta shine lying on the ball: a zigzag basket below the glow, an arc above it, a
//     small V-shaped hook to the lower right of the eyes, an open loop with a zigzag on each flank;
//   * a mauve-brown tail of smoke: a broad lobe that rises behind the ball, higher than it, then quickly a thin end running back
//     to a small tip that curls up;
//   * grey puffs of smoke at the rim of the ball, one on top at the back, one low on the left.
// Bones the animation moves (scripted): body, tent_0 .. tent_2 (the tail), orbit (the lightning, which circles the ball).
const { model, solid, noise3, smooth, cross, add, sub, scl, dot, norm, len } = require('../sculpt');

// ---- soft shading (see living_fog.js): colours are given as they should look; the light the game lays on every turned face,
// averaged over the ways the monster can face, is taken out again, so that the ball and the smoke show no facets
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = v => '#' + v.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const LAMPS = [norm([0.2, 1, -0.7]), norm([-0.2, 1, 0.7])];
const gain = n => {
  if (len(n) < 0.1) return 1.08;
  let L = 0; const h = Math.hypot(n[0], n[2]);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, v = [h * Math.cos(a), n[1], h * Math.sin(a)]; L += Math.min(1, 0.4 + 0.6 * LAMPS.reduce((s, l) => s + Math.max(0, dot(l, v)), 0)) / 16; }
  const lit = n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1];
  return 1 / (Math.pow(0.8 / lit, 0.6) * Math.pow(L, 0.92));
};
const soft = (f, o = {}) => solid(['#808080', '#808080', '#808080'], { ...o, paint: (p, n) => { const c = f(p, n), g = Math.min(gain(n), 200 / Math.max(...c)); return hex(c.map(v => v * g)); } });
const ramp = (list, s) => { s = Math.max(0, Math.min(list.length - 1.001, s)); const i = Math.floor(s); return mix(list[i], list[i + 1], s - i); };

const K = 1.4, O = [0, 8.7, -5.5], R = 8.3;                                 // the ball
// from the middle of the glow to the rim (idle frame), by the distance from the middle as seen from the front
const GLOW = ['#d583c5', '#c877b7', '#b56ba5', '#9d608e', '#7f5074', '#64425b', '#553b4d'].map(rgb);
const ballAt = (p, n) => {
  const u = norm(sub(p, O)), ang = Math.acos(Math.max(-1, Math.min(1, -u[2]))), r = (ang < Math.PI / 2 ? Math.sin(ang) : 2 - Math.sin(ang)) * 6.4;
  const col = ramp(GLOW, r + (noise3(p, 3.4, 5) - 0.5) * 0.9), dark = mix(rgb('#61455a'), rgb('#47323f'), 0.5 - u[1] * 0.45 + (noise3(p, 5.5, 2) - 0.5) * 0.9);
  return mix(col, dark, smooth((r - 4.6) / 1.6));
};
// the whole ball is lit from inside: painted light and shade, no facets
const ball = soft(ballAt), front3 = solid(['#54394c', '#54394c', '#54394c'], { glow: true, paint: (p, n) => hex(ballAt(p, n)) });   // the glow shines by itself
const fuzz = soft(p => mix(rgb('#70666c'), rgb('#584e54'), 0.5 - (p[1] - O[1]) / 16 + (noise3(p, 4, 7) - 0.5) * 0.7));
const smoke = soft((p, n) => ramp(['#8a717d', '#7c646f', '#705a65', '#624f58', '#55454c'].map(rgb), 1.6 - n[1] * 0.7 + (noise3(p, 7, 9) - 0.5) * 1.2));
const ends = [], bolt = solid(['#fff6fe', '#ffeffc'], { y: [0, 17], glow: true, grad: 0.6, paint: p => { const d = Math.min(...ends.map(e => len(sub(p, e)))); return d < 1.7 ? { color: '#f2a6e6', t: smooth((1.7 - d) / 1.5) } : 0; } });
const shine = solid(['#e36fd2', '#e36fd2', '#e36fd2'], { alpha: 130 });
const eye = solid(['#fff4fd', '#ffd8f7'], { y: [7, 11], glow: true });

const m = model();
/** A slab whose outer side lies on the four points a0 a1 (one edge) b0 b1 (the other). Only that side is drawn and it is as wide as its
 * wider edge, so that no thin side of a slab shows as a crack or a splinter; t = 0: a see-through skin (cut to the mean width). */
const quad = (name, parent, a0, a1, b0, b1, mid, t, mat, extra = {}) => {
  const skinny = !t, own = extra.mask; t = 1; extra = { ...extra, mask: (f, ...q) => f === 'south' && (!own || own(f, ...q)) };
  const half = (p, q) => scl(add(p, q), 0.5), L = sub(half(b0, b1), half(a0, a1)), Y = norm(L), E = add(scl(sub(a1, a0), 0.5), scl(sub(b1, b0), 0.5)), c = scl(add(add(a0, a1), add(b0, b1)), 0.25);
  let X = norm(sub(E, scl(Y, dot(E, Y)))), Z = cross(X, Y); if (dot(Z, sub(c, mid)) < 0) { X = scl(X, -1); Z = scl(Z, -1); }
  const wide = Math.max(len(sub(a1, a0)), len(sub(b1, b0))), w = skinny ? (len(E) + wide) / 2 : Math.min(wide, len(E) + 0.3) + 0.1, l = len(L) + (skinny ? 0 : 0.15), fit = (v, g) => { const n = Math.max(1, Math.round(v - 2 * g)), o = n + 2 * g - v; return [n, o < 0 ? -8 * o : o]; };
  let best = [1e9]; for (let g = -0.42; g <= 0.25; g += 0.02) { const [W, e] = fit(w, g), [H, f] = fit(l, g); if (e + f < best[0]) best = [e + f, g, W, H]; }
  const [, g, W, H] = best, at = m._add(name, parent, sub(c, scl(Z, t / 2 + g)), [0, 1, 2].map(r => [X[r], Y[r], Z[r]]));
  m._put(at, [-W / 2, -H / 2, -t / 2], [W, H, t], mat, { ...extra, ...(Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {}) });
};
/** Slabs between rings of points: rings[i](k) = the k-th of n points; mids[i] = the middle of ring i. */
const skin = (name, parent, rings, mids, n, t, mat, extra) => { for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) quad(name + i + '_' + k, parent, rings[i](k), rings[i](k + 1), rings[i + 1](k), rings[i + 1](k + 1), scl(add(mids[i], mids[i + 1]), 0.5), t, typeof mat === 'function' ? mat(i) : mat, extra ? extra(i, k) : undefined); };
/** A smooth rod with n sides through pts, radii [[across, deep], ...]: horns, tails, wisps; it closes where a radius is about 0. */
const tube = (name, parent, pts, radii, n, mat, thin) => {
  const dir = i => norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
  skin(name, parent, pts.map((o, i) => { const T = dir(i), X = norm(sub([1, 0, 0], scl(T, T[0]))), Z = cross(X, T), [a, b] = [].concat(radii[i], radii[i]); return k => { const g = (k + 0.5) / n * Math.PI * 2; return add(o, add(scl(X, Math.cos(g) * a), scl(Z, Math.sin(g) * b))); }; }), pts, n, thin ? 0 : 1, mat);
};
/** Part of an egg round o: rings about `axis` at the polar angles (0 = the end the axis points to). */
const egg = (name, parent, o, r, axis, n, angles, t, mat, extra) => {
  const Y = norm(axis), X = norm(cross([0, 1, 0.01], Y)), Z = cross(X, Y);
  skin(name, parent, angles.map(d => k => { const a = d * Math.PI / 180, g = (k + 0.5) / n * Math.PI * 2; return add(o, add(scl(Y, Math.cos(a)), scl(add(scl(X, Math.cos(g)), scl(Z, Math.sin(g))), Math.sin(a))).map((x, i) => x * r[i])); }), angles.map(() => o), n, t, mat, extra);
};
m.joint('body', null, [0, 8.4, 0]);
egg('ball', 'body', O, [R, R, R], [0, 0, -1], 10, [20, 44, 68, 92, 117, 142], 2, front3);
// the middle of the front: a disc, cut round
m.box('body', [-3, O[1] - 3, O[2] - R * 0.94 + 0.02], [6, 6, 2], front3, { mask: (f, x, y, w, h) => f !== 'north' || Math.hypot(x + 0.5 - w / 2, y + 0.5 - h / 2) < 3 });
m.box('body', [-4, O[1] - 4, O[2] - 4], [8, 8, 8], ball);               // and the inside, so that no seam shows light
for (const [n, x] of [['eye_l', -1.05], ['eye_r', 1.05]]) { m.tilt(n, 'body', [x, O[1] + 0.5, O[2] - R * 0.94], [1, 3, 1], [0, 0, 0], eye, { inflate: -0.18 }); m.tilt(n + 'w', 'body', [x, O[1] + 0.5, O[2] - R * 0.94], [2, 2, 1], [0, 0, 0], eye, { inflate: -0.3 }); m.tilt(n + 'v', 'body', [x, O[1] + 0.5, O[2] - R * 0.94], [1, 2, 1], [0, 0, 0], eye, { inflate: 0.02 }); }

// the puffs of grey smoke, two thirds sunk into the ball: on top at the back, low on the left, a flat one underneath
[[[-1.6, 5.9, 2.4], [4.2, 4.2, 4.2], [-0.2, 1, 0.3]], [[-4.8, -4.6, 0.8], [3.9, 3.9, 4.2], [-0.7, -0.7, 0.1]], [[1.8, -6, 2.4], [4.2, 2.7, 4.2], [0.2, -1, 0.3]]].forEach(([o, r, ax], i) => egg('puff_' + 'abc'[i], 'body', add(O, o), r, ax, 8, [102, 62, 30, 1], 1, fuzz));

// the tail: a broad lobe standing up behind the ball, then quickly thinner, running back to a small flared end
const TAIL = [[[0, 9.8, -2], 4.5, 3.8], [[0, 11, 1], 5.4, 5.2], [[0, 12.5, 3.5], 6, 6.5], [[0.1, 14.4, 5.8], 6.1, 7], [[0.1, 17.8, 8.5], 5.4, 6.2], [[0, 19.8, 9.9], 4.5, 5.1], [[0, 21.4, 11.6], 3.5, 3.8], [[-0.1, 22.7, 14], 2.4, 2.5]];
const tangent = i => norm(sub(TAIL[Math.min(TAIL.length - 1, i + 1)][0], TAIL[Math.max(0, i - 1)][0])), bump = p => 1 + (noise3(p, 6, 12) - 0.5) * 0.02;
const tailRing = i => k => { const [o, rx, ry] = TAIL[i], T = tangent(i), v = [0, T[2], -T[1]], g = (k + 0.5) / 10 * Math.PI * 2, q = add([Math.cos(g) * rx, 0, 0], scl(v, Math.sin(g) * ry)); return add(o, scl(q, bump(add(o, q)))); };
const piece = (name, bone, from, to) => skin(name, bone, TAIL.slice(from, to + 1).map((_, i) => tailRing(from + i)), TAIL.slice(from, to + 1).map(r => r[0]), 10, 2, smoke);
m.joint('tent_0', 'body', [0, 9, 0]); piece('lobe', 'tent_0', 0, 3);
m.joint('tent_1', 'tent_0', TAIL[3][0]); piece('neck', 'tent_1', 3, 7);
m.bar('lobe_in', 'tent_0', [0, 11, 1], TAIL[4][0], [7, 8], smoke); m.bar('neck_in', 'tent_1', [0, 16, 7.4], TAIL[5][0], [5, 5], smoke);
m.joint('tent_2', 'tent_1', [-0.1, 22.4, 13]);
m.bar('end_in', 'tent_2', [-0.1, 22.2, 12.8], [0.1, 23.5, 20], [2, 2], smoke); m.bar('tip_in', 'tent_2', [0.1, 23.4, 19.6], [0.1, 25.4, 21.4], [1, 1], smoke);
tube('end', 'tent_2', [[-0.1, 22.2, 12.8], [0, 23, 15.4], [0.1, 23.2, 17.8], [0.1, 23.5, 19.8], [0.1, 24.7, 21.3], [0.1, 26.5, 21.6]], [[2.6, 2.7], [1.9, 2], [1.6, 1.7], [1.6, 2], [1.3, 1.5], [0.15, 0.15]], 6, smoke);

// lightning: thin bars that jag over the ball, each with a magenta shine under it
m.joint('orbit', 'body', O);
let nb = 0;
const lay = pts => {
  const S = pts.map(p => scl(norm(p), R - 0.12));
  if (ends[ends.length - 1] === null) ends.pop(); else ends.push(add(O, S[0]));   // a strand that grows out of another one is white there
  ends.push(add(O, S[S.length - 1]));
  for (let i = 0; i + 1 < S.length; i++) {
    const n = Math.max(1, Math.ceil(len(sub(S[i + 1], S[i])) / 3.2)), at = k => scl(norm(add(scl(S[i], 1 - k / n), scl(S[i + 1], k / n))), R + 0.04);
    for (let k = 0; k < n; k++) { const a = at(k), b = at(k + 1), ref = norm(add(a, b)); m.bar('bolt' + nb, 'orbit', add(O, a), add(O, b), [1, 1], bolt, { ref, over: 0.3, inflate: -0.28 - (nb % 3) * 0.01 }); m.bar('shine' + nb++, 'orbit', add(O, sub(a, scl(ref, 0.3))), add(O, sub(b, scl(ref, 0.3))), [2, 1], shine, { ref, over: 0.3, inflate: -0.36 }); }
  }
};
const front = list => lay(list.map(([x, y]) => { let v = [x * K, (y - 6) * K]; const l = Math.hypot(...v); if (l > R * 0.95) v = scl(v, R * 0.95 / l); return [...v, -Math.sqrt(R * R - v[0] ** 2 - v[1] ** 2)]; }));   // [x, height] seen from the front, at 18 px tall
const side = (list, s) => lay(list.map(([h, y]) => { let v = [(y - 5.3) * 1.12 * K, (h - 4) * 1.4 * K]; const l = Math.hypot(...v); if (l > R * 0.93) v = scl(v, R * 0.93 / l); return [s * Math.sqrt(R * R - v[0] ** 2 - v[1] ** 2), ...v]; }));   // [back from the front, height]
front([[-3.5, 4.9], [-2.8, 5.2], [-2.7, 1.9], [-0.8, 1.5], [0.4, 0.5], [2.2, 1.2], [1.5, 3.4]]);             // the basket
ends.push(null); front([[-2.75, 4.2], [-1.3, 3.6], [-0.9, 2.4]]);
front([[1.3, 5], [2.5, 3.9], [3.3, 5.6]]);                                                   // the hook beside the eyes
front([[-2.9, 9.4], [-2.3, 10.6], [0.8, 11.4]]);                                                           // the arc on top
for (const s of [1, -1]) side([[3.2, 9.8], [4.5, 7.9], [3, 5.6], [6.9, 4.7], [7.2, 1.8], [6.7, 0.4], [3.4, 0.6]], s);

module.exports = { gas_bomb: m.done({ render: 'translucent' }) };
