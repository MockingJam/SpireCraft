// Software renderer behind every mob preview (2026-12-28): render.js (contact sheets), review.js (one mob against the STS2
// art, at true scale beside a player) and lineup.js (many mobs side by side at their in-game size).
//   * the camera looks DOWN on the model for a positive pitch (the old render.js had the sign wrong: its three-quarter and
//     top views showed the mobs from below the ground, so nobody ever judged the backs and heads the player looks at);
//   * the game's own entity light, on the real normal of every turned box (the old one shaded by face name only);
//   * perspective or orthographic, bones can be posed (the generic animation of SpireMobModel.scripted, see POSES).
// World space here: x to the right when you face the mob, y up, z away from you; the mob looks toward -z; 1 = one block.
'use strict';
const { readPng } = require('../png'), { corners, cornerAt, normalOf } = require('./tidy');

const rad = d => d * Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

// vanilla Lighting: two lights from above, one a little from the front, one from behind; 0.4 ambient + 0.6 each
const L0 = norm([0.2, 1, -0.7]), L1 = norm([-0.2, 1, 0.7]);
const light = n => Math.min(1, (Math.max(0, dot(L0, n)) + Math.max(0, dot(L1, n))) * 0.6 + 0.4);

// ---- bones -> matrices (3 x 4, rows) in model space: pixels, y points down, the ground is y = 24 (like ModelPart)
const mulM = (a, b) => [0, 1, 2].map(i => [0, 1, 2, 3].map(j => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j] + (j === 3 ? a[i][3] : 0)));
const applyM = (m, [x, y, z]) => m.map(r => r[0] * x + r[1] * y + r[2] * z + r[3]);
const turnM = (m, [x, y, z]) => m.map(r => r[0] * x + r[1] * y + r[2] * z);
function partMatrix(p) {
  const [cx, sx, cy, sy, cz, sz] = [p.xRot, p.yRot, p.zRot].flatMap(a => [Math.cos(a), Math.sin(a)]), [kx, ky, kz] = [p.xScale, p.yScale, p.zScale];
  return [[cz * cy * kx, (cz * sy * sx - sz * cx) * ky, (cz * sy * cx + sz * sx) * kz, p.x], [sz * cy * kx, (sz * sy * sx + cz * cx) * ky, (sz * sy * cx - cz * sx) * kz, p.y],
    [-sy * kx, cy * sx * ky, cy * cx * kz, p.z]];
}
/** Bone name -> matrix. animate(part): part(name) returns the mutable pose of a bone (or null), as in SpireMobModel. */
function boneMatrices(spec, animate) {
  const byName = Object.fromEntries(spec.bones.map(b => [b.name, b])), pose = {}, out = {};
  for (const b of spec.bones) {
    const q = b.parent ? byName[b.parent].pivot : [0, 24, 0], [x, y, z] = (b.rot || [0, 0, 0]).map(rad);
    pose[b.name] = { x: b.pivot[0] - q[0], y: q[1] - b.pivot[1], z: b.pivot[2] - q[2], xRot: x, yRot: y, zRot: z, xScale: 1, yScale: 1, zScale: 1, visible: true };
  }
  if (animate) animate(n => pose[n] || null);
  const get = b => out[b.name] || (out[b.name] = { m: b.parent ? mulM(get(byName[b.parent]).m, partMatrix(pose[b.name])) : partMatrix(pose[b.name]), visible: pose[b.name].visible && (!b.parent || get(byName[b.parent]).visible) });
  for (const b of spec.bones) get(b);
  return out;
}

