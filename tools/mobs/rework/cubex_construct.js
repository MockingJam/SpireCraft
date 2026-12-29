// Cubex Construct (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 36 px tall, 19 px wide
// (seen from about yaw -22, pitch 12: the front is the wide light face, the dark face is its side):
//   * two pieces of one broken sandstone pillar: a tall upper block (11 x 9 px across, 21 px high) that hovers, leaning 13 degrees
//     to the side, and a low base (9 x 10, 4 px and its broken rim) leaning the same way a little, with a hollow, jagged top;
//   * a dull red glass orb set in a dark socket low in the middle of the upper block's front, white glints on it;
//   * a cyan orb, 4 px, with a dark teal rim, glowing free in the gap between them and lighting the hollow of the base teal;
//   * warm tan stone with ochre edges, the side in deep brown shade, ochre along its front edge and olive below; moss climbing up
//     from the broken bottom edge and lying on one top corner; the bottom edge of the upper block is chipped;
//   * a dark line of grass round the foot with a few blades.
// Bones the animation moves: body (the base), head (the upper block), orbit (the cyan orb).
// Built 1.5 times as large as the measures above (K), so that the orbs come out round and the moss fine.
const { model, solid, mottle3, noise3, smooth, fromAngles, sub, add, scl, len } = require('../sculpt');

const K = 1.5, apply = (Q, v) => Q.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), T = Q => [0, 1, 2].map(i => Q.map(r => r[i]));
// a block's own frame: L(a, b, c) = the point a to the right, b up, c back from its middle; inv gives art pixels back
const frame = (C, rz) => { const Q = fromAngles([0, 0, rz]), I = T(Q); return { C, rz, L: (a, b, c) => add(C, apply(Q, [a, b, c])), inv: p => scl(apply(I, sub(p, C)), 1 / K), dir: n => apply(I, n) }; };
const top = frame([5.3, 37.2, 0.75], 13), base = frame([-1.6, 4.2, 1.5], 9);
const art = f => p => f(scl(p, 1 / K)), n3 = (p, size, seed) => noise3(p, size * K, seed);

/** Sandstone of a block with the half sizes [w, h, d] (art pixels): light front, dark right side, ochre edges, moss. */
const stone = (F, [w, h, d], moss) => solid(['#f4daa8', '#e8cc94', '#dab980', '#c39f66'], { y: [F.C[1] - h * K, F.C[1] + h * K], grad: 0.9, start: 0.6, paint: [
  mottle3(0.7, 5 * K, 3),
  (p, n) => { if (F.dir(n)[2] > -0.6) return 0; const a = F.inv(p); return { color: n3(p, 6, 3) + a[1] / h * 0.2 > 0.5 ? '#e2ba79' : '#dfb776', t: 0.95 }; },
  (p, n) => { const q = F.dir(n); if (q[2] > 0.6) return { color: '#a5834a', t: 0.65 }; if (q[1] < -0.6) return { color: '#5a4420', t: 0.9 }; return 0; },
  // the dark side: ochre next to the front edge, brown behind it, darker towards the back and the bottom
  (p, n) => (F.dir(n)[0] > 0.6 ? { color: '#a8823e', t: 1 } : 0),
  (p, n) => { if (F.dir(n)[0] <= 0.6) return 0; const a = F.inv(p); return { color: '#7a5d2b', t: smooth(0.25 + (a[2] / d) * 0.3 - (a[1] / h) * 0.2 + (n3(p, 4.5, 17) - 0.5) * 1.2) }; },
  (p, n) => { if (F.dir(n)[0] <= 0.6) return 0; const a = F.inv(p), k = a[2] + d; return k < 2 ? { color: '#d09e48', t: k < 0.7 ? 0.85 : 0.35 + 0.4 * n3(p, 3, 8) } : 0; },
  // moss, a darker patch inside a paler one with a soft edge
  (p, n) => { const q = F.dir(n), dark = q[0] > 0.6, m = moss(F.inv(p), n3(p, 5, 11), q); return m > 0 ? { color: dark ? (m > 1 ? '#6e692a' : '#7f6d32') : m > 1 ? '#b2ab58' : '#cbb670', t: dark ? 0.85 : 0.92 } : 0; },
  (p, n) => {   // worn edges: an ochre line along them
    const a = F.inv(p), q = F.dir(n), e = [w - Math.abs(a[0]), h - Math.abs(a[1]), d - Math.abs(a[2])].map((v, i) => (Math.abs(q[i]) > 0.6 ? 9 : i === 1 && a[1] < 0 ? 9 : v)), x = Math.min(...e);
    return x < 0.66 && q[0] <= 0.6 ? { color: '#c99a42', t: (a[0] < 1 - w || a[1] > h - 1 ? 0.75 : 0.45) * (0.5 + 0.5 * n3(p, 3, 21)) } : 0; }] });
