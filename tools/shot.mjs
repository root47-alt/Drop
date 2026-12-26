// Screenshot helper: node tools/shot.mjs <out.png> <path?query> [width height] [waitMs]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [out, path, w = '1920', h = '1080', wait = '0'] = process.argv.slice(2);
const base = process.env.BASE ?? 'http://127.0.0.1:5173';
const b = await pw.chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('[console]', m.text()); });
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
await p.goto(`${base}/${path}`, { waitUntil: 'load' });
await p.waitForFunction('window.__ready === true', null, { timeout: 20000 }).catch(() => console.log('not ready'));
if (+wait) await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
await b.close();
console.log('saved', out);
