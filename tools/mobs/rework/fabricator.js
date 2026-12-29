// Fabricator (Act 3, Glory) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 54 px tall, 70 px wide with the cables
// (built 1.35 times as large, all points below are in pixels of the art; the drawing shows it from its right side, a little above):
//   * a round brass pod like a barrel, 21 px across, tipped forward by 20 degrees: a broad pale collar with rivets round an open
//     top, a darker gold belly of flat staves that narrows downwards, dark square windows;
//   * four golden sickle blades for legs, wide apart: each hangs on two thin steel rods that go down from the pod and up again
//     (a V), starts high outside and curves out and down to a sharp point on the ground;
//   * four long thin dark cable arms: two forward (one curls up high, one runs low), two backward (one an S up to the very top,
//     one long and rising); each ends in a round hub with two hooked steel fingers;
//   * in the pod a fat goblin: blue-grey pig head with a pink snout, a huge jagged grin of ivory teeth, short broad pointed ears that
//     are pink inside; a dark blue welder's hood pushed up on the forehead, arched, open to the front; the eyes are hidden under it;
//   * a brick-red vest, four thin blue-grey arms with sharp elbows, each hand on a round cream ball on a lever from the collar.
// Bones the animation moves (SpireMobModel.scripted): body, head, leg_fl, leg_fr, leg_bl, leg_br, tent_0 .. tent_3 (the cables).
const { model, solid, mottle3, noise3, smooth, add, scl, norm, cross, len } = require('../sculpt');

const K = 1.35, at = (x, y, z) => [x * K, y * K, z * K];
const LEAN = 20 * Math.PI / 180, POD = [0, 18, 0], UP = [0, Math.cos(LEAN), -Math.sin(LEAN)], FRONT = [0, -Math.sin(LEAN), -Math.cos(LEAN)];
/** A point of the pod: r out from its axis at angle g (0 = front, 90 = its left, x > 0), v up along the axis. */
const pod = (r, g, v) => { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); return scl(add(add(POD, scl(UP, v)), add(scl(FRONT, r * c), [r * s, 0, 0])), K); };

// orange-brown rust in soft patches round the windows, at the lower edge and beside the ports of the legs
const RUST = [[9, 0, -7, 3.4], [9, 40, -5.5, 3.6], [9, 100, -6.5, 3.8], [9.6, 72, -1.5, 2.8], [9, -52, -6, 3.6], [9.6, -95, -2.5, 3.2], [9, 150, -5, 3.8], [9, -150, -6, 3.6]].map(([r, g, v, s]) => [pod(r, g, v), s * 1.15]);
const rust = p => { let t = 0; for (const [q, r] of RUST) t = Math.max(t, smooth((r + 1.2 - len(add(p, scl(q, -1))) + (noise3(p, 3, 7) - 0.5) * 3) / 2.6)); return t > 0.04 ? { color: '#8f4c24', t: t * 0.68 } : 0; };
const rivet = p => { let t = 0; for (let j = 0; j < 10; j++) for (const [r, v, o] of [[9.2, 3.5, 9], [9.2, 3.5, -9]]) t = Math.max(t, Math.hypot(...add(pod(r, j * 36 + o, v), scl(p, -1))) < 0.75 ? 1 : 0); return t ? { color: '#6b4a22', t: 0.9 } : 0; };
const collar = solid(['#eecf8c', '#dcba74', '#c69f5b', '#a27a42'], { y: [18, 36], grad: 1.8, start: 0.4, paint: [mottle3(0.5, 6, 3), rivet] });
const brass = solid(['#f0b23c', '#e09c30', '#cb8929', '#ad6d22', '#8a561e'], { y: [9, 28], grad: 2.2, start: 0.3, paint: [mottle3(0.7, 7, 5), rust] });
const blade = solid(['#efc56c', '#dda640', '#c08533', '#966125', '#70481d'], { y: [0, 23], grad: 1.2, start: 0.9, paint: [mottle3(0.45, 6, 8), (p, n) => -1.1 * (n[1] * 0.7 + (n[0] * Math.sign(p[0]) + n[2] * Math.sign(p[2])) * 0.6)] });
const hole = solid(['#33291c', '#241d15'], { y: [9, 40] }), rodm = solid(['#5f747c', '#475a62', '#33424a'], { y: [6, 24] });
const cableA = solid(['#666b6d', '#4e5355', '#3b3f41'], { y: [12, 64], start: 0.2 }), cableB = solid(['#4a4e50', '#3a3e40', '#2d3032'], { y: [12, 64], start: 0.2 });
const steel = solid(['#99a1a5', '#7c8488', '#5c6367', '#43494c'], { y: [12, 66], grad: 1.2, start: 0.3, paint: [mottle3(0.5, 4, 2), (p, n) => -0.8 * n[1]] });
const skin = solid(['#96c8cf', '#77adb6', '#5a909b', '#43707c', '#345863'], { y: [29, 52], grad: 2, start: 0.4, paint: mottle3(0.5, 5, 7) });
const pink = solid(['#e2a498', '#c98a80', '#a86d66'], { y: [40, 52] }), ivory = solid(['#f6ebc6', '#e2d09c', '#bfa972'], { y: [28, 40], grad: 1.4, start: 0.1 });
const vest = solid(['#c65d40', '#ae4b35', '#8f392c', '#6d2a24'], { y: [28, 47], grad: 2, start: 0.3, paint: mottle3(0.5, 6, 6) });
const cap = solid(['#41627a', '#304656', '#24333f', '#1a252e'], { y: [44, 54], grad: 1.6, start: 0.4, paint: p => (Math.abs(p[0]) < 1.8 ? { color: '#4b82a2', t: 0.8 } : 0) }), caprim = solid(['#53788f', '#3d5a6c'], { y: [46, 54] }), dusk = solid(['#141b20', '#0c1115'], { y: [44, 54] });

