// Sculpting kit (2026-12-28, user: the goal is a replica of how the monsters look in STS2). Two ideas make that possible:
//
// 1. Parts are placed by the POINTS they run between, measured on the art, not by angles. Every coordinate you pass is where
//    the part really is in the rest pose - also when its parent bone is turned; the kit works out pivots and rotations.
//      const m = model();
//      m.joint('body', null, [0, 8, 0]);                                     a bone the animation moves (no turn of its own)
//      m.box('body', [-5, 3, -6], [10, 7, 13], skin);                        an upright box: its lowest corner, its size
//      m.tilt('brow', 'head', [0, 12, -9], [8, 2, 4], [20, 0, 0], skin);     a box turned about its centre
//      m.bar('horn', 'head', [3, 14, -4], [6, 20, -2], [2, 2], bone);        a box running from one point to another
//      m.chain('tail', 'body', [[0,8,7], [0,7,14], [0,3,20]], [5, 3, 1], skin);     a bending row of bars: tail, tail_1 ...
//      m.taper('horn_r', 'head', [[3, 14, -4], [6, 19, -5], [5, 24, -2]], 3, 0.4, bone);   a curved rod that thins out: horns, claws, legs
//      m.card('fin_l', 'body', [-5, 9, -4], [-9, 13, 6], 6, fin, { face: [1, 0, 0], shape: leaf });   a flat cut-out
//      m.ball('eye', 'head', [0, 12, -8], [6, 6, 6], white);                 a rounded lump (box with cut edges)
//      m.ring('hoop', 'body', [0, 20, 0], 12, 16, [2, 3], gold, { axis: [0, 0, 1] });
//      m.tri('sail', 'body', [0, 9, -5], [0, 16, 2], [0, 9, 9], fin);        a flat triangle
//      m.spike('thorn', 'head', [0, 20, 0], [0, 24, 1], 2, 0, bone);         one box with ends of its own size: a cone, a funnel
//      m.skin('helm', 'head', [section(...), section(...), ...], steel);     a smooth hull through a row of outlines, no seams
//      m.tube('arm', 'body', [[[5,20,0], 3], [[8,14,0], 2]], cloth);         the same round a line of points with their sizes
//      m.plate('flap', 'body', [tl, tr, br, bl], 0.6, steel);                a plate with four corners of your own
//      m.mirror(/^(leg_fl|fin_l)/);                                          the same parts on the other side (_l -> _r)
//      module.exports = { nibbit: m.done() };
//    Pixels, x to the right when you look at its face, y up, ground 0, the front is -z. Left parts (_l) are at x < 0.
//    Thickness, box and card sizes must be whole pixels (lengths of bars and chains are rounded for you).
//
// 2. Colours are painted in SPACE, not box by box (material: solid(...)), so shading, stripes, spots and bellies run on
//    across all the boxes of a body and the seams disappear. What you pick from the art is what you get (no toning).
//      const hide = solid(['#3aa088', '#1f8a72', '#14654f', '#0c4034'], { y: [2, 14], paint: [
//        stripe3('#0d4a3c', { at: p => p[2] + Math.abs(p[0]) * 0.4, period: 5, width: 1.6 }),
//        fade3('#8fd0a8', { at: p => p[1], from: 5, to: 2 }) ] });
//    The ramp goes from light (top of the body) to dark (underside). A paint function gets the point p = [x, y, z] and the
//    normal n, and returns a number (steps darker, negative = lighter), a colour, or { color, t }; they are laid over each other.
'use strict';
const { B } = require('./kit');

