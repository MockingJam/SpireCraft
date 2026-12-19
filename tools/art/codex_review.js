// Asks the Codex CLI to review finished pixel textures (2026-12-07, user: "give your finished pixel textures back to
// Codex for review"). Attach the 3x3 tiled previews (so it can judge the seams between neighbouring blocks) and the
// reference art; it answers with a verdict per texture. Prints the review text.
// Usage: node tools/art/codex_review.js --prompt <text|@file> --img <png>... [--out review.md] [--timeout 600]
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const imgs = args.flatMap((a, i) => (a === '--img' ? [path.resolve(args[i + 1])] : []));
let prompt = opt('prompt', '');
if (prompt.startsWith('@')) prompt = fs.readFileSync(prompt.slice(1), 'utf8');
const out = path.resolve(opt('out', path.join(os.tmpdir(), 'codex_review.md')));
const full = `${prompt}

You are reviewing Minecraft-mod pixel textures. Do not generate images and do not modify any files. Look at the attached images and answer in plain text: for each texture, a line "NAME: PASS" or "NAME: FAIL - <specific problems and concrete pixel-level fixes>". Judge: vanilla Minecraft style, readability at 16x16, tiling seams (continuity of lines across tile borders), noise, palette, contrast, and faithfulness to the reference.`;
const res = spawnSync('codex', ['exec', '--skip-git-repo-check', '-s', 'read-only', '-o', out, ...imgs.flatMap(r => ['-i', r]), '-'],
  { input: full, encoding: 'utf8', timeout: +opt('timeout', 600) * 1000, shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024 });
if (fs.existsSync(out)) { console.log(fs.readFileSync(out, 'utf8')); process.exit(0); }
console.error('codex gave no review', res.error ? res.error.message : '', (res.stderr || '').slice(-400));
process.exit(1);
