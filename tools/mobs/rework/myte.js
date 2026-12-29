// Myte (Act 3, Hive) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 27 px tall, 35 px wide:
//   * a mite as round as an egg: a high dome of rust-red armour in five overlapping bands, thin dark lines between them, each
//     band coming to a point on the middle line; the last bands stand off the rump like a hood that ends in a sharp rim;
//   * under the armour a smooth amber body with a pointed belly, no head to speak of;
//   * two great pale yellow fangs, thick at the root, arching out of dark sockets forward and down to points that hook back,
//     and a small round pale bulb below each;
//   * four long legs: a thick tube out of a dark round socket, a thin upper leg, then a scythe from a sharp knee spur down to
//     a point on the ground; a third pair, tiny red hooked feelers, hangs under the body behind the fangs;
//   * four orange feathers on thin stalks: two big ones on top, curling in, two small ones lower in front, curling out.
// Bones the animation moves (SpireMobModel.myte): body, head, claw_l/r, leg_l0/r0 (the feelers), leg_l1/r1, leg_l2/r2.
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

const K = 1.3;                                                                    // a little larger than the art's 27 px, for clean curves
// The art is seen from 30 degrees beside the front (+x side near) and 10 above; its axis stands at x = 16, the ground at 1.5.
const C30 = Math.cos(Math.PI / 6), S10 = Math.sin(Math.PI / 18), C10 = Math.cos(Math.PI / 18);
/** The real point that the art shows at (ix, iy), if it lies x pixels off the middle. */
const at = (ix, iy, x) => { const z = (ix - 16 - C30 * x) / 0.5; return scl([x, (iy - S10 * (z * C30 - x * 0.5)) / C10 - 1.5, z], K); };
const P = (x, y, z) => [x * K, y * K, z * K];

const amber = dye(['#ec8e28', '#e07e1e', '#d27018', '#b85d14'], { y: [6, 24], grad: 1.3, start: 0.2, paint: [mottle3(0.25, 9, 3), p => 1.3 * smooth((p[2] - 4) / 12)] });
const armour = dye(['#c0552a', '#b24b20', '#a3421b', '#8f3815'], { y: [17, 32], grad: 1.5, start: 0.3, paint: mottle3(0.45, 8, 4) });
const hood = dye(['#a84619', '#983c14', '#86340f', '#702a0b'], { y: [20, 31], grad: 1.4, start: 0.2, paint: mottle3(0.3, 7, 6) }), under = dye(['#6e2c12', '#5a2410'], { y: [18, 31] });
const legM = dye(['#c05626', '#ae4a1e', '#963d16', '#78300f'], { y: [2, 24], grad: 1.6, start: 0.2, paint: mottle3(0.3, 5, 2) }), tube = dye(['#b9512a', '#a5461f', '#8a3914'], { y: [10, 23], grad: 1.4, start: 0.2 });
const spur = dye(['#c65a28', '#b44d20', '#9a3f17', '#762c0c'], { y: [0, 24], grad: 2.2, start: 0.1 });
const dark = dye(['#4a1a08', '#3f1607'], { y: [6, 24] }), lip = dye(['#e2923c', '#d98a30'], { y: [6, 24] }), LINE = dye(['#6a2a12', '#5a2410'], { y: [12, 32] }), rim = dye(['#b24b20', '#a3421b', '#933a16'], { y: [12, 32] });
const ivory = dye(['#ffc981', '#ffbf72', '#fab465', '#eda255'], { y: [1, 18], grad: 1.2, start: 0.2, paint: (p, n) => (n[2] > 0.55 ? { color: '#e69b55', t: 0.6 } : 0) });
const bulbM = dye(['#f2ad62', '#e9a35a', '#dc9550'], { y: [6, 13], grad: 1.2, start: 0.2 });
const vane = dye(['#ffb163', '#f8a252', '#e69144'], { y: [23, 37], grad: 1.0, start: 0.3 }), stalk = dye(['#c8742f', '#b5622a'], { y: [20, 31] });

const m = model();
/** A round dark hole with a pale lip round it. */
const socket = (name, parent, c, look, w) => { disc(m, name, parent, add(c, scl(norm(look), 0.35)), look, w + 2.6, w + 2.6, lip, { deep: 2 }); disc(m, name + '_hole', parent, add(c, scl(norm(look), 0.55)), look, w, w, dark, { deep: 1.2 }); };

