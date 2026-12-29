// Ceremonial Beast (Act 1 boss, Overgrowth) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 68 px tall, 58 px wide,
// drawn from about 50 degrees off the front (a point x, y, z of the model lies at X = 31.4 + 0.643 x + 0.766 z of the art):
//   * a nearly white, faintly blue stag standing tall: head at y 41-48, one straight line of the back from the withers (y 33) to
//     the rump (y 24), the hind legs stretched far out behind;
//   * enormous curling antlers, light blue with darker strokes and a light outer edge, as wide as the animal is tall: on each
//     side a big outer curl that closes at y 67, a middle curl (y 63), a small inner curl (y 56), a second tip in the outer
//     curl and a thin low tine, all ending in hooks;
//   * five thin gold strings hanging from each antler, with separate small beads: discs, balls, a diamond;
//   * a white skull face, one clean wedge from the brow to the sharp nose, with a small slanted glowing green eye under one
//     thin blue line, small teeth behind the jaw;
//   * a big ruff of green leaves from the nape to the chest (y 20-44), open in front where the light blue throat shows;
//   * a ragged strip of green on the spine; two thin gold cords over the back that hang in two separate loops on both flanks;
//   * smooth tapering legs without hooves, their tips blue; a thin tail with a long leaf-shaped blue tuft.
// Bones the animation moves (SpireMobModel.beast): body, neck, head, leg_fl, leg_fr, leg_bl, leg_br.
const { model, solid, mottle3, basis, sub, add, scl, norm, dot, cross, len, smooth } = require('../sculpt');

const m = model();
const UP = 0.42;                                         // how much the back falls for every pixel toward the tail
/** A plate from a to b, exactly w wide, its outer side (toward `out`) on that line; what whole pixels leave over reaches back past a. */
function plate(name, parent, a, b, w, out, mat, extra = {}) {
  const l = len(sub(b, a)), W = Math.max(1, Math.round(w)), g = +Math.max(-0.42, (w - W) / 2).toFixed(3), N = Math.max(1, Math.round(l - 2 * g));
  return m._put(m._add(name, parent, a, basis(sub(b, a), out)), [-W / 2, l - N - g, -1 - g], [W, N, 1], mat, { inflate: g, ...extra });
}
/** A round skin: rows of plates between rings (lists of points, lowest z first), meeting at their edges. */
function skin(name, parent, rings, mat, fill = 0.75) {
  for (let s = 0; s + 1 < rings.length; s++) for (let j = 0, n = rings[s].length; j < n; j++) {
    const [a0, a1, b0, b1] = [rings[s][j], rings[s][(j + 1) % n], rings[s + 1][j], rings[s + 1][(j + 1) % n]], a = scl(add(a0, a1), 0.5), b = scl(add(b0, b1), 0.5), [la, lb] = [len(sub(a1, a0)), len(sub(b1, b0))], mid = scl(rings[s].reduce(add, [0, 0, 0]), 1 / n);
    let out = norm(cross(sub(b, a), add(sub(a1, a0), sub(b1, b0)))); if (dot(out, sub(a, mid)) < 0) out = scl(out, -1);
    const d = norm(sub(b, a)); plate(`${name}_${s}_${j}`, parent, a, add(b, scl(d, 0.15)), Math.min(la, lb) + Math.abs(la - lb) * fill + 0.1, out, mat);
  }
}

