// Plays one scene of the scripts by itself and photographs it, so that you see at once what a stage direction does:
//   BASE=http://127.0.0.1:<port> node tools/stage.mjs "<address>" <outdir> "<beats>" [at="text@900,2600|other text@1500"] [pick="Hold|No"] [size=1280x720] [settle=450] [secs=85] [speed=2] [pre="js"]
// <address>  where the story starts, for the room around the scene: "?jump=5&hand=2&seed=5&fast=1", with &again for the second week and &lang=es for Spanish. hand=1 and more: what a saved run knows by then is there (the curtain, the open window, the house rules).
// <beats>    JavaScript that gives a list of beats. N holds everything that the scripts export: "N.night5.leave", "N.night3.before[1]", "N.night5.enter.slice(4, 9)", or a list of your own: "[{ fx: 'city' }, { tell: { en: 'Look.', es: 'Mira.' } }]".
// at         without it every line becomes a picture when it has been read. With it only these lines, that many milliseconds after they have appeared (software rendering is slow: 1000 ms here are 300 to 500 in the game).
// pick       words of the answers to take. Otherwise the first one.   pre = runs before the scene, with g, w (world), L (Lumi) and N: pre="w.candle = 1".
// One picture takes 2 to 5 seconds. It needs the server for work (npx vite), not the built game.
import { createRequire } from 'node:module'; import fs from 'node:fs';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const [address, out, beats, ...rest] = process.argv.slice(2), o = { size: '1280x720', settle: 450, secs: 85, speed: 2, at: '', pick: '', pre: '' }; for (const r of rest) { const i = r.indexOf('='); o[r.slice(0, i)] = r.slice(i + 1); }
if (!beats) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).join('\n')); process.exit(1); }
const [width, height] = o.size.split('x').map(Number), t0 = Date.now(), left = () => o.secs * 1000 - (Date.now() - t0), stops = o.at ? o.at.split('|').map((s) => { const i = s.lastIndexOf('@'); return i < 0 ? { text: s, ms: [1400] } : { text: s.slice(0, i), ms: s.slice(i + 1).split(',').map(Number) }; }) : null;
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); let n = 0, errors = 0; const oops = (what) => { errors++; console.log(what.slice(0, 400)); };
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width, height } }); p.on('pageerror', (e) => oops(`[pageerror] ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') oops(`[console] ${m.text()}`); });
const shot = async (text) => { n++; const name = `${String(n).padStart(3, '0')}.jpg`; await p.screenshot({ path: `${out}/${name}`, type: 'jpeg', quality: 84 }); console.log(name, text); };
try {
  await p.goto(`${process.env.BASE ?? 'http://127.0.0.1:5174'}/${address}`); await p.waitForFunction('window.__ready === true', null, { timeout: 60000 });
  // The night has to be there with its room, its lamps and its week. From its first line on the scene takes over.
  await p.evaluate(() => new Promise((done) => { const g = window.game, u = g.ui, look = () => { if (g.run && !g.world.black && (Object.values(u.lines).some((l) => l.on) || u.choosing)) { g.ticks.delete(look); done(); } else { u.fast = true; g.dir.speed = 6; } }; g.ticks.add(look); }));
  await p.evaluate(async ([beats, pre]) => {
    const g = window.game, { play } = await import('/src/scenes/play.ts'), { dress, options } = await import('/src/scenes/night.ts'), { usual } = await import('/src/scenes/stagehand.ts'), N = {}, hand = g.run.hand;
    for (const f of ['night0', 'night1', 'night2', 'night3', 'night4', 'night5', 'night6', 'night7', 'dares', 'relight', 'endings', 'presents']) { try { Object.assign(N, await import(`/src/content/${f}.ts`)); } catch { /* the demo has only some of them */ } }
    window.__over = false; g.flow(async () => {
      const w = g.world, L = w.lumi; dress(g, !hand); const kept = hand > 0 ? usual(g.run, hand) : undefined; if (kept) w.restore(kept); w.outside = false; L.pose({ body: 'sit', eyes: 'calm', mouth: (g.run.night === 5 && hand === 1) || (g.run.night === 6 && hand > 1) ? 'none' : 'smile', ant: 'calm', wings: 'calm' }); L.snap(); w.black = false; g.gfx.post.fade = 0; w.cut(); g.ui.hush();
      const js = (code, ...names) => new Function(...names, code); if (pre) await js(`return (async () => { ${pre} })()`, 'g', 'w', 'L', 'N')(g, w, L, N);
      // The paintings of her hands come one after the other. In the game they have long been there by now.
      const list = js(`return ${beats}`, 'N', 'g')(N, g), all = JSON.stringify(list), late = () => Object.keys(L.rig.gestures ?? {}).some((k) => !L.gestures[k] && (all.includes(`"hands":"${k}"`) || (k === 'hold' && all.includes('"item":')))); for (let i = 0; i < 200 && late(); i++) await new Promise((r) => setTimeout(r, 100));
      await play(g, list, options(g)); window.__over = true; await new Promise(() => {});
    });
  }, [beats, o.pre]);
  // The hand of a reader. __want = this line is there now, and it waits for its picture.
  await p.evaluate(([texts, pick, speed]) => {
    const g = window.game, u = g.ui, flat = (s) => s.replace(/\s+/g, ' ').trim(); let was = null, since = 0, next = 0; window.__want = null;
    g.ticks.add(() => {
      if (window.__want) return; const on = Object.values(u.lines).filter((l) => l.on), text = flat(on.map((l) => l.el.textContent).join(' / '));
      if (texts) { if (texts[next] !== undefined && text.replace(/ /g, '').includes(texts[next].replace(/\s+/g, ''))) { next++; u.fast = false; g.dir.speed = 1; window.__want = text; return; } u.fast = true; g.dir.speed = 6; } else { u.fast = false; g.dir.speed = speed; }
      if (u.choosing && !u.waiting) { const c = [...document.querySelectorAll('.choice:not([disabled])')]; (c.find((x) => pick.some((y) => x.textContent.includes(y))) ?? c[0])?.click(); return; }
      if (!u.waiting || (!texts && on.some((l) => l.typing))) return; if (texts) { if (++since > 2) { since = 0; u.tap(); } return; } if (was !== text) { was = text; since = 0; window.__want = text || '(a silence)'; } else if (++since > 6) { since = 0; u.tap(); }
    });
  }, [stops?.map((s) => s.text) ?? null, o.pick ? o.pick.split('|') : [], Number(o.speed)]);
  for (let i = 0; left() > 0;) {
    const got = await p.evaluate(() => window.__want ?? (window.__over ? 0 : null)); if (got === 0) break; if (!got) { await p.waitForTimeout(60); continue; } const s = Date.now();
    for (const ms of stops ? stops[i].ms : [Number(o.settle)]) { const wait = ms - (Date.now() - s); if (wait > 0) await p.waitForTimeout(wait); await shot(stops ? `${ms} ms  ${got}` : got); }
    if (stops && ++i >= stops.length) break; await p.evaluate(() => { window.__want = null; window.game.ui.tap(); });
  }
  const e = await p.evaluate(() => window.__error); if (e) oops(`[flow error] ${e}`); console.log(`${n} pictures, ${errors} errors, ${((Date.now() - t0) / 1000).toFixed(0)} s, ${(await p.evaluate(() => window.__over)) ? 'the scene is over' : left() > 0 ? 'stopped after the last text' : 'time is up before the end'}`);
} finally { await b.close(); }
process.exit(errors ? 1 : 0);
