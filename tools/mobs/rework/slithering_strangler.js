// Slithering Strangler (Act 1, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 27 px tall, 21 px long
// (it is seen from yaw -60, pitch 6: the far and near tips of the hood and of the frill pair up from there):
//   * a round red-brown vine snake, 5 px thick, standing up in a J: the neck rises straight from the front of the coil;
//   * the head is an eyeless grey bone hood: one long hooked beak curving down in front to a point, smooth cheek plates, a pair of short
//     horns, and a pair of very long blades sweeping out, back and up;
//   * a webbed pink-brown frill on both sides of the neck, cobra-like, hung from the long blades: wide points on each side,
//     getting smaller downward, the inside dark next to the neck;
//   * the body runs along the ground, turns back over itself in a second, inner loop, then the thin tail rises behind and curls
//     forward over the coil, ending in a grey claw; a clear gap between the neck and that loop;
//   * grey cone thorns all over it (18 to be seen in the art, three more on the far side).
// Bones the animation moves: body, seg_1, seg_2, seg_3 (neck), head, jaw, tail, tail_1.
const { model, solid, fade3, mottle3, spot3, add, sub, scl, dot, cross, norm, len } = require('../sculpt');

const skin = ['#a83c22', '#99341e', '#862d1b', '#702518', '#581d14'];
const vine = solid(skin, { y: [0, 21], grad: 1.0, start: 0.6, paint: [mottle3(0.7, 4, 3), spot3('#5a1c12', { cell: 4, r: 0.8, seed: 5, amount: 0.6, chance: 0.5 })] });
const tailM = solid(['#8c3320', '#7a2a19', '#622217', '#4e1b13'], { y: [3, 14], grad: 1.2, start: 0.6, paint: [mottle3(0.6, 4, 7), fade3('#581d13', { at: p => p[1], from: 6, to: 11, amount: 0.7 })] });
const bone = solid(['#b2b2aa', '#9f9f97', '#8a8a84', '#73726d'], { y: [16, 27], grad: 1.8, start: 0.4, paint: [mottle3(0.5, 4, 9)] });
const blade = solid(['#a6a69e', '#92928b', '#7d7c76'], { y: [18, 27], grad: 1.4, start: 0.4, paint: [mottle3(0.4, 4, 4)] });
const thorn = solid(['#c0c0b8', '#b0b0a8', '#a0a099'], { y: [0, 20], grad: 0.6, start: 0.3 });
const claw = solid(['#b4b4ac', '#9c9c95', '#84837e'], { y: [9, 15], grad: 1.6 });
const gullet = solid(['#55201a', '#411812', '#30100c'], { y: [17, 22] });

const m = model();
/** A round body through a row of points: four flat bars per piece make an octagon, so that no groove runs along it. */
const eight = (name, parent, pts, make) => {
  const d = norm(sub(pts[1], pts[0])), r = Math.abs(d[1]) > 0.75 ? [0, 0, 1] : [0, 1, 0], z = norm(sub(r, scl(d, dot(r, d)))), x = cross(d, z), q = norm(add(z, x));
  for (const [s, a, b, ref] of [['', 1, 0.414, z], ['b', 0.414, 1, z], ['c', 1, 0.414, q], ['d', 0.414, 1, q]]) make(name + s, a, b, ref);
};
const tube = (name, parent, a, b, w, mat) => eight(name, parent, [a, b], (n, p, q, ref) => m.bar(n, parent, a, b, [p < 1 ? 2 : w, q < 1 ? 2 : w], mat, { ref, over: 0.3 }));
const rod = (name, parent, pts, w0, w1, mat, parts) => eight(name, parent, pts, (n, p, q, ref) => m.taper(n, parent, pts, [w0 * p, w0 * q], [w1 * p, w1 * q], mat, { ref, parts }));
/**
 * A wedge without a single step, for horns, beaks and limbs: from one cross-section [across, deep] to the next, no less than half
 * as big, four bars run along the four edges and lie on top of each other at the thin end, so that their own sides are the outline.
 */
