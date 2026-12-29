// The Lost (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-29. Read off the art at 34 px tall, 15.8 px wide:
//   * a hanging clay talisman, long and narrow: a thick round eyelet on top (y 28-34, outer radius 3.9, hole 1.8);
//   * a ribbed crown like a seed pod (y 17-28.5, as wide as the whole thing): ONE clay surface with long shallow ovals pressed
//     into it, narrow below, each closed by a round arch above; its lower rim is a zigzag crack full of moss; broken open in two
//     places only, a large hole beside the eyelet on the right and a slit on the left;
//   * two huge round sockets side by side (y 8.3-17), each with a raised rim and a small closed eyelid ball in it, high and
//     toward the middle; the lid line drops from the nose side to the outer side: a sad, sleeping look;
//   * below them the face runs together to a narrow chin with three long soft petals, two small flaps and a blunt nib at y 0;
//   * orange-brown clay, lit parts sand-coloured, yellow-green moss in the crack, in the sockets and at the chin;
//   * pale smoke curling out of the holes.
// Built 1.5 times as large (24 px per block) so that lids, petals and moss have enough pixels.
// Bones the animation moves (scripted, hovering): body, head (the whole mask turns to look), tent_0..2 (the smoke).
const { model, solid, mottle3, noise3, hash3, smooth, sub, add, scl, dot, cross, norm, len } = require('../sculpt');

const K = 1.5, RAD = Math.PI / 180, S = p => scl(p, K), I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const T3 = q => [0, 1, 2].map(i => q.map(r => r[i])), app = (Q, v) => Q.map(r => dot(r, v)), mid = (a, b) => scl(add(a, b), 0.5);
const m = model();

/** A slab whose outer face runs from A to B (its middle line), `w` wide (fractions allowed), `d` deep, looking along `out`. */
function slab(name, parent, A, B, w, d, out, mat, over = 0.3) {
  const y = norm(sub(B, A)), z = norm(sub(out, scl(y, dot(out, y)))), l = len(sub(B, A)) + 2 * over, W = Math.max(1, Math.ceil(w - 0.05)), g = Math.max(-0.45, (w - W) / 2), N = Math.max(1, Math.round(l - 2 * g));
  return m._put(m._add(name, parent, A, T3([cross(y, z), y, z])), [-W / 2, (len(sub(B, A)) - N) / 2, -g - d], [W, N, d], mat, Math.abs(g) > 0.005 ? { inflate: +g.toFixed(3) } : {});
}
/** One slab over the four corners p0 p1 (one end) and p2 p3 (the other end), looking away from `from`. */
function patch(name, parent, p, from, d, mat, { over = 0.05, more = 0 } = {}) {
  const A = mid(p[0], p[1]), B = mid(p[2], p[3]), w1 = len(sub(p[1], p[0])), w2 = len(sub(p[3], p[2]));
  let out = norm(cross(add(sub(p[1], p[0]), sub(p[3], p[2])), sub(B, A)));
  if (dot(out, sub(mid(A, B), from)) < 0) out = scl(out, -1);
  slab(name, parent, A, B, (w1 + w2) * 0.4 + Math.max(w1, w2) * 0.2 + more, d, out, mat, over);
}
/** A round skin of slabs through oval levels [centre, half width, half depth], n slabs round; O, Q: its place and turn. */
function loft(name, parent, L, n, d, mat, { O = [0, 0, 0], Q = I3, turn = 0, skip = () => false, ...o } = {}) {
  const h = Math.PI / n, at = ([c, rx, rz], a) => add(O, app(Q, [c[0] + rx * Math.sin(a), c[1], c[2] - rz * Math.cos(a)]));
  for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < n; k++) {
    if (skip(i, k)) continue;
    const a = (k + turn) * 2 * h;
    patch(name + '_' + i + '_' + k, parent, [at(L[i], a - h), at(L[i], a + h), at(L[i + 1], a - h), at(L[i + 1], a + h)], mid(at([L[i][0], 0, 0], 0), at([L[i + 1][0], 0, 0], 0)), d, mat, o);
  }
}
/** The z at which a straight look from the front at (x, y) meets what is built so far. */
function front(x, y) {
  let best = 1e9;
  for (const e of Object.values(m.map)) for (const c of e.bone.cubes) {
    const q = T3(e.Q), o = app(q, sub([x, y, -200], e.P)), v = app(q, [0, 0, 1]), g = c.inflate || 0, lo = sub(c.from, e.bone.pivot);
    let t0 = -1e9, t1 = 1e9;
    for (let i = 0; i < 3; i++) {
      const a = lo[i] - g, b = lo[i] + c.size[i] + g;
      if (Math.abs(v[i]) < 1e-9) { if (o[i] < a || o[i] > b) t1 = -1e9; continue; }
      const s = (a - o[i]) / v[i], t = (b - o[i]) / v[i]; t0 = Math.max(t0, Math.min(s, t)); t1 = Math.min(t1, Math.max(s, t));
    }
    if (t0 <= t1) best = Math.min(best, t0 - 200);
  }
  return best;
}

