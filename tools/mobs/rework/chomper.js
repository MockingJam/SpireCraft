// Chomper (Act 3, Hive) - rebuilt from the STS2 art, 2026-12-29. A wooden clockwork nutcracker; the art is a plain side view, a
// little from above, 34 px long and 18 px tall:
//   * the jaws are nearly half of it: a big blunt bird's beak of pale wood, 15 long, 10 high, narrowing to the front in one smooth
//     curve; the upper half ends in a dark hook that comes down over the lower one; they meet in a zigzag, a thin dark line in the
//     middle of a brown band;
//   * a round brass-brown hinge disc with a black hole at the back of the jaws, on both sides;
//   * nothing but blue cables (bright and dark loops) between the jaws and the body;
//   * the body is a glass ball glowing cyan, dark teal round the edge, with two white gleams;
//   * over it two big kite-shaped plates, one on each side, leaning together at the top like a pointed hat; each is a flat
//     four-sided pyramid (pale in front, darker behind, darkest low behind), dark brown inside;
//   * SIX short wooden legs, three a side: half-moon thigh, thin shin folded back under it, hooked foot; the front pair points
//     forward, the hind pair backward, the middle pair outward with a kite-shaped thigh and three splayed toes.
// Bones the animation moves (SpireMobModel.chomper): body, helmet, jaw_upper, jaw_lower, leg_fl, leg_fr, leg_bl, leg_br. The
// middle legs (leg_ml, leg_mr) are fixed to the body: the code has no swing for them.
// Numbers are pixels of the 18 px grid; the kit for clean facets (loft, poly, rod, disc) is in _bowlbug.js.
const { model, mottle3, fade3, smooth, sub, add, scl, cross, norm } = require('../sculpt');
const { K, k, tint, brick, poly, loft, octa, disc, rod, horn } = require('./_bowlbug');

const flat = (c, o) => tint([c, c], o);
const inMouth = (p, n) => (Math.abs(n[1]) > 0.8 && p[1] > 8.8 && p[1] < 10.2 ? '#5a4018' : 0);
const beak = tint(['#e2c286', '#dab877', '#cda964', '#bb934c'], { y: [6, 16], grad: 1.9, start: 0, paint: [mottle3(0.35, 5, 4), fade3('#a87a34', { at: p => p[2] + (p[1] - 10) * 0.12, from: -7, to: -5.4, amount: 0.7 }), (p, n) => (n[1] < -0.3 ? { color: '#ae8844', t: 0.85 } : 0), inMouth, (p, n) => (n[2] > 0.7 ? '#8a6428' : 0)] });
const hookMat = tint(['#dcc08c', '#d0b176', '#b8904a'], { y: [6.8, 11.6], grad: 1.6, start: 0, paint: (p, n) => (n[2] > 0.3 ? { color: '#77501c', t: 0.95 } : { color: '#8a5a20', t: 0.75 * smooth((8.8 - p[1]) / 1.8 + (p[2] + 18.4)) }) });
const brass = tint(['#c4943c', '#b88b38', '#a0762e'], { y: [9, 13], grad: 1.8, start: 0.1 }), brassDark = flat('#95692a');
const line = flat('#6e4f1b'), band = flat('#bd9040');
const wood = tint(['#dfbf80', '#d6b372', '#c59f59', '#ae843e'], { y: [0, 7.5], grad: 1.8, start: 0.1, paint: [mottle3(0.4, 3, 5), (p, n) => (n[1] < -0.3 ? { color: '#a27a36', t: 0.85 } : 0)] });
const woodDark = tint(['#93702f', '#7e5e26', '#64491d'], { y: [0, 8] }), inside = tint(['#8a6a30', '#7c5e29', '#6a5022'], { y: [9, 17], grad: 1.6, start: 0.2 });
const strut = flat('#7a5c29'), cable = flat('#4a76f4'), cableDark = flat('#2f469c');
// the glass ball: light runs in from the front and below, the rim behind is dark; white gleams low in front
const C = [0, 10.2, 3.1];
const glass = tint(['#5cf2f4', '#38dbe4', '#1fb4c2', '#128490', '#0b5a66'], { y: [5, 15], grad: 0, start: 0.9, glow: true, paint: [mottle3(0.25, 4, 2), p => 2 * smooth((p[2] - 4.6) / 3.2) + 1.2 * smooth((p[1] - 9.8) / 4) - 0.9 * smooth((3 - Math.abs(p[2] - 4)) / 2.5) + 0.8 * smooth((6.8 - p[1]) / 1.5),
  p => { const s = Math.abs(p[0]); return Math.hypot(s - 3.1, (p[1] - 8.4) * 0.9, p[2] - 0.2) < 1.4 || Math.hypot(s - 3.4, p[1] - 7.3, p[2] - 3) < 0.95 ? '#f4ffff' : Math.hypot(s - 2.7, p[1] - 6.8, p[2] - 1.2) < 0.8 ? '#b8fbe6' : 0; }] });

