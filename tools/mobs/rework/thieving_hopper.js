// Thieving Hopper (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 32 px tall, 29 px wide (seen about 40
// degrees from the front):
//   * an upright grasshopper squatting on two very long thin olive legs spread to the sides: knees out and high (y 13), banded thighs
//     thick at the hip and tapering to the knee, shins as thin as sticks with a row of dark saw teeth outside, flat lumpy feet;
//   * the hind body stands under it like three lime beads, small on top (y 3.5 - 12.5);
//   * a slim chest bent like a bow, lime back in five rings, a golden finely ribbed band down the whole front (y 12.5 - 21);
//   * a round navy hood with a black collar, and from it the wings hang down behind like a long navy cloak (y 22 - 4), long veins;
//   * a small lime head like an upside-down pear with a black bandit mask across it (y 21 - 24): two big upright orange eyes that lean
//     apart, two tiny orange dots between them, a round black patch with an orange eye on each side of the head, two thin black hooks
//     under the chin; two hair-thin black feelers sweeping forward and up;
//   * thin arms, elbows raised in front, the hands rubbing together at y 12.
// Bones the animation moves: body, head, arm_l, arm_r, leg_l, leg_r, cape (the wings).
const { model, solid, stripe3, mottle3, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const BEADS = [[0, 5.4, 0.1], [0, 8.7, 0.5], [0, 11.5, 1.6]];   // the hind body: three round beads, smaller upwards
const lime = solid(['#d2db6a', '#bec655', '#a9b145', '#8b9338'], { y: [3, 13], grad: 1.4, start: 0.4, paint: [mottle3(0.25, 3, 4), p => { const c = BEADS.reduce((a, b) => (Math.hypot(...sub(p, b)) < Math.hypot(...sub(p, a)) ? b : a)), e = Math.abs(p[1] - (p[1] > c[1] ? (BEADS[BEADS.indexOf(c) + 1] ? (c[1] + BEADS[BEADS.indexOf(c) + 1][1]) / 2 : 99) : (BEADS[BEADS.indexOf(c) - 1] ? (c[1] + BEADS[BEADS.indexOf(c) - 1][1]) / 2 : -99))); return e < 0.5 ? { color: '#7f8733', t: 0.35 } : 0; }] });
const back = solid(['#c0c955', '#aeb64a', '#969e3a', '#757d2c'], { y: [12, 22], grad: 1.6, start: 0.6, paint: [mottle3(0.3, 3, 2)] });
const front = solid(['#ffcf3e', '#ffc230', '#ffb624', '#f8a81c'], { y: [12, 22], grad: 1.2, start: 0.2 });
const thigh = solid(['#bcb848', '#a9a53c', '#928e2e', '#797424'], { y: [2, 14], grad: 1.6, start: 0.1, paint: [mottle3(0.3, 3, 6), stripe3('#6a6420', { at: p => Math.abs(p[0]) * 0.72 + p[1] * 0.7, period: 4.6, width: 1.8, soft: 1.5, amount: 0.3 })] });
const limb = solid(['#bcb847', '#a8a439', '#918d2e', '#777323'], { y: [0, 19], grad: 1.4, start: 0.1, paint: mottle3(0.35, 3, 8) });
const armMat = solid(['#aaa63c', '#959130', '#7d7926', '#65611d'], { y: [10, 19], grad: 1.6, start: 0.6 });
const thorn = solid(['#3f3e12', '#2c2b0c'], { y: [2, 12] });
const navy = solid(['#465078', '#394163', '#2f3552', '#242942'], { y: [18, 26], grad: 2.0, start: 0.3, paint: mottle3(0.35, 4, 3) });
const cloak = solid(['#536190', '#434f7b', '#354061', '#29304c'], { y: [3, 23], grad: -1.6, start: 2.1, paint: mottle3(0.4, 4, 5) });
const cloakIn = solid(['#434f79', '#35405f', '#29314a'], { y: [3, 23], grad: -1, start: 1.9 });
const black = solid(['#1c1f24', '#111316', '#0a0b0c'], { y: [17, 32], grad: 1.4, start: 0.8 });
const skin = solid(['#c0c955', '#b0b84a', '#98a03a', '#79812e'], { y: [17, 26], grad: 1.6, start: 0.3, paint: mottle3(0.25, 3, 9) });
const chin = solid(['#7d8432', '#6f762a'], { y: [17, 20] });
const eye = solid(['#fdb63a', '#fbab24', '#f09a1c'], { y: [20, 25], glow: true }), spark = solid(['#ffe08a', '#ffd25c'], { y: [20, 25], glow: true });
const speck = solid(['#f59a20', '#e8901c'], { y: [20, 25] });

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
m.joint('body', null, [0, 8, 1]);
/** A round ball or egg of three rows of eight facets; r = [across, up, deep]. */
const globe = (name, parent, c, [rx, ry, rz], mat) => tube(name, parent, [[-1, 0.42], [-0.45, 0.94], [0.45, 0.94], [1, 0.42]].map(([h, k]) => [add(c, [0, h * ry, 0]), [rx * k, rz * k]]), mat);
/** A round bead: nine crossing bars, their ends are its 18 facets. */
const DIRS = [[[1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0]], [[1, 1, 0], [0, 0, 1]], [[1, -1, 0], [0, 0, 1]], [[1, 0, 1], [0, 1, 0]], [[1, 0, -1], [0, 1, 0]], [[0, 1, 1], [1, 0, 0]], [[0, 1, -1], [1, 0, 0]]];
function bead(name, parent, c, W, D, inflate, mat) {
  DIRS.forEach(([v, ref], i) => { const h = scl(norm(v), D / 2); m.bar(name + i, parent, sub(c, h), add(c, h), [W, W], mat, { ref, inflate }); });
}
globe('bead_a', 'body', BEADS[0], [2.3, 2.1, 2.2], lime); globe('bead_b', 'body', BEADS[1], [1.95, 1.85, 1.9], lime); globe('bead_c', 'body', BEADS[2], [1.6, 1.6, 1.6], lime);
oval('bead_low', 'body', [0, 3.35, 0.1], [0, -1, 0], [0, 0, 1], 2, 2, 0, lime);
// the chest: a slim bow bent backward, the lime ringed back behind, a smooth golden band with fine ribs down the whole front
const bow = [[12.3, 2, 1], [13.8, 3.1, 1.45], [15.6, 4, 1.7], [17.5, 4.3, 1.8], [19.3, 3.9, 1.8], [21.4, 2.7, 1.8]].map(([y, z, r]) => [[0, y, z], [r, r * 1.05]]);
tube('chest', 'body', bow, back);
// the three front facets of every ring are gold; the last row of pixels of a ring is a rib
for (const b of m.bones) { const q = /^chest(\d)_(\d)$/.exec(b.name); if (!q) continue; const gold = q[2] > 0 && q[2] < 4, rib = (x, y, w, h) => (y % 2 === h % 2 ? { color: gold ? '#e2981c' : '#7f8733', t: gold ? 0.4 : 0.4 } : null); for (const c of b.cubes) { if (gold) c.mat = front; c.detail = { north: rib, south: rib }; } }
// the hood, and the black collar that bridges the gap to the head
m.ball('hood', 'body', [0, 21.4, 3], [7, 6, 7], navy, { cut: 2 });
globe('hood_low', 'body', [0, 20.7, 1.1], [2.8, 2.2, 2.7], navy);
tube('collar', 'body', [[[0, 21.9, 3], 2.95], [[0, 22.3, 0.6], 2.75], [[0, 22.5, -1.6], 2.2], [[0, 22.5, -4.6], 1.6]], black);
// the wings hang from the hood: an outer and a side blade on each side, and an inner one closing the gap in the middle; one long
// dark vein down each
m.joint('cape', 'body', [0, 22, 6]);
const veins = (...cols) => { const f = (x, y) => (cols.includes(x) ? '#2a3150' : null); return { north: f, south: f }; };
m.bar('wing_out_l', 'cape', [-2, 22, 5.6], [-3, 7, 9.8], [4, 1], cloak, { ref: [-0.45, 0.25, 1], detail: veins(1, 3) });
m.bar('wing_out_tip_l', 'cape', [-2.9, 8, 9.5], [-3.2, 4.4, 10.5], [3, 1], cloak, { ref: [-0.45, 0.25, 1], detail: veins(1) });
m.bar('wing_side_l', 'cape', [-3.2, 21.6, 4.9], [-4.2, 7, 8.4], [3, 1], cloak, { ref: [-1, 0.1, 0.35], detail: veins(1) });
m.bar('wing_side_tip_l', 'cape', [-4.1, 8, 8.2], [-4, 5.2, 8.9], [2, 1], cloak, { ref: [-1, 0.1, 0.35] });
m.bar('wing_in_l', 'cape', [-1.2, 21.4, 5.8], [-1.3, 5, 9.4], [4, 1], cloakIn, { ref: [-0.12, 0.25, 1], detail: veins(1) });
m.bar('wing_in_tip_l', 'cape', [-1.3, 6, 9.2], [-1.4, 3.6, 9.8], [2, 1], cloakIn, { ref: [-0.12, 0.25, 1] });

// ---- the head: broad on top, running in to a narrow chin like an upside-down pear, the chin drawn back towards the chest
m.joint('head', 'body', [0, 23, -4]);
bead('skull', 'head', [0, 23, -6.4], 2, 5, 0.03, skin);
tube('muzzle', 'head', [[[0, 22.6, -6.3], 2.1], [[0, 21, -6.6], 1.75], [[0, 19.4, -6.5], 1.1], [[0, 18.4, -6.3], 0.65]], skin);
m.taper('chin', 'head', [[0, 18.9, -6.4], [0, 18.1, -6.2]], 1.1, 0.8, chin, { parts: 2 });
/** An oval on the head: lean = how far its upper end tips outwards, in degrees. */
const onHead = (name, at, n, lean, L, w, front, mat, o) => { n = norm(n); const x = norm(cross([0, 1, 0], n)), up = cross(n, x), a = lean * Math.PI / 180, out = x[0] < 0 ? 1 : -1; oval(name, 'head', at, n, add(scl(up, Math.cos(a)), scl(x, Math.sin(a) * out)), L, w, front, mat, o); };
// the mask: a black patch about each of the two upright eyes, which lean apart, and a narrow band with two dots between them
const maskAt = [-1.25, 22.2, -8.6], maskN = [-0.42, -0.04, -0.9];
onHead('mask_l', maskAt, maskN, 14, 3.2, 2.4, 0.2, black, { T: 2 }); const tipped = [-0.22, 0.97, 0.06];
tile('eye_l', 'head', maskAt, maskN, tipped, 2.6, 0.6, 0.31, eye); tile('eye_l_o1', 'head', maskAt, maskN, tipped, 2, 1, 0.3, eye); tile('spark_l', 'head', add(maskAt, [-0.1, 0.4, 0]), maskN, tipped, 1.35, 0.35, 0.36, spark);
tile('mask', 'head', [0, 22, -9.1], [0, 0, -1], [0, 1, 0], 1.6, 1.6, 0.15, black, { T: 2 }); tile('dot_l', 'head', [-0.36, 22.1, -9.1], [0, 0, -1], [-0.2, 1, 0], 0.66, 0.34, 0.22, speck);
// the round patch on each side of the head: a lime swelling, a black disc, an eye
const sideAt = [-2.3, 23.8, -7], sideN = [-0.85, 0.1, -0.52];
onHead('lobe_l', sideAt, sideN, 0, 3.4, 3.2, 0.3, skin, { T: 2 }); onHead('patch_l', sideAt, sideN, 0, 2.7, 2.5, 0.4, black); onHead('eye_b_l', sideAt, sideN, 8, 1.3, 0.9, 0.48, eye);
// two thin hooks under the chin
m.taper('pincer_l', 'head', [[-0.2, 18.2, -6.4], [-0.5, 17.6, -6.5], [-0.46, 17.1, -6.6], [-0.18, 16.75, -6.6]], 0.36, 0.2, black, { parts: 4 });
// the feelers: as thin as a hair
m.taper('feeler_l', 'head', [[-0.7, 24.3, -6.8], [-2.6, 25.9, -8.4], [-4.6, 26.3, -9.3], [-7.4, 25.4, -10.4]], 0.36, 0.18, black, { parts: 8 });
m.taper('feeler_r', 'head', [[0.6, 24.4, -6.6], [0.7, 27.4, -8.4], [0, 30, -10.2], [-1, 32, -13]], 0.36, 0.18, black, { parts: 8 });

// ---- arms: shoulder at the side of the chest, elbow up in front, hands together
m.joint('arm_l', 'body', [-2, 15.8, 3.8]);
globe('arm_l_ball', 'arm_l', [-2, 15.8, 3.8], [0.7, 0.95, 0.95], armMat);
m.taper('arm_l_up', 'arm_l', [[-2.3, 15.8, 3.6], [-2.1, 18, -3.2]], 1.1, 0.9, armMat, { parts: 3 });
m.taper('arm_l_fore', 'arm_l', [[-2.1, 18.2, -3.1], [-1, 13.1, -2.2]], 0.9, 0.7, armMat, { parts: 2 });
m.tilt('arm_l_wrist', 'arm_l', [-1, 13, -2.2], [2, 2, 2], [20, 0, 20], armMat, { inflate: -0.3 });
m.taper('arm_l_hand', 'arm_l', [[-0.9, 12.8, -2.2], [-0.7, 11.6, -1.6], [-0.5, 11, -0.2]], [1.1, 1.5], [0.8, 0.8], armMat, { parts: 3 });

// ---- legs: a thigh that thins out evenly from hip to knee, a shin like a stick with a row of slanting bristles outside
m.joint('leg_l', 'body', [-2.4, 4.8, 0.6]);
tube('leg_l_thigh', 'leg_l', [[[-1.6, 4.4, 0.5], 0.9], [[-3.4, 6, 0.7], 1.5], [[-6.8, 8.9, 1], 1.25], [[-11.2, 12.9, 1.6], 0.7]], thigh);
globe('leg_l_knee', 'leg_l', [-11.4, 12.85, 1.5], [0.95, 1.15, 0.95], limb);
const shin = [[-11.7, 12.6, 1.4], [-12.6, 7, -0.4], [-13.6, 0.9, -2.2]];
m.taper('leg_l_shin', 'leg_l', shin, 1.05, 0.85, limb, { parts: 4 });
for (let i = 0; i < 9; i++) { const t = (i + 1.6) / 11, p = [-11.95 - 1.8 * t, 12.6 - 11.7 * t, 1.4 - 3.6 * t]; m.bar('leg_l_saw' + i, 'leg_l', p, add(p, [-1.1, -0.95, 0]), [1, 1], thorn, { inflate: -0.3 }); }
m.bar('leg_l_foot', 'leg_l', [-12.8, 0.6, -2], [-17.4, 0.5, -2.6], [1, 2], limb, { ref: [0, 0, 1] });
for (let i = 0; i < 5; i++) m.tilt('leg_l_toe' + i, 'leg_l', [-13.4 - i * 1.02, 0.95 - i * 0.09, -2.05 - i * 0.13], [1, 1, 2], [0, 7, 0], limb, { inflate: 0.12 - i * 0.03 });

m.mirror(/^(wing_\w+_l|(mask|eye|spark|lobe|patch|eye_b|pincer)_l(_\w+)?|dot_l|arm_l|leg_l)$/);

// the head sits a little lower and further back than its points above say
const onNeck = b => b && !/^feeler/.test(b.name) && (b.name === 'head' || onNeck(m.bones.find(x => x.name === b.parent)));
for (const b of m.bones.filter(onNeck)) for (const v of [b.pivot, ...b.cubes.map(c => c.from)]) { v[1] -= 0.5; v[2] += 0.8; }

module.exports = { thieving_hopper: m.done() };