// ---- the crown's shape: [y, half width, half depth], and its columns: ten ovals with a rib between each two
const CR = [[17, 7.7, 4.8], [18.4, 7.8, 4.9], [21.8, 7.8, 4.9], [24.8, 7, 4.5], [26.6, 5.7, 3.8], [28.2, 3.5, 2.6], [29, 1.8, 1.5]];
const crownAt = y => { let i = 0; while (i < CR.length - 2 && y > CR[i + 1][0]) i++; const [a, b] = [CR[i], CR[i + 1]], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const ARC = [0];   // length along the oval from the front, by angle
for (let i = 1; i <= 720; i++) { const f = j => [7.8 * Math.sin(j * RAD / 2), 4.9 * Math.cos(j * RAD / 2)], [a, b] = [f(i - 1), f(i)]; ARC.push(ARC[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])); }
const TURN = ARC[720], arcOf = a => { const v = ((a / RAD * 2) % 720 + 720) % 720, i = Math.floor(v); return ARC[i] + (ARC[i + 1] - ARC[i]) * (v - i); }, angleOf = s => { s = ((s % TURN) + TURN) % TURN; let i = 0; while (ARC[i + 1] < s) i++; return (i + (s - ARC[i]) / (ARC[i + 1] - ARC[i])) / 2 * RAD; };
const PER = TURN / 10, OW = PER * 0.36;                                         // an oval is 72 % of its share, the rib the rest
const TOP = [25.5, 24.6, 20.6, 24.2, 25, 25.5, 25, 24.2, 20.6, 24.2];               // where each oval begins to close, the one in front first
/** How far a point of the crown is from the middle of the oval next to it, along the round, in pixels. */
const across = p => { const [rx, rz] = crownAt(Math.min(28.8, Math.max(17, p[1] / K))), s = arcOf(Math.atan2(p[0] / rx, -p[2] / rz)); return s - Math.round(s / PER) * PER; };

