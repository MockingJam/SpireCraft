// Offline preview renderer for the mob models (no Blockbench needed): contact sheets of the models as MobLayers.java builds
// them - box UVs, bone pivots and rotations, inflate - with the game's entity light. The drawing is in scene.js; for one mob
// against its STS2 art and at true size beside a player use review.js, for many mobs side by side lineup.js.
// Usage: node tools/mobs/render.js <out.png> [name filter | =exact name] [--views=front,side,back,top,face,down]
const REPO_ROOT = require('path').resolve(__dirname, '..', '..').split(require('path').sep).join('/') + '/';   // this checkout (was hard-coded to D:/MCmodev/SpireCraft)
const { writePng } = require('../png');
const S = require('./scene');
// MOB_SPEC=<file> (a module exporting { name: spec }) and MOB_TEX=<dir/>: preview one draft spec without touching the
// real textures or MobLayers.java (tools/mobs/preview_one.js; used by the Codex modelling loop).
const specs = process.env.MOB_SPEC ? require(require('path').resolve(process.env.MOB_SPEC)) : require('./specs');
require('./tidy').separate(specs);   // no two overlapping faces in one plane (Z-fighting)
const TEX = process.env.MOB_TEX || REPO_ROOT + 'src/main/resources/assets/spirecraft/textures/entity/';
const [out, filter] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const viewsArg = (process.argv.find(a => a.startsWith('--views=')) || '--views=front,side').slice(8).split(',');
// yaw, pitch: a positive pitch looks down on the mob (until 2026-12-28 the sign was wrong and these views came from below)
const VIEWS = { front: [-35, 22], side: [-90, 12], back: [145, 25], top: [-30, 60], down: [0, 85], face: [0, 5] };
const CELL = 260;

const names = Object.keys(specs).filter(n => !filter || (filter.startsWith('=') ? n === filter.slice(1) : n.includes(filter)));
const sheet = S.blank(CELL * viewsArg.length, CELL * names.length);
names.forEach((n, r) => {
  S.pack(specs[n]);
  const { tex, glow } = S.loadTex(TEX, n), quads = S.mobQuads(specs[n], tex, glow);
  viewsArg.forEach((v, c) => S.paste(sheet, S.portrait(quads, ...VIEWS[v], CELL, CELL), c * CELL, r * CELL));
});
writePng(out, sheet);
console.log('rendered', names.join(', '));
