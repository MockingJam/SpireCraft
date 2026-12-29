// Living Fog (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 37 px tall, 41 px long:
//   * a fat dark plum-brown worm of smoke: a broad round head low in front, the body swelling behind it in soft lumps and rising
//     to the back, where it ends in a dark block with two blunt horns; behind that ONE broad pale wisp curls up to a point;
//   * in the round front a tall oval black maw, 14.5 px high, leaning forward, with a ring of 14 separate pointed pink fangs;
//   * a collar of big pink pearl eyes round the head behind the maw, leaning the same way (six of them on the side you see);
//   * a see-through grey-mauve veil round the whole maw, more puffs of it at the back line and under the tail.
// The art looks at it from the front three-quarter (yaw -60), so the length along z is the length in the art / 0.87.
// Bones the animation moves (scripted): body, head (maw, collar, front of the cloud), tent_0..3 (the smoke at the tail end).
const { model, solid, noise3, smooth, cross, norm, add, sub, scl, dot, len } = require('../sculpt');

// ---- soft shading: smoke has no facets, so the light is painted from the smooth form of the lumps, and the light the game
// lays on each turned face (averaged over the ways the monster can face) is taken out again
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = v => '#' + v.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const LAMPS = [norm([0.2, 1, -0.7]), norm([-0.2, 1, 0.7])];
const gain = n => {
  if (len(n) < 0.1) return 1.08;                                            // flat cards: the game keeps them bright
  let L = 0; const h = Math.hypot(n[0], n[2]);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, v = [h * Math.cos(a), n[1], h * Math.sin(a)]; L += Math.min(1, 0.4 + 0.6 * LAMPS.reduce((s, l) => s + Math.max(0, dot(l, v)), 0)) / 16; }
  const lit = n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1];
  return 1 / (Math.pow(0.8 / lit, 0.6) * Math.pow(L, 0.92));
};
/** A material from a function (point, normal of the face) => the colour as it should look on the screen, [r, g, b]. */
const soft = (f, o = {}) => solid(['#808080', '#808080', '#808080'], { ...o, paint: (p, n) => { const g = gain(n); return hex(f(p, n).map(v => v * g)); } });
const ramp = (list, s) => { s = Math.max(0, Math.min(list.length - 1.001, s)); const i = Math.floor(s); return mix(list[i], list[i + 1], s - i); };

// ---- the form: [centre, size, turn]
const lean = 18, s = Math.sin(lean * Math.PI / 180), c = Math.cos(lean * Math.PI / 180), C = [0, 11.5, -18.6];
/** A point of the head: (x, up) in its leaning plane, `out` in front of the maw. */
const M = (x, up, out = 0) => [C[0] + x, C[1] + up * c - out * s, C[2] - up * s - out * c];
const F = sub(M(0, 0, 1), C), oval = (g, rx, ry) => [Math.cos(g) * rx, Math.sin(g) * ry];
// the cloud, front to back: [centre, lean, half width, half height] of rings that slabs are laid between
const RINGS = [
  [M(0, 0, -8.6), 18, 11.1, 12.1], [[0.2, 14, -4.2], 19, 12.3, 14.2], [[0.2, 14.6, 1.8], 22, 13, 15.4], [[-0.2, 17.2, 7.4], 27, 12.2, 15], [[-0.3, 20, 10.4], 31, 11, 12.9], [[-0.4, 22.6, 13.2], 34, 9.3, 10.4],
  [[0, 25.8, 16.8], 36, 7.8, 7.8], [[0.4, 28.8, 21], 36, 8.3, 8.6], [[0.5, 30.9, 24.8], 36, 7.2, 6.8], [[0.5, 32.6, 27.6], 36, 4.4, 4], [[0.5, 34.4, 29.6], 36, 0.2, 0.2]];
