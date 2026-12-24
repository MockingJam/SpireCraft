// Building kit for the Glory v2 structures (2026-11-26): boxes, rooms, round and square towers, crenellated curtain
// walls along a polygon, stepped and plain gables, cone roofs, domes, stairs and ladders, and a perimeter wall that
// follows a footprint's own shape (user: "the wall round the factory should hug its outline, not be a rectangle").
// Convention as in build.js: y = 0 is the ground layer.
const PERSIST = { t: 1, v: 1 };

const box = (s, x0, y0, z0, x1, y1, z1, st) => {
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)
    for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) s.set(x, y, z, typeof st === 'function' ? st(x, y, z) : st);
};
/** Hollow box walls (no floor / ceiling) from y0 to y1. */
const walls = (s, x0, z0, x1, z1, y0, y1, st) => {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) { s.set(x, y, z0, typeof st === 'function' ? st(x, y, z0) : st); s.set(x, y, z1, typeof st === 'function' ? st(x, y, z1) : st); }
    for (let z = z0; z <= z1; z++) { s.set(x0, y, z, typeof st === 'function' ? st(x0, y, z) : st); s.set(x1, y, z, typeof st === 'function' ? st(x1, y, z) : st); }
  }
};
/** A room: floor at y0, walls y0+1..y1, air inside, ceiling at y1+1 (if ceil given). */
function room(s, x0, z0, x1, z1, y0, y1, { wall, floor, ceil }) {
  box(s, x0, y0, z0, x1, y0, z1, floor || wall);
  box(s, x0 + 1, y0 + 1, z0 + 1, x1 - 1, y1, z1 - 1, 'air');
  walls(s, x0, z0, x1, z1, y0 + 1, y1, wall);
  if (ceil) box(s, x0, y1 + 1, z0, x1, y1 + 1, z1, ceil);
}
const mob = (s, x, y, z, name, extra = {}) => s.entity(x, y, z, Object.assign({ id: name.includes(':') ? name : 'spirecraft:' + name, PersistenceRequired: PERSIST }, extra));
const isAir = st => !st || st === 'air' || st === 'cave_air';

/** Merlons along the outline of a rectangle at height y (every other block). */
function crenelRect(s, x0, z0, x1, z1, y, st) {
  for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) if ((x + z) % 2 === 0) s.set(x, y, z, st);
  for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) if ((x + z) % 2 === 0) s.set(x, y, z, st);
}
/** Upside-down stairs under a parapet's overhang (machicolation corbels) along the rectangle's outside at y. */
function corbelsRect(s, x0, z0, x1, z1, y, stairBlock) {
  for (let x = x0; x <= x1; x++) { s.set(x, y, z0 - 1, `${stairBlock}[facing=south,half=top,shape=straight]`); s.set(x, y, z1 + 1, `${stairBlock}[facing=north,half=top,shape=straight]`); }
  for (let z = z0; z <= z1; z++) { s.set(x0 - 1, y, z, `${stairBlock}[facing=east,half=top,shape=straight]`); s.set(x1 + 1, y, z, `${stairBlock}[facing=west,half=top,shape=straight]`); }
}

/**
 * A round tower centred on (cx, cz) (half-blocks allowed: cx = 10.5 makes an even width), radius rad, from floor y0 to
 * wall top y1. o: { mat(x,y,z), floor, floors: [y...], inner (fill below y0), slits (every n blocks of height),
 * top: 'crenel' | 'cone' | 'flat', roof (cone block), roofTip, door: [dx, dz] direction, ladder: true }.
 */
