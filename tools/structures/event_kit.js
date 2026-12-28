// Shared parts of the event sites (docs/design/ancients.md §4.5, 2026-12-28): roofs that close under their own tiles
// (glory_kit's gable lays its end walls over them), upturned eaves, tents without holes, paths, plants, displays,
// signs. Convention as in build.js: y = 0 is the ground layer, the way in is on +z.
const K = require('./glory_kit');
const BYTE = v => ({ t: 1, v });
const FACE = { down: 0, up: 1, north: 2, south: 3, west: 4, east: 5 };
const DIR = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
const free = st => !st || st === 'air' || st === 'cave_air';

/** mix(r, ['stone', 5], ['andesite', 1]) -> a function that picks one of them by weight. */
const mix = (r, ...pal) => {
  const sum = pal.reduce((n, p) => n + p[1], 0);
  return () => { let k = r() * sum; for (const [b, w] of pal) if ((k -= w) < 0) return b; return pal[0][0]; };
};
const put = (s, x, y, z, st, nbt) => s.set(x, y, z, typeof st === 'function' ? st(x, y, z) : st, nbt);
const air = (s, x0, y0, z0, x1, y1, z1) => K.box(s, x0, y0, z0, x1, y1, z1, 'air');
const stair = (b, facing, half = 'bottom', shape = 'straight') => `${b}[facing=${facing},half=${half},shape=${shape}]`;
/** A log. Unstripped ones become the all-bark `_wood` block: worldgen fells every natural `_log` round a site (SpireStructures). */
const log = (b, axis = 'y') => `${/^(?!stripped_).*_log$/.test(b) ? b.replace(/_log$/, '_wood') : b}[axis=${axis}]`;
const post = (s, x, y0, y1, z, st) => { for (let y = y0; y <= y1; y++) put(s, x, y, z, st); };

/** An item in a fixed, unseen frame: on the block under it ('up'), or on the wall behind it. */
function show(s, x, y, z, facing, item, { rot = 0, glow = false, visible = false } = {}) {
  const nbt = {
    id: glow ? 'minecraft:glow_item_frame' : 'minecraft:item_frame', Facing: BYTE(FACE[facing]), Fixed: BYTE(1),
    ItemRotation: BYTE(rot), Item: { id: item.includes(':') ? item : 'minecraft:' + item, count: 1 },
  };
  if (!visible) nbt.Invisible = BYTE(1);
  s.entity(x, y, z, nbt);
}

/** A sign whose lines are language keys (so it reads in the player's language). wall: facing; standing: rotation 0-15. */
function sign(s, x, y, z, wood, at, keys, { color = 'black', glow = false } = {}) {
  const lines = [0, 1, 2, 3].map(i => (keys[i] ? { translate: keys[i] } : { text: '' }));
  const side = { messages: lines, color, has_glowing_text: glow };
  const st = typeof at === 'number' ? `${wood}_sign[rotation=${at}]` : `${wood}_wall_sign[facing=${at}]`;
  s.set(x, y, z, st, { id: 'minecraft:sign', front_text: side, back_text: side, is_waxed: true });
}

/** A double door in a wall whose outside is `out`; (x, z) is the left leaf seen from outside. */
function doubleDoor(s, x, y, z, wood, out) {
  const f = OPP[out], [dx, dz] = { north: [1, 0], south: [-1, 0], east: [0, 1], west: [0, -1] }[f];
  [[x, z, 'left'], [x + dx, z + dz, 'right']].forEach(([a, b, hinge]) => {
    for (const half of ['lower', 'upper']) s.set(a, y + (half === 'upper' ? 1 : 0), b, `${wood}_door[facing=${f},half=${half},hinge=${hinge},open=false]`);
  });
}
function door(s, x, y, z, wood, out, hinge = 'left') {
  for (const half of ['lower', 'upper']) s.set(x, y + (half === 'upper' ? 1 : 0), z, `${wood}_door[facing=${OPP[out]},half=${half},hinge=${hinge},open=false]`);
}

/**
 * A gable roof over the walls x0..x1 × z0..z1, y the first layer above them, the ridge along `axis`. Tiles start `eaves`
 * blocks outside the walls and pass over the gable walls, which fill only what is under them; a plate closes the gap over
 * the long walls. o: { axis, stair, slab, wall, plate, trim (stairs of the outermost rows), eaves, verge, ridge }.
 */
