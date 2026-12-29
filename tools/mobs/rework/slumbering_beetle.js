// Slumbering Beetle (Act 2, Hive) - rebuilt from the STS2 art, 2026-12-28. Read off the art at 37 px tall, 78 px long:
//   * a giant rhinoceros beetle, twice as long as it is tall; in front two horns like open pincers: the upper one thick, growing
//     out of the shell over the head (u 23, y 23), curving forward and down to a point at (10, 17); the lower one longer and
//     thinner, from the low head (21, 7) flat forward and curving up to a forked tip at (1, 18);
//   * plum purple shell of overlapping plates, each higher at its back edge than the start of the next one (saw-tooth back):
//     the neck shield (u 21..39), then five plates with back edges at the top u 44, 57, 65, 70 and the pointed end (74, 18);
//     light violet rims and veins, the lower third dark maroon with mud;
//   * dark green, wet shining blisters of all sizes on the shell: the biggest on the ridge (50, 34), about nine on each side,
//     two dripping down the neck shield and the root of the horn;
//   * a soft grey-brown belly under the plates (u 38..73, y 5..15), a tiny green half closed eye low on the head (26, 6.7);
//   * six thin dark green legs: thigh straight out, knee, shin down and away.
// Bones the animation moves: body, head, leg_l0..2, leg_r0..2.
const { model, solid, stripe3, fade3, mottle3 } = require('../sculpt');