const LOBE = [0, 12, 10];                                               // the full lobe low at the back
/** The smooth way out of the cloud at p. */
const form = p => {
  let best = RINGS[0][0], d = 1e9;
  for (let i = 0; i + 1 < RINGS.length; i++) { const A = RINGS[i][0], v = sub(RINGS[i + 1][0], A), t = Math.max(0, Math.min(1, dot(sub(p, A), v) / dot(v, v))), q = add(A, scl(v, t)), l = len(sub(p, q)); if (l < d) { d = l; best = q; } }
  // the lobe takes over softly where it swells out of the body
  const r = sub(p, LOBE), k = smooth((13.6 - len(r)) / 3.6) * smooth((p[2] - 5) / 4) * smooth((22 - p[1]) / 4);
  return { n: norm(add(scl(norm(sub(p, best)), 1 - k), scl(norm(r), k + 0.001))) };
};
const SMOKE = ['#573f4e', '#4d3845', '#42303b', '#382a33', '#2e232a'].map(rgb), LILAC = rgb('#524150'), HEAD = ['#46373f', '#3d3139', '#342931', '#2b2228'].map(rgb);
const smokeAt = (p, n) => {
  const { n: N } = form(p), v = noise3([p[0], p[1] * 1.3, p[2] * 0.8], 7, 4), w = noise3([p[0] * 0.9, p[1], p[2]], 9, 21), h = Math.max(0, Math.min(1, (34 - p[1]) / 34));
  // folds of the smoke: soft dark lines where a slow noise passes its middle
  let col = ramp(SMOKE, 1.3 + h * 0.6 - N[1] * 0.75 + (0.5 - v) * 1.0 + smooth(1 - Math.abs(w - 0.5) / 0.14) * 0.3);
  col = mix(col, LILAC, smooth((p[2] - 7) / 5) * smooth((22 - p[1]) / 6) * 0.45);   // the lobe low at the back is a little more violet
  const front = dot(sub(p, C), F);                                          // the head in front of the collar is darker and greyer
  return mix(col, ramp(HEAD, 0.8 + (17 - p[1]) / 20 - N[1] * 0.7 + (0.5 - v) * 0.9), smooth((front + 13) / 5));
};
// everything that looks into the mouth is black
const hollow = (p, n) => { const r = [p[0], p[1] - 13]; return Math.abs(n[2]) < 0.75 && n[0] * r[0] + n[1] * r[1] < -0.3 * Math.hypot(...r); };
const smoke = soft(smokeAt), face = soft((p, n) => (p[2] < -13 && hollow(p, n) ? rgb('#0a0709') : smokeAt(p, n)));
const HAZE = ['#85767f', '#6f626c', '#5c5059'].map(rgb);
const hazeAt = (seed, y0, y1) => p => ramp(HAZE, 0.3 + 1.3 * Math.max(0, Math.min(1, (y1 - p[1]) / (y1 - y0))) + (noise3(p, 5, seed) - 0.5) * 1.6);
const haze = soft(hazeAt(9, 0, 37), { alpha: 95 }), veil = soft(p => mix(rgb('#695a64'), rgb('#4e434a'), (24 - p[1]) / 24 + (noise3(p, 5, 9) - 0.5) * 0.8), { alpha: 58 }), wisp = soft(hazeAt(12, 18, 40), { alpha: 160 });
const puff = soft(p => mix(rgb('#6f636c'), rgb('#584d55'), (33.5 - p[1]) / 6 + (noise3(p, 4, 9) - 0.5) * 0.7));
const lip = solid(['#53434d', '#453742', '#372b33'], { y: [3, 18], grad: 1.8, paint: (p, n) => (hollow(p, n) ? { color: '#0a0709', t: 1 } : 0) });
const maw = solid(['#120e11', '#080607'], { y: [3, 18] });
const fang = solid(['#cc98ba', '#be86ae', '#ae789f'], { y: [3, 18], grad: 1, start: 0.2, paint: p => (Math.hypot(p[0] / 4.3, (p[1] - 11.6) / 5.6) < 1 ? { color: '#dca8cc', t: 0.8 } : 0) });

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
/** Slabs between rings of points: rings[i](k) = the k-th of n points. */
const skin = (name, parent, rings, mids, n, t, mat, extra, only) => { for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) if (!only || only([rings[i](k), rings[i](k + 1), rings[i + 1](k), rings[i + 1](k + 1)])) quad(name + i + '_' + k, parent, rings[i](k), rings[i](k + 1), rings[i + 1](k), rings[i + 1](k + 1), scl(add(mids[i], mids[i + 1]), 0.5), t, typeof mat === 'function' ? mat(i) : mat, extra ? extra(i, k) : undefined); };
/** A smooth rod with n sides through pts, radii [[across, deep], ...]: horns, tails, wisps; it closes where a radius is about 0. */
const tube = (name, parent, pts, radii, n, mat, thin) => {
  const dir = i => norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
  skin(name, parent, pts.map((o, i) => { const T = dir(i), X = norm(sub([1, 0, 0], scl(T, T[0]))), Z = cross(X, T), [a, b] = [].concat(radii[i], radii[i]); return k => { const g = (k + 0.5) / n * Math.PI * 2; return add(o, add(scl(X, Math.cos(g) * a), scl(Z, Math.sin(g) * b))); }; }), pts, n, thin ? 0 : 1, mat);
};
const headRing = (rx, ry, out, n = 12) => k => { const g = (k + 0.5) / n * Math.PI * 2; return M(Math.cos(g) * rx, Math.sin(g) * ry, out); };
const TEN = 11, wobble = p => 1 + (noise3(p, 9, 15) - 0.5) * 0.03;
const bodyRing = ([o, l, rx, ry], i) => k => { const g = (k + 0.5) / TEN * Math.PI * 2, a = l * Math.PI / 180, v = [Math.cos(g) * rx, Math.sin(g) * ry * Math.cos(a), -Math.sin(g) * ry * Math.sin(a)]; return add(o, scl(v, i ? wobble(add(o, v)) : 1)); };
/** Part of an egg: rings round `axis` from polar angle g0 to g1 (0 = its tip). */
const egg = (name, parent, o, r, axis, n, angles, t, mat, bump = () => 1) => {
  const Y = norm(axis), X = norm(cross([0, 1, 0.01], Y)), Z = cross(X, Y);
  skin(name, parent, angles.map(d => k => { const a = d * Math.PI / 180, g = (k + 0.5) / n * Math.PI * 2, v = add(scl(Y, Math.cos(a)), scl(add(scl(X, Math.cos(g)), scl(Z, Math.sin(g))), Math.sin(a))), q = v.map((x, i) => x * r[i]); return add(o, scl(q, bump(add(o, q)))); }), angles.map(() => o), n, t, mat);
};
m.joint('body', null, [0, 14, 4]);
const inLobe = p => { const q = sub(p, LOBE); return Math.hypot(q[0] / 10, q[1] / 10.6, q[2] / 10.2) < 1; };
skin('mass', 'body', RINGS.map(bodyRing), RINGS.map(r => r[0]), TEN, 2, smoke, undefined, q => !q.every(inLobe));
egg('lobe', 'body', LOBE, [10.6, 11.4, 11], [0, -0.75, 0.66], 10, [98, 66, 36, 12], 2, smoke, wobble);
{ const Y = norm([0, -0.75, 0.66]); m.bar('lobe_t', 'body', LOBE, add(LOBE, scl(Y, 10)), [4, 4], smoke); }
// the inside, so that no seam shows light
m.bar('core_a', 'body', M(0, 0, -8), [0.2, 17.4, 2.4], [15, 15], smoke); m.bar('core_b', 'body', [0, 16.6, 0], [-0.3, 23, 13], [12, 12], smoke); m.bar('core_c', 'body', [-0.2, 22.4, 12], [0.4, 30.6, 24], [9, 9], smoke);
// the grey smoke along the ridge: low solid lumps sunk into the back, the highest at the rear
[[[0.7, 27.6, -3], [3.3, 3.2, 4.8]], [[-0.7, 29.1, 3.6], [4, 4.3, 5.2]], [[0.4, 30.6, 10.4], [4.4, 5.2, 5.4]]].forEach(([o, r], i) => egg('puff_' + 'abc'[i], 'body', o, r, [0, 1, -0.25], 8, [80, 42, 1], 1, puff));

