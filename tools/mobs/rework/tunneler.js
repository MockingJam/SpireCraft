// Tunneler (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 25 px tall, 29 px wide (seen about 30 degrees
// from the front, from a little above):
//   * a wine-red domed shell, 21 px wide, one smooth arc from side to side, split down the middle by a dark seam; its rim flares out,
//     low beside the head (each front half is one big plate that comes down to a point), high at the sides, a paler plate under it;
//   * between the front halves an arch, black inside, with two round pads in it;
//   * a small pink face hanging low in front of it (6 x 4 px): two big crimson eyes, two little ones above, two hooked fangs;
//   * huge muscular arms: dark purple upper arm, a club of a forearm that is widest under the elbow, a thin wrist, three pale claws;
//   * a thick orange-brown belly standing upright like a barrel, five rings with dark grooves and a groove down the front;
//   * thin black feelers: two on the head, four on the shell; it comes out of a flat ring of black, lumpy earth (24 px across, no legs).
// Bones the animation moves: body, head, arm_l, arm_r.
const { model, solid, mottle3, stripe3, spot3, topLight, add, sub, scl, dot, cross, norm, len } = require('../sculpt');

const shell = solid(['#a94f64', '#96455a', '#7f394a', '#672e3c', '#4d202c'], { y: [13, 23], grad: 2.8, start: 0.35, paint: [mottle3(0.5, 5, 2), spot3('#7a3f38', { cell: 9, r: 2.6, seed: 4, amount: 0.35, chance: 0.6 })] }), line = solid(['#4a1f2c', '#3a1622'], { y: [14, 23] });
const rimMat = solid(['#c46a86', '#b8607a', '#9a4a60'], { y: [13, 18], grad: 1.4, start: 0.4, paint: mottle3(0.3, 4, 6) });
const under = solid(['#8a4a62', '#74394f', '#5a2a3c'], { y: [10, 17], grad: 1.8, start: 0.6, paint: mottle3(0.3, 4, 9) });
const pad = solid(['#c05a6e', '#b8566a', '#a04a58', '#7c3c46'], { y: [13, 18], grad: 2.4, start: 0.2, paint: mottle3(0.3, 3, 7) });
const face = solid(['#cf6696', '#c4588a', '#ab4a74', '#963f62'], { y: [10, 15], grad: 1.6, start: 0.1, paint: [mottle3(0.25, 3, 5), p => Math.abs(p[0]) * 0.35 - 0.4] });
const arm = solid(['#9c4458', '#87394c', '#722f40', '#5a2432', '#4a1c28'], { y: [3, 15], grad: 2.0, start: 0.5, paint: [mottle3(0.5, 4, 8), stripe3('#5a2432', { at: p => p[1] + p[0] * 0.35, period: 4.6, width: 0.7, amount: 0.4, where: p => p[1] > 8 })] });
const upper = solid(['#4a2436', '#3a1b2a', '#2a121e'], { y: [11, 17], grad: 1.6, start: 0.5, paint: mottle3(0.3, 3, 3) });
const belly = solid(['#a85a46', '#97503e', '#854535', '#6b372b', '#4f281f'], { y: [3, 14], grad: 1.4, start: 0.5, paint: [mottle3(0.4, 4, 4), stripe3('#4f261d', { at: p => p[1] + p[2] * 0.08, period: 3, width: 0.6, soft: 0.5, amount: 0.6 }), p => (p[2] < 0 && Math.abs(p[0]) < 0.6 ? { color: '#4f261d', t: 0.75 } : 0)] });
const soil = solid(['#3a2f0f', '#281f09', '#1b1405', '#120d03'], { y: [0, 5], grad: 2, start: 0.7, paint: [mottle3(0.5, 4, 2), topLight(0.5)] });
const dark = solid(['#1c1208', '#120b05'], { y: [8, 19] });
const feeler = solid(['#3a3010', '#1e1807', '#110d04'], { y: [12, 25], grad: 2, start: 0.8, paint: stripe3('#4a3c14', { at: p => p[1] * 1.2 + p[2], period: 2.6, width: 0.8, amount: 0.5 }) });
const claw = solid(['#e59a80', '#d98a72', '#b96c55'], { y: [1, 6], grad: 1.4, start: 0.6 });
const fang = solid(['#f8a68a', '#f0987c', '#d07a60'], { y: [8, 12], grad: 1.2, start: 0.2 });
const eye = solid(['#ea2c54', '#dc2349'], { y: [10, 14], glow: true }), spark = solid(['#ff6a86', '#f8486a'], { y: [10, 14], glow: true });

