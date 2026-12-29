// Byrdonis (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 49 px tall, 66 px long:
//   * a terror bird: long upright neck (y 28-41) rising from a deep breast, an egg-shaped body held level (y 20-35);
//   * a huge hooked salmon-pink beak, a third of the head line long, with a notch, a dark mouth line and a short casque on top;
//   * a grey-green bare face with a slanted glowing pink eye and a small pink spot before it;
//   * a crest of pointed green blades swept back and down from the back of the head, thin spikes over the brow;
//   * folded wings: three rows of big round-tipped darker green feathers with a dark lower edge, highest at X 30, one long
//     light feather under them, and four long white primaries that stick out behind;
//   * a long thin tail, dark - light green - mint in turn, ending in two crossing crescents (an arrow);
//   * two bent grey-green legs with a pale ragged tuft on the thigh, two big black talons in front and one behind;
//   * lime green, scalloped ragged feathers down the front of the neck, over the breast and along the edge of the belly.
// Bones the animation moves (SpireMobModel.byrdonis): body, neck, head, crest, wing_l, wing_r, tail, leg_l, leg_r.
const { model, solid, spot3, fade3, mottle3, smooth, basis, sub, add, scl, norm, dot, cross, len } = require('../sculpt');

const Z = 32, P = (X, y, x = 0) => [x, y, X - Z];        // a point of the art: X along the picture, y up, x to the side
const m = model();

/** A bar with a true octagonal section, W wide and H high: six boxes, no steps. */
function tube(name, parent, a, b, [W, H], mat, { over = 0.6 } = {}) {
  const Q = basis(sub(b, a)), ex = Q.map(r => r[0]), ez = Q.map(r => r[2]), A = W / 2, B = H / 2, l = Math.hypot(A, B), t = Math.max(1, Math.ceil(Math.min(A, B) * 0.42)), L = Math.max(1, Math.round(0.586 * l));
  m.bar(name, parent, a, b, [W, Math.max(1, Math.round(0.42 * H))], mat, { over });
  m.bar(name + '_v', parent, a, b, [Math.max(1, Math.round(0.42 * W)), H], mat, { over });
  let k = 0;
  for (const s of [-1, 1]) for (const q of [-1, 1]) {
    const nx = s * B / l, nz = q * A / l, off = add(scl(ex, s * A * 0.707 - nx * t / 2), scl(ez, q * B * 0.707 - nz * t / 2)), n = add(scl(ex, nx), scl(ez, nz));
    m.bar(name + '_c' + k++, parent, add(a, off), add(b, off), [L, t], mat, { ref: n, over });
  }
}
/** The same for the body: round above, but steep flanks down to a narrow belly, so that no facet looks at the ground. */
function hull(name, parent, a, b, [W, H], mat, { over = 0.5 } = {}) {
  const Q = basis(sub(b, a)), ex = Q.map(r => r[0]), ez = Q.map(r => r[2]), A = W / 2, B = H / 2, wall = Math.max(2, Math.round(0.34 * H)), up = scl(ez, 0.05 * H);
  m.bar(name, parent, add(a, up), add(b, up), [W, wall], mat, { over });
  m.bar(name + '_v', parent, a, b, [Math.max(2, Math.round(0.46 * W)), H], mat, { over });
  let k = 0;
  for (const s of [-1, 1]) for (const [q0, q1] of [[[0.21 * W, B], [A, 0.21 * H]], [[A, -0.1 * H], [0.23 * W, -B]]]) {
    const d = [q1[0] - q0[0], q1[1] - q0[1]], l = Math.hypot(...d), n2 = [-d[1] / l, d[0] / l], mid = [(q0[0] + q1[0]) / 2 - n2[0] * 1.5, (q0[1] + q1[1]) / 2 - n2[1] * 1.5];
    const off = add(scl(ex, s * mid[0]), scl(ez, mid[1])), n = add(scl(ex, s * n2[0]), scl(ez, n2[1]));
    m.bar(name + '_c' + k++, parent, add(a, off), add(b, off), [Math.ceil(l), 3], mat, { ref: n, over });
  }
}