// ---- boxes -> textured quads. Corner signs (x, y down, z) and the box-UV rectangle of each face, as in MobLayers / ModelPart.Cube
const FACES = {
  up: [[0, -1, 0], [[-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1]], (u, v, w, h, d) => [u + d, v, w, d]],
  down: [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], (u, v, w, h, d) => [u + d + w, v, w, d]],
  north: [[0, 0, -1], [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], (u, v, w, h, d) => [u + d, v + d, w, h]],
  south: [[0, 0, 1], [[1, -1, 1], [-1, -1, 1], [-1, 1, 1], [1, 1, 1]], (u, v, w, h, d) => [u + 2 * d + w, v + d, w, h]],
  east: [[-1, 0, 0], [[-1, -1, 1], [-1, -1, -1], [-1, 1, -1], [-1, 1, 1]], (u, v, w, h, d) => [u, v + d, d, h]],
  west: [[1, 0, 0], [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1]], (u, v, w, h, d) => [u + d + w, v + d, d, h]],
};
const place = ({ scale = 1, lift = 0, at = [0, 0, 0], yaw = 0 } = {}) => {
  const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)), k = scale / 16, turn = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];
  return { point: ([x, y, z]) => add(turn([x * k, (24 - y) * k + lift, z * k]), at), normal: ([x, y, z]) => norm(turn([x, -y, z])) };
};
/** World quads of a mob model. tex / glow: images from readPng (the cubes must carry their uv: see pack). */
function mobQuads(spec, tex, glow, opts = {}) {
  const mats = boneMatrices(spec, opts.animate), at = place(opts), out = [], ly = place({ yaw: opts.lightYaw || 0 }), lamp = v => light(ly.normal([v[0], -v[1], v[2]]));
  for (const b of spec.bones) {
    const { m, visible } = mats[b.name];
    if (!visible) continue;
    for (const c of b.cubes || []) {
      const [w, h, d] = c.size, g = c.inflate || 0, mid = [c.from[0] + w / 2 - b.pivot[0], b.pivot[1] - c.from[1] - h / 2, c.from[2] + d / 2 - b.pivot[2]];
      const half = [w / 2 + g, h / 2 + g, d / 2 + g], flat = c.size.includes(0), pts = c.shape && corners(c);   // pts: a free-form box (tidy.js)
      for (const [side, [n0, signs, rect]] of Object.entries(FACES)) {
        const [fu, fv, fw, fh] = rect(...c.uv, w, h, d);
        if (fw <= 0 || fh <= 0 || (c.skip && c.skip.includes(side))) continue;
        const own = pts && signs.map(q => pts[cornerAt(q)]), n = pts ? normalOf(own, signs) : n0;
        if (!n) continue;
        out.push({ p: signs.map((q, k) => at.point(applyM(m, q.map((s, i) => mid[i] + (own ? own[k][i] : s * half[i]))))), uv: [[fu, fv], [fu + fw, fv], [fu + fw, fv + fh], [fu, fv + fh]],
          shade: flat ? Math.max(0.8, lamp(at.normal(turnM(m, n)))) : lamp(at.normal(turnM(m, n))), tex, glow, bone: b.name });
      }
    }
  }
  return out;
}
/** World quads of plain coloured boxes [x, y, z, w, h, d, colour, details?] in pixels, y up (the player, vanilla mobs). */
function boxQuads(boxes, opts = {}) {
  const at = place(opts), out = [];
  for (const [x, y, z, w, h, d, color] of boxes) for (const [n, corners] of Object.values(FACES)) {
    out.push({ p: corners.map(q => at.point([x + (q[0] + 1) / 2 * w, 24 - y - (1 - q[1]) / 2 * h, z + (q[2] + 1) / 2 * d])), shade: light(at.normal(n)), color: hex(color) });
  }
  return out;
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/** Shelf packing of the box-UV rectangles: must stay the same as pack() in build_mobs.js. Sets c.uv on every cube. */
function pack(spec) {
  const cubes = spec.bones.flatMap(b => b.cubes || []), order = cubes.map(c => { const [w, h, d] = c.size; return { c, w: 2 * (d + w), h: d + h }; }).sort((a, b) => b.h - a.h || b.w - a.w);
  for (const W of [64, 128, 256, 512]) {
    let x = 0, y = 0, rowH = 0, ok = true;
    for (const r of order) {
      if (r.w > W) { ok = false; break; }
      if (x + r.w > W) { x = 0; y += rowH; rowH = 0; }
      r.c.uv = [x, y]; x += r.w; rowH = Math.max(rowH, r.h);
    }
    const H = Math.pow(2, Math.ceil(Math.log2(Math.max(16, y + rowH))));
    if (ok && H <= W) return [W, H];
  }
  throw new Error('texture too big');
}

// ---- rasteriser
/** camera: { yaw, pitch, span } (orthographic; span = blocks from top to bottom, around `target`) or { eye, target, fov }. */
function render(quads, camera, w, h, { bg = [139, 139, 139], ss = 2 } = {}) {
  const W = w * ss, H = h * ss, persp = !!camera.eye;
  const f = persp ? norm(sub(camera.target, camera.eye)) : (() => { const y = rad(camera.yaw), p = rad(camera.pitch); return [Math.sin(y) * Math.cos(p), -Math.sin(p), Math.cos(y) * Math.cos(p)]; })();
  const r = norm(cross([0, 1, 0], f)), u = cross(f, r), o = persp ? camera.eye : camera.target;
  const k = persp ? H / 2 / Math.tan(rad(camera.fov) / 2) : H / camera.span;
  const project = p => { const d = sub(p, o), z = dot(d, f); return persp ? [W / 2 + k * dot(d, r) / z, H / 2 - k * dot(d, u) / z, 1 / z, z] : [W / 2 + k * dot(d, r), H / 2 - k * dot(d, u), -z, z]; };
  const col = new Float32Array(W * H * 3), near = new Float32Array(W * H).fill(-1e9);
  for (let i = 0; i < W * H; i++) col.set(bg, i * 3);
  const draw = (q, seeThrough) => {
    const P = q.s;
    for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) {
      const A = P[a], B = P[b], C = P[c], den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
      if (Math.abs(den) < 1e-9) continue;
      const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
      const y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - C[0], py = y + 0.5 - C[1], l1 = ((B[1] - C[1]) * px + (C[0] - B[0]) * py) / den, l2 = ((C[1] - A[1]) * px + (A[0] - C[0]) * py) / den, l3 = 1 - l1 - l2;
        if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
        const n = l1 * A[2] + l2 * B[2] + l3 * C[2], i = y * W + x;
        if (n <= near[i]) continue;
        let R, G, Bl, alpha = 255;
        if (q.tex) {
          const iw = persp ? n : 1, wa = persp ? A[2] : 1, wb = persp ? B[2] : 1, wc = persp ? C[2] : 1, t = q.tex;
          const tu = Math.min(t.w - 1, Math.max(0, Math.floor((l1 * q.uv[a][0] * wa + l2 * q.uv[b][0] * wb + l3 * q.uv[c][0] * wc) / iw - 1e-4)));
          const tv = Math.min(t.h - 1, Math.max(0, Math.floor((l1 * q.uv[a][1] * wa + l2 * q.uv[b][1] * wb + l3 * q.uv[c][1] * wc) / iw - 1e-4)));
          const j = (tv * t.w + tu) * 4;
          alpha = t.d[j + 3];
          if (alpha < 26 || (alpha < 250) !== seeThrough) continue;
          const lit = q.glow && q.glow.d[j + 3] ? 1 : q.shade;
          R = t.d[j] * lit; G = t.d[j + 1] * lit; Bl = t.d[j + 2] * lit;
        } else {
          if (seeThrough) continue;
          R = q.color[0] * q.shade; G = q.color[1] * q.shade; Bl = q.color[2] * q.shade;
        }
        const z = i * 3, al = alpha / 255;
        if (seeThrough) { col[z] = col[z] * (1 - al) + R * al; col[z + 1] = col[z + 1] * (1 - al) + G * al; col[z + 2] = col[z + 2] * (1 - al) + Bl * al; near[i] = n; }
        else { col[z] = R; col[z + 1] = G; col[z + 2] = Bl; near[i] = n; }
      }
    }
  };
  const list = quads.map(q => ({ ...q, s: q.p.map(project) })).filter(q => !persp || q.s.every(v => v[3] > 0.05));
  for (const q of list) draw(q, false);
  const clear = list.filter(q => q.tex && q.tex.hasAlpha).sort((a, b) => b.s.reduce((t, v) => t + v[3], 0) - a.s.reduce((t, v) => t + v[3], 0));
  for (const q of clear) draw(q, true);
  const img = { w, h, d: new Uint8Array(w * h * 4), mask: new Uint8Array(w * h) };   // mask: where the model is
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = [0, 0, 0];
    let hit = 0;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const n = (y * ss + j) * W + x * ss + i, z = n * 3; s[0] += col[z]; s[1] += col[z + 1]; s[2] += col[z + 2]; if (near[n] > -1e9) hit++; }
    img.mask[y * w + x] = hit * 2 >= ss * ss ? 1 : 0;
    img.d.set([...s.map(v => Math.max(0, Math.min(255, Math.round(v / ss / ss)))), 255], (y * w + x) * 4);
  }
  return img;
}
/** Middle of the quads, and how large they are on the screen of an orthographic camera. */
function frame(quads, yaw, pitch) {
  const y = rad(yaw), p = rad(pitch), f = [Math.sin(y) * Math.cos(p), -Math.sin(p), Math.cos(y) * Math.cos(p)], r = norm(cross([0, 1, 0], f)), u = cross(f, r);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const q of quads) for (const v of q.p) [r, u, f].forEach((a, i) => { const t = dot(v, a); lo[i] = Math.min(lo[i], t); hi[i] = Math.max(hi[i], t); });
  const mid = lo.map((v, i) => (v + hi[i]) / 2);
  return { target: [0, 1, 2].map(i => r[i] * mid[0] + u[i] * mid[1] + f[i] * mid[2]), w: hi[0] - lo[0], h: hi[1] - lo[1] };
}
/** The model filling a w x h picture, seen from yaw / pitch (0, 0 = straight at its face; pitch > 0 looks down on it). */
function portrait(quads, yaw, pitch, w, h, opts) {
  const b = frame(quads, yaw, pitch);
  return render(quads, { yaw, pitch, target: b.target, span: Math.max(b.h, b.w * h / w, 0.05) * 1.08 }, w, h, opts);
}

