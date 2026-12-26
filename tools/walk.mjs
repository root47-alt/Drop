// Plays like a slow reader and photographs every state: node tools/walk.mjs "<query>" outdir [max=120] [size=960x540] [touch] [seed=1] [skip=0] [until=text] [init=file.js, run in the page first]
// Every line that waits, every choice, every first draw of a hand and every offer becomes one picture. Look at them with a contact sheet.
import { createRequire } from 'node:module'; import fs from 'node:fs';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [q, out, ...rest] = process.argv.slice(2); const o = { max: 120, size: '960x540', seed: 1, skip: 0, secs: 85, until: '' }; let touch = false; for (const r of rest) { if (r === 'touch') touch = true; else { const [k, v] = r.split('='); o[k] = v; } }
const [W, H] = o.size.split('x').map(Number); fs.mkdirSync(out, { recursive: true }); let s = Number(o.seed) || 1; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const b = await pw.chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }); const p = await c.newPage(); let errors = 0;
p.on('console', (m) => { if (m.type() === 'error') { errors++; console.log('[console]', m.text().slice(0, 300)); } }); p.on('pageerror', (e) => { errors++; console.log('[pageerror]', e.stack?.slice(0, 500)); });
await p.goto(`${process.env.BASE ?? 'http://127.0.0.1:5174'}/${q}`, { waitUntil: 'load' }); await p.waitForFunction('window.__ready === true', null, { timeout: 40000 });
if (o.init) { await p.waitForTimeout(600); await p.evaluate(fs.readFileSync(o.init, 'utf8')); await p.waitForTimeout(400); }
let n = 0, still = 0; const t0 = Date.now(); const shot = async (what) => { if (n++ < +o.skip) return; await p.screenshot({ path: `${out}/${String(n).padStart(3, '0')}_${what}.jpg`, type: 'jpeg', quality: 72 }); };
const place = (at) => p.evaluate(([x, y]) => { const s2 = window.game.stage, e = s2.canvas.getBoundingClientRect(); return s2.turned ? [e.right - (y / 1080) * e.width, e.top + (x / 1920) * e.height] : [e.left + (x / 1920) * e.width, e.top + (y / 1080) * e.height]; }, at);
while (n - o.skip < +o.max && Date.now() - t0 < o.secs * 1000) {
  const st = await p.evaluate(() => { const g = window.game, u = g.ui; const nav = g.navs?.at(-1); if (document.querySelector('.lipbar')) return 'lip'; if (document.querySelector('.letters')) return 'letters'; if (nav && document.querySelector('[data-go]')) return 'nav'; if (g.spot && !u.waiting) return g.spot; if (u.waiting) { if (Object.values(u.lines).some((l) => l.typing)) { u.tap(); return ''; } return 'line'; } if (u.choosing) return 'choice'; return ''; });
  if (!st) { if (++still > 90) { await shot('stuck'); break; } await p.waitForTimeout(80); continue; } still = 0; await p.waitForTimeout(st === 'line' ? 60 : 200);
  if (o.until && (await p.evaluate((t) => document.body.innerText.includes(t), o.until))) { await shot('until'); break; }
  if (st === 'line') { await shot('line'); if (o.pause) await p.waitForTimeout(+o.pause); await p.evaluate(() => window.game.ui.tap()); }
  else if (st === 'choice' || st === 'nav') { await shot(st); await p.evaluate((r) => { const l = [...document.querySelectorAll(window.game.ui.choosing ? '.choice:not([disabled])' : '[data-go]')].filter((e) => e.offsetParent); l[Math.floor(r * l.length)]?.click(); }, rnd()); }
  else if (st === 'draw') { const ids = await p.evaluate(() => window.game.world.hers.map((id) => window.game.world.cardPos(id))); const at = (i) => place(ids[i]);
    const i = Math.floor(rnd() * ids.length); const [x, y] = await at(i); if (touch) { await p.touchscreen.tap(x, y); } else await p.mouse.move(x, y); await p.waitForTimeout(420); await shot('draw'); if (touch) await p.touchscreen.tap(x, y); else { await p.mouse.down(); await p.mouse.up(); } await p.waitForTimeout(250); }
  else if (st === 'lip') { await p.waitForTimeout(900); await shot('lip'); for (let i = 0; i <= Math.floor(rnd() * 4); i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); } await p.waitForTimeout(400); await shot('lip'); await p.keyboard.press('Enter'); await p.waitForTimeout(700); }
  else if (st === 'letters') { await p.waitForTimeout(600); for (const k of ['KeyL', 'KeyU', 'KeyZ']) await p.keyboard.press(k); await p.waitForTimeout(300); await shot('letters'); for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'Enter']) { await p.keyboard.press(k); await p.waitForTimeout(120); } await p.waitForTimeout(700); }
  else if (st === 'offer') { await shot('offer'); await p.evaluate(() => document.querySelector('.choice:not([disabled])')?.click()); await p.waitForTimeout(150); }
  else if (st === 'lights') { // The last hand: final=dark puts out every light, final=lit takes a card with the lights on.
    const z = await p.evaluate((dark) => { const w = window.game.world, l = w.bulbs.map((b, i) => (b.on ? i : -1)).filter((i) => i >= 0); return dark && l.length ? { n: l.length, at: w.bulbAt(l.at(-1)) } : { n: 0, at: w.hers.length ? w.cardPos(w.hers[0]) : [960, 540] }; }, o.final !== 'lit'); const [x, y] = await place(z.at); await p.mouse.move(x, y); await p.waitForTimeout(300);
    if (z.n) { if (z.n > 6 || z.n < 3) await shot('light' + z.n); await p.mouse.down(); await p.waitForTimeout(z.n === 1 ? 2600 : 900); if (z.n === 1) await shot('last'); await p.mouse.up(); await p.waitForTimeout(700); } else { await shot('dark'); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(400); }
  }
  else { await shot(st); await p.waitForTimeout(150); }
}
const e = await p.evaluate(() => window.__error); if (e) console.log('[flow error]', e); console.log(`${n} states, ${errors} errors, ${((Date.now() - t0) / 1000).toFixed(0)} s`); await b.close(); process.exit(errors || e ? 1 : 0);
