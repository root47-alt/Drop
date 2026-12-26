// A seat at the table for someone who only sees the screen. The game stands still while they think.
//   node tools/live.mjs start <port> "<query>" [size=960x540]          opens the game and stays (run it in the background)
//   node tools/live.mjs do <port> "step step step"                     plays; prints every text that came up since the last call
// Steps (places are pixels of the picture): look:file.jpg | click:x,y | hold:x,y,secs | hover:x,y | key:Enter | keyhold:f,secs | draw:x,y;x,y;x,y | wait:secs
//   next or next:5 reads on like a person (waits until the text is written, takes the time to read it, clicks) and stops when the game wants something else than reading
import http from 'node:http'; import { createRequire } from 'node:module'; import { clock } from './clock.mjs';
const [mode, port, arg, ...rest] = process.argv.slice(2);
if (mode === 'do') { const r = await fetch(`http://127.0.0.1:${port}/`, { method: 'POST', body: arg }).catch((e) => ({ text: () => `no game on port ${port}: ${e.message}` })); console.log(await r.text()); process.exit(0); }
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [W, H] = (rest.find((r) => r.startsWith('size='))?.slice(5) ?? '960x540').split('x').map(Number);
const b = await pw.chromium.launch(), c = await b.newContext({ viewport: { width: W, height: H } }), p = await c.newPage(); await p.addInitScript(clock); const trouble = [];
p.on('pageerror', (e) => trouble.push(`GAME ERROR ${e.stack?.slice(0, 500)}`)); p.on('console', (m) => { if (m.type() === 'error') trouble.push(`GAME ERROR ${m.text().slice(0, 400)}`); });
await p.goto(`${process.env.BASE ?? 'http://127.0.0.1:5190'}/${arg ?? ''}`, { waitUntil: 'load' }); await p.waitForFunction('window.__ready === true', null, { timeout: 90000 });
await p.evaluate(() => {
  window.__clock.hold(); const g = window.game, u = g.ui, log = (window.__said = []); Object.defineProperty(g, 'slow', { get: () => 0, set() {} }); g.stage.quality = 1; g.stage.fit(); const plain = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();
  const put = u.put.bind(u); u.put = (k, t, v) => { put(k, t, v); log.push(`${{ speech: 'SHE SAYS', writing: 'SHE WRITES', paper: 'PAPER', tell: 'STORY' }[k]}: ${plain(u.lines[k].text)}`); };
  for (const n of ['toast', 'shout', 'title']) { const f = u[n].bind(u); u[n] = (...a) => { const e = f(...a); log.push(`${n.toUpperCase()}: ${plain(n === 'toast' ? u.top.lastElementChild?.textContent : e?.innerText ?? e?.textContent)}`); return e; }; }
});
const start = await p.evaluate(() => window.__clock.now); let reading = 0;
const run = async (secs) => { for (let i = 0, n = Math.max(1, Math.round(secs * 20)); i < n; i++) await p.evaluate(() => window.__clock.tick(50)); };
const press = async (x, y, secs = 0.1) => { await p.mouse.move(x, y); await run(0.1); await p.mouse.down(); await run(secs); await p.mouse.up(); await run(0.15); };
const state = () => p.evaluate(() => { const g = window.game, u = g.ui, on = Object.values(u.lines).filter((l) => l.on); return { waiting: u.waiting, choosing: u.choosing, typing: on.some((l) => l.typing), chars: u.waiting ? on.reduce((n, l) => n + (l.el.classList.contains('dim') ? 0 : l.text.length), 0) : 0, spot: g.spot }; });
const steps = async (body) => {
  const notes = []; for (const s of body.trim().split(/\s+/)) {
    const [k, ...r] = s.split(':'), v = r.join(':'), n = v.split(',').map(Number);
    if (k === 'look') { await p.screenshot({ path: v, type: 'jpeg', quality: 82 }); notes.push(`picture: ${v}`); } else if (k === 'click') await press(n[0], n[1]); else if (k === 'hold') await press(n[0], n[1], n[2] ?? 1); else if (k === 'hover') { await p.mouse.move(n[0], n[1]); await run(0.3); }
    else if (k === 'key') { await p.keyboard.down(v); await run(0.08); await p.keyboard.up(v); await run(0.15); } else if (k === 'keyhold') { const [q, t] = v.split(','); await p.keyboard.down(q); await run(+t || 1); await p.keyboard.up(q); await run(0.15); } else if (k === 'wait') await run(+v || 1);
    else if (k === 'draw') { const l = v.split(';').map((q) => q.split(',').map(Number)); await p.mouse.move(...l[0]); await p.mouse.down(); await run(0.05); for (let i = 1; i < l.length; i++) for (let j = 1; j <= 6; j++) { await p.mouse.move(l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * j) / 6, l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * j) / 6); await run(0.05); } await p.mouse.up(); await run(0.2); }
    else if (k === 'next') { let left = +v || 1, idle = 0; while (left > 0 && idle < 60) { const t = await state(); if (t.choosing || t.spot) break; if (!t.waiting) { idle++; await run(0.1); continue; } if (t.typing) { await run(0.1); continue; } idle = 0; const secs = 0.3 + t.chars * 0.045; reading += secs; await run(secs); await press(W / 2, H * 0.12); left--; } const t = await state(); notes.push(t.choosing ? 'the game waits for a choice' : t.spot ? 'the game waits for you' : t.waiting ? 'more to read' : 'something is happening'); }
    else notes.push(`unknown step ${s}`);
  }
  const said = await p.evaluate(() => window.__said.splice(0)), choices = await p.evaluate(() => [...document.querySelectorAll('.choice')].map((e, i) => { const q = e.getBoundingClientRect(); return `CHOICE ${i + 1} at ${Math.round(q.left + q.width / 2)},${Math.round(q.top + q.height / 2)}${e.disabled ? ' (not possible)' : ''}: ${e.innerText.replace(/\s+/g, ' ').trim()}`; })), t = (await p.evaluate(() => window.__clock.now)) - start, err = await p.evaluate(() => window.__error);
  return [...said, ...choices, ...notes, ...trouble.splice(0), ...(err ? [`GAME ERROR ${err}`] : []), `game time ${Math.floor(t / 60000)}:${String(Math.floor(t / 1000) % 60).padStart(2, '0')}`].join('\n') + '\n';
};
let busy = Promise.resolve(''); http.createServer((q, a) => { let s = ''; q.on('data', (d) => { s += d; }); q.on('end', () => { if (s.trim() === 'quit') { a.end('bye\n'); void b.close().then(() => process.exit(0)); return; } busy = busy.then(() => steps(s)).catch((e) => `TOOL ERROR ${e.message}\n`); void busy.then((t) => a.end(t)); }); }).listen(+port, '127.0.0.1', () => console.log(`ready on ${port}`));
