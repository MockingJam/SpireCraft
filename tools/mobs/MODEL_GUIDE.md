# Mob model guide (rewritten 2026-12-28)

Goal (user, 2026-12-28): **a replica of how the monster looks in STS2**, as a Minecraft model. Someone who knows the game must
name the monster at a glance, from any side. Silhouette, proportions, posture, colours and every identifying feature come from
the art; nothing is invented except what the art cannot show (the far side, the back), and that follows the real animal or
thing it is made of.

A model is a JS file, `tools/mobs/rework/<mob>.js`, that exports `{ <mob>: spec }`. It is painted by code (no hand-drawn UV
texture); `build_mobs.js` writes the texture and the geometry (`assets/spirecraft/mob_models/<mob>.json`), which the game loads
with `client/mob/MobModels`. **`rework/nibbit.js` is the example to copy**: read it first. A new file goes live once its name is in
`rework/_approved.json`.

## How to build one

1. **Measure the art.** Look at the art under the pixel grid. Write down, at the model's pixel height: the outline (top line,
   belly line, tips), the size and place of head, body, every limb, eye, tooth, horn, weapon; how many of each there are. List
   the 6-12 features that make it this monster, the 2-3 strongest first. Put the list in the comment at the top of the file.
2. **Block out the big masses** at those coordinates, then the limbs, then the small features. Points are read off the art:
   in a side view the horizontal axis of the art is `z` (front = small z), the vertical one is `y`; the width (`x`) is yours to
   judge from the real animal and from any view that shows the front.
3. **Paint** with colours sampled from the art (the review prints its main colours).
4. **Render, compare, fix.** The red line on the review sheet is the outline of the art. Then look at the other views: the
   player mostly sees the monster from slightly above, from every side.

## Coordinates and names

Pixels (16 = one block at draw scale 1). Looking at its face: `x` to the right, `y` up, ground at 0; the monster looks toward
`-z`. Parts called `_l` are at x < 0. The size in the game does not depend on the pixels you use: `sizes.js` scales the whole
model to the height in its table. Use about 16 pixels per block of that height (small ones more, see below), so that its texture
pixels are close to those of blocks.

## The kit: `tools/mobs/sculpt.js`

```js
const { model, section, solid, stripe3, spot3, fade3, mottle3, topLight, leaf, drop, blade, spikeShape, fan } = require('../sculpt');
const m = model();
m.joint(name, parent, [x, y, z])                     // a bone the animation turns, no turn of its own; the point is its pivot
m.box(joint, [x, y, z], [w, h, d], mat, { detail })  // upright box in a joint: lowest corner, size
m.tilt(name, parent, centre, [w, h, d], [rx, ry, rz], mat, { detail })   // a box turned about its centre
m.bar(name, parent, A, B, [w, d], mat, { ref, over })          // a box from point A to point B: limbs, necks, horns, poles
m.chain(name, parent, [P0, P1, ...], [w0, w1, ...], mat, { names })      // bending row of bars: tails, tentacles, long bodies
m.taper(name, parent, [P0, P1, ...], w0, w1, mat, { parts, ease, ref })  // a rod that thins out from w0 to w1 (fractions allowed) along a smooth curve:
                                                     // horns, claws, thorns, teeth, beaks, tails, tentacles, arms and legs. The first choice for all of them
// free-form boxes: their corners lie where you put them, sizes may be fractions, neighbours share corners (rework/flail_knight.js uses them all)
m.spike(name, parent, A, B, w0, w1, mat, { ref })    // one box whose two ends have sizes of their own; w1 = 0 is a real point: thorns, teeth, wedges, thin rods
m.tube(name, parent, [[P0, r0], [P1, r1], ...], mat, { front, n, flat, k, lift, ends, cap })  // a smooth closed hull round a line: helmets, domes, balls,
                                                     // cones, funnels, limbs, folds of cloth. n = points round it (6-10), an edge faces `front`
m.skin(name, parent, [outline, outline, ...], mat, { ends, hollow })     // the same through outlines of your own (section(...) or any points): chests, shoes, skirts
m.plate(name, parent, [tl, tr, br, bl], thick, mat, { px })    // a plate with four corners of your own; keep them in one plane
m.card(name, parent, A, B, width, mat, { face, shape | mask })  // flat cut-out from root A to tip B: fins, leaves, feathers, cloth, hair
m.tri(name, parent, A, B, C, mat)                    // flat triangle: sails, shards, spikes, kite shapes
m.ball(name, parent, centre, [w, h, d], mat, { cut, flat })   // rounded lump; flat: 'down' for something standing on the ground
m.ring(name, parent, centre, radius, n, [w, d], mat, { axis, from, to })   // hoop or arc
m.mirror(/^(leg_fl|arm_l|horn_l)/)                   // copies to the other side: _l -> _r, _fl -> _fr, _l0 -> _r0
module.exports = { mob: m.done() };                  // m.done({ render: 'translucent' }) if any material has alpha
```