// ---- clay and moss
// one soft uneven band along the crack, widest and brightest left of the middle; an olive patch at the right edge; the right side of the chin
const crackMoss = p => { const x = p[0] / K, y = p[1] / K, big = p[2] < 0 ? Math.exp(-(((x - 0.2) / 2.6) ** 2)) : 0, w = 0.35 + 0.75 * big + (p[2] < 0 && x < -4.5 ? 0.3 : 0) + (noise3(p, 5, 21) - 0.5) * 0.9, t = smooth((w - Math.abs(y - 17.1)) / 0.7 + 0.3) * (0.5 + 0.4 * big); return t > 0.04 ? { color: big > 0.3 ? '#bcc238' : '#a8a43e', t } : 0; };
const sideMoss = p => { const x = p[0] / K, t = smooth((x - 5.8) / 1.4) * smooth(1.3 - Math.abs(p[1] / K - 19.4) / 2.4) * 0.36; return t > 0.04 ? { color: '#a39a40', t } : 0; };
const chinMoss = p => { const x = p[0] / K, y = p[1] / K, dot = y < 6 && x > 0.4 && hash3(Math.floor(p[0]), Math.floor(p[1]), 3, 7) < 0.22 ? 0.6 : 0, t = Math.max(dot, smooth((4.4 - y) / 2.6) * smooth((x - 0.1) / 1.1) * 0.85); return p[2] < 2 && t > 0.04 ? { color: '#9c9030', t } : 0; };
const ringMoss = p => { const t = smooth((p[0] / K - 0.8) / 1.4) * smooth((30.4 - p[1] / K) / 1.6) * (p[1] > 28 * K ? 0.6 : 0); return t > 0.04 ? { color: '#a8a63c', t } : 0; };
const flat = (p, n) => (n[1] < 0 ? -0.5 * n[1] : 0.5 * n[1]);                // faces that look down: the painter lifts them so far that red would clip
// the painter lifts walls by a sixth: no channel much above 220 here, or red clips and the clay turns yellow
const RAMP = ['#e2aa6e', '#dea266', '#d6985e', '#cc8e57', '#bd804c'];
const clayOf = (o = {}) => solid(RAMP, { y: [0, 34 * K], grad: 0.6, start: 0.5, ...o, paint: [mottle3(0.45, 6, 3), flat].concat(o.paint || [], crackMoss, chinMoss, sideMoss, ringMoss) });
const clay = clayOf(), rim = clayOf({ start: 0.3, grad: 0.3 });
const crown = clayOf({ y: [16 * K, 30 * K], start: 0.2 });
const pressed = solid(['#d6965e', '#cc8c56', '#c0824e'], { y: [17 * K, 27 * K], grad: 0.8, start: 0.5, paint: [mottle3(0.5, 6, 8), flat, p => (across(p) < 0.9 - OW ? { color: '#a06c42', t: 0.45 } : 0), crackMoss, sideMoss] });   // the ovals: a thin shadow down one side
const petal = clayOf({ start: 1.1, grad: 0.4 }), socketOf = paint => solid(['#dc9e64', '#d29459', '#c4864f', '#b27745'], { y: [8 * K, 17 * K], grad: 1.9, start: 0.3, paint: [mottle3(0.4, 4, 6), paint] });
const groove = solid(['#a4784c', '#966b42'], { y: [0, 34 * K] }), line = solid(['#8a6040', '#7c5638'], { y: [8 * K, 17 * K] }), hollow = solid(['#5c4b36', '#4c3e2c', '#40331f'], { y: [22 * K, 29 * K] });
const smoke = solid(['#d6d6d4', '#c2c2c0', '#adadab'], { y: [22 * K, 34 * K], alpha: 110, paint: mottle3(0.6, 4, 2) });

m.joint('body', null, S([0, 12, 0]));
m.joint('head', 'body', S([0, 12, 0]));

// ---- the face: an oval bowl that runs together to the chin
const lv = (y, rx, rz, z = 0) => [S([0, y, z]), rx * K, rz * K];
loft('face', 'head', [lv(17, 6.9, 4.4), lv(13.6, 7.6, 4.8), lv(10.8, 6.9, 4.5, -0.3), lv(8, 5.1, 3.7, -1), lv(4.6, 3.1, 2.7, -2.1), lv(2, 2, 1.9, -2.9), lv(0, 1.3, 1.3, -3.3)], 12, 3, clay, { more: 0.15, over: 0.1 });
for (const [w, h, d, y, z] of [[17, 8, 7, 17, 0], [12, 10, 10, 15, 0], [9, 6, 7, 10, -1.6], [5, 8, 5, 3, -3.4], [3, 3, 3, 0.2, -4.9]]) m.box('head', [-w / 2, y, z - d / 2], [w, h, d], clay);
// the dark gap between face and crown: only a thin zigzag of it shows under the rim
const gap = solid(['#6a5830', '#54451f'], { y: [16 * K, 18 * K] });
for (const [w, d] of [[19, 7], [14, 10]]) m.box('head', [-w / 2, 25, -d / 2], [w, 3, d], gap);