const loft = (name, parent, pts, ws, mat, ref) => {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [w0, d0] = ws[i], [w1, d1] = ws[i + 1], y = norm(sub(pts[i + 1], pts[i])), r = typeof ref === 'function' ? ref(y) : ref, z = norm(sub(r, scl(y, dot(r, y)))), x = cross(y, z);
    const bw = Math.max(Math.min(w0, w1), Math.max(w0, w1) / 2), bd = Math.max(Math.min(d0, d1), Math.max(d0, d1) / 2), W = Math.max(1, Math.ceil(bw - 0.05)), D = Math.max(1, Math.ceil(bd - 0.05)), g = Math.max(-0.42, (bw - W) / 2, (bd - D) / 2);
    const off = (v, s) => Math.max(0, (v - s - 2 * g) / 2), u = [off(w0, W), off(w1, W)], v = [off(d0, D), off(d1, D)], both = q => (Math.max(...q) < 0.1 ? [0] : [-1, 1]), l = len(sub(pts[i + 1], pts[i])), o = (Math.max(1, Math.round(l + 0.45 - 2 * g)) - l) / 2;
    let n = 0;
    for (const a of both(u)) for (const b of both(v)) m.bar(name + '_' + i + 'abcd'[n++], parent, add(pts[i], add(scl(x, a * u[0]), scl(z, b * v[0]))), add(pts[i + 1], add(scl(x, a * u[1]), scl(z, b * v[1]))), [W, D], mat, { ref: z, over: o, inflate: +g.toFixed(3) });
  }
};
// the picture: R = right, N = toward the viewer; P(u, y, n) = the point u to the right in the art, y high, n nearer than the middle
const R = [0.5, 0, 0.866], N = [0.866, 0, -0.5], P = (u, y, n) => [0.5 * (u - 9) + 0.866 * n, y, 0.866 * (u - 9) - 0.5 * n];
let k = 0;
// a cone, out of the middle c of the body whose skin is r away
// four thin poles stand in a square in the skin and lean together to one point, a short core closes the foot between them
const spike = (parent, c, r, right, up, near, long = 2.1, w = 2.1) => {
  const d = norm(add(add(scl(R, right), [0, up, 0]), scl(N, near))), e = norm(cross(d, Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])), f = cross(d, e), n = 'thorn' + k++, o = (w - 0.7) / 2;
  const at = (l, a, b) => add(add(c, scl(d, l)), add(scl(e, a * o), scl(f, b * o)));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => m.bar(n + 'abcd'[i], parent, at(r - 0.6, a, b), at(r + long, 0, 0), [1, 1], thorn, { ref: f, inflate: -0.15, over: 0.1 }));
  m.bar(n, parent, at(r - 0.6, 0, 0), at(r + long * 0.4, 0, 0), [1, 1], thorn, { ref: f, inflate: 0.2, over: -0.2 });
};

m.joint('body', null, [0, 3, 0]);
const coil = [[0, 6.4, -4.1], P(5.9, 3.7, 2.5), P(8, 2.6, 3.9), P(11.4, 2.5, 4.8), P(14.8, 2.5, 4), P(17, 2.7, 1.6), P(17.1, 3.6, -1.2), P(15.2, 4.9, -2.4), P(13.1, 5.6, -2.8)];
rod('coil', 'body', coil.slice(0, 7), 5, 4.8, vine, 9);
rod('loop', 'body', coil.slice(5), 4.8, 4, vine, 5);

