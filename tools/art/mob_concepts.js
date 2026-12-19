// Codex concept renders for the mob rework (2026-12-07): for each monster, the STS2 art plus the current model render go
// to Codex, which draws a blocky Minecraft-entity concept (front three-quarter + side) that keeps the creature's
// features. These concepts are the blueprints the models are rebuilt from (by hand, in tools/mobs/specs_*.js).
// Usage: node tools/art/mob_concepts.js <names file: "key WikiName" per line> <sts2 ref dir> <current render dir> <out dir> [--par 4] [--only a,b]
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const args = process.argv.slice(2);
const [namesFile, refDir, curDir, outDir] = args;
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const only = opt('only') ? opt('only').split(',') : null;
fs.mkdirSync(outDir, { recursive: true });
const notes = fs.existsSync(path.join(outDir, '_notes.json')) ? JSON.parse(fs.readFileSync(path.join(outDir, '_notes.json'), 'utf8')) : {};
const jobs = fs.readFileSync(namesFile, 'utf8').trim().split('\n').map(l => l.trim().split(' ')[0]).filter(k => (!only || only.includes(k)) && !fs.existsSync(path.join(outDir, k + '.png')));
const blueprint = args.includes('--blueprint');
const conceptPrompt = key => `Design a Minecraft Java Edition mob model (an entity model made of textured cuboids, like vanilla Minecraft mobs - frog, sniffer, ravager, warden, allay) of the creature in the FIRST attached image (Slay the Spire 2 art, "${key.replace(/_/g, ' ')}").${fs.existsSync(path.join(curDir, key + '.png')) ? ' The SECOND image is the current model, which is too boxy and misses features - do better.' : ''}

Show the model as a clean 3D render on a plain light-grey background, two views side by side: a front three-quarter view (left) and a side view (right). Requirements:
- Built only from cuboids (some rotated/tilted boxes are fine), Minecraft-style pixel textures at 16 px per block: smooth colour gradients, big soft spots / stripes / patches where the creature has them, no per-pixel noise.
- Keep the creature's silhouette, proportions, posture, colours and EVERY identifying feature of the art (count eyes, horns, limbs, tentacles, weapons; keep the face). Humanoids keep their own build from the art (not the Minecraft player shape), stand upright and are not thin.
- Readable and attractive at Minecraft scale.${notes[key] ? '\nNotes: ' + notes[key] : ''}`;
// --blueprint (2026-12-07, user: the concepts only made the surface blocky and did not show how to place each block):
// an orthographic build sheet on a pixel grid, from which Claude places the cubes. The earlier concept (if any, from
// --concepts <dir>) goes in as a further reference.
const SIZES = (() => { try { return JSON.parse(fs.readFileSync(path.join(outDir, '_sizes.json'), 'utf8')); } catch (e) { return {}; } })();
const blueprintPrompt = key => `Make a BUILD SHEET (blueprint) for a Minecraft Java Edition entity model of the creature in the FIRST attached image (Slay the Spire 2 art, "${key.replace(/_/g, ' ')}"). Someone will rebuild the model cube by cube from your sheet, so it must show exactly where every box goes.

Layout on a plain white background with a light grey square grid where ONE grid square = ONE model pixel (1/16 block):
- four orthographic views of the same model, aligned on the same grid: FRONT (top left), SIDE from the right (top right), BACK (bottom left), TOP looking down (bottom right);
- every part is a cuboid drawn as a flat-coloured box with a clear dark edge line, its edges on grid lines; tilted parts are drawn at their angle; parts in front overlap parts behind;
- the boxes carry the real colours and markings (eyes, teeth, stripes, spots) as flat pixel colours on the grid;
- no text, no labels, no perspective, no shading gradients.
Model rules: keep the creature's silhouette, proportions, posture, colours and EVERY identifying feature of the art (count eyes, horns, limbs, tentacles, teeth); humanoids keep their own build (not the Minecraft player shape) and stand upright; use tilted boxes for curves and diagonals instead of stair steps; big creatures need many boxes.${SIZES[key] ? '\nSize: about ' + SIZES[key] + '.' : ''}${notes[key] ? '\nNotes: ' + notes[key] : ''}`;
const prompt = key => (blueprint ? blueprintPrompt(key) : conceptPrompt(key));
const conceptDir = opt('concepts');
function run(key) {
  const refs = [path.join(refDir, key + '.png')];
  if (blueprint) { if (conceptDir && fs.existsSync(path.join(conceptDir, key + '.png'))) refs.push(path.join(conceptDir, key + '.png')); }
  else if (fs.existsSync(path.join(curDir, key + '.png'))) refs.push(path.join(curDir, key + '.png'));
  return new Promise(res => {
    const p = spawn('node', [path.join(__dirname, 'codex_img.js'), '--out', path.join(outDir, key + '.png'), '--prompt', prompt(key), ...refs.flatMap(r => ['--ref', r])], { stdio: ['ignore', 'pipe', 'pipe'] });
    let log = ''; p.stdout.on('data', d => (log += d)); p.stderr.on('data', d => (log += d));
    p.on('close', c => { console.log(key, c === 0 ? 'ok' : 'FAILED', log.trim().split('\n').pop().slice(-120)); res(); });
  });
}
(async () => {
  const q = [...jobs];
  await Promise.all(Array.from({ length: +opt('par', 4) }, async () => { while (q.length) await run(q.shift()); }));
  console.log('done', jobs.length);
})();
