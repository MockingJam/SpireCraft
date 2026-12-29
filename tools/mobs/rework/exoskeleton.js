// Exoskeleton (Act 3, Hive) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 19 px tall, 20.6 px wide:
//   * an empty cockroach shell that stands bent forward on its hind legs: the body slants from the head (front, top) down to a
//     blunt tail between the hind thighs;
//   * a big glossy dark brown hood over head and shoulders, the highest part, with a greyish sheen on top and a pointed flap
//     behind; under it a small red-brown head that looks down, one round pale yellow eye on either side;
//   * the belly and the whole abdomen pale tan, crossed by thin dark brown rings; red-brown wing covers lie over the back and
//     stand off it at the end; two see-through brownish wings stick out from under them;
//   * two long front legs like arms, out from the shoulders, bent twice, ending in big toothed sickles that rest on the ground;
//     a tiny pair of hooked arms at the flank; hind legs with an almond-shaped olive thigh, a thin zigzag shin, a hooked foot;
//   * two long thin yellow-brown feelers curving forward and up.
// Bones the animation moves (SpireMobModel.exoskeleton): body, thorax, head, wing_l/r, leg_fore_l/r, leg_mid_l/r, leg_hind_l/r.
const { model, solid, mottle3, fade3, smooth, basis, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Like solid(), but faces that look down are lightened as far as they can be without losing their hue. */
function dye(ramp, { y, grad = 1, start = 0.3, paint = [], alpha }) {
  const C = ramp.map(rgb), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  return solid(ramp, { y, alpha, paint: (p, n) => {
    let step = start + grad * Math.max(0, Math.min(1, (y[1] - p[1]) / (y[1] - y[0])));
    const over = [];
    for (const f of [].concat(paint)) { const r = f(p, n); if (typeof r === 'number') step += r; else if (typeof r === 'string') over.push([rgb(r), 1]); else if (r) over.push([rgb(r.color), r.t ?? 1]); }
    const q = Math.max(0, Math.min(1, step / 4)) * (C.length - 1), i = Math.min(C.length - 2, Math.floor(q));
    let c = mix(C[i], C[i + 1], q - i);
    for (const [k, t] of over) c = mix(c, k, Math.max(0, Math.min(1, t)));
    const u = n[1], kit = (0.8 / (u >= 0 ? 0.62 + 0.38 * u : 0.62 + 0.22 * u)) ** 0.6, want = u >= 0 ? kit : (0.8 / (0.4 + 0.22 * Math.max(0, 1 + u / 0.6) ** 1.5)) ** 0.9;
    return hex(c.map(v => v * Math.min(want, 255 / Math.max(...c)) / kit));
  } });
}

// ---- building with fractions of a pixel: box sizes are whole, but a box may be shrunk or swollen by part of a pixel
const T3 = a => [0, 1, 2].map(i => a.map(r => r[i])), lerp = (a, b, t) => add(a, scl(sub(b, a), t)), half = (a, b) => lerp(a, b, 0.5);
/** A box of about [w, h, d] real pixels with its middle at C (front: the middle of its +z face); Q = its axes; care = how exact each side has to be. */
function bit(m, name, parent, C, Q, size, mat, { front, care = [1, 1, 0.3], ...extra } = {}) {
  let best = null;
  for (let g = -0.45; g <= 0.451; g += 0.025) {
    const s = size.map(v => Math.max(1, Math.round(v - 2 * g))), err = s.reduce((t, v, i) => t + care[i] * Math.abs(v + 2 * g - size[i]), Math.abs(g) * 0.02);
    if (!best || err < best.err) best = { err, s, g: +g.toFixed(3) };
  }
  const { s, g } = best, Z = T3(Q)[2];
  m._put(m._add(name, parent, front ? sub(C, scl(Z, s[2] / 2 + g)) : C, Q), scl(s, -0.5), s, mat, { ...extra, ...(g ? { inflate: g } : {}) });
  return name;
}
/**
 * A closed skin of flat panels through rings of points (the same number of points in each). A panel that tapers or leans is laid
 * as three: an upright one in the middle and one along each slanting edge, so that no edge has steps; a second skin right behind
 * the first, with its panels over the seams, keeps every seam closed. open: the rings are arcs. out: a side they all face.
 */
function skin(m, name, parent, rings, mat, { open, under = 0.3, step = 0.8, faces = ['south'], out, back = mat } = {}) {
  const N = rings[0].length, cut = { mask: f => faces.includes(f) };
  const lay = (nm, R, mt, tile) => {
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < (open ? R[0].length - 1 : N); j++) {
      const n1 = (j + 1) % R[0].length, a = R[i][j], b = R[i][n1], d = R[i + 1][j], c = R[i + 1][n1], lo = half(a, b), hi = half(d, c), la = len(sub(b, a)), lb = len(sub(c, d));
      if (la + lb < 0.2) continue;
      const X0 = norm(add(sub(b, a), sub(c, d))), run = sub(hi, lo); let Z = norm(cross(X0, run));
      const heart = scl([...R[i], ...R[i + 1]].reduce(add), 0.5 / R[0].length), way = out || sub(half(lo, hi), heart);
      let X = X0; if (dot(Z, way) < 0) { Z = scl(Z, -1); X = scl(X, -1); }
      const Y = cross(Z, X), h = dot(run, Y), lean = dot(run, X), id = `${nm}_${i}_${j}`, lay1 = (tag, C, u, w, l) => bit(m, id + tag, parent, C, T3([cross(u, Z), u, Z]), [w, l, 1], mt, { front: true, care: [1, 1, 0], ...cut });
      if (!tile || (Math.abs(la - lb) < step && Math.abs(lean) < step * 0.6)) { lay1('', half(lo, hi), Y, (tile ? half([la], [lb])[0] : Math.max(la, lb)) + 0.2, h + 0.3); continue; }
      // left and right end of the panel below (0) and above (1), along X
      const L = [-la / 2, lean - lb / 2], R1 = [la / 2, lean + lb / 2], l0 = Math.max(...L), r0 = Math.min(...R1), on = (x, y) => add(lo, add(scl(X, x), scl(Y, y)));
      if (r0 - l0 > 0.3) lay1('', on((l0 + r0) / 2, h / 2), Y, r0 - l0 + 0.1, h + 0.3);
      for (const [tag, E, s] of [['a', L, 1], ['b', R1, -1]]) {
        const dx = E[1] - E[0], l = Math.hypot(dx, h), w = Math.min(Math.abs(dx) * h / l + 0.3, Math.max(0.6, Math.min(la, lb) + 0.3)), u = scl(add(scl(X, dx), scl(Y, h)), 1 / l), v = cross(u, Z);
        if (Math.abs(dx) > 0.12) lay1(tag, add(on((E[0] + E[1]) / 2, h / 2), scl(v, s * (w / 2 - 0.08))), u, w, l + 0.1);
      }
    }
  };
  lay(name, rings, mat, true);
  if (under) lay(name + '_u', rings.map(r => { const c = scl(r.reduce(add), 1 / N), q = open ? [r[0], ...r.slice(1).map((p, j) => half(r[j], p)), r[N - 1]] : r.map((p, j) => half(p, r[(j + 1) % N])); return q.map(p => { const v = sub(c, p), l = len(v); return l < 0.5 ? p : add(p, scl(v, Math.min(0.4, under / l))); }); }), back, false);
}
/** A round or oval plate without pixel steps (an octagon of crossing strips): c = the middle of its face, look = where it faces, w across, h high, up = its long axis, deep = its thickness. */
function disc(m, name, parent, c, look, w, h, mat, { up, deep = 1.4, ...extra } = {}) {
  const z = norm(look), r = up || (Math.abs(z[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]), u = norm(sub(r, scl(z, dot(r, z)))), x = cross(u, z), d = Math.min(w, h), s = d * 0.4142, q = Math.abs(h - w) / 2, L = h >= w ? u : x, S = h >= w ? x : scl(u, -1);
  let k = 0;
  // every strip lies a hair lower than the one before: no two faces in one plane
  const put = (o, a, wd, ln) => { const c0 = Math.cos(a), s0 = Math.sin(a), Y = add(scl(L, c0), scl(S, s0)), X = cross(Y, z); bit(m, k ? `${name}_${k}` : name, parent, add(c, add(scl(L, o), scl(z, -0.025 * k))), T3([X, Y, z]), [wd, ln, deep], mat, { front: true, care: [0.8, 1, 0], ...extra }); k++; };
  put(0, 0, s, d + 2 * q); put(0, Math.PI / 2, s + 2 * q, d);
  for (const o of q > 0.15 ? [-q, q] : [0]) for (const a of [Math.PI / 4, -Math.PI / 4]) put(o, a, s, d);
  return name;
}
/** Points along a smooth curve through pts: t from 0 to 1 by length. */
function curve(pts, round = true) {
  const last = pts.length - 1, fine = [];
  for (let i = 0; i < last; i++) for (let j = 0; j < 16; j++) { const t = j / 16, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(last, i + 2)]]; fine.push([0, 1, 2].map(k => round && last > 1 ? 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) : b[k] + (c[k] - b[k]) * t)); }
  fine.push(pts[last]);
  const D = [0]; for (let i = 1; i < fine.length; i++) D.push(D[i - 1] + len(sub(fine[i], fine[i - 1])));
  return t => { const q = t * D[D.length - 1], i = Math.max(1, D.findIndex(v => v >= q - 1e-9)); return lerp(fine[i - 1], fine[i], (q - D[i - 1]) / Math.max(1e-9, D[i] - D[i - 1])); };
}
/** A smooth rod along a curve whose width may change in any way: width(t) = pixels or [across, deep]; deep is measured along ref. hollow: the ends of the pieces are not drawn, so that no line shows where one meets the next. */
function rod(m, name, parent, pts, width, mat, { parts = 8, ref, round = true, care = [1, 0.8, 0.8], hollow, ...extra } = {}) {
  const at = curve(pts, round), P = Array.from({ length: parts + 1 }, (_, i) => at(i / parts)), V = P.slice(1).map((p, i) => sub(p, P[i]));
  let z = ref;
  for (let i = 0; i < parts; i++) {
    const f = typeof width === 'function' ? width((i + 0.5) / parts) : width, [w, d] = Array.isArray(f) ? f : [f, f], Q = basis(V[i], z), [X] = T3(Q);
    if (!ref || i) z = ref || T3(Q)[2];
    const ease = (a, b) => { const c = Math.min(1, Math.max(-0.3, dot(norm(a), norm(b)))), in2 = Math.abs(dot(norm(sub(norm(a), norm(b))).map(v => v || 0), X)) > 0.5 ? w : d; return Math.min(2, in2 / 2 * Math.sqrt((1 - c) / (1 + c))) + 0.15; };
    const same = (a, b) => len(sub(norm(a), norm(b))) < 1e-6, lo = i ? (same(V[i], V[i - 1]) ? 0.15 : ease(V[i], V[i - 1])) : 0, hi = i + 1 < parts ? (same(V[i], V[i + 1]) ? 0.15 : ease(V[i], V[i + 1])) : 0, y = norm(V[i]);
    bit(m, i ? name + '_' + i : name, parent, add(half(P[i], P[i + 1]), scl(y, (hi - lo) / 2)), Q, [w, len(V[i]) + lo + hi, d], mat, { care, ...(hollow ? { mask: f => (f !== 'up' || i === parts - 1) && f !== 'down' } : {}), ...extra });
  }
  return name;
}
/** A flat straight leaf from a to b: width(t); its pieces meet edge to edge and never overlap, so that a see-through one shows no bands. Only one side is drawn (nothing is culled). */
function sheet(m, name, parent, a, b, width, look, mat, extra = {}) {
  const Y = norm(sub(b, a)), Z = norm(sub(look, scl(Y, dot(look, Y)))), Q = T3([cross(Y, Z), Y, Z]), L = len(sub(b, a));
  for (let s = 0, k = 0; s < L - 0.4; k++) {
    const w = Math.max(0.3, width(Math.min(1, (s + 0.7) / L))), W = Math.max(1, Math.ceil(w - 0.02)), g = +((w - W) / 2).toFixed(3), N = 2 + 2 * g < 1.1 ? 3 : 2, h = N + 2 * g, C = add(a, add(scl(Y, s + h / 2), scl(Z, -0.5 - g)));
    m._put(m._add(k ? name + '_' + k : name, parent, C, Q), [-W / 2, -N / 2, -0.5], [W, N, 1], mat, { mask: f => f === 'south', ...(g ? { inflate: g } : {}), ...extra });
    s += h;
  }
  return name;
}
/** A thin line of bars through points on a surface: [w, d] thick, d measured along ref (one direction, or i => direction). */
function line(m, name, parent, pts, [w, d], mat, ref, { closed, over = 0.2 } = {}) {
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], v = sub(b, a); if (len(v) < 0.05) continue; bit(m, `${name}_${i}`, parent, half(a, b), basis(v, typeof ref === 'function' ? ref(i) : ref), [w, len(v) + 2 * over, d], mat, { care: [1, 0.5, 1] }); }
}

