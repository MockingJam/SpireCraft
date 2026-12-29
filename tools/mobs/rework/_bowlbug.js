// The body the four Bowlbugs share (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-29. The art is seen from 30 degrees in
// front of the side, a little from above; read off it (scaled so that the whole bug is 18 px tall):
//   * a head shell as tall as the bug's back: two lobes with a dark seam in the valley between them, 13 wide, leaning back at the
//     top; each lobe swells forward and falls off to a clean edge; every bug has its own outline (angular / petal / round / wavy);
//   * ONE round pale-cyan eye in the middle, low, in a collar that is light on top; a small upright black pupil, a glint;
//   * two gold mandibles rooted left and right of the eye, fat crescents with pointed tips that close in front of it, with a small
//     tooth on the inside, dark at the root;
//   * the abdomen is a bowl: round, paler than the head, a light wavy rim that rises to a lip at the back;
//   * four thin legs in three pieces: thigh down, shin out and up again, a pointed claw straight down; the front pair reaches
//     forward, the hind pair backward; a light ring round every hip;
//   * the load (boulder, egg, ball of silk, nectar) is as wide as the bowl and stands 3 px higher than the head.
// Bones the animation moves (SpireMobModel.bowlbug): body, head, mandible_l/r, load, leg_fl/fr/bl/br.
//
// All numbers are in pixels of the 18 px grid; the model is built K times as large, so that eye, seam and threads get enough
// texels. Smooth forms are lofts: rings of points, every facet between two rings is filled with plates that lie in its plane
// (a box may be a fraction of a texel larger or smaller than its texture: inflate).
const { model, solid, fade3, mottle3, clamp, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const K = 1.5, k = p => scl(p, K);
const cols = a => [0, 1, 2].map(i => a.map(r => r[i]));
/** solid() with heights and points in grid pixels. */
const tint = (ramp, o = {}) => solid(ramp, { ...o, ...(o.y ? { y: o.y.map(v => v * K) } : {}), paint: [].concat(o.paint || []).map(f => (p, n) => f(scl(p, 1 / K), n)) });

/** A box of any size (fractions too): o = a point, axes = its three directions, lo / size along them. The face at lo[2] + size[2] is exact. */
function block(m, name, parent, o, axes, lo, size, mat, mask) {
  const [w, h, d] = scl(size, K);
  let best;
  for (const W of [Math.floor(w), Math.ceil(w)]) for (const H of [Math.floor(h), Math.ceil(h)]) {
    if (W < 1 || H < 1) continue;
    const g = clamp((w - W + h - H) / 4, -0.4, 0.4), e = Math.abs(W + 2 * g - w) + Math.abs(H + 2 * g - h);
    if (!best || e < best.e - 1e-9) best = { W, H, g, e };
  }
  if (!best) best = { W: Math.max(1, Math.round(w)), H: Math.max(1, Math.round(h)), g: clamp((Math.min(w, h) - 1) / 2, -0.4, 0) };
  const { W, H, g } = best, D = Math.max(1, Math.round(d - 2 * g)), at = k(lo);
  const frame = { o: add(o, add(scl(axes[0], lo[0]), scl(axes[1], lo[1]))), u: axes[0], v: axes[1], n: axes[2], w: size[0], h: size[1], W, H };
  m._put(m._add(name, parent, k(o), cols(axes)), [at[0] + (w - W) / 2, at[1] + (h - H) / 2, at[2] + d - D - g], [W, H, D], typeof mat === 'function' ? mat(frame) : mat, { ...(Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {}), ...(mask ? { mask } : {}) });
  return name;
}
/** An upright box: centre and size. */
const brick = (m, name, parent, c, size, mat) => block(m, name, parent, c, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], scl(size, -0.5), size, mat);

const skin = f => f === 'south';   // of a facet only the outer face is drawn: plates cannot pierce each other
/**
 * One flat facet: the outline pts (convex, in order round it) filled with plates in its plane. The first ones stand on its edges
 * and give it straight sides; the acute corners they leave open are closed by plates sunk 0.3 behind them that reach past the
 * outline by up to `slack`: 0.2 stays under the next facet up to a bend of 50 degrees, sharper edges need 0.
 * inside = a point behind it.
 */