/** A plate from a to b, exactly w wide, its outer side (toward `out`) on that line; what whole pixels leave over reaches back past a. */
function plate(name, parent, a, b, w, out, mat, extra = {}) {
  const l = len(sub(b, a)), W = Math.max(1, Math.round(w)), g = +Math.max(-0.42, (w - W) / 2).toFixed(3), N = Math.max(1, Math.round(l - 2 * g));
  return m._put(m._add(name, parent, a, basis(sub(b, a), out)), [-W / 2, l - N - g, -1 - g], [W, N, 1], mat, { inflate: g, ...extra });
}
/** A slab whose one long edge runs exactly from A to B: it lies in the plane A B C, reaches e pixels toward C and T pixels in from the side `out`. */
function facet(name, parent, A, B, C, e, T, out, mat) {
  const v = sub(B, A), d = norm(v), L = len(v), N = Math.max(1, Math.floor(L + 0.15)), g = +((L - N) / 2).toFixed(3), w = sub(C, A), side = norm(sub(w, scl(d, dot(w, d)))), n0 = norm(cross(d, side)), n = dot(n0, out) < 0 ? scl(n0, -1) : n0;
  return m._put(m._add(name, parent, add(A, add(scl(side, e / 2 + g), scl(n, -T / 2 - g))), basis(d, n)), [-e / 2, (L - N) / 2, -T / 2], [e, N, T], mat, { inflate: g });
}
/** A round skin: rows of plates between rings (lists of points, lowest z first), meeting at their edges. */
function skin(name, parent, rings, mat, fill = 0.75) {
  for (let s = 0; s + 1 < rings.length; s++) for (let j = 0, n = rings[s].length; j < n; j++) {
    const [a0, a1, b0, b1] = [rings[s][j], rings[s][(j + 1) % n], rings[s + 1][j], rings[s + 1][(j + 1) % n]], a = scl(add(a0, a1), 0.5), b = scl(add(b0, b1), 0.5), [la, lb] = [len(sub(a1, a0)), len(sub(b1, b0))], mid = scl(rings[s].reduce(add, [0, 0, 0]), 1 / n);
    let out = norm(cross(sub(b, a), add(sub(a1, a0), sub(b1, b0)))); if (dot(out, sub(a, mid)) < 0) out = scl(out, -1);
    const d = norm(sub(b, a)); plate(`${name}_${s}_${j}`, parent, a, add(b, scl(d, 0.15)), Math.min(la, lb) + Math.abs(la - lb) * fill + 0.1, out, mat);
  }
}

const Xof = p => p[2] + Z;
// ---- colours. fit(): takes out the difference between faces that look up and down (the game lights them 1.0 and 0.4), and
// keeps a colour below the point where the painter would clip it
const LA = norm([0.2, 1, -0.7]), LB = norm([-0.2, 1, 0.7]), lamp = n => Math.min(1, (Math.max(0, dot(LA, n)) + Math.max(0, dot(LB, n))) * 0.6 + 0.4);
const meanLight = y => { const h = Math.sqrt(Math.max(0, 1 - y * y)); let s = 0; for (let i = 0; i < 16; i++) s += lamp([h * Math.cos(i * Math.PI / 8), y, h * Math.sin(i * Math.PI / 8)]); return s / 16; };
const gain = y => Math.pow(0.8 / (y >= 0 ? 0.62 + 0.38 * y : 0.62 + 0.22 * y), 0.6);
const fit = (c, n) => { const y = n[1], k = gain(y), f = gain(0) * 0.69 * (y < 0 ? 1 - 0.4 * y : 1 + 0.1 * y) / (k * meanLight(y)), v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) * f), top = Math.max(...v) * k / 255; return '#' + v.map(x => Math.round(Math.max(0, top > 1 ? x / top : x)).toString(16).padStart(2, '0')).join(''); };
const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join(''); };

