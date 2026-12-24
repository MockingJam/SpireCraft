// In-game tour of generated templates (issue #54, 2026-12-20): writes a dev/ClientShots script that places each
// template high in the sky (nothing round it), shoots it from four corners, and then stands in every room it can find
// (floor cells with headroom under a ceiling, grouped into connected rooms on each storey) and shoots each room along
// its longest open line. Run the script with tools/shots.ps1.
// Usage: node tools/structures/tour.js <out script> <id>[,<id>...] [--rooms=N] [--modules=glory_sites,...]
const fs = require('fs');
const path = require('path');
const lib = require('./lib');
const args = process.argv.slice(2);
const out = args[0], ids = args[1].split(',');
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const MAXROOMS = +opt('rooms', 14);
const captured = [];
lib.Struct.prototype.save = function (id) { captured.push([id, this]); return 'spirecraft:' + id; };
for (const m of opt('modules', 'glory_castles,glory_sites,glory_works,glory_nether,glory_end').split(','))
  require(path.join(__dirname, m))({ Struct: lib.Struct, rng: lib.rng, loot: () => {}, special: () => {}, jigsaw: () => {} });

const base = st => (st || '').split('[')[0];
const isAir = st => !st || st === 'air' || st === 'cave_air';
const passable = st => isAir(st) || /carpet|torch|button|lever|pressure_plate|rail|flower|sapling|short_grass|fern|banner|sign|vine|lichen|cobweb|redstone_wire|ladder/.test(base(st));
const yawOf = (dx, dz) => Math.round(Math.atan2(-dx, dz) * 180 / Math.PI);
const opt2 = 0;
const lines = ['seed 20261220', 'wait 100', 'gui off', 'cmd gamemode spectator', 'cmd time set noon', 'cmd gamerule doDaylightCycle false', 'cmd weather clear 100000',
  'cmd effect give @s night_vision infinite 0 true', 'fly'];
let ox = 4000;
for (const id of ids) {
  const found = captured.find(c => c[0] === id);
  if (!found) { console.warn('no template', id); continue; }
  const s = found[1], OY = 140, OZ = 4000, tag = id.replace(/[\/:]/g, '_');
  lines.push(`cmd tp @s ${ox + s.w / 2} ${OY + s.h + 10} ${OZ + s.d / 2}`, `cmd forceload add ${ox} ${OZ} ${ox + s.w} ${OZ + s.d}`, 'wait 80',
    `cmd place template spirecraft:${id} ${ox} ${OY} ${OZ}`, 'wait 60');
  const cx = ox + s.w / 2, cz = OZ + s.d / 2, R = Math.max(s.w, s.d) * 0.62, hy = OY + s.h * 0.7;
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => {
    const px = cx + sx * R, pz = cz + sz * R, pitch = Math.round(Math.atan2(hy - (OY + s.h * 0.25), R * 1.41) * 180 / Math.PI);
    lines.push(`cmd tp @s ${px.toFixed(1)} ${hy.toFixed(1)} ${pz.toFixed(1)} ${yawOf(-sx, -sz)} ${pitch}`, 'wait 70', `shot ${tag}_ext${i + 1}`);
  });
  // the front (+z side, where the castles' gates face) from the ground, 10 blocks out, and from the gate's axis
  const gy = +opt('ground:' + id, opt('ground', 1));
  lines.push(`cmd tp @s ${(cx).toFixed(1)} ${OY + gy + 2} ${OZ + s.d + 10} 180 -8`, 'wait 50', `shot ${tag}_front`);
  // rooms: per storey, connected floor cells with headroom under a ceiling
  const rooms = [];
  const seen = new Set();
  for (let y = 0; y < s.h - 3; y++) {
    const walk = (x, z) => {
      const f = s.get(x, y, z);
      if (isAir(f) || passable(f) || !passable(s.get(x, y + 1, z)) || !passable(s.get(x, y + 2, z))) return false;
      for (let k = 3; k < 16; k++) if (!isAir(s.get(x, y + k, z))) return true;
      return false;
    };
    for (let x = 0; x < s.w; x++) for (let z = 0; z < s.d; z++) {
      const key = x + ',' + y + ',' + z;
      if (seen.has(key) || !walk(x, z)) continue;
      const cells = [], q = [[x, z]];
      seen.add(key);
      while (q.length) {
        const [a, b] = q.pop();
        cells.push([a, b]);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const na = a + dx, nb = b + dz, k = na + ',' + y + ',' + nb;
          if (na < 0 || nb < 0 || na >= s.w || nb >= s.d || seen.has(k) || !walk(na, nb)) continue;
          seen.add(k); q.push([na, nb]);
        }
      }
      const roofed = cells.filter(([a, b]) => { for (let k = 3; k < 8; k++) { const c = s.get(a, y + k, b); if (!isAir(c)) return /_stairs/.test(base(c)); } return false; }).length;
      if (cells.length >= 14 && roofed < cells.length * 0.4) rooms.push({ y, cells });
    }
  }
  rooms.sort((a, b) => b.cells.length - a.cells.length);
  const pick = rooms.slice(0, MAXROOMS).sort((a, b) => a.y - b.y);
  pick.forEach((rm, i) => {
    const set = new Set(rm.cells.map(c => c.join(',')));
    // the cell farthest from the room's edge, looking along its longest open run
    let best = null;
    for (const [x, z] of rm.cells) {
      let dmin = 99;
      for (let r = 1; r < 12 && dmin === 99; r++) for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (!set.has((x + dx) + ',' + (z + dz))) { dmin = r; break; }
      if (!best || dmin > best.d) best = { x, z, d: dmin };
    }
    let dir = [1, 0], run = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let k = 0; while (set.has((best.x + dx * (k + 1)) + ',' + (best.z + dz * (k + 1)))) k++;
      if (k > run) { run = k; dir = [dx, dz]; }
    }
    // stand back from the far wall: step to the other end of the run
    let back = 0; while (back < Math.min(3, best.d - 1) && set.has((best.x - dir[0] * (back + 1)) + ',' + (best.z - dir[1] * (back + 1)))) back++;
    const px = ox + best.x - dir[0] * back + 0.5, pz = OZ + best.z - dir[1] * back + 0.5;
    lines.push(`cmd tp @s ${px} ${OY + rm.y + 1} ${pz} ${yawOf(dir[0], dir[1])} 12`, 'wait 25', `shot ${tag}_r${String(i + 1).padStart(2, '0')}_y${rm.y}_${best.x}_${best.z}`);
  });
  console.log(id, 'rooms found', rooms.length, 'shot', pick.length);
  lines.push(`cmd forceload remove ${ox} ${OZ} ${ox + s.w} ${OZ + s.d}`);
  ox += s.w + 80;
}
lines.push('quit');
fs.writeFileSync(out, lines.join('\n') + '\n');
console.log('wrote', out, lines.length, 'lines');
