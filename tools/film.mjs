// Films the real game frame by frame, however slow this computer is: node tools/film.mjs shots.mjs outdir [only=name,name] [fps=30] [size=1920x1080] [q=94]
// shots.mjs exports an array of { name, query, secs, before?: js, wait?: js (runs until true), at?: [[seconds, 'js…' | 'move:x,y,secs' | 'press:x,y' | 'pick:n' | 'tap'] …], css? }.
// Every shot becomes <outdir>/<name>/00001.jpg … and <name>/sound.json, the list of all sounds with their time. tools/mix.py makes the sound from it.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [file, out, ...rest] = process.argv.slice(2); const o = { fps: 30, size: '1920x1080', q: 94, only: '' }; for (const r of rest) { const [k, v] = r.split('='); o[k] = v; } const [W, H] = o.size.split('x').map(Number), fps = +o.fps;
const shots = (await import(pathToFileURL(path.resolve(file)))).default.filter((s) => !o.only || o.only.split(',').includes(s.name));

/** Replaces every clock of the page. Until `hold()` it runs like a normal clock. */
const clock = () => {
  const real = { set: window.setInterval.bind(window), clear: window.clearInterval.bind(window), perf: performance.now.bind(performance) }; let now = 0, id = 1, base = Date.now(); const raf = new Map(), timers = new Map();
  performance.now = () => now; Date.now = () => base + now; window.requestAnimationFrame = (f) => { raf.set(++id, f); return id; }; window.cancelAnimationFrame = (i) => { raf.delete(i); };
  const add = (f, ms, a, every) => { timers.set(++id, { at: now + Math.max(0, +ms || 0), f, a, every }); return id; }; window.setTimeout = (f, ms, ...a) => add(f, ms, a, 0); window.setInterval = (f, ms, ...a) => add(f, ms, a, Math.max(1, +ms || 1)); window.clearTimeout = window.clearInterval = (i) => { timers.delete(i); };
  const tick = (dt) => {
    now += dt; for (const [i, t] of [...timers].sort((a, b) => a[1].at - b[1].at)) if (t.at <= now && timers.has(i)) { if (t.every) t.at += t.every; else timers.delete(i); try { t.f(...t.a); } catch (e) { console.error(e); } }
    const l = [...raf.values()]; raf.clear(); for (const f of l) f(now);
    for (const a of document.getAnimations()) { if (a.__t0 === undefined) { a.__t0 = now - dt; try { a.pause(); } catch { /* gone */ } } const e = a.effect?.getComputedTiming().endTime ?? 0, c = now - a.__t0; try { if (c >= e) a.finish(); else a.currentTime = c; } catch { /* gone */ } }
  };
  let free = real.set(() => { const t = real.perf(); tick(Math.min(60, t - (tick.last ?? t - 16))); tick.last = t; }, 16); window.__clock = { hold() { real.clear(free); free = 0; }, tick, get now() { return now; } };
};
const b = await pw.chromium.launch();
for (const s of shots) {
  const dir = path.join(out, s.name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const c = await b.newContext({ viewport: { width: W, height: H } }); const p = await c.newPage(); await p.addInitScript(clock);
  p.on('pageerror', (e) => console.log('[pageerror]', e.stack?.slice(0, 400))); p.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text().slice(0, 300)); });
  await p.goto(`${process.env.BASE ?? 'http://127.0.0.1:5174'}/${s.query ?? ''}`, { waitUntil: 'load' }); await p.waitForFunction('window.__ready === true', null, { timeout: 60000 }); if (s.css) await p.addStyleTag({ content: s.css });
  if (s.before) await p.evaluate(s.before); if (s.wait) { const t = Date.now(); while (!(await p.evaluate(s.wait)) && Date.now() - t < 60000) await p.waitForTimeout(60); }
  await p.evaluate(() => { window.__clock.hold(); const g = window.game; Object.defineProperty(g, 'slow', { get: () => 0, set() {} }); g.stage.quality = 1; g.stage.fit(); const S = g.snd, t0 = window.__clock.now, log = (window.__sound = []); const put = (k, ...a) => log.push([+((window.__clock.now - t0) / 1000).toFixed(3), k, ...a]);     S.sfx = (n, x = {}) => put('sfx', n, x); S.hum = (n, x = {}) => put('hum', n, x); S.note = (i, v = 1) => put('note', i, v); S.music = (n, l, f = 1.6) => put('music', n, l ?? null, f); S.ambience = (n, l, f = 2) => put('amb', n, l ?? null, f); S.layer = (n, v, q = 1.2, slot = 'music') => put('layer', n, v, q, slot); S.muffle = (k, q = 0.3) => put('muffle', k, q); S.duck = (v, q) => put('duck', v, q); put('music', g.track, g.levels(), 0.01); });
  const at = (x, y) => p.evaluate(([x, y]) => { const e = window.game.stage.canvas.getBoundingClientRect(); return [e.left + (x / 1920) * e.width, e.top + (y / 1080) * e.height]; }, [x, y]);
  const todo = [...(s.at ?? [])].sort((a, b2) => a[0] - b2[0]); let mouse = { x: 1500, y: 900 }, glide = null; const n = Math.round(s.secs * fps), t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const t = i / fps;
    while (todo.length && todo[0][0] <= t) { const a = todo.shift()[1], [k, ...r] = a.split(':'), v = r.join(':').split(',').map(Number);
      if (k === 'move') glide = { from: { ...mouse }, to: { x: v[0], y: v[1] }, t, secs: v[2] ?? 0.4 }; else if (k === 'press') { const [x, y] = await at(v[0], v[1]); mouse = { x: v[0], y: v[1] }; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); } else if (k === 'pick') await p.evaluate((q) => document.querySelectorAll('.choice')[q]?.click(), v[0]); else if (k === 'tap') await p.evaluate(() => window.game.ui.tap()); else await p.evaluate(a); }
    if (glide) { const k = Math.min(1, (t - glide.t) / glide.secs), e = k * k * (3 - 2 * k); mouse = { x: glide.from.x + (glide.to.x - glide.from.x) * e, y: glide.from.y + (glide.to.y - glide.from.y) * e }; const [x, y] = await at(mouse.x, mouse.y); await p.mouse.move(x, y); if (k >= 1) glide = null; }
    await p.evaluate((dt) => window.__clock.tick(dt), 1000 / fps); await p.screenshot({ path: path.join(dir, String(i + 1).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: +o.q });
  }
  fs.writeFileSync(path.join(dir, 'sound.json'), JSON.stringify(await p.evaluate(() => window.__sound))); console.log(`${s.name}: ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`); await c.close();
}
await b.close();