// ---------------------------------------------------------------- tools of this file
// The art is seen from (yaw, pitch): art(u, v, x) = the real point drawn at pixel (u, v) of the grid whose sideways place is x;
// the near side of the art is x > 0. Bodies are skins: slabs laid through cross-sections [top point, bottom point, width].
const { basis, sub, add, scl, dot, cross, norm, len, noise3, smooth } = require('../sculpt');
function camera(yaw, pitch, u0, k) {
  const r = Math.PI / 180, c = Math.cos(yaw * r), d = Math.sin(yaw * r), q = Math.cos(pitch * r), s = Math.sin(pitch * r);
  return {
    art: (u, v, x = 0) => { const z = (u - u0 - c * x) / d; return [x, (v - k - s * (z * c - x * d)) / q, z]; },
    see: p => [u0 + p[0] * c + p[2] * d, k + q * p[1] + s * (p[2] * c - p[0] * d)], eye: [d * q, s, -c * q],
  };
}
const mid = (a, b, t = 0.5) => a.map((v, i) => v + (b[i] - v) * t), pw = v => Math.sign(v) * Math.abs(v) ** 0.86;
const ringAt = ([t, b, w, g = 0], a) => { const c = pw(Math.cos(a)), m0 = mid(t, b); return [m0[0] + pw(Math.sin(a)) * w / 2, m0[1] + c * (t[1] - b[1]) / 2, m0[2] + c * (t[2] - b[2]) / 2 + g * Math.sin(a) ** 2]; };
/** Facet i of n between two cross-sections: the middle of its two ends, the direction it looks, its width at both ends. */
function facet(A, B, n, i) {
  const a0 = (i - 0.5) * 2 * Math.PI / n, a1 = (i + 0.5) * 2 * Math.PI / n, [p0, p1, q0, q1] = [ringAt(A, a0), ringAt(A, a1), ringAt(B, a0), ringAt(B, a1)];
  const a = mid(p0, p1), b = mid(q0, q1), c = mid(mid(A[0], A[1]), mid(B[0], B[1]));
  let N = norm(cross(sub(b, a), add(sub(p1, p0), sub(q1, q0))));
  if (dot(N, sub(mid(a, b), c)) < 0) N = scl(N, -1);
  return { a, b, N, w0: len(sub(p1, p0)), w1: len(sub(q1, q0)) };
}
function skin(m, name, parent, secs, n, mat, { t = 2, over = 0.4, skip } = {}) {
  for (let j = 0; j + 1 < secs.length; j++) for (let i = 0; i < n; i++) {
    if (skip && skip(j, i)) continue;
    const f = facet(secs[j], secs[j + 1], n, i), lo = Math.min(f.w0, f.w1), hi = Math.max(f.w0, f.w1), off = scl(f.N, -t / 2);
    m.bar(`${name}_${j}_${i}`, parent, add(f.a, off), add(f.b, off), [Math.max(1, Math.round(lo + (hi - lo) * 0.6 + 0.4)), t], mat, { ref: f.N, over });
  }
}
/** Closes the end of a skin: an eight-sided plate in the plane of the cross-section. */
function cap(m, name, parent, [t, b, w], mat, thick = 2) {
  const h = len(sub(t, b)), r = Math.round, e = m._add(name, parent, mid(t, b), basis(sub(t, b), [0, 0, 1]));
  for (const [a, c] of [[1, 0.45], [0.8, 0.8], [0.45, 1]]) { const W = Math.max(1, r(w * a)), H = Math.max(1, r(h * c)); m._put(e, [-W / 2, -H / 2, -thick / 2], [W, H, thick], mat); }
}
/** The place on a skin that is drawn at (u, v), on the side that looks at the viewer. */
function onSkin(secs, cam, u, v) {
  let best = null;
  for (let j = 0; j + 1 < secs.length; j++) for (let k = 0; k <= 12; k++) {
    const S = [mid(secs[j][0], secs[j + 1][0], k / 12), mid(secs[j][1], secs[j + 1][1], k / 12), secs[j][2] + (secs[j + 1][2] - secs[j][2]) * k / 12, (secs[j][3] || 0) + ((secs[j + 1][3] || 0) - (secs[j][3] || 0)) * k / 12];
    for (let g = 0; g < 90; g++) {
      const a = g * Math.PI / 45, p = ringAt(S, a), e = cam.see(p), d = Math.hypot(e[0] - u, e[1] - v);
      if (best && d >= best.d) continue;
      const along = sub(ringAt(secs[j + 1], a), ringAt(secs[j], a)), round = sub(ringAt(S, a + 0.05), ringAt(S, a - 0.05));
      let N = cross(along, round); if (len(N) < 1e-6) continue; N = norm(N);
      if (dot(N, sub(p, mid(S[0], S[1]))) < 0) N = scl(N, -1);
      if (dot(N, cam.eye) > 0) best = { d, p, N };
    }
  }
  return best;
}
/** Distance of p from the line through the points in the plane of the side view: seams and rims along a cross-section. */
const planeDist = ([t, b]) => { const d = norm([0, b[1] - t[1], b[2] - t[2]]); return p => (p[2] - t[2]) * d[1] - (p[1] - t[1]) * d[2]; };

/** `up` laid flat into the surface that looks along N. */
const tangent = (N, up) => { const q = sub(up, scl(N, dot(up, N))); return len(q) > 0.08 ? norm(q) : norm(sub([0, 0, 1], scl(N, N[2]))); };
/**
 * A smooth dome lying on a surface (point p, looks along N, `up` = which way its height runs), standing t out of it: a front
 * plate, a rim plate and slabs at 45 degrees over the edges; n = how deep the edges are cut, `deep` pixels lie in the surface.
 */