const soft = mottle3(1, 5, 3);
const lime = p => {   // lime in front, on the neck and along the belly; a duller green on the flank and the rump
  const X = Xof(p), y = p[1], flank = smooth((X - 21) / 5) * smooth((y - 21.5 - Math.max(0, 28 - X) * 0.25) / 2.5), w = soft(p);
  return mix(mix('#97e36d', w > 0 ? '#a4ec7e' : '#82cd5b', Math.abs(w) * 0.9), '#80c661', Math.max(flank, smooth((X - 35) / 5)));
};
const hide = solid(['#93df69', '#62b044'], { grad: 0, start: 0, paint: (p, n) => fit(lime(p), n) });
const rim = c => (x, y) => (y === 0 ? { color: c, t: 0.5 } : null);
const ragM = solid(['#a2ea7c', '#94e06a', '#84d05c'], { y: [18, 40], grad: 1.4, start: 0.6, paint: mottle3(0.8, 4, 4) });
const ragD = solid(['#7cc455', '#6cb047'], { y: [18, 23], grad: 2, start: 0.4 });
const faceG = p => Xof(p) < (p[1] > 43 ? 15.3 : 14.2) && p[1] < 46.3 && p[1] < 44 + (Xof(p) < 14.6 ? 9 : 1.6);
const headM = solid(['#93df69', '#62b044'], { grad: 0, start: 0, paint: (p, n) => fit(faceG(p) && n[1] < 0.9 ? mix('#80967a', '#6c8166', smooth((p[1] - 42) / 3)) : mix('#97e36d', '#80cb5a', soft(p) * 0.8 + (p[1] < 42 ? 0.4 : 0)), n) });
const green = solid(['#6ad67c', '#4fb75e', '#3b984a'], { y: [39, 49], grad: 1.6, start: 0.6, paint: mottle3(0.5, 2, 7) });
const crestL = solid(['#74dc80', '#57c267', '#43a552'], { y: [39, 48], grad: 2, start: 0.7, paint: fade3('#93df69', { at: Xof, from: 20.5, to: 18, amount: 0.8 }) }), crestD = solid(['#44905a', '#357a45', '#2c6a3a'], { y: [39, 48], grad: 2, start: 0.7 });
const beak = solid(['#eba6a2', '#dd8c8a', '#d17c7b', '#bd6564'], { y: [38, 47.5], grad: 2.4, start: 0.4, paint: [mottle3(0.35, 3, 4), spot3('#b96362', { cell: 3, r: 0.45, seed: 2, chance: 0.35, amount: 0.6 })] });
const under = solid(['#c96a69', '#b95655', '#a14544'], { y: [40, 43], grad: 2.5, start: 0.3 }), line = solid(['#5a2524', '#4a1c1c'], { y: [40, 43] }), nostril = solid(['#b35c5b', '#a85453'], { y: [43, 45] });
const eye = solid(['#ffc0b8', '#ff9a96', '#ff8a88'], { y: [43.5, 46], grad: 3, start: 0, glow: true }), lid = solid(['#7a8f72', '#6e8367'], { grad: 0, start: 0, paint: (p, n) => fit('#5f7357', n) });
const wingM = solid(['#66ae3c', '#4a882b'], { grad: 0, start: 0, paint: (p, n) => fit('#69b03d', n) });
/** Every feather has one even colour; a slightly larger dark one lies under it and shows as its outline. */
const flat = c => solid([c, c], { grad: 0, start: 0, paint: (p, n) => fit(c, n) });
const wingF = [flat('#7ccb4c'), flat('#73bf44'), flat('#69b03d')], inkF = flat('#3f7223'), inkL = flat('#4f8c33');
const lowF = flat('#8ad462');
const white = solid(['#dcefd0', '#cfe3c2'], { grad: 0, start: 0, paint: (p, n) => fit(mix('#9cb591', '#dcefd0', smooth((Xof(p) - 38) / 4)), n) });
const tailM = solid(['#4c7836', '#40682f', '#345627'], { y: [15, 30], grad: 1, start: 0.8, paint: [mottle3(0.3, 3, 6), fade3('#80d257', { at: Xof, from: 48, to: 53 }), fade3('#55d477', { at: Xof, from: 55, to: 60 })] });
const tipM = solid(['#66e284', '#4fce6e', '#3fb45c'], { y: [10, 22], grad: 2, start: 0.3 });
const legM = solid(['#a3b98f', '#8fa77c', '#788f67', '#5f7752'], { y: [1, 20], grad: 0.8, start: 0.9, paint: [mottle3(0.4, 3, 8), fade3('#5b7350', { at: p => p[1], from: 17, to: 20.5, amount: 0.7 }), (p, n) => (n[2] > 0.6 ? 0.7 : 0)] });
const tuft = solid(['#a8ee80', '#95e06c', '#86d25f'], { y: [19, 24], grad: 1.6, start: 0.4, paint: mottle3(0.3, 3, 2) });
const talon = solid(['#3d4a50', '#2b363b', '#1b2327'], { y: [0, 5.5], grad: 2.4, start: 0.2 });

