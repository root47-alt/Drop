// Lets the robot play in a real browser and prints a report.
// BASE=http://127.0.0.1:5174 node tools/robot.mjs "robot=notes&weeks=5&seed=1" ["robot=blind&weeks=5" ...]
// With &pace it reads like a person and says how many minutes each night takes.
// Every argument is one page. Pages run at the same time. LIMIT=60 seconds each.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const base = process.env.BASE ?? 'http://127.0.0.1:5173', limit = Number(process.env.LIMIT ?? 60) * 1000; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }); let bad = 0;
await Promise.all(process.argv.slice(2).map(async (q) => {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); const log = []; p.on('console', (m) => { if (m.type() === 'error') log.push(m.text().slice(0, 400)); }); p.on('pageerror', (e) => log.push(String(e).slice(0, 400)));
  await p.goto(`${base}/?${q}`); await p.waitForFunction(() => window.__report?.done, null, { timeout: limit, polling: 250 }).catch(() => log.push('time is up')); const r = await p.evaluate(() => window.__report ?? null);
  const ends = {}; for (const x of r?.logs ?? []) ends[x.end] = (ends[x.end] ?? 0) + 1; console.log(`\n== ${q}: ${r?.logs.length ?? 0} weeks in ${(r?.seconds ?? 0).toFixed(1)} s, LIGHTS OUT ${(r?.logs ?? []).reduce((a, x) => a + x.dark, 0)}, endings ${JSON.stringify(ends)}`);
  if (r?.clock) console.log('   minutes per night:', JSON.stringify(Object.fromEntries(Object.entries(r.clock).map(([k, v]) => [k, Math.round(v * 10) / 10]))), 'together', Math.round(Object.values(r.clock).reduce((a, v) => a + v, 0))); if (process.env.V) for (const x of r?.logs ?? []) console.log('  ', JSON.stringify(x)); if (process.env.C) console.log('  ', JSON.stringify(r?.choices)); const e = [...new Set([...(r?.errors ?? []), ...log])]; if (e.length) { bad++; for (const x of e.slice(0, 12)) console.log('   !', x); } await p.close();
}));
await b.close(); process.exit(bad ? 1 : 0);