// smoke at the tail end: two blunt dark horns, one broad pale wisp behind them that narrows only at the very end
m.joint('tent_0', 'body', [-2, 32, 23.5]); tube('horn_a', 'tent_0', [[-2.3, 30, 20.6], [-3.5, 34.2, 21], [-4.1, 36.8, 22.2], [-4, 38.2, 23.6], [-3.8, 38.8, 24.4]], [3.5, 2.8, 2.1, 1.5, 0.15], 6, smoke);
m.joint('tent_1', 'body', [2.4, 31.6, 26.8]); tube('horn_b', 'tent_1', [[2.2, 30, 23.8], [3.7, 33.6, 27.2], [4.1, 35.8, 29.4], [3.8, 37.2, 31], [3.5, 37.7, 31.8]], [3.5, 2.8, 2.1, 1.5, 0.15], 6, smoke);
m.joint('tent_2', 'body', [0.2, 23, 22]); tube('wisp', 'tent_2', [[0, 19.4, 18.6], [-0.4, 22.6, 27.6], [-0.9, 28, 33.6], [-1.2, 33.6, 35], [-1, 37.6, 33.8], [-0.7, 39.8, 33.6], [-0.2, 42, 36]], [[4, 3.4], [4.1, 3.6], [4, 3.4], [3.6, 2.9], [2.7, 2], [1.4, 1.1], [0.1, 0.1]], 6, wisp, true);
m.joint('tent_3', 'body', [0, 19, 18.6]); m.taper('wisp_d', 'tent_3', [[0, 19.4, 17.6], [-0.6, 16, 22.6], [0, 15, 26]], [8, 6], [3, 2], haze, { parts: 3, mask: f => f !== 'up' && f !== 'down' });