// the neck, straight up out of the coil, leaning back a little at the top
m.joint('seg_1', 'body', [0, 6, -4.1]);
tube('neck_a', 'seg_1', [0, 5.4, -4.2], [0, 10.4, -3.7], 5, vine);
m.joint('seg_2', 'seg_1', [0, 10, -3.7]);
tube('neck_b', 'seg_2', [0, 9.8, -3.75], [0, 14.8, -2.9], 5, vine);
m.joint('seg_3', 'seg_2', [0, 14.4, -2.9]);
tube('neck_c', 'seg_3', [0, 14.2, -3], [0, 20.4, -2.3], 5, vine);
// thorns of the neck: height, right, up, toward the viewer
for (const [seg, y, z, a, b, c] of [['seg_1', 7.2, -4, 0.75, -0.1, 0.6], ['seg_1', 8.8, -3.9, -0.9, -0.15, 0.4], ['seg_1', 5.6, -4.1, -1, 0, -0.1], ['seg_2', 12.1, -3.4, -1, 0, -0.1], ['seg_2', 12.2, -3.4, 0.15, -0.35, 0.9],
  ['seg_2', 11.8, -3.5, 1, -0.3, 0.1], ['seg_3', 15.9, -2.8, -0.55, 0.05, 0.8], ['seg_3', 16.8, -2.7, 0.75, -0.35, 0.6], ['seg_2', 13.4, -3.2, 0, 0.1, -1], ['seg_1', 8.4, -3.9, 0.2, 0.1, -1]]) spike(seg, [0, y, z], 2.4, a, b, c);
// thorns of the coil: piece, how far along it, right, up, toward the viewer
for (const [i, t, a, b, c, r] of [[1, 0.1, -0.5, -0.2, 0.85, 2.4], [1, 0.9, -0.3, -0.45, 0.75, 2.4], [3, 0, 0.1, -0.4, 0.85, 2.4], [3, 0.9, 0.45, 0.05, 0.9, 2.4], [4, 0.9, 0.7, -0.3, 0.65, 2.4], [5, 0.3, 0.35, 0.75, 0.55, 2.4], [6, 0.2, 0.85, 0.1, -0.5, 2.3], [7, 0.9, -0.55, 0.75, 0.35, 1.9]]) spike('body', add(coil[i], scl(sub(coil[i + 1], coil[i]), t)), r, a, b, c);

// the tail: turns round once more behind, rises and curls forward, a claw at its tip
const tl = [coil[8], P(12.7, 5.9, -4.4), P(13.9, 6.1, -6), P(16.4, 6.4, -6.5), P(18.8, 7.7, -6.1), P(20, 9.9, -5.4), P(19.4, 12.2, -4.7), P(17.2, 13.4, -4)];
m.joint('tail', 'body', tl[0]);
rod('tl', 'tail', tl.slice(0, 4), 4, 3.7, tailM, 4);
m.joint('tail_1', 'tail', tl[3]);
rod('tu', 'tail_1', tl.slice(3), 3.7, 1.3, tailM, 6);
m.taper('claw', 'tail_1', [P(17.6, 13.3, -4.1), P(15.6, 13.3, -3.7), P(14, 12.3, -3.4), P(13.2, 10.8, -3.2)], [1.7, 1.9], 0.2, claw, { parts: 7, ease: 1.4 });
spike('tail', tl[2], 1.9, 0, 1, -0.3, 2, 1.8); spike('tail_1', tl[5], 1.1, -1, 0.35, 0.2, 1.8, 1.6); spike('tail_1', tl[6], 0.9, -0.1, 1, 0, 1.8, 1.6);