// ---------------------------------------------------------------- rotations: rows, space x right, y up, z back
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), scl = (a, k) => a.map(v => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(...a), norm = a => { const l = len(a); if (l < 1e-9) throw new Error('two points are the same'); return scl(a, 1 / l); };
const T3 = m => [0, 1, 2].map(i => m.map(r => r[i])), mul3 = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j])), app3 = (m, v) => m.map(r => dot(r, v));
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], F = [1, -1, 1], flip = m => m.map((r, i) => r.map((v, j) => v * F[i] * F[j]));   // model space has y down
function fromAngles([x, y, z]) {
  const [cx, sx, cy, sy, cz, sz] = [x, y, z].flatMap(d => [Math.cos(rad(d)), Math.sin(rad(d))]);
  return flip([[cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx], [sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx], [-sy, cy * sx, cy * cx]]);
}
function toAngles(q) {
  const m = flip(q), b = Math.asin(Math.max(-1, Math.min(1, -m[2][0])));
  if (Math.abs(Math.cos(b)) < 1e-6) return [0, deg(b), deg(Math.atan2(-m[0][1], m[1][1]))];
  return [Math.atan2(m[2][1], m[2][2]), b, Math.atan2(m[1][0], m[0][0])].map(deg);
}
/** Axes of a box whose length (local y) runs along d; its thickness (local z) points as near to `ref` as it can. */
function basis(d, ref) {
  const y = norm(d);
  let r = ref || (Math.abs(y[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1]), z = sub(r, scl(y, dot(r, y)));
  if (len(z) < 1e-3) { r = Math.abs(y[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]; z = sub(r, scl(y, dot(r, y))); }
  z = norm(z);
  return T3([cross(y, z), y, z]);
}
const r3 = v => +v.toFixed(3), whole = (v, what) => { if (!Number.isInteger(v) || v < 0) throw new Error(what + ' must be a whole number of pixels, got ' + v); return v; };

class Model {
  constructor() { this.bones = []; this.map = {}; }
  /** Adds a bone at the real point P with the real turn Q (both in the rest pose). */
  _add(name, parent, P, Q) {
    if (this.map[name]) throw new Error('there is already a bone called ' + name);
    const p = parent ? this.map[parent] : null;
    if (parent && !p) throw new Error(name + ': no bone called ' + parent + ' yet');
    const pivot = (p ? add(p.bone.pivot, app3(T3(p.Q), sub(P, p.P))) : P).map(r3), rot = toAngles(p ? mul3(T3(p.Q), Q) : Q).map(r3);
    const bone = { name, ...(parent ? { parent } : {}), pivot, ...(rot.some(a => Math.abs(a) > 0.01) ? { rot } : {}), cubes: [] };
    this.bones.push(bone);
    return (this.map[name] = { bone, P, Q, parent });
  }
  /** Puts a box into a bone; lo = its lowest corner relative to the bone's point, along the bone's own axes. */
  _put(e, lo, size, mat, extra) {
    size.forEach(v => whole(v, e.bone.name + ': box sizes'));
    if (!mat) throw new Error(e.bone.name + ': no material');
    e.bone.cubes.push(B(add(e.bone.pivot, lo).map(r3), size, mat, extra || {}));
    return e.bone.name;
  }
  /** A bone with no turn of its own: body, head, jaw, arms, legs ... - whatever the animation moves, turning about P. */
  joint(name, parent, P) { this._add(name, parent, P, I3); return name; }
  /** An upright box in a joint: `from` is its lowest corner (smallest x, y, z). */
  box(bone, from, size, mat, extra) {
    const e = this.map[bone];
    if (!e) throw new Error('no bone called ' + bone + ' yet');
    if (e.Q.some((r, i) => r.some((v, j) => Math.abs(v - I3[i][j]) > 1e-6))) throw new Error(bone + ' is turned: put upright boxes into a joint');
    return this._put(e, sub(from, e.P), size, mat, extra);
  }
  /** A box turned about its centre: rot = [rx, ry, rz] degrees. rx > 0 tips its top forward, rz > 0 tips its top to +x, ry > 0 turns its front to -x. */
  tilt(name, parent, centre, size, rot, mat, extra) { return this._put(this._add(name, parent, centre, fromAngles(rot)), scl(size, -0.5), size, mat, extra); }
  /**
   * A box from point a to point b, [w, d] thick: d is measured along `ref` (default: front to back; up and down for a bar
   * that itself runs front to back), w across it. over: pixels it reaches past both ends.
   */
  bar(name, parent, a, b, [w, d], mat, { ref, over = 0, ...extra } = {}) {
    const v = sub(b, a), l = len(v), n = Math.max(1, Math.ceil(l + over * 2 - 0.3));
    return this._put(this._add(name, parent, a, basis(v, ref)), [-w / 2, (l - n) / 2, -d / 2], [whole(w, name + ': w'), n, whole(d, name + ': d')], mat, extra);
  }
  /**
   * Bars through a row of points, each one a child of the one before (a tail, tentacle, horn, arm, neck, long body).
   * widths: one per bar, a number or [w, d]; mat: a material or i => material. The bones are name, name_1, name_2 ... or `names`.
   */
  chain(name, parent, pts, widths, mat, { ref, names, over, ...extra } = {}) {
    const out = [];
    let z = ref;
    for (let i = 0; i + 1 < pts.length; i++) {
      const wd = widths[Math.min(i, widths.length - 1)], [w, d] = Array.isArray(wd) ? wd : [wd, wd], v = sub(pts[i + 1], pts[i]), l = len(v), Q = basis(v, z);
      z = T3(Q)[2];
      // reach into the next bar as far as the bend opens a gap
      const bend = (a, b) => { const c = Math.min(1, Math.max(-0.5, dot(norm(a), norm(b)))); return Math.min(w, d || w) / 2 * Math.sqrt((1 - c) / (1 + c)); };
      const lo = over ?? (i ? bend(v, sub(pts[i], pts[i - 1])) : 0), hi = over ?? (i + 2 < pts.length ? bend(v, sub(pts[i + 2], pts[i + 1])) : 0), n = Math.max(1, Math.round(l + lo + hi + 0.2));
      const nm = names ? names[i] : i ? name + '_' + i : name;
      this._put(this._add(nm, i ? out[i - 1] : parent, pts[i], Q), [-w / 2, -lo + (l + lo + hi - n) / 2, -d / 2], [whole(w, nm + ': w'), n, whole(d, nm + ': d')], typeof mat === 'function' ? mat(i) : mat, extra);
      out.push(nm);
    }
    return out;
  }
  /**
   * A tapering rod through a row of points, bending smoothly: horns, claws, thorns, teeth, beaks, tails, tentacles, limbs. It
   * runs from w0 at the first point to w1 at the last without ledges: box sizes are whole pixels, but each piece is shrunk
   * by a fraction of one, so widths may be fractions too (w1 = 0.3 is a sharp tip). w0 / w1: a number or [across, deep], deep
   * measured along `ref` as in bar(). parts: how many pieces (default about one per 2 px); ease > 1 stays thick for longer and
   * < 1 thins early; curve: false keeps the corners of the row. All pieces hang on `parent`; returns their names.
   */
  taper(name, parent, pts, w0, w1, mat, { parts, ref, ease = 1, curve = true, ...extra } = {}) {
    const pair = v => (Array.isArray(v) ? v : [v, v]), A = pair(w0), Z = pair(w1), out = [], fine = [], K = 16, last = pts.length - 1;
    for (let i = 0; i < last; i++) for (let j = 0; j < K; j++) {
      const t = j / K, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(last, i + 2)]];
      fine.push([0, 1, 2].map(k => (curve && last > 1 ? 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) : b[k] + (c[k] - b[k]) * t)));
    }
    fine.push(pts[last]);
    const dist = [0];
    for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + len(sub(fine[i], fine[i - 1])));
    const total = dist[dist.length - 1], n = parts ?? Math.max(last, Math.min(12, Math.max(2, Math.round(total / 2), Math.min(Math.floor(total / 0.8), Math.ceil(Math.max(...A.map((v, k) => Math.abs(v - Z[k]))) / 0.5)))));
    const at = q => { const D = q * total, i = Math.max(1, dist.findIndex(v => v >= D - 1e-9)), t = (D - dist[i - 1]) / Math.max(1e-9, dist[i] - dist[i - 1]); return add(fine[i - 1], scl(sub(fine[i], fine[i - 1]), t)); };
    const P = Array.from({ length: n + 1 }, (_, i) => at(i / n)), V = P.slice(1).map((p, i) => sub(p, P[i]));
    let z = ref;
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) ** ease, w = A[0] + (Z[0] - A[0]) * t, d = A[1] + (Z[1] - A[1]) * t, l = len(V[i]), Q = basis(V[i], z);
      z = T3(Q)[2];
      const bend = (a, b) => { const c = Math.min(1, Math.max(-0.5, dot(norm(a), norm(b)))); return Math.min(w, d) / 2 * Math.sqrt((1 - c) / (1 + c)); };
      const lo = i ? bend(V[i], V[i - 1]) + 0.25 : 0, hi = i + 1 < n ? bend(V[i + 1], V[i]) + 0.25 : 0;   // a little into each neighbour
      const W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.42, (w - W) / 2), D = Math.max(1, Math.round(d - 2 * g)), N = Math.max(1, Math.round(l + lo + hi - 2 * g)), nm = i ? name + '_' + i : name;
      this._put(this._add(nm, parent, P[i], Q), [-W / 2, (l + hi - lo - N) / 2, -D / 2], [W, N, D], typeof mat === 'function' ? mat(i) : mat, { ...extra, ...(Math.abs(g) > 0.005 ? { inflate: r3(g) } : {}) });
      out.push(nm);
    }
    return out;
  }
  /**
   * Puts a free-form box into a bone of its own: at(sx, sy, sz) = the real point of the corner on that side (-1 / 1: left / right,
   * below / above, front / back, along the axes Q). size: how many pixels of texture it gets; the shape does not depend on it.
   * skip: sides that never show (north = front, south, east = left, west, up, down).
   */
  _free(name, parent, centre, Q, at, size, mat, extra) {
    const e = this._add(name, parent, centre, Q), back = T3(Q), S = size.map((v, i) => (i === 2 && v === 0 ? 0 : Math.max(1, Math.round(v)))), shape = [];
    for (let i = 0; i < 8; i++) {   // the order of tidy.js corners(): bit 2 is the lower end, y counts down
      const s = [i & 1 ? 1 : -1, i & 2 ? -1 : 1, i & 4 ? 1 : -1], l = app3(back, sub(at(...s), centre));
      shape.push([l[0] - s[0] * S[0] / 2, s[1] * S[1] / 2 - l[1], l[2] - s[2] * S[2] / 2].map(r3));
    }
    return this._put(e, scl(S, -0.5), S, mat, { ...extra, shape });
  }
  /**
   * One box from a to b whose ends have sizes of their own, fractions allowed: w0 at a, w1 at b (a number or [across, deep], deep
   * along `ref` as in bar()). w1 = 0: a real point - thorns, claws, teeth; also funnels, wedges and rods of any thickness.
   */
  spike(name, parent, a, b, w0, w1, mat, { ref, ...extra } = {}) {
    const pair = v => (Array.isArray(v) ? v : [v, v]), A = pair(w0), Z = pair(w1), v = sub(b, a), Q = basis(v, ref), [X, , D] = T3(Q);
    const at = (x, y, z) => { const [p, [w, d]] = y > 0 ? [b, Z] : [a, A]; return add(p, add(scl(X, x * w / 2), scl(D, z * d / 2))); };
    return this._free(name, parent, scl(add(a, b), 0.5), Q, at, [Math.max(A[0], Z[0]), len(v), Math.max(A[1], Z[1])], mat, { ...extra, skip: [...(extra.skip || []), ...(Math.max(...Z) < 0.05 ? ['up'] : []), ...(Math.max(...A) < 0.05 ? ['down'] : [])] });
  }
  /**
   * A smooth, closed hull through a row of outlines (from section(), all with the same even number of points, which may lie
   * anywhere): heads, helmets, limbs, bodies, balls, funnels. Neighbouring rows share their corners, so there are no steps and no
   * slits. Costs half as many boxes per row as the outline has points; only the outside is drawn. ends: [first, last] closed? cap:
   * the material of the closed ends, if it is another one (the dark inside of a cuff). hollow: true for one that is open where the
   * player can look in (a skirt), so that what is inside it stays. mat: a material or row => material. A row must lie further along
   * than the one before, by a hair at least (a ledge). The bones are name, name_1, name_2 ...
   */
  skin(name, parent, rows, mat, { ends = [true, true], cap, ...extra } = {}) {
    const n = rows[0].length, out = [], mid = ps => scl(ps.reduce(add), 1 / ps.length);
    if (n % 2 || n < 4 || rows.some(r => r.length !== n)) throw new Error(name + ': the outlines of a skin need the same even number of points, at least 4');
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < (n > 4 ? n / 2 : 1); i++) {
      const [L, U] = [rows[j], rows[j + 1]], k = i + n / 2, k1 = (k + 1) % n, front = mid([L[i], L[i + 1], U[i], U[i + 1]]), back = mid([L[k], L[k1], U[k], U[k1]]), up = sub(mid(U), mid(L));
      const skip = n > 4 ? ['east', 'west', 'up', 'down'] : [...(j === 0 && ends[0] ? [] : ['down']), ...(j + 2 === rows.length && ends[1] ? [] : ['up'])];
      const wide = Math.max(...[[L, i, i + 1], [U, i, i + 1], [L, k, k1], [U, k, k1]].map(([r, a, b]) => len(sub(r[a], r[b])))), high = Math.max(...[i, i + 1, k, k1].map(a => len(sub(U[a], L[a]))));
      const Q = basis(up, sub(back, front)), turned = dot(T3(Q)[0], sub(add(L[i + 1], U[i + 1]), add(L[i], U[i]))) < 0;   // rows given from top to bottom
      const nm = out.length ? name + '_' + out.length : name, at = (x, y, z) => (y > 0 ? U : L)[z < 0 ? (x < 0 !== turned ? i : i + 1) : (x < 0 !== turned ? k1 : k)];
      out.push(this._free(nm, parent, mid([front, back]), Q, at, [wide, high, n === 4 ? len(sub(back, front)) : 1], typeof mat === 'function' ? mat(j) : mat, { ...extra, skip }));
    }
    // the ends of a round one: strips side by side, each a box of which only the outside is drawn
    if (n > 4) for (const last of [false, true]) {
      if (!ends[last ? 1 : 0]) continue;
      const r = rows[last ? rows.length - 1 : 0], away = sub(mid(r), mid(rows[last ? rows.length - 2 : 1]));
      for (let i = 0; i < n / 2 - 1; i++) {
        const q = [r[i], r[i + 1], r[n - 2 - i], r[n - 1 - i]], face = cross(sub(q[2], q[0]), sub(q[3], q[1]));
        if (len(face) < 1e-3) continue;
        out.push(this.plate(name + (last ? '_z' : '_a') + i, parent, dot(face, away) < 0 ? q.reverse() : q, 1, cap || (typeof mat === 'function' ? mat(last ? rows.length - 2 : 0) : mat), { ...extra, skip: ['south', 'east', 'west', 'up', 'down'] }));
      }
    }
    return out;
  }
  /** skin() along a line: rows of [point, size], from one end to the other; size, front, n, flat, k and lift as in section() (k and lift also get the number of the row). */
  tube(name, parent, rows, mat, { front = [0, 0, -1], n, flat, k, lift, ...o } = {}) {
    const at = i => rows[Math.max(0, Math.min(rows.length - 1, i))][0];
    return this.skin(name, parent, rows.map(([p, size], i) => section(p, sub(at(i + 1), at(i - 1)), front, size, { n, flat, k: k && (g => k(g, i)), lift: lift && (g => lift(g, i)) })), mat, o);
  }
  /**
   * A plate with corners of your own: [top left, top right, bottom right, bottom left] of its outer side as seen from outside (two
   * may be the same point), `th` thick inward (0: a flat cut-out, for a mask). px: how many pixels of texture it gets, if more than its size.
   */
  plate(name, parent, [tl, tr, br, bl], th, mat, { px, ...extra } = {}) {
    const out = norm(cross(sub(br, tl), sub(bl, tr))), top = scl(add(tl, tr), 0.5), low = scl(add(bl, br), 0.5), inner = scl(out, -th), c = add(scl(add(top, low), 0.5), scl(inner, 0.5));
    const at = (x, y, z) => add(y > 0 ? (x < 0 ? tl : tr) : x < 0 ? bl : br, z < 0 ? [0, 0, 0] : inner);
    return this._free(name, parent, c, basis(sub(top, low), scl(out, -1)), at, [...(px || [Math.max(len(sub(tl, tr)), len(sub(bl, br))), Math.max(len(sub(tl, bl)), len(sub(tr, br)))]), th], mat, extra);
  }
  /**
   * A flat cut-out from a (its root) to b (its tip), `width` wide: fins, leaves, feathers, hair, cloth. face: the direction
   * its flat side looks. shape(t) = how much of the width is left at t (0 root .. 1 tip), or mask(u, v, w, h) with u across
   * and v from root to tip, true = keep the pixel.
   */
  card(name, parent, a, b, width, mat, { face = [1, 0, 0], shape, mask, ...extra } = {}) {
    const cut = mask ? (f, x, y, w, h) => mask(x, h - 1 - y, w, h) : shape ? (f, x, y, w, h) => Math.abs(x + 0.5 - w / 2) <= Math.max(0.5, shape((h - y - 0.5) / h) * w / 2) : undefined;
    return this.bar(name, parent, a, b, [width, 0], mat, { ref: face, ...extra, ...(cut ? { mask: cut } : {}) });
  }
  /** A flat triangle through three points (edge pixels are stepped: lay it over something solid, or use it for sails and shards). */
  tri(name, parent, a, b, c, mat, extra) {
    const base = sub(b, a), y = norm(base), t = dot(sub(c, a), y), foot = add(a, scl(y, t)), out = sub(c, foot), h = len(out), l = len(base);
    // the card stands on the edge a-b: local x along the edge, local y toward c
    const lo = Math.min(0, t), hi = Math.max(l, t), w = Math.max(1, Math.ceil(hi - lo)), n = Math.max(1, Math.ceil(h)), Yv = norm(out), Q = T3([y, Yv, cross(y, Yv)]);
    return this._put(this._add(name, parent, a, Q), [lo, 0, 0], [w, n, 0], mat, { ...extra, mask: (f, px, py, W, H) => { const u = px + 0.5 + lo, k = (H - py - 0.5) / h; return u >= t * k - 0.3 && u <= l + (t - l) * k + 0.3; } });
  }
  /**
   * A rounded lump: a box of [w, h, d] with all its edges cut at 45 degrees. cut = how deep (default a quarter to a third of the
   * smallest side). flat: 'down' keeps the bottom edges square (something standing on the ground), 'up' the top ones.
   */
  ball(name, parent, c, [w, h, d], mat, { cut, flat, ...extra } = {}) {
    const n = cut ?? Math.max(1, Math.round(Math.min(w, h, d) * 0.29)), e = this._add(name, parent, c, I3), S = [w, h, d], half = scl(S, 0.5), face = Math.max(1, Math.round(n * Math.SQRT2)), t = Math.max(1, Math.ceil(n * 0.75));
    const down = flat === 'down' ? 0 : n, up = flat === 'up' ? 0 : n;
    // three boxes crossing: each reaches the full size on one axis
    this._put(e, [-w / 2, -h / 2 + down, -d / 2 + n], [w, h - down - up, d - 2 * n], mat, extra);
    this._put(e, [-w / 2 + n, -h / 2 + down, -d / 2], [w - 2 * n, h - down - up, d], mat, extra);
    this._put(e, [-w / 2 + n, -h / 2, -d / 2 + n], [w - 2 * n, h, d - 2 * n], mat, extra);
    // and a slab over every edge, turned by 45 degrees; ax = the axis the edge runs along
    let k = 0;
    for (const ax of [1, 0, 2]) for (const s of [-1, 1]) for (const q of [-1, 1]) {
      const [i, j] = [0, 1, 2].filter(a => a !== ax);
      if (ax !== 1) { const sy = i === 1 ? s : q; if ((sy < 0 && !down) || (sy > 0 && !up)) continue; }
      const out = [0, 0, 0]; out[i] = s; out[j] = q;
      const mid = [0, 0, 0]; mid[i] = s * (half[i] - n / 2); mid[j] = q * (half[j] - n / 2);
      const along = [0, 0, 0]; along[ax] = 1;
      let L = S[ax] - 2 * n, shift = 0;
      if (ax === 1) { L = h - down - up; shift = (down - up) / 2; }
      if (L <= 0) continue;
      const z = norm(out), C = add(c, sub(mid, scl(z, t / 2))); if (ax === 1) C[1] += shift;
      const Q = T3([cross(along, z), along, z]);
      this._put(this._add(name + '_e' + k++, name, C, Q), [-face / 2, -L / 2, -t / 2], [face, L, t], mat, extra);
    }
    return name;
  }
  /** Bars in a circle round c: n of them, [thick outward, thick along the axis]; from / to in degrees (0 = right, 90 = up) for an open arc. */
  ring(name, parent, c, radius, n, [w, d], mat, { axis = [0, 0, 1], from = 0, to = 360, ...extra } = {}) {
    const a = norm(axis), u0 = Math.abs(a[1]) > 0.9 ? [1, 0, 0] : norm(cross([0, 1, 0], a)), v0 = cross(a, u0), at = g => add(c, add(scl(u0, Math.cos(rad(g)) * radius), scl(v0, Math.sin(rad(g)) * radius))), out = [];
    this._add(name, parent, c, I3);
    for (let i = 0; i < n; i++) out.push(this.bar(name + '_s' + i, name, at(from + (to - from) * i / n), at(from + (to - from) * (i + 1) / n), [w, d], mat, { ref: a, over: w / 2 * Math.tan(rad((to - from) / n / 2)), ...extra }));
    return out;
  }
  /** Copies every bone whose name matches (and what hangs on it) to the other side, x -> -x: _l -> _r, _fl -> _fr, _l0 -> _r0 (or rename(name)). */
  mirror(match, rename = s => s.replace(/_([fbm]?)l(?=_|\d|$)/, '_$1r')) {
    const picked = new Set();
    for (const b of this.bones) if (match.test(b.name) || (b.parent && picked.has(b.parent))) picked.add(b.name);
    for (const b of this.bones.filter(x => picked.has(x.name))) {
      const e = this.map[b.name], name = rename(b.name), M = e.Q.map((r, i) => r.map((v, j) => v * (i === 0 ? -1 : 1) * (j === 0 ? -1 : 1)));
      if (name === b.name) throw new Error('mirror: ' + b.name + ' would keep its name (it needs _l in it)');
      const f = this._add(name, b.parent && (picked.has(b.parent) ? rename(b.parent) : b.parent), [-e.P[0], e.P[1], e.P[2]], M);
      for (const c of b.cubes) { const lo = sub(c.from, b.pivot); f.bone.cubes.push({ ...c, from: add(f.bone.pivot, [-lo[0] - c.size[0], lo[1], lo[2]]).map(r3), mirrored: !c.mirrored, ...(c.shape ? { shape: c.shape.map((_, i) => [-c.shape[i ^ 1][0], c.shape[i ^ 1][1], c.shape[i ^ 1][2]]) } : {}),
        ...(c.skip ? { skip: c.skip.map(s => ({ east: 'west', west: 'east' })[s] || s) } : {}) }); }
    }
  }
  /** The finished spec. render: 'cutout', or 'translucent' for a see-through body. */
  done(o = {}) { return { render: 'cutout', tone: { sat: 1, knee: 1, keep: 1 }, ...o, bones: this.bones }; }
}
const model = () => new Model();