// ---- colours. fit(): makes a colour come out in the game as it was picked, whichever way its face looks (the game lights
// tops 1.0, walls about 0.6), as far as white allows: a clipped light blue would turn grey, so all three channels are held back
const LA = norm([0.2, 1, -0.7]), LB = norm([-0.2, 1, 0.7]), lamp = n => Math.min(1, (Math.max(0, dot(LA, n)) + Math.max(0, dot(LB, n))) * 0.6 + 0.4);
const meanLight = y => { const h = Math.sqrt(Math.max(0, 1 - y * y)); let s = 0; for (let i = 0; i < 16; i++) s += lamp([h * Math.cos(i * Math.PI / 8), y, h * Math.sin(i * Math.PI / 8)]); return s / 16; };
const gain = y => Math.pow(0.8 / (y >= 0 ? 0.62 + 0.38 * y : 0.62 + 0.22 * y), 0.6);
const fit = (c, n, level) => { const y = n[1], k = gain(y), f = level / (k * meanLight(y)), v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) * f), top = Math.max(1, Math.max(...v) / 255, Math.max(...v) * k / 255); return '#' + v.map(x => Math.round(Math.max(0, x / top)).toString(16).padStart(2, '0')).join(''); };
const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join(''); };
const ramp = (list, t) => { t = Math.max(0, Math.min(0.9999, t)) * (list.length - 1); const i = Math.floor(t); return mix(list[i], list[i + 1], t - i); };
/** A material whose colour at a point is fn(p, n), evened out. */
const drawn = (fn, level = 1) => solid(['#a8d0e0', '#94c5db'], { grad: 0, start: 0, paint: (p, n) => fit(fn(p, n), n, level) });

const soft = mottle3(1, 7, 3);
/** The animal shines white-blue in the art (a bright halo round it): glowing like the antlers, light and shade painted on by the way a face looks. */
const lit = fn => solid(['#c4e1eb', '#a4d0e1'], { glow: true, grad: 0, start: 0, paint: fn });
const shade = (n, k = 0) => {   // tops, walls, what looks back, undersides
  const wall = mix('#c4e1eb', '#a4d0e1', smooth((n[2] - 0.2) / 0.7) * 0.75 + k), up = mix(wall, '#d6edf5', smooth((n[1] - 0.05) / 0.6));
  return n[1] < 0 ? mix(wall, '#8fc6dc', smooth((-n[1] - 0.12) / 0.6)) : up;
};
const coat = lit((p, n) => {
  const [x, y, z] = [Math.abs(p[0]), p[1], p[2]], c = shade(n, soft(p) * 0.14), top = 30.6 - UP * z;
  if (z > -9 && z < 13 && y > top - 1.2 && x < 1.5) return '#84af84';
  return mix(c, '#93cbe2', smooth((-z - 8) / 5) * 0.4);                  // bluer in the shade behind the ruff
});
// round lumps: their cut edges are shaded much less, so that they read as one smooth form
const calm = (p, n) => shade([n[0], n[1] * 0.35, n[2] * 0.55], soft(p) * 0.14);
const haunchM = lit((p, n) => mix(calm(p, n), '#93cbe2', 0.45 * smooth((4.6 - p[2]) / 1.6)));   // the blue line in front of the haunch
const lump = lit(calm), rumpM = lit((p, n) => mix(calm(p, n), '#a4d0e1', 0.7 * smooth((p[2] - 15.5) / 3)));
const legC = lit((p, n) => mix(shade(n, soft(p) * 0.14), '#6cbcdc', smooth((4.4 - p[1]) / 3)));
const throat = lit(p => mix('#abd8ea', '#93cbe2', soft(p) * 0.5 + 0.5));
const bone = lit((p, n) => mix(mix('#dcedf4', '#f0f9fc', smooth((n[1] + 0.1) / 0.7)), '#b4d8e6', smooth((-n[1] - 0.2) / 0.5) * 0.8 + smooth((n[2] - 0.3) / 0.6) * 0.4));
const jawM = lit(() => '#a4d0e1'), mark = lit(() => '#5d9bb3');
const eye = solid(['#c8ff70', '#8fe83a', '#5ec81e'], { y: [44, 47], grad: 3, start: 0, glow: true });
// the antlers shine in the art (a bright blue halo round them): glowing, with their own light and shade painted on, so that
// their undersides never turn dark
const horn = solid(['#8fd2ea', '#62a4bf'], { glow: true, grad: 0, start: 0, paint: (p, n) => ramp(['#9adbf0', '#7fc6df', '#6fb1ca', '#5a9ab6'], 0.5 - 0.42 * n[1] - 0.12 * n[2] * -1 * 0.8 + soft(p) * 0.16) });
const strokeM = solid(['#4f8fab', '#4a88a4'], { glow: true, grad: 0, start: 0 });
const mane = solid(['#b4dcb0', '#a4ce9f', '#92bf8f', '#82b181', '#70a16f'], { y: [20, 45], grad: 1.2, start: 0.8, paint: mottle3(0.9, 3, 5) });
const fronds = ['#93bd90', '#80b17d'].map(c => solid([c, '#75a573'], { grad: 0, start: 0 })), moss = solid(['#789f77', '#71966f'], { grad: 0, start: 0 });
const gold = drawn(p => ramp(['#dcb255', '#c99f42', '#b48a34'], 0.35 + Math.sin(p[1] * 1.7 + p[0] + p[2]) * 0.25), 1.15), thread = solid(['#c8a048', '#b8903a'], { y: [38, 68] });
const tailM = lit((p, n) => mix(mix('#c4e1eb', '#7dbcd3', smooth((19 - p[1]) / 10)), '#5fa5c0', 0.35 * smooth((0.3 - n[1]) / 0.8)));

