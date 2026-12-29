// Review sheet of ONE mob model (2026-12-28), from its draft file, without touching the real textures or MobLayers.java:
//   node tools/mobs/review.js <mob> <out.png> [--file=<draft.js>] [--ref=<folder/mob>] [--view=yaw,pitch] [--grow=1.4] [--poses]
// The sheet, top row (with --ref: <ref>_art.png, the STS2 render cut out, and <ref>_clips.png, more frames): the art; the
// model at the same height from the same side, with the outline of the art over it in red; other frames. Then the model from
// the front three-quarter, face, side, back three-quarter, above, its head close up, and at true in-game size beside a
// player (the wall and floor squares are one block). With only <ref>_scene.png (a painting) the top row is that beside the model.
// --strip draws one row of small pictures instead (art, same side, front, back, above, beside a player), to stack many mobs.
// --poses writes a second picture <out>_poses.png: walking, and the wind-up and strike of every move the mob makes, so
// that joints which open or parts that poke through each other show (data-driven mobs only; SpireMobModel.scripted).
// Prints what a picture cannot tell: sizes, boxes hanging loose, bones the animation needs, faces in one plane.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { readPng, writePng } = require('../png');
const S = require('./scene'), tidy = require('./tidy'), sizes = require('./sizes'), { requiredBones, animatedBones } = require('./check_bones');
const ROOT = path.resolve(__dirname, '..', '..').split(path.sep).join('/') + '/';

const args = process.argv.slice(2), [mob, out] = args.filter(a => !a.startsWith('--'));
const opt = k => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
if (!mob || !out) { console.log('usage: node tools/mobs/review.js <mob> <out.png> [--file=draft.js] [--ref=folder/mob] [--view=yaw,pitch] [--grow=1.4] [--poses]'); process.exit(1); }

/** The file a mob's model lives in: its own draft, or the shared one that exports it. */
function draftOf(name) {
  const own = path.join(__dirname, 'rework', name + '.js');
  if (fs.existsSync(own)) return own;
  for (const f of ['event_npcs.js', 'event_npcs2.js']) if (fs.readFileSync(path.join(__dirname, 'rework', f), 'utf8').includes(name + ':')) return path.join(__dirname, 'rework', f);
  throw new Error('no draft file for ' + name + ' (pass --file=)');
}
const file = path.resolve(opt('file') || draftOf(mob)), spec = require(file)[mob];
if (!spec) throw new Error(file + ' does not export ' + mob);

// ---- checks
let bad = 0;
const say = (...a) => console.log(...a), problem = (...a) => { bad++; console.log('PROBLEM:', ...a); };
const names = new Set(), boxes = spec.bones.flatMap(b => (b.cubes || []).map(c => ({ ...c, bone: b.name })));
for (const b of spec.bones) { if (names.has(b.name)) problem('two bones are called', b.name); names.add(b.name); }
for (const b of spec.bones) if (b.parent && !names.has(b.parent)) problem('bone', b.name, 'has an unknown parent', b.parent);
for (const c of boxes) if (c.size.some(v => !Number.isInteger(v) || v < 0)) problem('box sizes must be whole pixels:', c.bone, JSON.stringify(c.size));
const missing = requiredBones(mob).filter(n => !names.has(n));
if (missing.length) problem('the animation code needs these bones:', missing.join(' '));
if (bad) process.exit(1);
tidy.separateOne(spec);
say(`${mob}: ${spec.bones.length} bones, ${boxes.length} boxes; animated bones: ${animatedBones(mob, names).join(' ') || '-'}`);
const size = sizes.sizeOf(mob, spec, opt('grow') ? +opt('grow') : undefined), box = sizes.bbox(spec);
// the ones without a row in sizes.js (merchant, Ancients, event NPCs) are drawn at the scale their renderer Spec gives them
const scale = size ? size.scale : (() => {
  const src = fs.readFileSync(ROOT + 'src/main/java/com/mockingjam/spirecraft/client/mob/SpireMobRenderer.java', 'utf8'), m = src.match(new RegExp(`ancient\\("${mob}", ([\\d.]+)F?`));
  return m ? +m[1] : 1;
})(), lift = size ? size.lift : 0, H = box.h * scale / 16;
say(`in the game: ${H.toFixed(2)} blocks tall, ${(box.x * scale / 16).toFixed(2)} wide, ${(box.z * scale / 16).toFixed(2)} long (a player is 1.8 tall); draw scale ${scale} (one model pixel = ${scale} of a texture pixel of a vanilla block)` + (lift ? `, floating ${lift} off the ground` : ''));
if (size && size.targetL) say(`STS2 proportions at this size: ${size.targetH} tall, ${size.targetL} long as drawn; the model is ${size.realH} tall, ${size.realL} long from the same angle` +
  (Math.abs(size.realL / size.targetL - 1) > 0.3 ? `  <- its length is ${Math.round((size.realL / size.targetL - 1) * 100)} % off the art` : ''));
