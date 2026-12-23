# Mob model guide (my reference for building models from the Codex blueprints, 2026-12-07)

You are building a Minecraft entity model as a list of boxes ("cubes") grouped in bones, in a JS file. The model is
painted procedurally (no hand-drawn UV texture) and loaded by the game from generated Java.

## File format

A draft file `tools/mobs/rework/<mob>.js`:

```js
const { S, pat, glow, all, spots, stripes, shine, plate, folds, eyes, face, mouth, B, rotBox } = require('../kit2');
const { horn, ragged, tufts, jelly } = require('./helpers');
const bones = [
  { name: 'body', pivot: [0, 8, 0], cubes: [ B([-5, 3, -6], [10, 7, 13], skinMat) ] },
  { name: 'head', parent: 'body', pivot: [0, 9, -6], rot: [10, 0, 0], cubes: [ ... ] },
];
module.exports = { <mob>: { render: 'cutout', bones } };   // render: 'cutout' | 'translucent'; optional scale: 1.6
```

* Units are pixels (16 = one block). y is up, the ground is y = 0, the mob's FRONT faces -Z, +X is on the viewer's
  right when looking at the mob's face.
* `B(from, size, material, extra)`: an axis-aligned box from its min corner. **`size` must be whole numbers**
  (`from` may be .5). `extra` may hold `detail`, `mask`, `inflate`, `faceMat`.
* A bone: `{ name, parent?, pivot: [x,y,z], rot?: [rx, ry, rz] (degrees), cubes: [...] }`. Cube coordinates are in
  model space (not relative to the pivot); `rot` turns the bone (and its children) around its pivot.
  Rotation directions in this renderer (checked):
  - `rx > 0` tips a part that points up FORWARD (toward -Z) and lifts the far end of a part that points backward (+Z).
  - `ry > 0` swings a part that points forward toward -X.
  - `rz > 0` tips a part that points up toward +X. So a spike on the right side (+X) leans outwards with rz > 0,
    one on the left side (-X) with rz < 0.
* `rotBox(name, parent, centre, size, rot, mat)`: one cube centred on its own pivot, turned by `rot` - the easy way to
  place a tilted plate, horn, fin or limb segment.
* `horn(name, parent, base, segs, mat)` (helpers): a curving chain; `segs = [[len, width, rx, rz], ...]`, each
  segment turned further relative to the previous one. Bones are named `name_0`, `name_1`, ... Good for horns,
  tentacles, stalks, tails, antennae.
* Planes: a size of 0 on one axis makes a flat card (fins, leaves, hair) - use `mask` to cut its outline.

## Materials (smooth shading is automatic)

* `S('#light', ..., '#dark')`: a smooth material from a light-to-dark ramp (4-6 colours, slight hue shift). Faces are
  shaded automatically (top lighter, sides darker, soft rim shade).
* `pat(mat, pattern)`: `pattern(face, x, y, w, h)` returns a number (positive = darker steps, negative = lighter) or
  `{ color, t }` to blend in another colour; combine several with `all(p1, p2, ...)`. Ready-made patterns:
  `spots(color, { cell, r, seed, amount })` big soft spots, `stripes(color, { period, width, axis, amount, faces })`,
  `shine(strength, at)` a highlight band, `plate()` armour plates, `folds()` cloth.
* Translucent: `{ ramp: [...], smooth: true, alpha: 0-255 }` with `render: 'translucent'` on the spec.
* `glow(mat)`: emissive (eyes, crystals, flames).
* `detail: { north|south|east|west|up|down: (x, y, w, h) => '#rrggbb' | null }` paints exact pixels on one face
  (eyes, mouths, teeth, markings). x = 0 is the left column, y = 0 the top row of that face as seen from outside
  (check in the preview). North = front (-Z), south = back, east = the -X side, west = the +X side.
* `mask: (face, x, y, w, h) => boolean`: keep a pixel or cut it (ragged fur hems, leaf outlines, tufts). Helpers
  `ragged(depth, seed)` and `tufts(depth, seed)`.

## What the user wants (from many review rounds)

* Capture the creature's IDENTIFYING features from the STS2 art first: list them, then build part by part (chest,
  neck, shoulders, belly, hips, thigh vs shin, eye / tooth / ear / mouth size, fur and feather shapes).
* Faithful to the art in silhouette, proportions and colours, while staying a clean Minecraft-style model.
* Use TILTED cubes (rot) to follow curves and diagonals - no stair-stepped outlines, no octagonal tubes built from
  many boxes. Mostly cuboids; joining and turning boxes is fine.
* Big mobs (elites, bosses) need many parts - a few boxes looks "too crude". Elites and bosses are taller than the
  player (1.8 blocks); size follows the STS2 size relative to a human.
* Humanoids follow their STS2 build (squat, lanky, hunched, big-headed...), never the vanilla player body; they stand
  straight; eyes big enough to read; heads not long.
* Textures: smooth gradients, shine, stripes, big soft spots and patches with colour transitions. NO per-pixel noise
  and no large flat single colours. Fur / feathers / hair: layered, overlapping, with gradients.
* Eyes, mouths and teeth must be readable at game size (a mob is seen at 2-10 blocks).
* Keep every bone name in the required list (the animation code moves them); add any other bones you like.

## Checking your work

Overlapping faces in one plane are kept apart by the build itself (`tools/mobs/tidy.js` inflates the smaller box by 0.02 px).
After changing a model run `node tools/mobs/build_mobs.js`, then `node tools/mobs/sizes.js` (draw scale and hitbox follow the
model's height); `node tools/mobs/sizes.js --check` lists the mobs whose height or length is far from the STS2 one.

`node tools/mobs/preview_one.js tools/mobs/rework/<mob>.js <out.png> --need=<required,bones>` paints and renders
the draft (views: face = straight at the front, front = three-quarter, side = from +X, back) and prints errors and
the size in blocks. Look at the PNG, compare with the STS2 art, fix, repeat.