function gableRoof(s, x0, z0, x1, z1, y, o) {
  const along = (o.axis || 'x') === 'x', eaves = o.eaves ?? 1, verge = o.verge ?? 1;
  const a0 = along ? z0 : x0, a1 = along ? z1 : x1, w0 = along ? x0 : z0, w1 = along ? x1 : z1, b0 = w0 - verge, b1 = w1 + verge;
  const up = along ? ['south', 'north'] : ['east', 'west'];
  const P = (b, a, yy, st) => (along ? put(s, b, yy, a, st) : put(s, a, yy, b, st));
  let topY = y;
  for (let k = 0; ; k++) {
    const lo = a0 - eaves + k, hi = a1 + eaves - k, yy = y + k - (eaves - 1);
    if (lo > hi) break;
    topY = yy;
    for (let b = b0; b <= b1; b++) {
      const edge = verge > 0 && (b === b0 || b === b1), tile = edge && o.trim ? o.trim : o.stair;
      if (lo === hi) { P(b, lo, yy, o.ridge || `${o.slab}[type=bottom]`); continue; }
      P(b, lo, yy, stair(tile, up[0])); P(b, hi, yy, stair(tile, up[1]));
      if (lo + 1 < a0) { P(b, lo + 1, yy, stair(o.stair, up[0], 'top')); P(b, hi - 1, yy, stair(o.stair, up[1], 'top')); }
      if (yy < y) continue;
      const gable = b === w0 || b === w1;
      if (b >= w0 && b <= w1) for (let a = Math.max(lo + 1, a0); a <= Math.min(hi - 1, a1); a++) {
        const plate = yy === y && (a === a0 || a === a1);
        P(b, a, yy, plate ? (o.plate || o.wall) : gable ? o.wall : 'air');
      }
    }
  }
  return topY;
}

/**
 * A hipped roof: rings of stairs with mitred corners. rings: stop after that many (put a gable on top for a hip-and-gable
 * roof); lift: a slab on every corner of the lowest ring, for upturned eaves. Returns the layer above the last ring.
 */
function hipRoof(s, x0, z0, x1, z1, y, o) {
  const eaves = o.eaves ?? 1;
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (x === x0 || x === x1 || z === z0 || z === z1) put(s, x, y, z, o.plate || o.block);
  let k = 0, yy = y;
  for (; k < (o.rings ?? 99); k++) {
    const ax = x0 - eaves + k, bx = x1 + eaves - k, az = z0 - eaves + k, bz = z1 + eaves - k;
    yy = y + k - (eaves - 1);
    if (ax > bx || az > bz) { yy--; break; }
    if (ax === bx || az === bz) { for (let x = ax; x <= bx; x++) for (let z = az; z <= bz; z++) put(s, x, yy, z, o.ridge || `${o.slab}[type=bottom]`); k++; break; }
    for (let x = ax + 1; x < bx; x++) { put(s, x, yy, az, stair(o.stair, 'south')); put(s, x, yy, bz, stair(o.stair, 'north')); }
    for (let z = az + 1; z < bz; z++) { put(s, ax, yy, z, stair(o.stair, 'east')); put(s, bx, yy, z, stair(o.stair, 'west')); }
    put(s, ax, yy, az, stair(o.stair, 'south', 'bottom', 'outer_left')); put(s, bx, yy, az, stair(o.stair, 'south', 'bottom', 'outer_right'));
    put(s, ax, yy, bz, stair(o.stair, 'north', 'bottom', 'outer_right')); put(s, bx, yy, bz, stair(o.stair, 'north', 'bottom', 'outer_left'));
    if (k === 0 && o.lift) for (const [x, z] of [[ax, az], [bx, az], [ax, bz], [bx, bz]]) put(s, x, yy + 1, z, `${o.slab}[type=bottom]`);
    if (yy >= y) for (let x = ax + 1; x < bx; x++) for (let z = az + 1; z < bz; z++) {
      const plate = yy === y && x >= x0 && x <= x1 && z >= z0 && z <= z1 && (x === x0 || x === x1 || z === z0 || z === z1);
      if (!plate && x > x0 - 1 && x < x1 + 1 && z > z0 - 1 && z < z1 + 1) s.set(x, yy, z, 'air');
    }
  }
  return y + k - (eaves - 1);
}

/** A round tent roof with no holes: r wide at y, h tall; curve > 1 sweeps in like a witch's hat. cloth(x, y, z, angle, d). */
function tentRoof(s, cx, cz, r, y, h, cloth, curve = 1.4) {
  const top = d => y + Math.round(h * Math.pow(Math.max(0, 1 - d / (r + 0.6)), curve));
  for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) for (let z = Math.floor(cz - r - 1); z <= cz + r + 1; z++) {
    const d = Math.hypot(x - cx, z - cz);
    if (d > r + 0.35) continue;
    const t = top(d), low = d + 1 > r + 0.35 ? y : Math.min(t, top(d + 1) + 1), a = Math.atan2(z - cz, x - cx);
    for (let yy = low; yy <= t; yy++) s.set(x, yy, z, cloth(x, yy, z, a, d));
    for (let yy = y; yy < low; yy++) s.set(x, yy, z, 'air');
  }
  return top(0);
}

