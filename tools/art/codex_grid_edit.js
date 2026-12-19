// Has Codex edit a 16x16 texture cell by cell (2026-12-07): the texture goes in enlarged with a grid (grid_io up), Codex
// returns the same layout with the changes asked for, and grid_io down turns it back into the 16x16 texture.
// Usage: node tools/art/codex_grid_edit.js <in 16x16.png> <out 16x16.png> --ask <text|@file> [--ref <img>]... [--opaque]
const { spawnSync, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const args = process.argv.slice(2);
const [inF, outF] = args;
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
let ask = opt('ask') || '';
if (ask.startsWith('@')) ask = fs.readFileSync(ask.slice(1), 'utf8');
const refs = args.flatMap((a, i) => (a === '--ref' ? ['--ref', args[i + 1]] : []));
const base = outF.replace(/\.png$/, '');
const grid = base + '_grid_in.png', back = base + '_grid_out.png';
execFileSync('node', [path.join(__dirname, 'grid_io.js'), 'up', inF, grid]);
const SZ = require('../png').readPng(inF).w;
const prompt = `The FIRST attached image is a ${SZ}x${SZ} pixel-art Minecraft texture shown enlarged: every cell of the grid is ONE texture pixel, grey #8B8B8B cells are transparent, the magenta border is only a frame. Edit this pixel art as requested below and output an image with EXACTLY the same layout: the same magenta frame, the same ${SZ} x ${SZ} grid of equal square cells in the same place, every cell filled with ONE flat colour (no gradients or details inside a cell, no anti-aliasing), transparent cells left #8B8B8B. Work at the pixel level like a pixel artist: change only the cells needed for the requested changes and keep everything else exactly as it is.

Requested changes:
${ask}`;
const r = spawnSync('node', [path.join(__dirname, 'codex_img.js'), '--out', back, '--prompt', prompt, '--ref', grid, ...refs], { encoding: 'utf8', timeout: 660000 });
if (!fs.existsSync(back)) { console.error('no image', r.stdout, r.stderr); process.exit(1); }
const res = execFileSync('node', [path.join(__dirname, 'grid_io.js'), 'down', back, outF, '--n', String(SZ), ...(args.includes('--opaque') ? ['--opaque'] : [])], { encoding: 'utf8' });
console.log(res.trim(), '->', outF);