m.joint('body', null, P(32, 27));
// ---- the body, front to back
m.ball('breast', 'body', P(19.4, 29.6), [11, 9, 8], hide, { cut: 3 });
m.bar('keel', 'body', P(18.2, 26.7), P(25, 22.9), [9, 3], hide);
hull('trunk_a', 'body', P(22, 27.5), P(28.4, 26.9), [14, 14], hide);
hull('trunk_b', 'body', P(28.2, 26.9), P(33.6, 27.3), [15, 14], hide);
// the rump: one round end that runs out into the root of the tail
const oval = (X, y, W, H) => Array.from({ length: 12 }, (_, i) => { const g = (i + 0.5) * Math.PI / 6; return P(X, y + Math.sin(g) * H / 2, Math.cos(g) * W / 2); });
skin('rump', 'body', [oval(33, 27.3, 15.6, 14.4), oval(35.8, 27.5, 14.4, 12.9), oval(38.4, 27.6, 11.4, 10), oval(40.4, 27.8, 7.8, 6.8), oval(41.8, 28, 4.6, 4.4)], hide);
m.bar('rump_in', 'body', P(33, 27.4), P(38, 27.5), [9, 8], hide); m.bar('rump_in2', 'body', P(37, 27.6), P(41, 27.9), [5, 5], hide);
// the back between the wings: rises to X 30, falls again
m.chain('mantle', 'body', [P(20.5, 32), P(25.4, 34.4), P(30, 35.4), P(35, 34.6), P(40, 32.8)], [[8, 3], [8, 3], [8, 3], [6, 3]], wingM);
m.chain('ridge', 'body', [P(22, 33.4), P(26, 35.4), P(30, 36.3), P(35, 35.4), P(39, 33.8)], [[4, 2]], wingM);

