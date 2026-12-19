// Generates one image with an AI CLI's built-in image tool and saves it to --out.
// Reference images go in with --ref (repeatable). Used for concept art / pixel-art drafts that we then pixelize and
// clean up ourselves (2026-12-07, user: "use the Codex CLI to generate images first, Minecraft style + STS2 art").
// Backend (2026-12-07, user: "try agy instead"): IMG_BACKEND=agy (default) uses the Antigravity CLI's image tool,
// retrying while its image model reports no capacity (HTTP 503); if agy still makes no image, Codex is used.
// IMG_BACKEND=codex uses Codex only.
// Usage: node tools/art/codex_img.js --out <png> --prompt <text | @file> [--ref <img>]... [--timeout 600]
// Exit code 0 and prints the output path when the image exists; 1 otherwise (the caller counts this as a failed round).
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const refs = args.flatMap((a, i) => (a === '--ref' ? [path.resolve(args[i + 1])] : []));
const out = path.resolve(opt('out'));
let prompt = opt('prompt', '');
if (prompt.startsWith('@')) prompt = fs.readFileSync(prompt.slice(1), 'utf8');
const timeout = +opt('timeout', 600) * 1000;
if (!out || !prompt) { console.error('need --out and --prompt'); process.exit(2); }

fs.mkdirSync(path.dirname(out), { recursive: true });
if (fs.existsSync(out)) fs.unlinkSync(out);
const backend = process.env.IMG_BACKEND || 'agy';
const t0 = Date.now();
const done = () => fs.existsSync(out) && fs.statSync(out).size > 1000;
const finish = who => { console.log(out, `(${who}, ${Math.round((Date.now() - t0) / 1000)}s)`); process.exit(0); };
const lastLines = s => s.trim().split(/\r?\n/).slice(-3).join(' | ').slice(-400);

// IMG_BACKEND=gemini, or a GEMINI_API_KEY / GOOGLE_API_KEY in the environment: the Gemini API (tools/art/gemini_img.js)
// first; if it makes no image, carry on with agy and then Codex
if (backend === 'gemini' || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) {
  const r = spawnSync('node', [path.join(__dirname, 'gemini_img.js'), '--out', out, '--prompt', prompt, ...refs.flatMap(f => ['--ref', f])], { encoding: 'utf8', timeout: timeout + 120000 });
  if (done()) finish('gemini');
  console.error('gemini made no image:', lastLines((r.stdout || '') + (r.stderr || '')));
}
if (backend === 'agy' || backend === 'gemini') {
  // agy has no image-attach flag: the references are files in added folders that it hands to its image tool
  const dirs = [...new Set([path.dirname(out), ...refs.map(r => path.dirname(r))])];
  const ask = `${prompt}

Instructions for you (the agent): use your image generation tool to generate exactly ONE image for the request above${refs.length ? '. Give the image tool these files as reference images: ' + refs.join(' ; ') : ''}. Do not write code to draw it. Save the generated image to this exact path: ${out}
Reply with DONE when the file exists.`;
  let log = '';
  for (let i = 0; i < 4 && !done(); i++) {
    if (i) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30000 * i);   // wait before retrying
    // no shell: the prompt (with newlines) goes to agy.exe as one argument
    const r = spawnSync('agy', ['-p', ask, '--mode', 'accept-edits', '--print-timeout', Math.round(timeout / 1000) + 's', ...dirs.flatMap(d => ['--add-dir', d])],
      { encoding: 'utf8', timeout: timeout + 30000, maxBuffer: 64 * 1024 * 1024 });
    log = (r.stdout || '') + (r.stderr || '') + (r.error ? r.error.message : '');
    if (done()) finish('agy');
    if (!/capacity|503|unavailable/i.test(log)) break;   // another kind of failure: retrying will not help
  }
  console.error('agy made no image:', lastLines(log), '- falling back to Codex');
}

const full = `${prompt}

Instructions for you (the agent): use your image generation tool to generate exactly ONE image for the request above${refs.length ? ', using the attached image(s) as reference' : ''}. Do not write code to draw it. Then copy the generated image file to this exact path: ${out}
Reply with DONE when the file exists.`;
const cmd = ['exec', '--skip-git-repo-check', '-s', 'workspace-write', '-C', path.dirname(out), ...refs.flatMap(r => ['-i', r]), '-'];
const res = spawnSync('codex', cmd, { input: full, encoding: 'utf8', timeout, shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024 });
if (done()) finish('codex');
console.error('codex produced no image', `(${Math.round((Date.now() - t0) / 1000)}s)`, res.error ? res.error.message : '', (res.stdout || '').slice(-800), (res.stderr || '').slice(-400));
process.exit(1);
