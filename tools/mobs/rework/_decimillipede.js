// The Decimillipede (Act 2, Hive, elite) is ONE animal in three lengths: decimillipede_front.js, decimillipede.js (the middle) and
// decimillipede_back.js. All three are built here, from a middle line, so that plates, belly, legs and flesh are the same everywhere.
// Read off the STS2 art, the same for all three:
//   * glossy dark navy plates in rings; each ring starts (on the side of the front hole) with a raised bright blue edge and lies
//     low at its other end, where a black gap divides it from the next one; the flanks are darker than the back;
//   * a finely ringed orange belly, dark along the plates; the body is twisted, so that the belly shows in places;
//   * long thin red-orange legs from blue-rimmed sockets at the lower edge of the plates;
//   * torn ends of salmon flesh: a lumpy cut face at the front end of a length, a wreath of round knobs at its rear end;
//   * the two outer ends stand in a flat black hole with an olive-gold rim.
// The torn ends must meet: centre of the joint and its height are given by the game (mob/Decimillipede), both cuts stand upright
// and look along z. The ends and the rings beside them hang on `body`, the rings between on seg_1 .. seg_6, which sway.
const { model, solid, mottle3, noise3, smooth, sub, add, scl, dot, norm, len, clamp } = require('../sculpt');

const TAU = Math.PI * 2, X = [1, 0, 0];
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), hex = v => '#' + v.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b), k = clamp(t); return hex(A.map((v, i) => v + (B[i] - v) * k)); };
/**
 * Orange parts keep their colour whichever way they look: takes the light of the game out as far as the red channel of `base`
 * allows. One factor for all colours of a part, so that lines and edges stay as dark against the base as they were picked.
 */
const lit = (c, n, base = '#cf7426') => { const w = n[1] >= 0 ? 0.62 + 0.38 * n[1] : 0.62 + 0.22 * n[1], k = (0.8 / w) ** 0.6, s = Math.min(0.86 / w, 255 / Math.max(...rgb(base))) / k; return hex(rgb(c).map(x => x * s)); };

/**
 * o.nodes: [y, z, radius, roll] per ring boundary, front to back (roll: degrees the belly is turned toward +x); o.even: n rings of
 * the same length along that line instead. o.ends: ['face' | 'hole', 'wreath' | 'hole']. o.still: rings on `body` at either end.
 * o.legs: [ring, place in the ring 0..1, side, [[across, up] ...] from the socket on, bone?]; o.slant: the art looks at it from
 * yaw -60 instead of -90. o.shade: ring => how much darker the belly is; o.dim: steps darker for the plates; o.spill: how many
 * knobs of the wreath lie forward over the plates.
 */