if (box.gap > 0.6) say(`note: the lowest box ends ${box.gap.toFixed(1)} px above the ground`);
for (const g of looseParts(spec)) say(`LOOSE: ${g.join(', ')} touch${g.length > 1 ? '' : 'es'} no other part (fine only if it floats in the STS2 art too)`);

/** Groups of boxes that touch nothing else (oriented boxes, 0.15 px of slack). */
function looseParts(sp) {
  const p = tidy.placed(sp), bone = sp.bones.flatMap(b => (b.cubes || []).map(() => b.name)), n = p.length, up = [...Array(n).keys()], root = i => (up[i] === i ? i : (up[i] = root(up[i])));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], half = p.map(q => q.size.map(s => s / 2 + (q.cube.inflate || 0) + 0.075));
  const apart = (i, j) => {
    const a = p[i], b = p[j], d = b.centre.map((v, k) => v - a.centre[k]), axes = [...a.axes, ...b.axes];
    for (const x of a.axes) for (const y of b.axes) { const c = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...c); if (l > 1e-6) axes.push(c.map(v => v / l)); }
    return axes.some(x => Math.abs(dot(d, x)) > [0, 1, 2].reduce((s, k) => s + Math.abs(dot(a.axes[k], x)) * half[i][k] + Math.abs(dot(b.axes[k], x)) * half[j][k], 0));
  };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (root(i) !== root(j) && !apart(i, j)) up[root(i)] = root(j);
  const groups = {}; for (let i = 0; i < n; i++) (groups[root(i)] = groups[root(i)] || []).push(i);
  return Object.values(groups).sort((a, b) => b.length - a.length).slice(1).map(g => [...new Set(g.map(i => bone[i]))]);
}

// ---- paint the draft into a temporary folder, then draw it
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mobreview_')) + path.sep;
let T;
try {
  execFileSync(process.execPath, [path.join(__dirname, 'build_mobs.js')], { env: { ...process.env, MOB_SPEC: file, MOB_TEX: tmp.split(path.sep).join('/') }, stdio: 'pipe' });
  T = S.loadTex(tmp, mob);
} catch (e) { say('BUILD FAILED:', String(e.stderr || e.message).split('\n').slice(0, 8).join('\n')); process.exitCode = 1; }
fs.rmSync(tmp, { recursive: true, force: true });
if (T) { S.pack(spec); if (args.includes('--strip')) strip(); else sheet(); if (args.includes('--poses')) poses(); }