/** Textures of a mob; hasAlpha marks see-through ones. */
function loadTex(dir, name) {
  const fs = require('fs'), tex = readPng(dir + name + '.png'), g = dir + name + '_glow.png';
  for (let i = 3; i < tex.d.length && !tex.hasAlpha; i += 4) if (tex.d[i] > 25 && tex.d[i] < 250) tex.hasAlpha = true;
  return { tex, glow: fs.existsSync(g) ? readPng(g) : null };
}

// ---- figures to compare with: plain boxes in pixels (16 = 1 block), feet at y = 0, looking toward -z
const person = (skin, hair, shirt, pants, boots, arms) => [
  [-4, 24, -4, 8, 6, 8, skin], [-4.2, 30, -4.2, 8.4, 2.4, 8.4, hair], [-4.2, 26, 1.5, 8.4, 4, 2.7, hair], [-3, 27, -4.15, 2, 1, 0.2, '#ffffff'], [1, 27, -4.15, 2, 1, 0.2, '#ffffff'], [-2, 27, -4.2, 1, 1, 0.2, '#3a2a86'], [1, 27, -4.2, 1, 1, 0.2, '#3a2a86'],
  [-4, 12, -2, 8, 12, 4, shirt], [-3.98, 2, -2, 3.96, 10, 4, pants], [0.02, 2, -2, 3.96, 10, 4, pants], [-4, 0, -2, 4, 2, 4, boots], [0, 0, -2, 4, 2, 4, boots],
  ...(arms === 'front' ? [[-8, 20, -10, 4, 4, 12, skin], [4, 20, -10, 4, 4, 12, skin]] : [[-8, 12, -2, 4, 8, 4, skin], [4, 12, -2, 4, 8, 4, skin], [-8, 20, -2, 4, 4, 4, shirt], [4, 20, -2, 4, 4, 4, shirt]])];
