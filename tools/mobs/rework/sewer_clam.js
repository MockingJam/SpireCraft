// Sewer Clam (Act 2, Underdocks) - rebuilt from the STS2 art, 2026-12-29. The art shows it from the front: 28 px tall, 29 px wide:
//   * a giant clam, 20 px wide, 14 px high: two valves of thick rounded ribs running back to a hinge, white-lilac with blue
//     valleys, fine growth lines, a few peach flecks and small white thorns near the lip and at the foot;
//   * between them a thick fleshy lip in deep rounded waves (five crests), violet-blue, with a thin dark seam in the same wave
//     where the valves meet and short fine gold flecks along both sides of it, the lower lip darker;
//   * a crown of rust-orange corals behind: tubes with blunt cut ends - a tall bent one, a hand of four fingers in the
//     middle, the tallest one kinked twice, a fork leaning out to the right, a bush and a stump out to the left, a stump right;
//   * small lighter corals growing out of holes in the shell itself.
// All points are in pixels of the art and drawn K times as large (sizes.js scales the model back), for finer lines and flecks.
// Bones the animation moves (scripted): body (upper valve, corals), jaw = the LOWER valve, hinged at the back: the code turns it
// front end down, which opens the clam (closed at rest, as in the art; black inside).
const { model, solid, noise3, smooth, hash3, norm, add, sub, scl, dot, cross, len } = require('../sculpt');
const K = 1.4;

// ---- soft shading (see living_fog.js): colours are given as they should look; the light the game lays on every turned face,
// averaged over the ways the monster can face, is taken out again. Pale colours that cannot get that bright keep their hue.
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = v => '#' + v.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const LAMPS = [norm([0.2, 1, -0.7]), norm([-0.2, 1, 0.7])];
const gain = n => {
  let L = 0; const h = Math.hypot(n[0], n[2]);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, v = [h * Math.cos(a), n[1], h * Math.sin(a)]; L += Math.min(1, 0.4 + 0.6 * LAMPS.reduce((s, l) => s + Math.max(0, dot(l, v)), 0)) / 16; }
  const lit = n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1], k = Math.pow(0.8 / lit, 0.6);   // k: what build_mobs.js does itself
  return [1.14 / (k * Math.pow(L, 0.92)), k];
};
/** A material from a function (point in art pixels, normal of the face) => colour as it should look, [r, g, b]. */
const soft = f => solid(['#808080', '#808080', '#808080'], { paint: (p, n) => { const [g, k] = gain(n), c = f(scl(p, 1 / K), n).map(v => v * g), top = Math.max(...c) * k; return hex(top > 252 ? c.map(v => v * 252 / top) : c); } });
const ramp = (list, s) => { s = Math.max(0, Math.min(list.length - 1.001, s)); const i = Math.floor(s); return mix(list[i], list[i + 1], s - i); };

const m = model(), k3 = p => scl(p, K), A = c => (c - 14) * 0.97;             // art column -> x
m.joint('body', null, k3([0, 6, 2]));
m.joint('jaw', 'body', k3([0, 7, 7.5]));
/** A slab whose outer side lies on the four points a0 a1 (one edge) b0 b1 (the other). Only that side is drawn and it is as wide as its
 * wider edge, so that no thin side of a slab shows as a crack or a splinter. */