function roundTower(s, cx, cz, rad, y0, y1, o = {}) {
  const mat = o.mat || (() => 'deepslate_bricks');
  const R = Math.ceil(rad + 2);
  const ladder = o.ladder ? [Math.round(cx + (rad - 1.6) * (o.ladderAt ? o.ladderAt[0] : 1)), Math.round(cz + (rad - 1.6) * (o.ladderAt ? o.ladderAt[1] : 0))] : null;
  for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) for (let z = Math.floor(cz - R); z <= Math.ceil(cz + R); z++) {
    const d = Math.hypot(x + 0.5 - (cx + 0.5), z + 0.5 - (cz + 0.5));
    if (d > rad + 0.35) continue;
    const shell = d > rad - 0.95;
    s.set(x, y0, z, shell ? mat(x, y0, z) : (o.floor || 'dark_oak_planks'));
    for (let y = y0 + 1; y <= y1; y++) {
      if (shell) {
        const a = Math.atan2(z - cz, x - cx);
        const slit = o.slits && (y - y0) % o.slits === 2 && Math.abs(Math.sin(a * 2)) > 0.92 && y < y1 - 1;
        s.set(x, y, z, slit ? (o.slitBlock || 'air') : mat(x, y, z));
      } else if (o.floors && o.floors.includes(y) && !(ladder && x === ladder[0] && z === ladder[1])) s.set(x, y, z, o.floor || 'dark_oak_planks');
      else s.set(x, y, z, 'air');
    }
    if (o.top === 'crenel' || o.top === 'flat' || !o.top) {
      if (!shell) s.set(x, y1, z, ladder && x === ladder[0] && z === ladder[1] ? 'air' : (o.topFloor || o.floor || 'dark_oak_planks'));
      if (o.top === 'crenel' && shell && (x + z) % 2 === 0) s.set(x, y1 + 1, z, mat(x, y1 + 1, z));
    }
  }
  if (ladder) for (let y = y0 + 1; y <= y1; y++) {
    const f = Math.abs(ladder[0] - cx) > Math.abs(ladder[1] - cz) ? (ladder[0] > cx ? 'west' : 'east') : (ladder[1] > cz ? 'north' : 'south');
    s.set(ladder[0], y, ladder[1], `ladder[facing=${f},waterlogged=false]`);
  }
  if (o.top === 'cone') coneRoof(s, cx, cz, rad + 1, y1 + 1, o.roof || 'deepslate_tiles', o.roofTip);
  if (o.door) {
    const [dx, dz] = o.door;
    for (let y = y0 + 1; y <= y0 + (o.doorH || 2); y++) for (let k = 0; k <= Math.ceil(rad) + 1; k++) {
      const x = Math.round(cx + dx * k), z = Math.round(cz + dz * k);
      if (Math.hypot(x - cx, z - cz) > rad - 1.5) s.set(x, y, z, 'air');
    }
  }
}

/** A cone roof: rings shrinking by `step` per layer, a tip on top (a lightning rod / a fence + banner...). */
function coneRoof(s, cx, cz, rad, y, st, tip, step = 0.75) {
  let r = rad, k = 0;
  while (r > 0.4) {
    for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) for (let z = Math.floor(cz - r - 1); z <= Math.ceil(cz + r + 1); z++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= r + 0.3 && d > r - 1.3) s.set(x, y + k, z, st);
      else if (d <= r - 1.3 && k === 0) s.set(x, y + k, z, 'air');
    }
    r -= step; k++;
  }
  s.set(Math.round(cx), y + k, Math.round(cz), st);
  if (tip) s.set(Math.round(cx), y + k + 1, Math.round(cz), tip);
}

/** A dome (hemisphere shell) of radius rad on (cx, y, cz): shell(x,y,z,angleUp) gives the block (glass, ribs...). */
function dome(s, cx, y, cz, rad, shell) {
  for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) for (let z = Math.floor(cz - rad - 1); z <= Math.ceil(cz + rad + 1); z++)
    for (let k = 0; k <= rad + 1; k++) {
      const d = Math.hypot(x - cx, z - cz, k);
      if (d <= rad + 0.5 && d > rad - 0.6) s.set(x, y + k, z, shell(x, y + k, z, Math.atan2(k, Math.hypot(x - cx, z - cz)), Math.atan2(z - cz, x - cx)));
      else if (d <= rad - 0.6) s.set(x, y + k, z, 'air');
    }
}