m.joint('body', null, P(0, 9, 0));
// the amber body: [z, top, bottom, half width, height of its widest line]; its upper half is hidden under the armour
const BODY = [[-12.75, 11.6, 7.6, 2.6, 9.6], [-12.4, 12.7, 6.5, 4.9, 9.6], [-11.2, 13.2, 5.6, 6.7, 9.8], [-8.4, 14.6, 4.8, 8.1, 10], [-3.4, 17.0, 4.4, 8.8, 10.5], [1.0, 18.2, 4.8, 8.8, 11.5], [6.0, 18.4, 6.3, 8.0, 12.5], [10.0, 17.8, 8.6, 6.1, 13.5], [12.0, 16.4, 11.0, 3.4, 14]];
const hoop = ([z, top, low, w, mid]) => Array.from({ length: 12 }, (_, j) => { const t = (j + 0.5) * Math.PI / 6, c = Math.cos(t), s = Math.sin(t), e = s < 0 ? 0.76 : 0.92; return P(1.01 * w * Math.sign(c) * Math.abs(c) ** e, mid + (s < 0 ? mid - low : top - mid) * Math.sign(s) * Math.abs(s) ** e, z); });
skin(m, 'amber', 'body', BODY.map(hoop), amber, { under: 0.4, step: 1.7 });
m.box('body', P(-4, 7.8, -12.0), [10, 6, 6], amber); m.box('body', P(-2.4, 11.6, 9), [6, 5, 3], amber); m.box('body', P(-5.4, 8.4, -9), [14, 9, 18], amber);

// the armour: arcs from flank to flank over the front and the back, each through a point on the middle line (z, y) and one on
// the flank (z, y, half width). One smooth shell lies over them all; the plates are divided by thin raised dark lines that run
// in scallops: down to a point on the middle line and on each flank, with an arch between.
const ARC = [[-12.6, 12.6, -5.2, 15.4, 8.9], [-12.6, 16.3, -4.2, 16.7, 9.2], [-11.0, 19.6, -2.9, 17.5, 9.4], [-7.4, 22.1, -1.4, 17.8, 9.5], [-2.2, 23.4, 0.4, 17.6, 9.4], [2.6, 23.4, 2.0, 17.2, 9.2]];
const RUMP = [[2.6, 23.4, 2.0, 17.2, 9.2], [6.6, 22.8, 4.4, 17.0, 9.1], [10.2, 21.7, 6.6, 17.0, 8.8], [13.2, 20.5, 8.4, 17.3, 8.3]];
const N = 12;
const arc = ([mz, my, sz, sy, w], out = 0) => Array.from({ length: N + 1 }, (_, j) => {
  const t = j * Math.PI / N, c = Math.cos(t), s = Math.sin(t), d = norm([0, my - sy, mz - sz]);
  return add(P(w * Math.sign(c) * Math.abs(c) ** 0.92, sy + (my - sy) * s ** 0.92, sz + (mz - sz) * s ** 0.92), scl(norm(add(scl([1, 0, 0], c), scl(d, s))), out));
});
const mix = (a, b, f) => a.map((p, i) => lerp(p, b[i], f)), wave = j => 0.36 * Math.abs(Math.sin(2 * Math.PI * j / N)) ** 0.85;
/** Points of the dividing line on arc i: twice as many as the arc has, lying on the panels; high = pixels above them. */
const scallop = (i, high) => { const A = arc(ARC[i], 0.4 + high), B1 = arc(ARC[i + 1], 0.4 + high); return Array.from({ length: 2 * N + 1 }, (_, k) => { const j = Math.floor(k / 2), h = j < N && k % 2 ? 0.5 : 0, f = wave(k / 2) - 0.03, q = R => (h ? half(R[j], R[j + 1]) : R[j]); return lerp(q(A), q(B1), f); }); };
const shellRows = ARC.map(a => arc(a, 0.4)); shellRows[0] = shellRows[0].map((p, j) => lerp(p, shellRows[1][j], wave(j)));
skin(m, 'plate', 'body', shellRows, armour, { open: true, under: 0.4, step: 1.3 });
const outward = (pts, c) => i => sub(half(pts[i], pts[i + 1]), c), HEART = P(0, 13, 0);
for (let i = 1; i < 5; i++) { const s = scallop(i, -0.3); line(m, 'groove' + i, 'body', s, [0.45, 1.1], LINE, outward(s, HEART)); }
// the hood over the rump goes on in narrower hoops and stands off the body like a visor
const rump = RUMP.map((a, i) => arc(a, 0.4 + 0.25 * i));
skin(m, 'hood', 'body', rump, hood, { open: true, under: 0.4, step: 1.7 });
[[0, 0], [0, 0.7], [1, 0.4], [2, 0.15]].forEach(([i, f], k) => { const s = mix(rump[i], rump[i + 1], f).map(p => add(p, scl(norm(sub(p, HEART)), -0.3))); line(m, 'fold' + k, 'body', s, [k ? 0.4 : 0.6, 1.1], LINE, outward(s, HEART)); });
line(m, 'visor', 'body', rump[3], [1.3, 1.3], hood, outward(rump[3], HEART));
// the dark hollow under the visor
skin(m, 'hollow', 'body', [rump[3].map(p => add(p, [0, -0.2, -0.3])), arc([9.2, 18.2, 7.0, 15.6, 7.4])], under, { open: true, under: 0, faces: ['south', 'north'], out: [0, -0.3, 1] });
// the lower edge of the armour: one red rim with a dark line below it, scalloped over the face, climbing along the flanks
const edgeOf = high => { const s = scallop(0, high), side = [...ARC.slice(1, 5).map(a => arc(a, 0.4 + high)), ...RUMP.map((a, i) => arc(a, 0.4 + 0.25 * i + high))]; return [...side.map(a => a[0]).reverse(), ...s, ...side.map(a => a[N])]; };
const edge0 = edgeOf(-0.3), wayOut = i => { const p = half(edge0[i], edge0[i + 1]); return Math.abs(p[0]) > 9.5 ? [p[0], 0, p[2] * 0.3] : [p[0], 0, p[2]]; };
line(m, 'rim', 'body', edge0.map(p => add(p, [0, 0.75, 0])), [1.7, 1.4], rim, wayOut); line(m, 'rimline', 'body', edge0.map(p => add(p, [0, -0.25, 0])), [0.5, 1.4], LINE, wayOut);