function sheet() {
  const C = 390, W = C * 4, A = 480, ref = opt('ref'), art = ref && fs.existsSync(ref + '_art.png') ? readPng(ref + '_art.png') : null, scene = ref && !art && fs.existsSync(ref + '_scene.png') ? readPng(ref + '_scene.png') : null, top = art ? A : scene ? A * 1.4 : 0;
  const img = S.blank(W, top + C * 2), quads = S.mobQuads(spec, T.tex, T.glow, { scale });
  if (art) {
    against(img, art, S.mobQuads(spec, T.tex, T.glow, { scale, lightYaw: 90 }), A);
    if (fs.existsSync(ref + '_clips.png')) S.paste(img, S.resize(readPng(ref + '_clips.png'), W - 2 * A, A), 2 * A, 0);
  } else if (scene) {   // a whole painting (Ancients, event characters): it and the model large, side by side, no outline to compare
    const k = Math.min(W / 2 / scene.w, top / scene.h), [yaw, pitch] = (opt('view') || '-20,6').split(',').map(Number);
    S.paste(img, S.resize(scene, Math.round(scene.w * k), Math.round(scene.h * k)), 0, 0); S.paste(img, S.portrait(quads, yaw, pitch, W / 2, top), W / 2, 0);
    S.label(img, `the model from yaw ${yaw}, pitch ${pitch} (--view)`, W / 2 + 6, 6, { k: 1 });
  }
  const cell = (pic, col, row, text) => { S.paste(img, pic, col * C, top + row * C); S.label(img, text, col * C + 6, top + row * C + 6, { k: 1 }); };
  cell(S.portrait(quads, -35, 18, C, C), 0, 0, 'front three-quarter'); cell(S.portrait(quads, 0, 3, C, C), 1, 0, 'face');
  cell(S.portrait(quads, -90, 3, C, C), 2, 0, 'side'); cell(S.portrait(quads, 145, 22, C, C), 3, 0, 'back three-quarter');
  cell(S.portrait(quads, -30, 55, C, C), 0, 1, 'from above');
  const kids = new Set(['head']); for (let grew = true; grew;) { grew = false; for (const b of spec.bones) if (b.parent && kids.has(b.parent) && !kids.has(b.name)) { kids.add(b.name); grew = true; } }
  const headQ = quads.filter(q => kids.has(q.bone));
  cell(headQ.length ? S.portrait(headQ, -22, 8, C, C) : S.portrait(quads, 35, 18, C, C), 1, 1, headQ.length ? 'head' : 'from the other side');
  S.paste(img, beside(C * 2, C), C * 2, top + C); S.label(img, `beside a player: ${H.toFixed(2)} blocks tall`, C * 2 + 6, top + C + 6, { k: 1 });
  writePng(out, img);
  say('wrote', out);
}

/**
 * The art and the model side by side: same height, same side. The camera angle is the one whose silhouette fits the art best
 * (or --view). Prints how much of the two silhouettes overlaps and how the colours differ.
 */