function poly(m, name, parent, pts, mat, { inside, max = 5, slack = 0.2 } = {}) {
  pts = pts.filter((p, i) => len(sub(p, pts[(i + 1) % pts.length])) > 0.06);
  let n = pts.reduce((s, p, i) => add(s, cross(p, pts[(i + 1) % pts.length])), [0, 0, 0]);
  if (pts.length < 3 || len(n) < 0.1) return;
  n = norm(n);
  const mid = scl(pts.reduce(add), 1 / pts.length);
  if (dot(n, sub(mid, inside)) < 0) { n = scl(n, -1); pts = [...pts].reverse(); }
  const edge = pts.map((p, i) => sub(pts[(i + 1) % pts.length], p)).sort((p, q) => len(q) - len(p))[0], U = norm(sub(edge, scl(n, dot(edge, n)))), V = cross(n, U);
  const flat = pts.map(p => [dot(sub(p, mid), U), dot(sub(p, mid), V)]), N = flat.length, xs = flat.map(p => p[0]), ys = flat.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const edges = flat.map((a, i) => { const b = flat[(i + 1) % N], l = Math.max(1e-6, Math.hypot(b[0] - a[0], b[1] - a[1])), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, l, u, v: [-u[1], u[0]] }; });
  const depth = (x, y) => Math.min(...edges.map(e => (x - e.a[0]) * e.v[0] + (y - e.a[1]) * e.v[1]));
  // the plates on the edges, the largest first: from s to t along edge e, h deep
  const C = 0.15;
  let open = [], made = 0;
  for (let x = x0 + C / 2; x < x0 + w; x += C) for (let y = y0 + C / 2; y < y0 + h; y += C) if (depth(x, y) >= 0) open.push([x, y]);
  const run = (e, d, tol) => {
    let lo = -tol, hi = e.l + tol;
    for (const q of edges) if (q !== e) {
      const nx = q.v[0] * e.u[0] + q.v[1] * e.u[1], ny = q.v[0] * e.v[0] + q.v[1] * e.v[1], c = (q.a[0] - e.a[0]) * q.v[0] + (q.a[1] - e.a[1]) * q.v[1] - tol;
      for (const y of [0, d]) { const r = c - ny * y; if (Math.abs(nx) < 1e-6) { if (r > 1e-6) return null; } else if (nx > 0) lo = Math.max(lo, r / nx); else hi = Math.min(hi, r / nx); }
    }
    return hi - lo > 0.36 ? [lo, hi] : null;
  };
  const hit = (e, s, t, d, k = 0) => p => { const x = (p[0] - e.a[0]) * e.u[0] + (p[1] - e.a[1]) * e.u[1], y = (p[0] - e.a[0]) * e.v[0] + (p[1] - e.a[1]) * e.v[1]; return x > s - k && x < t + k && y > -k && y < d + k; };
  for (const [n0, least, tol, sunk] of [[max, 0.25, 0.07, 0], [4, 0.03, 0.07 + slack, 0.3]]) for (let i = 0; i < n0; i++) {
    let best = { gain: least / C / C };
    for (const e of edges) if (e.l > 0.4) for (let d = 0.4; d < 16; d += 0.2) {
      const r = run(e, d, tol);
      if (!r) break;
      const gain = open.filter(hit(e, ...r, d)).length;
      if (gain > best.gain + 0.5) best = { gain, e, s: r[0], t: r[1], d };
    }
    if (!best.e) break;
    const { e, s, t, d } = best, dir = q => add(scl(U, q[0]), scl(V, q[1]));
    block(m, name + '_' + made, parent, add(mid, dir(e.a)), [dir(e.u), dir(e.v), n], [s, 0, -0.7 - sunk - made * 0.012], [t - s, d, 0.7], mat, skin);
    made++;
    // boxes come out up to 0.1 smaller than asked for: what lies that near to an inner edge still counts as open
    const near = hit(e, s, t, d, 0.05), sure = hit(e, s, t, d, sunk ? 0 : -0.1);
    open = open.filter(p => !(near(p) && (sure(p) || depth(...p) < 0.14)));
  }
}
/** A facet with four corners that is nearly a rectangle: one plate. Returns false if a corner would lie more than `far` off. */
function plate(m, name, parent, [a, b, c, d], mat, inside, far) {
  const mid = scl(add(add(a, b), add(c, d)), 0.25), e = add(sub(b, a), sub(c, d)), f = add(sub(d, a), sub(c, b));
  let n = cross(e, f), best;
  if (len(n) < 0.05) return true;
  n = scl(norm(n), dot(n, sub(mid, inside)) < 0 ? -1 : 1);
  for (const u0 of [e, cross(f, n)]) {
    if (len(u0) < 0.05) continue;
    const u = norm(sub(u0, scl(n, dot(u0, n)))), v = cross(n, u), q = [a, b, c, d].map(p => [Math.abs(dot(sub(p, mid), u)), Math.abs(dot(sub(p, mid), v))]), w = q.reduce((s, p) => s + p[0], 0) / 2, h = q.reduce((s, p) => s + p[1], 0) / 2;
    const off = Math.max(...q.map(p => Math.max(Math.abs(p[0] - w / 2), Math.abs(p[1] - h / 2))));
    if (!best || off < best.off) best = { off, u, v, w, h };
  }
  if (best.off > far) return false;
  block(m, name, parent, mid, [best.u, best.v, n], [-best.w / 2 - 0.07, -best.h / 2 - 0.07, -0.7], [best.w + 0.14, best.h + 0.14, 0.7], mat, skin);
  return true;
}
/**
 * The skin between rings of points (each ring the same number); only(i, j) picks facets; cap: 'first' | 'last' | 'both' closes
 * the ends; far: how far the corners of a facet may be off before it is cut to shape. A twisted facet is folded into two triangles.
 */
