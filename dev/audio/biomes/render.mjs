// Plays a song with the Music Room's own instruments into files, and measures it.
//   node dev/audio/biomes/render.mjs <id> [--part=B] [--lanes] [--out=/tmp/biomes]
// Writes <out>/<id>/mix.wav, mix.mp3 (with its 3 s tail), picture.png (piano roll over a spectrogram). --lanes also plays every lane by
// itself and prints how loud each is beside the tune, part by part. --builtin=<theme> measures a theme of the game instead.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), args = process.argv.slice(2), opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const require = createRequire('/home/user/tools/'); let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
export const parse = (b) => { const d = new Int16Array(b.buffer.slice(b.byteOffset + 44, b.byteOffset + b.length - (b.length - 44) % 4)), n = d.length / 2, L = new Float32Array(n), R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = d[2 * i] / 32768; R[i] = d[2 * i + 1] / 32768; } return [L, R]; };
// ITU-R BS.1770 weighting at 44.1 kHz
export const weigh = (x) => { const y = new Float32Array(x.length); const run = (b, a, s, t) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < s.length; i++) { const v = s[i], o = b[0] * v + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; t[i] = o; } };
  run([1.5308412300503478, -2.6509799951547297, 1.169079079921587], [-1.6636551132560204, 0.7125954280732254], x, y); run([1, -2, 1], [-1.9891696736297957, 0.9891990357870394], y.slice(), y); return y; };