// ---- the crown: one skin; the columns of the ovals lie half a pixel deeper up to their arch
const on = (a, y, off = 0) => { const [rx, rz] = crownAt(y); return [(rx * K + off) * Math.sin(a), y * K, -(rz * K + off) * Math.cos(a)]; };
const ROWS = [17.6, 22, 24.8, 26.6], torn = (k, y) => y > 24.6 && (k === 5 || k === 4);   // columns: even = oval k / 2, odd = the rib after it
for (const [w, h, d, y] of [[18, 10, 7, 27], [13, 11, 10, 27], [13, 3, 6, 37], [8, 3, 8, 37]]) m.box('head', [-w / 2 - (y > 30 ? 1.5 : 0), y, -d / 2], [w - (y > 30 ? 3 : 0), h, d], crown);
for (let k = 0; k < 20; k++) {
  const c = k * PER / 2, h = k % 2 ? PER / 2 - OW : OW, a0 = angleOf(c - h), a1 = angleOf(c + h);
  const top = k % 2 ? 0 : TOP[k / 2], Y = k % 2 ? ROWS : top > 23 ? [17.6, 22, top, 26.6] : [17.6, top, 24, 26.6];
  for (let i = 0; i + 1 < Y.length; i++) if (!torn(k, Y[i])) {
    const off = k % 2 || Y[i] >= top ? 0 : -0.5;
    patch('crown_' + i + '_' + k, 'head', [on(a0, Y[i], off), on(a1, Y[i], off), on(a0, Y[i + 1], off), on(a1, Y[i + 1], off)], [0, (Y[i] + Y[i + 1]) / 2 * K - 1, 0], 2, off ? pressed : crown, { over: k % 2 ? 0.3 : 0, more: k % 2 ? [1, 0.7, 0.3][i] : 0.7 });   // the ribs widen downward, so the ovals are narrow at the foot
  }
  // the round top of an oval: two narrower pieces on its end, flush with the ribs
  if (!(k % 2) && !torn(k, top)) { const at = (y, f) => mid(on(a0, y, f), on(a1, y, f)), up = top > 23 ? 26.6 : 24, y = norm(sub(at(up, 0), at(top, 0))), A = at(top, 0.06), x = norm(cross(y, [A[0], 0, A[2]])), o = cross(x, y), out = dot(o, A) > 0 ? o : scl(o, -1); for (const [w, h, i] of [[0.86, 0.45, 0], [0.66, 0.85, 1], [0.36, 1.15, 2]]) slab('arch_' + k + '_' + i, 'head', add(A, scl(y, -0.3)), add(A, scl(y, h)), w * 2 * OW, 1, out, pressed, 0); }
}
loft('dome', 'head', [26.4, 28, 29].map(y => { const [rx, rz] = crownAt(y); return lv(y, rx, rz); }), 10, 2, crown, { more: 0.3, over: 0.1, skip: (i, k) => k === 1 || k === 2 });
// broken open: the large hole beside the eyelet with a shard standing in it, and the slit on the left
for (const [x, y, z, w, h, d] of [[1.5, 38, -4.4, 5, 3, 8], [5, 36.6, -3.6, 4, 3, 7], [1, 40, -3, 4, 2, 6]]) m.box('head', [x, y, z], [w, h, d], hollow);
m.taper('shard', 'head', [S([6.3, 25.4, -1.6]), S([4.6, 26.7, -2.2]), S([3, 27.2, -2.7])], [2.2, 1.6], [0.8, 1], solid(['#b09a78', '#9a8564'], { y: [36, 42] }), { parts: 3 });
{
  const P = [[-82, 22.3], [-76, 23.6], [-64, 24.9], [-50, 25.8]].map(([a, y]) => on(a * RAD, y, 0.15));
  [0.7, 1.5, 0.9].forEach((w, i) => slab('slit' + i, 'head', P[i], P[i + 1], w, 1, norm([P[i][0], 4, P[i][2] * 2]), hollow, 0.2));
}
// the rim: hardly thicker than the crown; every slab leans a little the other way than its neighbour, so that the lower edge is the zigzag of the crack
for (let k = 0; k < 14; k++) {
  const a0 = angleOf((k - 0.5) * TURN / 14), a1 = angleOf((k + 0.5) * TURN / 14), low = 17.3 + (k % 3 === 1 ? 0.25 : 0), q = [on(a0, low, 0.2), on(a1, low, 0.2), on(a0, 18.3, -0.12), on(a1, 18.3, -0.12)];
  const A = mid(q[0], q[1]), B = mid(q[2], q[3]), sd = norm(sub(q[1], q[0])), w = cross(sd, sub(B, A)), out = norm(dot(w, [A[0], 0, A[2]]) > 0 ? w : scl(w, -1));
  slab('rim' + k, 'head', add(A, scl(sd, k % 2 ? -0.14 : 0.14)), add(B, scl(sd, k % 2 ? 0.14 : -0.14)), len(sub(q[1], q[0])) + 0.8, 2, out, crown, 0.1);
}