function lump(m, name, parent, p, N, up, [w, h, t], mat, { n = 1, deep = 1, plain, detail } = {}) {
  const y = tangent(N, up), Q = basis(y, scl(N, -1)), ax = Q.map(r => r[0]), at = (a, b, c) => add(p, add(add(scl(ax, a), scl(y, b)), scl(N, c)));
  const e = m._add(name, parent, p, Q), low = t - n, put = (W, H, out, D) => m._put(e, [-W / 2, -H / 2, -out], [W, H, D], mat, detail ? { detail: { north: (px, py) => detail(px + (w - W) / 2, py + (h - H) / 2, w, h) } } : {});
  const D = Math.max(1, Math.round(low + deep));
  put(w, h - 2 * n, low, D); put(w - 2 * n, h, low, D); put(w - 2 * n, h - 2 * n, t, D + n);
  const f = Math.max(1, Math.round(n * Math.SQRT2)), T = 1;
  const slab = (k, c, along, out, L) => { if (L <= 0) return; const z = norm(out), C = sub(c, scl(z, T / 2)); m._put(m._add(name + '_e' + k, name, C, basis(along, z)), [-f / 2, -L / 2, -T / 2], [f, L, T], mat); };
  let k = 0;
  for (const s of [-1, 1]) {
    slab(k++, at(s * (w - n) / 2, 0, t - n / 2), y, add(scl(ax, s), N), h - 2 * n);
    slab(k++, at(0, s * (h - n) / 2, t - n / 2), ax, add(scl(y, s), N), w - 2 * n);
    if (!plain && n > 1) for (const q of [-1, 1]) slab(k++, at(s * (w - n) / 2, q * (h - n) / 2, low - D / 2), N, add(scl(ax, s), scl(y, q)), D);
  }
  return name;
}

// ---------------------------------------------------------------- the beetle
const cam = camera(83, 6, 40, 2.1), A = cam.art;
// cross-sections of the plates, front to back: [top, bottom, width, how far the flanks bulge back]
const NECK = [[A(22.8, 27.2), A(23.8, 19), 10], [A(26, 27.9), A(26.4, 13), 17], [A(30, 28.6), A(29, 8.4), 24, 1], [A(34.4, 29.6), A(32, 6.6), 28, 4.6]];
const P1 = [[A(35, 26.5), A(35.5, 9), 23], [A(40, 32), A(39.5, 9.2), 28, 1], [A(44.6, 34.4), A(42.4, 9.6), 32, 2.4]];
const P2 = [[A(44, 31.6), A(41, 10), 28.5, 1.5], [A(50, 35.8), A(46, 11.5), 33.5, 2.5], [A(56.9, 37), A(51, 12.6), 35.5, 3.6]];
const P3 = [[A(56.4, 34.8), A(51, 13), 31.5, 2.5], [A(61.4, 34.2), A(54, 12.8), 32.5, 1.5], [A(65.8, 31.2), A(57, 12.6), 31, 0.6]];
const P4 = [[A(64.2, 29), A(56, 13), 26.5], [A(70, 25), A(63, 12), 25.5]];
const P5 = [[A(68.2, 23), A(62, 12.2), 21], [A(72, 20.8), A(67.5, 12.6), 17], [A(74.2, 18), A(72, 14.6), 7]];