function loft(m, name, parent, rings, mat, { only = () => true, cap = '', far = 0.12, slack = 0.2 } = {}) {
  const centre = r => scl(r.reduce(add), 1 / r.length), all = scl(rings.map(centre).reduce(add), 1 / rings.length);
  for (let i = 0; i + 1 < rings.length; i++) {
    const [A, B] = [rings[i], rings[i + 1]], inside = scl(add(centre(A), centre(B)), 0.5);
    A.forEach((a, j) => { const j1 = (j + 1) % A.length, quad = [a, A[j1], B[j1], B[j]], nm = name + i + '_' + j; if (!only(i, j)) return;
      const [p, q, r, s] = quad, n = cross(sub(r, p), sub(s, q)), mid = scl(quad.reduce(add), 0.25), twist = len(n) < 0.1 ? 0 : dot(norm(n), sub(add(p, r), add(q, s))) / 2 * (dot(n, sub(mid, inside)) < 0 ? -1 : 1);
      if (Math.abs(twist) > 0.16 && far < 0.3) for (const [k, t] of (twist > 0 ? [[p, q, r], [p, r, s]] : [[q, r, s], [q, s, p]]).entries()) poly(m, nm + 'ab'[k], parent, t, mat, { inside, slack });
      else if (!plate(m, nm, parent, quad, mat, inside, far)) poly(m, nm, parent, quad, mat, { inside, slack }); });
  }
  if (cap === 'first' || cap === 'both') poly(m, name + '_a', parent, rings[0], mat, { inside: all, slack: 0 });
  if (cap === 'last' || cap === 'both') poly(m, name + '_z', parent, rings[rings.length - 1], mat, { inside: all, slack: 0 });
}
/** Eight points round c, flat sides at the axes: r = distance of the sides (one number or [along a, along b]). */
const octa = (c, r, a = [1, 0, 0], b = [0, 0, 1], n = 8) => { const [ra, rb] = [].concat(r, r), q = 0.98 / Math.cos(Math.PI / n); return Array.from({ length: n }, (_, i) => { const g = (i + 0.5) * 2 * Math.PI / n; return add(c, add(scl(a, Math.sin(g) * ra * q), scl(b, -Math.cos(g) * rb * q))); }); };
/** A round (eight-sided) disc: centre of its outer face, the way it looks, radius, thickness. */
function disc(m, name, parent, c, axis, r, thick, mat) {
  const n = norm(axis), u0 = norm(cross(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n)), v0 = cross(n, u0), w = 2 * r * Math.tan(Math.PI / 8);
  for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4, u = add(scl(u0, Math.cos(g)), scl(v0, Math.sin(g))), v = cross(n, u); block(m, name + (i ? '_' + i : ''), parent, c, [u, v, n], [-w / 2, -r, -thick - i * 0.015], [w, 2 * r, thick], mat); }
}
/** An upright eight-sided post round [x, z], r to its sides, from y0 to y1: what stands behind a loft. */
function post(m, name, parent, [x, z], r, y0, y1, mat) {
  const w = 2 * r * Math.tan(Math.PI / 8);
  for (let i = 0; i < 4; i++) { const g = i * Math.PI / 4, u = [Math.cos(g), 0, -Math.sin(g)], n = cross(u, [0, 1, 0]); block(m, name + (i ? '_' + i : ''), parent, [x, 0, z], [u, [0, 1, 0], n], [-w / 2, y0, -r], [w, y1 - y0, 2 * r], mat); }
}
/** A round-bent rod through points, w across and h high at each of them, in n pieces: thick in the middle, thin at the ends. */
function horn(m, name, parent, pts, ws, hs, n, mat) {
  const last = pts.length - 1, at = (P, q) => { const i = Math.min(last - 1, Math.floor(q)), t = q - i, [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(last, i + 2)]]; return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)); };
  const W = ws.map((w, i) => [w, hs[i]]);
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map(j => at(pts, j / n * last)), [w, h] = at(W, (i + 0.5) / n * last).map(v => Math.max(0.2, v)), u = norm(sub(b, a)), s = norm(cross([0, 1, 0], u)), o = w * 0.12 + 0.1;
    block(m, name + (i ? '_' + i : ''), parent, a, [s, cross(u, s), u], [-w / 2, -h / 2, i ? -o : 0], [w, h, len(sub(b, a)) + (i ? o : 0) + (i + 1 < n ? o : 0)], mat);
  }
}
/** A straight bar from a to b: w across, d deep, its outer face through a and b (looking along `out`), `over` past both ends. */
function rod(m, name, parent, a, b, out, [w, d], mat, { over = 0, proud = 0 } = {}) {
  const u = norm(sub(b, a)), n = norm(sub(out, scl(u, dot(out, u))));
  return block(m, name, parent, a, [u, cross(n, u), n], [-over, -w / 2, proud - d], [len(sub(b, a)) + 2 * over, w, d], mat);
}

