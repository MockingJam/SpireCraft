// Parafright (Act 2, Hive, the Obscura's illusion) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 31 px tall,
// 33 px wide:
//   * a see-through, softly shining cyan ghost: a fat tentacle curled into a closed ring, 24 px across and 28 high, with a
//     small round hole (8 x 10 px) a little left of and below its middle;
//   * over the left side of the ring the open end of the tentacle: a pad drawn out into points - up, down, a long one
//     to the right that ends on the upper edge of the hole;
//   * thin glowing outlines round everything: ring, hole, pad, fins;
//   * seven oval suckers on the pad, each an outline with a shining kidney-shaped slit (the biggest has two);
//   * six thin ghost arms growing out of the ring, each a round shoulder, a bend and a pointed hand;
//   * the tail fin, spreading over the ring at the top right, drawn out into two lobes.
// The body is a hollow shell of single sheets, so that it stays see-through. Only the outlines and slits glow (the glow layer
// of the game is opaque). The art shows it from the front: s = x + 16.5. The numbers are pixels of the art, the model is built
// K times as large, so that the thin lines stay thin. Bones the animation moves (generic, it hovers): body, head (the pad), tent_0..5.
const { model, solid, mottle3, clamp, norm, basis, sub, add, scl, dot, cross, len } = require('../sculpt');

const K = 1.5, P = (s, y, z) => [(s - 16.5) * K, y * K, z * K], S = p => p[0] / K + 16.5, Y = p => p[1] / K;
const blob = (color, s, y, r, amount) => p => { const t = clamp(1.3 - Math.hypot(S(p) - s, Y(p) - y) / r) * amount; return t > 0.02 ? { color, t } : 0; };
// ring: outer and inner outline (they do not share their centre)
const OUT = { s: 22.1, y: 14, a: 13.8, b: 15.1 }, HOLE = { s: 20.9, y: 13.1, a: 4.4, b: 5.2 };
const rel = (o, s, y, grow = 0) => Math.hypot((s - o.s) / (o.a + grow), (y - o.y) / (o.b + grow));
const tint = [mottle3(0.6, 12, 2), blob('#58b2e2', 29, 21, 9, 0.55), blob('#58aee0', 29, 11.5, 4, 0.4), blob('#84a9b4', 14, 24, 7, 0.55), blob('#7d9ca2', HOLE.s, HOLE.y, 8, 0.8),
  // the game lights what looks up: the top of the ring and the lower lip of the hole are painted darker against that
  p => { const s = S(p), y = Y(p), a = clamp((rel(OUT, s, y) - 0.72) / 0.1) * clamp((y - OUT.y) / OUT.b * 1.6 - 0.4), b = clamp((1.42 - rel(HOLE, s, y)) / 0.2) * clamp((HOLE.y - y) / HOLE.b * 1.6 - 0.2), t = Math.max(a, b) * 0.75; return t > 0.02 ? { color: '#3f8fa2', t } : 0; }];
const sheetM = (ramp, alpha, paint) => solid(ramp, { y: [0, 31 * K], grad: 0.3, start: 1, alpha, paint });
const ghost = sheetM(['#74d8ea', '#66cce2', '#5ec0da'], 150, tint), finM = sheetM(['#8ad8d8', '#7acaca', '#6ebec4'], 105, mottle3(0.6, 8));
const padM = sheetM(['#72ecf8', '#62e0ee', '#56d2e4'], 175, [mottle3(0.5, 10, 4), blob('#5ae4f0', 12, 16.5, 4, 0.6),
  // the roof of the pad: its upper slope catches more light, its lower one less: evened out here
  p => { const s = S(p), y = Y(p), h = Math.min(...ROOF.map(q => high(q, s, y))); return h < high(ROOF[4], s, y) + 0.01 && h > high(ROOF[4], s, y) - 0.01 ? { color: '#4db4c0', t: 0.5 } : h > high(ROOF[3], s, y) - 0.01 ? { color: '#94fbff', t: 0.25 } : 0; }]), backM = sheetM(['#66d6e2', '#58cad8', '#4ebdd0'], 90, mottle3(0.5, 10, 4)), tubeM = sheetM(['#6ce2ee', '#5ed4e4', '#52c6da'], 130, mottle3(0.5, 8, 4));
const armM = sheetM(['#66e0ea', '#5cd6e2', '#54ccda'], 150, []), paleArm = sheetM(['#86d2d2', '#7cc8ca', '#72bec4'], 95, []);
const glowOf = c => solid([c, c], { y: [0, 60], glow: true });
const lineM = glowOf('#66d0d0'), padLine = glowOf('#6cdedc'), slit = glowOf('#70eae8'), armLine = glowOf('#62dcdf'), paleLine = glowOf('#74bfc2');