// ---- the eyelet
m.ring('ring', 'head', S([0, 30.3, 0]), 2.75 * K, 14, [3, 4], rim, {});

// ---- the sockets: a raised oval rim, a sunken floor, the lid ball with its line
{
  const g = 21 * RAD, c = Math.cos(g), s = Math.sin(g), X = [c, 0, -s], F = [-s, 0, -c], x0 = -3.65 * K, y0 = 12.5 * K, O = [x0, y0, front(x0, y0) - 0.3];
  const Q = T3([scl(X, 1), F, cross(X, F)]), sg = Math.sign(cross(X, F)[1]), at = (x, h, y) => add(O, app(Q, [x, h, y * sg]));
  const RX = 3.35 * K, RY = 4.15 * K, ov = a => [Math.cos(a) * RX, Math.sin(a) * RY];
  m.joint('eye_l', 'head', O);
  const lx = 0.5 * K, ly = 0.6 * K, R = 2.45 * K;
  // one soft crescent of moss under the lid, thickest toward the nose, brighter along the lid
  const socket = socketOf(p => { const q = sub(p, O), u = dot(q, X) - lx, v = q[1] - ly, d = Math.hypot(u, v / 1.1) - R, w = 2.1 * smooth((Math.cos(Math.atan2(v, u) + 55 * RAD) + 0.1) / 0.8), t = smooth((w - d) / 1.2) * 0.85; return w > 0.1 && t > 0.04 ? { color: d < 0.9 ? '#b8b044' : '#a0963c', t } : 0; });
  // the floor: three crossing boxes make an oval
  for (const [w, h, i] of [[10, 7, 0], [8, 10, 1], [5, 12, 2]]) slab('eye_l_f' + i, 'eye_l', at(0, 0.25 - i * 0.02, -h / 2), at(0, 0.25 - i * 0.02, h / 2), w, 3, F, socket, 0);
  for (let i = 0; i < 14; i++) { const [a, b] = [ov(i * Math.PI / 7), ov((i + 1) * Math.PI / 7)], A = at(a[0], 0.95, a[1]), B = at(b[0], 0.95, b[1]); slab('eye_l_r' + i, 'eye_l', A, B, 1.5, 3, F, clay, 0.3); }
  // the lid: high up and toward the nose, one even tone above the line and one below it
  const H = 1.45 * K, up = r => 0.3 + H * Math.sqrt(Math.max(0, 1 - (r / R) ** 2)), drop = t => 0.48 * t * t + 0.555 * t - 0.4;   // the line sags
  const lid = solid(['#dcaa70', '#c89660', '#ac7f50', '#8e6840'], { y: [10 * K, 16 * K], grad: 0, start: 0.2, paint: [(p, n) => 4 * (1 - Math.abs(dot(n, F))) * (n[1] > 0 ? 1 : 0.3), p => { const q = sub(p, O), u = (dot(q, X) - lx) / R, v = (q[1] - ly) / R / 1.1; return v < drop(u) ? { color: '#c08d5c', t: 0.7 } : 0; }] });
  const E = norm(add(F, [0, 0.26, 0])), Ql = T3([X, E, scl(norm(cross(X, E)), 1)]), al = (x, h, y) => add(at(lx, 0, ly), app(Ql, [x, h + 0.35, y * sg]));   // the lid looks up a little, so that it catches the light
  const lvl = r => [[0, up(r * R), 0], r * R, r * R * 1.1];
  loft('eye_l_b', 'eye_l', [lvl(0.99), lvl(0.84), lvl(0.56)], 12, 2, lid, { O: al(0, 0, 0), Q: Ql, more: 0.35, over: 0.15 });
  for (let i = 0; i < 4; i++) { const r = 0.6 * R, u = Math.sin(i * Math.PI / 4) * r, v = Math.cos(i * Math.PI / 4) * r * 1.08, h = up(0.5 * R) + 0.1 - i * 0.02; slab('eye_l_c' + i, 'eye_l', al(-u, h, -v), al(u, h, v), r * 0.86, 2, E, lid, 0); }   // an eight-sided flat cap
  // a thin crease that lies on the ball and ends at its edge
  const lies = t => { const r = Math.hypot(t, drop(t)); return r < 0.65 ? up(0.5 * R) + 0.24 : up(r * R) + 0.3; }, cut = [-0.74, -0.55, -0.35, -0.1, 0.3, 0.62, 0.82].map(t => al(t * R, lies(t), drop(t) * R * 1.1));
  for (let i = 0; i + 1 < cut.length; i++) { const c = mid(cut[i], cut[i + 1]), o = norm(add(scl(E, 2.2), scl(norm(sub(c, al(0, -1, 0))), 1))); slab('eye_l_s' + i, 'eye_l', cut[i], cut[i + 1], 0.45, 1, o, line, 0.1); }
}

