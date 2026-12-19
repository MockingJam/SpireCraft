// Preview one draft mob model (2026-12-07) without touching the real textures or MobLayers.java:
//   node tools/mobs/preview_one.js <draft.js> <out.png> [--views=face,front,side,back,top] [--need=bone,bone,...]
// <draft.js> exports { <mob>: spec } (see tools/mobs/MODEL_GUIDE.md). Paints its texture into a temp folder, renders
// the views side by side, and checks: whole-pixel cube sizes, required bone names, overall size in blocks.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const args = process.argv.slice(2);
const [draft, out] = args.filter(a => !a.startsWith('--'));
const opt = k => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const views = opt('views') || 'face,front,side,back';
const need = (opt('need') || '').split(',').filter(Boolean);
const file = path.resolve(draft);
const tex = path.join(os.tmpdir(), 'mobprev_' + process.pid) + '/';
fs.mkdirSync(tex, { recursive: true });
const env = { ...process.env, MOB_SPEC: file, MOB_TEX: tex.split(path.sep).join('/') };
delete require.cache[file];
const specs = require(file);
let bad = 0;
for (const [name, spec] of Object.entries(specs)) {
  const names = new Set(spec.bones.map(b => b.name));
  const dup = spec.bones.map(b => b.name).filter((n, i, a) => a.indexOf(n) !== i);
  if (dup.length) { console.log('DUPLICATE bone names:', [...new Set(dup)].join(' ')); bad++; }
  for (const b of spec.bones) {
    if (b.parent && !names.has(b.parent)) { console.log('bone', b.name, 'has unknown parent', b.parent); bad++; }
    for (const c of b.cubes || []) if (c.size.some(v => !Number.isInteger(v))) { console.log('NOT WHOLE PIXELS:', b.name, JSON.stringify(c.size)); bad++; }
  }
  const missing = need.filter(n => !names.has(n));
  if (missing.length) { console.log('MISSING required bones:', missing.join(' ')); bad++; }
  const all = spec.bones.flatMap(b => b.cubes || []);
  const ext = i => [Math.min(...all.map(c => c.from[i])), Math.max(...all.map(c => c.from[i] + c.size[i]))];
  const sc = spec.scale || 1, [x0, x1] = ext(0), [y0, y1] = ext(1), [z0, z1] = ext(2);
  console.log(`${name}: ${spec.bones.length} bones, ${all.length} cubes; unrotated extent x ${x0}..${x1}, y ${y0}..${y1}, z ${z0}..${z1}` +
    ` -> about ${((x1 - x0) * sc / 16).toFixed(2)} wide, ${((y1 - y0) * sc / 16).toFixed(2)} tall, ${((z1 - z0) * sc / 16).toFixed(2)} long (blocks; player = 1.8 tall)`);
}
if (bad) { console.log('FIX THE ERRORS ABOVE'); }
try {
  execFileSync('node', [path.join(__dirname, 'build_mobs.js')], { env, stdio: 'pipe' });
  execFileSync('node', [path.join(__dirname, 'render.js'), out, '--views=' + views], { env, stdio: 'pipe' });
  console.log('preview written:', out, '(views: ' + views + ')');
} catch (e) { console.log('BUILD/RENDER FAILED:', String(e.stderr || e.message).split('\n').slice(0, 6).join('\n')); process.exitCode = 1; }
fs.rmSync(tex, { recursive: true, force: true });