// ---- neck and head
m.joint('neck', 'body', P(17.6, 29.5));
tube('neck_c', 'neck', P(18, 29), P(16.6, 33.4), [9, 7], hide);
tube('neck_b', 'neck', P(16.6, 33), P(16.6, 37.6), [7, 6], hide);
tube('neck_a', 'neck', P(16.3, 37), P(16.7, 42), [6, 6], hide);
m.joint('head', 'neck', P(16.6, 41.5));
m.ball('skull', 'head', P(15.7, 43.8), [8, 8, 12], headM, { cut: 2 });
// beak: a wedge seen from above, its two side walls flat planes that meet in the hook; every slab of a wall lies in that plane with its
// outer edge on the outline of the art, so that there are no ledges
const half = X => 0.5 + 0.165 * (X - 0.4), Bk = (X, y, sink = 0) => P(X, y, -half(X) + sink), beakIn = Bk(7, 42.4), LEFT = [-1, 0, 0];
[[11.8, 45.4], [7, 45], [4, 44.2], [2.3, 43.1], [0.75, 41.7], [0.3, 39.8], [1.25, 38]].forEach((q, i, all) => i && facet(`beak${i}_l`, 'head', Bk(...all[i - 1]), Bk(...q), i > 4 ? Bk(4, 40) : beakIn, [3, 3, 2, 2, 1, 1][i - 1], [3, 2, 1, 1, 1, 1][i - 1], LEFT, beak));
[[5, 41.9], [3, 41.1], [1.85, 39.5]].forEach((q, i, all) => i && facet(`beak_in${i}_l`, 'head', Bk(...all[i - 1]), Bk(...q), Bk(1.5, 42.5), i === 1 ? 2 : 1, 1, LEFT, beak));
m.bar('beak_core', 'head', P(6, 43.1), P(2.9, 42), [1, 2], beak); m.taper('beak_tip', 'head', [P(1.3, 38.8), P(1.6, 37.6)], 0.95, 0.4, beak, { parts: 2 });
facet('lip_l', 'head', Bk(11.2, 42.3, 0.12), Bk(4.2, 41.9, 0.12), Bk(8, 38, 0.12), 1, 1, LEFT, line);
facet('mand0_l', 'head', Bk(11.2, 40.9), Bk(6.2, 40.8), Bk(8, 44), 1, 2, LEFT, under); facet('mand1_l', 'head', Bk(6.2, 40.8), Bk(3.2, 40.6), Bk(5, 44), 1, 1, LEFT, under);
m.bar('mandible', 'head', P(11.6, 41.4), P(7.6, 41.4), [3, 2], under); m.bar('mandible_b', 'head', P(7.8, 41.2), P(4.6, 41.1), [2, 1], under);
// the casque: one wedge with its point in front
for (const [n, a, b, e, T] of [['a', [10.2, 45.9], [7.4, 47.3], 2, 3], ['b', [7.6, 47.3], [5.5, 47.2], 2, 2], ['c', [5.5, 47.2], [6.1, 45.3], 2, 2]]) facet('casque_' + n, 'head', P(...a, -T / 2), P(...b, -T / 2), P(8.2, 45.2, -T / 2), e, T, LEFT, beak);
m.tilt('nostril_l', 'head', P(7.7, 44.1, -1.38), [1, 1, 2], [18, 0, 0], nostril, { inflate: -0.1 });
[8.2, 9.6].forEach((X, i) => m.tilt(`teeth${i}_l`, 'head', P(X, 42.35, 0.32 - half(X)), [1, 1, 1], [45, 0, 0], line, { inflate: -0.1 }));
// the eye lies straight on the bare grey-green cheek, a thin line over it
m.tilt('eye_l', 'head', P(13.1, 44.4, -3.72), [1, 1, 3], [32, 0, 0], eye);
m.tilt('lid_l', 'head', P(12.9, 45.05, -3.95), [1, 1, 4], [32, 0, 0], lid, { inflate: -0.3 });
m.tilt('spot_l', 'head', P(11.0, 45.0, -2.95), [1, 1, 1], [0, 45, 0], eye);
// brow spikes
[[11.4, 45.8, 8.6, 47.9, -1.6], [11.8, 46.4, 9.9, 49, 0.3], [12.6, 47, 11.8, 48.8, 1.7], [13.8, 47.2, 13.4, 48.7, -0.9], [15, 47.2, 15.2, 48.4, 0.8]].forEach(([X, y, X2, y2, x], i) => m.taper('brow' + i, 'head', [P(X, y, x), P(X2, y2, x * 1.3)], 0.9, 0.3, green, { parts: 3 }));
// crest: pointed blades in layers, swept back and down (light ones over dark ones)
m.joint('crest', 'head', P(19.4, 44.5));
// separate pointed blades, light ones over dark ones, with gaps between the tips; nothing of the skull shows between them
const blade = (name, a, b, w, mat, face) => m.taper(name, 'crest', [a, add(scl(add(a, b), 0.5), scl(norm(face), 0.5)), b], [w, 1.2], [0.3, 0.4], mat, { ref: face, parts: 5 });
[['top', [17.6, 47.4, -2.2], [24.4, 46.6, -3.4], 2.4, crestL, [-0.6, 0.8, 0]], ['side', [18, 45.4, -3.9], [25.2, 43.2, -4.8], 2.6, crestL, [-1, 0.25, 0.1]],
  ['drk', [19.2, 43.8, -3.8], [23.5, 41.6, -4.1], 2.2, crestD, [-1, 0, 0.2]], ['mid', [18.4, 43.4, -4], [22.2, 40.0, -4.8], 2.4, crestL, [-1, 0.1, 0.1]],
  ['low', [17.2, 42.4, -4], [20.5, 39.1, -4.6], 2.4, crestL, [-1, 0, 0]], ['rear', [21.4, 45.8, -1.5], [25, 43.4, -1.8], 2.2, crestL, [-0.2, 0.5, 1]], ['rdk', [21.6, 43.8, -2.6], [23.6, 40.4, -2.7], 2.2, crestD, [-0.3, 0.2, 1]]]
  .forEach(([n, a, b, w, mat, f]) => blade('cr_' + n + '_l', P(...a), P(...b), w, mat, f));
blade('back_t', P(18.4, 47.8), P(24.9, 46.4), 2.6, crestL, [0, 1, 0.2]); blade('back_d', P(21.6, 44.6), P(24.2, 41), 2.2, crestD, [0, 0.4, 1]); blade('back_l', P(21.6, 42.8), P(22.9, 39), 2.2, crestL, [0, 0.1, 1]);