function against(img, art, quads, A) {
  let strong = 0, any = 0;
  for (let i = 3; i < art.d.length; i += 4) { if (art.d[i] >= 170) strong++; if (art.d[i] >= 60) any++; }
  const least = strong < any * 0.55 ? 60 : 170, solid = (x, y) => art.d[(y * art.w + x) * 4 + 3] >= least;   // see-through creatures: a lower alpha counts as body
  let ax0 = art.w, ax1 = 0, ay0 = art.h, ay1 = 0;
  for (let y = 0; y < art.h; y++) for (let x = 0; x < art.w; x++) if (solid(x, y)) { ax0 = Math.min(ax0, x); ax1 = Math.max(ax1, x + 1); ay0 = Math.min(ay0, y); ay1 = Math.max(ay1, y + 1); }
  const aw = ax1 - ax0, ah = ay1 - ay0;
  /** The model from (yaw, pitch), H pixels tall in a w x h picture, and the overlap with the art shifted by dx (best one). */
  const fit = (yaw, pitch, H, w, h, ss) => {
    const f = S.frame(quads, yaw, pitch), pic = S.render(quads, { yaw, pitch, target: f.target, span: f.h * h / H }, w, h, { ss }), k = H / ah, m = pic.mask;
    const top = Math.round((h - H) / 2), left = Math.round((w - aw * k) / 2), a = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.floor((x - left) / k) + ax0, v = Math.floor((y - top) / k) + ay0; if (u >= ax0 && u < ax1 && v >= ay0 && v < ay1 && solid(u, v)) a[y * w + x] = 1; }
    let best = { iou: -1 };
    for (let dx = -Math.round(H * 0.4); dx <= H * 0.4; dx += Math.max(1, Math.round(H / 60))) {
      let both = 0, any = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = m[y * w + x], q = x - dx >= 0 && x - dx < w ? a[y * w + x - dx] : 0; both += p & q; any += p | q; }
      if (both / any > best.iou) best = { iou: both / any, dx };
    }
    return { ...best, pic, a, top, left, k };
  };
  let view = opt('view') ? opt('view').split(',').map(Number) : null;
  if (!view) {   // STS2 draws its monsters facing left, turned a little to the viewer (a few face him)
    let best = -1;
    for (const yaw of [-20, -35, -50, -60, -70, -80, -90, 0]) for (const pitch of [2, 12]) { const r = fit(yaw, pitch, 60, 200, 80, 1); if (r.iou - (yaw === 0 ? 0.03 : 0) > best) { best = r.iou; view = [yaw, pitch]; } }
  }
  const f = S.frame(quads, ...view), H = Math.floor(Math.min(A - 30, (A - 20) * ah / aw, (A - 20) * f.h / f.w)), r = fit(...view, H, A, A, 2);
  S.paste(img, S.blank(A, A), 0, 0);
  const small = S.resize(art, Math.round(art.w * r.k), Math.round(art.h * r.k)), ox = r.left - Math.round(ax0 * r.k), oy = r.top - Math.round(ay0 * r.k);
  for (let y = 0; y < small.h; y++) for (let x = 0; x < small.w; x++) {
    const X = x + ox, Y = y + oy, i = (y * small.w + x) * 4, al = small.d[i + 3] / 255; if (X < 0 || Y < 0 || X >= A || Y >= A) continue;
    const j = (Y * img.w + X) * 4; for (let c = 0; c < 3; c++) img.d[j + c] = Math.round(img.d[j + c] * (1 - al) + small.d[i + c] * al);
  }
  S.paste(img, r.pic, A, 0);
  const at = (x, y) => (x >= 0 && y >= 0 && x < A && y < A ? r.a[y * A + x] : 0);
  for (let y = 0; y < A; y++) for (let x = 0; x < A; x++) if (at(x, y) && !(at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1)))
    for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) { const X = x + r.dx + i, Y = y + j; if (X >= 0 && X < A && Y < A) img.d.set([230, 30, 30, 255], (Y * img.w + A + X) * 4); }
  S.label(img, 'STS2 art', 6, 6, { k: 1 }); S.label(img, `the model from the same side, red = outline of the art`, A + 6, 6, { k: 1 });
  // colours: the art against the model as drawn (lit like in the game)
  const rgb = [], own = [];
  for (let y = ay0; y < ay1; y += 2) for (let x = ax0; x < ax1; x += 2) if (solid(x, y)) { const i = (y * art.w + x) * 4, al = art.d[i + 3] / 255; rgb.push([0, 1, 2].map(c => art.d[i + c] * al + 139 * (1 - al))); }
  for (let i = 0; i < A * A; i += 3) if (r.pic.mask[i]) own.push([...r.pic.d.subarray(i * 4, i * 4 + 3)]);
  const pal = px => palette(px).map(([c, n]) => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('') + ' ' + Math.round(n * 100) + '%').join('  ');
  const stat = px => { let l = 0, sat = 0; for (const c of px) { const hi = Math.max(...c), lo = Math.min(...c); l += 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; sat += hi - lo; } return [l / px.length, sat / px.length]; };
  const [la, sa] = stat(rgb), [lm, sm] = stat(own), pc = (a, b) => (a >= b ? '+' : '') + Math.round((a / b - 1) * 100) + ' %';
  say(`silhouette against the art: ${Math.round(r.iou * 100)} % overlap (from yaw ${view[0]}, pitch ${view[1]}); width/height art ${(aw / ah).toFixed(2)}, model ${(f.w / f.h).toFixed(2)}`);
  say(`colours of the art:            ${pal(rgb)}`);
  say(`colours of the model as drawn: ${pal(own)}`);
  say(`the model as drawn against the art: brightness ${pc(lm, la)}, colourfulness ${pc(sm, sa)}`);
}
/** The main colours of a list of pixels: [[r, g, b], share], most common first (k-means, fixed start). */
function palette(px, k = 7) {
  px = px.filter((_, i) => i % Math.ceil(px.length / 6000) === 0);
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], sorted = [...px].sort((a, b) => lum(a) - lum(b)), d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const mid = [sorted[sorted.length >> 1]];
  while (mid.length < k) { let far = null, fd = -1; for (const c of px) { const d = Math.min(...mid.map(m => d2(m, c))); if (d > fd) { fd = d; far = c; } } mid.push(far); }
  let n;
  for (let it = 0; it < 12; it++) {
    const sum = mid.map(() => [0, 0, 0]); n = mid.map(() => 0);
    for (const c of px) { let b = 0, bd = 1e9; mid.forEach((m, i) => { const d = d2(m, c); if (d < bd) { bd = d; b = i; } }); n[b]++; for (let i = 0; i < 3; i++) sum[b][i] += c[i]; }
    mid.forEach((_, i) => { if (n[i]) mid[i] = sum[i].map(v => v / n[i]); });
  }
  return mid.map((c, i) => [c, n[i] / px.length]).filter(e => e[1] > 0.01).sort((a, b) => b[1] - a[1]);
}