const K = 1.6;                                                                    // larger than the art, so that legs, feelers and belly lines are as thin as there
// The art is seen from 65 degrees beside the front (+x side near) and 6 above; its axis stands at x = 10.
const C65 = Math.cos(65 * Math.PI / 180), S65 = Math.sin(65 * Math.PI / 180), S6 = 0.1;
/** The real point that the art shows at (ix, iy), if it lies x (art pixels) off the middle. */
const at = (ix, iy, x) => { const z = (ix - 10 - C65 * x) / S65; return scl([x, iy - S6 * (z * C65 - x * S65) - 0.45, z], K); };
// the long axis of the body in the art: from the neck down to the tail; along it, and square to it (toward the back)
const along = (t, off) => at(8.6 + 0.49 * t + 0.87 * off, 15 - 0.87 * t + 0.49 * off, 0);
const AX = norm(sub(along(10, 0), along(0, 0))), X = [1, 0, 0], UP = norm(cross(AX, X));
/** Points of an oval round c: w to the sides, hi along u, lo against it; from / to in degrees, n steps (closed when it goes all the way round). */
const oval3 = (c, u, w, hi, lo, n, from = 180 / n, to = from + 360 * (n - 1) / n) => Array.from({ length: to - from > 300 ? n : n + 1 }, (_, j) => { const t = (from + (to - from) * j / (to - from > 300 ? n - 1 : n)) * Math.PI / 180, s = Math.sin(t); return add(c, add(scl(X, 1.02 * w * Math.cos(t)), scl(u, 1.02 * (s > 0 ? hi : lo) * s))); });