const m = model();
m.joint('body', null, at(...POD));

// the pod: ten staves in four courses, each a flat slab with its outer side on the line (r, v) .. (r, v)
const course = (name, [r1, v1], [r2, v2], w, mat) => {
  for (let j = 0; j < 10; j++) {
    const A = pod(r1, j * 36, v1), B = pod(r2, j * 36, v2), side = add(pod(1, j * 36 + 90, 0), scl(pod(0, 0, 0), -1)), t = norm(add(B, scl(A, -1)));
    let n = norm(cross(side, t)); if (n.reduce((s, v, i) => s + v * (pod(1, j * 36, 0)[i] - pod(0, 0, 0)[i]), 0) < 0) n = scl(n, -1);
    m.bar(name + j, 'body', add(A, scl(n, -1)), add(B, scl(n, -1)), [w, 2], mat, { ref: n, over: 0.3 });
  }
};
course('rim', [10.1, 2.9], [6.8, 5.4], 8, collar);
course('wall', [10.3, 1.2], [10.15, 3], 9, collar);
course('waist', [10.2, -0.6], [10.2, 1.2], 9, brass);
course('stave', [8.7, -4.2], [9.9, -0.2], 9, brass);
course('keel', [5.8, -8], [8.7, -4.1], 7, brass);
const flat = (name, r, v, mat, d = 1) => [0, 45].forEach((g, i) => m.bar(name + i, 'body', pod(r, g, v + i * 0.02), pod(-r, g, v + i * 0.02), [Math.round(r * 1.3 * K), d], mat, { ref: UP }));
flat('bottom', 5.6, -7.6, brass); flat('inside', 7.6, 3, hole);
for (const g of [0, 72, -72]) m.bar('window' + (g < 0 ? 'c' : g ? 'b' : 'a'), 'body', pod(7.6, g, -6), pod(9.15, g, -3.2), [4, 1], hole, { ref: add(pod(1, g, 0), scl(pod(0, 0, 0), -1)) });

// the goblin's body, his four arms and the four levers
m.ball('belly', 'body', at(0, 25.4, 0.4), [14, 14, 13], vest, { cut: 4 });
m.ball('chest', 'body', at(0, 28.6, 1.2), [13, 12, 11], vest, { cut: 4 });
for (const [n, foot, ball, sh, el] of [['a', pod(8.8, 34, 4), [5.6, 24, -7.4], [4.7, 31, -0.6], [8.2, 27.4, -1.6]], ['b', pod(8.9, 100, 4), [9.2, 26, 1], [4.7, 31.3, 3.2], [8.7, 30.3, 5.4]]]) {
  const f = [-foot[0], foot[1], foot[2]], L = ([x, y, z]) => at(-x, y, z), B = L(ball), E = L(el), wrist = add(B, [0, 2.4, 1.2]);
  const H = m.joint('hand' + n + '_l', 'body', B);
  m.bar('lever' + n + '_l', H, f, B, [1, 1], rodm);
  m.ball('knob' + n + '_l', H, B, [4, 4, 4], ivory, { cut: 1 });
  m.taper('arm' + n + '_l_up', 'body', [add(L(sh), [1, 0.6, 0]), L(sh), E], 3.2, 2.3, skin, { parts: 4 });
  m.taper('arm' + n + '_l_low', 'body', [E, wrist], 2.3, 1.8, skin, { parts: 3 });
  m.tilt('elbow' + n + '_l', 'body', E, [2, 2, 2], [20, 45, 20], skin, { inflate: 0.1 });
  m.box(H, add(B, [-2, 1.7, -2.2]), [4, 1, 4], skin);
  m.tilt('grip' + n + '_l', H, add(B, [0, 1.35, -1.95]), [4, 2, 1], [-14, 0, 0], skin, { inflate: -0.05 });
  [-1.35, 0, 1.35].forEach((x, i) => m.tilt('finger' + n + '_l' + i, H, add(B, [x, 1.35, -2.25]), [1, 2, 1], [-14, 0, 0], skin, { inflate: 0.1 }));
}