const m = model();
m.joint('body', null, [4.5 * K, 14 * K, 0]);
/** A line w pixels thick (fractions too) from a to b, both points on the finished model. */
const line = (name, parent, a, b, w, mat) => {
  const l = len(sub(b, a)), W = Math.ceil(w), g = (w - W) / 2, n = Math.max(1, Math.round(l + w * 0.6 - 2 * g)), e = m._add(name, parent, a, basis(sub(b, a), [0, 0, 1]));
  m._put(e, [-W / 2, (l - n) / 2, -W / 2], [W, n, W], mat, g ? { inflate: g } : {});
};
/** Lines along a row of points [s, y] at the depth z (a number or a function of s, y). */
const trace = (name, parent, pts, z, w, mat, closed = true) => { const q = pts.map(([s, y]) => P(s, y, typeof z === 'function' ? z(s, y) : z)); q.forEach((a, i) => { if (closed || i + 1 < q.length) line(name + i, parent, a, q[(i + 1) % q.length], w, mat); }); };
/** One flat sheet (a single face): corner O, its two directions u and v, its size and which points (in pixels along u and v) it covers. */
function flat(name, parent, O, u, v, [w, h], mat, inside, from = 0) {
  const W = Math.max(1, Math.ceil(w)), H = Math.max(1, Math.ceil(h)), z = cross(u, v), e = m._add(name, parent, O, [0, 1, 2].map(i => [u[i], v[i], z[i]]));
  m._put(e, [from, 0, 0], [W, H, 0], mat, { mask: (f, x, y) => f === 'north' && inside(x + 0.5 + from, H - y - 0.5) });   // a sheet has two faces in the same place: keep one, or it is drawn twice
}
/** A sheet over the rectangle [s0, s1] x [y0, y1] of the art, at the depth z(s, y) (sloping along s or along y), where inside(s, y). */
const sheet = (name, parent, [s0, s1], [y0, y1], z, mat, inside) => {
  const O = P(s0, y0, z(s0, y0)), a = sub(P(s1, y0, z(s1, y0)), O), b = sub(P(s0, y1, z(s0, y1)), O), l = len(a), h = len(b);
  flat(name, parent, O, norm(a), norm(b), [l, h], mat, (x, y) => inside(s0 + (s1 - s0) * x / l, y0 + (y1 - y0) * y / h));
};
/** A sheet between two edges a-b and d-c (four points); it is drawn on the side that looks along `out`. */
const quad = (name, parent, a, b, c, d, mat, out) => {
  const facing = () => { const u = norm(sub(b, a)), w = sub(scl(add(c, d), 0.5), scl(add(a, b), 0.5)), v = norm(sub(w, scl(u, dot(w, u)))); return [u, v]; };
  let [u, v] = facing(); if (dot(cross(u, v), out) > 0) { [a, b, c, d] = [b, a, d, c]; [u, v] = facing(); }
  const at = p => [dot(sub(p, a), u), dot(sub(p, a), v)], q = [a, b, c, d].map(at), lo = Math.floor(Math.min(...q.map(t => t[0]))), hi = Math.max(...q.map(t => t[0])), h = Math.max(q[2][1], q[3][1]);
  flat(name, parent, a, u, v, [hi - lo + 2, h], mat, (x, y) => { const t = clamp(y / h), l = q[3][0] * t, r = q[1][0] + (q[2][0] - q[1][0]) * t; return x >= l - 0.5 && x < r + 0.5; }, lo - 1);
};
/** A sheet in the plane z = c + a * s + b * y (any slope), over the rectangle [s0, s1] x [y0, y1], where inside(s, y). */
const patch = (name, parent, [a, b, c], [s0, s1], [y0, y1], mat, inside) => {
  const u = norm([1, 0, a]), v = cross(norm([-a, -b, 1]), u), O = P(s0, y0, c + a * s0 + b * y0), q = [[s0, y0], [s1, y0], [s0, y1], [s1, y1]].map(([s, y]) => { const d = sub(P(s, y, c + a * s + b * y), O); return [dot(d, u), dot(d, v)]; });
  const [x0, x1, h0, h1] = [Math.min(...q.map(t => t[0])), Math.max(...q.map(t => t[0])), Math.min(...q.map(t => t[1])), Math.max(...q.map(t => t[1]))], O2 = add(O, add(scl(u, x0), scl(v, h0)));
  flat(name, parent, O2, u, v, [x1 - x0, h1 - h0], mat, (x, y) => { const t = add(O2, add(scl(u, x), scl(v, y))); return inside(S(t), Y(t)); });
};
const N = 20, NH = 12;
/** n directions round an ellipse whose points lie at even distances. */
const angles = (o, n) => { const d = [0]; for (let i = 1; i < 721; i++) { const p = g => [Math.cos(g) * o.a, Math.sin(g) * o.b], [a, b] = [p((i - 1) * Math.PI / 360), p(i * Math.PI / 360)]; d.push(d[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); } return Array.from({ length: n }, (_, k) => d.findIndex(v => v >= d[720] * k / n - 1e-6) * Math.PI / 360); };
const round = (o, grow, n) => angles(o, n).map(g => [o.s + Math.cos(g) * (o.a + grow), o.y + Math.sin(g) * (o.b + grow)]);

// ---------------------------------------------------------------- the ring: a hollow tube, wall, slopes and a narrow flat front and back
const DEEP = 4.5, IN = -3.4, UP = 1.7;
const band = (name, o, n, [g0, z0], [g1, z1], side) => { const A = round(o, g0, n), B = round(o, g1, n); A.forEach((a, i) => { const j = (i + 1) % n, c = norm([(a[0] + A[j][0]) / 2 - o.s, (a[1] + A[j][1]) / 2 - o.y, 0]); quad(name + i, 'body', P(...a, z0), P(...A[j], z0), P(...B[j], z1), P(...B[i], z1), ghost, [c[0] * side, c[1] * side, Math.sign(z0 + z1) * 0.8]); }); };
band('wall', OUT, N, [0, -1.3], [0, 1.3], 1); band('throat', HOLE, NH, [0, -1.8], [0, 1.8], -1);
for (const [n, q] of [['f', -1], ['b', 1]]) {
  band('slope_' + n, OUT, N, [0, q * 1.3], [IN, q * DEEP], 1); band('mouth_' + n, HOLE, NH, [0, q * 1.8], [UP, q * DEEP], -1);
  sheet('face_' + n, 'body', [7.5, 36], [-1, 30], () => q * DEEP, ghost, (s, y) => rel(OUT, s, y, IN + 0.35) < 1 && rel(HOLE, s, y, UP - 0.35) > 1);
}
trace('edge', 'body', round(OUT, 0.05, N), 0, 0.9, lineM); trace('hole', 'body', round(HOLE, 0.15, NH), -2.1, 0.8, lineM);

// ---------------------------------------------------------------- the open end of the tentacle: the pad, bulging forward in the middle
m.joint('head', 'body', P(9, 16, -3));
const outline = [[3.8, 30.4], [6.3, 30], [8.3, 28.6], [9.6, 26.4], [10, 24], [10.8, 21.6], [12, 19.6], [13.9, 18.5], [16.4, 18], [19.2, 17.9], [15.7, 16.3], [13, 14.2], [10.9, 11.8], [9.3, 8.8], [8.7, 5.4], [8.5, 1.4], [6.4, 2.8], [3.2, 5.4], [0.7, 8.3], [-0.9, 11.2], [-1.3, 15], [-1, 18.8], [0.5, 21.6], [3, 24.2], [4, 26.4], [4.3, 28.6]].map(([s, y]) => [s, y > 24 ? 24 + (y - 24) * 1.4 : y]);
const inside = pts => (s, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [d, e] = pts[j]; if ((b > y) !== (e > y) && s < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
// the front is a low hip roof of flat sheets: it rises from the left edge, from both long points and from the right-hand point
const onPad = inside(outline), BASE = -4.5, TOP = 3.2;
const ROOF = [[TOP / 5, 0, -BASE + 0.1], [0, 0, -BASE + TOP], [-TOP * 0.42, 0, -BASE + TOP + 8 * TOP * 0.42], [0, TOP / 11, -BASE - 1.4 * TOP / 11 + 0.15], [0, -TOP / 9.5, -BASE + 32.8 * TOP / 9.5 + 0.15]], low = -BASE + 0.55;
const high = ([a, b, c], s, y) => a * s + b * y + c, padZ = (s, y) => -Math.max(low - 0.45, s > 9 ? low : 0, Math.min(...ROOF.map(q => high(q, s, y))));
ROOF.forEach((q, i) => patch('pad_' + i, 'head', q.map(v => -v), [-2, 20], [1, 34], padM, (s, y) => { const h = high(q, s, y); return onPad(s, y) && h > (s > 9 ? low : low - 0.45) - 0.1 && ROOF.every(o => h < high(o, s, y) + 0.1); }));
sheet('pad_t', 'head', [9, 20], [10, 21], () => -low, padM, (s, y) => onPad(s, y) && Math.min(...ROOF.map(q => high(q, s, y))) < low + 0.1);
// the back sheet follows the outline a little further in, so that the shining rim covers its edge, and bulges backward
const edgeOff = (s, y) => Math.min(...outline.map(([a, b], i) => { const [c, d] = outline[(i + 1) % outline.length], t = clamp(((s - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); return Math.hypot(s - a - t * (c - a), y - b - t * (d - b)); })), onBack = (s, y) => onPad(s, y) && edgeOff(s, y) > 0.3, backZ = s => (s < 6 ? BASE + (s + 1) / 7 : BASE + 1 - (s - 6) / 14);
sheet('pad_b', 'head', [-2, 6], [1, 34], s => BASE + (s + 1) / 7, backM, onBack); sheet('pad_c', 'head', [6, 20], [1, 34], s => BASE + 1 - (s - 6) / 14, backM, onBack);
trace('rim', 'head', outline, padZ, 0.7, padLine); trace('rimb', 'head', outline, backZ, 0.5, glowOf('#5fc6cc'));
// the tentacle goes on into the ring: a hollow tube that narrows, open inside
{
  const A = P(7.6, 16.2, -4.2), B = P(14, 16, -0.8), d = norm(sub(B, A)), e = norm(cross([0, 1, 0], d)), loop = (c, h, w) => Array.from({ length: 6 }, (_, i) => { const a = (i + 0.5) * Math.PI / 3; return add(c, add([0, Math.cos(a) * h * K, 0], scl(e, Math.sin(a) * w * K))); }), p = loop(A, 4.4, 2.2), q = loop(B, 2.6, 1.8), c = scl(add(A, B), 0.5);
  p.forEach((a, i) => { const j = (i + 1) % 6; quad('neck' + i, 'head', a, p[j], q[j], q[i], tubeM, sub(scl(add(add(a, p[j]), add(q[i], q[j])), 0.25), c)); });
}
// suckers: an oval outline and one bent slit (two in the largest): [centre s, y, width, height, lean, slits]; slits as rows of points from the centre
const cup = (i, s, y, w, h, tilt, n, slits, half) => {
  const g = tilt * Math.PI / 180, at = (u, v) => [s + u * Math.cos(g) + v * Math.sin(g), y - u * Math.sin(g) + v * Math.cos(g)], z = (q, w) => padZ(q, w) - 0.3;
  const ringP = Array.from({ length: n + 1 }, (_, k) => { const a = (half ? -90 : 0) + k * (half ? 180 : 360) / n; return at(Math.cos(a * Math.PI / 180) * w / 2, Math.sin(a * Math.PI / 180) * h / 2); });
  trace(`cup${i}_`, 'head', half ? ringP : ringP.slice(0, n), z, 0.55, padLine, !half);
  slits.forEach((q, k) => trace(`slit${i}_${k}_`, 'head', q.map(([u, v]) => at(u, v)), (t, w) => z(t, w) - 0.1, 1.2, slit, false));
};
cup(0, 6.9, 26.8, 3.4, 4.4, 8, 10, [[[-0.5, -1], [0.25, -0.2], [0.5, 1]]]);
cup(1, 4.2, 20.8, 2.3, 3, 14, 8, [[[-0.15, -0.55], [0.15, 0.55]]]);
cup(2, 8.1, 18.8, 4.3, 5.4, 38, 12, [[[-1.05, -0.9], [-0.75, 0.9]], [[0.45, -1.4], [0.95, -0.2], [0.7, 1.2]]]);
cup(3, 7.4, 13.2, 3.8, 4.4, 22, 10, [[[-0.4, -1], [0.25, -0.1], [0.35, 1]]]);
cup(4, 5.5, 8.5, 3.8, 5, -22, 10, [[[0.4, -1.2], [-0.2, 0], [-0.2, 1.2]]]);
cup(5, -0.4, 18.2, 2.8, 4.6, 0, 5, [[[0.45, -1], [0.45, 1]]], true); cup(6, -0.7, 11.4, 2.6, 2.8, 0, 5, [[[0.6, -0.35], [0.6, 0.35]]], true);

// ---------------------------------------------------------------- ghost arms: a round shoulder, a bend, a pointed hand; see-through with a thin outline
const ARMS = [[[23.2, 20.3], [24, 25], [20.4, 28.1], 0.95], [[31.8, 14.9], [33.6, 11.6], [33.4, 8.4], 0.95], [[21.6, 4], [18, 2], [17.2, 0.3], 0.95], [[18.4, 21.6], [15.6, 23.9], [12.6, 22.7], 0.75], [[26.2, 11.2], [23.8, 12.2], [21.4, 11.3], 0.7], [[16.4, 8.9], [14, 9.7], [12.1, 7.3], 0.7]];
/** The front of the tube at (s, y): flat in the middle, sloping back to the outer edge and into the hole. */
const tubeZ = (s, y) => { const o = (1 - rel(OUT, s, y)) * Math.hypot(s - OUT.s, y - OUT.y) / Math.max(0.01, rel(OUT, s, y)), h = (rel(HOLE, s, y) - 1) * 4.6; return -Math.min(1.3 + (DEEP - 1.3) * clamp(o / -IN), h < 0 ? 3.6 : 1.8 + (DEEP - 1.8) * clamp(0.5 + h / UP)); };
ARMS.forEach(([a, b, c, h], i) => {
  const dir = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, side = (p, d, w) => [p[0] - d[1] * w, p[1] + d[0] * w];
  const d0 = dir(a, b), d1 = dir(b, c), db = dir([0, 0], [d0[0] + d1[0], d0[1] + d1[1]]), R = h * 1.45, r = h * 0.85, back = t => { const g = Math.atan2(-d0[1], -d0[0]) + t; return [a[0] + Math.cos(g) * R, a[1] + Math.sin(g) * R]; };
  const poly = [side(a, d0, -h * 0.8).map((v, k) => v + d0[k] * h * 1.4), back(1.5), back(0.75), back(0), back(-0.75), back(-1.5), side(a, d0, h * 0.8).map((v, k) => v + d0[k] * h * 1.4), side(b, db, r * 1.05), c, side(b, db, -r * 1.05)], bold = i < 3;
  // the arm lies on the tube: a flat sheet through shoulder, bend and hand
  const [za, zb, zc] = [a, b, c].map(q => tubeZ(...q)), D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), lim = v => Math.max(-0.5, Math.min(0.5, v)), sa = lim(((zb - za) * (c[1] - a[1]) - (zc - za) * (b[1] - a[1])) / D), sb = lim(((zc - za) * (b[0] - a[0]) - (zb - za) * (c[0] - a[0])) / D);
  const base = Math.min(...[[a, za], [b, zb], [c, zc]].map(([q, z]) => z - sa * q[0] - sb * q[1])) - 0.25, z = (s, y) => base + sa * s + sb * y;
  m.joint('tent_' + i, 'body', P(...a, za));
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  patch('arm' + i, 'tent_' + i, [sa, sb, base], [Math.min(...xs), Math.max(...xs)], [Math.min(...ys), Math.max(...ys)], bold ? armM : paleArm, inside(poly));
  trace(`arm${i}_`, 'tent_' + i, poly, z, 0.6, bold ? armLine : paleLine);
});

// ---------------------------------------------------------------- the tail fin at the top right: its two lobes lie on the front of the ring, the rest leans back over it; a paler one behind
const fin = [[17.6, 26.5], [19.3, 27.8], [22, 28.5], [23.8, 30], [26.7, 30.8], [30, 30.4], [33, 30.8], [32.9, 27.8], [31.9, 25.6], [30.1, 23.4], [28.5, 22], [26.3, 21.4], [27.2, 22.8], [28.1, 24.4], [27.6, 25.5], [24.9, 25.7], [20.7, 25.4]].map(([s, y]) => [17.9 + (s - 17.6) * 1.12, 0.3 + (y > 25 ? 25 + (y - 25) * 1.28 : y)]), onFin = inside(fin);
const lean = (s, y) => -5 + Math.max(0, y - 25) * 0.7;
sheet('fin_a', 'body', [17, 35.8], [21, 25], lean, finM, onFin); sheet('fin_b', 'body', [17, 35.8], [25, 33.4], lean, finM, onFin);
trace('fin_r', 'body', fin, lean, 0.8, lineM);
const veil = [[14.2, 27.2], [15.8, 29.8], [17.6, 31.3], [19.4, 32.6], [24, 31.6], [22, 28.4], [17, 26.6]], onVeil = inside(veil);
sheet('veil', 'body', [14, 24], [26, 33], () => 0.6, finM, onVeil);
trace('veil_r', 'body', veil.slice(0, 5), 0.6, 0.8, lineM, false);

module.exports = { parafright: m.done({ render: 'translucent' }) };
