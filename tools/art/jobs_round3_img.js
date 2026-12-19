// Round 3 as IMAGE jobs (2026-12-07, user: "Codex only generates images"): each texture goes to Codex's image
// generation on the 16x16 grid (codex_grid_edit.js via grid_batch.js) with the user's complaint and the art direction
// from jobs_round3.js; vanilla references are sent enlarged on the same grid so the model sees their exact pixels.
// Claude then cleans up the returned pixels by hand and has Codex review the result.
// Usage: SPIRE_VANILLA=<vanilla textures dir> node tools/art/grid_batch.js tools/art/jobs_round3_img.js <out dir> --par 3
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const ROOT = path.resolve(__dirname, '..', '..');
const T = 'src/main/resources/assets/spirecraft/textures/';
const tmp = path.join(os.tmpdir(), 'r3refs');
fs.mkdirSync(tmp, { recursive: true });
const gridRef = f => {   // png refs go in enlarged on the grid; others (the user's .webp sketches) as they are
  if (!/\.png$/i.test(f)) return f;
  const o = path.join(tmp, path.basename(path.dirname(f)) + '_' + path.basename(f));
  execFileSync('node', [path.join(__dirname, 'grid_io.js'), 'up', f, o]);
  return o;
};
const RULES = `Style: vanilla Minecraft pixel art - every cell one flat colour placed on purpose, a small palette of one hue
family with a slight hue shift, light from the top-left (lit top-left edges, shaded bottom-right edges), moderate
contrast, no noise or speckle. Items: dark outline in a darker shade of the object's own colour, never pure black.
You may repaint as many cells as needed - redraw the whole grid if the design calls for it.
The other attached images are references, shown on the same kind of grid (one cell = one pixel).`;

module.exports = require('./jobs_round3.js').map(j => ({
  name: j.name, in: path.join(ROOT, T + j.target + '.png'), block: j.block,
  refs: (j.refs || []).map(r => gridRef(r.f)),
  ask: `What the user does not like: ${j.complaint}\n\nArt direction:\n${j.direction}\n\nReferences, in order: ${(j.refs || []).map(r => r.what).join('; ')}.\n\n${RULES}`,
}));
