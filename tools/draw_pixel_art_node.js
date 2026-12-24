// Renders the textures of tools/pixel_art_defs.js without Blockbench: it runs the payload of draw_pixel_art.js in Node, with
// small stand-ins for the browser canvas and the Blockbench calls it uses, and writes the PNGs with tools/png.js.
//
// Usage: node tools/draw_pixel_art_node.js <extracted client-extra.jar dir> [name,name,...] [options]
//   --out <dir>        write below another folder instead of src/main/resources (previews)
//   --check            write nothing; compare every rendered job with the PNG in the repo, pixel by pixel
//   --defs <file>      render the jobs of another definition file: module.exports = helpers => [jobs]
//   --sheet <png>      also write a preview sheet: every icon at 8x, 2x and 1x on the inventory's slot grey
//   --with <a,b,...>   vanilla textures to put first on the sheet for comparison (item/diamond,item/iron_sword)
// Without names every job is written. Several textures have since been redrawn by newer tools, so name the ones you want.
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), cp = require('child_process');
const { readPng, writePng } = require('./png');

const args = process.argv.slice(2);
const option = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const flag = k => { const i = args.indexOf(k); return i >= 0 && args.splice(i, 1).length > 0; };
const outDir = option('--out'), defsFile = option('--defs'), sheetFile = option('--sheet'), compareWith = option('--with'), check = flag('--check');
const [vanilla, names] = args;
if (!vanilla) { console.error('usage: see the head of tools/draw_pixel_art_node.js'); process.exit(1); }
const VANILLA = path.resolve(vanilla, 'assets/minecraft/textures') + '/';
const TEX = path.resolve(__dirname, '../src/main/resources/assets/spirecraft/textures').split(path.sep).join('/') + '/';

// ---- the jobs, with the vanilla textures they use inlined (as draw_pixel_art.js does)
const defs = require('./pixel_art_defs.js');
let jobs = defsFile ? require(path.resolve(defsFile))(defs.helpers) : defs;
if (names) {
  const wanted = new Set(names.split(',')), missing = [...wanted].filter(n => !jobs.some(j => j.name === n));
  if (missing.length) { console.error('no job named ' + missing.join(', ')); process.exit(1); }
  jobs = jobs.filter(j => wanted.has(j.name));
}
jobs = jobs.map(j => {
  const copy = { ...j };
  for (const key of ['base', 'src', 'bg', 'diffBase', 'tex']) if (j[key]) copy[key] = fs.readFileSync(VANILLA + j[key]).toString('base64').split('/').join('_');
  if (j.rows) for (const r of j.rows) if (r.length !== j.rows.length) throw new Error(j.name + ': row length ' + r.length + ' "' + r + '"');
  return copy;
});

// ---- the payload: draw_pixel_art.js writes it to a.json in its working directory; only its job list is replaced
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spire-art-'));
let code;
try {
  cp.execFileSync(process.execPath, [path.join(__dirname, 'draw_pixel_art.js'), path.resolve(vanilla), '(none)'], { cwd: tmp, stdio: ['ignore', 'ignore', 'inherit'] });
  code = JSON.parse(fs.readFileSync(path.join(tmp, 'a.json'), 'utf8')).code;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (!code.includes('const jobs = [];\n')) throw new Error('draw_pixel_art.js changed: no job list to replace');
code = code.replace('const jobs = [];\n', () => 'const jobs = ' + JSON.stringify(jobs) + ';\n');

// ---- the few browser and Blockbench things the payload touches
class ImageData { constructor(data, width, height) { this.data = data; this.width = width; this.height = height; } }
class Context {
  constructor(canvas) { this.canvas = canvas; this.fillStyle = 'rgb(0,0,0)'; }
  pixels() { const c = this.canvas, n = c.width * c.height * 4; if (!c.buf || c.buf.length !== n) c.buf = new Uint8ClampedArray(n); return c.buf; }
  fillRect(x, y, w, h) {
    const [r, g, b] = this.fillStyle.match(/\d+/g).map(Number), d = this.pixels();
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) d.set([r, g, b, 255], (yy * this.canvas.width + xx) * 4);
  }
  drawImage(img, x, y) { if (x || y) throw new Error('drawImage: only whole copies are supported'); this.pixels().set(img.pixels); }
  getImageData(x, y, w, h) { return new ImageData(new Uint8ClampedArray(this.pixels()), w, h); }
  putImageData(img) { this.pixels().set(img.data); }
}
function canvas() {
  const c = { width: 0, height: 0 }, ctx = new Context(c);
  c.getContext = () => ctx;
  c.toDataURL = () => ({ w: c.width, h: c.height, d: ctx.pixels() });
  return c;
}
class Image {
  set src(url) {
    const file = path.join(os.tmpdir(), 'spire-art-' + process.pid + '.png');
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    const png = readPng(file);
    fs.rmSync(file);
    this.width = png.w; this.height = png.h; this.pixels = png.d;
    setImmediate(() => this.onload());
  }
}
function Texture() { return { fromDataURL: () => ({ add: () => {} }) }; }
Texture.all = [];