const m = model();
m.joint('body', null, k([0, 9, 2.8]));
const orb = [[-4.7, 1.9], [-3.4, 3.7], [-1.3, 4.65], [1.3, 4.65], [3.2, 3.8]].map(([y, r]) => octa(add(C, [0, y, 0]), r));
loft(m, 'orb', 'body', orb, glass, { cap: 'both' });
brick(m, 'orb_core', 'body', C, [6, 6, 6], glass);

// ---- the plates: a kite on each side, T top, F front, K back, B bottom, A the ridge point standing out
m.joint('helmet', 'body', k([0, 13.6, 2.6]));
const T = [-1.7, 16.9, 2.1], F = [-4.5, 12.8, -3.4], Z = [-4.5, 12.4, 9.8], B = [-6.3, 8.8, 2.4], A = [-6.8, 12.4, 3.6];
[[F, T, '#e2c795'], [T, Z, '#cda55c'], [Z, B, '#bd8a36'], [B, F, '#dcc08c']].forEach(([a, b, c], j) => {
  poly(m, 'plate_l' + j, 'helmet', [a, b, A], tint([c, c], { paint: mottle3(0.4, 4, 7) }), { inside: [0, 11, 3] });
  poly(m, 'lining_l' + j, 'helmet', [a, b, A].map(p => add(p, [0.5, -0.15, 0])), inside, { inside: [-30, 11, 3] });
  const mid = scl(add(a, b), 0.5);
  rod(m, 'edge_l' + j, 'helmet', a, b, sub(mid, [0, 11.8, 3]), [0.67, 0.67], flat(j > 1 ? '#b08a48' : '#dcc18c'), { over: 0.15, proud: 0.1 });
});
[T, F, Z, B].forEach((p, i) => rod(m, 'ridge_l' + i, 'helmet', add(p, scl(sub(A, p), 0.02)), A, [-1, i === 0 ? 0.35 : i === 3 ? -0.35 : 0, 0], [0.67, 0.67], flat(i % 3 ? '#d2b276' : '#dcc18c'), { proud: 0.12 }));
// the dark boards between them, over the ball
poly(m, 'roof_a', 'helmet', [[-1.7, 16.3, 2.1], [1.7, 16.3, 2.1], [3.9, 13.4, -1.9], [-3.9, 13.4, -1.9]], inside, { inside: C });
poly(m, 'roof_b', 'helmet', [[-1.7, 16.3, 2.1], [1.7, 16.3, 2.1], [3.9, 13.2, 7.8], [-3.9, 13.2, 7.8]], inside, { inside: C });

