// Hatchling (Act 3, Hive) - rebuilt from the STS2 art, 2026-12-29. Read off the art, whose body is 18 px wide and high:
//   * a smooth egg-shaped shell the colour of old ivory, all body and no neck, lying tilted: low and blunt in front, one long
//     slope up to a high round back;
//   * a large fold round the hind quarters, its bright edge climbing from the belly to the rump;
//   * two huge black oval eyes side by side low on the front, each with a teal glint, and two small black eyes on bumps above;
//   * two brown see-through wings, long pointed leaves, standing up and back out of black holes high on the shell;
//   * four orange legs out of black sockets: a thick front pair with a thin curved claw, a thin zigzag hind pair;
//   * two small curved orange-brown mandibles right under the big eyes, tips together.
// The art is seen from 50 degrees beside the front and 5 above. Built twice as large, for round eyes and thin legs.
// Bones the animation moves (data-driven): body, head, wing_l/r, leg_l0/r0 (front), leg_l1/r1 (hind).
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

const K = 2, P = (x, y, z) => [x * K, y * K, z * K];
// the egg, front to back: [z, top, bottom, half width]. Every cross-section is widest low down: the flanks stand upright or lean
// inward, so that they catch the light, and only the very bottom turns under.
const EGG = [[-9.3, 8.6, 3.9, 4.0], [-8.65, 10.7, 3.2, 5.4], [-6.6, 13.9, 2.7, 6.9], [-3.2, 16.8, 2.5, 7.7], [0.6, 18.0, 2.8, 7.8], [4.0, 17.0, 3.8, 7.2], [6.6, 14.4, 5.2, 5.9], [8.0, 11.9, 7.0, 3.9]];
const EU = 2.15, ED = 3.4, WIDE = 0.3, pow = (v, e) => Math.sign(v) * Math.abs(v) ** e;
// the blunt front leans back a little
const lean = z => (z < -9 ? 0.2 : z < -8 ? 0.12 : 0);
const ring = ([z, top, low, w], N = 16) => Array.from({ length: N }, (_, j) => { const t = (j + 0.5) / N * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), mid = low + WIDE * (top - low), e = 2 / (s > 0 ? EU : ED); return P(1.01 * w * pow(c, e), mid + 1.01 * (s > 0 ? top - mid : mid - low) * pow(s, e), z + lean(z) * ((s > 0 ? top - mid : mid - low) * pow(s, e) + mid - 6.2)); });
const slice = z => { const i = Math.max(1, Math.min(EGG.length - 1, EGG.findIndex(r => r[0] > z))), [a, b] = [EGG[i - 1], EGG[i]], t = (z - a[0]) / (b[0] - a[0]); return a.map((v, k) => v + (b[k] - v) * t); };
const inside = ([x, y, z]) => {
  if (z < EGG[0][0] || z > EGG[EGG.length - 1][0]) return false;
  const [, top, low, w] = slice(z), mid = low + WIDE * (top - low);
  return y > mid ? (Math.abs(x) / w) ** EU + ((y - mid) / (top - mid)) ** EU < 1 : (Math.abs(x) / w) ** ED + ((mid - y) / (mid - low)) ** ED < 1;
};
/** The point of the shell straight out from o along d. */
const reach = (o, d) => { let t = 0; while (t < 30 && inside(add(o, scl(d, t)))) t += 0.05; return t; };
// the fold: everything of the egg behind a plane that climbs from the belly to the rump, a little proud of it
const RIM = [0, 8.3, -2.4], BACK = norm([0, -0.76, 0.65]), UP = [0, BACK[2], -BACK[1]];
const foldRing = (s, proud, n = 14) => { const o = add(RIM, scl(BACK, s)), up = reach(o, UP), down = reach(o, scl(UP, -1)), c = add(o, scl(UP, (up - down) / 2)); return Array.from({ length: n }, (_, j) => { const t = (j + 0.5) / n * 2 * Math.PI, d = add(scl([1, 0, 0], Math.cos(t)), scl(UP, Math.sin(t))); return scl(add(c, scl(d, reach(c, d) * 1.01 + proud)), K); }); };

