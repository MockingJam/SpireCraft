// Fogmog (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 28 px tall, 26.7 px wide; the art
// shows it from the front, turned about 20 degrees to its right:
//   * a very broad rust-red mushroom cap (26.7 wide, peak at 27.6), a low cone with a rounded edge; the edge droops at the
//     sides (17.6 / 19) and lifts over the face (20.4); a brighter red lip runs along it, thick and gently wavy;
//   * about fifteen glowing green bumps on the cap, one of them huge (3.5 wide) at the front left, some on the very edge;
//   * cream gills with fine brown lines under the cap, running down into the trunk, which flares to meet them;
//   * a sad ghost face: a long black mouth (13-19), a drop, wider at the bottom, between two slanted slits with a green glint;
//   * a beige trunk like melted wax, narrow at 12.5, wide at the hips, with thin brown folds and a few green flecks;
//   * its right arm short, hand hanging, three dark green claws; its left arm raised, elbow low, three claws spread;
//   * two thick separate legs, the belly ending above them, with olive feet of two toes.
// Bones the animation moves (generic): body, head, arm_l, arm_r, leg_l, leg_r.
const { model, solid, fade3, mottle3, sub, add, scl, cross, norm, len, smooth } = require('../sculpt');

const YAW = 20 * Math.PI / 180, P = (u, y, z = 0) => [((u - 14.4) - Math.sin(YAW) * z) / Math.cos(YAW), y, z];   // a point of the art, at depth z
const m = model();
/**
 * A round skin of plain slabs, no pixel-cut edges: rings are functions angle -> middle of a side, along the outline from the
 * lowest one up. Each slab gets its exact width through `inflate`, so that neighbours meet edge to edge. under: thin sheets
 * whose lit side is the hidden one, for surfaces that look down (the game would draw them almost black).
 */
function shell(name, parent, rings, n, mat, { over = 0.1, skip, fill = 1, under } = {}) {
  const h = Math.PI / n;
  for (let s = 0; s + 1 < rings.length; s++) for (let k = 0; k < n; k++) {
    if (skip && skip(s, k)) continue;
    const g = 2 * h * k, a = rings[s](g), b = rings[s + 1](g), [ta, tb] = [rings[s], rings[s + 1]].map(r => scl(sub(r(g + h), r(g - h)), 1 / Math.cos(h))), la = len(ta), lb = len(tb), out = norm(cross(sub(b, a), la > lb ? ta : tb)), M = Array.isArray(mat) ? mat[s] : mat;
    if (under) { m.bar(`${name}_${s}_${k}`, parent, a, b, [Math.max(1, Math.ceil(Math.max(la, lb))), 0], M, { ref: scl(out, -1), over, mask: f => f === 'south' }); continue; }
    const W = Math.min(la, lb) + Math.abs(la - lb) * fill, w = Math.max(1, Math.round(W)), inflate = +Math.max(-0.3, (W - w) / 2).toFixed(3), off = scl(out, -0.5 - inflate);
    m.bar(`${name}_${s}_${k}`, parent, add(a, off), add(b, off), [w, 1], M, { ref: out, over: over - inflate, inflate, mask: f => f === 'south' });
  }
}