const husk = dye(['#dcbf9b', '#cfae8a', '#bf9c76', '#ab8c68'], { y: [5, 27], grad: 1.2, start: 0.3, paint: mottle3(0.45, 7, 3) }), seam = dye(['#80553f', '#74493a'], { y: [5, 27] });
// the hood, with a soft greyish crescent of light along its crest
const HOOD = [[-5.95, 14.9, 14.3, 0.6], [-5.5, 15.6, 14.2, 1.6], [-4.7, 16.8, 14.1, 3.0], [-3.2, 18.1, 14.3, 4.05], [-0.9, 18.75, 14.8, 4.6], [1.4, 18.3, 15.5, 4.5], [2.9, 17.2, 15.9, 3.7]];
const crestY = z => { const q = z / K, i = Math.max(1, HOOD.findIndex(r => r[0] >= q)), [a, b] = [HOOD[i - 1], HOOD[i]]; return (a[1] + (b[1] - a[1]) * (q - a[0]) / (b[0] - a[0])) * K; };
const shield = dye(['#6b3a26', '#5c301e', '#4b2516', '#3b1b10'], { y: [20, 30], grad: 1.6, start: 0.2, paint: [mottle3(0.3, 8, 4), p => ({ color: '#a58c80', t: 0.5 * smooth(1.1 - (crestY(p[2]) - p[1]) / 1.15) * smooth((5.2 - Math.abs(p[2] + 0.6)) / 3.2) })] });
const cover = dye(['#8f4a30', '#7c3d25', '#66301c', '#4c2113'], { y: [15, 28], grad: 1.0, start: 0.2, paint: mottle3(0.5, 6, 8) });
const flapM = dye(['#4e2617', '#3c1c10', '#2e150c'], { y: [17, 31] }), face = dye(['#77402a', '#673422', '#58291a', '#482014'], { y: [18, 26], grad: 1.4, start: 0.2, paint: mottle3(0.3, 5, 5) });
const limb = dye(['#ae7642', '#9c6737', '#86562e', '#704727'], { y: [0, 24], grad: 1.5, start: 0.2, paint: mottle3(0.35, 4, 8) }), joint = dye(['#7a4c2c', '#643e26'], { y: [0, 24] }), tooth = dye(['#8c5a30', '#7c4e2a'], { y: [0, 6] });
const thigh = dye(['#94703f', '#84633a', '#6f5230', '#574023'], { y: [3, 12], grad: 1.2, start: 0.3, paint: [mottle3(0.3, 4, 6), (p, n) => (n[2] > 0.6 ? { color: '#523a20', t: 0.7 } : 0)] });
const shin = dye(['#c49468', '#b08055', '#916440'], { y: [0, 9], grad: 1.4, start: 0.2 }), eye = dye(['#e2cb7e', '#d8c070'], { y: [18, 24] }), iris = dye(['#9c8a4c', '#8f7e44'], { y: [18, 24] }), feeler = dye(['#b88642', '#a47234'], { y: [22, 31] });
const wing = dye(['#b08c74', '#a67f66', '#99735a'], { y: [7, 26], grad: 0.6, start: 0.6, alpha: 190 });

