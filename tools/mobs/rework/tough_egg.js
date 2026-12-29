// Tough Egg (Act 3, Hive) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 18 px tall, 19.5 px wide:
//   * a plump teal jelly egg, widest low down (at a third of its height), narrow rounded top, flat foot;
//   * a clear lighter jelly rim about 3 px thick all round a darker core, that has the same shape and a thin dark outline;
//   * a long pale gloss patch slanting over the upper left of the core, a pale round one low at the left;
//   * bubbles: two middle-sized dark ones and a tiny one in the core, two deep green ones low at the right, one speck;
//   * the lower right side lies in shade. No nest, no legs, no face.
// The rim is really see-through: a jelly skin of strips that meet edge to edge, over a solid core and a solid bright foot. All
// bubbles and the gloss patch are flat plates without pixel steps. Front and back show the marks of the art, the flanks others.
// Built twice as large as the art, so that the slanting edges of the skin and the round bubbles have no visible steps.
// Bones the animation moves: body.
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

/** How to tile a trapezoid (la wide below, lb above, l high) with whole-pixel boxes shrunk by g that meet without overlap: [{ s, w, h }]. */
function tiles(la, lb, l) {
  const n = Math.max(3, Math.ceil(Math.abs(la - lb) / 0.65)), wid = s => Math.max(0.35, la + (lb - la) * s / l);
  let h = Array(n).fill(l / n), w = [];
  for (let r = 0; r < 5; r++) {
    let s = 0; w = h.map(v => { const q = wid(s + v / 2); s += v; return q; });
    h = w.map(v => { const q = v + Math.round(l / n - v); return q < 0.3 ? q + 1 : q; });                 // height = width up to whole pixels
    let e = l - h.reduce((a, b) => a + b);
    for (let k = 0; Math.abs(e) > 0.5 && k < 20; k++) { const i = h.indexOf(e > 0 ? Math.min(...h) : Math.max(...h)); h[i] += Math.sign(e); e = l - h.reduce((a, b) => a + b); }
    h = h.map(v => v + e / n); w = w.map(v => v + e / n);
  }
  let s = 0; return h.map((v, i) => { s += v; return { s: s - v / 2, w: w[i], h: v }; });
}
/** A see-through skin: like skin(), but its strips meet edge to edge, so that nothing shows double. */
function film(m, name, parent, rings, mat) {
  const N = rings[0].length;
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < N; j++) {
    const a = rings[i][j], b = rings[i][(j + 1) % N], d = rings[i + 1][j], c = rings[i + 1][(j + 1) % N], lo = half(a, b), hi = half(d, c), heart = scl([...rings[i], ...rings[i + 1]].reduce(add), 0.5 / N);
    let X = norm(add(sub(b, a), sub(c, d))), Z = norm(cross(X, sub(hi, lo))); if (dot(Z, sub(half(lo, hi), heart)) < 0) { Z = scl(Z, -1); X = scl(X, -1); }
    const Y = cross(Z, X), l = dot(sub(hi, lo), Y);
    tiles(len(sub(b, a)), len(sub(c, d)), l).forEach(({ s, w, h }, k) => { const W = Math.max(1, Math.ceil(w - 0.001)), g = (w - W) / 2, H = Math.max(1, Math.round(h - 2 * g)); m._put(m._add(`${name}_${i}_${j}_${k}`, parent, sub(lerp(lo, hi, s / l), scl(Z, 0.5 + g)), T3([X, Y, Z])), [-W / 2, -H / 2, -0.5], [W, H, 1], mat, { mask: f => f === 'south', inflate: +g.toFixed(3) }); });
  }
}