const quad = (name, parent, a0, a1, b0, b1, mid, t, mat) => {
  [a0, a1, b0, b1, mid] = [a0, a1, b0, b1, mid].map(k3);
  const half = (p, q) => scl(add(p, q), 0.5), L = sub(half(b0, b1), half(a0, a1)), Y = norm(L), E = add(scl(sub(a1, a0), 0.5), scl(sub(b1, b0), 0.5)), c = scl(add(add(a0, a1), add(b0, b1)), 0.25);
  let X = norm(sub(E, scl(Y, dot(E, Y)))), Z = cross(X, Y); if (dot(Z, sub(c, mid)) < 0) { X = scl(X, -1); Z = scl(Z, -1); }
  const wide = Math.max(len(sub(a1, a0)), len(sub(b1, b0))), w = Math.min(wide, len(E) + 0.15) + 0.08, l = len(L) + 0.2, fit = (v, g) => { const n = Math.max(1, Math.round(v - 2 * g)), o = n + 2 * g - v; return [n, o < 0 ? -8 * o : o]; };
  let best = [1e9]; for (let g = -0.42; g <= 0.25; g += 0.02) { const [W, e] = fit(w, g), [H, f] = fit(l, g); if (e + f < best[0]) best = [e + f, g, W, H]; }
  const [, g, W, H] = best, at = m._add(name, parent, sub(c, scl(Z, t / 2 + g)), [0, 1, 2].map(r => [X[r], Y[r], Z[r]]));
  m._put(at, [-W / 2, -H / 2, -t / 2], [W, H, t], mat, { mask: f => f === 'south', ...(Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {}) });
};