// ---- the jaws, both turning about the hinge: cross-sections from the hinge to the nose
const H = [0, 10.6, -5];
const UP = [[-5.2, 3.9, 15, 9.7], [-9.7, 4, 15.4, 9.7], [-13.5, 3.5, 14.6, 9.7], [-16.4, 2.7, 13.5, 9.7], [-18.5, 1.7, 11.9, 9.5]];
const LOW = [[-5.2, 3.8, 6.8, 9.3], [-10, 3.8, 5.9, 9.3], [-13.8, 3.05, 6.6, 9.3], [-15.8, 2.15, 7.7, 9.3], [-17.2, 1.2, 8.8, 9.3]];
const section = ([z, w, far, bite], lift, top = 0.6) => { const y = bite + (far - bite) * lift; return [[w, bite, z], [w, y, z], [w * top, far, z], [-w * top, far, z], [-w, y, z], [-w, bite, z]]; };
m.joint('jaw_upper', 'body', k(H));
loft(m, 'upper', 'jaw_upper', UP.map(s => section(s, 0.5)), beak, { cap: 'both' });
brick(m, 'upper_core', 'jaw_upper', [0, 12.2, -9.6], [4.6, 5, 8], beak); brick(m, 'upper_core1', 'jaw_upper', [0, 11.2, -9.6], [6.6, 2.6, 8], beak); brick(m, 'upper_core2', 'jaw_upper', [0, 11.4, -15], [3.4, 3.4, 4], beak);
m.taper('hook', 'jaw_upper', [[0, 11.1, -17.5], [0, 10, -18.55], [0, 8.6, -18.6], [0, 7.3, -17.8]].map(k), [3 * K, 2.2 * K], 0.35 * K, hookMat, { parts: 9, ease: 1.15 });
m.joint('jaw_lower', 'body', k(H));
loft(m, 'lower', 'jaw_lower', LOW.map(s => section(s, 0.74, 0.76)), beak, { cap: 'both' });
brick(m, 'lower_core', 'jaw_lower', [0, 7.9, -9.6], [6.2, 2.4, 8], beak);
// the bite: a thin dark zigzag in the middle of a brown band; the line and the band above it belong to the upper jaw
const ZIG = [[-17.3, 9.6], [-16.1, 9], [-14.4, 10.1], [-12.8, 9.2], [-11, 10.2], [-9.9, 9.3], [-8.5, 10.1], [-7.2, 9.2], [-6, 9.8]];
const wide = (table, z) => { const i = Math.max(0, Math.min(table.length - 2, table.findIndex((s, j) => j + 1 < table.length && z >= table[j + 1][0]))), [a, b] = [table[i], table[i + 1]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); };
const bite = ([z, y], dy) => [-Math.max(wide(UP, z), wide(LOW, Math.max(z, -17.2))), y + dy, z];
for (let i = 0; i + 1 < ZIG.length; i++) {
  const [p, q] = [ZIG[i], ZIG[i + 1]], g = 0.5 / Math.cos(Math.atan2(q[1] - p[1], q[0] - p[0])), out = [-1, 0, -0.2];
  rod(m, 'bite_l' + i, 'jaw_upper', bite(p, 0), bite(q, 0), out, [0.55, 0.9], line, { over: 0.12, proud: 0.22 });
  rod(m, 'gum_l' + i, 'jaw_upper', bite(p, g), bite(q, g), out, [0.67, 0.9], band, { over: 0.2, proud: 0.15 });
  rod(m, 'gum_ll' + i, 'jaw_lower', bite(p, -g), bite(q, -g), out, [0.67, 0.9], band, { over: 0.2, proud: 0.13 });
}

// hinge discs and the cables to the body
disc(m, 'hinge_l', 'body', [-4.75, 10.6, -5], [-1, 0, 0], 1.6, 0.9, brassDark);
disc(m, 'hinge_l_in', 'body', [-4.9, 10.6, -5], [-1, 0, 0], 1.3, 0.5, brass);
disc(m, 'hinge_l_hole', 'body', [-4.97, 10.6, -5], [-1, 0, 0], 0.68, 0.4, flat('#241c14'));
brick(m, 'hinge_l_wire', 'body', [-4.85, 10.7, -5.15], [0.36, 0.67, 0.6], flat('#354f9e'));
rod(m, 'axle', 'body', [-4.4, 10.6, -4.8], [4.4, 10.6, -4.8], [0, 0, 1], [1.2, 1.2], woodDark);
const wire = (n, pts, mat) => horn(m, n, 'body', pts, pts.map(() => 0.55), pts.map(() => 0.55), pts.length + 2, mat);
wire('cable_a_l', [[-3.4, 12.8, -5.3], [-3.4, 14, -4.5], [-3.4, 14.1, -3.6], [-3.4, 12.8, -2.6]], cable);
wire('cable_b_l', [[-2.8, 8.6, -5.4], [-3, 8.3, -4], [-3.1, 8.1, -2.9], [-3, 10, -1.2]], cable);
wire('cable_c_l', [[-1.4, 13.2, -5.2], [-1.4, 14.7, -4.8], [-1.4, 15.1, -3.8], [-1.4, 14.4, -2.9], [-1.4, 12, -2.6], [-1.4, 11.6, -1]], cableDark);
wire('cable_d_l', [[-1.8, 9.9, -5], [-1.9, 9.8, -3.4], [-2, 10.6, -1.4]], cableDark);