// the head: the chin well above the collar, so that the vest shows under it
const hd = (x, y, z) => at(x, y - 3.1, z + 1.2);
m.joint('head', 'body', hd(0, 31.4, 0.2));
m.ball('skull', 'head', hd(0, 34.6, -1.6), [11, 10, 10], skin, { cut: 3 });
m.ball('jowl', 'head', hd(0, 32, -2.4), [12, 6, 10], skin, { cut: 2 });
m.tilt('muzzle', 'head', hd(0, 34.6, -6.6), [8, 5, 7], [2, 0, 0], skin);
m.tilt('snout', 'head', hd(0, 34.8, -9.5), [5, 4, 2], [2, 0, 0], pink, { detail: { north: (x, y) => ((x === 1 || x === 3) && (y === 1 || y === 2) ? '#6a3a3c' : null) } });
const GRIN = ['TTT.TTT.', '.T...T..', '........', '...T...T', '..TTT.TT'], grin = flip => (x, y, w) => { const u = flip ? w - 1 - x : x; return GRIN[y] && GRIN[y][u % 8] === 'T' ? '#f0e3b8' : '#241519'; };
m.tilt('maw', 'head', hd(0, 32.2, -6), [10, 5, 8], [4, 0, 0], hole, { detail: { north: grin(false), east: grin(false), west: grin(true) } });
m.tilt('chin', 'head', hd(0, 30, -5.7), [9, 2, 7], [2, 0, 0], skin);
// the welder's hood pushed up: an arch of five plates that opens to the front, dark inside, falling away round the skull at the back
const Zf = -8.2, Zb = -1.8, rise = 1.4, hood = (n, x1, y1, x2, y2, mat, z0, z1, dy0, dy1) => {   // a plate over the line (x1, y1) - (x2, y2) of the opening, from z0 back to z1
  const A = hd((x1 + x2) / 2, (y1 + y2) / 2 + dy0, z0), B = hd((x1 + x2) / 2, (y1 + y2) / 2 + dy1, z1), e = [x2 - x1, y2 - y1, 0], o = norm([y1 - y2, x2 - x1, 0]), k = scl(o, -0.5);
  return m.bar(n, 'head', add(A, k), add(B, k), [Math.round(len(e) * K + 0.6), 1], mat, { ref: o });
};
const ARC = [[-4.5, 35.4], [-4.5, 37], [-2.4, 38.7], [2.4, 38.7], [4.5, 37], [4.5, 35.4]];
for (let i = 0; i < 5; i++) { const [[a, b], [c, d]] = [ARC[i], ARC[i + 1]]; hood('hood' + i, a, b, c, d, cap, Zf, Zb, 0, rise); hood('lip' + i, a * 1.04, b + 0.12, c * 1.04, d + 0.12, caprim, Zf - 0.3, Zf + 0.5, 0, 0.15); }
m.tilt('hollow', 'head', hd(0, 36.6, -6.4), [11, 3, 3], [10, 0, 0], dusk); m.tilt('hollow_b', 'head', hd(0, 37.4, -6.2), [8, 3, 3], [10, 0, 0], dusk);
m.tilt('hood_in', 'head', hd(0, 37.2, -3.4), [11, 4, 6], [10, 0, 0], cap); m.tilt('hood_inb', 'head', hd(0, 38.1, -3.2), [8, 4, 6], [10, 0, 0], cap);
m.bar('nape_a', 'head', hd(0, 39.7, -2.2), hd(0, 38.3, 1), [9, 2], cap, { ref: [0, 1, 0.4] });
m.bar('nape_b', 'head', hd(0, 38.6, 0.6), hd(0, 34.4, 2.2), [10, 2], cap, { ref: [0, 0.3, 1] });
m.box('head', hd(-4.45, 34.6, -2.4), [12, 5, 5], cap);
// the ears: short broad leaves with one tip, a flat sheet with straight strips along the outline; pink inside the border, on the front
{
  const O = hd(-3.9, 35.2, -0.6), U = norm([-1, 0.12, 0.75]), V = norm([-0.1, 1, 0]), F = norm(cross(V, U)), front = F[2] < 0 ? F : scl(F, -1), on = ([u, v]) => add(O, add(scl(U, u), scl(V, v)));
  const E = [[-0.6, -1.9], [1.6, -2], [4, -0.6], [6.6, 1.9], [3.2, 2], [-0.6, 1.7]], inside = (u, v) => E.reduce((t, [x1, y1], i) => { const [x2, y2] = E[(i + 1) % 6]; return (y1 > v) !== (y2 > v) && u < x1 + (v - y1) / (y2 - y1) * (x2 - x1) ? !t : t; }, false);
  const inner = solid(['#96c8cf', '#77adb6', '#5a909b', '#43707c', '#345863'], { y: [29, 52], grad: 2, start: 0.4, paint: (p, n) => (n[2] < -0.5 ? { color: '#d1938a', t: 1 } : 0) });
  m.bar('ear_l', 'head', on([3, -2]), on([3, 2]), [8, 1], inner, { ref: front, inflate: -0.35, mask: (f, px, py, w, h) => (f === 'north' || f === 'south') && inside(3 + px + 0.5 - w / 2, 2 - py - 0.5) });
  for (let i = 0; i < 5; i++) {   // the last side is the root, inside the head
    const [p, q] = [E[i], E[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], tipA = i === 3, tipB = i === 2;
    for (const [k, w, mat, cut] of [['', 1.5, inner, 2.6], ['s', 0.8, skin, 1.2], ['t', 0.35, skin, 0.1]]) {
      const a = tipA ? cut : 0, b = l - (tipB ? cut : 0), W = Math.ceil(w), g = (w - W) / 2, put = t => on([p[0] + e[0] * t - e[1] * w / 2, p[1] + e[1] * t + e[0] * w / 2]);
      m.bar('ear_l_' + k + i, 'head', put(a), put(b), [W, 1], mat, { ref: front, inflate: g, over: -g });
    }
  }
}

// the legs: two rods in a V and a sickle blade
/** A curved blade: its back lies on a smooth line through pts, each plate exactly along it, so that only the inner edge narrows. */
const sickle = (name, parent, pts, out, { N = 17, W0 = 3.2, D0 = 5, mat = blade, exact, o: side = add(out, [0, 1, 0]) } = {}) => {
  const fine = [], last = pts.length - 1;
  for (let i = 0; i < last; i++) for (let j = 0; j < 12; j++) { const t = j / 12, [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(last, i + 2)]]; fine.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
  fine.push(pts[last]);
  const dist = [0]; for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + len(add(fine[i], scl(fine[i - 1], -1))));
  const at1 = q => { const D = q * dist[dist.length - 1], i = Math.max(1, dist.findIndex(v => v >= D - 1e-9)), t = (D - dist[i - 1]) / (dist[i] - dist[i - 1]); return add(fine[i - 1], scl(add(fine[i], scl(fine[i - 1], -1)), t)); };
  for (let i = 0; i < N; i++) {
    const A = at1(i / N), B = at1((i + 1) / N), t = (i + 0.5) / N, e = norm(add(B, scl(A, -1))), o = side, n = norm(add(o, scl(e, -(o[0] * e[0] + o[1] * e[1] + o[2] * e[2]))));
    const w = Math.max(0.3, W0 * Math.min(1, 0.4 + 3 * t) * (1 - t) ** 0.7), d = Math.max(0.3, D0 * Math.min(1, 0.22 + 3.2 * t) * (1 - t) ** 0.75);
    let best = null; for (const W of [Math.ceil(w), Math.ceil(w) + 1]) for (const D of [Math.floor(d), Math.ceil(d), Math.ceil(d) + 1]) { if (D < 1) continue; const g = Math.max(-0.42, Math.min(0.2, exact ? (d - D) / 2 : (w - W + d - D) / 4)), q = Math.abs(W + 2 * g - w) + Math.abs(D + 2 * g - d) * (exact ? 9 : 1); if (!best || q < best.q) best = { q, W, D, g }; }
    const k = scl(n, -best.D / 2 - best.g);
    m.bar(name + (i ? '_' + i : ''), parent, add(A, k), add(B, k), [best.W, best.D], mat, { ref: n, inflate: +best.g.toFixed(3), over: 0.25 - best.g });
  }
};
for (const [n, g, port, low, top, foot] of [['leg_fl', -48, [5.4, 12.6, -5.6], [11.4, 6.6, -13], [13.6, 15.8, -17], [19.6, 0.2, -26.6]], ['leg_bl', -128, [5.6, 14.4, 5.4], [11.4, 6.6, 9.6], [14.4, 16, 13], [21, 0.2, 21]]]) {
  const L = ([x, y, z]) => at(-x, y, z), mix = (f, y) => [top[0] + (foot[0] - top[0]) * f, foot[1] + (top[1] - foot[1]) * y, top[2] + (foot[2] - top[2]) * f], out = norm([-(foot[0] - top[0]), 0, foot[2] - top[2]]);
  m.joint(n, 'body', L(port));
  m.box(n, add(L(port), [-1.5, -1.5, -1.5]), [3, 3, 3], hole);
  m.taper(n + '_a', n, [L(port), L(low)], 1.6, 1.6, rodm, { parts: 2, ref: out });
  m.taper(n + '_b', n, [L(low), L(mix(0.12, 1.02))], 1.4, 1.6, rodm, { parts: 2, ref: out });
  m.box(n, add(L(low), [-1, -1, -1]), [2, 2, 2], rodm);
  sickle(n + '_blade', n, [mix(-0.24, 1.04), mix(-0.06, 1.11), mix(0.2, 1.12), mix(0.55, 0.95), mix(0.86, 0.6), mix(1.02, 0.24), mix(1, 0)].map(L), out);
}
m.mirror(/^(hand[ab]_l|arm[ab]_l|elbow[ab]_l|ear_l|earin_l|leg_[fb]l)/);