// ---- the shell: lines that run from the lip to the hinge along the valleys, and over every pair of them a rounded rib.
const plan = x => -9.2 + 4.4 * (Math.abs(x) / 9.6) ** 2.4;
/** rows[t][j] = [x, y, z]: valley line j at station t; high[i] = how far rib i stands out, by[t] = how much of that is left there. */
const VALVES = {
  up: { bone: 'body', mid: [0, 5, 0], high: [2.3, 2.6, 2.5, 1.9, 1.4], by: [0.5, 1, 1, 0.8, 0.35],
    rows: [[[-9.3, 7.7], [-7.2, 8], [-4.2, 8], [1, 8.2], [4.8, 8], [8.9, 7.4]].map(([x, y]) => [x, y, plan(x) + 1.2]),
      [[-9.2, 7.9, -2.6], [-6, 9.8, -4.8], [-2.6, 10.6, -5.8], [2.4, 10.8, -5.8], [6, 9.4, -4.6], [9.1, 7.6, -2.6]],
      [[-8.8, 7.4, 0.8], [-4.8, 10.8, -1], [-1.4, 11.8, -1.4], [3, 11.8, -1.4], [6.2, 10, -0.8], [9, 7.2, 0.8]],
      [[-7.6, 7.2, 4.2], [-4, 10, 3.6], [-1.1, 10.8, 3.4], [2.1, 10.8, 3.4], [4.8, 9.6, 3.6], [7.7, 7.1, 4.2]],
      [[-5, 7, 7.2], [-3, 7.3, 7.9], [-1, 7.4, 8.1], [1, 7.4, 8.1], [3, 7.3, 7.9], [5, 7, 7.2]]] },
  low: { bone: 'jaw', mid: [0, 6, 0], high: [1.2, 1.4, 2.2, 2.3, 2.1, 1.3, 1.1], by: [0.7, 1, 1, 0.3, 0.4], drop: [0, 0, 1.3, 0, 0],
    rows: [[[-9.2, 6.6, -3.2], [-8.6, 6.4, -4.4], [-6.8, 6.4, -5.7], [-2, 6.6, -6.5], [2.9, 6.6, -6.5], [6.7, 6.2, -5.7], [8.4, 5.8, -4.4], [8.9, 6, -3.2]],
      [[-9.1, 6.8, -2.2], [-7.7, 4.6, -3.7], [-5.9, 3.2, -6.3], [-2, 3.3, -7.2], [2.8, 3.3, -7.2], [6.2, 3.2, -6.3], [7.6, 4.5, -3.7], [8.9, 6.5, -2.2]],
      [[-8.8, 7, 0.6], [-6, 4, -1.8], [-3.8, 1.4, -6.8], [-1.8, 1.4, -7.9], [2.6, 1.4, -7.9], [5.5, 1.4, -6.8], [6.4, 3.9, -1.8], [8.8, 6.8, 0.6]],
      [[-7.7, 7, 4.2], [-5.8, 3.1, 4], [-3.4, 1.2, 2.6], [-1.2, 0.9, 2.4], [1.2, 0.9, 2.4], [3.6, 1.2, 2.6], [6, 3, 4], [7.8, 6.9, 4.2]],
      [[-5, 6.9, 7.2], [-4, 5.9, 7.8], [-2.4, 5.4, 8.1], [-0.9, 5.2, 8.2], [0.9, 5.2, 8.2], [2.4, 5.4, 8.1], [4, 5.9, 7.8], [5, 6.9, 7.2]]] },
};
/** The way out of the valve at station t in the middle of rib i. */
const outOf = (v, t, i) => { const r = v.rows, a = Math.max(0, t - 1), b = v.drop && t === 2 ? 2 : Math.min(4, t + 1), mid = s => scl(add(r[s][i], r[s][i + 1]), 0.5), n = norm(cross(sub(r[t][i + 1], r[t][i]), sub(mid(b), mid(a)))); return dot(n, sub(mid(t), v.mid)) < 0 ? scl(n, -1) : n; };
/** A point on rib i at station t; f = 0 (left valley) .. 1 (right valley). */
const ribAt = (v, t, i, f) => { const p = add(add(scl(v.rows[t][i], (1 + Math.cos(Math.PI * f)) / 2), scl(v.rows[t][i + 1], (1 - Math.cos(Math.PI * f)) / 2)), scl(outOf(v, t, i), v.high[i] * v.by[t] * Math.sin(Math.PI * f))); if (v.drop) p[1] -= v.drop[t] * Math.sin(Math.PI * f); return [p[0], Math.max(0.12, p[1]), p[2]]; };
const LIT = rgb('#d9d5f8'), MID = rgb('#c6caf5'), BLUE = rgb('#86a0e0'), DEEP = rgb('#7488cc'), LINE = rgb('#a3a1da'), PEACH = rgb('#e8c8c8');
/** Paint of one slab: f0..f1 across the rib and the row lines tell how far a point is from the crest. */
const shell = (v, t, i, f0, f1, low = !!v.drop) => {
  const L = [0, 1].map(s => [ribAt(v, t + s, i, 0), ribAt(v, t + s, i, 1), ribAt(v, t + s, i, 0.5)]);
  return soft((p, n) => {
    const along = sub(L[1][2], L[0][2]), s = Math.max(0, Math.min(1, dot(sub(p, L[0][2]), along) / dot(along, along))), a = add(scl(L[0][0], 1 - s), scl(L[1][0], s)), b = add(scl(L[0][1], 1 - s), scl(L[1][1], s)), w = sub(b, a);
    const f = Math.max(0, Math.min(1, dot(sub(p, a), w) / dot(w, w))), off = Math.abs(f - 0.5) * 2;                    // 0 = crest, 1 = valley
    let col = mix(low ? rgb('#e0e0ff') : LIT, low ? rgb('#d0d3fb') : MID, off * 0.9 + (noise3(p, 3.5, 3) - 0.5) * 0.5);
    if (!low && off < 0.6 && noise3(p, 1.7, 11) > 0.74) col = mix(col, PEACH, 0.55);
    const run = t * 4 + s * len(along) + off * off * 1.1, q = run / 1.43;      // growth lines, bent back toward the valleys
    if (q - Math.floor(q) < 0.5) col = mix(col, LINE, low ? 0.24 : 0.42);
    return mix(mix(col, BLUE, smooth((off - 0.62) / 0.3) * 0.85), DEEP, smooth((off - 0.86) / 0.14) * (low ? 0.35 : 0.6));
  });
};
for (const [name, v] of Object.entries(VALVES)) for (let i = 0; i < v.high.length; i++) for (let t = 0; t < 4; t++) {
  const flank = name === 'low' && (i < 2 || i > 4), parts = name === 'low' && t === 2 && !flank ? 2 : t === 3 || (flank && t === 2) ? 2 : flank ? 3 : 4;      // fewer where the ribs run together, one underneath
  for (let q = 0; q < parts; q++) { const [f, g] = [q / parts, (q + 1) / parts]; quad(name + i + t + q, v.bone, ribAt(v, t, i, f), ribAt(v, t, i, g), ribAt(v, t + 1, i, f), ribAt(v, t + 1, i, g), v.mid, 2, shell(v, t, i, f, g)); }
}
const inside = solid(['#241a30', '#140e1c'], { y: [4, 15] }), thorn = soft(() => rgb('#e2e0fc')), valley = soft(() => DEEP), hole = soft(() => rgb('#3c3158'));
const box = (bone, [x, y, z], [w, h, d], mat) => m.tilt('in' + m.bones.length, bone, k3([x + w / 2, y + h / 2, z + d / 2]), [w, h, d].map(q => Math.round(q * K)), [0, 0, 0], mat);
box('jaw', [-6, 3.4, -5], [12, 3.4, 8], inside); box('jaw', [-4, 1.8, -5], [8, 3, 7], inside); box('body', [-6, 6.6, -5], [12, 2, 8], inside); box('body', [-3.6, 7.6, -3.4], [7.2, 2.6, 6], inside);
for (const [n, b, dy] of [['hinge', 'body', 0], ['hinge_l', 'jaw', -1.2]]) m.taper(n, b, [[-5.4, 6.8 + dy * 0.5, 6.4], [0, 6.6 + dy, 7.2], [5.4, 6.8 + dy * 0.5, 6.4]].map(k3), 1.8 * K, 1.8 * K, soft(p => mix(rgb('#a3a8dc'), rgb('#8ca5da'), 0.5 + (noise3(p, 2, 3) - 0.5) * 1.4)), { parts: 5 });
const spike = (name, bone, p, dir) => m.taper(name, bone, [k3(sub(p, scl(norm(dir), 0.4))), k3(add(p, scl(norm(dir), 1.1)))], 0.9, 0.3, thorn, { parts: 2 });
VALVES.up.high.forEach((_, i) => { const s = i < 2 ? -1 : 1; spike('thorn_u' + i, 'body', ribAt(VALVES.up, 1, i, s < 0 ? 0.35 : 0.65), [s * 0.5, 0.8, -0.3]); spike('thorn_v' + i, 'body', ribAt(VALVES.up, 2, i, 0.5), [s * 0.4, 0.9, 0]); });
[[0, 0.5, -1], [1, 0.5, -1], [2, 0.35, -1], [3, 0.3, -1], [4, 0.7, 1], [5, 0.5, 1], [6, 0.5, 1]].forEach(([i, f, s]) => spike('thorn_l' + i, 'jaw', ribAt(VALVES.low, i > 1 && i < 5 ? 2 : 1, i, f), [s * 0.9, -0.1, -0.5]));

