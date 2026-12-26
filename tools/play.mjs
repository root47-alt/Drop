// Plays a little script in the browser: node tools/play.mjs "<query>" [size=1920x1080] [touch] step step ...
// Steps: 500 (wait ms) | tap:x,y (stage units) | move:x,y | key:Enter | hold:x,y,ms | next:3 (three taps on the text) | pick:0 (choice) | shot:file.png | until:text | js:code
import { createRequire } from 'node:module';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const a = process.argv.slice(2), q = a.shift(); let W = 1920, H = 1080, touch = false; const steps = []; for (const s of a) { const m = /^size=(\d+)x(\d+)$/.exec(s); if (m) { W = +m[1]; H = +m[2]; } else if (s === 'touch') touch = true; else steps.push(s); }
const b = await pw.chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: touch ? 2 : 1, hasTouch: touch, isMobile: touch }); const p = await c.newPage();
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|GL Driver/i.test(m.text())) console.log('[console]', m.text().slice(0, 400)); }); p.on('pageerror', (e) => console.log('[pageerror]', e.stack?.slice(0, 700)));
await p.goto(`${process.env.BASE ?? 'http://127.0.0.1:5173'}/${q}`, { waitUntil: 'load' }); await p.waitForFunction('window.__ready === true', null, { timeout: 40000 }).catch(() => console.log('not ready'));
const at = (x, y) => p.evaluate(([x, y]) => { const s = window.game.stage, r = s.root.getBoundingClientRect(); void r; const e = s.canvas.getBoundingClientRect(); return s.turned ? [e.right - (y / 1080) * e.width, e.top + (x / 1920) * e.height] : [e.left + (x / 1920) * e.width, e.top + (y / 1080) * e.height]; }, [x, y]);
const press = async (x, y, ms = 40) => { const [X, Y] = await at(x, y); if (touch) { await p.touchscreen.tap(X, Y); } else { await p.mouse.move(X, Y); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); } };
for (const s of steps) {
  const [k, ...r] = s.split(':'), v = r.join(':'); if (/^\d+$/.test(s)) await p.waitForTimeout(+s); else if (k === 'waitfor') await p.waitForFunction(v || 'window.__there', null, { timeout: +(process.env.WAIT ?? 60000), polling: 30 }).catch(() => console.log('never came', v));
  else if (k === 'tap') await press(...v.split(',').map(Number)); else if (k === 'move') { const [X, Y] = await at(...v.split(',').map(Number)); await p.mouse.move(X, Y); }
  else if (k === 'hold') { const [x, y, ms] = v.split(',').map(Number); await press(x, y, ms); } else if (k === 'key') await p.keyboard.press(v);
  else if (k === 'next') for (let i = 0; i < +v; i++) { await press(960, 160); await p.waitForTimeout(160); }
  else if (k === 'pick') { await p.waitForSelector('.choice:not([disabled])', { timeout: 6000 }).catch(() => console.log('no choice')); await p.evaluate((i) => document.querySelectorAll('.choice')[i]?.click(), +v); }
  else if (k === 'story') { // reads on and takes the first answers until the game waits for a card (or for one of the given spots)
    const want = v || 'draw|offer|lights'; const t0 = Date.now(); while (Date.now() - t0 < 25000) { const st = await p.evaluate(() => { const g = window.game; if (g.spot) return g.spot; if (g.ui.waiting) { g.ui.tap(); g.ui.tap(); return 'read'; } if (g.ui.choosing) { document.querySelector('.choice:not([disabled])')?.click(); return 'chose'; } return ''; }); if (st && want.split('|').includes(st)) break; await p.waitForTimeout(st ? 60 : 120); }
  }
  else if (k === 'shot') { await p.screenshot({ path: v }); console.log('saved', v); } else if (k === 'js') console.log(JSON.stringify(await p.evaluate(v))); else if (k === 'until') await p.waitForFunction((t) => document.body.innerText.includes(t), v, { timeout: 30000 }).catch(() => console.log('never saw', v));
  else console.log('?', s);
}
const e = await p.evaluate(() => window.__error); if (e) console.log('[flow error]', e); await b.close();
