// Image generation through the Gemini API (2026-12-08, user: "try the Gemini API"). Reads the key from the
// GEMINI_API_KEY (or GOOGLE_API_KEY) environment variable - it is never printed or written anywhere.
// Usage: node tools/art/gemini_img.js --out <png> --prompt <text | @file> [--ref <img>]... [--model <id>]
//        node tools/art/gemini_img.js --list        (the image-capable models this key can use)
// Model: --model, else GEMINI_IMAGE_MODEL, else the first available of PREFER below.
const fs = require('fs');
const path = require('path');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const API = 'https://generativelanguage.googleapis.com/v1beta';
const PREFER = ['gemini-3-pro-image', 'gemini-3-pro-image-preview', 'gemini-3.1-flash-image', 'gemini-3.1-flash-image-preview', 'gemini-2.5-flash-image'];
if (!KEY) { console.error('no GEMINI_API_KEY / GOOGLE_API_KEY in the environment'); process.exit(2); }
const headers = { 'x-goog-api-key': KEY, 'content-type': 'application/json' };
const MIME = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

async function imageModels() {
  const r = await fetch(`${API}/models?pageSize=200`, { headers });
  if (!r.ok) throw new Error(`list models: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
  return ((await r.json()).models || []).map(m => m.name.replace('models/', '')).filter(n => /image/.test(n));
}

(async () => {
  if (args.includes('--list')) { console.log((await imageModels()).join('\n')); return; }
  const out = path.resolve(opt('out'));
  let prompt = opt('prompt', '');
  if (prompt.startsWith('@')) prompt = fs.readFileSync(prompt.slice(1), 'utf8');
  const refs = args.flatMap((a, i) => (a === '--ref' ? [path.resolve(args[i + 1])] : []));
  let model = opt('model', process.env.GEMINI_IMAGE_MODEL);
  if (!model) { const have = await imageModels(); model = PREFER.find(p => have.includes(p)) || have[0]; }
  if (!model) throw new Error('no image model available for this key');
  const parts = [{ text: prompt }, ...refs.map(f => ({ inline_data: { mime_type: MIME[path.extname(f).toLowerCase()] || 'image/png', data: fs.readFileSync(f).toString('base64') } }))];
  const t0 = Date.now();
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await new Promise(r => setTimeout(r, 20000 * attempt));
    const r = await fetch(`${API}/models/${model}:generateContent`, { method: 'POST', headers,
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['IMAGE', 'TEXT'] } }) });
    const body = await r.text();
    if (r.status === 503 || r.status === 429) { console.error(`${model}: HTTP ${r.status}, retrying`); continue; }
    if (!r.ok) { console.error(`${model}: HTTP ${r.status} ${body.slice(0, 400)}`); process.exit(1); }
    const img = (JSON.parse(body).candidates || []).flatMap(c => (c.content && c.content.parts) || []).find(p => p.inlineData || p.inline_data);
    if (!img) { console.error(`${model}: no image in the reply: ${body.slice(0, 300)}`); process.exit(1); }
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from((img.inlineData || img.inline_data).data, 'base64'));
    console.log(out, `(gemini ${model}, ${Math.round((Date.now() - t0) / 1000)}s)`);
    return;
  }
  console.error(`${model}: still unavailable after retries`); process.exit(1);
})().catch(e => { console.error(String(e.message || e)); process.exit(1); });
