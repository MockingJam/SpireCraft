// Many mobs side by side at their size in the game (2026-12-28), with a player in every row and, if wanted, vanilla mobs:
// for judging sizes. The squares of the wall and the floor are one block. Uses the built textures: run build_mobs.js first.
//   node tools/mobs/lineup.js <out.png> <mob | player | zombie | creeper | pig | spider | iron_golem | warden> ... [--width=1560] [--rows=N]
'use strict';
const path = require('path');
const { writePng } = require('../png');
const S = require('./scene'), sizes = require('./sizes'), specs = require('./specs');
const TEX = process.env.MOB_TEX || path.resolve(__dirname, '..', '..').split(path.sep).join('/') + '/src/main/resources/assets/spirecraft/textures/entity/';
const args = process.argv.slice(2), [out, ...names] = args.filter(a => !a.startsWith('--')), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? +a.slice(k.length + 3) : d; };
const TURN = 38, GAP = 0.45, WIDTH = opt('width', 1560);

/** One figure standing at x = 0, turned a little to the left: its quads, and how far it reaches to either side. */
function stand(name) {
  if (S.FIGURES[name]) { const q = S.figure(name, { yaw: TURN }); return { name, q, h: S.FIGURES[name].height, ...reach(q) }; }
  const spec = specs[name]; if (!spec) throw new Error('no model called ' + name);
  require('./tidy').separateOne(spec); S.pack(spec);
  const { tex, glow } = S.loadTex(TEX, name), z = sizes.sizeOf(name, spec) || { scale: 1, lift: 0, realH: sizes.bbox(spec).h / 16 }, q = S.mobQuads(spec, tex, glow, { scale: z.scale, lift: z.lift, yaw: TURN });
  return { name, q, h: z.realH, ...reach(q) };
}
const reach = q => { const xs = q.flatMap(f => f.p.map(p => p[0])), ys = q.flatMap(f => f.p.map(p => p[1])), zs = q.flatMap(f => f.p.map(p => p[2])); return { lo: Math.min(...xs), hi: Math.max(...xs), top: Math.max(...ys), back: Math.max(...zs), front: Math.min(...zs) }; };
const move = (q, dx) => q.map(f => ({ ...f, p: f.p.map(p => [p[0] + dx, p[1], p[2]]) }));

const all = names.map(stand), total = all.reduce((s, f) => s + f.hi - f.lo + GAP, 0), rows = [];
const nRows = opt('rows', Math.max(1, Math.round(Math.sqrt(total * 2.6 / 16)))), per = total / nRows;
let row = [], used = 0;
for (const f of all) { const w = f.hi - f.lo + GAP; if (row.length && used + w > per * 1.08 && rows.length < nRows - 1) { rows.push(row); row = []; used = 0; } row.push(f); used += w; }
rows.push(row);
const player = stand('player'), wide = Math.max(...rows.map(r => r.reduce((s, f) => s + f.hi - f.lo + GAP, player.hi - player.lo + GAP))) + GAP, px = WIDTH / wide;
const pics = rows.map(r => {
  const line = r.some(f => f.name === 'player') ? r : [player, ...r], top = Math.max(...line.map(f => f.top)) + 0.5, back = Math.max(...line.map(f => f.back)) + 0.3, front = Math.min(...line.map(f => f.front)) - 0.6, quads = [];
  let x = GAP;
  const marks = line.map(f => { const at = x - f.lo; quads.push(...move(f.q, at)); const m = [f, x]; x += f.hi - f.lo + GAP; return m; });
  quads.push(...S.room(-1, wide + 1, front, Math.ceil(back), Math.ceil(top) + 1));
  const h = Math.round((top + 0.75) * px), pitch = 9, pic = S.render(quads, { yaw: 0, pitch, target: [wide / 2, top / 2 - 0.2, 0], span: h / px }, WIDTH, h);
  marks.forEach(([f, left], i) => S.label(pic, `${f.name} ${f.h.toFixed(2)}`, Math.round(left * px), h - 11 - (i % 2) * 11, { k: 1 }));
  return pic;
});
const img = S.blank(WIDTH, pics.reduce((s, p) => s + p.h + 6, 0), [30, 30, 34]);
let y = 0;
for (const p of pics) { S.paste(img, p, 0, y); y += p.h + 6; }
writePng(out, img);
console.log('wrote', out, `(${all.length} figures in ${rows.length} rows, ${px.toFixed(0)} px per block)`);