const behind = p => dot(sub(scl(p, 1 / K), RIM), BACK);
const shell = dye(['#f0f0d4', '#e7e8cb', '#dddebf', '#cdceb1'], { y: [5, 36], grad: 0.8, start: 0.2, paint: [mottle3(0.25, 12, 3), fade3('#b6b79b', { at: p => p[2], from: 4, to: 18, amount: 0.2 }), p => { const s = behind(p); return s < 0.4 && s > -1.5 ? { color: '#a3a48c', t: 0.6 * smooth(1 + s / 1.5) } : 0; }] });
const fold = dye(['#ebebcf', '#e1e2c5', '#d4d5b7', '#c3c4a7'], { y: [7, 28], grad: 1.1, start: 0.3, paint: mottle3(0.25, 8, 7) });
const edge = dye(['#f2f2da', '#e6e6ca'], { y: [5, 32], grad: 1 }), lip = dye(['#ecedd2', '#e4e5ca'], { y: [5, 32], grad: 1 }), crease = dye(['#b2b397', '#a3a48c'], { y: [5, 32] });
const black = dye(['#2f2d28', '#282621'], { y: [7, 32] }), teal = dye(['#5fb8a4', '#57ad98'], { y: [8, 18] });
const orange = dye(['#ff9636', '#f88c2e', '#de7a2c', '#b0602e'], { y: [0, 15], grad: 0.8, start: 0.2, paint: p => (p[1] > 13.2 || (p[2] < -8 && p[1] > 8.2) ? { color: '#80503c', t: 0.7 } : 0) });
const claw = dye(['#f08a32', '#cf7130', '#a55c2e'], { y: [0, 11], grad: 2, start: 0 }), mandible = dye(['#bf7244', '#ae693f', '#915432'], { y: [4, 10], grad: 1.6, start: 0.2 });

const m = model();
m.joint('body', null, P(0, 7, 0));
m.joint('head', 'body', P(0, 6, -4));   // from here the eyes stay outside the shell in both strike poses
//                                           // eyes, mandibles and the flat front nod when it bites
const rings = EGG.map(r => ring(r));
const shrink = (r, f, dz) => { const c = scl(r.reduce(add), 1 / r.length); return r.map(p => add(lerp(c, p, f), [0, 0, dz])); };
skin(m, 'shell', 'body', [...rings, shrink(rings[7], 0.55, 1.2)], shell, { under: 0.5 });
m.box('body', [-10, 8, -13], [20, 16, 16], shell); m.box('body', [-9, 12, 3], [18, 14, 8], shell); m.box('body', [-7, 10, -7], [14, 22, 14], shell);   // fills the egg
disc(m, 'front_in', 'body', P(0, 6.2, -9.15), [0, 0.2, -1], 15.0, 9.0, shell, { deep: 2 });
disc(m, 'front', 'head', P(0, 6.25, -9.65), [0, 0.2, -1], 15.2, 9.0, shell, { deep: 2 });
// the fold: a second skin over the hind quarters, with a bright rolled edge
let deepest = 0; while (inside(add(RIM, scl(BACK, deepest)))) deepest += 0.05;
const cup = [[0, 0.35], [0.22, 0.5], [0.45, 0.55], [0.66, 0.5], [0.83, 0.45], [0.95, 0.3]].map(([f, o]) => foldRing(f * deepest, o));
skin(m, 'fold', 'body', [...cup, shrink(cup[5], 0.55, 0).map(p => add(p, scl(BACK, 0.9))), shrink(cup[5], 0.12, 0).map(p => add(p, scl(BACK, 1.2)))], fold, { under: 0.4 });
{ const last = cup[5], c = add(scl(last.reduce(add), 1 / last.length), scl(BACK, 1.2)); disc(m, 'fold_end', 'body', c, BACK, len(sub(last[0], last[6])) * 0.16, len(sub(last[3], last[10])) * 0.16, fold, { up: UP, deep: 2 }); }
const brim = foldRing(0, 0.42, 22), mid = scl(brim.reduce(add), 1 / 22);
brim.forEach((p, i) => { const q = brim[(i + 1) % 22]; if (Math.min(p[1], q[1]) > 9.4) line(m, 'brim' + i, 'body', [p, q], [2.2, 1.6], edge, sub(half(p, q), mid), { over: 0.35 }); });

/** A black hole with a swollen pale lip: two flat round plates, the black one a little in front. */
const hole = (name, parent, c, look, w, h, wide, high, up) => { const z = norm(look); disc(m, name + '_lip', parent, add(c, scl(z, high)), look, w + wide, h + wide, lip, { deep: 2.6, up }); disc(m, name, parent, add(c, scl(z, high + 0.35)), look, w, h, black, { deep: 1.2, up }); };
hole('holea_r', 'body', P(4.0, 15.3, -3.7), [0.5, 0.78, -0.4], 4.4, 3.6, 2.2, 0.2);
hole('holeb_r', 'body', P(6.1, 5.0, -7.9), [0.74, 0, -0.68], 4.2, 4.2, 2.4, 0.3);
hole('holec_r', 'body', P(8.1, 7.8, 0.6), [1, 0.05, 0.1], 4.2, 4.2, 2.4, 0.5);