const vein = p => { const v = Math.abs(noise3(p, 4.5, 31) - 0.5); return v < 0.022 && noise3(p, 9, 5) > 0.45 ? { color: '#8b569c', t: 0.45 } : 0; };
const mud = p => { const t = smooth((21.5 - p[1] + (noise3(p, 5, 17) - 0.5) * 11) / 7) * 0.88; return t > 0.02 ? { color: p[1] < 11 ? '#352026' : '#43293a', t } : 0; };
const moss = p => { const t = smooth((noise3(p, 5.5, 23) - 0.64) * 7) * smooth((19 - p[1]) / 4) * 0.4; return t > 0.02 ? { color: '#3a4a47', t } : 0; };
const under = S => { const d = planeDist(S), g = S[3] || 0, y0 = mid(S[0], S[1])[1], h = Math.abs(S[0][1] - S[1][1]) / 2; return p => { const e = Math.abs(d(p) - g * Math.max(0, 1 - ((p[1] - y0) / h) ** 2)); return e < 3.2 ? 1.5 * (1 - e / 3.2) : 0; }; };   // the shadow of the plate before
const violet = ['#8d5398', '#794586', '#663a71', '#54305d', '#43274a', '#351f3b'];
const shell = (S, y) => solid(violet, { y: y || [6, 36], grad: 2.8, start: 0.6, paint: [mottle3(0.5, 6, 41), vein, mud, moss, ...(S ? [under(S[0])] : [])] });
// the thin light line along the back edge of a plate; it sinks into the mud lower down
const line = solid(['#9d62ab', '#8f5a9e', '#814f8f', '#6e4279'], { y: [12, 36], grad: 1.4, start: 0.5, paint: [mottle3(0.5, 5, 9), fade3('#4a2d43', { at: p => p[1], from: 20, to: 12, amount: 0.95 })] });
const horn = solid(['#985aa4', '#824c90', '#6e3f7a', '#5a3363'], { y: [4, 27], grad: 1.5, start: 0.6, paint: [mottle3(0.5, 4, 12), p => (p[1] < 9 ? -0.4 : 0)] });
const low = solid(['#97609f', '#83508c', '#6e4276', '#59355f'], { y: [2, 16], grad: 1.8, start: 0.5, paint: [mottle3(0.5, 4, 15), stripe3('#5a3461', { at: p => p[2], period: 4.5, width: 0.5, soft: 0.6, amount: 0.45 })] });
const face = solid(['#8a5a8c', '#77497a', '#623c62', '#4c3048'], { y: [2, 10], grad: 2, start: 0.5, paint: mottle3(0.5, 3, 19) });
const front = solid(['#804b8c', '#70417b', '#64396d', '#59335f'], { y: [8, 26], grad: 1.8, start: 0.4, paint: [mottle3(0.45, 5, 27), p => { const t = smooth((13 - p[1] + (noise3(p, 4, 17) - 0.5) * 6) / 5) * 0.85; return t > 0.02 ? { color: '#43293a', t } : 0; }] });
const belly = solid(['#7a7763', '#6d6a58', '#5e594a', '#4e473b', '#40392f'], { y: [2, 15], grad: 2.2, start: 0.7, paint: [mottle3(0.6, 4, 8), fade3('#4c5a50', { at: p => p[1], from: 9.5, to: 13.5, amount: 0.75 })] });
const pale = solid(['#968e80', '#8a8275', '#787164'], { y: [3, 11], grad: 1.4, start: 0.4 });
const leg = solid(['#2c7a5c', '#236650', '#1c5542', '#154335'], { y: [0, 9], grad: 1.6, start: 0.6, paint: mottle3(0.4, 3, 7) });
const slime = solid(['#24705a', '#1b5745', '#164638', '#10362b'], { y: [14, 36], grad: 1.4, start: 1, paint: mottle3(0.4, 3, 3) });

const m = model();
/** The light line round the back edge of a plate: one thin bar on every slab. */
function rim(name, parent, S, n, skip = 1) {
  for (let i = 0; i < n; i++) {
    if (Math.abs(i - n / 2) < skip) continue;
    const a = ringAt(S, (i - 0.5) * 2 * Math.PI / n), b = ringAt(S, (i + 0.5) * 2 * Math.PI / n), c = mid(S[0], S[1]), q = mid(a, b);
    m.bar(`${name}_${i}`, parent, a, b, [1, 1], line, { ref: sub([q[0], q[1], 0], [c[0], c[1], 0]), over: 0.2 });
  }
}
const bottom = (j, i) => i === 5;
m.joint('body', null, A(52, 12));
skin(m, 'plate1', 'body', P1, 10, shell(P1), { skip: bottom }); rim('rim1', 'body', P1[2], 10);
skin(m, 'plate2', 'body', P2, 10, shell(P2), { skip: bottom }); rim('rim2', 'body', P2[2], 10);
skin(m, 'plate3', 'body', P3, 10, shell(P3), { skip: bottom }); rim('rim3', 'body', P3[2], 10);
skin(m, 'plate4', 'body', P4, 10, shell(P4), { skip: bottom }); rim('rim4', 'body', P4[1], 10);
skin(m, 'plate5', 'body', P5, 8, shell(P5));
cap(m, 'tip', 'body', P5[2], shell(P5), 2);
// the soft belly: two sacks with a crease between them, the hind one bulges out under the shell
m.ball('belly_a', 'body', A(45, 9.9), [22, 10, 16], belly, { cut: 3 });
m.ball('belly_b', 'body', A(62.6, 9.9), [22, 10, 21], belly, { cut: 3 });