// ---- the lip: two fleshy folds that follow the wave where the valves meet, round the front and back under the ribs at the sides
const LIP = ['#5a45ae', '#4f3d9e', '#44318c', '#392a75'].map(rgb), LOW = ['#4c3d9c', '#413089', '#382974', '#302462'].map(rgb);
const lipPaint = up => soft((p, n) => ramp(up ? LIP : LOW, 1 + (p[0] + 2) / 14 + (noise3(p, 3.5, 8) - 0.5) * 1.5 - n[1] * 0.4));
/** Whole box sizes and one `inflate` that come closest to the wanted sizes. */
const near = want => { let best = [1e9]; for (let g = -0.42; g <= 0.3; g += 0.02) { let c = 0; const S = want.map(v => { const n = Math.max(1, Math.round(v - 2 * g)); c += Math.abs(n + 2 * g - v); return n; }); if (c < best[0] - 1e-6) best = [c, g, S]; } return { S: best[2], inflate: +best[1].toFixed(3) }; };
/** A bar from exactly a to exactly b (art pixels), w high and d deep, its flat side looking `out`. */
const noEnds = { mask: f => f !== 'up' && f !== 'down' }, outward = x => norm([(plan(x + 0.1) - plan(x - 0.1)) / 0.2, 0, -1]);
const seg = (name, bone, a, b, w, d, out, mat, extra) => { a = k3(a); b = k3(b); const { S, inflate } = near([w * K, len(sub(b, a)), d * K]), c = scl(add(a, b), 0.5), h = scl(norm(sub(b, a)), S[1] / 2); m.bar(name, bone, sub(c, h), add(c, h), [S[0], S[2]], mat, { ref: out, inflate, ...extra }); };
/** A rounded wave through its crests and troughs: per leg one long straight stretch, and three short ones round every bend. at(i, t) = the point t (0..1) of leg i. */
const wave = (legs, at) => { const P = [at(0, 0)]; for (let i = 0; i < legs; i++) for (const t of i ? [0.05, 0.18, 0.82, 0.95] : [0.18, 0.82, 0.95]) P.push(at(i, t)); P.push(at(legs - 1, 1)); return P; };
const ease = t => (1 - Math.cos(Math.PI * t)) / 2;
/** A fold of the lip: every piece at the same depth, its thin end faces left out, so that the wave is round and no corner stands out. */
const fold = (name, bone, pts, w, d, out, side, mat) => {
  const P = wave(pts.length - 1, (i, t) => { const [a, b] = [pts[i], pts[i + 1]], x = A(a[0] + (b[0] - a[0]) * t); return [x, a[1] + (b[1] - a[1]) * ease(t), plan(x) - out]; });
  for (let i = 1; i < P.length; i++) { const v = scl(norm(sub(P[i], P[i - 1])), 0.34); seg(name + i, bone, sub(P[i - 1], v), add(P[i], v), w, d, outward((P[i][0] + P[i - 1][0]) / 2), mat, noEnds); }
  // back along the sides, thinner and thinner, until it vanishes under the ribs
  for (const [e, s] of [[P[0], -1], [P[P.length - 1], 1]]) m.taper(name + (s < 0 ? 'l' : 'r'), bone, [e, [s * 9.3, side * 0.6 + e[1] * 0.4, -2.8], [s * 9, side, 0.4], [s * 8.2, side, 3], [s * 6.6, side, 5]].map(k3), [w * K, d * 0.9 * K], [0.8 * K, 0.9 * K], mat, { parts: 9, ref: [s * 0.8, 0, -0.6], ...noEnds });
};
fold('lip_u', 'body', [[4.7, 8.2], [5.7, 8.7], [6.8, 8.1], [8.2, 9.2], [9.6, 6.9], [12.6, 9.7], [14.7, 7.3], [16.9, 9.1], [18.9, 7], [21.1, 8.5], [23.2, 6.6]], 2.5, 2.6, 0.5, 7.9, lipPaint(true));
fold('lip_d', 'jaw', [[4.8, 7], [6, 6.4], [7.2, 7], [9.1, 4.9], [12.1, 7.6], [14.3, 4.9], [16.8, 7.4], [19.1, 5.3], [21.1, 6.6], [23.1, 5.2]], 2.4, 2.6, 0, 6.4, lipPaint(false));
// the thin dark seam where the valves meet, and short fine gold flecks on both sides of it
const seam = [[4.9, 7.8], [5.4, 8.1], [6.4, 6.9], [7.7, 8.1], [9.2, 5.7], [12.5, 8.8], [14.5, 6.1], [16.8, 8.6], [19, 5.9], [21.1, 7.8], [23, 5.5]];
const legAt = (i, t, dy = 0, out = 0) => { const [a, b] = [seam[i], seam[i + 1]], x = A(a[0] + (b[0] - a[0]) * t); return add([x, a[1] + (b[1] - a[1]) * ease(t) + dy, plan(x)], scl(outward(x), out)); };
const seamAt = (c, dy = 0, out = 0) => { let i = 0; while (i + 2 < seam.length && seam[i + 1][0] < c) i++; const [a, b] = [seam[i], seam[i + 1]], t = Math.max(0, Math.min(1, (c - a[0]) / (b[0] - a[0]))), x = A(c); return add([x, a[1] + (b[1] - a[1]) * (1 - Math.cos(Math.PI * t)) / 2 + dy, plan(x)], scl(outward(x), out)); };
const dark = soft(() => rgb('#2a1c4c')), gold = soft(() => rgb('#a0643f')), goldLow = soft(() => rgb('#7d4c48'));
{ const P = wave(seam.length - 1, (i, t) => legAt(i, t, 0, 1.66)); for (let i = 1; i < P.length; i++) { const v = scl(norm(sub(P[i], P[i - 1])), 0.06); seg('seam' + i, 'body', sub(P[i - 1], v), add(P[i], v), 0.28, 0.5, outward((P[i][0] + P[i - 1][0]) / 2), dark, noEnds); } }
// they lie on the straight stretches only, one row above the seam and one below it, each along its own leg of the wave
for (let i = 0, nf = 0; i + 1 < seam.length; i++) for (const up of [true, false]) {
  if (Math.abs(seam[i][1] - seam[i + 1][1]) < 1) continue;                  // too flat a leg: they would only crowd there
  const inner = up === (seam[i][1] > seam[i + 1][1]), a = legAt(i, inner ? 0.12 : 0.4), b = legAt(i, inner ? 0.6 : 0.88), l = len(sub(b, a)), T = norm(sub(b, a)), n = [-T[1], Math.abs(T[0]), 0].map((v, j) => (j ? v : -Math.sign(T[1]) * Math.abs(v))), size = 0.62 + hash3(i, up ? 1 : 2, 5) * 0.16, many = Math.max(1, Math.floor((l + 0.5) / (size + 0.45))), shift = (hash3(i, up ? 3 : 4, 5) - 0.5) * 0.3;
  for (let q = 0; q < many; q++) {
    const mid = add(add(a, scl(T, l / 2 + (q - (many - 1) / 2) * (size + 0.5) + shift)), scl(n, up ? 0.55 + 0.4 * hash3(i, q, 7) : -0.7 - 0.35 * hash3(i, q, 8))), O = outward(mid[0]), z = add([mid[0], mid[1], plan(mid[0])], scl(O, up ? 1.72 : 1.3)), dir = norm(sub(T, scl(O, dot(T, O))));
    seg('fleck' + nf++, up ? 'body' : 'jaw', sub(z, scl(dir, size / 2)), add(z, scl(dir, size / 2)), 0.17, 0.3, O, up ? gold : goldLow);
  }
}