const m = model();
m.joint('body', null, along(8, 0));
// the empty belly: six bands square to the long axis, each standing a little more upright in front than the body leans, so that
// it catches the light, and an unbroken thin brown line round the lower edge of each
const RINGS = [[0, -3.2, 3.0, 3.5], [1.9, -3.6, 3.6, 4.1], [3.9, -3.1, 4.0, 4.3], [5.7, -2.6, 4.2, 4.3], [7.5, -2.1, 4.2, 4.1], [9.3, -1.7, 3.5, 3.4], [10.9, -1.2, 2.2, 2.4], [11.9, -0.7, 1.0, 1.2]];
const belt = ([t, lo, hi, w], push = 0) => oval3(along(t, (lo - push + hi) / 2), UP, (w + push * 0.25) * K, (hi - lo + push) / 2 * K, (hi - lo + push) / 2 * K, 14);
for (let i = 0; i < 6; i++) skin(m, 'husk' + i, 'body', [belt(RINGS[i], i ? -0.32 : 0), belt(RINGS[i + 1], i < 5 ? 0.3 : 0.12)], husk, { under: 0.5 });
skin(m, 'husk6', 'body', [belt(RINGS[6], -0.1), belt(RINGS[7])], husk, {});
for (let i = 1; i < 7; i++) line(m, 'seam' + i, 'body', belt(RINGS[i], i < 6 ? -0.12 : -0.3), [2, 0.5], seam, AX, { closed: true, over: 0.35 });
disc(m, 'tail_end', 'body', along(12.0, 0.15), AX, 3.9, 2.9, husk, { deep: 2 });
m.bar('husk_in', 'body', along(0.6, 0.2), along(9, 0.9), [9, 8], husk, {});