// ---- ragged feathers: down the front of the neck, over the breast, along the edge of the belly, in overlapping rows
let nr = 0;
const pointed = (u, v, W, L) => Math.abs(u + 0.5 - W / 2) <= (v === L - 1 ? 0.6 : v === L - 2 ? W / 2 - 1 : W / 2);   // full width, then narrower, then the tip
// only the outer face of a card is drawn: its two sides are lit differently and would shimmer through each other
const outer = (f, x, y, w, h) => f === 'south' && pointed(x, h - 1 - y, w, h);
const rag = (parent, a, b, w, face, mat = ragM) => m.bar('rag' + nr++, parent, a, b, [w, 0], mat, { ref: face, mask: outer, detail: { north: rim('#74be50') } });
const front = [[13.5, 39.8], [13, 36.6], [12.5, 33.2], [12.8, 30], [14.2, 27], [17, 24.5], [20.6, 22.4], [24.4, 20.7], [28.4, 19.9], [32, 19.6]];   // the line of breast and belly
const along = t => { const i = Math.min(front.length - 2, Math.floor(t)), f = t - i; return [0, 1].map(k => front[i][k] + (front[i + 1][k] - front[i][k]) * f); };
const lay = (t, x, w, L = 1.25, lift = 0) => {   // a feather on that line, x to the side, its tip standing out a little
  const a = along(t), b = along(Math.min(front.length - 1, t + L)), d = norm([0, b[1] - a[1], b[0] - a[0]]), n = [0, d[2] * -1, d[1]], back = Math.abs(x) * 0.22;
  rag(t < 2.7 ? 'neck' : 'body', add(P(a[0] + back, a[1], x), scl(n, lift)), add(P(b[0] + back, b[1], x * 1.08), scl(n, lift + 0.55)), w, [x * 0.12, n[1], n[2]]);
};
// (neighbouring rows stand at different heights: no two cards share a plane)
for (let t = 0; t < 8.5; t += 0.8) lay(t, 0, t < 2.2 ? 4 : 5, 1.3, 0.25);
for (const s of [-1, 1]) { for (const t of [0.4, 1.2, 2]) lay(t, s * 2.2, 3, 1.3, 0.6); lay(2.8, s * 3.2, 4, 1.3, 0.6); for (const t of [3.6, 4.4, 5.2, 6]) lay(t, s * 3.8, 5, 1.3, 0.6); }
// the lower flank: one row hanging down, a clean lime edge below it
const wide = y => (y > 25.6 ? 7 : 7 - (25.6 - y) * 0.69);
for (const s of [-1, 1]) {
  [[17.2, 33.6, 4.1], [18, 31.4, 5.5], [18.8, 28.8, 6.8], [14.6, 32.6, 4.9], [15, 29.4, 5.8], [16.6, 27, 6.3]].forEach(([X, y, x], i) => rag(y > 33 ? 'neck' : 'body', P(X, y, s * (x + (i % 3) * 0.2)), P(X + 1, y - 4, s * (x + 0.5 + (i % 3) * 0.2)), 4, [s, -0.1, -0.7]));
  for (let i = 0; i < 5; i++) { const X = 20 + i * 2.9, y = 24.6, up = i % 2 ? 0.55 : 0.25; rag('body', P(X, y, s * (wide(y) + up)), P(X + 1, y - 3.8, s * (wide(y - 3.8) + up + 0.35)), 4, [s, -0.6, 0]); }
  for (let i = 1; i < 5; i++) { const X = 18.6 + i * 2.9, y = 24.2; rag('body', P(X, y, s * (wide(y) + 0.14)), P(X + 1, y - 3.8, s * (wide(y - 3.8) + 0.4)), 4, [s, -0.6, 0]); }   // behind the gaps between them
  for (let i = 0; i < 4; i++) { const X = 24.4 + i * 2.9; rag('body', P(X, 22.6, s * (wide(22.6) + 0.18)), P(X + 0.8, 18.6, s * (wide(18.6) + 0.7)), 4, [s, -0.4, 0], ragD); }   // a darker frill below it, in the gaps
}

// feathers hanging over the rump, two rows
for (const [X, y, X2, y2, r, list] of [[36.6, 33.2, 39.8, 30.6, 0.95, [-50, -17, 17, 50]], [39.2, 30.6, 41.4, 27.4, 0.9, [-62, -22, 22, 62]]]) for (const g of list) {
  const a = g * Math.PI / 180, R = [y - 27.5, y2 - 27.6 + 0.4], q = (X, r) => P(X, 27.5 + Math.cos(a) * r, Math.sin(a) * r * 1.08); rag('body', q(X, R[0]), q(X2, R[1] + 0.6), 4, [Math.sin(a), Math.cos(a), 0.5]);
}