// ---- colours
const angle = p => Math.atan2(p[0], -p[2]);   // 0 = the face
// thin folds and drops of wax: the trunk has eight sides of four texels each, so a line is one column of one side, unbroken:
// [side (6 = the face, 2 = the back), column 0-3, from, to]
const FOLDS = [[0, 1, 16, 9], [1, 2, 15.4, 8], [2, 0, 16, 9.4], [2, 3, 14, 7.5], [3, 1, 16, 8.4], [4, 2, 15.4, 9], [7, 3, 18, 12.6], [5, 0, 17, 12.4]];
// a drop: two lines and one texel between them at the bottom: [side, middle column, from, bottom row]
const DROPS = [[5, 2, 11.4, 7.95], [6, 1, 11.4, 7.95], [7, 1, 11.4, 6.95]];
const column = p => {
  const g = Math.atan2(p[2], p[0]), k = Math.round(g / (Math.PI / 4)), c = k * Math.PI / 4, far = p[0] * Math.cos(c) + p[2] * Math.sin(c), side = p[2] * Math.cos(c) - p[0] * Math.sin(c);
  return [(k + 8) % 8, Math.floor((side / Math.max(1, far * 0.4142) + 1) * 2)];
};
const folds = p => { const [k, c] = column(p); return FOLDS.some(f => f[0] === k && f[1] === c && p[1] < f[2] && p[1] > f[3]) ? { color: '#a98a62', t: 0.32 } : 0; };
const drops = p => { const [k, c] = column(p); return DROPS.some(([s, mid, y1, y0]) => k === s && ((Math.abs(c - mid) === 1 && p[1] < y1 && p[1] > y0 - 0.5) || (c === mid && Math.abs(p[1] - y0) < 0.5))) ? { color: '#a98a62', t: 0.34 } : 0; };
const bark = solid(['#f0cd9f', '#ebc597', '#e4bd8e', '#dab282', '#cba474'], { y: [4, 20], grad: 0.7, start: 0.5, paint: [mottle3(0.08, 6, 3), fade3('#e2ac6c', { at: p => p[1], from: 8, to: 5, amount: 0.75 }), folds, drops, fade3('#ae8a5e', { at: p => p[1], from: 17, to: 20, amount: 0.15 })] });
const gills = solid(['#c4a478', '#b59569', '#a07f56'], { y: [17, 21], grad: 0.3, start: 0.9, paint: [mottle3(0.4, 5, 2), p => { const v = angle([p[0] + 0.6, 0, p[2]]) * 24 / (2 * Math.PI) + 0.5, r = Math.hypot(p[0], p[2]), d = Math.abs(v - Math.round(v)) * 2 * Math.PI / 24 * r; return d < 0.45 ? { color: '#87673f', t: 0.5 } : 0; }, fade3('#96754d', { at: p => Math.hypot(p[0], p[2]), from: 7, to: 4.6, amount: 0.55 })] });
const limb = solid(['#e8c297', '#e0b98c', '#d5ad7f', '#c49c6f'], { y: [1, 17], grad: 0.8, start: 0.4, paint: [mottle3(0.12, 5, 8)] });
// lit on the left, in the shade on the right, a dark line just above the lip
const red = solid(['#cf5833', '#bf4d2e', '#ae452b', '#9c3d27', '#883421'], { y: [18, 28], grad: 0.5, start: 0.8, paint: [mottle3(0.45, 7, 5), (p, n) => -2.4 * Math.max(0, 0.6 - n[1]), fade3('#83321f', { at: p => p[0] - p[2] * 0.2, from: -1.5, to: 4, amount: 0.72 })] });
const seam = solid(['#74301d', '#6b2a1a'], { grad: 0, start: 0 });
const lip = solid(['#d8603a', '#c65231', '#b2472b'], { y: [17, 22], grad: 0.3, start: 0.7, paint: mottle3(0.5, 4, 6) });
const glow = solid(['#a8ff98', '#74fd62', '#5df04c', '#4ad63e'], { glow: true, y: [17, 28], grad: 0.5, start: 0.9, paint: (p, n) => (n[1] < -0.2 ? 1.2 : -0.9 * Math.max(0, n[1]) + 0.5 * n[0]) });
const fleck = solid(['#4fcb42', '#45bd3a'], { glow: true, grad: 0.6 });
const hole = solid(['#1f2932', '#1a232b'], { grad: 0.5 });
const olive = solid(['#b3a758', '#a0964b', '#8c873e', '#737733'], { y: [0, 4], grad: 1.2, start: 0.4, paint: [mottle3(0.5, 3, 4), fade3('#d0a678', { at: p => p[1], from: 2.4, to: 4.0, amount: 0.9 })] });
/** Claws: olive at the tip, going over into the skin at the root. */
const claw = root => solid(['#8d8f3e', '#7a7d33', '#66682a'], { grad: 0, start: 1.2, paint: [mottle3(0.6, 2, 14), fade3('#d0a678', { at: p => len(sub(p, root)), from: 1.7, to: 0.2, amount: 0.85 })] });