const FIGURES = {
  player: { height: 1.88, scale: 0.9375, boxes: person('#b98a6c', '#3a2618', '#1fa3a3', '#40409a', '#5a5a5a') },
  zombie: { height: 1.95, scale: 1, boxes: person('#4f7a3c', '#4f7a3c', '#1c8a8a', '#3a3a86', '#3a3a3a', 'front') },
  creeper: { height: 1.7, scale: 1, boxes: [[-4, 18, -4, 8, 8, 8, '#57a84a'], [-3, 22, -4.1, 2, 2, 0.2, '#101010'], [1, 22, -4.1, 2, 2, 0.2, '#101010'], [-1, 19, -4.1, 2, 3, 0.2, '#101010'], [-4, 6, -2, 8, 12, 4, '#4e9a42'], [-4, 0, -6, 4, 6, 4, '#478c3c'], [0, 0, -6, 4, 6, 4, '#478c3c'], [-4, 0, 2, 4, 6, 4, '#478c3c'], [0, 0, 2, 4, 6, 4, '#478c3c']] },
  pig: { height: 0.9, scale: 1, boxes: [[-5, 6, -8, 10, 8, 16, '#e89a94'], [-4, 8, -14, 8, 8, 8, '#eea49e'], [-2, 9, -15, 4, 3, 1, '#c97a76'], [-4, 0, -7, 4, 6, 4, '#dc8c88'], [0, 0, -7, 4, 6, 4, '#dc8c88'], [-4, 0, 5, 4, 6, 4, '#dc8c88'], [0, 0, 5, 4, 6, 4, '#dc8c88']] },
  spider: { height: 0.9, scale: 1, boxes: [[-5, 5, 3, 10, 8, 12, '#3a322c'], [-3, 6, -3, 6, 6, 6, '#453b34'], [-4, 5, -11, 8, 8, 8, '#3f362f'], [-3, 9, -11.1, 2, 2, 0.2, '#c02018'], [1, 9, -11.1, 2, 2, 0.2, '#c02018'], ...[-6, -2, 2, 6].flatMap(z => [[-18, 4, z / 2, 15, 2, 2, '#2e2722'], [3, 4, z / 2, 15, 2, 2, '#2e2722']])] },
  iron_golem: { height: 2.7, scale: 1, boxes: [[-4, 33, -7.5, 8, 10, 8, '#d8cdc0'], [-1, 32, -9.5, 2, 4, 2, '#c0aa98'], [-9, 21, -6, 18, 12, 11, '#d2c6b8'], [-4.5, 16, -3, 9, 5, 6, '#c8bcae'], [-13, 3.5, -3, 4, 30, 6, '#d2c6b8'], [9, 3.5, -3, 4, 30, 6, '#d2c6b8'], [-7.5, 0, -3, 6, 16, 5, '#c8bcae'], [1.5, 0, -3, 6, 16, 5, '#c8bcae']] },
  warden: { height: 2.9, scale: 1, boxes: [[-8, 31, -5, 16, 16, 10, '#12414b'], [-9, 13, -4, 18, 21, 11, '#0f3640'], [-17, 6, -4, 8, 28, 8, '#12414b'], [9, 6, -4, 8, 28, 8, '#12414b'], [-9, 0, -3, 6, 13, 6, '#0c2b33'], [3, 0, -3, 6, 13, 6, '#0c2b33'], [-24, 36, 0, 16, 16, 0.2, '#2ba6a0'], [8, 36, 0, 16, 16, 0.2, '#2ba6a0']] },
};
const figure = (name, opts = {}) => boxQuads(FIGURES[name].boxes, { ...opts, scale: FIGURES[name].scale });
/** A floor of one-block squares, and a wall behind with one-block squares (its lines are heights 1, 2, 3 ...). */
function room(x0, x1, z0, z1, top, { floor = ['#6f7a62', '#68735b'], wall = ['#8d9299', '#868b92'] } = {}) {
  const q = [];
  for (let x = Math.floor(x0); x < x1; x++) for (let z = Math.floor(z0); z < z1; z++) q.push({ p: [[x, 0, z], [x + 1, 0, z], [x + 1, 0, z + 1], [x, 0, z + 1]], shade: 1, color: hex(floor[(x + z) & 1]) });
  if (top) for (let x = Math.floor(x0); x < x1; x++) for (let y = 0; y < top; y++) q.push({ p: [[x, y, z1], [x + 1, y, z1], [x + 1, y + 1, z1], [x, y + 1, z1]], shade: 1, color: hex(wall[(x + y) & 1]) });
  return q;
}