/**
 * A gable roof over x0..x1 × z0..z1 starting at y, ridge along `axis` ('x' or 'z'), stairs of `stair` (block id
 * without state) with full `block` under them; gable ends filled with `gable` (stepped: crow-stepped gables poking
 * above the roof like the Gravensteen's halls).
 */
function gable(s, x0, z0, x1, z1, y, { axis = 'x', stair = 'deepslate_tile_stairs', block = 'deepslate_tiles', gable: gm = 'deepslate_bricks', stepped = false, overhang = 1 } = {}) {
  const along = axis === 'x';
  const a0 = along ? z0 : x0, a1 = along ? z1 : x1;             // across the ridge
  const b0 = (along ? x0 : z0) - overhang, b1 = (along ? x1 : z1) + overhang;
  const half = Math.ceil((a1 - a0 + 1 + 2) / 2);
  const P = (b, a, yy, st) => (along ? s.set(b, yy, a, st) : s.set(a, yy, b, st));
  const dirA = along ? ['south', 'north'] : ['east', 'west'];
  for (let k = 0; k < half; k++) {
    const yy = y + k, lo = a0 - 1 + k, hi = a1 + 1 - k;
    for (let b = b0; b <= b1; b++) {
      if (lo < hi) { P(b, lo, yy, `${stair}[facing=${dirA[0]},half=bottom,shape=straight]`); P(b, hi, yy, `${stair}[facing=${dirA[1]},half=bottom,shape=straight]`); }
      else P(b, lo, yy, block);
      if (lo + 1 <= hi - 1) for (let a = lo + 1; a <= hi - 1; a++) P(b, a, yy, k === half - 1 ? block : (b === b0 || b === b1 ? block : 'air'));
    }
    // the gable ends: filled walls (stepped ones rise a block above the roof line in steps)
    for (const b of [b0 + overhang, b1 - overhang]) for (let a = lo; a <= hi; a++) P(b, a, yy, gm);
    if (stepped && k % 2 === 0) for (const b of [b0 + overhang, b1 - overhang]) { P(b, lo, yy + 1, gm); P(b, hi, yy + 1, gm); }
  }
  // the ridge
  const top = y + half;
  for (let b = b0; b <= b1; b++) for (let a = a0 + half - 1; a <= a1 - half + 1; a++) P(b, a, top - 1, block);
  if (stepped) for (const b of [b0 + overhang, b1 - overhang]) { const am = Math.round((a0 + a1) / 2); P(b, am, top, gm); P(b, am, top + 1, gm); }
}

/** A straight run of stairs climbing `n` steps towards `dir` from (x, y, z) (the first step at y), with fill below. */
function stairRun(s, x, y, z, dir, n, stair, fill, width = 1) {
  const D = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[dir];
  const side = [D[1] !== 0 ? 1 : 0, D[0] !== 0 ? 1 : 0];
  for (let k = 0; k < n; k++) for (let w = 0; w < width; w++) {
    const xx = x + D[0] * k + side[0] * w, zz = z + D[1] * k + side[1] * w;
    s.set(xx, y + k, zz, `${stair}[facing=${dir},half=bottom,shape=straight]`);
    if (fill) for (let yy = y; yy < y + k; yy++) s.set(xx, yy, zz, fill);
    for (let yy = y + k + 1; yy <= y + k + 3; yy++) if (!fill || yy > y + k) s.set(xx, yy, zz, 'air');
  }
}

/** A doorway w wide, h high in a wall along x (axis 'x') or z, at floor y; an arch (top stairs) over it if arch given. */
function doorway(s, x, y, z, w, h, axis, arch) {
  for (let i = 0; i < w; i++) for (let yy = y + 1; yy <= y + h; yy++) s.set(axis === 'x' ? x + i : x, yy, axis === 'x' ? z : z + i, 'air');
  if (arch && w >= 2) {
    const a = axis === 'x' ? ['east', 'west'] : ['south', 'north'];
    s.set(axis === 'x' ? x : x, y + h, axis === 'x' ? z : z, `${arch}[facing=${a[0]},half=top,shape=straight]`);
    s.set(axis === 'x' ? x + w - 1 : x, y + h, axis === 'x' ? z : z + w - 1, `${arch}[facing=${a[1]},half=top,shape=straight]`);
  }
}