m.joint('body', null, [0, 22, 0]);
// ---- trunk: one round skin from the chest to the haunch, its flanks leaning in so that they catch the light:
// [z, middle, half height, half width]
const BODY = [[-17, 25.6, 5, 4], [-14, 25.8, 6.6, 5.2], [-8, 25.7, 6.7, 5.8], [-1, 24.3, 6, 5.9], [5.5, 21.9, 6, 6.2], [11, 19.4, 6.4, 6.3], [15, 18.5, 5.5, 5.4]];
const SHAPE = [[0.2, 1], [0.64, 0.74], [0.95, 0.15], [1, -0.4], [0.5, -1]], RING = [...SHAPE, ...[...SHAPE].reverse().map(([x, y]) => [-x, y])];
skin('trunk', 'body', BODY.map(([z, c, h, w]) => RING.map(([x, y]) => [x * w, c + y * h, z])), coat);
m.bar('core_a', 'body', [0, 25.6, -15], [0, 23.6, 1], [7, 8], coat, { ref: [0, 1, 0] }); m.bar('core_b', 'body', [0, 23.6, 0], [0, 18.6, 15], [8, 8], coat, { ref: [0, 1, 0] });
m.ball('rump', 'body', [0, 18.5, 14.6], [10, 10, 8], rumpM, { cut: 3 });   // one round end, just inside the edge of the skin
/** The body at length z: [middle, half height, half width]. */
const bodyAt = z => { let i = 0; while (i < BODY.length - 2 && z > BODY[i + 1][0]) i++; const t = (z - BODY[i][0]) / (BODY[i + 1][0] - BODY[i][0]); return [1, 2, 3].map(k => BODY[i][k] + (BODY[i + 1][k] - BODY[i][k]) * t); };
// ---- neck, ruff
m.joint('neck', 'body', [0, 27, -14.5]);
const star = (name, parent, a, b, w, mat) => { m.bar(name, parent, a, b, [w, w], mat, { over: 0.5 }); m.bar(name + '_x', parent, a, b, [w - 1, w - 1], mat, { over: 0.4, ref: [0.7, 0, 0.7] }); };
m.bar('throat', 'neck', [0, 31, -15.6], [0, 41.6, -13.6], [5, 5], throat);
star('ruff_d', 'body', [0, 22, -15.6], [0, 27, -15.2], 8, mane);
star('ruff_c', 'neck', [0, 25.5, -15.2], [0, 32.6, -14.8], 10, mane);
star('ruff_b', 'neck', [0, 32.4, -13.2], [0, 39, -12], 8, mane);
star('ruff_a', 'neck', [0, 38.4, -11.4], [0, 44.4, -11], 6, mane);
// rows of hanging pointed leaves, dark at the root and light at the tip, each row half a leaf on from the one above; the lowest
// rows grow shorter to the sides, so that the ruff ends in a point in front: [y, z of the middle, radius at the root, how many, length, widening, gap in front (degrees)]
let lf = 0;
/** A leaf from a to its tip b, w wide, with straight edges: a flat strip, and a square standing on its corner as the point. */
const frond = (parent, a, b, w, mat, face, dark = 0.55) => {
  const d = norm(sub(b, a)), L = len(sub(b, a)), n = basis(d, face).map(r => r[2]), side = basis(d, face).map(r => r[0]), s = Math.round(w / Math.SQRT2), half = s / Math.SQRT2, end = add(b, scl(d, -half)), N = Math.max(1, Math.round(L - half)), name = 'leaf' + lf++;
  m._put(m._add(name, parent, end, basis(d, face)), [-w / 2, -N, 0], [w, N, 0], mat, { mask: f => f === 'south', detail: { north: (x, y, W, H) => ({ color: '#5f955f', t: dark * smooth((y + 0.5) / H * 1.15 - 0.1) }) } });
  const e = norm(add(d, side)); m._put(m._add(name + '_p', parent, add(end, scl(n, 0.04)), basis(e, face)), [-s / 2, -s / 2, 0], [s, s, 0], mat, { mask: f => f === 'south' });   // (one face each: the two sides are lit differently and would shimmer)
};
[[44.4, -11.4, 2.8, 5, 6, 1.4, 80], [42, -11.8, 3.6, 6, 6, 1.6, 62], [39.4, -12.8, 4.2, 7, 6, 1.8, 40], [36.6, -14, 4.8, 9, 6, 1.9, 14], [33.8, -14.9, 5.7, 11, 6, 1.5, 0], [31, -15.3, 6.3, 11, 6, 0.9, 0], [28.2, -15.4, 6.2, 11, 6, 0.1, 0], [25.6, -15.6, 5.1, 8, 6, -0.7, 0]].forEach(([y, zc, r, n, L0, out, gap], k) => {
  for (let i = 0; i < n; i++) {
    let g = gap ? gap + (360 - 2 * gap) * i / (n - 1) : (i + (k % 2) / 2) / n * 360; if (g > 180) g -= 360;
    const side = Math.abs(g) / 180, L = k < 5 ? L0 : Math.round(L0 + 0.6 - (k - 4) * 2.2 * side), a = g * Math.PI / 180, d = [Math.sin(a), 0, -Math.cos(a)];
    if (L < 3) continue;
    frond(k > 5 ? 'body' : 'neck', add([0, y, zc], scl(d, r + (i % 2) * 0.12)), add([0, y - L, zc], scl(d, r + out + 0.5 + (i % 2) * 0.12)), k < 2 ? 3 : 4, fronds[k % 2], add(d, [0, 0.3, 0]));
  }
});
[[-1.6, 24, -17.2], [1.6, 24, -17.2], [0, 23.4, -17.4]].forEach(([x, y, z]) => frond('body', [x, y, z], [x * 0.6, y - 5, z - 0.9], 4, fronds[x ? 0 : 1], [0, 0.2, -1]));
// green tongues lying flat on the back, down either side of the spine, one joined to the next
for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
  const z = -7.6 + i * 3.2, [c, h, w] = bodyAt(z), [c2, h2, w2] = bodyAt(z + 1.8), far = 0.62 + (i % 2) * 0.1, up = norm([s * 0.26 * h, 0.44 * w, UP * 0.44 * w]);
  const lift = 0.2 + (i % 2) * 0.18; frond('body', add([s * 0.16 * w, c + h * 1.02, z], scl(up, lift)), add([s * far * w2, c2 + h2 * (1 - (far - 0.2) * 0.59), z + 1.8], scl(up, lift + 0.05)), 4, moss, up, 0);
}