m.joint('thorax', 'body', along(4, 1));
// the hood over head and shoulders: a dome, low in front and high behind; its lower rim is one line. [z, top, rim, half width]
skin(m, 'hood', 'thorax', HOOD.map(([z, top, rim, w]) => oval3(scl([0, rim, z], K), [0, 1, 0], w * K, (top - rim) * K, 0, 10, 0, 180)), shield, { open: true, under: 0.5 });
m.box('thorax', [-4, 23, -5], [8, 4, 8], shield);
// the pointed flap behind it: a flat triangle of straight slabs laid along its two edges
{ const A = at(14.5, 16.6, 0), root = s => at(10.9, 18.0, 0).map((v, i) => (i ? v : s * 4.3)), flat = norm(cross(sub(root(1), A), sub(root(-1), A))), face1 = flat[1] < 0 ? scl(flat, -1) : flat;
  for (const s of [-1, 1]) for (const [k, w, end] of [[0, 1.1, 1], [1, 2.1, 0.78], [2, 3.4, 0.5]]) { const B1 = root(s), E = lerp(B1, A, end), u = norm(sub(E, B1)), v0 = cross(u, face1), v = v0[0] * s > 0 ? scl(v0, -1) : v0; bit(m, `point${s < 0 ? 'a' : 'b'}${k}`, 'thorax', add(add(half(B1, E), scl(v, w / 2)), scl(face1, -0.03 * k)), T3([cross(u, face1), u, face1]), [w, len(sub(E, B1)), 1.3], flapM, { care: [2, 1, 0.5] }); }
  bit(m, 'point_mid', 'thorax', lerp(at(10.9, 18.0, 0), A, 0.2), T3([cross(norm(sub(A, at(10.9, 18.0, 0))), face1), norm(sub(A, at(10.9, 18.0, 0))), face1]), [4, 3, 1.1], flapM); }