// ---- the head: a broad round front with the maw in it, a collar of pearls behind
m.joint('head', 'body', [0, 12.6, -8]);
const HEADS = [[6.6, 8.1, 0], [9.3, 10.4, -1.5], [11.1, 11.8, -4.6], [11.2, 12.2, -9], [10.2, 11, -15]];   // the last one lies inside the body and closes the neck when the head goes up
skin('dome', 'head', HEADS.map(r => headRing(...r)), HEADS.map(r => M(0, 0, r[2] - 4)), 12, 2, face);
// the veil: a see-through skin round the whole front, higher above and below the maw than beside it, its back edge torn
const VEILS = [[8.4, 11.6, 0.9], [12, 14.4, -3], [12.9, 14.6, -9.4]];
skin('veil', 'head', VEILS.map(r => headRing(...r)), VEILS.map(r => M(0, 0, r[2] - 4)), 12, 0, veil, (i, k) => (i ? { mask: (f, x, y, w, h) => (h - 1 - y) < h - 1.4 - noise3([k * 2.7 + x * 0.55, 3, 0], 2.2, 3) * 3.4 || false } : {}));
[[14, 8], [11, 13], [8, 16]].forEach((v, i) => m.tilt('throat' + i, 'head', M(0, 0, -1.7 + i * 0.1), [...v, 1], [lean, 0, 0], maw));
const N = 14;
for (let i = 0; i < N; i++) {
  const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, g = (a + b) / 2;
  m.bar('lip' + i, 'head', M(...oval(a, 6.3, 7.8)), M(...oval(b, 6.3, 7.8)), [1, 3], lip, { ref: F, over: 0.3 });
  // a fang: a small smooth cone from the lip toward the middle, black between it and the next one
  const root = M(...oval(g, 5.8, 7.3), 0.5), to = norm(sub(M(...oval(g, 2, 3.6), 0.5), root));
  m.taper('fang' + i, 'head', [sub(root, scl(to, 0.3)), add(root, scl(to, 2.7))], [1.95, 1.3], 0.25, fang, { ref: F, parts: 6, mask: f => f !== 'up' && f !== 'down' });
}
// pearls: a collar of twelve in a plane that leans a little more than the maw; each an eight-sided ball half sunk into the head
const PEARL = ['#cd8fbf', '#b96da9', '#a05590', '#834476'].map(rgb), SUN = norm([0, 0.85, -0.5]);
for (let i = 0; i < 12; i++) {
  const g = (i + 0.54) / 12 * Math.PI * 2, up = Math.sin(g) * 12, q = M(Math.cos(g) * 11.3, up, -6.6 + up * 0.06), out = norm(sub(M(Math.cos(g), Math.sin(g), 0), C));
  // painted as a ball and lit evenly, as the wet pearls are in the art: small turned faces would break it up
  const pearl = solid(['#a85f98', '#a85f98', '#a85f98'], { glow: true, paint: p => { const v = norm(sub(p, q)), s = dot(v, norm(add(SUN, scl(out, 0.7)))); return hex(mix(ramp(PEARL, 1.9 - s * 2.1), rgb('#f8e8f4'), smooth((s - 0.8) / 0.14) * 0.9)); } });
  const base = [cross(out, F), out, scl(F, -1)], turn = d => { const c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180), X = add(scl(base[0], c), scl(base[2], s)), Z = add(scl(base[0], -s), scl(base[2], c)); return [0, 1, 2].map(r => [X[r], out[r], Z[r]]); };
  for (let j = 0; j < 4; j++) m._put(m._add('pearl' + i + 'abcd'[j], 'head', q, turn(j * 45)), [-2, -1, -1], [4, 2, 2], pearl, { inflate: -0.38 + (j % 2) * 0.01 });
  m._put(m._add('pearl' + i + 'e', 'head', add(q, scl(out, 0.12)), turn(22)), [-1, -1, -1], [2, 2, 2], pearl, { inflate: 0.03 });
}

module.exports = { living_fog: m.done({ render: 'translucent' }) };