const m = model();
/** A flat slab lying on a face: c = its middle, n = where it looks, u = its length direction, L x w its size (fractions allowed when both end in the same one), front = how far its face stands before c. */
function tile(name, parent, c, n, u, L, w, front, mat, { T = 1, ...extra } = {}) {
  n = norm(n);
  const W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), N = Math.max(1, Math.round(L - 2 * g)), h = scl(norm(sub(u, scl(n, dot(u, n)))), N / 2), mid = add(c, scl(n, front - T / 2 - g));
  return m.bar(name, parent, sub(mid, h), add(mid, h), [W, T], mat, { ref: n, inflate: +g.toFixed(3), ...extra });
}
/** A smooth oval disc L long (along u) and w wide: eight straight edges, made of two crossing slabs and one along each slanting edge. */
function oval(name, parent, c, n, u, L, w, front, mat, o = {}) {
  n = norm(n);
  const U = norm(sub(u, scl(n, dot(u, n)))), X = cross(U, n), like = (v, k) => Math.max(0.17, k + Math.round(v - k)), a = L / 2, b = w / 2, c1 = like(w * 0.46, L % 1), c2 = like(L * 0.46, w % 1);
  tile(name, parent, c, n, U, L, c1, front, mat, o); tile(name + '_o1', parent, c, n, U, c2, w, front, mat, o);
  let k = 2;
  for (const s of [1, -1]) for (const q of [1, -1]) {
    const P = [s * a, q * c1 / 2], Q = [s * c2 / 2, q * b], e = Math.hypot(P[0] - Q[0], P[1] - Q[1]), d = [(Q[0] - P[0]) / e, (Q[1] - P[1]) / e], inn = [-s * Math.abs(d[1]), -q * Math.abs(d[0])];
    const need = (L - c2) * (w - c1) / 4 / e, deep = Math.max(0.17, e % 1 + Math.max(0, Math.ceil(need - e % 1 - 0.2))), at = [0, 1].map(i => (P[i] + Q[i]) / 2 + inn[i] * deep / 2);
    tile(name + '_o' + k++, parent, add(c, add(scl(U, at[0]), scl(X, at[1]))), n, add(scl(U, d[0]), scl(X, d[1])), e, deep, front, mat, o);
  }
}
/** A round limb or body: rings [middle, radius or [across, up]] with eight smooth facets between each two. */
function tube(name, parent, rings, mat) {
  const ax = norm(sub(rings[rings.length - 1][0], rings[0][0])), p = norm(cross(ax, Math.abs(ax[2]) > 0.75 ? [0, 1, 0] : [0, 0, 1])), q = cross(ax, p), at = ([c, r], a) => add(c, add(scl(p, Math.cos(a) * (r[0] ?? r)), scl(q, Math.sin(a) * (r[1] ?? r))));
  rings.slice(1).forEach((R, i) => {
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, h = Math.PI / 8, [a0, a1, b0, b1] = [at(rings[i], a - h), at(rings[i], a + h), at(R, a - h), at(R, a + h)], A = scl(add(a0, a1), 0.5), B = scl(add(b0, b1), 0.5), v = norm(sub(B, A)), e = add(sub(b1, b0), sub(a1, a0)), mid = scl(add(A, B), 0.5);
      let n = norm(cross(v, e)); if (dot(n, sub(mid, scl(add(rings[i][0], R[0]), 0.5))) < 0) n = scl(n, -1);
      tile(`${name}${i}_${k}`, parent, mid, n, v, len(sub(B, A)) + 0.3, len(e) / 2 + 0.2, 0, mat);
    }
  });
}
/** A flat pointed leaf with straight edges: strips that run together from its root points to its tip. */
const fanOut = (name, parent, roots, tip, n, w, mat) => roots.forEach((r, i) => m.bar(name + (i ? '_o' + i : ''), parent, r, tip, [Math.ceil(w), 1], mat, { ref: n, inflate: (w - Math.ceil(w)) / 2, over: 0.2 }));
/** A round ball or egg of three rows of eight facets; r = [across, up, deep]. */
const globe = (name, parent, c, [rx, ry, rz], mat) => tube(name, parent, [[-1, 0.42], [-0.45, 0.94], [0.45, 0.94], [1, 0.42]].map(([h, k]) => [add(c, [0, h * ry, 0]), [rx * k, rz * k]]), mat);
/** A round ball of nine crossing bars (their ends are its 18 facets), W thick and D long. */
const DIRS = [[[1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0]], [[1, 1, 0], [0, 0, 1]], [[1, -1, 0], [0, 0, 1]], [[1, 0, 1], [0, 1, 0]], [[1, 0, -1], [0, 1, 0]], [[0, 1, 1], [1, 0, 0]], [[0, 1, -1], [1, 0, 0]]];
const round = (name, parent, c, W, D, inflate, mat) => DIRS.forEach(([v, ref], i) => { const h = scl(norm(v), D / 2); m.bar(i ? name + '_o' + i : name, parent, sub(c, h), add(c, h), [W, W], mat, { ref, inflate }); });
m.joint('body', null, [0, 2.5, 0]);

