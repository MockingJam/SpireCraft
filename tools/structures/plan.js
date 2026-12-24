// Floor plans of generated templates (issue #54, 2026-12-20): one storey at a time, seen from above - walls dark,
// windows blue, doors brown, stairs as arrows pointing up the flight, furniture by kind, the floor's own colour where
// the storey is open. To check room layouts, corridors and furniture without starting the game.
// Usage: node tools/structures/plan.js <generator module> <out dir> <id filter> <floor y>[,<floor y>...] [--px=6]
const path = require('path');
const lib = require('./lib');
const { writePng } = require('../png');
const [mod, outDir, filter, ys] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const PX = +((process.argv.find(a => a.startsWith('--px=')) || '--px=6').split('=')[1]);
const captured = [];
lib.Struct.prototype.save = function (id) { captured.push([id, this]); return 'spirecraft:' + id; };
require(path.resolve(mod))({ Struct: lib.Struct, rng: lib.rng, loot: () => {}, special: () => {}, jigsaw: () => {} });

const base = st => (st || '').split('[')[0];
const prop = (st, k) => { const m = (st || '').match(new RegExp('[\\[,]' + k + '=([a-z0-9_]+)')); return m ? m[1] : null; };
const isAir = st => !st || st === 'air' || st === 'cave_air';
const KIND = [
  [/glass|pane/, [120, 170, 230]], [/_door$/, [150, 90, 40]], [/iron_bars|_fence$|chain/, [90, 90, 100]], [/water|cauldron/, [50, 90, 220]], [/lava|magma|fire|campfire/, [240, 110, 20]],
  [/chest|barrel|shulker/, [220, 160, 40]], [/_bed$/, [200, 40, 60]], [/bookshelf|lectern/, [120, 70, 30]], [/carpet/, [170, 80, 160]],
  [/table|anvil|furnace|smoker|grindstone|stonecutter|loom|brewing|composter|crafter|hopper/, [60, 160, 120]], [/lantern|torch|candle|lamp|light/, [250, 230, 90]],
  [/_slab$/, [170, 170, 150]], [/_trapdoor$/, [140, 110, 70]], [/spawner|glory_gate/, [255, 0, 200]], [/ladder|scaffold/, [180, 140, 60]],
];
for (const [id, s] of captured) {
  if (!id.includes(filter)) continue;
  for (const F of ys.split(',').map(Number)) {
    const img = { w: s.w * PX, h: s.d * PX, d: new Uint8Array(s.w * PX * s.d * PX * 4) };
    const put = (x, z, i, j, c) => img.d.set([c[0], c[1], c[2], 255], ((z * PX + j) * img.w + x * PX + i) * 4);
    for (let x = 0; x < s.w; x++) for (let z = 0; z < s.d; z++) {
      const a = s.get(x, F + 1, z), b = s.get(x, F + 2, z), fl = s.get(x, F, z);
      let c, arrow = null;
      if (isAir(a) && isAir(b)) c = isAir(fl) ? [255, 255, 255] : [205, 200, 190];
      else if (/_stairs$/.test(base(a)) && prop(a, 'half') === 'bottom') { c = isAir(b) ? [235, 215, 120] : [120, 110, 90]; arrow = prop(a, 'facing'); }
      else {
        const t = !isAir(a) ? a : b;
        const k = KIND.find(([re]) => re.test(base(t)));
        c = k ? k[1] : (!isAir(a) && !isAir(b) ? [55, 55, 62] : [140, 140, 140]);
      }
      for (let i = 0; i < PX; i++) for (let j = 0; j < PX; j++) {
        let cc = c;
        if (arrow) {   // a small triangle pointing up the flight
          const u = (i + 0.5) / PX - 0.5, v = (j + 0.5) / PX - 0.5;
          const [fu, fv] = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[arrow];
          const along = u * fu + v * fv, across = Math.abs(u * fv - v * fu);
          if (along > -0.3 && across < (0.3 - along) * 0.7) cc = [40, 40, 40];
        }
        if ((i === 0 || j === 0) && PX >= 6) cc = cc.map(q => q * 0.9);
        put(x, z, i, j, cc);
      }
    }
    // a grid line every 10 blocks
    for (let x = 0; x < s.w; x += 10) for (let j = 0; j < img.h; j++) img.d.set([255, 0, 0, 255], (j * img.w + x * PX) * 4);
    for (let z = 0; z < s.d; z += 10) for (let i = 0; i < img.w; i++) img.d.set([255, 0, 0, 255], ((z * PX) * img.w + i) * 4);
    const out = path.join(outDir, id.replace(/[\/:]/g, '_') + '_F' + F + '.png');
    writePng(out, img);
    console.log(out);
  }
}