// ---- trunk: melted wax, hips wider than the waist, flaring into the gills
m.joint('body', null, [0, 5, 0]);
const at = (g, v) => (typeof v === 'function' ? v(g) : v), O = (y, rx, rz = rx, cx = 0, cz = 0) => g => [at(g, cx) + Math.cos(g) * rx, at(g, y), cz + Math.sin(g) * rz];
m.joint('head', 'body', [0, 14, 0]);
const waist = O(12.3, 4.45);   // the slabs come out whole pixels long, so that no end stands over the next one
shell('trunk', 'body', [O(4.75, 4.75), O(9.45, 4.8), waist], 8, bark, { over: 0.05 });
m.box('body', [-3, 4.7, -3], [6, 9, 6], bark);
const top = g => 18.6 - 1.2 * Math.sin(g), neckTop = O(top, 5.3, 4.6);   // the trunk reaches higher over the face
shell('neck', 'head', [waist, O(14.8, 4.5, 4.35), neckTop], 8, bark);
m.box('head', [-3, 12, -3], [6, 8, 6], bark);
/** The skin of the neck at (x, y), front side: the flat front and the two slanting sides beside it. */
const neckAt = (x, y) => {
  const t = y < 14.8 ? 0 : Math.min(1, (y - 14.8) / 4.8), k = Math.max(0, (y - 12.3) / 2.5), RXn = y < 14.8 ? 4.45 + 0.05 * k : 4.5 + 0.8 * t, RZn = y < 14.8 ? 4.45 - 0.1 * k : 4.35 + 0.25 * t, c = Math.SQRT1_2, zd = -c * RZn - (c * RXn - Math.abs(x)) * RZn / RXn;
  return zd > -RZn ? { p: [x, y, zd], n: norm([Math.sign(x) * RZn / RXn, 0, -1]) } : { p: [x, y, -RZn], n: [0, 0, -1] };
};