const K = 2;
// [height, half width] of the egg and of its core; s = width of the four straight sides (it stays the same all the way up)
const EGG = [[0, 6.3], [0.9, 8.0], [3.2, 9.3], [7.4, 9.7], [10.6, 9.1], [13.4, 7.6], [15.7, 5.5], [17.7, 3.0]], CORE = [[3.4, 4.8], [4.8, 6.5], [9.0, 7.0], [12.4, 5.9], [14.9, 3.9], [16.3, 2.2]];
const rings = (list, s, o = 0) => list.map(([y, r], i) => { const h = s / 2 * K, R = (r + o) * K, Y = (y + (i === 0 ? -o : i === list.length - 1 ? o : 0)) * K; return [[R, Y, -h], [R, Y, h], [h, Y, R], [-h, Y, R], [-R, Y, h], [-R, Y, -h], [-h, Y, -R], [h, Y, -R]]; });

const shade = k => p => k * smooth((p[0] / K * 0.8 - (p[1] / K - 8) * 0.45 - 0.5) / 4);     // only the lower right lies in shade
const core = dye(['#5cc2c0', '#4fb1b0', '#3f989a', '#317f84'], { y: [6, 33], grad: 0.4, start: 0.2, paint: [mottle3(0.12, 9, 3), shade(1.5)] });
const jelly = dye(['#5cecc6', '#4fdcb6', '#3cc4a4', '#2fab94'], { y: [0, 36], grad: 0.3, start: 0.3, alpha: 142, paint: [mottle3(0.12, 12, 9), shade(1.6)] });
const foot = dye(['#8cffe0', '#7ff2d2', '#62d4bc', '#4db8a8'], { y: [0, 8], grad: 0.2, start: 0.1, paint: shade(0.8) });
const pale = dye(['#8cffe0', '#74f2d0'], { y: [6, 33] }), paleEdge = dye(['#3f9a8a', '#3a9082'], { y: [6, 33] }), deep = dye(['#1c5c56', '#185650'], { y: [2, 18] }), spotM = dye(['#3f8f8a', '#3a8884'], { y: [6, 33], paint: shade(1.5) }), spotEdge = dye(['#2a6660', '#265e59'], { y: [6, 33] }), yolk = dye(['#2f7a70', '#2a7067'], { y: [6, 33] });

const m = model();
m.joint('body', null, [0, 0, 0]);
// the solid core, with a thin dark line where it starts and ends
skin(m, 'core', 'body', rings(CORE, 4.4), core, { under: 0.6 });
m.box('body', [-8, 9, -8], [16, 15, 16], core); m.box('body', [-9, 6.8, -5], [18, 2, 10], core); m.box('body', [-5, 6.8, -9], [10, 2, 18], core); m.box('body', [-4, 30.6, -4], [8, 2, 8], core);
line(m, 'yolk', 'body', rings(CORE, 4.4, 0.05)[0], [0.8, 0.8], yolk, [0, 1, 0], { closed: true, over: 0.3 });
// thin rods along its eight upright edges close the corners
rings(CORE, 4.4)[0].forEach((_, j) => { const pts = rings(CORE, 4.4).map(r => add(r[j], scl(norm([r[j][0], 0, r[j][2]]), -0.5))); for (let i = 0; i + 1 < pts.length; i++) line(m, `edge${j}_${i}`, 'body', [pts[i], pts[i + 1]], [1.1, 1.1], core, [pts[i][0], 0, pts[i][2]], { over: 0.3 }); });
// bright jelly fills the foot below it
skin(m, 'foot', 'body', rings([[0.35, 6.2], [0.95, 7.45], [2.3, 7.85], [3.2, 7.1], [3.6, 4.7]], 6), foot, { under: 0.4 });
film(m, 'jelly', 'body', rings(EGG, 6), jelly);
m._put(m._add('lid', 'body', [0, 17.7 * K, 0], T3([[1, 0, 0], [0, 0, -1], [0, 1, 0]])), [-6, -6, -1], [12, 12, 1], jelly, { mask: f => f === 'south' });

