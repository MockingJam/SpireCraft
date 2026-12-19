// Runs codex_grid_edit.js over a list of jobs, a few at a time, then draws a before / after sheet (block textures are
// also shown tiled 3x3, for the seams). Jobs file: module.exports = [{ name, in, ask, refs: [], block: bool }].
// Usage: node tools/art/grid_batch.js <jobs.js> <out dir> [--par 3] [--only a,b]
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { readPng, writePng } = require('../png');
const args = process.argv.slice(2);
const [jobsFile, outDir] = args;
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const only = opt('only') ? opt('only').split(',') : null;
const jobs = require(path.resolve(jobsFile)).filter(j => !only || only.includes(j.name));
fs.mkdirSync(outDir, { recursive: true });
const par = +opt('par', 3);

function tiled(file, out) {   // a 3x3 tiling of a block texture, as the reference for seams
  const a = readPng(file), N = a.w, o = { w: N * 3, h: N * 3, d: new Uint8Array(N * N * 36) };
  for (let y = 0; y < N * 3; y++) for (let x = 0; x < N * 3; x++) { const s = ((y % N) * N + (x % N)) * 4; o.d.set(a.d.subarray(s, s + 4), (y * N * 3 + x) * 4); }
  // enlarge ×20 so the image model can see it
  const Z = 20, b = { w: o.w * Z, h: o.h * Z, d: new Uint8Array(o.w * Z * o.h * Z * 4) };
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const s = ((y / Z | 0) * o.w + (x / Z | 0)) * 4; b.d.set(o.d.subarray(s, s + 4), (y * b.w + x) * 4); }
  writePng(out, b);
}

async function run(job) {
  const out = path.join(outDir, job.name + '.png');
  const refs = [...(job.refs || [])];
  let ask = job.ask;
  if (job.block) {
    const t = path.join(outDir, job.name + '_tiled_before.png');
    tiled(job.in, t);
    refs.push(t);
    ask += '\nThis is a BLOCK texture: it must tile seamlessly - the last attached image shows the current texture tiled 3x3; when the edited 16x16 tile is repeated, every line, band, seam and part must continue across the tile borders without breaks or jumps. All 256 cells are opaque (no grey transparent cells).';
  }
  const a = ['tools/art/codex_grid_edit.js', job.in, out, '--ask', ask, ...refs.flatMap(r => ['--ref', r]), ...(job.block ? ['--opaque'] : [])];
  return new Promise(res => {
    const p = spawn('node', a, { cwd: path.resolve(__dirname, '../..'), stdio: ['ignore', 'pipe', 'pipe'] });
    let log = '';
    p.stdout.on('data', d => (log += d)); p.stderr.on('data', d => (log += d));
    p.on('close', code => { console.log(job.name, code === 0 ? 'ok' : 'FAILED', log.trim().split('\n').pop()); res(code === 0); });
  });
}

(async () => {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: par }, async () => { while (queue.length) await run(queue.shift()); }));
  // before / after sheet
  const Z = 8, cell = 16 * 3 * Z + 2 * Z;
  const rows = jobs.length, sheet = { w: cell * 2, h: cell * rows, d: new Uint8Array(cell * 2 * cell * rows * 4) };
  for (let i = 0; i < sheet.w * sheet.h; i++) sheet.d.set([139, 139, 139, 255], i * 4);
  jobs.forEach((job, r) => [job.in, path.join(outDir, job.name + '.png')].forEach((f, c) => {
    if (!fs.existsSync(f)) return;
    const a = readPng(f), N = a.w, rep = job.block ? 3 : 1, z = job.block ? Z : Z * 3;
    for (let y = 0; y < N * rep * z; y++) for (let x = 0; x < N * rep * z; x++) {
      const s = ((((y / z) | 0) % N) * N + (((x / z) | 0) % N)) * 4;
      if (a.d[s + 3] > 127) sheet.d.set([a.d[s], a.d[s + 1], a.d[s + 2], 255], ((r * cell + Z + y) * sheet.w + c * cell + Z + x) * 4);
    }
  }));
  writePng(path.join(outDir, '_before_after.png'), sheet);
  console.log('sheet', path.join(outDir, '_before_after.png'));
})();