/** Distance (Euclid) from every cell of a W×D grid to the nearest cell where mask(x, z) holds. */
function distanceField(W, D, mask) {
  const pts = [];
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) if (mask(x, z)) pts.push([x, z]);
  const dist = Array.from({ length: W }, () => new Float32Array(D).fill(1e9));
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    let best = 1e9;
    for (const [px, pz] of pts) { const dd = (px - x) * (px - x) + (pz - z) * (pz - z); if (dd < best) best = dd; }
    dist[x][z] = Math.sqrt(best);
  }
  return dist;
}

/**
 * A perimeter wall that follows a footprint (user, 2026-11-26): every cell between dist and dist + thick from the
 * footprint's own outline gets a wall h high (with a coping / posts), except where gate(x, z) is true. Returns the
 * list of wall cells. style: { mat(x,y,z), cap, post, postEvery, lamp }.
 */
function perimeter(s, W, D, mask, dist, h, style, gate = () => false, thick = 1) {
  const f = distanceField(W, D, mask), cells = [];
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    const d = f[x][z];
    if (d < dist || d >= dist + thick) continue;
    if (gate(x, z)) continue;
    cells.push([x, z]);
    for (let y = 1; y <= h; y++) s.set(x, y, z, style.mat(x, y, z));
    if (style.cap) s.set(x, h + 1, z, style.cap(x, z));
  }
  return cells;
}

/**
 * A curtain wall along a closed polygon (points [[x, z]...]): solid, `thick` blocks, from y 1 to h; the top is a
 * walkway; merlons on the outer edge, a low inner rail. Returns { inside(x, z) } for the polygon.
 */
function curtain(s, pts, h, { mat, thick = 3, merlon, rail, W, D }) {
  const segDist = (px, pz, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz))); return Math.hypot(px - ax - vx * t, pz - az - vz * t); };
  const inside = (x, z) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    let d = 1e9;
    for (let i = 0; i < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length]; d = Math.min(d, segDist(x, z, ax, az, bx, bz)); }
    const inn = inside(x, z);
    const half = thick / 2;
    if (d > half + 0.01) continue;
    for (let y = 1; y <= h; y++) s.set(x, y, z, mat(x, y, z));
    const outer = !inn && d > half - 1.01;
    const innerEdge = inn && d > half - 1.01;
    if (outer && merlon && (x + z) % 2 === 0) s.set(x, h + 1, z, merlon(x, z));
    else if (outer && merlon) s.set(x, h + 1, z, 'air');
    if (innerEdge && rail) s.set(x, h + 1, z, rail);
  }
  return { inside };
}

/** Lantern / torch helpers. */
const hangLantern = (s, x, y, z, soul) => s.set(x, y, z, `${soul ? 'soul_' : ''}lantern[hanging=true,waterlogged=false]`);
const wallTorch = (s, x, y, z, facing, soul) => s.set(x, y, z, `${soul ? 'soul_' : ''}wall_torch[facing=${facing}]`);
const banner = (s, x, y, z, color, facing) => s.set(x, y, z, `${color}_wall_banner[facing=${facing}]`);

module.exports = { PERSIST, box, walls, room, mob, isAir, crenelRect, corbelsRect, roundTower, coneRoof, dome, gable, stairRun, doorway, distanceField, perimeter, curtain, hangLantern, wallTorch, banner };

// ------------------------------------------------------------------ issue #54 finishing pass (2026-12-20)
const DIR4 = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
const OPP4 = { north: 'south', south: 'north', east: 'west', west: 'east' };
const stBase = st => (st || '').split('[')[0];
const stProp = (st, k) => { const m = (st || '').match(new RegExp('[\\[,]' + k + '=([a-z0-9_]+)')); return m ? m[1] : null; };
const hash2 = (x, z, salt) => { let v = (x * 374761393 + z * 668265263 + salt * 2246822519) ^ 0x5bd1e995; v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };

/** A table next to a lone stair (a chair): a top slab, a shut top trapdoor, a fence or post under a carpet / plate, a work block. */
function tableAt(s, x, y, z) {
  const st = s.get(x, y, z), b = stBase(st);
  if (!st) return false;
  if (/_slab$/.test(b) && stProp(st, 'type') === 'top') return true;
  if (/_stairs$/.test(b) && stProp(st, 'half') === 'top' && /planks|_stairs/.test(b) && !/brick|stone|deepslate|tile|copper|blackstone|purpur|prismarine|quartz/.test(b)) return true;   // a desk's front
  if (/_trapdoor$/.test(b) && stProp(st, 'half') === 'top' && stProp(st, 'open') !== 'true') return true;
  if (/_fence$|_wall$/.test(b) && /carpet|pressure_plate|candle|lantern|flower_pot|potted/.test(stBase(s.get(x, y + 1, z)))) return true;
  return /crafting_table|cartography_table|fletching_table|smithing_table|lectern|enchanting_table/.test(b);
}

/**
 * Issue #54 (user: "a lot of furniture is placed or turned wrong, chairs made of stairs and so on"): a stair used as a
 * chair has its high back on its `facing` side, so the sitter looks the other way. Every lone bottom stair (not part
 * of a flight) with a table on exactly one side is turned to face that table; one standing in a row of seats along a
 * table keeps its own neighbours' turn.
 */
function fixChairs(s) {
  const flight = (x, y, z, st) => {
    const [dx, dz] = DIR4[stProp(st, 'facing')] || [0, 0];
    const up = s.get(x + dx, y + 1, z + dz), down = s.get(x - dx, y - 1, z - dz);
    return /_stairs$/.test(stBase(up)) || /_stairs$/.test(stBase(down)) || !isAir(s.get(x, y + 1, z));
  };
  let n = 0;
  s.forEach((x, y, z, st, nbt) => {
    if (!/_stairs$/.test(stBase(st)) || stProp(st, 'half') !== 'bottom' || flight(x, y, z, st)) return;
    const tables = Object.keys(DIR4).filter(d => tableAt(s, x + DIR4[d][0], y, z + DIR4[d][1]));
    if (tables.length !== 1) return;
    const want = OPP4[tables[0]];   // back away from the table
    if (stProp(st, 'facing') === want) return;
    s.set(x, y, z, st.replace(/facing=[a-z]+/, 'facing=' + want).replace(/shape=[a-z_]+/, 'shape=straight'), nbt);
    n++;
  });
  return n;
}

/**
 * The last step of every Glory generator (issue #54, user: "the ground under the buildings and the space cut out for
 * them are big straight vertical faces"): the game now shapes the land round the site (GloryBlend.java), so the
 * template keeps only what is built -
 * - air above the roofs and over the open yard is left out (it would slice the hillside); air in rooms stays, and so
 *   does everything below the ground layer;
 * - the plain natural ground of the outer yard (grass, podzol, dirt, netherrack, end stone) thins out towards the
 *   template's edge, a few blocks from the nearest building or path, so the site has no straight lawn edge; ground
 *   inside walls or courtyards (not reachable from the edge without crossing a building) is kept;
 * - chairs are turned to their tables (fixChairs);
 * - o.remap(state) -> state swaps blocks (the Nether sites build only with Nether blocks).
 * o.ground: the template layer on the world's ground (the structure's sink - 1).
 */