// ---- the earth it comes out of: a flat, wide ring of rounded lumps, a little higher towards the belly
m.ball('heap', 'body', [0, 1, 0], [19, 2, 16], soil, { cut: 1, flat: 'down' }); m.box('body', [-7, 0, -6], [14, 3, 13], soil);
for (let i = 0; i < 13; i++) { const a = (i + 0.2) / 13 * 2 * Math.PI, k = [1, 0.93, 1.05, 0.96][i % 4], big = i % 3 !== 0; round('lump' + i, 'body', [Math.sin(a) * 10.5 * k, big ? 2.4 : 1.75, -Math.cos(a) * 9.3 * k], 2, big ? 5 : 4, big ? -0.05 : -0.28, soil); }
for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 2 * Math.PI, r = i % 2 ? 6.4 : 7; round('clod' + i, 'body', [Math.sin(a) * r, i % 2 ? 2.9 : 2.6, -Math.cos(a) * (r - 0.5)], 2, 5, 0.05, soil); }

// ---- the belly: an eight-sided barrel of four swollen rings
[[2, 5.2, 5, -0.2], [5, 8.2, 5, 0.1], [8, 11.2, 5, 0.4], [11, 14.4, 6, 0]].forEach(([y0, y1, r, g], i) => { const s = Math.round(r * 0.83); for (let k = 0; k < 4; k++) { const t = k * Math.PI / 4; m.bar(`belly${i}_${k}`, 'body', [0, y0, 0.5], [0, y1, 0.5], [r * 2, s], belly, { ref: [Math.sin(t), 0, Math.cos(t)], inflate: g }); } });