// the hood: everything in it is a long wedge that thins out to a point; [across, deep]
m.joint('head', 'seg_3', [0, 19.4, -2.3]);
const UP = [0, 1, 0];
m.ball('crown', 'head', [0, 21.5, -2.7], [6, 5, 7], bone, { cut: 2 });
m.box('head', [-2.5, 19.2, -4.8], [5, 2, 4], gullet);
// the beak stands on its edge, so that a keel runs along its top and two smooth faces fall away from it
const beak = [[0, 21, -4], [0, 20.9, -6.9], [0, 19.8, -8.8], [0, 17.6, -9.9], [0, 15.3, -10.4]], KEEL = y => add([1, 0, 0], norm(cross([1, 0, 0], y)));
loft('beak', 'head', beak, [4.2, 3.6, 2.5, 1.4, 0.7].map(w => [w, w]), bone, KEEL);
// one plate on each side, from under the blade forward to the beak, its lower edge one line that ends in a point behind
loft('cheek_l', 'head', [[-3.3, 20.4, -1.4], [-1, 19.3, -8]], [[1.8, 4.4], [1, 2.2]], bone, UP);
loft('blade_l', 'head', [[-1, 21.2, -4.1], [-5.8, 22.5, -0.9], [-9.4, 24.1, 0.8], [-12.6, 26, 2.2]], [[1.8, 4.4], [1.4, 2.4], [0.9, 1.2], [0.5, 0.6]], blade, UP);
loft('horn_l', 'head', [[-1.4, 22.8, -5.6], [-3.4, 24, -2.6], [-6.3, 25.5, 0.4]], [[2.2, 2.6], [1.1, 1.5], [0.55, 0.75]], bone, UP);
m.joint('jaw', 'head', [0, 19.6, -4]);
m.bar('jaw_a', 'jaw', [0, 19.6, -3.4], [0, 19.2, -6.2], [2, 2], gullet);

// the frill: one cut-out on each side, s = distance from the neck, y = height. Its slanting edges are straight rods that cover
// the stairs of the cut-out
const edge = [[11.8, 25], [10, 22.3], [9, 20.4], [9, 19], [10, 18.2], [13, 17.4], [8.6, 14.9], [7.6, 13.6], [9.1, 12.4], [6.2, 10.9], [6, 9.7], [3.8, 8.9], [2.4, 7.4]];
const outline = [[0, 7], [0, 22], [5, 22.6], ...edge], sides = edge.slice(1).map((p, i) => [edge[i], p]);
const inside = (x, y) => { let c = false; for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) { const [a, b] = outline[i], [d, e] = outline[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const away = (x, y, [a, b], [d, e]) => { const L = (d - a) ** 2 + (e - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (d - a) + (y - b) * (e - b)) / L)); return Math.hypot(x - a - t * (d - a), y - b - t * (e - b)); };
const h = norm([-0.968, 0, 0.25]), at = (s, y) => add([0, y, -3.9 + (y - 9) * 0.16], scl(h, s)), FACE = [-0.25, 0, -0.968];
// the skin near the neck lies in the shade, most of all under the hood; a paler streak runs out to each point
const streak = p => { const s = Math.hypot(p[0], p[2] + 3.9 - (p[1] - 9) * 0.16), d = Math.min(...[[[4.5, 18.5], [11.8, 25]], [[3.5, 15.5], [13, 17.4]], [[3, 11], [9.1, 12.4]]].map(([a, b]) => away(s, p[1], a, b))); return d < 1.3 ? { color: '#b98474', t: 0.6 * (1 - d / 1.3) } : 0; };
const web = solid(['#aa7462', '#9c6756', '#8d5a4a', '#7f5042'], { y: [7, 27], grad: 1.2, start: 0.6, paint: [mottle3(0.4, 5, 2), streak,
  fade3('#46180f', { at: p => Math.hypot(p[0], p[2] + 2.8) - Math.max(0, p[1] - 14) * 0.42, from: 4.6, to: 2.9, amount: 0.95 })] });
m.card('frill_l', 'seg_3', at(6.5, 7), at(6.5, 27), 13, web, { face: FACE, mask: (u, v, w, H) => { const x = u + 0.5, y = 7 + (v + 0.5) * 20 / H; return inside(x, y) && sides.every(([a, b]) => away(x, y, a, b) > 0.02); } });
sides.forEach(([a, b], i) => m.bar('hem_l' + i, 'seg_3', at(...a), at(...b), [1, 1], web, { ref: FACE, inflate: -0.15, over: 0.2 }));
m.mirror(/^(cheek_l|blade_l|horn_l|frill_l|hem_l\d+)(_\d[a-d])?$/, s => s.replace(/_l/, '_r'));

module.exports = { slithering_strangler: m.done() };