function finish(s, o = {}) {
  const g = o.ground || 0;
  if (o.remap) s.forEach((x, y, z, st, nbt) => { const r = o.remap(st, x, y, z); if (r !== st) s.set(x, y, z, r, nbt); });
  // issue #54 (user: "keep the basalt in one pillar facing one way"): basalt grain follows its member - upright where
  // basalt stands on basalt, lengthwise along a horizontal run, otherwise left as built
  {
    const bas = st => /^(polished_)?basalt$/.test(stBase(st || ''));
    const fixes = [];
    s.forEach((x, y, z, st) => {
      if (!bas(st)) return;
      const ax = bas(s.get(x, y + 1, z)) || bas(s.get(x, y - 1, z)) ? 'y'
        : bas(s.get(x + 1, y, z)) || bas(s.get(x - 1, y, z)) ? 'x'
        : bas(s.get(x, y, z + 1)) || bas(s.get(x, y, z - 1)) ? 'z' : null;
      if (ax && stProp(st, 'axis') !== ax) fixes.push([x, y, z, stBase(st) + '[axis=' + ax + ']']);
    });
    for (const [x, y, z, st] of fixes) s.set(x, y, z, st);
  }
  fixChairs(s);
  const W = s.w, D = s.d;
  // columns with anything built on or above the ground layer (not natural ground)
  const natural = st => /^(grass_block|podzol|dirt|coarse_dirt|rooted_dirt|netherrack|end_stone|snow_block|sand|red_sand|gravel|stone|cobblestone|mossy_cobblestone|moss_block|mud|blackstone|basalt|soul_soil)$/.test(stBase(st));
  const built = new Uint8Array(W * D), top = new Int16Array(W * D).fill(-1);
  for (const [k, c] of s.cells) {
    const [x, y, z] = k.split(',').map(Number);
    if (isAir(c.state) || y < g) continue;
    if (y > top[x * D + z]) top[x * D + z] = y;
    if (y > g || !natural(c.state)) built[x * D + z] = 1;
  }
  // 1. air above each column's highest block, above the ground layer, goes
  for (const [k, c] of [...s.cells]) {
    if (!isAir(c.state)) continue;
    const [x, y, z] = k.split(',').map(Number);
    if (y > g && y > top[x * D + z]) s.cells.delete(k);
  }
  // 2. the outer yard's natural ground thins out towards the edge
  const outside = new Uint8Array(W * D), queue = [];
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) if ((x === 0 || z === 0 || x === W - 1 || z === D - 1) && !built[x * D + z]) { outside[x * D + z] = 1; queue.push([x, z]); }
  while (queue.length) {
    const [x, z] = queue.pop();
    for (const [dx, dz] of Object.values(DIR4)) {
      const nx = x + dx, nz = z + dz;
      if (nx < 0 || nz < 0 || nx >= W || nz >= D || outside[nx * D + nz] || built[nx * D + nz]) continue;
      outside[nx * D + nz] = 1; queue.push([nx, nz]);
    }
  }
  const dist = distanceField(W, D, (x, z) => built[x * D + z]);
  const edgeRoom = (x, z) => Math.min(x, z, W - 1 - x, D - 1 - z);
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    if (!outside[x * D + z]) continue;
    const keep = 2.5 + hash2(x >> 2, z >> 2, 5) * 3 + hash2(x, z, 9) * 1.2 + edgeRoom(x, z) * 0.6;
    if (dist[x][z] > keep) for (let y = g; y >= Math.max(0, g - 2); y--) { const st = s.get(x, y, z); if (st && (natural(st) || isAir(st))) s.set(x, y, z, null); }
  }
  // 3. issue #54 (user: "the ground round the big sites is still one flat plate"): the kept outer yard rises and falls a
  //    little - gentle mounds up to two blocks, none within three blocks of a building or on a path, in the ground's
  //    own block (grass over dirt, netherrack, end stone ...)
  const smooth = (x, z) => {
    const S = 7, gx = Math.floor(x / S), gz = Math.floor(z / S), fx = x / S - gx, fz = z / S - gz;
    const e = t => t * t * (3 - 2 * t), a = e(fx), b = e(fz);
    const v = (i, j) => hash2(gx + i, gz + j, 31);
    return (v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b;
  };
  if (o.mounds !== false) for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    if (!outside[x * D + z] || dist[x][z] < 3.5) continue;
    const st = s.get(x, g, z);
    if (!st || !natural(st) || /^(gravel|coarse_dirt|sand|red_sand)$/.test(stBase(st))) continue;
    if (!isAir(s.get(x, g + 1, z) || 'air')) continue;
    const ramp = Math.min(1, (dist[x][z] - 3) / 4), edge = Math.min(1, edgeRoom(x, z) / 3);
    const h = Math.round(Math.max(0, smooth(x, z) - 0.35) * 3.6 * ramp * edge);
    if (h <= 0) continue;
    const under = /^(grass_block|podzol|mycelium)$/.test(stBase(st)) ? 'dirt' : st;
    s.set(x, g, z, under);
    for (let k = 1; k < h; k++) s.set(x, g + k, z, under);
    s.set(x, g + h, z, st);
  }
  return s;
}