m.joint('head', 'body', P(0, 11, -10));
// the fangs: smooth crescents; only a thin dark crescent of the socket shows on the outer side of the root
const F = [at(13.0, 9.9, 2.6), at(12.0, 10.5, 2.7), at(10.7, 10.1, 2.8), at(9.7, 8.7, 2.8), at(9.25, 6.9, 2.75), at(9.3, 4.9, 2.8), at(9.95, 2.8, 2.85)];
disc(m, 'fangroot_r', 'head', P(3.05, 10.4, -12.85), [0.25, 0.1, -1], 5.0, 5.0, dark, { deep: 2 });
m.joint('claw_r', 'head', F[0]);
rod(m, 'fang_r', 'claw_r', F, t => (t < 0.3 ? 3.9 : 0.35 + 3.55 * (1 - ((t - 0.3) / 0.7) ** 1.35)), ivory, { parts: 17, hollow: true });
disc(m, 'bulbroot_r', 'head', P(3.35, 7.5, -12.6), [0.3, -0.1, -1], 5.2, 5.2, dark, { deep: 2 });
m.ball('bulb_r', 'head', at(12.0, 6.9, 3.0), [5, 5, 5], bulbM, { cut: 1 });

// the two big pairs of legs: tube, thin upper leg, a scythe from the spur over the knee down to a point on the ground
const big = (n, sock, elbow, knee, scythe) => {
  m.joint(n, 'body', sock);
  const dirT = norm(sub(elbow, sock)), root = add(sock, scl(dirT, -1.5)), end = add(elbow, scl(dirT, 1.6)), Q = basis(dirT);
  // a round tube: two square rods turned by 45 degrees against each other
  const turned = T3(Q), diag = norm(add(turned[0], turned[2]));
  rod(m, n + '_tube', n, [root, elbow], t => 4.0 - 0.6 * t, tube, { parts: 2, ref: turned[2] }); rod(m, n + '_tubeb', n, [root, elbow], t => 4.0 - 0.6 * t, tube, { parts: 2, ref: diag });
  rod(m, n + '_end', n, [elbow, end], 2.9, legM, { parts: 1, ref: turned[2] });
  rod(m, n + '_up', n, [add(end, [0, -1.0, 0]), knee], t => 2.7 - 0.6 * t, legM, { parts: 4 });
  const [tip, top, ...rest] = scythe;
  rod(m, n + '_scythe', n, [tip, top, ...rest], t => (t < 0.16 ? [0.4 + 1.9 * (t / 0.16) ** 0.8, 0.4 + 3.1 * (t / 0.16) ** 0.8] : [2.3 - 1.9 * ((t - 0.16) / 0.84) ** 2.2, 3.6 - 3.2 * ((t - 0.16) / 0.84) ** 2]), spur, { parts: 16 });
};
const s1 = at(18.4, 12.2, 7.6), s2 = at(24.6, 15.4, 7.8), left = v => [-v[0], v[1], v[2]];
socket('sock1_r', 'body', s1, [0.85, 0.05, -0.5], 5); socket('sock2_r', 'body', s2, [0.95, 0.1, 0.3], 5);
big('leg_r1', s1, at(21.0, 10.0, 11), at(25.0, 14.2, 13.6), [at(23.6, 15.6, 12.2), at(25.6, 14.7, 13.8), at(28.0, 12.2, 15.2), at(29.7, 8.8, 16.4), at(30.6, 5.0, 17.0), at(30.7, 2.6, 17.0), P(16.7, 0, 0.4)]);
big('leg_r2', s2, at(26.6, 11.9, 10.8), at(28.4, 16.6, 11.6), [at(27.0, 17.9, 10.3), at(29.2, 17.2, 11.6), at(31.8, 14.3, 13), at(33.5, 10.6, 13.8), at(34.5, 7.4, 14), at(34.8, 5.0, 14), P(13.4, 0, 15)]);
// the left front leg stands as the art shows it, reaching further out
big('leg_l1', left(s1), at(6.4, 12.0, -10.4), at(4.4, 16.0, -13), [at(5.9, 18.1, -11.6), at(4.2, 17.2, -12.8), at(1.9, 14.0, -14.6), at(0.9, 10.4, -15.8), at(0.7, 7.0, -16.6), at(1.1, 4.0, -16.8), P(-16.7, 0, 1.0)]);
// the feelers under the belly
const s0 = at(16.8, 8.2, 5.6);
m.joint('leg_r0', 'body', s0);
socket('sock0_r', 'body', s0, [0.6, -0.35, -0.7], 2.2);
m.taper('feel_r', 'leg_r0', [s0, at(17.0, 5.0, 6.4)], 1.0, 1.0, legM, { parts: 2 }); m.taper('feelb_r', 'leg_r0', [at(17.0, 5.0, 6.4), at(16.1, 7.0, 6.9)], 0.9, 1.0, legM, { parts: 1 });
rod(m, 'feelc_r', 'leg_r0', [at(16.0, 7.6, 6.9), at(15.5, 5.6, 7), at(15.6, 3.7, 6.9), at(16.4, 1.8, 6.6)], t => 0.35 + 1.5 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.8, spur, { parts: 9 });