// ---- the cap: the edge droops at the sides and lifts over the face
const CX = -1.3, RX = 13.4, rz = g => (Math.sin(g) < 0 ? 9.8 : 11.2);   // a little shorter over the face
const edge = g => 18.9 - 1.75 * Math.sin(g) + 0.6 * Math.cos(g) + 0.18 * Math.sin(5 * g + 1);   // tipped back a little and to its right, wavy
const ringAt = (y, r) => g => [CX * Math.min(1, r) + Math.cos(g) * r * RX, y(g), Math.sin(g) * r * rz(g)];
const lift = (g, dy) => edge(g) + (19.4 - edge(g)) * Math.min(1, dy / 8) + dy;
const N = 14, inner = g => { const q = neckTop(g); return [q[0], q[1] - 0.2, q[2]]; };
shell('gill', 'head', [inner, g => { const a = inner(g), b = ringAt(edge, 0.62)(g); return [b[0], (a[1] + edge(g)) / 2 + 0.25, b[2]]; }, ringAt(g => edge(g) - 0.15, 0.95)], N, gills, { under: true });
const SKIN = [[0.2, 0.99], [3.4, 0.885], [5.8, 0.62], [7.5, 0.32], [8.2, 0.09]];
const SK = SKIN.map(([dy, r]) => ringAt(g => lift(g, dy), r));
shell('cap', 'head', SK.slice(1, 4), N, red);
// the lowest row follows the edge where it droops: upright slabs, square to the edge, as wide as its side of the rim, so that
// they meet at the corners; a post of the same red stands behind every corner
const cw = 1 / Math.cos(Math.PI / N), corner = (s, k) => { const v = SK[s]((2 * k + 1) * Math.PI / N); return [CX + (v[0] - CX) * cw, v[1], v[2] * cw]; };
for (let k = 0; k < N; k++) {
  const [a0, b0, a1, b1] = [corner(0, k - 1), corner(0, k), corner(1, k - 1), corner(1, k)], along = norm(sub(b0, a0)), L = len(sub(b0, a0)) + 0.06, w = Math.round(L), inflate = +((L - w) / 2).toFixed(3), T = scl(add(a1, b1), 0.5), B0 = scl(add(a0, b0), 0.5);
  let up = sub(T, B0); up = norm(sub(up, scl(along, up[0] * along[0] + up[1] * along[1] + up[2] * along[2])));
  let out = norm(cross(along, up)); if (out[0] * B0[0] + out[2] * B0[2] < 0) out = scl(out, -1);
  const n = Math.max(1, Math.round(len(sub(T, B0)) + 0.3 - 2 * inflate)), top = add(T, scl(out, -0.5 - inflate));
  m.bar(`skirt_${k}`, 'head', add(top, scl(up, -n - inflate)), add(top, scl(up, -inflate)), [w, 1], red, { ref: out, inflate });
  const r = norm([b0[0] - CX, 0, b0[2]]); m.bar(`post_${k}`, 'head', add(b0, scl(r, -1.25)), add(b1, scl(r, -1.25)), [2, 1], red, { ref: r });
}
shell('peak', 'head', SKIN.slice(3).map(([dy, r]) => ringAt(g => lift(g, dy), r)), 7, red);
m.box('head', [CX * 0.2 - 1, 26.6, -1], [2, 1, 2], red);
m.box('head', [-9.3, 20.7, -5.5], [16, 2, 11], red); m.box('head', [-5.5, 22.6, -3.5], [9, 2, 7], red);   // behind any crack: red
// the lip: a closed hoop, one bar per side, end to end
const cr = 1 / Math.cos(Math.PI / N);
for (let k = 0; k < N; k++) {
  const [a, b] = [-1, 1].map(s => { const g = (2 * k + s) * Math.PI / N, q = ringAt(edge, 0.94 * cr)(g); return [q[0], q[1] + 0.15, q[2]]; });
  m.bar('lip' + k, 'head', a, b, [2, 1], lip, { ref: [0, 1, 0], over: 0.2, inflate: 0.08 });
  // a second, thinner hoop above it: the dark line of the art
  const [c, d] = [-1, 1].map(s => { const g = (2 * k + s) * Math.PI / N, q = ringAt(edge, 0.955 * cr)(g); return [q[0], q[1] + 0.85, q[2]]; });
  m.bar('seam' + k, 'head', c, d, [1, 1], seam, { ref: [0, 1, 0], over: 0.3, inflate: -0.18 });
}