// ---- corals: rows of [column, height, z], all with blunt ends
const coralAt = (a, b) => (p, n) => mix(mix(rgb(a), rgb(b), 0.45 + n[0] * 0.4 - n[1] * 0.12 + (noise3(p, 3.5, 6) - 0.5) * 0.7), rgb('#7a3c18'), noise3(p, 1.1, 4) > 0.8 ? 0.4 : 0);
const coral = soft(coralAt('#c06a31', '#96501f')), small = soft(coralAt('#d28646', '#aa612d'));
let k = 0;
const grow = (pts, w0, w1, mat = coral, bone = 'body', parts) => m.taper('coral' + k++, bone, pts.map(([c, y, z]) => k3([c - 14, y, z])), w0 * K, w1 * K, mat, { parts: parts || Math.max(pts.length - 1, Math.round(pts.slice(1).reduce((s, p, i) => s + len(sub(p, pts[i])), 0) / 3.1)) });
grow([[8.8, 7.8, 2.4], [8.4, 14, 3.2], [6.7, 17.4, 3.6], [6.2, 21, 3.4], [7.1, 24.6, 3]], 2.8, 2.1);          // the tall bent one ...
grow([[7.8, 14.4, 3], [5, 15.2, 1.8], [4.3, 17.4, 1.2], [2.6, 19.3, 1.4]], 2, 1.4); grow([[5.2, 15.1, 1.8], [3.2, 16.5, 0.2], [0.9, 18.5, -0.8]], 1.9, 1.3); grow([[5.4, 14.7, 1.8], [3.2, 14.3, 2.4], [1.7, 15.2, 2.8]], 1.7, 1.2);   // ... with a bush of three fingers to the left
grow([[12.6, 7.8, 2.6], [12.4, 13, 3.4], [12.4, 17.6, 4.2]], 2.7, 3);                                          // the hand
grow([[12.2, 16.6, 4.6], [10.9, 20.4, 5.4], [9.5, 25, 5.8]], 2.3, 1.6); grow([[12.6, 17, 4], [13.1, 21.5, 3.4], [11.9, 25.6, 3]], 2.2, 1.7); grow([[13, 16.6, 4.6], [15.6, 19, 5.4], [15.9, 21.6, 5.8], [15.6, 24.4, 6]], 1.8, 2); grow([[12, 16.8, 3.8], [10.2, 18.4, 2.8], [8.4, 19.2, 2.2]], 2, 2.2);
grow([[18.4, 7.8, 2.6], [19.2, 14.6, 3.6], [18.2, 19, 3.4], [20, 21.8, 3], [18.1, 28, 2.6]], 2.8, 1.5); grow([[19.2, 14.8, 3.8], [21.7, 15.5, 4.6]], 1.6, 1.7);   // kinked twice, the tallest
grow([[20.8, 7.6, 1.4], [22.4, 14, 2], [24.6, 18, 1.8]], 2.8, 3); grow([[24, 17, 2], [26, 20, 2.6], [28.7, 22, 3]], 2.3, 1.5); grow([[24, 16.6, 1.6], [26.6, 17, 0.6], [29, 19.6, 0]], 2.4, 1.4);   // the fork to the right
grow([[8, 9, 2], [3.6, 10.8, 1.2], [1.2, 14, 0.4]], 2.8, 1.8); grow([[3.8, 11, 1.2], [4.3, 13.2, 1.4]], 1.6, 1.4);    // the stump to the left
grow([[21, 6.8, 2.6], [25.8, 6.6, 3.4], [27.5, 9, 3.4]], 1.8, 1.4);                                            // and to the right
// small ones out of holes in the shell
grow([[15.3, 11.6, -7.4], [16.4, 14.2, -6.8], [16.3, 16.7, -6.4]], 1, 1, small); grow([[16.4, 14.2, -6.8], [17.6, 15.3, -6.2], [17.5, 17.6, -6]], 0.7, 0.6, small); grow([[14.4, 13, -2], [14.4, 15.8, -2]], 0.7, 0.8, small);
grow([[7.3, 11.6, -3], [6.3, 14.2, -3.6]], 1, 0.8, small); grow([[7.2, 12.6, -3], [7.6, 14.4, -3]], 0.7, 0.6, small); grow([[18.6, 10.8, -6.4], [19.8, 10.6, -8.4]], 1, 0.9, small);
grow([[22.6, 7.8, -3], [24.5, 8.6, -3.6], [24, 12.6, -3.6]], 1.1, 0.7, small); grow([[24.2, 10.2, -3.6], [25.2, 11.6, -3.4]], 0.8, 0.8, small);
grow([[14.8, 2.4, -8.6], [15.2, 2.5, -11.4], [15.3, 5, -11.6]], 1.1, 0.7, small, 'jaw'); grow([[15.2, 2.4, -11.3], [16.6, 4.1, -11.3]], 0.9, 0.8, small, 'jaw'); grow([[21, 3.6, -5], [23.6, 3.4, -5.8]], 0.8, 0.7, small, 'jaw'); grow([[5.8, 5.6, -5], [3.2, 5.6, -5]], 0.7, 0.8, small, 'jaw'); grow([[3.9, 5.5, -5], [3.9, 6.8, -5]], 0.7, 0.6, small, 'jaw');

module.exports = { sewer_clam: m.done() };