// neck shield, head and the two horns
m.joint('head', 'body', A(38, 15));
const cape = shell(null, [6, 32]);
skin(m, 'shield', 'head', NECK, 10, cape, { skip: (j, i) => (j < 2 ? i > 3 && i < 7 : i === 5) }); rim('rim0', 'head', NECK[3], 10);
cap(m, 'socket', 'head', NECK[0], cape, 2);
// the closed front wall under the horn, its lower lip pushed forward over the face
m.ball('wall', 'head', A(31, 15.6), [21, 15, 11], front, { cut: 5 });
m.tilt('wall_lip', 'head', A(27.4, 10.4), [17, 3, 8], [30, 0, 0], front); m.tilt('wall_lip2', 'head', A(26.2, 9.6), [13, 3, 9], [30, 0, 0], front); m.tilt('wall_lip3', 'head', A(25, 9), [8, 2, 9], [30, 0, 0], front);
const HORN = [[A(24.5, 27.2), A(23.6, 19.2), 8], [A(20, 26.4), A(20.4, 20.9), 6.6], [A(16.4, 25), A(17.6, 21.3), 5.2], [A(13.4, 22.8), A(15, 20.5), 4], [A(11.2, 20.4), A(12.9, 19), 2.6]];
skin(m, 'horn', 'head', HORN, 6, horn, { over: 0.5 });
m.bar('horn_tip', 'head', A(12.3, 20), A(10.4, 17.2), [2, 2], horn, { ref: [0, 1, 0], over: 0.5 }); m.bar('horn_end', 'head', A(10.7, 17.7), A(10.1, 16.3), [1, 1], horn);
// the head under the shield: a flat wedge, the collar behind it, the tiny eyes
for (const [w, d] of [[12, 3], [9, 4]]) m.bar('snout' + w, 'head', A(21, 7), A(33, 6.8), [w, d], face, { over: 0.4 });
m.ball('collar', 'head', A(33.4, 9.4), [19, 9, 11], face, { cut: 3 });
const eyeAt = A(26.2, 6.9, 6); m.box('head', [5.4, eyeAt[1] - 0.5, eyeAt[2] - 1.5], [1, 1, 3], slime); m.box('head', [-6.4, eyeAt[1] - 0.5, eyeAt[2] - 1.5], [1, 1, 3], slime);
m.chain('jawhorn', 'head', [A(23, 6.9), A(16.5, 6.3), A(11.5, 6.4), A(7, 7.3), A(3.8, 9.2), A(1.9, 11.9)], [[5, 3], [4, 3], [4, 3], [3, 3], [3, 3]], low, { ref: [0, 1, 0] });
// its fork: the main tip carries the curve on, a shorter thorn stands behind it
m.chain('fork_a', 'head', [A(2.1, 11.4, -0.3), A(0.9, 15.4, -0.9), A(0.7, 18, -1.3)], [[2, 2], [1, 1]], low, { over: 0.3 });
m.chain('fork_b', 'head', [A(2.4, 12, 0.6), A(3.2, 14.6, 1.6), A(4.2, 17, 2.2)], [[2, 2], [1, 1]], low, { over: 0.3 });