module.exports.finish = finish;
module.exports.fixChairs = fixChairs;

/**
 * Issue #54 (user: the walls are too plain - planters, balconies, big windows): window boxes. Under each run of
 * outside windows (glass or panes with open air in front and the wall below them), a corbelled sill of upside-down
 * `stair` blocks on the outside, and potted plants on it, every other cell. Only windows at least `minY` up, and at
 * most one run in `every` gets a box, so the walls do not all look the same.
 */
function windowBoxes(s, o = {}) {
  const stair = o.stair || 'stone_brick', minY = o.minY ?? 2, every = o.every ?? 2;
  const plants = o.plants || ['potted_red_tulip', 'potted_azure_bluet', 'potted_fern', 'potted_oxeye_daisy', 'potted_white_tulip', 'potted_lily_of_the_valley'];
  const glass = st => /glass/.test(stBase(st));
  const empty = st => !st || st === 'air';
  const solid = st => !empty(st) && !glass(st) && !/slab|stairs|fence|wall$|bars|door|torch|lantern|banner|pot|carpet|ladder|chain|candle|button|lever/.test(stBase(st));
  const seen = new Set();
  const runs = [];
  s.forEach((x, y, z, st) => {
    if (y < minY || !glass(st) || !solid(s.get(x, y - 1, z))) return;
    for (const [d, [dx, dz]] of Object.entries(DIR4)) {
      // the window's outside: open air in front, at the sill and below it (not a roof or a lean-to)
      const ox = x + dx, oz = z + dz;
      if (!empty(s.get(ox, y, oz)) || !empty(s.get(ox, y - 1, oz)) || !empty(s.get(ox + dx, y, oz + dz))) continue;
      // the outside is under the open sky a couple of blocks out (eaves may cover the first); the inside is not
      const sky = (sx, sz) => { for (let k = y; k < s.h; k++) if (!empty(s.get(sx, k, sz))) return false; return true; };
      if (!sky(x + dx * 2, z + dz * 2) && !sky(x + dx * 3, z + dz * 3)) continue;
      if (sky(x - dx * 2, z - dz * 2) || sky(x - dx * 3, z - dz * 3)) continue;
      const key = `${x},${y},${z},${d}`;
      if (seen.has(key)) continue;
      // walk the run along the wall
      const [ax, az] = dz === 0 ? [0, 1] : [1, 0];
      let a = 0, b = 0;
      const ok = (i) => { const wx = x + ax * i, wz = z + az * i; return glass(s.get(wx, y, wz)) && solid(s.get(wx, y - 1, wz)) && empty(s.get(wx + dx, y, wz + dz)) && empty(s.get(wx + dx, y - 1, wz + dz)); };
      while (ok(a - 1)) a--;
      while (ok(b + 1)) b++;
      for (let i = a; i <= b; i++) seen.add(`${x + ax * i},${y},${z + az * i},${d}`);
      runs.push({ x, y, z, d, dx, dz, ax, az, a, b });
    }
  });
  let n = 0;
  for (const r of runs) {
    if (hash2(r.x * 3 + r.y, r.z * 7 + r.y) * every >= 1 && r.b - r.a < 4) continue;   // long runs always get one
    for (let i = r.a; i <= r.b; i++) {
      const wx = r.x + r.ax * i + r.dx, wz = r.z + r.az * i + r.dz;
      s.set(wx, r.y - 1, wz, `${stair}_stairs[facing=${OPP4[r.d]},half=top,shape=straight]`);
      if ((i - r.a) % 2 === 0 || r.b === r.a) s.set(wx, r.y, wz, plants[Math.floor(hash2(wx, wz + r.y) * plants.length)]);
    }
    n++;
  }
  return n;
}
module.exports.windowBoxes = windowBoxes;