const slab = stone(top, [5.33, 10.33, 4.67], (a, k, q) => q[1] > 0.6 ? (a[0] - a[2] * 0.3 + k * 4 > 4.6 ? 2 : 0) : q[0] > 0.6 ? (a[1] > 5 ? (a[1] + a[2] * 0.8 + k * 5 > 13 ? 2 : 0) : a[1] + k * 7 < -0.2 ? 2 : a[1] + k * 7 < 2.4 ? 1 : 0) : a[1] + a[0] * 0.5 + k * 8 < 0.4 ? 2 : a[1] + a[0] * 0.75 + k * 8 < 2.4 ? 1 : 0);
const foot = stone(base, [4.67, 2, 5], (a, k) => a[1] - a[0] * 0.55 + k * 5 < 0 ? 2 : a[1] - a[0] * 0.55 + k * 5 < 0.9 ? 1 : 0);
const hollow = solid(['#5aa39a', '#427a70', '#3a4a34', '#33290f'], { y: [4, 10], paint: p => Math.min(1.8, len(sub(p, [-1.5, p[1], 0.5])) * 0.28) - 0.5 });
const grass = solid(['#28351b', '#1f2a14'], { y: [0, 3], paint: mottle3(0.4, 3, 3) });

const m = model();
m.joint('body', null, [-3, 0, 0]);
m.tilt('base', 'body', base.C, [14, 6, 15], [0, 0, base.rz], foot, { detail: { up: () => null } });
m.box('body', [-8.85, 0, -5.9], [13, 3, 15], foot);   // the wedge between the leaning block and the ground
m.tilt('base_in', 'body', base.L(0, 2.62, 0), [12, 1, 13], [0, 0, base.rz], hollow);
// the broken rim round the hollow, one pixel thick: middle a, c and size w, d, height
[[-5.5, -7, 3, 1, 2], [-2.5, -7, 3, 1, 1], [0.5, -7, 2, 1, 2], [3, -7, 3, 1, 1], [5.75, -7, 2, 1, 2], [-6.5, 0.5, 1, 14, 2], [6.5, 0.5, 1, 14, 2], [-3.5, 7, 5, 1, 2], [0.5, 7, 3, 1, 1], [4, 7, 4, 1, 2]].forEach(([a, c, w, d, t], i) => m.tilt('rim' + i, 'body', base.L(a, 2.98 + t / 2, c), [w, t, d], [0, 0, base.rz], foot));
// grass: one dark line along the ground with a few single blades
const blades = s => (u, v) => v === 0 || ((u + s) % 13 === 1 && v < 3) || ((u + s) % 13 === 6 && v < 2) || ((u + s) % 13 === 10 && v < 2);
m.card('grass_f', 'body', [-2.15, 0, -6.2], [-2.15, 3, -6.2], 15, grass, { face: [0, 0, -1], mask: blades(0) }); m.card('grass_b', 'body', [-2.15, 0, 9.3], [-2.15, 3, 9.3], 15, grass, { face: [0, 0, 1], mask: blades(3) });
m.card('grass_r', 'body', [5.35, 0, 1.55], [5.35, 3, 1.55], 16, grass, { face: [1, 0, 0], mask: blades(7) }); m.card('grass_l', 'body', [-9.65, 0, 1.55], [-9.65, 3, 1.55], 16, grass, { face: [-1, 0, 0], mask: blades(2) });