// ---- head: one wedge. Each cheek is a plane that runs to the nose; one bar lies along the line of the brow, one along the jaw
m.joint('head', 'neck', [0, 44.6, -13.6]);
m.ball('skull', 'head', [0, 45.5, -12.4], [7, 5, 6], bone, { cut: 1 });
const Zb = -14, Zn = -23.4, face = (z, y, out = 0) => add([-(3.6 - 3.1 * (Zb - z) / (Zb - Zn)) + (y - 44) * 0.12, y, z], scl(CN, out)), CN = norm([-0.95, 0.12, -0.3]);
const brow = z => 47.9 - 6 * Math.max(0, -15.4 - z) / 8, jaw = z => 43 - 1.9 * (Zb - z) / (Zb - Zn);        // top and bottom line of the face
const onLine = (f, z, h) => { const v = norm(sub(face(Zn, f(Zn)), face(-15.4, f(-15.4)))), side = norm(cross(v, CN)); return add(face(z, f(z), -1), scl(side, side[1] > 0 ? h : -h)); };
m.bar('cheek_t_l', 'head', onLine(brow, -14.6, -1.5), onLine(brow, -20.4, -1.5), [3, 2], bone, { ref: CN });
m.bar('cheek_b_l', 'head', onLine(jaw, Zb, 0.5), onLine(jaw, Zn, 0.5), [1, 2], bone, { ref: CN });
m.bar('cheek_m_l', 'head', onLine(jaw, Zb, 2), onLine(jaw, -20.2, 2), [2, 2], bone, { ref: CN });
m.bar('ridge', 'head', [0, brow(-14.6) - 1, -14.6], [0, brow(-21) - 1, -21], [3, 2], bone);
m.taper('nose', 'head', [[0, brow(-18) - 1.2, -18], [0, 41.2, -24.2]], [2.6, 2.4], [0.7, 0.7], bone, { parts: 6 });
m.bar('jaw_a', 'head', [0, 42.8, -12], [0, 41.9, -20], [4, 1], jawM);
m.card('teeth_l', 'head', [-2.7, 43.8, -13], [-2.7, 42.2, -13], 3, bone, { face: [-1, 0, 0], mask: (u, v) => v === 0 || u % 2 === 0 });
m.bar('eye_l', 'head', face(-18, 44.1, -0.25), face(-16, 45.3, -0.25), [1, 1], eye, { ref: CN, inflate: -0.08 });
m.bar('lid_l', 'head', face(-18.6, 44.5, -0.2), face(-15, 46.7, -0.2), [1, 1], mark, { ref: CN, inflate: -0.28 });