// ---- the legs: thigh = its outline [depth, height] in the side view, x runs outward toward the ground
const plan = ([z, y], x0, slope, y0) => [-(x0 + (y0 - y) * slope), y, z];
const leg = (n, hip, thigh, bones, x0, slope) => {
  m.joint(n, 'body', k(hip));
  const at = p => plan(p, x0, slope, 7), pts = thigh.map(at);
  m.taper(n + '_strut', n, [[-1.6, 6.1, 3.1 + (hip[2] - 3.1) * 0.3], [hip[0] + 0.7, hip[1] - 1.3, hip[2] + (hip[2] < 3 ? 0.1 : 0.6)]].map(k), 0.55 * K, 0.55 * K, strut, { parts: 2 });
  const mid = scl(pts.reduce(add), 1 / pts.length), at2 = (f, x) => pts.map(p => add(add(mid, scl(sub(p, mid), f)), [x, 0, 0]));
  loft(m, n + '_thigh', n, [at2(0.97, -0.3), at2(1, 1.6)], wood, { cap: 'both', slack: 0, far: 0.25 });
  return [n, p => add(at(p), [0.75, 0, 0]), bones];
};
const foot = ([n, at], shin, sole) => {
  m.taper(n + '_shin', n, shin.map(at).map(k), [1.1 * K, 1.3 * K], [0.9 * K, 0.9 * K], wood, { parts: 3 });
  m.taper(n + '_foot', n, sole.map(at).map(k), [1.7 * K, 1.35 * K], 0.35 * K, wood, { parts: 5, ease: 1.5 });
};
const g = p => [p[0] - 19.7, p[1]];
const front = leg('leg_fl', [-4.3, 6.6, -2], [[17.6, 6.9], [18.4, 6.1], [18.5, 5], [18, 4], [17.2, 3.3], [15.9, 3.1], [14.7, 3.2], [13.7, 3.7]].map(g), null, 3.7, 0.5);
foot(front, [[14.1, 3.6], [15.4, 2.7], [16.4, 2]].map(g), [[16.7, 2.4], [16.2, 1.4], [14.7, 1.2], [13.6, 0.9], [13.1, 0.1]].map(g));
const hind = leg('leg_bl', [-4.3, 6.8, 8.4], [[28.5, 7.4], [27.8, 6.3], [27.8, 5.2], [28.4, 4.3], [29.5, 3.8], [31, 3.9], [32.6, 4.5]].map(g), null, 3.6, 0.5);
foot(hind, [[32.2, 4.4], [31.8, 3.2], [31, 2]].map(g), [[30.4, 2.3], [31, 1.4], [32.3, 1.2], [33.4, 0.9], [34, 0.1]].map(g));
const middle = leg('leg_ml', [-4.6, 6.6, 3.6], [[23, 7.1], [25.6, 6.1], [25.5, 4.9], [24.7, 3.9], [23.5, 3.6], [22.3, 4.2]].map(g), null, 4.3, 0.6);
m.taper('leg_ml_shin', 'leg_ml', [[24.4, 4], [23.9, 2.9], [23.5, 1.5]].map(g).map(middle[1]).map(k), 1.4 * K, 0.95 * K, wood, { parts: 3 });
[[-1.7, 0.45, -0.2], [0, 0.1, -1.2], [1.6, 0.45, -0.2]].forEach(([dz, y, out], i) => { const root = middle[1](g([23.5, 1.6])), tip = [root[0] + out, y, root[2] + dz]; m.taper('leg_ml_toe' + i, 'leg_ml', [root, add(scl(add(root, tip), 0.5), [0, 0.3, 0]), tip].map(k), [1.3 * K, 1.1 * K], 0.35 * K, wood, { parts: 3 }); });

m.mirror(/^(plate_l|lining_l|edge_l|ridge_l|bite_l|gum_l|hinge_l|cable_[abcd]_l|leg_fl$|leg_bl$|leg_ml$)/, s => s.replace(/_([fbm]?)l(?=_|l?\d|$)/, '_$1r'));

module.exports = { chomper: m.done() };