// ---- the generic animation (SpireMobModel.scripted), to see whether joints hold: POSES[name](part, hover)
const { sin, cos, PI } = Math;
function scriptedPose(part, { hover = false, walk = 0, amount = 0, age = 6, anim = null, w = 0, hit = 0 } = {}) {
  const root = part('body') || part('head'), head = part('head'), on = (n, fn) => { const p = part(n); if (p) fn(p); }, swing = (n, a) => on(n, p => { p.xRot += a; });
  if (!root) return;
  for (const n of ['head_2', 'head_3']) on(n, p => { p.visible = true; });
  if (hover) root.y -= 2; else root.y -= Math.abs(sin(walk * 0.6662)) * 0.6 * amount;
  const c = cos(walk * 0.6662) * amount;
  swing('leg_l', c * 1.1); swing('leg_r', -c * 1.1);
  if (!anim) { swing('arm_l', -c * 0.8); swing('arm_r', c * 0.8); }
  swing('leg_fl', c); swing('leg_br', c); swing('leg_fr', -c); swing('leg_bl', -c);
  for (let i = 0; i < 4; i++) {
    const ph = walk * 1.2 + (i % 2) * PI + i * 0.9;
    on('leg_l' + i, p => { p.yRot += cos(ph) * 0.5 * amount; p.zRot -= Math.max(0, sin(ph)) * 0.25 * amount; });
    on('leg_r' + i, p => { p.yRot += cos(ph + PI) * 0.5 * amount; p.zRot += Math.max(0, sin(ph + PI)) * 0.25 * amount; });
  }
  const t = age * 0.15 + walk * 0.6;
  on('tail', p => { p.yRot += sin(t) * (0.2 + 0.25 * amount); }); on('tail_1', p => { p.yRot += sin(t - 1) * (0.25 + 0.3 * amount); });
  for (let i = 1; i <= 8; i++) on('seg_' + i, p => { p.yRot += sin(t - i * 0.8) * (0.12 + 0.15 * amount); });
  for (let i = 0; i < 8; i++) on('tent_' + i, p => { p.xRot += sin(age * 0.09 + i * 1.3) * 0.15; p.zRot += cos(age * 0.07 + i) * 0.12; });
  on('cape', p => { p.xRot += 0.25 * amount; });
  const flap = hover ? 0.5 : 0.08;
  on('wing_l', p => { p.zRot -= flap; }); on('wing_r', p => { p.zRot += flap; });
  const other = head && head !== root ? head : null, arms = a => { swing('arm_l', a); swing('arm_r', a); };
  if (anim === 'STRIKE') { if (part('arm_r')) swing('arm_r', -2 * w * (1 - hit) + 0.8 * hit); else if (head) head.xRot += -0.4 * w * (1 - hit) + 0.6 * hit; root.z -= 2 * hit; }
  else if (anim === 'LUNGE') { root.z += 3 * w * (1 - hit) - 5 * hit; root.xRot += -0.2 * w * (1 - hit) + 0.25 * hit; }
  else if (anim === 'CAST') { root.xRot -= 0.25 * w * (1 - hit); arms(-1.2 * w); if (other) other.xRot -= 0.3 * w; }
  else if (anim === 'SLAM') { arms(-2.6 * w * (1 - hit)); root.y -= 2 * w * (1 - hit) - 1.5 * hit; root.xRot += 0.2 * hit; }
  else if (anim === 'PUFF') { root.xScale = root.zScale = 1 + 0.15 * w; root.yScale = 1 + 0.1 * w; }
  else if (anim === 'CALL') { if (other) other.xRot -= 0.7 * w; on('arm_l', p => { p.zRot += 0.9 * w; }); on('arm_r', p => { p.zRot -= 0.9 * w; }); root.xRot -= 0.1 * w; }
}
/** name -> animate function; `raise` is the end of the wind-up, `hit` the strike. */
const POSES = {
  rest: () => null,
  walk: hover => p => scriptedPose(p, { hover, walk: 9.6, amount: 0.8, age: 20 }),
  ...Object.fromEntries(['STRIKE', 'LUNGE', 'CAST', 'SLAM', 'CALL', 'PUFF'].flatMap(a => [[a.toLowerCase() + '_raise', hover => p => scriptedPose(p, { hover, anim: a, w: 1 })], [a.toLowerCase() + '_hit', hover => p => scriptedPose(p, { hover, anim: a, w: 1, hit: 1 })]])),
};