// ---- antlers (left one, mirrored): dark strokes across, a light outer edge; the outer curl sweeps back, the inner ones stand
// before it, so that they are no flat board from the side
const H = (x, y, z = 0) => [-4 - x * 1.61, y, -13.4 + z];
const rim = outer => (x, y, w) => (w > 2 && x === (outer ? 0 : w - 1) ? { color: '#b4ecff', t: 0.6 } : null);
/** One curl, thinning out to a point; strokes: at which of its points a thin dark bar lies across it, in front and behind. */
const curl = (name, pts, w, parts, strokes = []) => {
  const Q = pts.map(p => H(...p)), far = Q.map((q, i) => Q.slice(1, i + 1).reduce((s, v, k) => s + len(sub(v, Q[k])), 0));
  for (const i of strokes) {
    const d = norm(sub(Q[i + 1], Q[i - 1])), B = basis(d, [0, -0.35, 1]), [side, front] = [0, 2].map(k => B.map(r => r[k])), t = (far[i] / far[far.length - 1]) ** 1.25, W = w + (0.7 - w) * t, D = w * 0.62 + (0.6 - w * 0.62) * t, N = Math.max(1, Math.floor(W * 0.94 + 0.5)), along = norm(add(side, scl(d, 0.45)));
    for (const s of [-1, 1]) m._put(m._add(`${name.replace('_l', '')}_line${i}${s < 0 ? 'a' : 'b'}_l`, 'head', add(Q[i], scl(front, s * (D / 2 - 0.05))), basis(along, front)), [-0.5, -N / 2, -0.5], [1, N, 1], strokeM, { inflate: -0.3 });
  }
  return m.taper(name, 'head', Q, [w, w * 0.62], [0.7, 0.6], horn, { parts, ease: 1.25, ref: [0, -0.35, 1], detail: { north: rim(true), south: rim(false) } });
};
curl('horn_l', [[-1, 47, 1.8], [3.5, 49.3, 1.2], [9.5, 50.4, 1], [14.6, 53.4, 1.8], [17.6, 57.4, 3.2], [18.2, 61, 4.6], [16.8, 64.4, 5.4], [13.8, 66.4, 5.4], [10.4, 66.6, 4.6], [8, 64.4, 3.4]], 5.2, 16, [3, 5]);
curl('mid_l', [[7.6, 50, 0], [10.6, 53.6, 0], [11.2, 57.6, -0.2], [9, 61, -0.4], [5, 62.7, -0.8], [1.8, 62, -1.2], [0.2, 59.8, -1.6]], 4.3, 12, [1, 3]);
curl('small_l', [[3.4, 49.4, 0.8], [4.8, 52.8, -0.6], [3.8, 55.4, -2.4], [1.4, 56.2, -3], [-0.4, 54.6, -3.4], [-0.6, 52, -3.4]], 3.2, 9);
curl('fork_l', [[17.2, 57, 3], [16.8, 60.4, 1.8], [14.6, 62.2, 0.8], [11.8, 61.6, 0]], 3, 5);
curl('low_l', [[1.8, 48.2, 1.2], [6, 47.2, 0], [11, 46, -1.2], [15.6, 46.6, -2]], 3, 7);
// strings: a thin gold cord with separate beads: [where it hangs, its length, beads as [kind, how far down]]; o ball, - disc, D diamond
[[[13, 65.4, 5.4], 9, 'D3 -5.6 -7.4 o9.4'], [[16.4, 54.6, 2.2], 10, 'o1.8 D4.2 -6.8 o9.6'], [[6.4, 61.6, -0.6], 6, 'o2.6 -4.4 o6.4'], [[1.2, 55.4, -3], 5, '-2.4 o4.6'], [[7.4, 46.8, 0], 11, 'o3 -5.2 D8.4 o11.2']].forEach(([at, L, beads], i) => {
  const [px, py, pz] = H(...at), j = `string${i}_l`;
  m.joint(j, 'head', [px, py, pz]);
  m.box(j, [px - 0.5, py - L, pz], [1, L, 0], thread); m.box(j, [px, py - L, pz - 0.5], [0, L, 1], thread);
  beads.split(' ').forEach((b, k) => {
    const c = [px, py - b.slice(1), pz];
    if (b[0] === 'D') m.tilt(`pearl${i}_${k}_l`, j, c, i === 4 ? [3, 3, 1] : [2, 2, 1], [0, 0, 45], gold);
    else m.tilt(`pearl${i}_${k}_l`, j, c, b[0] === 'o' ? [1, 1, 1] : [2, 1, 1], b[0] === 'o' ? [0, 45, 0] : [0, 20, 0], gold);
  });
});