// ---- wings (the left one; mirrored). A folded wing is one flat panel leaning against the flank, twelve big round-tipped feathers in
// three columns: the front column lies over the next one, the upper feather over the lower
const wn = norm([-10, 4.8, 0]), W = (X, y, up = 0) => add(P(X, y, -8.6 + (y - 27) * 0.48), scl(wn, up));
m.joint('wing_l', 'body', P(22, 34.4, -3.4));
for (const [i, X, y, X2, y2, h] of [[0, 23.4, 30.6, 37, 30.6, 5], [1, 25.4, 33.2, 32, 34.7, 4], [2, 30, 34.6, 39, 33, 4]]) m.bar('plate' + i + '_l', 'wing_l', W(X, y, -1), W(X2, y2, -1), [h, 2], wingM, { ref: wn });
// the shoulder: a smooth rounded shield over the roots of the feathers, its outline that of the art, curving in to the breast in front
const Wf = (X, y, up = 1.55) => add(W(X, y - 0.43 * up, up), [Math.max(0, 25 - X) * 0.45, 0, 0]), wingIn = Wf(24.6, 31.4);
[[[20, 30.4], [20.6, 32], 3], [[20.6, 32], [23, 34], 3], [[23, 34], [27, 36.3], 3], [[20, 30.4], [22, 28.4], 3], [[22, 28.4], [25.4, 27.5], 3]].forEach(([a, b, e], i) => facet(`shoulder${i}_l`, 'wing_l', Wf(...a), Wf(...b), wingIn, e, 2, wn, wingF[0]));
m.bar('shoulder_in_l', 'wing_l', Wf(21.6, 30.9, 1.58), Wf(27, 32.7, 1.58), [4, 1], wingF[0], { ref: wn });
[[31, 35.6, 45.6, 36.4], [31, 34.4, 47.2, 34.8], [31, 33.2, 45.2, 32.8], [31, 32, 43.8, 31.6]].forEach(([X, y, X2, y2], i) => {   // white primaries
  const k = (X2 - 5 - X) / (X2 - X), up = -0.7 - (i % 2) * 0.3, mid = W(X2 - 5, y + (y2 - y) * k, up);
  m.bar(`quill${i}_l`, 'wing_l', W(X, y, up), mid, [2, 1], white, { ref: wn }); m.taper(`quill_t${i}_l`, 'wing_l', [mid, W(X2, y2, up)], [2, 1], [0.8, 0.6], white, { ref: wn, parts: 4, ease: 1.8 });
});
/** One feather: a plate whose round tip is cut by two straight slanting edges, and a dark one just under it that reaches half a pixel further. */
const feather = (n, A, B, w, out, mat, ink, from = 0.4) => {   // from: where the dark outline begins
  const d = norm(sub(B, A)), L = len(sub(B, A)), sd = norm(cross(d, out)), q = (t, low = 0, u = 0) => add(add(A, scl(d, t)), add(scl(sd, u), scl(out, -low)));
  for (const [k, t0, w1, L1, low, cx, cy, M] of [['a', 0, w, L, 0, 1.1, 1.3, mat], ['i', from, w + 1, L + 0.5, 0.14, 1.25, 1.45, ink]]) {
    plate(`${n}${k}_l`, 'wing_l', q(t0, low), q(L1 - cy, low), w1, out, M); plate(`${n}${k}t_l`, 'wing_l', q(L1 - cy - 0.6, low + 0.01), q(L1, low + 0.01), w1 - 2 * cx, out, M);
    for (const s of [-1, 1]) facet(`${n}${k}${s < 0 ? 'u' : 'v'}_l`, 'wing_l', q(L1 - cy, low + 0.02, s * w1 / 2), q(L1, low + 0.02, s * (w1 / 2 - cx)), q(L1 - cy - 1.5, low + 0.02), 1, 1, out, M);
  }
};
const row = (r, list, up) => list.forEach(([X, y, X2, y2, w], i) => feather(`f${r}${i}`, W(X, y, up - 0.5 - i * 0.16), W(X2, y2, up - i * 0.16), w, wn, wingF[(r === 'a' ? 0 : 1) + (i % 2)], inkF, r === 'a' ? 1.2 : 0.4));
row('c', [[33, 35.0, 41.2, 34.1, 3.4], [32.6, 33.2, 41, 32.2, 3.4], [31.4, 31.4, 39.2, 30.3, 3.4], [30, 29.4, 37.2, 28.4, 3.2]], 0.1);
row('b', [[28, 35.9, 36.6, 35.1, 3.4], [27.4, 33.9, 36.2, 32.9, 3.4], [26.4, 31.7, 34.8, 30.7, 3.4], [25, 29.5, 33, 28.3, 3.4]], 0.75);
row('a', [[26, 34.9, 31.6, 35.9, 3], [24, 33.2, 31, 33.6, 3.8], [22.6, 31.5, 29.8, 31.2, 4], [22.4, 29.7, 28.4, 29, 3.4]], 1.4);
// the long light feather under them
feather('fl', P(21.8, 27, -7.6), P(37.4, 25.8, -8.2), 4, norm([-1, -0.06, 0]), lowF, inkL);