// glowing bumps: [u in the art, depth, w, h, d] for the front ones, then the ones the art cannot show
/** The skin of the cap over a point (x, z) and its normal. */
const heightAt = (x, z) => {
  const g = Math.atan2(z / (z < 0 ? 9.8 : 11.2), (x - CX) / RX), d = Math.hypot((x - CX) / RX, z / rz(g)); let i = SKIN.length - 2; while (i > 0 && d > SKIN[i][1]) i--;
  const [a, b] = [SKIN[i], SKIN[i + 1]], t = (a[1] - d) / (a[1] - b[1]); return lift(g, a[0] + (b[0] - a[0]) * Math.max(-0.2, Math.min(1, t)));
};
const skinAt = (x, z) => ({ y: heightAt(x, z), n: norm([heightAt(x - 0.5, z) - heightAt(x + 0.5, z), 1, heightAt(x, z - 0.5) - heightAt(x, z + 0.5)]) });
let bn = 0;
function bump(x, z, w) {
  const { y, n } = skinAt(x, z), rim = Math.hypot((x - CX) / RX, z / rz(z)) > 0.885 ? 0.3 : 0, c = h => add([x, y, z], scl(n, h + rim)), name = 'bump' + bn++, t1 = norm(cross(n, [0, 0, 1])), t2 = cross(n, t1);
  // a round pebble: boxes turned against each other in the skin, and a smaller one on top
  const turned = (s, k, size, yaw, inflate) => { const c0 = c(k); m.bar(name + s, 'head', add(c0, scl(n, -size[1] / 2)), add(c0, scl(n, size[1] / 2)), [size[0], size[2]], glow, { ref: add(scl(t1, Math.cos(yaw)), scl(t2, Math.sin(yaw))), inflate }); };
  if (w === 1) { for (let i = 0; i < 4; i++) turned('abcd'[i], 0.12 + i * 0.012, [2, 1, 1], i * Math.PI / 4, -0.15); return; }
  if (w === 2) { for (let i = 0; i < 3; i++) turned('abc'[i], 0.12 + i * 0.012, [2, 1, 1], i * Math.PI / 3, 0.16); turned('d', 0.6, [1, 1, 1], 0, 0.16); return; }   // six sides
  for (let i = 0; i < 4; i++) turned('abcd'[i], 0.2 + i * 0.012, [3, 1, 1], i * Math.PI / 4, 0.2);
  for (let i = 0; i < 3; i++) turned('efg'[i], 0.85 + i * 0.012, [2, 1, 1], i * Math.PI / 3, 0.16);
}
const front = [[7.1, -7.9, 3], [11, -4.4, 2], [10.8, -7.7, 1], [8.7, -9.3, 1], [8.3, -3.4, 1], [14.7, -8.0, 1], [16.6, -3.4, 2], [17.4, -5.7, 2], [18.4, -3.8, 1], [20.9, -5.3, 2], [23.0, -3.5, 1], [3.4, -4.4, 1], [0.95, -3.0, 2]];
for (const [u, z, w] of front) bump(P(u, 0, z)[0], z, w);
for (const [x, z, w] of [[-1.7, -0.6, 2], [5.2, 1.2, 2], [9.0, 1.8, 2], [-12.2, 1.8, 1], [-9.6, 2.9, 2], [-5.2, 6.2, 3], [1.9, 6.6, 2], [5.6, 7.4, 1], [-1.2, 9.2, 2], [-8.4, 7.4, 1], [9.4, 5.6, 1]]) bump(x, z, w);

// ---- the face: a drop of a mouth between two slits, standing a fifth of a pixel out of the skin
const hollow = (name, a, b, w, inflate) => { const q = v => [v[0], v[1], neckAt(0, v[1]).p[2] + 0.3 + inflate]; m.bar(name, 'head', q(a), q(b), [w, 1], hole, { inflate, ref: [0, 0, -1] }); };
// two bars that spread downwards, rounded off below
hollow('mouth_a', [-0.18, 18.7], [-0.32, 14], 1, -0.08); hollow('mouth_b', [-0.18, 18.7], [0.36, 14], 1, -0.06);
for (const [n, x, y, g] of [['c', 0.03, 13.95, 0.04], ['t', -0.18, 18.72, -0.18]]) hollow('mouth_' + n, [x - 0.354, y - 0.354], [x + 0.354, y + 0.354], 1, g);   // squares on their corner: both ends are rounded
for (const [k, x, y, d] of [['a', -2.45, 18.25, 0.03], ['b', 2.3, 17.1, 0.3]]) {
  const { p, n } = neckAt(x, y), side = norm(cross([0, 1, 0], n)), q = (v, e, out) => add(add(p, scl(side, e)), add([0, v, 0], scl(n, out))), lean = side[0] < 0 ? -d : d;
  m.bar('eye_' + k, 'head', q(0.95, -lean, -0.28), q(-0.95, lean, -0.28), [1, 1], hole, { ref: n, inflate: -0.03 });
  m.bar('glint_' + k, 'head', q(0.75, -lean * 0.8, 0.1), q(-0.75, lean * 0.8, 0.1), [1, 1], glow, { ref: n, inflate: -0.32 });
}
[[-1.85, 19.3, 14], [0.95, 18.85, 8], [3.0, 19.1, -10], [3.75, 18.0, -24], [-2.65, 15.45, 14], [2.65, 14.5, 18]].forEach(([x, y, lean], i) => {
  const { p, n } = neckAt(x, y), d = Math.sin(lean * Math.PI / 180) * 0.7, side = norm(cross(n, [0, 1, 0])); m.bar('fleck' + i, 'head', add(p, add([0, 0.7, 0], scl(side, -d))), add(p, add([0, -0.7, 0], scl(side, d))), [1, 1], fleck, { ref: n, inflate: -0.35 });
});