// ---- the shell: one smooth dome of long gores that run from the crown to the rim, each falling faster and faster outwards (22.5 in the
// middle, about 20 two thirds of the way out). The rim runs from the top of the arch down beside the head to the lowest point, up to the
// point at the side and round the back; the light rim is a bar along it
const TOP = [0, 22.5, 1.8];
const edge = [[0, 18.5, -9.2], [-2.3, 18, -9.4], [-4.1, 16.4, -9.7], [-5.2, 14.4, -9.7], [-7, 13.3, -9], [-8.9, 13.6, -7.3], [-10.6, 14.9, -4.9], [-12.4, 16.8, -1.8], [-12.3, 16.4, 1.6], [-11.5, 15.8, 5], [-9.8, 15.3, 8.2], [-7, 15, 10.7], [-3.6, 14.9, 12], [0, 14.9, 12.4]];
const onDome = (q, h) => [TOP[0] + (q[0] - TOP[0]) * h, q[1] + (TOP[1] - q[1]) * (1 - h ** 2.3), TOP[2] + (q[2] - TOP[2]) * h];
const CUTS = [0.18, 0.48, 0.76, 1];
edge.slice(1).forEach((q, i) => {
  const p = edge[i], mid = scl(add(p, q), 0.5), e = sub(q, p);
  for (let k = 0; k < 3; k++) {
    const a = onDome(mid, CUTS[k]), b = onDome(mid, CUTS[k + 1]), v = norm(sub(b, a)), across = sub(e, scl(v, dot(e, v)));
    let n = norm(cross(v, across)); if (n[1] < 0) n = scl(n, -1);
    // the last piece ends where the rim bar covers it
    const back = k === 2 ? -Math.min(1.5, Math.abs(dot(e, v)) / 2 + 0.15) : 0.12, A = sub(a, scl(v, k ? 0.12 : 0)), B = add(b, scl(v, back));
    tile(`gore${i}_${k}_l`, 'body', scl(add(A, B), 0.5), n, v, len(sub(B, A)), len(across) * (CUTS[k + 1] + 0.02) + 0.35, 0, shell, { T: 2 });
  }
  const a = onDome(mid, 0.9), out = sub(mid, a); let n = norm(cross(e, out)); if (n[1] < 0) n = scl(n, -1);
  m.bar(`rim${i}_l`, 'body', add(p, scl(n, -0.55)), add(q, scl(n, -0.55)), [1, 2], rimMat, { ref: n, over: 0.3, inflate: i < 2 ? -0.2 : 0 });
});
// the dark seam down the middle, from the arch over the crown to the back
[[edge[0], [1, 0.76, 0.48, 0.18]], [edge[13], [0.18, 0.48, 0.76, 1]]].forEach(([q, H], j) => H.slice(1).forEach((h, i) => m.bar(`seam${j}_${i}`, 'body', add(onDome(q, H[i]), [0, -0.2, 0]), add(onDome(q, h), [0, -0.2, 0]), [1, 1], line, { ref: [0, 1, 0], inflate: -0.24, over: 0.3 })));
m.bar('seam_top', 'body', [0, 22.34, -0.8], [0, 22.34, 4.6], [1, 1], line, { ref: [0, 1, 0], inflate: -0.24 });
oval('crown', 'body', [0, 22.56, 1.8], [0, 1, 0], [0, 0, 1], 5.6, 5, 0, shell, { T: 2 });
m.ball('core', 'body', [0, 17, 1.8], [14, 5, 14], under, { cut: 2, flat: 'down' }); m.box('body', [-6, 12, -4], [12, 5, 11], dark);
// a paler plate under it at the sides and behind, a little lower and further out
for (let i = 5; i < edge.length - 1; i++) {
  const f = (p, d, o) => [p[0] * o, p[1] - d, 1.8 + (p[2] - 1.8) * o], k = i === 5 ? 0.6 : 1, a = f(edge[i], 0.2, 0.93), b = f(edge[i + 1], 0.2, 0.93), c = scl(add(f(edge[i], 1.9 * k, 1.05), f(edge[i + 1], 1.9, 1.05)), 0.5), h = scl(add(a, b), 0.5), e = sub(b, a);
  let n = norm(cross(e, sub(c, h))); if (n[1] < 0) n = scl(n, -1);
  tile(`under${i}_l`, 'body', scl(add(h, c), 0.5), n, e, len(e) * 1.1 + 0.6, len(sub(c, h)) + 0.4, 0, under);
}
// the plate that hangs down behind the arm
fanOut('hang_l', 'body', [[-8, 14.5, -0.4], [-8, 14.5, 1.1], [-8, 14.5, 2.6], [-8, 14.5, 4.1]], [-6.3, 5.6, 4], [-1, -0.2, 0.2], 2, under);
// the arch above the head: black inside, a black line under the edge of the shell, two smooth round pads
m.box('body', [-4, 12.2, -7.6], [8, 5, 5], dark);
for (let i = 0; i < 3; i++) { const f = ([x, y, z]) => { const v = norm([-x, 14 - y, 0]); return [x + v[0] * 0.85, y + v[1] * 0.85, z - 0.05]; }; m.bar(`arc${i}_l`, 'body', f(edge[i]), f(edge[i + 1]), [1, 1], dark, { ref: [0, 0, 1], over: 0.25 }); }
globe('pad_l', 'body', [-2.1, 15.4, -8.6], [2.05, 2.1, 1.7], pad);