// the cables and their claws: points from the pod outwards; the last one is the hub
const cables = [
  [[-4, 16.5, -8.5], [-4.8, 18, -14], [-6, 15, -18], [-8, 12, -21.6], [-11, 11.6, -27.2]],
  [[-8, 19, -5.4], [-12, 20.6, -13.2], [-14.4, 24.8, -17.4], [-14.8, 30.6, -17], [-16, 33.4, -20.2], [-19, 31, -25]],
  [[-4, 21.5, 8.6], [-6, 24, 15], [-8, 30.5, 18], [-9, 38.5, 13.6], [-9, 44, 12.6], [-6.6, 46.8, 17.6], [-2.4, 46.8, 23.6]],
  [[8.6, 16.6, 5], [10.6, 22, 7.5], [11, 27.6, 12], [11, 30.6, 17], [11, 30.8, 25], [11, 35, 31], [11, 40.4, 34], [11, 44.6, 34.2]]];
cables.forEach((pts, i) => {
  const n = 'tent_' + i, P = pts.map(q => at(...q)), hub = P[P.length - 1], d = norm(add(hub, scl(P[P.length - 2], -1)));
  // the flat side of the claw looks to the front and to the viewer of the art, so that the hooks show from both
  const s = norm(cross([[0.75, 0.3, -0.6], [0.75, 0.3, -0.6], [0.85, 0.1, -0.5], [0.85, 0, -0.5]][i], d)), on = ([a, b], q) => add(hub, add(scl(s, a * q), scl(d, b)));
  m.joint(n, 'body', P[0]);
  m.taper(n + '_cable', n, P, 1.8, 1.4, k => (k % 2 ? cableB : cableA), { parts: [10, 13, 15, 17][i], ref: [1, 0, 0] });
  m.ball(n + '_hub', n, hub, [3, 3, 3], steel, { cut: 1, inflate: 0.1 });
  // a finger: a short arm across, on it a hooked blade, sharp at both ends and broad in the middle
  for (const q of [-1, 1]) {
    const f = n + (q < 0 ? '_f' : '_g');
    m.taper(f + 'a', n, [on([0.6, 0], q), on([3.4, 0.4], q)], [1.2, 1.7], [1, 1.5], steel, { parts: 1, ref: d });
    sickle(f, n, [[3.5, -1], [4.3, 1.3], [4, 3.9], [2.5, 6.8]].map(p => on(p, q)), null, { exact: true, N: 9, W0: 1.6, D0: 2.7, mat: steel, o: scl(s, q) });
  }
});

module.exports = { fabricator: m.done() };