/**
 * An outline for skin(): n points round `centre`, across the line `axis`, starting at the front and going round to the right (seen
 * with the axis up). front: the direction that counts as front. size: the radius out to the points, a number or [to the sides,
 * to the front and back]. flat: a flat side faces the front instead of an edge. k(angle) scales a point, lift(angle) moves it
 * along the axis (angle in degrees: 0 front, 90 right, 180 back, -90 left).
 */
function section(centre, axis, front, size, { n = 8, flat = false, k, lift } = {}) {
  const y = norm(axis), f = norm(sub(front, scl(y, dot(front, y)))), r = cross(f, y), [a, b] = Array.isArray(size) ? size : [size, size];
  return Array.from({ length: n }, (_, i) => {
    let g = (i - (flat ? 0.5 : 0)) * 360 / n; if (g > 180) g -= 360;
    const s = k ? k(g) : 1;
    return add(add(centre, scl(y, lift ? lift(g) : 0)), add(scl(r, a * s * Math.sin(rad(g))), scl(f, b * s * Math.cos(rad(g)))));
  });
}

// ---------------------------------------------------------------- outlines for card(): width left at t (0 root .. 1 tip)
const leaf = t => Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.8, spikeShape = t => 1 - t, blade = t => (t < 0.75 ? 1 : (1 - t) / 0.25), drop = t => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), fan = t => 0.35 + 0.65 * t;