/** Lays `pal` over the ground along a polyline of [x, z] points, w wide. */
function path(s, pts, w, pal, y = 0) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2) || 1;
    for (let k = 0; k <= n; k++) {
      const px = ax + (bx - ax) * k / n, pz = az + (bz - az) * k / n;
      for (let x = Math.floor(px - w / 2 + 0.5); x <= Math.floor(px + w / 2); x++) for (let z = Math.floor(pz - w / 2 + 0.5); z <= Math.floor(pz + w / 2); z++) {
        if (!s.inside(x, y, z)) continue;
        put(s, x, y, z, pal);
        if (/grass|fern|flower|bush|petals|dandelion|poppy|bluet|azalea/.test(s.get(x, y + 1, z) || '')) s.set(x, y + 1, z, 'air');
      }
    }
  }
}

/** Scatters n plants from `list` over free natural ground (keep(x, z) false = not there). */
function plants(s, r, n, list, { y = 1, on = /^(grass_block|podzol|dirt|coarse_dirt|moss_block|mud)/, keep = () => true } = {}) {
  for (let i = 0; i < n; i++) {
    const x = r.int(0, s.w - 1), z = r.int(0, s.d - 1), st = r.pick(list);
    if (!keep(x, z) || !on.test(s.get(x, y - 1, z) || '') || !free(s.get(x, y, z))) continue;
    if (/^(tall_grass|large_fern|rose_bush|peony|lilac|sunflower)$/.test(st)) { s.set(x, y, z, st + '[half=lower]').set(x, y + 1, z, st + '[half=upper]'); continue; }
    s.set(x, y, z, st);
  }
}

/** A lantern on a post; arm: hang it one block out to that side instead of standing it on top. */
function lamp(s, x, z, { fence = 'spruce_fence', h = 2, arm, lantern = 'lantern', y = 1 } = {}) {
  post(s, x, y, y + h - 1, z, fence);
  if (!arm) { s.set(x, y + h, z, `${lantern}[hanging=false,waterlogged=false]`); return; }
  const [dx, dz] = DIR[arm];
  s.set(x, y + h, z, fence).set(x + dx, y + h, z + dz, fence).set(x + dx, y + h - 1, z + dz, `${lantern}[hanging=true,waterlogged=false]`);
}

/** A lantern on `n` links of chain under y (y itself is the block it hangs from). */
function hang(s, x, y, z, n, lantern = 'lantern', chain = 'iron_chain') {
  for (let k = 1; k <= n; k++) s.set(x, y - k, z, chain + '[axis=y,waterlogged=false]');
  s.set(x, y - n - 1, z, `${lantern}[hanging=true,waterlogged=false]`);
}

/** A small tree that keeps its leaves: a trunk h high and a rounded crown of radius rad (squashed by flat). */
function tree(s, r, x, y, z, trunk, leaves, h, rad, flat = 0.8) {
  const cy = y + h;
  for (let dx = -Math.ceil(rad); dx <= rad; dx++) for (let dz = -Math.ceil(rad); dz <= rad; dz++) for (let dy = -Math.ceil(rad * flat); dy <= rad * flat; dy++) {
    const d = Math.hypot(dx, dz, dy / flat);
    if (d <= rad - 0.2 || (d <= rad + 0.4 && r.chance(0.55))) if (free(s.get(x + dx, cy + dy, z + dz))) s.set(x + dx, cy + dy, z + dz, typeof leaves === 'function' ? leaves() : leaves + '[persistent=true]');
  }
  for (let k = 0; k <= h; k++) s.set(x, y + k, z, log(trunk));
}

/** Turns a ring of ground round (cx, cz): pal(x, z, d) for every cell within rad. */
function floorDisc(s, cx, cz, rad, pal, y = 0) {
  for (let x = Math.floor(cx - rad); x <= cx + rad; x++) for (let z = Math.floor(cz - rad); z <= cz + rad; z++) {
    const d = Math.hypot(x - cx, z - cz);
    if (d <= rad + 0.2) { const st = typeof pal === 'function' ? pal(x, z, d) : pal; if (st) s.set(x, y, z, st); }
  }
}

