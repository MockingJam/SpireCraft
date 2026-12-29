// Builds the mob models from tools/mobs/specs.js:
//   * src/main/resources/assets/spirecraft/mob_models/<mob>.json  (geometry: tools/mobs/geometry.js, read by client/mob/MobModels)
//   * src/main/resources/assets/spirecraft/textures/entity/<mob>.png (+ <mob>_glow.png for emissive parts)
//   * <outDir>/<mob>.bb.js — a Blockbench risky_eval script that rebuilds the model for a preview screenshot
// Usage: node tools/mobs/build_mobs.js [bbOutDir] [name filter]
const REPO_ROOT = require('path').resolve(__dirname, '..', '..').split(require('path').sep).join('/') + '/';   // this checkout (was hard-coded to D:/MCmodev/SpireCraft)
const fs = require('fs');
const path = require('path');
const { writePng } = require('../png');
// MOB_SPEC=<file> (a module exporting { name: spec }) and MOB_TEX=<dir/>: preview one draft spec without touching the
// real textures or geometry (tools/mobs/preview_one.js; used by the Codex modelling loop).
const specs = process.env.MOB_SPEC ? require(require('path').resolve(process.env.MOB_SPEC)) : require('./specs');
const { separate, placed, cornerAt, normalOf } = require('./tidy'), { FACES } = require('./scene'), { geometry } = require('./geometry');
separate(specs);   // no two overlapping faces in one plane (Z-fighting)

const ROOT = REPO_ROOT + '';
const TEX = process.env.MOB_TEX || ROOT + 'src/main/resources/assets/spirecraft/textures/entity/';
const GEO = ROOT + 'src/main/resources/assets/spirecraft/mob_models/';
const [bbOut, filter] = process.argv.slice(2);

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const lerpHex = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
/** 2026-12-22 (user: the mob colours are too vivid, highlights too many and too bright): every non-glowing texel is
 *  pulled toward grey and its brightest tones are compressed, so the top colours of a ramp read as soft light, not glare.
 *  Glowing parts (eyes, crystals, flames) keep their colour. */
const HL = 0.5, STEP_MIN = 0.35;   // highlight patterns (shine, plate rims, rivets) at half strength; ramp floor
const TONE = { sat: 0.80, knee: 0.62, keep: 0.45 };
function tone(h, T = TONE) {   // a spec may override parts with `tone: {...}` (pale/white creatures keep their whites)
  let [r, g, b] = hex(h).map(v => v / 255);
  const y = 0.3 * r + 0.59 * g + 0.11 * b;
  [r, g, b] = [r, g, b].map(v => y + (v - y) * T.sat);
  if (y > T.knee) { const y2 = T.knee + (y - T.knee) * T.keep; [r, g, b] = [r, g, b].map(v => v * y2 / y); }
  return toHex([r, g, b].map(v => v * 255));
}
/** Glory v2 (2026-11-26, user: smooth gradients and colour transitions, not flat colours or per-pixel noise): a
 *  "smooth" material blends between its ramp colours instead of snapping to the nearest one. */
function rampAt(ramp, step) {
  const n = ramp.length, fpos = Math.max(0, Math.min(n - 1, step * (n - 1) / 4)), i = Math.floor(fpos), t = fpos - i;
  return i >= n - 1 ? ramp[n - 1] : lerpHex(ramp[i], ramp[i + 1], t);
}