// the wing covers: a half pipe over the back that stands off it at the end
const cov = (t, c, h, w) => oval3(along(t, c), UP, w * K, h * K, 0, 9, -12, 192);
skin(m, 'cover', 'thorax', [cov(-0.6, 1.5, 2.7, 4.3), cov(3.0, 1.8, 3.3, 4.8), cov(6.6, 2.1, 3.7, 4.9)], cover, { open: true });
rod(m, 'ridge', 'thorax', [along(-0.6, 4.2), along(3, 5.1), along(7.5, 5.95)], t => [2.4 - 1.9 * t ** 3, 1.1], flapM, { ref: UP, parts: 8, round: false, care: [1, 0.5, 2], hollow: true });

m.joint('head', 'thorax', at(8, 15, 0));
const SK = at(6.55, 13.35, 0), skull = [[-3.9, 1.4], [-3.4, 2.5], [-2.0, 3.75], [0, 4.25], [2.4, 3.8]].map(([z, r]) => Array.from({ length: 12 }, (_, j) => { const t = (j + 0.5) * Math.PI / 6, e = (v, k) => Math.sign(v) * Math.abs(v) ** k; return add(SK, [r * e(Math.cos(t), 0.85), r * 1.02 * e(Math.sin(t), 0.85), z]); }));
skin(m, 'skull', 'head', skull, face, { under: 0.3 }); m.box('head', add(SK, [-3, -3, -3]), [6, 6, 6], face); disc(m, 'brow', 'head', add(SK, [0, 0, -4.0]), [0, 0, -1], 2.9, 2.9, face);
m.bar('neck', 'head', at(8.4, 14.8, 0), at(6.6, 13.6, 0), [7, 6], face, {});
// the eyes: round discs, a pale ring round a darker middle, hardly standing out of the skull
const EYE = add(at(7.3, 13.0, 0), [4.3, 0, -1.6]), LOOK = [1, -0.05, -0.32];
disc(m, 'eye_r', 'head', EYE, LOOK, 2.4, 3.1, eye, { deep: 2, up: [0, 1, -0.12] }); disc(m, 'iris_r', 'head', add(EYE, scl(norm(LOOK), 0.3)), LOOK, 1.3, 1.9, iris, { deep: 0.8, up: [0, 1, -0.12] });
m.taper('feel_r', 'head', [at(5.9, 15.0, 1.2), at(4.3, 14.7, 1.6), at(2.9, 14.6, 2.1), at(1.8, 15.0, 2.6), at(1.45, 16.0, 2.9), at(1.8, 17.1, 3.1), at(2.4, 17.9, 3.2)], 0.9, 0.35, feeler, { parts: 11 });
m.taper('feelb_r', 'head', [at(7.2, 15.6, 2.0), at(5.2, 15.9, 1.9), at(3.8, 16.9, 1.8), at(3.1, 18.0, 1.7)], 0.7, 0.3, feeler, { parts: 6 });

// the front legs: a drop-shaped upper arm, forearm, shank, toothed sickle. The art has the far one (_l) reaching further forward.
const fore = (n, S, E, bend, W, F, hook) => {
  const up = t => add(S, scl(sub(E, S), t)), drop = t => (t < 0.2 ? 1.3 + 2.3 * Math.sin(Math.PI / 2 * t / 0.2) : 3.6 - 2.3 * smooth((t - 0.2) / 0.8) ** 0.9);
  m.joint(n, 'thorax', S);
  rod(m, n + '_arm', n, [up(-0.24), up(0.3), E], t => [drop(t), drop(t) * 0.95], limb, { parts: 11 });
  rod(m, n + '_elb', n, [up(0.97), ...bend, W], 1.4, limb, { parts: 7 });
  rod(m, n + '_shank', n, [add(W, scl(norm(sub(W, F)), 0.7)), F], t => 1.9 - 0.45 * t, limb, { parts: 3 });
  rod(m, n + '_knob', n, [F, add(F, scl(norm(sub(hook[1], F)), 0.9))], 1.75, joint, { parts: 1 });
  const thick = t => 1.75 * (1 - t ** 2.2) + 0.35, on = curve(hook);
  rod(m, n + '_hook', n, hook, thick, limb, { parts: 12 });
  // a row of small saw teeth along the inside of the sickle
  const heart = add(half(hook[0], hook[hook.length - 1]), [0, 1.5, 0]);
  [0.2, 0.33, 0.46, 0.59, 0.71, 0.82].forEach((t, k) => {
    const p = on(t), run = norm(sub(on(t + 0.03), on(t - 0.03))), v = sub(heart, p), d = norm(sub(v, scl(run, dot(v, run)))), r = thick(t) / 2;
    m.taper(`${n}_tooth${k}`, n, [add(p, scl(d, r - 0.4)), add(p, add(scl(d, r + 0.85), scl(run, 0.15)))], 0.8, 0.3, tooth, { parts: 2 });
  });
};
fore('leg_fore_r', at(11.6, 15.0, 4.6), at(12.5, 10.3, 5.4), [at(12.1, 9.4, 5.5), at(10.6, 8.3, 5.7)], at(8.5, 7.5, 5.8), at(7.9, 3.9, 6), [at(7.9, 3.9, 6), at(8.0, 2.4, 6), at(8.6, 1.25, 5.9), at(9.6, 0.5, 5.7), at(10.8, 0.4, 5.5), at(11.9, 0.9, 5.2)]);
const far = (ix, iy, x) => at(ix, iy, -x);
fore('leg_fore_l', far(9.0, 15.4, 4.6), far(7.4, 8.3, 5.2), [far(6.6, 7.8, 5.2), far(4.9, 7.4, 5.3)], far(2.5, 8.1, 5.4), far(0.75, 4.9, 5.6), [far(0.75, 4.9, 5.6), far(0.7, 3.4, 5.6), far(1.2, 2.2, 5.5), far(2.1, 1.45, 5.3), far(3.2, 1.35, 5.1), far(4.3, 1.8, 4.9)]);