// ---- tail
m.joint('tail', 'body', P(41, 28));
m.taper('tail_s', 'tail', [P(40.4, 28.4), P(45.4, 24.8), P(50.4, 20.8), P(55, 18), P(59.6, 16.3), P(64, 15.9)], 3.8, 1.5, tailM, { parts: 12 });
m.bar('tail_end', 'tail', P(63.6, 15.9), P(65.9, 16.7), [1, 1], tipM, { over: 0.2 });
// two crescents, thick in the middle, pointed at both ends
[['barb_a', [[63.9, 15.4], [63.8, 18.6], [62.4, 21.6]], 4], ['barb_c', [[63.9, 16.6], [63.5, 13.4], [61.4, 10.5]], 4], ['barb_b', [[61.8, 15.4], [61.6, 17.4], [60.6, 19.2]], 3], ['barb_d', [[61.8, 16.4], [61.4, 14.6], [60.2, 13.1]], 3]].forEach(([n, pts, parts]) => m.taper(n, 'tail', pts.map(q => P(...q)), [1, 2], [0.4, 0.4], tipM, { parts, ref: [0, 0, 1] }));

// ---- legs: the left one a step ahead, as in the art
for (const [n, x, hip, heel, shin, foot] of [['leg_l', -4.4, [30.4, 21.6], [32, 13.9], [26.6, 8.6], [24.6, 3.2]], ['leg_r', 4.4, [35.4, 21.6], [40.4, 14], [38.4, 8.4], [37.2, 3.2]]]) {
  const s = Math.sign(x), o = s * 0.8;
  m.joint(n, 'body', P(hip[0], hip[1], x));
  // the pale fringe on the thigh lies flat on it
  m.bar(n + '_tuft', n, P(hip[0] - 2.2, 22.4, s * 6.4), P(hip[0] + 3, 22.6, s * 6.4), [1, 2], tuft);
  [-1.9, 0.4, 2.7].forEach((d, i) => m.bar(`${n}_tuft${i}`, n, P(hip[0] + d, 23, s * (6.95 + (i % 2) * 0.12)), P(hip[0] + d - 0.3, i === 1 ? 19 : 19.6, s * (7.05 + (i % 2) * 0.12)), [4, 0], tuft, { ref: [s, 0, 0], mask: outer, detail: { north: rim('#6cb84c') } }));
  m.taper(n + '_up', n, [P(hip[0], hip[1], x), P(...heel, x + o)], [4.4, 5], [3, 3.8], legM, { parts: 4, ref: [0, 0, 1] });
  m.ball(n + '_knee', n, P(heel[0] - 0.2, heel[1], x + o), [3, 4, 4], legM, { cut: 1 });
  m.taper(n + '_low', n, [P(...heel, x + o), P(...shin, x + o)], [3, 3.8], [2.4, 2.8], legM, { parts: 3, ref: [0, 0, 1] });
  m.taper(n + '_shin', n, [P(shin[0], shin[1] + 0.4, x + o), P(...foot, x + o)], [2.4, 2.8], [3, 3.6], legM, { parts: 3, ref: [0, 0, 1] });
  m.box(n, P(foot[0] - 2.4, 1.6, x + o - 2.5), [5, 2, 5], legM);
  [-1.5, 1.5].forEach((d, i) => m.taper(`${n}_toe${i}`, n, [P(foot[0] - 1.4, 2.8, x + o + d), P(foot[0] - 4.4, 4.0, x + o + d * 1.4), P(foot[0] - 6.8, 3.2, x + o + d * 1.6), P(foot[0] - 7.9, 0.1, x + o + d * 1.6)], [2, 3], 0.5, talon, { parts: 8, ease: 1.5 }));
  m.taper(`${n}_spur`, n, [P(foot[0] + 1.4, 3.2, x + o), P(foot[0] + 3.2, 3.3, x + o), P(foot[0] + 4.3, 0.8, x + o)], 2, 0.5, talon, { parts: 4 });
}
m.mirror(/^(wing_l|eye_l|lid_l|spot_l|nostril_l|teeth\d_l|beak(_in)?\d_l|lip_l|mand\d_l|cr_\w+_l(_\d+)?)$/);

module.exports = { byrdonis: m.done() };