// blisters: wet domes, dark green, one highlight at the upper front
const boilAt = (name, parent, p, N, up, [w, h, t], n) => {
  const y = tangent(N, up), x = norm(cross(y, N)), f = x[2] < 0 ? 1 : -1;
  const wet = solid(['#26725b', '#1d5c49', '#184b3b', '#16402f', '#123528'], { y: [p[1] - h / 2, p[1] + h / 2], grad: 1.4, start: 0.9, paint: q => {
    const d = sub(q, p), a = dot(d, x) * f / (w / 2), b = dot(d, y) / (h / 2), e = Math.hypot(a, b);
    if (w * h > 11 && a > -0.15 && a < 0.62 && b > 0.28 && b < 0.72 && e > 0.4) return { color: '#3f9c8a', t: 0.9 };
    return e > 0.92 ? 0.6 : Math.hypot(a + 0.35, b + 0.45) < 0.4 ? -0.7 : 0;
  } });
  if (n) return lump(m, name, parent, p, N, up, [w, h, t], wet, { n });
  const e = m._add(name, parent, p, basis(y, scl(N, -1)));   // a small one: a flat drop
  m._put(e, [-w / 2, -h / 2 + 0.5, -t], [w, Math.max(1, h - 1), 2], wet); if (w > 2) m._put(e, [-w / 2 + 1, -h / 2, -t], [w - 2, h, 2], wet);
};
const boil = (name, parent, secs, u, v, w, h, t, n = 0, both = true, up = [0, 1, -0.15]) => {
  const { p, N } = onSkin(secs, cam, u, v);
  boilAt(name + '_r', parent, p, N, up, [w, h, t], n);
  if (both) boilAt(name + '_l', parent, [-p[0], p[1], p[2]], [-N[0], N[1], N[2]], up, [w, h, t], n);
};
boil('boil_a', 'body', P2, 50, 33.4, 8, 7, 2.5, 2, false);
boil('boil_b', 'body', P2, 53.7, 30.2, 4, 4, 1.4, 1);
boil('boil_c', 'body', P1, 43, 23.6, 5, 6, 1.6, 1);
boil('boil_d', 'body', P1, 39.6, 27.4, 2, 3, 0.8);
boil('boil_e', 'body', P3, 60.6, 30.7, 4, 4, 1.4, 1);
boil('boil_f', 'body', P4, 65.2, 28.2, 2, 2, 0.8);
boil('boil_g', 'body', P4, 64.8, 24.6, 3, 3, 0.8);
boil('boil_h', 'body', P5, 69, 18.8, 4, 6, 1.5, 1, true, [0, 1, 0.3]);
boil('boil_i', 'head', NECK, 28.9, 25, 4, 5, 1.4, 1);
boil('boil_j', 'head', NECK, 28, 21.4, 1, 3, 0.7);
boil('boil_k', 'head', NECK, 29.4, 27.9, 3, 2, 0.8);
m.ball('drip_a', 'head', A(24.9, 27.4, 1), [5, 3, 5], slime, { cut: 1 }); m.tilt('drip_b', 'head', A(23.4, 26.2, 3.4), [2, 4, 2], [0, 0, 0], slime); m.tilt('drip_c', 'head', A(23, 26.6, -3), [2, 3, 2], [0, 0, 0], slime);
m.ball('far_a', 'body', A(66, 27.8, -5), [4, 4, 4], slime, { cut: 1 });

// legs: thigh out of a pale wrinkled socket, knee, shin
[[[46.2, 8.6, 10.8], [39.6, 8.4, 16.5], [37.8, 5, 18], [33.5, 0.4, 20]], [[57.6, 7.6, 10.8], [51.2, 8, 16.5], [50.2, 4, 18], [47.8, 0.4, 20]], [[64.6, 7.6, 10.8], [71.3, 7.9, 16.5], [73.4, 4.4, 18], [77.5, 0.3, 20]]].forEach((q, i) => {
  const [a, b, c, d] = q.map(p => A(...p)), n = 'leg_r' + i; d[1] = 0.6;
  m.joint(n, 'body', a);
  for (const [h, l] of [[5, 3], [3, 5]]) m.box(n, [10, a[1] - h / 2, a[2] - l / 2], [2, h, l], pale);
  m.bar(n + '_thigh', n, a, b, [2, 3], leg, { over: 0.4 }); m.bar(n + '_thigh2', n, a, mid(a, b, 0.85), [3, 2], leg);
  m.chain(n + '_shin', n, [b, c, d], [[2, 2], [2, 2]], leg, { over: 0.5 });
});
m.mirror(/^leg_r\d$/, s => s.replace(/_r(\d)/, '_l$1'));

module.exports = { slumbering_beetle: m.done() };