// ---- legs: smooth, wide where they leave the body, thin at the ground, no hooves: rows of [y, z] down the middle line
for (const [n, s, hip, up, low] of [
  ['leg_fr', 1, -12, [[22, -12.8], [17, -12.6]], [[11.5, -11.2], [6, -9.7], [0.2, -8.4]]],
  ['leg_fl', -1, -12, [[22, -10.8], [17, -7.8]], [[11.5, -4.2], [6, -0.4], [0.2, 3.4]]]]) {
  m.joint(n, 'body', [s * 4, 23, hip]);
  m.ball(n + '_top', n, [s * 2.7, 22.4, -12.2], [7, 9, 9], lump, { cut: 3 });
  m.taper(n + '_a', n, [[s * 3.9, ...up[0]], [s * 4.6, ...up[1]], [s * 5, ...low[0]], [s * 5, ...low[1]], [s * 4.9, ...low[2]]], 5.8, 1.7, legC,   // (as deep as wide: only then do both thin out without a step)
 { parts: 13, ref: [0, 0, 1], ease: 0.75 });
}
for (const [n, s, dz] of [['leg_bl', -1, 1], ['leg_br', 1, 0]]) {
  m.joint(n, 'body', [s * 4.2, 20.6, 9]);
  // the haunch: one smooth oval, half a pixel out of the flank; the leg grows out of it
  m.ball(n + '_top', n, [s * 2.2, 18.7, 8.6], [9, 12, 13], haunchM, { cut: 4 });
  m.taper(n + '_a', n, [[s * 4.0, 18, 8.2], [s * 4.6, 14, 11.6], [s * 5, 10.6, 15.6 + dz * 0.5], [s * 5.1, 6, 22.6 + dz], [s * 5, 0.9, 29.4 + dz]], 5.6, 1.9, legC, { parts: 15, ref: [0, 0, 1], ease: 0.75 });
  m.taper(n + '_b', n, [[s * 3.9, 17.5, 5], [s * 4.4, 13.6, 9], [s * 4.9, 9.9, 16.4 + dz * 0.5]], 5.4, 2.6, legC, { parts: 7, ref: [0, 0, 1] });   // the front line of the thigh
  m.taper(n + '_c', n, [[s * 3.9, 18.4, 12], [s * 4.5, 14.4, 14.2], [s * 4.9, 11, 17 + dz * 0.5]], 4.2, 2.6, legC, { parts: 5, ref: [0, 0, 1] });   // and the line behind it
}