/**
 * Issue #54 (user: "the hangar's two end faces are flat - raised and sunk work, some ornament"): relief on a flat wall
 * face. The face is the plane `x = at` (axis 'x') or `z = at` (axis 'z'), facing `out` (+1 / -1), spanning u0..u1
 * along it, from y = 1 up to top(u). Pilasters stand one block proud every `step`; the panels between them are sunk
 * one block into the (at least 2 thick) wall; a string course of upturned stairs projects at `course`; a medallion
 * sits under the top in the middle. Openings (air, doors, glass, bars) and the blocks round them are left alone.
 */
function relief(s, o) {
  const { axis, at, out, u0, u1, top } = o;
  const step = o.step || 4, course = o.course, pil = o.pilaster || 'deepslate_bricks', cap = o.cap || 'chiseled_deepslate';
  const stair = o.stair || 'deepslate_brick', mid = o.mid ?? Math.round((u0 + u1) / 2);
  const P = (u, d, y) => (axis === 'x' ? [at + out * d, y, u] : [u, y, at + out * d]);
  const get = (u, d, y) => { const [x, yy, z] = P(u, d, y); return s.get(x, yy, z); };
  const set = (u, d, y, v) => { const [x, yy, z] = P(u, d, y); s.set(x, yy, z, v); };
  const opening = st => !st || /air|door|glass|bars|pane|lantern|torch|banner|button|lever|trapdoor/.test(st);
  const nearOpening = (u, y) => { for (let du = -1; du <= 1; du++) for (let dy = -1; dy <= 1; dy++) if (opening(get(u + du, 0, y + dy)) && !(y + dy > top(u + du))) return true; return false; };
  const facing = axis === 'x' ? (out > 0 ? 'east' : 'west') : (out > 0 ? 'south' : 'north');
  const back = { east: 'west', west: 'east', north: 'south', south: 'north' }[facing];
  for (let u = u0; u <= u1; u++) {
    const t = top(u);
    const isPil = (u - mid) % step === 0 || u === u0 || u === u1;
    for (let y = 1; y <= t; y++) {
      if (opening(get(u, 0, y))) continue;
      if (isPil) {
        if (nearOpening(u, y) && y < t - 1) continue;
        if (!opening(get(u, 1, y)) ) continue;
        set(u, 1, y, y === 1 ? 'polished_deepslate' : y === t ? `${stair}_stairs[facing=${back},half=top,shape=straight]` : y === t - 1 ? cap : pil);
      } else if (y === course) {
        if (opening(get(u, 1, y))) set(u, 1, y, `${stair}_stairs[facing=${back},half=top,shape=straight]`);
      } else if (y >= 3 && y <= t - 2 && Math.abs(y - course) >= 2 && !nearOpening(u, y) && !opening(get(u, -1, y))) {
        // a sunk panel: the outer course goes, the inner one shows a block deeper
        set(u, 0, y, 'air');
        set(u, -1, y, o.panel ? o.panel(u, y) : 'polished_tuff');
      }
    }
  }
  if (o.medallion !== false) {
    const t = top(mid), y = Math.max(course + 2, t - 3);
    set(mid, 0, y, o.medallion || 'waxed_chiseled_copper');
    for (const [du, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!opening(get(mid + du, 0, y + dy))) set(mid + du, 0, y + dy, 'waxed_cut_copper');
    if (opening(get(mid, 1, y))) set(mid, 1, y, `lightning_rod[facing=${facing},powered=false,waterlogged=false]`);
  }
}
module.exports.relief = relief;