function build(o) {
  const N = o.nodes.map(([y, z, r, roll]) => [y, z, r, roll]), last = N.length - 1;
  // points before the first and behind the last one: a torn end runs level, a column in its hole upright
  const ghost = (e, n, hole) => (hole ? [2 * e[0] - n[0], n[1], e[2], e[3]] : [n[0], 2 * e[1] - n[1], e[2], e[3]]);
  const Q = [ghost(N[0], N[1], o.ends[0] === 'hole'), ...N, ghost(N[last], N[last - 1], o.ends[1] === 'hole')];
  const at = t => {
    const i = Math.min(last - 1, Math.floor(t)), f = t - i, [a, b, c, d] = [Q[i], Q[i + 1], Q[i + 2], Q[i + 3]];
    const v = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3);
    const dv = k => 0.5 * (c[k] - a[k] + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f);
    const T = norm([0, dv(0), dv(1)]), up = [0, T[2], -T[1]], R = b[2] + (c[2] - b[2]) * f, r = (b[3] + (c[3] - b[3]) * f) * Math.PI / 180;
    return { p: [0, v(0), v(1)], t: T, R, roll: r * 180 / Math.PI, u: sub(scl(up, Math.cos(r)), scl(X, Math.sin(r))), w: add(scl(X, Math.cos(r)), scl(up, Math.sin(r))) };
  };
  const fine = Array.from({ length: last * 40 + 1 }, (_, i) => at(i / 40)), dist = [0];
  for (let i = 1; i < fine.length; i++) dist.push(dist[i - 1] + len(sub(fine[i].p, fine[i - 1].p)));
  const place = o.even ? k => fine[Math.max(0, dist.findIndex(d => d >= dist[dist.length - 1] * k / o.even - 1e-6))] : at, count = o.even || last;
  const spot = (F, ang, r) => add(F.p, add(scl(F.u, Math.cos(ang) * r), scl(F.w, Math.sin(ang) * r))), outer = (F, ang) => add(scl(F.u, Math.cos(ang)), scl(F.w, Math.sin(ang)));
  const inHole = p => (o.ends.includes('hole') ? smooth((3.4 - p[1]) / 2.6) : 0);

  const m = model();
  m.joint('body', null, [0, 14, o.ends[0] === 'hole' ? N[0][1] : o.ends[1] === 'hole' ? N[last][1] : 0]);
  const [s0, s1] = o.still, free = count - s0 - s1, segs = Math.min(6, free), segOf = i => (i < s0 || i >= count - s1 ? 'body' : 'seg_' + (1 + Math.floor((i - s0) * segs / free)));
  const mid = i => place(i + 0.5);
  for (let k = 1; k <= segs; k++) { const own = [...Array(count).keys()].filter(i => segOf(i) === 'seg_' + k); m.joint('seg_' + k, 'body', scl(own.reduce((s, i) => add(s, mid(i).p), [0, 0, 0]), 1 / own.length)); }

  // a box whose outer face runs from A to B, exactly w wide and th thick: whole pixels, shrunk by a fraction of one
  const slab = (name, seg, A0, B0, w, th, out, lo, hi, mat) => {
    const dir = norm(sub(B0, A0)), A = sub(A0, scl(dir, lo)), B = add(B0, scl(dir, hi)), W = Math.ceil(w - 0.02), g = Math.max(-0.42, (w - W) / 2), D = Math.max(1, Math.round(th - 2 * g)), n = Math.max(1, Math.round(len(sub(B, A)) - 2 * g));
    const up = norm(sub(out, scl(dir, dot(out, dir)))), O = sub(scl(add(A, B), 0.5), scl(up, D / 2 + g)), from = sub(O, scl(dir, n / 2));
    m.bar(name, seg, from, add(O, scl(dir, n / 2)), [W, D], mat(from, dir, n), { ref: up, inflate: +g.toFixed(3) });
  };
  // one side of a hoop round the body at the boundary F, square to it: outer face at radius r, n px long from s0 on, shrunk by g
  const hoop = (name, seg, F, ang, r, s0, n, g, mat) => {
    const out = outer(F, ang), W = Math.round(0.828 * r - 2 * g), O = sub(spot(F, ang, r), scl(out, 1 + g)), at0 = s0 + g;
    m.bar(name, seg, add(O, scl(F.t, at0)), add(O, scl(F.t, at0 + n)), [W, 2], mat, { ref: out, inflate: g });
  };

  for (let i = 0; i < count; i++) {
    const F = place(i), G = place(i + 1), C = mid(i), seg = segOf(i), nm = 'r' + i, tone = o.shade ? o.shade(i) : 0, end = i === count - 1, torn = end && o.ends[1] === 'wreath';
    const head = !i && o.ends[0] === 'face';   // behind the cut face everything starts a little later, or its corners would come through the flesh
    // the inside: black under the plates, brown under the belly, so that no seam shows dark
    const inner = solid(['#080d14', '#080d14'], { y: [0, 37], paint: (p, n) => (dot(sub(p, C.p), C.u) > -0.25 * C.R ? '#070b11' : lit(mix('#8f4b18', '#050506', inHole(p)), n)) });
    const c = 2 * Math.floor(C.R * 0.63);
    m.bar(nm + '_core', seg, head ? add(F.p, scl(norm(sub(G.p, F.p)), 4)) : F.p, torn ? sub(G.p, scl(norm(sub(G.p, F.p)), 1.5)) : G.p, [c, c], inner, { ref: C.u, over: i && !end ? 0.8 : -0.3 });
    // where a part of the first ring starts: `from` px behind the cut, however steep the body leaves it
    const near = i < 2 && o.ends[0] === 'face', start = (A, B, from) => { const dir = norm(sub(B, A)); return near ? add(A, scl(dir, Math.min(Math.max(0, N[0][1] + from - A[2]) / Math.max(0.3, dir[2]), len(sub(B, A))))) : A; };

    // belly: three strips, in two pieces where the body bends; thin darker rings run across all of them. Where the body lies on
    // its side (roll > 45) the lowest plate would face the ground: the belly goes on there
    const over = C.roll > 45, mean = len(sub(G.p, F.p));
    const bent = !head && (dot(F.t, G.t) < 0.985 || Math.abs(F.roll - G.roll) > 9);
    for (const [j, g] of (over ? [135, 180, 225, 270] : [135, 180, 225]).entries()) {
      const ang = g * Math.PI / 180, sink = j === 1 ? 0.15 : 0.5, cut = bent && mean > 3.6, row = cut ? [F, C, G] : [F, G];
      for (let k = 0; k + 1 < row.length; k++) {
        const B = spot(row[k + 1], ang, row[k + 1].R - sink), A = k ? spot(row[k], ang, row[k].R - sink) : start(spot(row[k], ang, row[k].R - sink), B, 3.6); if (len(sub(B, A)) < 0.4) continue; const out = cut ? outer(place(i + 0.25 + k / 2), ang) : outer(C, ang);
        slab(nm + '_b' + j + (k ? 'b' : ''), seg, A, B, 0.828 * (C.R - sink), 2, out, 0.12, 0.12, (from, dir, N) => {
          const q = Math.max(1, Math.round(mean / (cut ? 2 : 1) / 2.8)), line = r => (r <= 0 && (N > 1 || !k)) || Math.floor(r * q / N) !== Math.floor((r - 1) * q / N);
          return solid(['#c46a20', '#9a5019'], { y: [0, 37], paint: (p, n) => {
            const v = dot(sub(p, C.p), C.u) / C.R, r = Math.min(N - 1, Math.floor(dot(sub(p, from), dir)));
            let col = mix(mix('#cf7426', '#b9641f', noise3(p, 6, 7) * 1.3 - 0.15), '#864615', tone);
            if (line(r)) col = mix(col, '#6c340d', r <= 0 && !k ? 0.55 : 0.42);
            if (g < 260) col = mix(col, '#642c0c', smooth((v + 0.52) / 0.14) * 0.75);
            if (dot(n, out) < 0.7) col = mix(col, '#6c340d', 0.7);   // the narrow sides: no bright slivers between the strips
            return lit(mix(col, '#050506', inHole(p)), n);
          } });
        });
      }
    }

    // five plates round the back, high at the start, low at the end, which slips under the hoop of the next ring
    const flank = p => smooth((0.62 * C.R - dot(sub(p, C.p), C.u)) / (0.95 * C.R));   // 0 on the back, 1 at the lower edge
    for (const [j, g] of [-90, -45, 0, 45, 90].entries()) {
      if (over && !j) continue;
      const ang = g * Math.PI / 180, B = spot(G, ang, G.R - 0.35), A = start(spot(F, ang, F.R + 0.35), B, 5);
      const plate = solid(['#264268', '#1c3150', '#15253d', '#0e1a2b', '#090f1a'], { y: [2, 37], grad: 1.7, start: 0.9 + (o.dim || 0), paint: [mottle3(0.5, 5, 4), p => 2.1 * flank(p),
        p => { const dark = inHole(p); return dark ? { color: '#040609', t: dark } : 0; }] });
      if (len(sub(B, A)) > 0.8) slab(nm + '_p' + j, seg, A, B, 0.828 * C.R + 0.05, 1.7, outer(C, ang), 0, end ? (torn ? -0.6 : 0) : 0.9, () => plate);
      if (!i || (near && spot(F, ang, F.R)[2] < N[0][1] + 3.5)) continue;
      // the seam is built, not painted: a black hoop and before the plate a raised bright blue one, both square to the body
      const P = place(i - 1), gap = len(sub(spot(F, ang, F.R), spot(P, ang, P.R)));
      const black = solid(['#04070c', '#04070c'], { y: [0, 37] });
      const blue = solid(['#2f5b96', '#2f5b96'], { y: [0, 37], paint: (p, n) => mix(dot(n, F.t) < -0.7 ? '#1c3763' : mix('#2b5691', '#203f69', flank(p)), '#050608', inHole(p)) });
      if (gap > 2.4) hoop(nm + '_k' + j, seg, F, ang, F.R + 0.02, -1.25, 2, -0.35, black);
      hoop(nm + '_e' + j, seg, F, ang, F.R + 0.6, 0, 1, -0.2, blue);
    }
  }

  // legs: thin rods from a blue-rimmed socket that stands on the lowest plate; every joint is kept outside the body
  const legM = foot => solid(['#d2520f', '#b8430d'], { y: [0, 37], paint: (p, n) => lit(mix('#d9560f', '#7a2e0b', smooth((foot + 2.6 - p[1]) / 2.4)), n) });
  const wide = [1.4, 2, 2.4, 2.7, 2.9, 3];
  const socket = (i, f, side) => { const F = place(i), G = place(i + 1), C = mid(i), a = side * Math.PI / 2, A = spot(F, a, F.R + 0.35), B = spot(G, a, G.R - 0.35); return { C, out: norm(sub(outer(C, a), scl(norm(sub(B, A)), dot(outer(C, a), norm(sub(B, A)))))), S: add(add(A, scl(sub(B, A), f)), scl(C.u, -1.7)) }; };
  o.legs.forEach(([i, f, side, way, bone], k) => {
    if (Array.isArray(i)) {   // a socket given by its place in the art, [z, y]: the nearest spot along the plates
      const [z, y] = i; let best = 1e9;
      for (let a = 0; a < count; a++) for (let b = 0.1; b < 0.95; b += 0.05) { const { S } = socket(a, b, side), d = Math.hypot(S[2] - z, S[1] - y); if (d < best) { best = d; i = a; f = b; } }
    }
    const { C, out, S: S0 } = socket(i, f, side), S = add(S0, scl(out, 0.15)), name = bone || 'still' + k;
    // an arch of blue round a dark hole, open below, where the leg comes out: only its outer face is there, 0.2 px above the plate
    const at3 = p => [dot(sub(p, S), C.t), dot(sub(p, S), C.u)].map(v => Math.round(clamp(v / 0.8, -1, 1)));
    const rim = solid(['#2f568f', '#132137'], { y: [0, 37], paint: p => { const [b, a] = at3(p); return !b && a < 1 ? '#04070c' : a > 0 && b ? '#28508a' : '#3363a6'; } });
    m.joint(name, segOf(i), S);
    m.bar(name + '_s', name, sub(S, scl(out, 0.7)), add(S, scl(out, 0.3)), [3, 3], rim, { ref: C.u, inflate: -0.25, mask: (f, x, y) => f === 'up' && (x === 1 || y < 2) });
    const low = Math.min(...way.map(v => v[1])), shrink = low < 0 ? Math.min(1, (S[1] - 0.6) / -low) : 1;
    const clear = q => {   // over the bulge of the body, never through it
      let best = 1e9, R = 0;
      for (const c of fine) { const d = Math.hypot(q[1] - c.p[1], q[2] - c.p[2]); if (d - c.R < best - R) { best = d; R = c.R; } }
      const x = best < R + 1.5 ? Math.sqrt((R + 1.5) ** 2 - best ** 2) : 0;
      return [side * Math.max(side * q[0], x), q[1], q[2]];
    };
    const pts = [sub(S, scl(C.u, 0.35))];
    way.forEach(([s, y], j) => {
      let q = [S[0] + side * wide[j], Math.max(0.5, S[1] + y * shrink), 0];
      for (let r = 0; r < 4; r++) { q[2] = S[2] + (o.slant ? (s * 0.93 - (side > 0 ? 0.5 * (q[0] - S[0]) : 0)) / 0.866 : s); q = clear(q); }
      const b = pts[pts.length - 1];
      if (len(sub(q, b)) > 4) pts.push(clear(scl(add(q, b), 0.5)));
      pts.push(q);
    });
    let total = 0; for (let j = 1; j < pts.length; j++) total += len(sub(pts[j], pts[j - 1]));
    m.taper(name + '_leg', name, pts, 0.8, 0.5, legM(pts[pts.length - 1][1]), { parts: clamp(Math.round(total / 2.3), 2, 6) });
  });

  // flesh: round lumps, each leaning its own way, light in the middle and dark at the rim, so that it stands out from its neighbours
  const knob = (name, O, axis, d, l, turn, c, deep) => {   // d across, l long along `axis`; deep: how far a point lies in the cut
    const ax = norm(axis), mat = solid(['#e4774b', '#cf6038'], { y: [0, 23], paint: (p, n) => {
      const q = sub(p, O), a = dot(q, ax), side = sub(q, scl(ax, a)), up = add(side, [0, -0.12 * d, 0]), cap = Math.abs(dot(n, ax)) > 0.7;
      const e = cap ? len(up) / (d / 2) : Math.hypot(a / (l / 2), dot(up, norm(add(sub([n[1], -n[0], 0], scl(ax, dot([n[1], -n[0], 0], ax))), [1e-6, 0, 0]))) / (d / 2));
      const col = e < 0.55 ? mix('#f6946b', c, e / 0.55) : mix(c, '#bd502c', (e - 0.62) / 0.6);
      return lit(deep ? mix(col, '#b5532f', deep(p)) : col, n, '#ee8054');
    } }), ref = [Math.sin(turn), Math.cos(turn), 0];
    const box = (sfx, wd, L, inflate = 0) => m.bar(name + sfx, 'body', sub(O, scl(ax, L / 2)), add(O, scl(ax, L / 2)), wd, mat, { ref, ...(inflate ? { inflate } : {}) });
    if (d === 3) { box('_0', [3, 2], l); box('_1', [2, 3], l); return; }
    const w = { 4: 2, 5: 3, 6: 3 }[d];
    box('_0', [d, w], l - (d > 4 ? 2 : 1)); box('_1', [w, d], l - (d > 4 ? 2 : 1)); box('_2', [d - 1, d - 1], l, d === 4 ? -0.1 : -0.28);
  };
  const ground = solid(['#c65d36', '#b84a2b'], { y: [0, 23], paint: (p, n) => lit(mix('#cc623a', '#b2462a', smooth((noise3(p, 4, 9) - 0.42) * 5)), n, '#cc623a') });
  const disc = (name, y, z, from, to) => [0, 1, 2, 3].forEach(j => m.bar(name + j, 'body', [0, y, z + from - j * 0.04], [0, y, z + to - j * 0.04], [6, 15], ground, { ref: [Math.sin(j * Math.PI / 4), Math.cos(j * Math.PI / 4), 0] }));
  const TINT = ['#ee8054', '#e67248', '#ea7a4e'];
  /** A string of lumps round a cut; look: -1 = the cut looks to the front, 1 = to the back. The furthest reach 2 px past the joint. */
  const beads = (name, sizes, reach, a0, y, z, look, deep) => {
    const sum = sizes.reduce((q, v) => q + v, 0); let a = a0;
    sizes.forEach((d, i) => {
      const g = a + Math.PI * d / sum, l = [5, 4, 7, 6, 4, 6, 5][i % 7];
      const back = [0, 1.1, 0.4, 1.8, 0.7][i % 5] + (look < 0 ? 1.3 * Math.sin(g) ** 2 : 0), r = reach - d / 2;
      a += TAU * d / sum;
      knob(name + i, [Math.cos(g) * r, y + Math.sin(g) * r, z + look * (1.9 - back - l / 2)], [Math.cos(g) * 0.42, Math.sin(g) * 0.42, look], d, l, g * 0.5 + (i % 3 - 1) * 0.5, TINT[i % 3], deep);
    });
  };
  if (o.ends[0] === 'face') {   // the cut: a dark ground, a scalloped edge of lumps, paler where it meets the plates, four pale bumps
    const [y, z] = N[0];
    disc('cut_f', y, z, -1, 2);
    beads('rim_f', [6, 3, 5, 4, 6, 5, 3, 6, 4, 5, 3, 6], 9.3, 0.2, y, z, -1, p => 0.55 * smooth((z + 0.6 - p[2]) / 2));
    [[-1.7, 1.6, 4], [2.2, -2.4, 4], [2.5, 2.8, 3], [-2.8, -2.8, 3]].forEach(([x, up, d], i) => knob('core_f' + i, [x, y + up, z - 0.3], [x * 0.06, up * 0.06, -1], d, d > 3 ? 4 : 3, i * 0.7, '#f0875c'));
  }
  if (o.ends[1] === 'wreath') {
    const [y, z] = N[last];
    disc('cut_b', y, z, -2, 1);
    beads('rim_b', [6, 4, 5, 3, 6, 5, 4, 6, 5, 3, 6, 4], 9.8, 0.1, y, z, 1);
    [[-2.7, 2.5, 6], [2.6, 2.8, 5], [2.7, -2.4, 6], [-2.4, -2.9, 5]].forEach(([x, up, d], i) => knob('core_b' + i, [x, y + up, z - 0.7 - i % 2 * 0.6], [x * 0.09, up * 0.09, 1], d, 5, i * 0.6 + 0.3, ['#e06a42', '#e97749', '#e57046'][i % 3]));
      // some lie forward over the plates at the top
    [[82, 6, 5], [42, 5, 4.6], [118, 5, 4.4], [12, 4, 4.4]].slice(0, o.spill || 0).forEach(([g, d, back], i) => { const a = g * Math.PI / 180; knob('spill' + i, [Math.cos(a) * 7.2, y + Math.sin(a) * 7.2, z - back], [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 1], d, 5, i + 0.4, TINT[i % 3]); });
  }
  // the hole: a flat black disc on the ground, an olive-gold rim round it
  const black = solid(['#060607', '#040405'], { y: [0, 2] }), gold = solid(['#6f6118', '#55470c', '#3d3106'], { y: [0, 1], grad: 1, start: 0.6, paint: mottle3(0.7, 4, 3) });
  o.ends.forEach((e, k) => {
    if (e !== 'hole') return;
    const [, z, R] = N[k ? last : 0], r = R + 1.7;
    for (let j = 0; j < 4; j++) m.tilt('hole' + j, 'body', [0, 0.5 + j * 0.03, z], [Math.round(2 * r - 0.6), 0, Math.round(0.8 * r)], [0, j * 45, 0], black);
    m.ring('rim', 'body', [0, 0.3, z], r, 16, [1, 1], gold, { axis: [0, 1, 0] });
  });
  return m.done();
}
module.exports = { build };