const rendered = [], same = [], differ = [], gone = [];
const Blockbench = { writeFile(file, { content }) {
  if (typeof content === 'string') return;                                     // the .bbmodel project
  const rel = file.slice(TEX.length);
  rendered.push({ name: rel, img: content });
  if (check) {
    if (!fs.existsSync(TEX + rel)) { gone.push(rel); return; }                 // a definition whose item was removed
    const old = readPng(TEX + rel), equal = old.w === content.w && old.h === content.h
      && content.d.every((v, i) => (i % 4 !== 3 && content.d[i | 3] === 0) || v === old.d[i]);
    (equal ? same : differ).push(rel);
  } else writePng((outDir ? path.resolve(outDir) + '/' : TEX) + rel, content);
} };

/** Nearest-neighbour sheet: 8x on top, 2x and 1x below, seven icons a row. */
function sheet(file, icons) {
  const COLS = 7, S = 8, CELL = 16 * S + 12, H = CELL + 40, w = COLS * CELL, h = Math.ceil(icons.length / COLS) * H, d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) d.set([139, 139, 139, 255], i * 4);
  const blit = (img, x0, y0, s) => {
    const k = s * 16 / Math.min(img.w, img.h);                                 // animated textures: the first frame
    for (let y = 0; y < 16 * s; y++) for (let x = 0; x < 16 * s; x++) {
      const o = (Math.floor(y / k) * img.w + Math.floor(x / k)) * 4, a = img.d[o + 3] / 255, t = ((y0 + y) * w + x0 + x) * 4;
      for (let c = 0; c < 3; c++) d[t + c] = img.d[o + c] * a + d[t + c] * (1 - a);
    }
  };
  icons.forEach(({ img }, i) => {
    const x = (i % COLS) * CELL + 6, y = Math.floor(i / COLS) * H + 6;
    blit(img, x, y, S); blit(img, x + 24, y + 16 * S + 6, 2); blit(img, x + 84, y + 16 * S + 14, 1);
  });
  writePng(file, { w, h, d });
}

const sandbox = { Image, ImageData, Texture, Blockbench, Uint8ClampedArray, Math, parseInt, console,
  document: { createElement: canvas }, Codecs: { project: { compile: () => '' } }, Project: {}, REPO_ROOT: '' };
vm.runInNewContext(code, sandbox).then(() => {
  if (check) console.log(same.length + ' identical\n' + differ.length + ' differ: ' + differ.join(', ') + '\n' + gone.length + ' not in the repo: ' + gone.join(', '));
  else console.log(rendered.length + ' textures written to ' + (outDir || 'src/main/resources'));
  if (sheetFile) {
    const others = compareWith ? compareWith.split(',').map(n => ({ name: n, img: readPng(VANILLA + n + '.png') })) : [];
    sheet(path.resolve(sheetFile), [...others, ...rendered]);
    console.log('sheet: ' + [...others, ...rendered].map(r => path.basename(r.name, '.png')).join(', '));
  }
}).catch(e => { console.error(e); process.exit(1); });