// ---- pictures: paste, labels (5 x 7 font)
const blank = (w, h, bg = [139, 139, 139]) => { const d = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) d.set([...bg, 255], i * 4); return { w, h, d }; };
function paste(dst, src, x, y) {
  for (let j = 0; j < src.h; j++) { if (y + j < 0 || y + j >= dst.h) continue; const n = Math.min(src.w, dst.w - x); dst.d.set(src.d.subarray(j * src.w * 4, (j * src.w + n) * 4), ((y + j) * dst.w + x) * 4); }
}
/** Box-filtered resize (for reference art). */
function resize(src, w, h) {
  const out = { w, h, d: new Uint8Array(w * h * 4) };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.floor(x * src.w / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * src.w / w)), y0 = Math.floor(y * src.h / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * src.h / h)), s = [0, 0, 0, 0];
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const k = (j * src.w + i) * 4; for (let c = 0; c < 4; c++) s[c] += src.d[k + c]; }
    out.d.set(s.map(v => Math.round(v / (x1 - x0) / (y1 - y0))), (y * w + x) * 4);
  }
  return out;
}
const FONT = Object.fromEntries(('0:3E5149453E 1:00427F4000 2:4261514946 3:2141454B31 4:1814127F10 5:2745454539 6:3C4A494930 7:0171090503 8:3649494936 9:064949291E A:7E1111117E B:7F49494936 C:3E41414122 D:7F4141221C ' +
  'E:7F49494941 F:7F09090901 G:3E4149497A H:7F0808087F I:00417F4100 J:2040413F01 K:7F08142241 L:7F40404040 M:7F020C027F N:7F0408107F O:3E4141413E P:7F09090906 Q:3E4151215E R:7F09192946 S:4649494931 T:01017F0101 ' +
  'U:3F4040403F V:1F2040201F W:3F4038403F X:6314081463 Y:0708700807 Z:6151494543 .:0060600000 -:0808080808 _:4040404040 /:2010080402 (:001C224100 ):0041221C00 +:08083E0808 %:2313086462 =:1414141414 ,:0050300000 x:6314081463')
  .split(' ').map(s => [s[0], s.slice(2).match(/../g).map(v => parseInt(v, 16))]));
function label(img, text, x, y, { k = 2, color = [255, 255, 255], back = [40, 40, 44] } = {}) {
  const T = String(text).toUpperCase(), put = (px, py, c) => { if (px >= 0 && py >= 0 && px < img.w && py < img.h) img.d.set([...c, 255], (py * img.w + px) * 4); };
  if (back) for (let j = -k; j < 8 * k; j++) for (let i = -k; i < T.length * 6 * k; i++) put(x + i, y + j, back);
  [...T].forEach((ch, n) => { const g = FONT[ch]; if (g) for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) if (g[i] >> j & 1) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (n * 6 + i) * k + a, y + j * k + b, color); });
}

module.exports = { FACES, pack, mobQuads, boneMatrices, boxQuads, render, portrait, frame, loadTex, FIGURES, figure, room, POSES, scriptedPose, blank, paste, resize, label, applyM, rad };