// ---- the face
m.joint('head', 'body', [0, 13.6, -7]);
m.box('head', [-1.5, 11.4, -9], [3, 2, 3], dark);
// a round skull that narrows to a notched chin; its front is two slabs that meet in a shallow ridge, so that the eyes lie flat on them
m.ball('skull', 'head', [0, 12.3, -10.5], [6, 4, 5], face, { cut: 1 });
const cheek = norm([-0.36, 0, -0.93]), browN = norm([-0.3, 0.72, -0.62]), chinN = norm([-0.3, -0.5, -0.8]);
tile('front_l', 'head', [-1.55, 12, -13.15], cheek, [1, 0, 0], 3.2, 3.2, 0, face, { T: 2 }); tile('forehead_l', 'head', [-1.35, 13.95, -12.3], browN, [1, 0, 0], 2.9, 1.9, 0, face, { T: 2 });
tile('temple_l', 'head', [-3.05, 12.2, -11.3], [-1, 0, -0.35], [0, 1, 0], 2.8, 2.8, 0.1, face); tile('jowl_l', 'head', [-1.55, 10.3, -12.75], chinN, [1, 0.12, 0], 1.7, 1.7, 0, face, { T: 2 });
// two upright oval eyes, the upper end leaning out, and two tiny ones above them
const onCheek = (x, y) => [x, y, -13.75 - x * 0.387];
oval('eye_l', 'head', onCheek(-1.6, 11.45), cheek, [-0.34, 1, 0.13], 2, 1.35, 0.12, eye); tile('spark_l', 'head', onCheek(-1.72, 11.75), cheek, [-0.34, 1, 0.13], 0.75, 0.42, 0.18, spark);
tile('eye_s_l', 'head', onCheek(-2.2, 13.2), cheek, [-0.34, 1, 0.13], 0.55, 0.55, 0.12, eye);
// two hooks at the corners of the mouth, turned in, two tiny ones inside
m.taper('fang_l', 'head', [[-2.2, 10.5, -12.5], [-2.45, 9.6, -12.9], [-1.75, 8.9, -13]], 0.85, 0.25, fang, { parts: 4 }); m.taper('fang_in_l', 'head', [[-0.95, 10, -12.7], [-0.75, 9.3, -12.8]], 0.5, 0.2, fang, { parts: 2 });
m.taper('horn_l', 'head', [[-1.6, 14, -11.2], [-3, 16, -11.2], [-4.9, 18, -11], [-6, 20.4, -10.6]], 0.7, 0.25, feeler, { parts: 7 });
m.taper('horn_r', 'head', [[1.6, 14, -11.2], [1.2, 16, -11.4], [1.9, 18, -11.2], [3.8, 18.7, -10.8], [5.4, 18.2, -10.4]], 0.7, 0.25, feeler, { parts: 8 });

// ---- the arms: a round club under the elbow that runs out in a thin wrist
m.joint('arm_l', 'body', [-8.6, 14, 0]);
m.taper('arm_l_up', 'arm_l', [[-7, 14, 0], [-11, 14.2, -0.2], [-15, 12.6, -0.6]], [3.4, 5], [4, 4.6], upper, { parts: 4 });
tube('arm_l_fore', 'arm_l', [[[-16.5, 15, -0.8], 0.4], [[-16.3, 14.1, -0.8], 2.4], [[-15.8, 12.3, -0.9], 3.1], [[-15.3, 10.4, -1.1], 3.35], [[-14.5, 8, -1.5], 2.95], [[-13.6, 5.9, -1.9], 2.2], [[-12.9, 4.2, -2.3], 1.6], [[-12.7, 3.4, -2.4], 0.7]], arm);
[[-1.3, 0], [0, -1.2], [1.3, -0.2]].forEach(([x, z], i) => m.taper('arm_l_claw' + i, 'arm_l', [[-12.6 + x, 3.8, -2.5 + z], [-12.4 + x * 1.5, 2.2, -3.3 + z], [-12.2 + x * 1.4, 0.7, -2.7 + z]], 0.95, 0.25, claw, { parts: 5 }));

// ---- the feelers of the shell: a knob at the root, then thin
const feel = (n, pts) => { m.taper(n + '_root', 'body', pts.slice(0, 2), 0.85, 0.6, feeler, { parts: 2 }); m.taper(n, 'body', pts.slice(1), 0.55, 0.25, feeler, { parts: 6 }); };
feel('feel_l', [[-3.8, 20, -3], [-4.6, 21.8, -3.7], [-5.1, 23.2, -3.9], [-4.4, 24.4, -3.4], [-2.4, 25, -2.4]]);
feel('feel_r', [[3.8, 20, -3], [4.3, 21.8, -3], [5.4, 23.2, -2.6], [7.4, 23.8, -1.8], [9.8, 23.2, -1]]);
feel('feelb_l', [[-4.6, 20, 5], [-4.8, 21.8, 5.6], [-4.8, 23.3, 6.2], [-3.4, 24.9, 7.2]]);
feel('feelb_r', [[4.6, 20, 5], [5.4, 21.8, 5.6], [7.2, 23, 6.6], [9.8, 23.6, 7.8]]);

m.mirror(/^((gore\d+_\d|rim\d+|under\d+|arc\d|hang|pad|front|forehead|temple|jowl|eye|spark|eye_s|fang|fang_in|arm)_l|(eye|hang)_l_o\d|pad_l\d_\d|(hang|fang|fang_in)_l_\d)$/);

// the head hangs a little lower than its points above say
const under2 = b => b && (b.name === 'head' || under2(m.bones.find(x => x.name === b.parent)));
for (const b of m.bones.filter(under2)) for (const v of [b.pivot, ...b.cubes.map(c => c.from)]) v[1] -= 0.45;

module.exports = { tunneler: m.done() };