/** Shelf-packs every cube's box-UV rectangle; returns texture size. */
function pack(cubes) {
  for (const c of cubes) if (c.size.some(v => !Number.isInteger(v))) throw new Error('cube sizes must be whole pixels (box UV): ' + JSON.stringify(c.size) + ' at ' + JSON.stringify(c.from));
  const rects = cubes.map(c => { const [w, h, d] = c.size; return { c, w: 2 * (d + w), h: d + h }; });
  const order = rects.slice().sort((a, b) => b.h - a.h || b.w - a.w);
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

/** Box-UV faces of a cube: [name, u, v, width, height]. 'up' is the world top (vanilla quirk: model y points down). */
function faces(c) {
  const [w, h, d] = c.size, [u, v] = c.uv;
  return [['up', u + d, v, w, d], ['down', u + d + w, v, w, d], ['east', u, v + d, d, h], ['north', u + d, v + d, w, h],
    ['west', u + d + w, v + d, d, h], ['south', u + 2 * d + w, v + d, w, h]];
}

/**
 * Materials painted in space (sculpt.js solid()): the colour comes from where the pixel is on the finished model, so shading
 * and markings run on across neighbouring boxes. The ramp is spread over the height of the part; the paint functions are
 * laid over it in order. The game lights top faces at 1.0, walls at about 0.62 (averaged over the way a mob faces) and
 * undersides at 0.4: part of that is taken out here, so that the model is not much darker on its sides than the art.
 */
const EVEN = 0.6, WALL = 0.62;
function solidColor(mat, p, n, range) {
  const o = mat.solid, [lo, hi] = o.y || range;
  let step = o.start + o.grad * Math.max(0, Math.min(1, (hi - p[1]) / Math.max(1, hi - lo)));
  const over = [];
  for (const f of o.paint) { const r = f(p, n); if (typeof r === 'number') step += r; else if (typeof r === 'string') over.push([r, 1]); else if (r) { step += r.step || 0; if (r.color) over.push([r.color, r.t === undefined ? 1 : r.t]); } }
  let col = rampAt(mat.ramp, step);
  for (const [c, t] of over) col = lerpHex(col, c, Math.max(0, Math.min(1, t)));
  if (mat.emissive) return col;
  const lit = n[1] >= 0 ? WALL + (1 - WALL) * n[1] : WALL + (WALL - 0.4) * n[1], k = Math.pow(0.8 / lit, EVEN);
  return toHex(hex(col).map(v => v * k));
}
/** Where a pixel of a box face is on the finished model: { p: [x, y up, z], n: normal }. */
function texelAt(pl, face, x, y, fw, fh, plane, mirrored) {
  const [nrm, c] = FACES[face], s = (x + 0.5) / fw, t = (y + 0.5) / fh;
  if (pl.pts) {   // a free-form box: between the four corners of the side
    const q = c.map(k => pl.pts[cornerAt(k)]), m = mirrored ? -1 : 1, n = (!plane && normalOf(q, c)) || [0, 0, 0];
    const at = [0, 1, 2].map(k => (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[3][k] * (1 - s) + q[2][k] * s) * t);
    return { p: [at[0] * m, 24 - at[1], at[2]], n: [n[0] * m, -n[1], n[2]] };
  }
  const g = [0, 1, 2].map(i => (c[0][i] + s * (c[1][i] - c[0][i]) + t * (c[3][i] - c[0][i])) * pl.size[i] / 2);
  const at = [0, 1, 2].map(k => pl.centre[k] + pl.axes[0][k] * g[0] + pl.axes[1][k] * g[1] + pl.axes[2][k] * g[2]), n = plane ? [0, 0, 0] : [0, 1, 2].map(k => pl.axes[0][k] * nrm[0] + pl.axes[1][k] * nrm[1] + pl.axes[2][k] * nrm[2]);
  const m = mirrored ? -1 : 1;   // the mirrored half of a model is painted like the first one
  return { p: [at[0] * m, 24 - at[1], at[2]], n: [n[0] * m, -n[1], n[2]] };
}

function paint(name, spec) {
  const T = { ...TONE, ...(spec.tone || {}) };
  const cubes = spec.bones.flatMap(b => b.cubes);
  const where = new Map(placed(spec).map(p => [p.cube, p])), ys = [...where.values()].map(p => 24 - p.centre[1]), range = [Math.min(...ys) - 2, Math.max(...ys) + 2];
  const [W, H] = pack(cubes);
  const img = { w: W, h: H, d: new Uint8Array(W * H * 4) }, glow = { w: W, h: H, d: new Uint8Array(W * H * 4) };
  let hasGlow = false;
  // Deliberate entity shading (Blockbench style guide): top and front brighter than sides, back and bottom darker;
  // side faces get a 1-px lit top edge and a darker lower band. No random noise.
  const BASE = { up: 0, north: 1, east: 2, west: 2, south: 3, down: 4 };
  for (const c of cubes) {
    for (const [face, u0, v0, fw, fh] of faces(c)) {
      if (fw <= 0 || fh <= 0 || (c.skip && c.skip.includes(face))) continue;
      const mat = (c.faceMat && c.faceMat[face]) || c.mat;
      const n = mat.ramp.length, plane = c.size.includes(0);
      const mirror = face === 'south' || face === 'west';
      for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
        const mx = mirror ? fw - 1 - x : x;
        // a mirrored box (sculpt.js mirror) is painted as the one it was copied from: left and right faces swapped, x turned round
        const swap = c.mirrored && (face === 'east' || face === 'west'), F1 = swap ? (face === 'east' ? 'west' : 'east') : face, X1 = c.mirrored ? fw - 1 - x : x, M1 = c.mirrored && !swap ? fw - 1 - mx : mx;
        if (c.mask && !c.mask(F1, M1, y, fw, fh)) continue;   // transparent
        // both faces of a plane occupy the same spot (drawn no-cull): they must be identical or they z-fight
        let step = plane ? 1 : BASE[face];
        // v4: a smooth top-to-bottom gradient on every vertical face (and on planes, identically on both sides),
        // plus a lit top edge on solid faces — layered shading instead of flat blocks
        if (face !== 'up' && face !== 'down' && fh >= 3) {
          step += (y / (fh - 1) - 0.4) * (plane ? 1.2 : 1.6) * (mat.smooth ? 0.8 : 1);
          if (!plane && y === 0) step -= 0.3;   // 2026-12-22: was 0.7 (a bright line on every face read as glare)
        }
        // smooth materials: the faces round off a little towards their side edges (a soft rim of shade)
        if (mat.smooth && !plane && fw >= 4 && (x === 0 || x === fw - 1)) step += face === 'up' ? 0.25 : 0.45;
        let col = null, mix = null;
        const F2 = plane ? (F1 === 'south' ? 'north' : F1 === 'west' ? 'east' : F1) : F1, det = c.detail && c.detail[F2];
        if (det) { const d = det(plane ? M1 : X1, y, fw, fh); if (d && typeof d === 'object') mix = d; else col = d; }
        if (!col && mat.solid) { const q = texelAt(where.get(c), face, x, y, fw, fh, plane, c.mirrored); col = solidColor(mat, q.p, q.n, range); }
        if (!col && mat.pattern) {
          const pat = mat.pattern(F2, plane ? M1 : X1, y, fw, fh);
          if (typeof pat === 'string') col = pat;
          else if (pat && typeof pat === 'object') { if (pat.step) step += pat.step < 0 ? pat.step * HL : pat.step; if (pat.color && !mix) mix = pat; }
          else step += (pat || 0) < 0 ? pat * HL : (pat || 0);
        }
        step = Math.max(step, STEP_MIN);   // never the very lightest end of a ramp: softer, fewer highlights
        if (!col) col = mat.smooth ? rampAt(mat.ramp, step) : mat.ramp[Math.max(0, Math.min(n - 1, Math.round(step * (n - 1) / 4)))];
        if (mix && mix.color) col = lerpHex(col, mix.color, Math.max(0, Math.min(1, mix.t === undefined ? 1 : mix.t)));
        const i = ((v0 + y) * W + u0 + x) * 4;
        if (!mat.emissive) col = tone(col, T);
        img.d.set([...hex(col), mat.alpha || 255], i);
        if (mat.emissive) { glow.d.set([...hex(col), 255], i); hasGlow = true; }
      }
    }
  }
  fs.mkdirSync(TEX, { recursive: true });
  writePng(TEX + name + '.png', img);
  if (hasGlow) writePng(TEX + name + '_glow.png', glow);
  else fs.rmSync(TEX + name + '_glow.png', { force: true });   // an older model may have shone
  return { W, H, hasGlow, img };
}