/** Cuts an outline in space with the half space n * p <= d. */
function clip(pts, n, d) {
  const out = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], a = dot(n, p) - d, b = dot(n, q) - d;
    if (a <= 0) out.push(p);
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) out.push(add(p, scl(sub(q, p), a / (a - b))));
  });
  return out;
}
/** A solid bounded by planes [[normal, a point on it, material], ...]; planes without a material are not built. */
function cut(m, name, parent, planes) {
  const P = planes.map(([n, at, mat]) => { const u = norm(n); return { n: u, d: dot(u, at), mat }; });
  const all = P.map(({ n, d, mat }, i) => {
    const u = norm(cross(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(n, u), c = scl(n, d);
    let pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(c, add(scl(u, a * 60), scl(v, b * 60))));
    P.forEach((q, j) => { if (j !== i) pts = clip(pts, q.n, q.d); });
    return { i, n, d, mat, pts };
  }).filter(f => f.pts.length > 2);
  const pts = all.flatMap(f => f.pts), inside = scl(pts.reduce(add), 1 / pts.length);
  for (const f of all) if (f.mat) poly(m, name + f.i, parent, f.pts, typeof f.mat === 'function' ? f.mat(f, all) : f.mat, { inside });
}

// The renderer lifts walls by 1.17 and undersides by up to 1.4 against the game's light: colours above about 219 in a channel would clip
// (reds turn grey, gold turns olive), so the light ends of the ramps stay near that.
const under = (c, t = 0.85) => (p, n) => (n[1] < -0.25 ? { color: c, t } : 0);
// the head shell stands nearly upright up to the bend, leans back above it, and is tucked back below y 7.5
const KNEE = 7.5, FLAT = 0.7, C = [3, 8.7], BEND = 11, BENT = C[1] + (BEND - C[1]) / FLAT;
const edgeZ = y => -6.5 + (y < KNEE ? (KNEE - y) * 0.4 : (Math.min(y, BENT) - KNEE) * 0.16 + Math.max(0, y - BENT) * 0.48);
const frontZ = y => -7.45 + (Math.min(y, BEND) - KNEE) * 0.16 + Math.max(0, y - BEND) * 0.42;

/**
 * pal: shell / bowl = ramps light -> dark, low = underside of the bowl, seam = dark line, rim = pale edge of the bowl and collar; outline = right half of the
 * head shell seen from the front, [x, y] from the chin to the crown; tip = [chin y, crown y] at the seam; load(m) adds what is in
 * the bowl; rise = height of its rim; long = pixels the bowl is longer at the back.
 */
function bowlbug({ shell, bowl, low, seam, rim, gloss, gold: goldRamp, outline, tip, load, rise = 0, long = 0 }) {
  const m = model(), zc = 4.7 + long / 2;
  const streak = p => { const x = Math.abs(p[0]) + (p[1] - 11) * 0.12, t = clamp(1.7 - Math.abs(x - 2.6)) * clamp((3.8 - Math.abs(p[1] - 10.9)) / 1.3); return t > 0.03 ? { color: gloss, t: 0.45 * t } : 0; };
  const shellMat = tint(shell, { y: [2, 16], grad: 1.3, start: 0.2, paint: [mottle3(0.2, 6, 3), (p, n) => (n[2] < -0.8 ? streak(p) : n[2] > -0.35 ? 0.6 : 0.15), under(shell[2], 0.6)] });
  const rear = fade3(bowl[bowl.length - 1], { at: p => p[2] - zc - long / 2, from: 3, to: 7, amount: 0.55 });
  const bowlMat = tint(bowl, { y: [2.5, 9.5], grad: 1.4, start: 0, paint: [mottle3(0.2, 6, 6), rear, under(low)] });
  const rimMat = tint([rim, rim], { y: [2, 12], paint: fade3(bowl[1], { at: p => p[2] - zc, from: 3, to: 8, amount: 0.5 }) });
  const hipMat = tint([bowl[0], bowl[1], bowl[2]], { y: [4, 7.5], grad: 2, start: 0, paint: under(low) });
  const limb = tint(shell, { y: [0, 7], grad: 1.5, start: 0.2, paint: [mottle3(0.3, 3, 8), under(shell[2], 0.6)] });
  const gold = tint(goldRamp || ['#e2a62c', '#dda028', '#d59728', '#cb8c28'], { y: [3, 5.6], grad: 1, start: 0, paint: [fade3('#a1701a', { at: p => p[2], from: -8.4, to: -7, amount: 0.8 }), (p, n) => (n[1] < -0.3 ? { color: '#d08e28', t: 0.9 } : 0)] });
  // the eye is the brightest thing on the bug: drawn at full light, its shade painted; a dark edge where it meets the collar
  const eyeMat = tint(['#95f4e0', '#8ff0dc', '#80e0cc', '#62bca8'], { y: [3.5, 7], grad: 1.6, start: 0, glow: true, paint: p => (p[2] > -8.6 ? { color: '#428b79', t: 0.6 } : 0) });
  const flat = (c, o) => tint([c, c], o);

  m.joint('body', null, k([0, 6, 2]));
  // the bowl: rings from the foot up; the last one is the wavy rim, level at the sides, a lip at the back
  const rimAt = i => [8.9, 8.4, 9.1, 10.8][[0, 1, 2, 3, 3, 2, 1, 0][i]] + rise, RX = 6.5, RZ = 7.1 + long / 2;
  const rings = [[2.3, 0.6], [3.2, 0.87], [4.9, 0.98]].map(([y, f]) => octa([0, y, zc], [RX * f, RZ * f]));
  rings.push(octa([0, 0, zc], [RX, RZ]).map(([x, , z], i) => [x, rimAt(i), z + (i === 3 || i === 4 ? 0.7 : 0)]));
  loft(m, 'bowl', 'body', rings, bowlMat, { cap: 'first' });
  brick(m, 'bowl_core', 'body', [0, 6, zc], [7.4, 4.8, 8.4], bowlMat);
  rings[3].forEach((a, i) => { const b = rings[3][(i + 1) % 8], c = scl(add(a, b), 0.5); if (i !== 7) rod(m, 'rim_' + i, 'body', add(a, [0, -0.2, 0]), add(b, [0, -0.2, 0]), [c[0], 0, c[2] - zc], [0.67, 1], rimMat, { over: 0.08, proud: 0.14 }); });
  brick(m, 'neck', 'body', [0, 6.8, -2.6], [7, 5.5, 3], bowlMat);

  // the head shell: every lobe is a loft from the back over the edge to a flat front, the seam lies in the valley
  m.joint('head', 'body', k([0, 7, -2.6]));
  // a point is added where the shell bends, on the edge and on the seam, so that every facet stays flat
  const cutAt = outline.findIndex(p => p[1] > BENT), [qa, qb] = [outline[cutAt - 1], outline[cutAt]], bendX = qa[0] + (qb[0] - qa[0]) * (BENT - qa[1]) / (qb[1] - qa[1]);
  const P = [[0, tip[0]], ...outline.slice(0, cutAt), [bendX, BENT], ...outline.slice(cutAt), [0, tip[1]], [0, BENT]], N = P.length, isSeam = i => i === 0 || i >= N - 2;
  // dips of a wavy edge do not reach into the front
  const soft = P.map((p, i) => { if (isSeam(i) || i === cutAt + 1) return p; const a = P[i - 1], b = P[i + 1]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0 ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : p; });
  const ring = (src, f, z) => src.map((p, i) => { const [x, y] = C.map((c, k) => c + (p[k] - c) * f); return [isSeam(i) && f > FLAT ? 0 : x, y, z(y, i)]; });
  const seamZ = i => (i === 0 ? edgeZ(tip[0]) - 0.2 : i === N - 2 ? edgeZ(tip[1]) - 0.1 : frontZ(BEND) + 0.45);
  const edge = ring(P, 1, (y, i) => (isSeam(i) ? seamZ(i) : edgeZ(y) + 0.45)), front = ring(soft, FLAT, frontZ), back = ring(P, 0.86, y => -2.6 + (y - KNEE) * 0.12);
  loft(m, 'lobe_r', 'head', [back, edge], shellMat, { only: (i, j) => j < N - 2, cap: 'first' });
  loft(m, 'face_r', 'head', [edge, front], shellMat);
  poly(m, 'front_r', 'head', front.filter((p, i) => i <= cutAt + 1 || i === N - 1), shellMat, { inside: [3, 9, 3] });
  poly(m, 'front_ra', 'head', front.filter((p, i) => i >= cutAt + 1), shellMat, { inside: [3, 9, 3] });
  const L = norm([0, 1, 0.3]), B = norm([0, -0.3, 1]);
  block(m, 'core_r', 'head', [3, KNEE, -4.6], [[1, 0, 0], L, B], [-2.9, -1.2, -2], [3.9, tip[1] - KNEE - 0.6, 3.4], shellMat);
  brick(m, 'cheek_r', 'head', [2.15, 6.15, -3.7], [4.3, 3.5, 2.4], shellMat);
  m.mirror(/^(lobe_r|face_r|front_r|core_r|cheek_r)/, s => s.replace('_r', '_l'));
  // the seam: a thin line from the collar over the bend to the crown
  const S0 = [0, KNEE, frontZ(KNEE) + 0.45], S1 = [0, BENT, edge[N - 1][2]], S2 = edge[N - 2], out = [0, 0, -1];
  rod(m, 'seam', 'head', S0, S1, out, [0.67, 1.2], flat(seam), { over: 0.08, proud: 0.12 });
  rod(m, 'seam_up', 'head', S1, S2, out, [0.67, 1.2], flat(seam), { over: 0.08, proud: 0.12 });
  rod(m, 'seam_top', 'head', S2, back[N - 2].map((v, i) => (i ? v : 0)), [0, 1, 0], [0.67, 1], flat(seam), { over: 0.08, proud: 0.12 });

  // the collar, light on top, and the eye in it
  const E = [0, 5.3], hoop = (z, r) => octa([E[0], E[1], z], r, [1, 0, 0], [0, 1, 0]);
  const collar = tint([rim, shell[0], shell[2], shell[3]], { y: [2.8, 7.8], grad: 2.4, start: 0, paint: (p, n) => (n[2] < -0.7 ? { color: seam, t: 0.55 } : fade3(shell[1], { at: q => q[2], from: -7.6, to: -6, amount: 0.5 })(p, n)) });
  loft(m, 'collar', 'head', [hoop(-5.6, 2.75), hoop(-8.4, 2.6)], collar); loft(m, 'collar_in', 'head', [hoop(-8.4, 2.6), hoop(-8.55, 1.6)], collar, { far: 1 });
  brick(m, 'stalk', 'head', [0, 5.3, -6.2], [3.4, 3.4, 3], flat(seam));
  disc(m, 'ball', 'head', [0, 5.3, -9.2], [0, 0, -1], 1.85, 1.5, eyeMat);
  loft(m, 'bevel', 'head', [hoop(-9.15, 1.86), hoop(-10, 1.3)], eyeMat, { far: 1 });
  disc(m, 'iris', 'head', [0, 5.3, -10], [0, 0, -1], 1.3, 1, eyeMat);
  brick(m, 'pupil', 'head', [0.05, 5.25, -9.82], [0.67, 1.34, 0.55], flat('#0a0c0c'));
  brick(m, 'glint', 'head', [-0.7, 5.95, -9.8], [0.6, 0.67, 0.55], flat('#e4faf6', { glow: true }));

  // mandibles: fat crescents with a pointed tip turned in and up, a small tooth inside
  m.joint('mandible_l', 'head', k([-3.1, 5, -7]));
  horn(m, 'mand_l', 'mandible_l', [[-2.4, 5, -6.4], [-4, 4.8, -7.2], [-4.7, 4.4, -8.8], [-4.15, 4.05, -10.3], [-2.9, 4.05, -11.3], [-1.4, 4.9, -11.6]], [1.2, 1.6, 2, 1.9, 1.3, 0.25], [1.3, 1.5, 1.6, 1.5, 1.1, 0.25], 8, gold);
  m.taper('mand_l_tooth', 'mandible_l', [[-4.1, 4.3, -9], [-2.85, 4.6, -9.25]].map(k), 1.2 * K, 0.3 * K, gold, { parts: 4 });

  // legs: thigh, shin, claw; a light ring round the hip
  for (const [n, h, out, knee, ankle, toe] of [['leg_fl', [5, 5.6, -0.6], [1, 0, -0.75], [7.2, 2.3, -2.2], [8.3, 3.9, -6], [8.3, 0, -6.9]], ['leg_bl', [5.7, 5.3, 4.4 + long], [1, 0, 0.35], [7.7, 2.7, 6 + long], [8.2, 4, 8.6 + long], [8.2, 0, 8.9 + long]]]) {
    const L = p => [-p[0], p[1], p[2]], hind = n === 'leg_bl', f = hind ? 0.82 : 1;
    m.joint(n, 'body', k(L(h)));
    disc(m, 'hip' + n.slice(3), 'body', L(add(h, scl(norm(out), 0.3))), L(out), 1.3 * f, 1.2, hipMat);
    m.taper(n + '_thigh', n, [L(h), L(knee)].map(k), 1.7 * f * K, 1.5 * f * K, limb, { parts: 2 });
    m.taper(n + '_shin', n, [add(L(knee), [0, -0.1, 0.5]), L(add(scl(knee, 0.5), scl(ankle, 0.5))), L(ankle)].map(k), 1.6 * f * K, 1.1 * f * K, limb, { parts: 3 });
    m.taper(n + '_claw', n, [add(L(ankle), [0, 0.45, 0.1]), L(add(scl(ankle, 0.45), scl(toe, 0.55))), L(toe)].map(k), 1.5 * f * K, 0.25 * K, limb, { parts: 5, ease: 1.7 });
  }
  m.mirror(/^(mandible_l|leg_fl|leg_bl|hip_fl|hip_bl)/);

  m.joint('load', 'body', k([0, 8, zc + 0.4]));
  load(m, zc + 0.4);
  return m.done();
}

module.exports = { bowlbug, K, k, tint, block, brick, poly, loft, octa, disc, rod, cut, post, horn };