/** A place on the core: k = side (0 front, 1 front left, 2 left ... 45 degrees each), a = art pixels off its middle line (to the right as seen), y = height. */
function onCore(k, a, y, out = 0) {
  let i = 0; while (i + 2 < CORE.length && y > CORE[i + 1][0]) i++;
  const [[y0, r0], [y1, r1]] = [CORE[i], CORE[i + 1]], far = r => (k % 2 ? (r + 2.2) / Math.SQRT2 : r), t = k * Math.PI / 4, d = [-Math.sin(t), 0, -Math.cos(t)], side = [Math.cos(t), 0, -Math.sin(t)];
  const up = norm(add(scl(d, far(r1) - far(r0)), [0, y1 - y0, 0])), out3 = norm(sub(d, scl(up, dot(d, up)))), r = far(r0) + (far(r1) - far(r0)) * (y - y0) / (y1 - y0);
  return { p: add(scl(add(add(scl(d, r), [0, y, 0]), scl(side, a)), K), scl(out3, out)), up, out: out3 };
}
/** A flat round bubble on the core: a dark disc with a slightly smaller, lighter one on it. */
const spot = (n, k, a, y, w, h = w) => { const { p, up, out } = onCore(k, a, y, 0.3); disc(m, n, 'body', p, out, w, h, spotEdge, { up, deep: 1.6 }); disc(m, n + '_in', 'body', add(p, scl(out, 0.35)), out, w - 1.1, h - 1.1, spotM, { up, deep: 1 }); };
/** The long gloss patch: one smooth flat bean that leans along a slanting side of the core. */
const gloss = (n, k) => { const a = onCore(k, -1.5, 10.0).p, b = onCore(k, 0.9, 15.1).p, run = sub(b, a), z = norm(sub(onCore(k, 0, 12.5).out, scl(run, dot(onCore(k, 0, 12.5).out, run) / dot(run, run)))), c = add(half(a, b), scl(z, 1.2)); disc(m, n, 'body', c, z, 5.8, len(run) + 2.6, paleEdge, { up: run, deep: 1.6 }); disc(m, n + '_in', 'body', add(c, scl(z, 0.35)), z, 4.8, len(run) + 1.6, pale, { up: run, deep: 1 }); };
/** A flat bubble that floats in the jelly and faces outward. */
const bubble = (n, c, look, w, h, mat, rim) => { const z = norm(look), q = scl(c, K); disc(m, n, 'body', q, look, w, h, rim || mat, { deep: 1.6 }); if (rim) disc(m, n + '_in', 'body', add(q, scl(z, 0.35)), look, w - 1, h - 1, mat, { deep: 1 }); };
for (const [s, k] of [['f', 0], ['b', 4]]) {
  const T = k ? -1 : 1;                                                                               // the back shows the same marks as the front
  gloss('gloss_' + s, k + 1);
  spot('spot_a' + s, k, 0.2, 11.2, 5.8); spot('spot_b' + s, k + 1, 2.1, 8.8, 5.6); spot('spot_c' + s, k, 0.4, 8.3, 2.8, 2.2);
  spot('spot_d' + s, k + 2, 0.5, 10.6, 5.2); spot('spot_e' + s, k + 2, -1.2, 7.4, 2.8, 2.2);
  bubble('deep_a' + s, [5.9 * T, 6.5, -4.8 * T], [0.7 * T, 0, -0.72 * T], 4.4, 4.2, deep); bubble('deep_b' + s, [6.1 * T, 3.95, -5.5 * T], [0.7 * T, 0, -0.72 * T], 5.6, 5.0, deep); bubble('deep_c' + s, [7.0 * T, 5.8, -4.3 * T], [0.7 * T, 0, -0.72 * T], 1.4, 1.4, deep);
  bubble('pale_a' + s, [-6.2 * T, 6.1, -4.6 * T], [-0.72 * T, 0, -0.7 * T], 5.6, 6.2, pale, paleEdge);
}

module.exports = { tough_egg: m.done({ render: 'translucent' }) };