/** A Blockbench script that rebuilds the model (Blockbench coordinates = spec coordinates) for a screenshot. */
function bbScript(name, spec, W, H, img) {
  const png = require('zlib');   // reuse writePng into a buffer
  const tmp = path.join(require('os').tmpdir(), name + '_bbtex.png');
  writePng(tmp, img);
  const b64 = fs.readFileSync(tmp).toString('base64').split('/').join('_');
  const groups = spec.bones.map(b => ({ name: b.name, parent: b.parent || null, origin: b.pivot, rotation: b.rot ? [-b.rot[0], b.rot[1], -b.rot[2]] : [0, 0, 0],
    cubes: b.cubes.map(c => ({ from: c.from, to: [c.from[0] + c.size[0], c.from[1] + c.size[1], c.from[2] + c.size[2]], uv: c.uv, inflate: c.inflate || 0 })) }));
  return `(async () => {
const G = ${JSON.stringify(groups)};
Project.texture_width = ${W}; Project.texture_height = ${H};
Outliner.root.slice().forEach(n => n.remove && n.remove());
Texture.all.slice().forEach(t => t.remove && t.remove());
const tex = new Texture({ name: '${name}' }).fromDataURL('data:image/png;base64,' + '${b64}'.split('_').join(String.fromCharCode(47))).add(false);
const made = {};
for (const g of G) {
  const grp = new Group({ name: g.name, origin: g.origin, rotation: g.rotation });
  grp.addTo(g.parent ? made[g.parent] : undefined).init();
  made[g.name] = grp;
  for (const c of g.cubes) new Cube({ name: g.name, from: c.from, to: c.to, origin: g.origin, box_uv: true, uv_offset: c.uv, inflate: c.inflate }).addTo(grp).init().applyTexture(tex, true);
}
Canvas.updateAll();
return '${name} built';
})()`;
}

const names = Object.keys(specs).filter(n => !filter || n.includes(filter));
fs.mkdirSync(GEO, { recursive: true });
const sum = { boxes: 0, joints: 0, drawn: 0, left: 0 };
for (const name of Object.keys(specs)) {
  const spec = specs[name];
  const { W, H, hasGlow, img } = paint(name, spec);
  if (!process.env.MOB_SPEC) {
    const g = geometry(name, spec, W, H, hasGlow);
    fs.writeFileSync(GEO + name + '.json', g.json);
    for (const k of Object.keys(sum)) sum[k] += g[k];
  }
  if (bbOut && names.includes(name)) {
    fs.writeFileSync(path.join(bbOut, name + '.bb.js'), bbScript(name, spec, W, H, img));
    if (spec.bones.some(b => b.cubes.some(c => c.shape))) console.log(name + ': Blockbench shows its free-form boxes as plain ones; use review.js');
  }
  console.log(name, W + 'x' + H, hasGlow ? '(glow)' : '');
}
if (process.env.MOB_SPEC) process.exit(0);
for (const f of fs.readdirSync(GEO)) if (!specs[f.replace('.json', '')]) fs.unlinkSync(GEO + f);   // a model that is gone
console.log(`wrote ${Object.keys(specs).length} models to ${GEO}: ${sum.boxes} boxes on ${sum.joints} joints, ${sum.drawn} sides drawn, ${sum.left} inside others left out`);