// ---------------------------------------------------------------- materials painted in space
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const hash3 = (x, y, z, s = 0) => { let v = (x * 374761393 + y * 668265263 + z * 1274126177 + s * 2246822519) ^ 0x5bd1e995; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
/** Soft noise in space, 0..1, blobs about `size` pixels wide. */
function noise3(p, size = 5, seed = 1) {
  const q = p.map(v => v / size), i = q.map(Math.floor), f = q.map((v, k) => smooth(v - i[k]));
  let s = 0;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) s += hash3(i[0] + a, i[1] + b, i[2] + c, seed) * (a ? f[0] : 1 - f[0]) * (b ? f[1] : 1 - f[1]) * (c ? f[2] : 1 - f[2]);
  return s;
}
/**
 * A material whose shading runs through space. ramp: colours from light to dark. y: [lowest, highest] point of the part it
 * covers: the ramp is spread between them (default: the whole model). grad: how much of the ramp the height uses (0..4, default
 * 2.2); start: where it begins (default 0.7). paint: one function or a list. alpha < 255 needs done({ render: 'translucent' }).
 */
const solid = (ramp, o = {}) => ({ ramp, smooth: true, ...(o.alpha ? { alpha: o.alpha } : {}), ...(o.glow ? { emissive: true } : {}), solid: { y: o.y, grad: o.grad ?? 2.2, start: o.start ?? 0.7, paint: [].concat(o.paint || []) } });
/** Bands across `at(p)` (default: along the body, z): period and width in pixels; soft edges; where(p) limits them. */
const stripe3 = (color, { at = p => p[2], period = 6, width = 2, soft = 0.8, amount = 0.85, where } = {}) => (p, n) => {
  if (where && !where(p, n)) return 0;
  const v = ((at(p) % period) + period) % period, d = Math.abs(v - period / 2) - width / 2, t = smooth(0.5 - d / Math.max(0.01, soft)) * amount;
  return t > 0.02 ? { color, t } : 0;
};
/** Round spots (blobs in space): one per cell of `cell` pixels at most, radius about r. */
const spot3 = (color, { cell = 6, r = 1.8, seed = 1, amount = 0.9, chance = 0.7, soft = 0.35, where } = {}) => (p, n) => {
  if (where && !where(p, n)) return 0;
  const i = p.map(v => Math.floor(v / cell));
  let best = 9;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
    const [x, y, z] = [i[0] + a, i[1] + b, i[2] + c];
    if (hash3(x, y, z, seed + 9) > chance) continue;
    const q = [hash3(x, y, z, seed), hash3(x, y, z, seed + 1), hash3(x, y, z, seed + 2)].map((v, k) => ([x, y, z][k] + 0.2 + v * 0.6) * cell);
    best = Math.min(best, len(sub(p, q)) / (r * (0.7 + 0.6 * hash3(x, y, z, seed + 3))));
  }
  const t = smooth((1 + soft - best) / (2 * soft)) * amount;
  return t > 0.02 ? { color, t } : 0;
};
/** Another colour that comes in as at(p) goes from `from` to `to` (a pale belly, a dark tail tip, a blush). */
const fade3 = (color, { at = p => p[1], from, to, amount = 1, where } = {}) => (p, n) => { if (where && !where(p, n)) return 0; const t = smooth((at(p) - from) / (to - from)) * amount; return t > 0.02 ? { color, t } : 0; };
/** Large soft lighter and darker patches, like brush work: up to `amount` steps each way. */
const mottle3 = (amount = 0.5, size = 5, seed = 1) => p => (noise3(p, size, seed) - 0.5) * 2 * amount;
/** Faces that look up / down get lighter or darker by `k` steps on top of the shading (rims, plates). */
const topLight = (k = 0.6) => (p, n) => -k * n[1];

module.exports = { model, Model, section, solid, stripe3, spot3, fade3, mottle3, topLight, noise3, hash3, smooth, clamp, leaf, spikeShape, blade, drop, fan, basis, fromAngles, toAngles, sub, add, scl, dot, cross, norm, len };