// the tiny hooked arms at the flank
m.joint('leg_mid_r', 'body', at(15.2, 12, 4.4));
m.taper('mid_r', 'leg_mid_r', [at(15.2, 11.8, 4.2), at(16.3, 10.5, 4.9), at(18.1, 9.8, 5.3)], 1.1, 1.1, limb, { parts: 3, curve: false }); m.taper('midh_r', 'leg_mid_r', [at(18.1, 9.8, 5.3), at(17.7, 8.8, 5.3), at(17.9, 8.2, 5.2), at(18.6, 8.1, 5.1)], 1.2, 0.4, limb, { parts: 5 });
// the hind legs: an almond-shaped thigh, a thin zigzag shin, a hooked foot
m.joint('leg_hind_r', 'body', at(15.6, 6.8, 3.9));
rod(m, 'thigh_r', 'leg_hind_r', [at(15.35, 7.4, 3.9), at(15.8, 5.0, 4.15), at(16.25, 2.7, 4.3)], t => { const w = 0.7 + 2.5 * Math.sin(Math.PI * t ** 0.85) ** 0.75; return [w, w * 1.1]; }, thigh, { parts: 15, care: [1.5, 0.4, 1.5] });
m.taper('knee_r', 'leg_hind_r', [at(16.2, 3.2, 4.3), at(17.4, 3.8, 4.4), at(17.9, 4.9, 4.5)], 0.9, 1.2, shin, { parts: 3 });
m.taper('shin_r', 'leg_hind_r', [at(17.9, 4.8, 4.5), at(20.3, 1.3, 4.7)], 1.2, 0.9, shin, { parts: 2 });
m.taper('foot_r', 'leg_hind_r', [at(20.5, 1.3, 4.7), at(19.2, 1.1, 4.7), at(18.4, 0.75, 4.7), at(18.1, 0.15, 4.7)], 1.3, 0.4, limb, { parts: 5 });

// the wings: a lower and an upper long leaf on each side, rooted under the covers, broadest near the end, pointed
m.joint('wing_r', 'thorax', at(13, 15.6, 2.4));
const leafy = (w, tip) => t => (t < 0.62 ? w * (0.3 + 0.7 * Math.sin(Math.PI / 2 * t / 0.62)) : tip + (w - tip) * (1 - ((t - 0.62) / 0.38) ** 1.7));
sheet(m, 'winga_r', 'wing_r', at(14.6, 12.4, 2.8), at(20.6, 6.3, 3.6), leafy(4.8, 0.4), [0.85, 0.35, 0.35], wing);
sheet(m, 'wingb_r', 'wing_r', at(12.6, 16.2, 1.6), at(19.6, 13.1, 2.6), leafy(4.8, 0.4), [0.75, 0.6, 0.1], wing);

m.mirror(/^(eye_r|iris_r|feelb?_r(_\d+)?$|leg_mid_r$|leg_hind_r$|wing_r$)/, s => s.replace(/_r(?=_|\d|$)/, '_l'));

module.exports = { exoskeleton: m.done({ render: 'translucent' }) };