// ---- the cyan orb: painted like a glass ball, bright in the middle, dark teal toward top and bottom from every side, a glint
const CY = [0.5, 13.8, 0];
const cyan = solid(['#7ffafa'], { y: [10, 18], glow: true, paint: p => { const [x, y, z] = scl(sub(p, CY), 1 / 3), s = Math.abs(y + 0.1); return Math.hypot(x + 0.38, y - 0.42, (Math.abs(z) - 0.7) * 0.6) < 0.27 ? '#ffffff' : s > 0.82 ? '#2b8e9d' : s > 0.6 ? '#3fb2c0' : s > 0.38 ? '#5fe0e8' : '#7ffafa'; } });
m.joint('orbit', 'body', CY);
m.ball('orb', 'orbit', CY, [6, 6, 6], cyan, { cut: 2, inflate: -0.25 });

// ---- the upper block
m.joint('head', 'body', [0.9, 20.8, 0]);
m.tilt('block', 'head', top.C, [16, 31, 14], [0, 0, top.rz], slab, { detail: { down: () => '#5a4420' } });
// chips along the broken edge
[[-6.5, -5.5, 3, 3, 1], [-2.5, -5.5, 3, 3, 1], [1, -5.5, 2, 3, 2], [5.5, -4, 5, 6, 2], [-6, 3, 4, 6, 1], [-1.5, 4, 3, 5, 2], [2, 3, 3, 6, 1], [6.5, 1.5, 3, 3, 1], [6, 5.5, 4, 3, 2]].forEach(([a, c, w, d, t], i) => m.tilt('chip' + i, 'head', top.L(a, -15.5 - t / 2 + 0.02, c), [w, t, d], [0, 0, top.rz], slab, { detail: { down: () => '#5a4420' } }));

// ---- the red orb: flat round plates one over the other, each made of six bars turned by 30 degrees - a pale crescent and a dark
// hairline round it, then the orb in two steps
const E = (a, b, c) => top.L(a, -10.35 + b, c), RD = E(0, 0, -7);
const plate = (name, a, b, front, size, deep, mat) => { for (let i = 0; i < 6; i++) m.tilt(name + i, 'head', E(a, b, front + deep / 2 + i * 0.012), [size, Math.max(1, Math.round(size * 0.268 + 0.2)), deep], [0, 0, top.rz + 30 * i], mat); };
// painted across all its faces by the distance from its middle: light at the left, a brown crescent at the right and below
const red = solid(['#e0957a'], { paint: p => { const x = (p[0] - RD[0]) / 3, y = (p[1] - RD[1]) / 3, r = Math.hypot(x + 0.38, y - 0.18); return r > 1.18 ? '#7e4433' : r > 0.86 ? '#b0644a' : { color: '#d98a6c', t: smooth(r * 1.3) }; } });
const glint = solid(['#ffffff'], { glow: true }), pale = solid(['#e6d290']), socket = solid(['#5e4520']);
plate('halo', 0.75, -0.3, -7.2, 7, 1, pale);
plate('socket', 0, 0, -7.45, 7, 1, socket);
plate('eye', 0, 0, -8.3, 6, 2, red);
plate('dome', 0, 0, -8.9, 5, 1, red);
m.tilt('glint', 'head', E(0.1, 1.5, -8.6), [2, 1, 1], [0, 0, top.rz - 25], glint, { inflate: -0.05 }); m.tilt('glint2', 'head', E(-1.6, -0.6, -8.6), [1, 2, 1], [0, 0, 6], glint, { inflate: -0.08 });

module.exports = { cubex_construct: m.done() };
