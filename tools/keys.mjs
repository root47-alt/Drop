// Plays the table once with the keyboard and once with a pad, and says which key does not do what it promises. The robot never presses a key, so it cannot find this.
// BASE=http://127.0.0.1:5174 node tools/keys.mjs
import { createRequire } from 'node:module';
import { clock } from './clock.mjs';
const require = createRequire(import.meta.url); const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const base = process.env.BASE ?? 'http://127.0.0.1:5173', b = await chromium.launch({ args: ['--mute-audio'] }), CODE = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', ok: 'Enter', back: 'Escape', light: 'KeyF', trick: 'KeyE', note: 'KeyN' }; let bad = 0, n = 0;
/** Everything the papers would explain is known already, and there is something in the pockets and on the wall. */
const known = () => { const g = window.game; g.data.taught.push(...['kept', ...'last light trick parts body mouth safe heavy allIn pale paint hold learns home antennae mix dust moved bare lift'.split(' ').map((k) => `t.${k}`)]); g.run.tricks = ['photo', 'letter', 'sugar']; g.run.rules = ['bow']; };

for (const by of ['keyboard', 'pad']) {
  const c = await b.newContext({ viewport: { width: 640, height: 360 } }); let p; const errors = [];
  const open = async (q) => { await p?.close(); p = await c.newPage(); p.on('pageerror', (e) => errors.push(String(e).slice(0, 300))); await p.addInitScript(clock); await p.goto(`${base}/?${q}`); await p.waitForFunction('window.__ready === true', null, { timeout: 60000 }); await p.evaluate(() => { window.__clock.hold(); window.game.world.draw = () => {}; }); await p.evaluate(known); };
  const run = (ms) => p.evaluate(async (ms) => { for (let t = 0; t < ms; t += 16) { window.__clock.tick(16); await new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = () => r(0); m.port2.postMessage(0); }); } }, ms);
  const down = (k) => (by === 'pad' ? p.evaluate((k) => window.game.input.feed('test', [k]), k) : p.keyboard.down(CODE[k])), up = (k) => (by === 'pad' ? p.evaluate(() => window.game.input.feed('test', [])) : p.keyboard.up(CODE[k])), press = async (k, ms = 64, rest = 220) => { await down(k); await run(ms); await up(k); await run(rest); };
  const ask = (js) => p.evaluate(`(()=>{const g=window.game,D=window.__duel,w=g.world;return ${js}})()`), check = (what, ok) => { n++; if (!ok) { bad++; console.log(`  ! ${by}: ${what}`); } };
  /** Lets the game run fast until something is true. Lines are clicked away, the first answer is taken, and harmless cards are drawn. */
  const till = async (js) => { const ok = await p.evaluate(async (js) => { const g = window.game, test = new Function('g', 'D', 'w', `return ${js}`); for (let i = 0; i < 9000; i++) { if (test(g, window.__duel, g.world)) { g.ui.fast = false; g.dir.speed = 1; return true; } g.ui.fast = true; g.dir.speed = 6; if (g.ui.choosing) document.querySelector('.choice:not([disabled])')?.click(); if (i % 6 === 0 && document.querySelector('.lipbar')) { g.input.press('right'); g.input.press('ok'); } if (i % 8 === 7 && g.spot === 'draw') { const w = g.world, odd = window.__duel.s.lumi.find((c) => c.sym === 'blackout')?.id, [x, y] = w.cardSpot(w.hers.find((c) => c !== odd) ?? w.hers[0]); g.input.tap({ x, y }); } window.__clock.tick(40); await new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = () => r(0); m.port2.postMessage(0); }); } return false; }, js); check(`never came: ${js}`, ok); await run(700); };
  const at = () => ask('w.hers.indexOf(D.sel)'), tip = () => ask(`!!document.querySelector('.tip:not(.off)')`), lit = () => ask('w.bulbs.filter((x) => x.on).length');

  // Her cards.
  await open('jump=3&hand=1&seed=5'); await till(`g.spot === 'draw'`); await press('right'); const first = await at(); check('the first arrow chooses a card', first >= 0); await press('right'); check('right goes one card on', (await at()) === (first + 1) % (await ask('w.hers.length')));
  await press('left'); await press('left'); if (first === 0) check('left of the first card is the last one', (await at()) === (await ask('w.hers.length - 1')));
  await press('trick'); check('the trick key opens a trick', await tip()); await press('right'); check('right shows the next trick', await ask('D.hud.trickAt === 1')); await press('back'); check('back closes it', !(await tip()) && !(await ask('g.paused')));
  await press('note'); check('the note key shows the house rule', await tip()); await press('note'); check('and hides it again', !(await tip()));
  const lamps = await lit(); await press('light', 160); check('a short press gives no light away', (await lit()) === lamps); await press('light', 900, 900); check('holding the light key gives her one light', (await lit()) === lamps - 1); await run(2500);
  for (let i = 0; i < 12 && !(await ask(`D.s.lumi.find((c) => c.id === D.sel)?.sym === 'blackout'`)); i++) await press('right'); const had = await ask('w.hers.length'); await press('ok', 64, 900); check('OK takes the chosen card', (await ask('w.hers.length')) === had - 1);
  // Your cards.
  await till(`g.spot === 'offer'`); await press('right'); check('an arrow chooses a card of yours', await ask('w.hoverYou >= 0')); await press('ok'); check('OK lifts it', await ask('w.liftedYou >= 0')); const place = await ask('w.you.indexOf(w.liftedYou)'); await press(place ? 'left' : 'right'); check('a lifted card moves', (await ask('w.you.indexOf(w.liftedYou)')) !== place);
  await press('up'); await press('ok', 64, 700); check('up and OK let her pick', await ask(`g.spot !== 'offer'`));
  // "Is it this one?"
  await open('jump=4&hand=2&seed=9'); await till(`g.spot === 'draw'`); for (let i = 0; i < 12 && !(await ask(`D.s.lumi.find((c) => c.id === D.sel)?.sym === 'blackout'`)); i++) await press('right'); await press('ok'); await till(`g.spot === 'offer'`); await press('right'); check('two answers, and the second one is chosen', await ask(`document.querySelectorAll('.choice')[1]?.classList.contains('sel')`)); await press('ok', 64, 700); check('OK answers her', await ask(`g.spot !== 'offer'`));
  // The last night.
  await open('jump=7&hand=0&seed=5'); await till(`g.spot === 'lights'`); const all = await lit(); await press('light', 900, 700); check('night 7: holding the light key puts one light out', (await lit()) === all - 1); await press('right'); await press('ok', 64, 900); check('night 7: OK takes the chosen card', await ask(`g.spot !== 'lights'`));
  if (errors.length) { bad++; console.log(`  ! ${by}:`, errors.slice(0, 4).join('\n    ')); } await c.close();
}
await b.close(); console.log(`keys: ${n - bad} of ${n} right`); process.exit(bad ? 1 : 0);