export const loud = (W, from, to) => { let s = 0; const a = Math.max(0, Math.floor(from * 44100)), b = Math.min(W[0].length, Math.floor(to * 44100)); for (const w of W) for (let i = a; i < b; i++) s += w[i] * w[i]; return -0.691 + 10 * Math.log10(s / Math.max(1, b - a) + 1e-12); };
export async function studio() {
  const got = new Map(), type = { '.js': 'text/javascript', '.mjs': 'text/javascript' };
  const server = http.createServer((q, r) => { const u = new URL(q.url, 'http://x'); if (q.method === 'POST') { const a = []; q.on('data', (d) => a.push(d)).on('end', () => { got.set(u.pathname.slice(1), Buffer.concat(a)); r.end('ok'); }); return; }
    if (u.pathname === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><title>x</title>'); } const f = path.join(ROOT, path.normalize(decodeURIComponent(u.pathname))); if (!f.startsWith(ROOT + '/src/') || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', type[path.extname(f)] || 'text/plain'); r.end(fs.readFileSync(f)); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const browser = await pw.chromium.launch(), page = await browser.newPage(); page.on('pageerror', (e) => console.error('page:', e.message)); await page.goto(`http://127.0.0.1:${server.address().port}/`);
  return { page, wave: async (score, o = {}) => { await page.evaluate(async ([s, o]) => { const E = await import('/src/audio/musicEngine.js'); await fetch('/w', { method: 'POST', body: await E.renderWave(s, o) }); }, [score, o]); return got.get('w'); },
    theme: async (id, bars) => { await page.evaluate(async ([id, bars]) => { const E = await import('/src/audio/musicEngine.js'), F = await import('/src/audio/songFile.js'), I = await import('/src/audio/instruments.js'); await I.ready(Object.values(E.TRACKS[id].inst)); const [l, r] = await E.renderTheme(id, { bars }); await fetch('/w', { method: 'POST', body: F.encodeWave({ length: l.length, sampleRate: 44100, getChannelData: (k) => (k ? r : l) }) }); }, [id, bars]); return got.get('w'); },
    close: async () => { await browser.close(); server.close(); } };
}
const BANDS = [[20, 80, 'deep'], [80, 250, 'bass'], [250, 800, 'low mid'], [800, 2500, 'mid'], [2500, 6000, 'high mid'], [6000, 16000, 'top']];
function bands(file) { return BANDS.map(([a, b, n]) => { const t = execFileSync('sh', ['-c', `ffmpeg -hide_banner -nostats -i "${file}" -af "highpass=f=${a}:p=2,highpass=f=${a}:p=2,lowpass=f=${b}:p=2,lowpass=f=${b}:p=2,volumedetect" -f null - 2>&1`]).toString(); return `${n} ${(+/mean_volume: ([-\d.]+)/.exec(t)[1]).toFixed(0)}`; }).join(' · '); }
const HUE = ['#ffd23f', '#ff6b9a', '#3fd0ff', '#8bff6b', '#ff9f1c', '#b78bff', '#ffffff', '#5ff0c0', '#ff5a4d', '#9fb4ff', '#e0ff8b', '#ffb3f0'];
// at most three play at once on this machine, so that many composers do not trip over each other
const slot = async () => { fs.mkdirSync('/tmp/biome-slots', { recursive: true }); const mine = (f) => { try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); process.on('exit', () => fs.rmSync(f, { force: true })); return true; } catch { try { const pid = +fs.readFileSync(f, 'utf8'); if (pid) process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') fs.rmSync(f, { force: true }); } return false; } }; for (;;) { for (let i = 0; i < 3; i++) if (mine(`/tmp/biome-slots/${i}`)) return; await new Promise((ok) => setTimeout(ok, 300)); } };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const theme = opt('builtin'), id = theme || args.find((a) => !a.startsWith('--')), dir = path.join(opt('out', '/tmp/biomes'), id); fs.mkdirSync(dir, { recursive: true });
  if (!theme) await import(path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'songs', id + '.mjs')); // a faulty song stops here, before anything is running
  await slot(); const S = await studio();
  const write = (wav) => { const f = path.join(dir, 'mix.wav'); fs.writeFileSync(f, wav); execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', f, '-b:a', '160k', path.join(dir, 'mix.mp3')]); return f; };
  const peak = (d) => { let p = 0; for (const x of d) for (const v of x) p = Math.max(p, Math.abs(v)); return p; };
  if (theme) { const f = write(await S.theme(theme, 32)), d = parse(fs.readFileSync(f)), W = d.map(weigh); console.log(`${theme}: ${loud(W, 0, d[0].length / 44100).toFixed(1)} LUFS, peak ${peak(d).toFixed(2)}\n${bands(f)}`); await S.close(); process.exit(0); }
  const { score, meta } = (await import(path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'songs', id + '.mjs'))).default, sd = 15 / score.bpm, bar = sd * score.sig * 4, only = opt('part');
  let s = score, form = meta.form; if (only) { const p = form.find((f) => f.id === only); s = { ...score, order: score.order.slice(p.bar / 2, (p.bar + p.length) / 2) }; form = [{ ...p, bar: 0 }]; }
  const secs = s.order.length * 2 * bar, t0 = Date.now(), f = write(await S.wave(s)), d = parse(fs.readFileSync(f)), W = d.map(weigh), top = peak(d);
  console.log(`${score.name}: ${secs.toFixed(1)} s a turn, ${loud(W, 0, secs).toFixed(1)} LUFS, peak ${top.toFixed(2)}${top > 0.98 ? '  TOO HOT: it was turned down to fit, bring every lane down' : ''}  (${((Date.now() - t0) / 1000).toFixed(0)} s to play)\nparts: ${form.map((p) => `${p.id} ${loud(W, p.bar * bar, (p.bar + p.length) * bar).toFixed(1)}`).join('  ')}\nbands: ${bands(f)}`);
  const shown = s;
  if (args.includes('--lanes')) {
    let to = 0; const uniq = form.filter((p, i) => form.findIndex((q) => q.id === p.id) === i).map((p) => ({ ...p, from: p.bar, bar: (to += p.length) - p.length })), stems = [];
    s = { ...s, order: uniq.flatMap((p) => s.order.slice(p.from / 2, (p.from + p.length) / 2)) }; // every different part once
    for (let i = 0; i < s.tracks.length; i++) { if (!s.tracks[i].notes.length) continue; const w = parse(await S.wave({ ...s, tracks: s.tracks.map((t, k) => ({ ...t, solo: k === i })) }).catch(() => Buffer.alloc(48))).map(weigh); stems.push([meta.ids[i], w]); }
    console.log('lane'.padEnd(12) + uniq.map((p) => p.id.padStart(7)).join('')); for (const [n, w] of stems) console.log(n.padEnd(12) + uniq.map((p) => { const x = loud(w, p.bar * bar, (p.bar + p.length) * bar); return (x < -60 ? '-' : x.toFixed(1)).padStart(7); }).join(''));
  }
  const H = 460, px = 1800, ps = score.tracks.flatMap((t) => (['drum', 'club_drums', 'hand_drums', 'kitchen_drums'].includes(t.voice) ? [] : t.notes.map((n) => n.pitch + 12 * t.octave))), lo = Math.min(...ps) - 2, hi = Math.max(...ps) + 2;
  s = shown; let svg = ''; s.order.forEach((k, c) => s.tracks.forEach((t, i) => { const kit = ['drum', 'club_drums', 'hand_drums', 'kitchen_drums'].includes(t.voice); for (const n of t.notes) if (n.pattern === k) { const x = (c * score.sig * 8 + n.step + n.delay) / (s.order.length * score.sig * 8) * px, y = kit ? H + 60 - n.pitch * 7 : H - (n.pitch + 12 * t.octave - lo) / (hi - lo) * H; svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1.5, (kit ? 0.7 : n.length) / (s.order.length * score.sig * 8) * px).toFixed(1)}" height="${kit ? 5 : Math.max(3, H / (hi - lo) - 1).toFixed(1)}" fill="${HUE[i]}" opacity="${Math.min(1, 0.3 + 0.6 * n.velocity).toFixed(2)}"/>`; } }));
  form.forEach((p) => { const x = p.bar / (s.order.length * 2) * px; svg += `<line x1="${x}" x2="${x}" y1="0" y2="${H + 70}" stroke="#fff8"/><text x="${x + 4}" y="14" fill="#fff" font-size="14">${p.id}</text>`; });
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', f, '-lavfi', `showspectrumpic=s=${px}x300:legend=0:scale=log:fscale=log:stop=16000`, path.join(dir, 'spec.png')]);
  await S.page.setViewportSize({ width: px, height: H + 400 }); await S.page.setContent(`<body style="margin:0;background:#16181f;font:13px sans-serif;color:#fff"><svg width="${px}" height="${H + 70}">${svg}</svg><div style="height:24px">${meta.ids.map((n, i) => `<span style="color:${HUE[i]};margin:0 9px">■ ${n} (${score.tracks[i].voice})</span>`).join('')}</div><img src="data:image/png;base64,${fs.readFileSync(path.join(dir, 'spec.png')).toString('base64')}">`); await S.page.screenshot({ path: path.join(dir, 'picture.png') });
  console.log('files in ' + dir); await S.close();
}