// ---- cords over the back: two thin loops that lie on each flank, 6 px apart at their lowest points
const flankX = (y, z) => {
  const [c, h, w] = bodyAt(z), v = Math.max(-0.4, Math.min(1, (y - c) / h)); let i = 0; while (i < 2 && v < SHAPE[i + 1][1]) i++;
  const [p, q] = [SHAPE[i], SHAPE[i + 1]];
  return -((p[0] + (q[0] - p[0]) * (p[1] - v) / (p[1] - q[1])) * w + 0.45);
};
const cord = (n, pts) => pts.map(([y, z, x]) => [x ?? flankX(y, z), y, z]).forEach((q, i, all) => i && m.bar(`${n}${i}_l`, 'body', all[i - 1], q, [1, 1], gold, { inflate: -0.12, over: 0.2 }));
cord('cord_a', [[32.9, -5.6, 0], [31, -7.2], [27, -8.6], [23.4, -7.8], [20.8, -5.4], [19.9, -1.8], [20.5, 2], [23, 5.4], [24.8, 8.4], [25.8, 10.4, 0]]);
cord('cord_b', [[32.4, -4.6, 0], [30.4, -5.6], [24, -6.6], [18.6, -6], [15, -4.2], [13.8, -1.6], [14.8, 1.4], [18, 3.6], [22, 5], [26.6, 8, 0]].map(([y, z, x]) => (y < 17 ? [y, z, -6.9] : [y, z, x])));
[[23.2, -7.7], [20.8, -5.2], [19.9, -1.7], [20.6, 1.9], [22.8, 5]].forEach(([y, z], i) => m.tilt(`bead${i}_l`, 'body', [flankX(y, z) - 0.3, y, z], [1, 2, 1], [0, 0, 0], gold));
[[15.2, -4, 1], [14.5, 1, 1]].forEach(([y, z], i) => m.tilt(`bob${i}_l`, 'body', [-6.9, y, z], [1, 2, 1], [0, 0, 0], gold));
m.tilt('diamond_l', 'body', [-6.9, 13.2, -1.5], [1, 2, 2], [45, 0, 0], gold);

// ---- tail: thin, swinging out, a long leaf at its end
m.chain('tail', 'body', [[0, 22.6, 17], [0, 20, 22.4], [0, 15.4, 25.4], [0, 11, 24.8], [0, 7.4, 23]], [[1, 1]], tailM);
m.taper('tuft', 'tail_3', [[0, 8.2, 23.2], [0, 6.4, 22.6], [0, 4.4, 22.2]], [0.7, 0.7], [1.4, 2.4], tailM, { parts: 4 });
m.taper('tuft_b', 'tail_3', [[0, 4.6, 22.2], [0, 2.4, 22], [0, 0.3, 22.6]], [1.4, 2.4], [0.3, 0.3], tailM, { parts: 5 });

m.mirror(/^((horn|mid|small|fork|low)_l(_\d+)?|(horn|mid)_line\d[ab]_l|(lid|eye|cheek_[tbm]|teeth|string\d|cord_[ab]\d|bead\d|bob\d|diamond)_l)$/);
module.exports = { ceremonial_beast: m.done() };