// ---- arms
const C = (n, parent, a, b, c) => { const M = claw(a); m.bar('claw_' + n, parent, a, b, [1, 1], M, { over: 0.2, inflate: 0.05 }); m.bar('nail_' + n, parent, b, c, [1, 1], M, { over: 0.15, inflate: -0.25 }); };
m.joint('arm_l', 'body', [-3.6, 11.2, -0.8]);
m.chain('arm_l_up', 'arm_l', [[-2.8, 10.7, -0.6], P(9.0, 11.1, -2.2), P(7.9, 9.9, -3.1)], [2, [3, 2]], limb, { over: 0.4, inflate: 0.05 });
C('l0', 'arm_l', P(7.2, 10.4, -2.7), P(6.9, 9.6, -3.0), P(7.1, 8.4, -2.8)); C('l1', 'arm_l', P(7.9, 9.8, -3.9), P(7.7, 8.9, -4.2), P(8.2, 7.8, -3.9)); C('l2', 'arm_l', P(9.0, 9.9, -3.2), P(8.9, 9.2, -3.5), P(8.5, 8.2, -3.4));

m.joint('arm_r', 'body', [3.8, 12.4, 0]);
m.chain('arm_r_up', 'arm_r', [[2.6, 13.0, 0], P(20.1, 12.0, -0.4), P(21.9, 12.6, -0.8), P(22.2, 14.3, -1.0), P(21.7, 16.0, -1.2)], [2], limb, { ref: [0, 1, 0.1], inflate: 0.15, over: 0.4 });
m.tilt('hand_r', 'arm_r', P(21.5, 15.8, -1.2), [2, 2, 2], [0, 0, 12], limb, { inflate: 0.15 });
C('r0', 'arm_r', P(20.8, 15.5, -1.5), P(20.0, 16.1, -1.7), P(19.9, 17.8, -1.6)); C('r1', 'arm_r', P(21.4, 16.4, -1.3), P(21.2, 17.7, -1.5), P(21.5, 19.2, -1.3)); C('r2', 'arm_r', P(22.2, 15.8, -1.1), P(23.2, 15.6, -1.1), P(24.4, 16.3, -1.0));

// ---- legs: thick and apart, two long toes each
for (const [n, hx, x, z, s] of [['leg_l', -2.7, -3.3, -0.9, -1], ['leg_r', 2.9, 3.7, 0.3, 1]]) {
  m.joint(n, 'body', [hx, 6.2, z]);
  m.bar(n + '_up', n, [hx, 7.0, z], [x, 3.6, z - 0.1], [3, 3], limb, { over: 0.4, inflate: 0.15 });
  m.bar(n + '_shin', n, [x, 4.0, z - 0.1], [x, 1.6, z], [3, 3], limb, { over: 0.3 });
  m.ball(n + '_heel', n, [x, 1.5, z - 0.1], [3, 3, 3], olive, { cut: 1, flat: 'down' });
  // two long toes: one slope from the ankle to the tip
  m.taper(n + '_t0', n, [[x - 0.55, 2.3, z - 0.4], [x - 1.1, 1.3, z - 2.8], [x - 1.75, 0.45, z - 5.4]], [2.2, 2.4], [1, 0.8], olive, { parts: 5 });
  m.taper(n + '_t1', n, [[x + 0.65, 2.2, z - 0.4], [x + 0.95, 1.2, z - 2.7], [x + 1.25, 0.42, z - 5.0]], [2.1, 2.3], [0.9, 0.75], olive, { parts: 5 });
}

module.exports = { fogmog: m.done() };