* All points are real positions in the rest pose, even under a turned parent. Sizes, widths and thicknesses are whole pixels;
  positions may be fractions. `w` runs left-right, `d` front-back (up-down for a bar that itself runs front to back); `ref` turns it.
* Turns (tilt): `rx > 0` tips the top forward and the front end down, `rz > 0` tips the top toward +x, `ry > 0` turns the front toward -x.
* **Round forms**: no stacks of ever smaller boxes (the user hates stair-stepped outlines). Smooth hard things (armour, helmets,
  domes, balls, cones) are hulls: `m.tube` / `m.skin` have no steps and no slits at all. `ball` is a cheap lump for heads and eggs; for long bodies two or three bars on the same line, a wide low one and a narrow high one (see the Nibbit's arch); for
  slopes one tilted slab. Curves follow `chain` points: 4-7 short pieces read as a curve.
* **Flat things** (fins, wings, leaves, cloaks, hair, feathers) are cards; angle them a little so that they show from the front
  too. Horns, antlers, claws, weapons have thickness.
* Every part touches the part it grows from (the review lists LOOSE parts); only what floats in the art may float.
* A box may carry `detail: { north | south | east | west | up | down: (x, y, w, h) => '#rrggbb' | null }` for exact pixels
  (eyes, mouths, seams): x = 0 left, y = 0 top of the face as seen from outside; north = front, east = the -x side.
* Budget: about 150 boxes for vermin and packs, 300 for a normal monster, 500 for elites and bosses, never more than 700. Every
  box costs the game six sides in every frame it is in sight; spend them on what shows from 2-10 blocks away. (Boxes that hang
  rigidly on a joint are merged when the game loads the model, and sides inside other boxes are left out.) A box of a hull draws two
  sides only: count sides there, about 2,000 for a whole model (the average of all models), not boxes.
* Hulls: give the rows from one end to the other; a lip or a fold is a second hull that starts a little wider, not a jump in one row; a
  hull the player can look into from below (a skirt) is `hollow: true` and turns in at its hem; a skirt or a visor of single plates tears
  as soon as four corners do not lie in one plane.

### What the judges turned down most (70 models, 2026-12-28): avoid it in the first draft

* **Stubs and pagodas.** Horns, claws, thorns, teeth, leaf tips, blades, tails and beaks that end in a square block, or step down
  with a ledge at every joint. Let the width fall by one pixel at most per piece, start each piece 1 px inside the one before,
  or simply use `m.taper(...)`, which thins out in steps of a fraction of a pixel (`w1: 0.3` is a sharp tip). Never set a thin stick
  on a thick block.
* **Checkers and camouflage.** Folds, veins, scars, cracks and stripes that break up into squares: they cross many small faces at
  different angles, or are narrower than a texel. Draw few, long, unbroken lines; per slab in its own coordinates; one texel wide
  at least; soft patches (`mottle3`) with low contrast. A marking that cannot be drawn cleanly is better left out or built.
* **Stair edges on cloth and sails.** A slanting edge of a flat `tri` or masked `card` is a staircase. Lay a straight-edged box or
  card along the slanting outline instead, so that its own edge is the outline.
* **Black slivers.** Dark triangles, slits and holes where tilted slabs meet at corners. Put a slightly smaller core of the same
  colour behind them, sink edge slabs 0.3-0.5 px, let neighbours overlap, and look at every seam in the close-ups.
* **A face in pieces.** An eye, mouth or emblem painted across slabs that stand at different angles. Put it on one flat slab of
  its own. Eyes are flush or sunk, not dice stuck on the head.
* **Pillars and planks.** Legs like posts, thighs and shoulders like boards, a fist like a cube. Limbs taper: thick at the root,
  thin at wrist and ankle, with a rounded joint (`m.taper` with `[across, deep]` widths does it); feet have toes and grow out of the leg.
* **A cupboard from behind.** The back view as one flat board. Capes, backs and rumps are curved: a centre strip and two side strips
  turned about 25 degrees, uneven hems, and the markings of the front carried round.
* **Dark undersides.** The game light already darkens faces that look down: give bellies, chins and brims the lighter colours of
  the ramp, or make those faces steeper. Compare the colours in the view of the art, not in the front view.
* **Too few pixels for the face.** Below about 1.5 blocks the 16 px per block are too coarse for eyes, teeth and fingers: build the
  whole model 1.3-1.5 times as large (one factor `K` on all points and widths; `sizes.js` scales it back).

### Colour: `solid(ramp, { y: [low, high], grad, start, paint, alpha, glow })`

Painted in space: shading and markings run on across all boxes of a body, seams vanish.

* `ramp`: 3-6 colours from light to dark, taken from the art (lit parts first, shaded parts last). There is no toning: what you
  pick is about what you see. `y`: the height range the ramp is spread over - give all materials of one body the same range.
* `paint`: a list laid over the ramp in order. `mottle3(0.4, 5)` soft brush-like patches (use it on every large surface),
  `stripe3(colour, { at: p => p[2], period, width, amount, where })`, `spot3(colour, { cell, r, seed, chance, where })`,
  `fade3(colour, { at: p => p[1], from, to })` (pale belly, tinted tips), `topLight(k)`, or your own
  `(p, n) => number | '#rrggbb' | { color, t }` with `p` the point and `n` the normal: any marking you can describe in space.
* `glow: true` for eyes, flames, crystals that shine in the art (full bright in the dark; use it only for those).
  `alpha: 0-254` for jelly, ghosts, glass, wings; the whole model is then `translucent`.
* No per-pixel noise, no large flat single colour, no white-hot highlights.

## Bones the animation moves

Keep these names, with the pivot in the joint (shoulder, hip, base of the neck, hinge of the jaw), and hang the visible parts
on them. The review fails if a bone the code needs is missing.

* Data-driven monsters (`mob/ScriptedDefs.java`, most of them): `body` (root), `head`, `jaw`, `arm_l/r`, `leg_l/r`,
  `leg_fl/fr/bl/br`, `leg_l0..3 / leg_r0..3`, `tail`, `tail_1`, `seg_1..8`, `tent_0..7`, `wing_l/r`, `cape`, `orbit` (turns for
  ever), `head_2 / head_3` (Test Subject). Use the ones the creature has: legs that walk, a tail that sways, tentacles that
  drift. Everything else hangs on one of them. All parts must be descendants of `body` (or `head` if there is no body).
* Hand-animated monsters have their own function in `client/mob/SpireMobModel.java` (`case NIBBIT -> nibbit(...)`): read it
  before changing pivots; every `p("name")` in it must exist.
* The strike swings `arm_r` from the rest pose by about 115 degrees up and forward: a weapon goes into that hand.
  `--poses` draws walking and every attack pose; check that nothing comes apart.

## The review sheet

`node tools/mobs/review.js <mob> <out.png> --ref=<folder/mob> [--poses] [--view=yaw,pitch]` draws the art, the model from the
same side with the outline of the art in red, more frames, six views, and the monster at true size beside a player. It prints
the overlap of the silhouettes, the main colours of both, brightness and colourfulness against the art, loose parts, missing
bones. (On this machine previews are rendered on the cloud computer.) `lineup.js` puts many monsters side by side.

Aim for: overlap 80 % or more (thin limbs and hair cost a few points; a picture that shows the monster from the front needs
`--view=0,3` or so), brightness within 12 %, colourfulness within 15 %, width/height within 10 %. The numbers are a help, the
eye decides: **a sheet passes when nobody could mistake the monster for another one and no view looks broken or empty.**

## Sizes

`sizes.js` holds the height of every monster in the game (`HEIGHT`, in blocks) and writes `MobSizes.java` (draw scale, hitbox,
float). It does not matter for the model file. After changing models: `build_mobs.js`, then `sizes.js`, then `check_bones.js`.