/** One row: art, the model from the same side, front three-quarter, back three-quarter, above, beside a player. */
function strip() {
  const C = 260, img = S.blank(C * 6, C), quads = S.mobQuads(spec, T.tex, T.glow, { scale }), ref = opt('ref');
  if (ref && fs.existsSync(ref + '_art.png')) against(img, readPng(ref + '_art.png'), S.mobQuads(spec, T.tex, T.glow, { scale, lightYaw: 90 }), C);
  [[-35, 18], [145, 22], [-30, 55]].forEach(([y, p], i) => S.paste(img, S.portrait(quads, y, p, C, C), (i + 2) * C, 0));
  S.paste(img, beside(C, C), C * 5, 0);
  S.label(img, mob, 4, C - 20, { k: 2 }); S.label(img, H.toFixed(2) + ' blocks', C * 5 + 4, C - 12, { k: 1 });
  writePng(out, img); say('wrote', out);
}

/** The mob at its in-game size next to a player, seen from a player's eyes a few blocks away. */
function beside(w, h) {
  const wide = Math.max(box.x, box.z) * scale / 16, gapX = box.x * scale / 32 + 0.9, tall = Math.max(H + lift, 1.9);
  const all = [...S.room(-Math.ceil(wide) - 2, Math.ceil(gapX + wide) + 3, -4, Math.ceil(box.z * scale / 32) + 1, Math.ceil(tall) + 2), ...S.mobQuads(spec, T.tex, T.glow, { scale, lift, yaw: 28 }), ...S.figure('player', { at: [gapX + 0.5, 0, 0], yaw: 20 })];
  const span = Math.max(tall * 1.25, (wide + 2.2) * h / w * 1.15), fov = 45, dist = span / 2 / Math.tan(S.rad(fov / 2)) + box.z * scale / 32;
  return S.render(all, { eye: [gapX / 2, 1.62, -dist], target: [gapX / 2, tall * 0.48, 0], fov }, w, h);
}

function poses() {
  const src = fs.readFileSync(ROOT + 'src/main/java/com/mockingjam/spirecraft/mob/ScriptedDefs.java', 'utf8'), at = src.indexOf(`def("${mob}"`);
  if (at < 0) return say('no pose sheet: this mob has its own hand-written animation in SpireMobModel');
  const next = src.indexOf('def("', at + 5), part = src.slice(at, next < 0 ? undefined : next), hover = src.includes(`ALL.get("${mob}").hover = true`);
  const anims = new Set([...part.matchAll(/anim\(Anim\.([A-Z]+)\)/g)].map(m => m[1]));
  for (const [k, a] of [['melee', 'STRIKE'], ['dash', 'LUNGE'], ['shot', 'CAST'], ['lob', 'CAST'], ['aoe', 'SLAM'], ['summon', 'CALL'], ['buff', 'PUFF']]) if (new RegExp(`\\b${k}\\(`).test(part)) anims.add(a);
  const list = ['walk', ...[...anims].filter(a => S.POSES[a.toLowerCase() + '_hit']).flatMap(a => (a === 'PUFF' || a === 'CAST' || a === 'CALL' ? [a.toLowerCase() + '_raise'] : [a.toLowerCase() + '_raise', a.toLowerCase() + '_hit']))];
  const C = 312, cols = Math.min(5, list.length), rows = Math.ceil(list.length / cols), img = S.blank(C * cols, C * 2 * rows);
  list.forEach((n, i) => {
    const q = S.mobQuads(spec, T.tex, T.glow, { scale, animate: S.POSES[n](hover) }), x = i % cols * C, y = Math.floor(i / cols) * C * 2;
    S.paste(img, S.portrait(q, -35, 15, C, C), x, y); S.paste(img, S.portrait(q, -90, 3, C, C), x, y + C); S.label(img, n, x + 6, y + 6, { k: 1 });
  });
  const f = out.replace(/\.png$/, '_poses.png');
  writePng(f, img); say('wrote', f);
}