/** Whole ground layer in one natural block; finish() takes it out again where nothing covers it. */
const ground = (s, st) => K.box(s, 0, 0, 0, s.w - 1, 0, s.d - 1, st);

/** What grows wild: it does not count as building when the yard is measured. */
const PLANT = /^(short_grass|tall_grass|fern|large_fern|bush|firefly_bush|dead_bush|short_dry_grass|tall_dry_grass|leaf_litter|pink_petals|wildflowers|moss_carpet|sweet_berry_bush|dandelion|poppy|azure_bluet|cornflower|blue_orchid|allium|oxeye_daisy|\w+_tulip|red_mushroom|brown_mushroom)(\[|$)/;

/** Takes out what hangs on nothing: every piece that is not joined (reach 1: by a face, 2: or by an edge) to one on the ground. */
function settle(s, g, reach = 2) {
  const seen = new Set(), queue = [], steps = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const n = Math.abs(dx) + Math.abs(dy) + Math.abs(dz); if (n && n <= reach) steps.push([dx, dy, dz]); }
  s.forEach((x, y, z, st) => { if (!free(st) && y <= g + 1) { seen.add(s.key(x, y, z)); queue.push([x, y, z]); } });
  while (queue.length) {
    const [x, y, z] = queue.pop();
    for (const [dx, dy, dz] of steps) { const k = s.key(x + dx, y + dy, z + dz); if (!seen.has(k) && !free(s.get(x + dx, y + dy, z + dz))) { seen.add(k); queue.push([x + dx, y + dy, z + dz]); } }
  }
  const loose = [];
  s.forEach((x, y, z, st) => { if (!free(st) && !seen.has(s.key(x, y, z))) loose.push([x, y, z, st]); });
  for (const [x, y, z] of loose) s.set(x, y, z, 'air');
  return loose;
}

/**
 * The finishing pass of an event site (2026-12-28, after the first look in the game: every yard was one rectangular plate,
 * a slab of sand in the savanna, with a wall of earth where the land falls away):
 * - nothing hangs on nothing;
 * - the yard reaches 3 to 6 blocks round what is built, with a ragged edge (keep(x, z): columns that always belong to it);
 *   the rest of the template is left to the land, which GloryBlend slopes up or down to it;
 * - the yard's own ground (`base`, one name or several) is not placed: the land's surface shows there, levelled by
 *   GloryBlend, which knows those columns by the air block over the missing ground.
 */
function finish(s, { ground: g = 0, base, keep = () => false, reach = 2, remap }) {
  K.finish(s, { ground: g, mounds: false, remap });
  const loose = settle(s, g, reach);
  if (loose.length) console.log('  loose blocks taken out of', /at (\w+)/.exec(new Error().stack.split('\n')[2])[1] + ':', loose.map(l => l.join(' ').split('[')[0]).join(', '));
  const own = st => !!st && [].concat(base).includes(st.split('[')[0]), wild = st => PLANT.test(st || '');
  const built = Array.from({ length: s.w }, () => new Uint8Array(s.d));
  s.forEach((x, y, z, st) => { if (y >= g && !free(st) && !wild(st) && !(y === g && own(st))) built[x][z] = 1; });
  const dist = K.distanceField(s.w, s.d, (x, z) => built[x][z]);
  // soft noise, a few blocks to the wave
  const rnd = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7 + s.w * 7.3 + s.d) * 43758.5453; return v - Math.floor(v); };
  const wave = (x, z) => { const S = 5, i = Math.floor(x / S), j = Math.floor(z / S), e = t => t * t * (3 - 2 * t), a = e(x / S - i), b = e(z / S - j); return (rnd(i, j) * (1 - a) + rnd(i + 1, j) * a) * (1 - b) + (rnd(i, j + 1) * (1 - a) + rnd(i + 1, j + 1) * a) * b; };
  for (let x = 0; x < s.w; x++) for (let z = 0; z < s.d; z++) {
    if (built[x][z]) { if (own(s.get(x, g, z))) s.set(x, g, z, null); continue; }
    const yard = keep(x, z) || dist[x][z] <= 3 + wave(x, z) * 3;
    for (let y = 0; y < s.h; y++) if (yard ? y <= g && own(s.get(x, y, z)) : y >= g || own(s.get(x, y, z))) s.set(x, y, z, null);
    if (yard && free(s.get(x, g + 1, z))) s.set(x, g + 1, z, 'air');
  }
  return s;
}

module.exports = { K, BYTE, DIR, OPP, free, mix, put, air, stair, log, post, show, sign, doubleDoor, door, gableRoof, hipRoof, tentRoof, path, plants, lamp, hang, tree, floorDisc, ground, settle, finish };
