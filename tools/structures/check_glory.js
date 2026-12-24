// Issue #54 checker (2026-12-20): runs the Glory generators with saving captured and reports what a player would trip
// over - stair flights that run into a wall or a ceiling or end over a gap, chairs (lone stairs) turned with their
// back to the table, water that can run out of its basin, doors and beds missing a half, wall-hung things with nothing
// behind them, and blocks from the wrong dimension in the Nether / End sites.
// Usage: node tools/structures/check_glory.js [id filter] [--verbose]
const path = require('path');
const lib = require('./lib');
const filter = process.argv.slice(2).find(a => !a.startsWith('--'));
const VERBOSE = process.argv.includes('--verbose');

const captured = [];
lib.Struct.prototype.save = function (id) { captured.push([id, this]); return 'spirecraft:' + id; };
for (const m of ['glory_castles', 'glory_sites', 'glory_works', 'glory_nether', 'glory_end'])
  require(path.join(__dirname, m))({ Struct: lib.Struct, rng: lib.rng, loot: () => {}, special: () => {}, jigsaw: () => {} });

const DIRS = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
const base = st => (st || '').split('[')[0];
const prop = (st, k) => { const m = (st || '').match(new RegExp('[\\[,]' + k + '=([a-z0-9_]+)')); return m ? m[1] : null; };
const isAir = st => !st || st === 'air' || st === 'cave_air';
/** a player can stand / walk through it */
const passable = st => isAir(st) || /glory_gate/.test(st) || /carpet|torch|button|lever|pressure_plate|rail|flower$|tulip|poppy|dandelion|_sapling|short_grass|fern$|banner|sign|vine|lichen|cobweb|snow\[layers=1|redstone_wire|ladder|tripwire|light\[/.test(base(st)) || /_door$/.test(base(st)) && prop(st, 'open') === 'true';
/** something to stand on */
const standable = st => st && !isAir(st) && !passable(st) && !/_fence$|_wall$|iron_bars|pane|chain$|lantern|candle|water|lava|_trapdoor/.test(base(st)) && !(/_slab$/.test(base(st)) && prop(st, 'type') === 'bottom' && false)
  || /_trapdoor$/.test(base(st)) && prop(st, 'half') === 'top' && prop(st, 'open') === 'false';
const isStair = st => /_stairs$/.test(base(st));
const tableLike = st => st && ((/_slab$/.test(base(st)) && prop(st, 'type') === 'top') || (/_trapdoor$/.test(base(st)) && prop(st, 'half') === 'top' && prop(st, 'open') === 'false')
  || /crafting_table|cartography_table|fletching_table|smithing_table|lectern|enchanting_table|anvil/.test(base(st)));

const NOT_NETHER = /deepslate|tuff|^stone|^cobblestone|^mossy|^(chiseled_|cracked_|mossy_)?stone_brick|andesite|diorite|granite|calcite|copper|^(oak|spruce|birch|jungle|acacia|mangrove|cherry|bamboo|dark_oak|pale_oak)_|^stripped_(oak|spruce|birch|jungle|acacia|mangrove|cherry|dark_oak)|dirt|grass_block|podzol|moss|^mud|prismarine|sandstone|terracotta|concrete|end_stone|purpur/;
const RED = /^(nether_brick|red_nether|crimson|stripped_crimson|nether_wart_block|red_)/;   // netherrack is the wastes' own ground (issue #54)

let total = 0;
for (const [id, s] of captured) {
  if (filter && !id.includes(filter)) continue;
  const issues = {};
  const add = (kind, x, y, z, note = '') => { (issues[kind] = issues[kind] || []).push(`${x},${y},${z}${note ? ' ' + note : ''}`); };
  const get = (x, y, z) => s.get(x, y, z);
  const ceilingAbove = (x, y, z, n) => { for (let k = 3; k <= n; k++) if (!isAir(get(x, y + k, z))) return true; return false; };
  const inFlight = new Set();
  // ---- stair flights
  s.forEach((x, y, z, st) => {
    if (!isStair(st) || prop(st, 'half') !== 'bottom') return;
    const f = prop(st, 'facing'), [dx, dz] = DIRS[f];
    const prev = get(x - dx, y - 1, z - dz);
    if (isStair(prev) && prop(prev, 'facing') === f && prop(prev, 'half') === 'bottom') return;   // not the first step
    const steps = [[x, y, z]];
    for (;;) {
      const [px, py, pz] = steps[steps.length - 1], n = get(px + dx, py + 1, pz + dz);
      if (isStair(n) && prop(n, 'facing') === f && prop(n, 'half') === 'bottom') steps.push([px + dx, py + 1, pz + dz]); else break;
    }
    if (steps.length < 2) return;
    if (steps.filter(([px, py, pz]) => ceilingAbove(px, py, pz, 12)).length * 2 <= steps.length) return;   // a roof slope (open sky over most steps), not an inside stair
    const ex = x - dx, ez = z - dz, [tx0, ty0, tz0] = steps[steps.length - 1];
    if (!standable(get(ex, y - 1, ez))) return;   // nothing to walk up from: a roof or a buried gable
    const footOpen = passable(get(ex, y, ez)) && passable(get(ex, y + 1, ez));
    const topOpen = passable(get(tx0 + dx, ty0 + 1, tz0 + dz)) && passable(get(tx0 + dx, ty0 + 2, tz0 + dz));
    if (!footOpen && !topOpen && steps.length <= 2) return;   // short and closed at both ends: decoration (stepped seats)
    if (!footOpen && !topOpen && /_fence$|_wall$/.test(base(get(ex, y, ez)))) return;   // tiers of seats between a front rail and a back wall
    if (steps.filter(([px, py, pz]) => !passable(get(px, py + 1, pz))).length * 2 > steps.length) return;   // stairs laid on stairs: roof masonry
    steps.forEach(p => inFlight.add(p.join(',')));
    for (const [px, py, pz] of steps) {
      if (!passable(get(px, py + 1, pz)) || !passable(get(px, py + 2, pz))) add('stair headroom', px, py, pz, f);
    }
    const [tx, ty, tz] = steps[steps.length - 1], lx = tx + dx, lz = tz + dz;
    if (!passable(get(lx, ty + 1, lz)) || !passable(get(lx, ty + 2, lz))) add('stair runs into wall', lx, ty + 1, lz, f);
    else if (!standable(get(lx, ty, lz))) add('stair ends over gap', lx, ty, lz, f);
    const switchback = isStair(get(ex, y, ez)) && prop(get(ex, y, ez), 'half') === 'bottom' && passable(get(ex, y + 1, ez)) && passable(get(ex, y + 2, ez));
    if (!switchback && (!passable(get(ex, y, ez)) || !passable(get(ex, y + 1, ez)))) add('stair foot blocked', ex, y, ez, f);
  });
  // ---- chairs, water, doors, beds, hung things, palette
  const blocks = {};
  s.forEach((x, y, z, st) => {
    const b = base(st);
    blocks[b] = (blocks[b] || 0) + 1;
    if (isStair(st) && prop(st, 'half') === 'bottom' && !inFlight.has(`${x},${y},${z}`) && passable(get(x, y + 1, z))) {
      const f = prop(st, 'facing');
      const tables = Object.entries(DIRS).filter(([, [dx, dz]]) => tableLike(get(x + dx, y, z + dz)) || (/_fence$/.test(base(get(x + dx, y, z + dz))) && /carpet|pressure_plate/.test(base(get(x + dx, y + 1, z + dz))))).map(([d]) => d);
      if (tables.length === 1 && tables[0] === f) add('chair backs onto table', x, y, z, f);
      // a lone seat whose sitter looks straight at a wall while its back is open (turned round)
      const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
      const [fx, fz] = DIRS[OPP[f]] || [0, 0], [bx, bz] = DIRS[f] || [0, 0];
      const wall = (xx, zz) => standable(get(xx, y, zz)) && standable(get(xx, y + 1, zz)) && !tableLike(get(xx, y, zz)) && !isStair(get(xx, y, zz));
      if (!tables.length && wall(x + fx, z + fz) && passable(get(x + bx, y, z + bz)) && passable(get(x + bx, y + 1, z + bz))) add('chair faces a wall', x, y, z, f);
    }
    if (b === 'water' && (prop(st, 'level') || '0') === '0') {
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]]) {
        const n = get(x + dx, y + dy, z + dz);
        if (isAir(n) || passable(n) || /_wall$|_fence$|iron_bars|pane|_slab|_stairs|chain/.test(base(n))) { add('water can spill', x + dx, y + dy, z + dz, base(n) || 'null'); break; }
      }
    }
    if (/_door$/.test(b) && prop(st, 'half') === 'lower' && base(get(x, y + 1, z)) !== b) add('door missing top', x, y, z);
    if (/_bed$/.test(b)) {
      const f = prop(st, 'facing'), [dx, dz] = DIRS[f], part = prop(st, 'part');
      const o = part === 'foot' ? get(x + dx, y, z + dz) : get(x - dx, y, z - dz);
      if (base(o) !== b) add('bed missing half', x, y, z);
    }
    const wallHung = /wall_torch|wall_banner|wall_sign|ladder|wall_head|wall_skull/.test(b);
    if (wallHung) { const f = prop(st, 'facing'), [dx, dz] = DIRS[f] || [0, 0]; const back = get(x - dx, y, z - dz); if (isAir(back) || passable(back)) add('wall thing floats', x, y, z, b); }
    if (/lantern$/.test(b) && prop(st, 'hanging') === 'true' && isAir(get(x, y + 1, z))) add('hanging lantern floats', x, y, z);
    if ((/lantern$/.test(b) && prop(st, 'hanging') === 'false' || /^(candle|.*_candle)$/.test(b) || /pressure_plate|carpet|flower_pot|potted_/.test(b)) && isAir(get(x, y - 1, z)) && y > 0) add('stands on air', x, y, z, b);
  });
  if (/axebot_foundry|prison_lab/.test(id)) {
    for (const [b, n] of Object.entries(blocks)) if (NOT_NETHER.test(b)) add('not a Nether block', b, n, '');
    if (/axebot_foundry/.test(id)) for (const [b, n] of Object.entries(blocks)) if (RED.test(b)) add('red block in the foundry', b, n, '');
    if (/prison_lab/.test(id) && blocks.iron_bars) add('iron bars in the prison', 'iron_bars', blocks.iron_bars, '');
  }
  const kinds = Object.keys(issues);
  console.log(`\n${id}: ${kinds.length ? kinds.map(k => k + ' ' + issues[k].length).join(', ') : 'ok'}`);
  if (VERBOSE) for (const k of kinds) console.log('  ' + k + ': ' + issues[k].slice(0, 40).join(' | '));
  for (const k of kinds) total += issues[k].length;
}
console.log('\ntotal', total);