// the big eyes: clean ovals leaning outward at the top, a slanting teal glint in the middle
const EYE = P(2.48, 6.45, -9.9), LOOK = [0.1, 0.2, -1], TILT = [0.3, 1, 0], z0 = norm(LOOK);
disc(m, 'eye_r', 'head', add(EYE, scl(z0, 0.15)), LOOK, 6.9, 7.8, black, { up: TILT, deep: 1.6 }); disc(m, 'glint_r', 'head', add(EYE, scl(z0, 0.5)), LOOK, 2.3, 4.0, teal, { up: TILT, deep: 1 });
// the small eyes on two swellings above them
const E2 = P(4.75, 9.7, -8.35), L2 = [0.55, 0.22, -0.8], z2 = norm(L2), T2 = [0.22, 1, 0];
disc(m, 'bump_r', 'body', add(E2, scl(z2, -0.3)), L2, 7.0, 7.8, shell, { up: T2, deep: 3 }); disc(m, 'bumpb_r', 'body', add(E2, scl(z2, 0.15)), L2, 5.2, 6.4, lip, { up: T2, deep: 2 }); disc(m, 'eye2_r', 'body', add(E2, scl(z2, 0.5)), L2, 2.9, 4.1, black, { up: T2, deep: 1.4 });
disc(m, 'mandroot_r', 'head', P(1.95, 4.35, -10.1), [0.1, 0.1, -1], 2.9, 2.9, black, { deep: 1.4 });
m.taper('mand_r', 'head', [P(1.95, 4.5, -9.4), P(2.35, 3.7, -10.2), P(1.8, 2.8, -10.7), P(0.6, 2.4, -10.8)], 2.4, 0.4, mandible, { ease: 1.8, parts: 9 });

// wings: long smooth leaves, thin at the root, widest past the middle, pointed; one thin darker midrib
const dir = norm([0.38, 0.55, 0.74]), root = P(4.0, 15.3, -3.5), look = [0.15, 0.6, -0.78];
const wing = dye(['#80604a', '#745644', '#6b5244'], { y: [31, 46], grad: 1, start: 0.4, alpha: 205, paint: fade3('#b8884f', { at: p => len(sub([Math.abs(p[0]), p[1], p[2]], root)), from: 17, to: 3 }) }), rib = dye(['#6a5040', '#5c4436'], { y: [31, 60] });
m.joint('wing_r', 'body', root);
sheet(m, 'vane_r', 'wing_r', root, add(root, scl(dir, 28.5)), t => (t < 0.6 ? 1.9 + 6.2 * Math.sin(Math.PI / 2 * t / 0.6) : 0.4 + 7.7 * Math.cos(Math.PI / 2 * (t - 0.6) / 0.4) ** 0.85), look, wing);
rod(m, 'rib_r', 'wing_r', [root, add(root, scl(dir, 26))], t => 0.55 - 0.2 * t, rib, { parts: 3 });

m.joint('leg_r0', 'body', P(5.9, 5.0, -7.6));
rod(m, 'leg_r0_up', 'leg_r0', [P(5.9, 5.2, -7.6), P(7.0, 1.9, -8.0)], t => [3.0 + 0.7 * t, 3.4 + 0.8 * t], orange, { parts: 3 });
m.taper('leg_r0_claw', 'leg_r0', [P(6.9, 2.3, -7.9), P(7.2, 1.2, -7.8), P(7.9, 0.5, -7.4), P(9.0, 0.1, -6.8)], 2.2, 0.4, claw, { parts: 8 });
m.joint('leg_r1', 'body', P(8.4, 7.7, 0.4));
m.taper('leg_r1_up', 'leg_r1', [P(8.3, 7.9, 0.4), P(9.0, 4.3, 0.5)], 2.1, 2.0, orange, { parts: 2 });
m.taper('leg_r1_mid', 'leg_r1', [P(8.95, 4.2, 0.3), P(9.6, 5.8, 2.9)], 2.0, 1.8, orange, { parts: 1 });
m.taper('leg_r1_low', 'leg_r1', [P(9.6, 5.9, 2.8), P(9.3, 0.1, 2.6)], 2.0, 0.5, claw, { parts: 6 });

m.mirror(/^(hole[abc]_r|eye_r|glint_r|eye2_r|bumpb?_r|mand_r|mandroot_r|wing_r$|leg_r[01]$)/, s => s.replace(/_r(?=_|\d|$)/, '_l'));

module.exports = { hatchling: m.done({ render: 'translucent' }) };