// ---- the chin: three long soft petals with a round top, thinning out downward, with a thin outline; two blunt flaps
for (const [n, a, b, w, w1, out] of [['chin', [0, 8.7], [0, 3], 3.4, 1.4, [0, 0.05, -1]], ['chin_l', [-2.5, 6.7], [-1.45, 3], 2.6, 1.1, [-0.5, 0.05, -1]], ['chin_r', [2.5, 6.7], [1.45, 3], 2.6, 1.1, [0.5, 0.05, -1]]]) {
  const o = norm(out), A0 = [a[0] * K, a[1] * K, 0], B0 = [b[0] * K, b[1] * K, 0]; for (const q of [A0, B0]) q[2] = front(q[0], q[1]);
  const y = norm(sub(B0, A0)), x = norm(cross(y, o)), at = (q, u, v, k) => add(q, add(scl(x, u), add(scl(y, v), scl(o, k))));
  for (const [q, mat, g, k] of [['g', groove, 0.3, 0.1], ['p', petal, 0, 0.24]]) {
    const end = at(B0, 0, g * 2, k), top = at(A0, 0, 0, k), N = 7;
    for (let i = 0; i < N; i++) slab(n + '_' + q + i, 'head', add(scl(top, 1 - i / N), scl(end, i / N)), add(scl(top, 1 - (i + 1) / N), scl(end, (i + 1) / N)), w + (w1 - w) * (i + 0.5) / N + g * 2, 1, o, mat, 0.05);   // thins out by a fraction of a pixel per piece
    for (const [f, h] of [[0.8, 0.55], [0.48, 1]]) slab(n + '_' + q + 't' + h * 100, 'head', at(A0, 0, -h - g, k), at(A0, 0, 0.6, k), w * f + g * 2, 1, o, mat, 0);
  }
}
for (const s of [-1, 1]) m.taper('flap' + (s + 1), 'head', [S([s * 1.7, 5.2, -2.7]), S([s * 2.15, 3.6, -2.8]), S([s * 2.05, 2.1, -3])], [2.4, 3], [1.6, 2], clay, { parts: 3 });

m.mirror(/^eye_l/);

// ---- smoke out of the holes
const wisp = (i, root, pts, w) => { m.joint('tent_' + i, 'head', S(root)); m.taper('smoke' + i, 'tent_' + i, [root, ...pts].map(S), [w, 1], [0.6, 0.6], smoke, { parts: 9, ref: [0, 0, 1] }); };
wisp(0, [4.6, 25.6, 1.4], [[6.6, 27.6, 2], [6.2, 29.4, 2.2], [7.6, 30.8, 2.2], [9, 30.2, 2]], 2.6);
wisp(1, [-6.2, 23.4, 1], [[-7.4, 26, 1.6], [-6.2, 28, 2], [-7.2, 30, 2], [-6.2, 32.2, 2], [-4.8, 32.4, 2]], 2.4);
wisp(2, [2.4, 26.6, 2.6], [[3, 28.6, 3.6], [1.6, 30, 4], [2.8, 32, 4]], 2);

module.exports = { the_lost: m.done({ render: 'translucent' }) };