// feathers: a thin stalk, then one curved leaf, broad in the middle and running out to a point
const feather = (n, root, pts, w, look) => {
  rod(m, n, 'body', [add(root, scl(norm(sub(pts[0], root)), -0.8)), root, pts[0], lerp(pts[0], pts[1], 0.5)], 0.75, stalk, { parts: 4 });
  rod(m, n + '_a', 'body', pts, t => [0.45 + (w - 0.45) * Math.sin(Math.PI * Math.min(1, t * 0.97 + 0.03)) ** 0.85, 0.7], vane, { ref: look, parts: 13, care: [3, 1, 0.6], hollow: true });
};
const big2 = (ix, iy) => at(ix, iy, (ix - 13.45) / C30), small = (ix, iy) => at(ix, iy, (ix - 10.85) / C30);
feather('plume_r', big2(16.4, 20.3), [big2(18.0, 21.9), big2(19.0, 23.1), big2(19.6, 24.5), big2(19.2, 25.9), big2(17.8, 26.9)], 3.7, [-0.3, 0.1, -0.95]);
feather('plume_l', big2(10.6, 20.3), [big2(10.4, 21.8), big2(10.1, 23.5), big2(10.7, 25.3), big2(12.1, 26.6), big2(14.1, 26.5)], 3.4, [-0.3, 0.1, -0.95]);   // the art's other big one curls the same way
feather('plumelet_r', small(14.0, 16.3), [small(13.9, 18.0), small(14.3, 19.1), small(15.0, 20.1), small(15.6, 21.3), small(15.8, 22.6)], 2.0, [-0.3, 0.1, -0.95]);

m.mirror(/^(fangroot_r|claw_r|bulb_r$|bulbroot_r|sock[012]_r(_|$)|leg_r[02]$|plumelet_r)/, s => s.replace(/_r(?=_|\d|$)/, '_l'));

module.exports = { myte: m.done() };
