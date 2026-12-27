/**
 * Plays the finished program from outside, as a player and as an accident would, and says what works.
 *
 *   npm run check:desktop                                       the package for this computer in release/
 *   node electron/check.mjs <folder> pictures=<folder>          another one, and keeps pictures to look at
 *   node electron/check.mjs only=start,pads                     only some of the checks
 *   node electron/check.mjs dev                                 without a package: dist/ and electron/ as they are (npm run build first)
 *   node electron/check.mjs demo                                the free demo (npm run pack:demo or pack:demo:linux first)
 *
 * It needs a package to try out (`npm run pack:win` or `pack:linux`): the one for Steam has no door for a test. The saves go into a folder
 * of their own, real ones are never touched. On Linux without a screen:  xvfb-run -a -s "-screen 0 1920x1080x24" npm run check:desktop
 * (and a window manager such as openbox, or the checks for full screen and pads are left out).
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import { createServer } from 'node:net';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { config as names } from './names.mjs';

const require = createRequire(import.meta.url), args = process.argv.slice(2), demo = args.includes('demo'), config = names(false, demo), opt = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => a.split(/=(.*)/s)));
const linux = process.platform === 'linux', dev = args.includes('dev'), folder = path.resolve(args.find((a) => !a.includes('=') && a !== 'dev' && a !== 'demo') ?? path.join(import.meta.dirname, '../release', `${config.exe}-${process.platform}-${process.arch}`));
const exe = dev ? require('electron') : process.platform === 'darwin' ? path.join(folder, `${config.exe}.app/Contents/MacOS/${config.exe}`) : path.join(folder, config.exe + (process.platform === 'win32' ? '.exe' : ''));
const first = [...(dev ? [path.join(import.meta.dirname, '..')] : []), ...(linux ? ['--no-sandbox', '--ozone-platform=x11'] : [])]; // these two only matter without a real screen
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'mgb-check-')), only = opt.only?.split(','); if (opt.pictures) fs.mkdirSync(opt.pictures, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const until = async (what, f, ms = 40000) => { const end = Date.now() + ms; for (;;) { const x = await f(); if (x) return x; if (Date.now() > end) throw new Error(`waited ${ms / 1000} s in vain for ${what}`); await sleep(50); } };
const freePort = () => new Promise((r) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });

let bad = 0; const say = (ok, what, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok   ' : 'FAIL '} ${what}${more === '' ? '' : `   (${more})`}`); };
const running = new Set(), CODES = { Enter: 13, Escape: 27, F1: 112, F2: 113, F3: 114, F6: 117, F7: 118, F8: 119, F9: 120, F11: 122, F12: 123, PageUp: 33, PageDown: 34, End: 35, Home: 36, ArrowRight: 39, ArrowDown: 40, Equal: 187, KeyR: 82 };

/** A folder for one player. */
const player = (name) => { const root = path.join(work, name, config.studioFolder, config.gameFolder); return { env: { MGB_DATA: path.join(work, name) }, root, log: () => read(path.join(root, 'game.log')), at: (...f) => path.join(root, ...f) }; };
/** Starts the program and holds on to its page. `more` are extra variables, `extra` extra arguments. */
async function launch(who, more = {}, extra = []) {
  const port = await freePort(), born = Date.now(), child = spawn(exe, [...first, `--remote-debugging-port=${port}`, ...extra], { env: { ...process.env, ...who.env, ...more }, stdio: 'ignore' });
  const p = { child, code: null }; running.add(p); p.over = new Promise((r) => child.once('exit', (c, s) => { p.code = c ?? s; running.delete(p); r(p.code); }));
  const target = await until('the window', async () => { if (p.code !== null) throw new Error(`the program ended with ${p.code}\n${who.log()}`); try { return (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page' && t.url.startsWith('game:')); } catch { return null; } });
  const ws = new WebSocket(target.webSocketDebuggerUrl), calls = new Map(); let n = 0; await new Promise((r, x) => { ws.onopen = r; ws.onerror = () => x(new Error('no connection to the page')); });
  ws.onmessage = (m) => { const d = JSON.parse(m.data), c = calls.get(d.id); if (!c) return; calls.delete(d.id); if (d.error) c[1](new Error(d.error.message)); else c[0](d.result); }; ws.onclose = () => { for (const c of calls.values()) c[1](new Error('the page is gone')); calls.clear(); };
  p.ask = (method, params = {}) => new Promise((r, x) => { if (ws.readyState !== 1) { x(new Error('the page is gone')); return; } calls.set(++n, [r, x]); ws.send(JSON.stringify({ id: n, method, params })); });
  p.run = async (expression) => { const r = await p.ask('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  // With a "native" code the key takes the whole way, through the window and then to the page, like a real one. Two frames later the game has seen it.
  const key = (type) => (code, modifiers = 0) => p.ask('Input.dispatchKeyEvent', { type, code, key: { Equal: '=', KeyR: 'r' }[code] ?? code, windowsVirtualKeyCode: CODES[code], nativeVirtualKeyCode: CODES[code], modifiers }), frames = (p.frames = () => p.run('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))'));
  p.press = async (code, modifiers = 0) => { await key('rawKeyDown')(code, modifiers); await frames(); await key('keyUp')(code, modifiers); await frames(); };
  p.shot = async (name) => { if (!opt.pictures) return; const { data } = await p.ask('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(opt.pictures, `${name}.png`), Buffer.from(data, 'base64')); };
  p.ready = () => until('the game', async () => { try { return await p.run('window.__ready === true && !!window.game'); } catch { return false; } }); p.quit = async (ms = 6000) => { p.run('shell.quit()').catch(() => {}); return Promise.race([p.over, sleep(ms).then(() => 'still running')]); };
  await p.ready(); p.took = Date.now() - born; return p;
}
const steam = (o) => ({ MGB_FAKE_STEAM: JSON.stringify({ user: '76561190000000001', ...o }) }), pageErrors = (who) => who.log().split('\n').filter((l) => / page error /.test(l));
/** Starts it knowing that it cannot reach the title: does it say why? A message then waits for somebody to press OK, so it is stopped from here. */
async function refuses(who, word, extra = []) {
  const mark = who.log().length, child = spawn(exe, [...first, ...extra], { env: { ...process.env, ...who.env }, stdio: 'ignore' }), over = new Promise((r) => child.once('exit', r)); let ok = true;
  try { await until(word, () => who.log().slice(mark).includes(word), 30000); } catch { ok = false; } await sleep(400); ok &&= child.exitCode === null; child.kill('SIGKILL'); await over; await sleep(300); return ok;
}
/** Plays with the buttons of a pad (the keys of our Steam Input layout) until `done` says so. */
async function play(p, done, ms = 150000) {
  await until('the next hand', async () => {
    const s = await p.run(`(${done}) ? { done: 1 } : { spot: game.spot, wait: !!game.ui.waiting, pick: !!game.ui.choosing, error: window.__error }`); if (s.error) throw new Error(s.error); if (s.done) return true;
    if (s.spot === 'draw' || s.spot === 'lights') { await p.press(Math.random() < 0.5 ? 'Home' : 'End'); await p.press('F1'); } else if (s.spot === 'offer') { await p.press('PageUp'); await p.press('F1'); } else await p.press('F1'); return false;
  }, ms);
}

const checks = {
  async start(me) {
    const p = await launch(me, steam({ language: 'latam', deck: false, name: 'Robin' })); const inside = Number(/ready after (\d+) ms/.exec(me.log())?.[1]);
    say(!(await p.run('window.__error ?? ""')) && !pageErrors(me).length, 'starts without errors', `${p.took} ms from the click to the title, ${inside} ms by its own clock`); for (const l of pageErrors(me)) console.log(l);
    say((await p.run('document.documentElement.lang')) === 'es', 'very first start: Steam speaks Latin American Spanish, the game too');
    const s = await p.run('({ version: shell.version, steam: shell.steam, deck: shell.deck, language: shell.language, name: shell.name })'); say(s.steam === !demo && s.version === require('../package.json').version && s.language === 'latam' && s.name === 'Robin', 'window.shell answers', JSON.stringify(s));
    say((await p.run('game.snd.ctx?.state')) === 'running', 'sound runs before the first button'); await p.press('F1'); await sleep(900); await p.shot('start');
    const doors = await p.run(`(async () => ({ node: typeof require + typeof process + typeof module, net: await fetch('https://example.com/').then(() => 'open', () => 'shut'), file: await fetch('file:///etc/hosts').then(() => 'open', () => 'shut'), out: await fetch('game://app/../electron/main.cjs').then((r) => r.status), win: String(window.open('https://example.invalid/')) }))()`).catch((e) => ({ e: String(e) }));
    say(doors.node === 'undefinedundefinedundefined' && doors.net === 'shut' && doors.file === 'shut' && doors.out !== 200, 'the page reaches neither Node nor files nor the internet', JSON.stringify(doors));
    const before = await p.run('devicePixelRatio + "/" + innerWidth'); await p.press('Equal', 2); await p.press('Equal', 2); await p.press('KeyR', 2); await p.press('F12'); await sleep(400);
    say((await p.run('devicePixelRatio + "/" + innerWidth')) === before && (await p.run('window.__ready')) === true && !(await p.run('(() => { const e = new MouseEvent("contextmenu", { cancelable: true, bubbles: true }); return document.body.dispatchEvent(e); })()')), 'no zoom, no reload with Ctrl+R, no menu under the right button');
    const t = Date.now(); say((await p.quit()) === 0, 'closes by itself', `${Date.now() - t} ms`);
  },
  async saves(me) {
    // The first hand of a night, played with the buttons of a pad only. The week has to be saved after it: in the middle of the night, not only at its end.
    let p = await launch(me, steam({ language: 'latam' })); await p.run(`location.href = 'game://app/index.html?jump=2&hand=0&seed=5&fast=1'`).catch(() => {}); await sleep(300); await p.ready();
    await play(p, 'game.spot === "draw"'); await p.press('End'); await sleep(500); const hint = await p.run('({ pad: document.documentElement.dataset.pad, keys: [...document.querySelectorAll(".keys kbd[data-b]")].map((k) => getComputedStyle(k, "::before").content).join() })'); say(hint.pad === 'xbox' && hint.keys.includes('A'), 'the hints show the buttons of a pad', JSON.stringify(hint)); await p.shot('pad-hints');
    const hand = await p.run('game.run.hand'); await play(p, `!!game.data.run && (game.data.run.hand > ${hand} || game.data.run.night !== 2)`); const run = await p.run('JSON.stringify(game.data.run)'), at = JSON.parse(run); say(at.night === 2 && at.hand === hand + 1, 'a hand can be played with the pad alone, and the night is saved after it', `night ${at.night}, hand ${at.hand}`);
    // Saved and closed in the same moment, like Alt+F4 right after a hand.
    await sleep(200); void p.run('(() => { for (let i = 0; i < 20; i++) { game.data.name = "mark" + i; game.store(); } shell.quit(); })()').catch(() => {}); const code = await Promise.race([p.over, sleep(6000).then(() => 'still running')]), file = me.at('saves/76561190000000001/save.json'), kept = JSON.parse(read(file) || '{}');
    say(code === 0 && kept.name === 'mark19' && JSON.stringify(kept.run) === run && fs.existsSync(`${file}.bak`), 'closed in the same moment: the last of twenty saves is on the disk, the one before it as .bak');
    // The next day.
    p = await launch(me, steam({ language: 'english' })); const day = await p.run('({ lang: document.documentElement.lang, run: JSON.stringify(game.data.run), go: !!document.querySelector("[data-go=continue]") })');
    say(day.run === run, 'started again: the week is where it was'); say(day.lang === 'es', 'and the language is the one from the save, not the one of Steam');
    if (day.go) { await sleep(1500); await p.press('PageUp'); await p.run('document.querySelector("[data-go=continue]").click()'); const r = JSON.parse(run); await until('the night to go on', () => p.run(`!!game.run && game.run.night === ${r.night} && game.run.hand === ${r.hand} && !document.querySelector("[data-go=continue]")`), 20000); say(true, '"Continue" goes on in the middle of the night'); } else console.log('--    the title of this build has no "Continue" yet');
    // The power goes out a moment after a save.
    await p.run('(() => { game.data.name = "dark"; game.store(); })()'); await sleep(150); p.child.kill('SIGKILL'); await p.over; await sleep(300); say(JSON.parse(read(file)).name === 'dark', 'killed 150 ms after a save: the save is there');
    // A broken file.
    const whole = read(file), last = JSON.stringify(JSON.parse(whole).run); fs.copyFileSync(file, `${file}.bak`); fs.writeFileSync(file, whole.slice(0, whole.length >> 1)); p = await launch(me, steam({ language: 'english' }));
    say((await p.run('JSON.stringify(game.data.run)')) === last && fs.existsSync(`${file}.broken`), 'broken save file: the copy before it is used, and the broken one is kept'); say(!pageErrors(me).length, 'no errors in the log');
    await p.quit(); fs.writeFileSync(file, 'x'); fs.writeFileSync(`${file}.bak`, ''); p = await launch(me, steam({ language: 'english' })); say((await p.run('game.data.run')) === null && !(await p.run('window.__error ?? ""')), 'both files broken: a fresh start, not a black window'); await p.quit();
  },
  async accidents(me) {
    const p = await launch(me); await p.run('(() => { game.data.name = "before"; game.store(); })()');
    const t = Date.now(), two = spawn(exe, first, { env: { ...process.env, ...me.env }, stdio: 'ignore' }), end = await Promise.race([new Promise((r) => two.once('exit', r)), sleep(15000).then(() => 'still running')]);
    await sleep(200); say(end === 0 && /second start: showing the window/.test(me.log()) && p.code === null, 'a second start shows the window of the first and goes', `${Date.now() - t} ms`); if (two.exitCode === null) two.kill('SIGKILL');
    p.ask('Page.crash').catch(() => {}); await until('the crash', () => / page gone /.test(me.log()), 10000); await sleep(400); await p.ready(); say((await p.run('game.data.name')) === 'before' && p.code === null, 'the page crashes: it starts again by itself, with the save'); await p.shot('after-crash'); await p.quit();
  },
  async trouble(me) {
    // The disk refuses: a folder stands where the new file wants to go. The player has to hear of it while playing, not only when closing.
    const file = me.at('saves/local/save.json'), name = () => JSON.parse(read(file) || '{}').name; let p = await launch(me); await p.run('(() => { game.data.name = "one"; game.store(); })()'); await sleep(300); fs.mkdirSync(`${file}.tmp`);
    await p.run('(() => { game.data.name = "two"; game.store(); })()'); await until('the notice', () => p.run('!!document.querySelector(".toast")'), 20000); await sleep(200); await p.shot('trouble'); say(name() === 'one', 'the disk refuses the save: a notice in the game, and the save before it is whole');
    fs.rmdirSync(`${file}.tmp`); await until('the save', () => name() === 'two', 9000); say(true, 'and when the disk gives in, the save arrives by itself'); await p.quit();
    // The save is there, but nobody can open it (a virus scanner holds it). A folder in its place does the same. An empty week would be written over the real one.
    fs.rmSync(`${file}.bak`, { force: true }); fs.renameSync(file, `${file}.real`); fs.mkdirSync(file); say((await refuses(me, 'fatal the save cannot be opened')) && fs.statSync(file).isDirectory(), 'a save that cannot be opened: a message, not an empty week'); fs.rmdirSync(file); fs.renameSync(`${file}.real`, file);
    // No 3D at all: a message instead of a black window, and the next start is a careful one.
    say(await refuses(me, 'fatal no picture', ['--disable-gpu', '--disable-software-rasterizer']), 'a computer without 3D: a message, not a black window'); const mark = me.log().length; p = await launch(me);
    say(/"careful":true/.test(me.log().slice(mark)) && (await p.run('game.data.name')) === 'two', 'the start after that is a careful one, with the save'); await p.quit();
    // The graphics took the program down before the first picture, without a word: one careful start, then the usual one again.
    fs.writeFileSync(me.at('settings.json'), JSON.stringify({ full: false, account: null, starts: 1, careful: '' })); const care = []; for (let i = 0; i < 2; i++) { const from = me.log().length; p = await launch(me); care.push(/"careful":(true|false)/.exec(me.log().slice(from))?.[1]); await p.quit(); }
    say(care.join() === 'true,false', 'after a start that went down: a careful one, and then the usual way again', care.join());
  },
  async other(me) {
    // Two programs and one week: what was played in the demo is there in the full game. And the demo tells Steam nothing of achievements, because it has none there.
    const p = await launch(me, steam({ language: 'english' })); if (demo) {
      await p.run('(() => { game.unlock("first-win"); game.store(); })()'); await sleep(1500); say(!/steam: achievement/.test(me.log()) && (await p.run('shell.steam')) === false, 'the demo keeps its achievements to itself, and the game shows them'); say(/MothGirlBlackoutDemo|Demo/.test(me.root), 'and its saves lie in a folder of their own', path.basename(me.root)); await p.quit(); return;
    }
    say((await p.run('game.data.name')) === '', 'without a demo: a new week'); await p.quit(); const you = player('after-demo'), there = path.join(you.root, '..', config.demoFolder, 'saves/76561190000000001'); fs.mkdirSync(there, { recursive: true }); fs.writeFileSync(path.join(there, 'save.json'), JSON.stringify({ v: 1, name: 'Robin', done: ['first-win'] }));
    const q = await launch(you, steam({ language: 'english' })); say((await q.run('game.data.name')) === 'Robin', 'the first start after the demo: the week from there is here'); await until('the achievement', () => /steam: achievement/.test(you.log()), 20000); say(true, 'and Steam hears what was reached in it'); await q.quit();
  },
  async steam(me) {
    if (demo) { console.log('--    left out: the demo has no achievements in Steam'); return; }
    const p = await launch(me, steam({ language: 'german', done: ['FIRST_LIGHT'], busy: 3 })); say((await p.run('document.documentElement.lang')) === 'en', 'a language the game does not speak: English');
    const { achievements } = await import('../src/content/achievements.ts'), [a, b] = achievements; await p.run(`(() => { game.unlock(${JSON.stringify(a.id)}); game.store(); })()`); await until('the achievement', () => me.log().includes(`steam: achievement ${config.achievement(a.id)}`), 20000); say(true, 'an achievement reaches Steam, also when Steam is slow', config.achievement(a.id)); await p.quit();
    const file = me.at('saves/76561190000000001/save.json'), d = JSON.parse(read(file)); d.done = [a.id, b.id]; fs.writeFileSync(file, JSON.stringify(d)); const mark = me.log().length; const q = await launch(me, steam({ language: 'english', done: [config.achievement(a.id)] })); await until('the missing one', () => me.log().slice(mark).includes(`steam: achievement ${config.achievement(b.id)}`), 20000); await sleep(300);
    say(!me.log().slice(mark).includes(`steam: achievement ${config.achievement(a.id)}`), 'after the start only what Steam does not have is sent again', config.achievement(b.id)); await q.quit();
    const r = await launch(me, {}, ['--no-steam']); say((await r.run('shell.steam')) === false && (await r.run('game.data.done.length')) === 2, 'a day without Steam: same saves, no achievements, no error'); await r.quit();
    if (fs.existsSync(path.join(import.meta.dirname, '../src/content/lang/zh.ts'))) { const z = await launch(player('letters'), steam({ language: 'schinese' })), got = await z.run('({ lang: document.documentElement.lang, fonts: [...document.fonts].filter((f) => / ZH\\W*$/.test(f.family)).map((f) => f.status) })'); say(got.lang === 'zh-Hans' && got.fonts.length > 3 && got.fonts.every((x) => x === 'loaded'), 'Steam speaks Chinese: the game too, and its letters are in the package', JSON.stringify(got)); await z.shot('chinese'); await z.quit(); }
  },
  async pictures(me) {
    // A picture that the player keeps, and the way out through the title. On Linux another home and a pretend xdg-open say where it went. Elsewhere it would land among somebody's own pictures.
    if (demo) { console.log('--    left out: the album of the demo is empty'); return; } if (!linux) { console.log('--    left out: it would put a picture among your own'); return; }
    const home = path.join(work, 'home'), bin = path.join(work, 'bin'), opened = path.join(work, 'opened.txt'), kept = () => fs.readdirSync(home, { recursive: true }).filter((f) => f.endsWith('.png')), one = '.tm-bigend [data-go=save]'; fs.mkdirSync(home); fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, 'xdg-open'), `#!/bin/sh\necho "$@" >> '${opened}'\n`, { mode: 0o755 });
    fs.mkdirSync(me.at('saves/local'), { recursive: true }); fs.writeFileSync(me.at('saves/local/save.json'), JSON.stringify({ v: 1, endings: ['goodnight', 'lightsout'] })); const p = await launch(me, { HOME: home, XDG_CONFIG_HOME: path.join(home, '.config'), PATH: `${bin}:${process.env.PATH}` }), push = (s) => p.run(`document.querySelector(${JSON.stringify(s)}).click()`), word = (s) => p.run(`document.querySelector(${JSON.stringify(s)})?.textContent ?? ''`);
    await sleep(2500); await push('[data-go=album]'); await sleep(1500); await push('[data-go="ending.lightsout"]'); await sleep(900); const was = await word(one); await push(one); await until('the picture', async () => kept().length > 0 && !(await word(one)).startsWith(was), 30000); say(kept().length === 1 && kept()[0].includes(config.game), 'a kept picture lies in a folder of the game among the pictures', kept()[0]); await p.shot('kept');
    await push(one); await until('the folder', () => read(opened).includes(config.game), 9000); await sleep(300); say(kept().length === 1, 'the next press opens that folder and keeps nothing twice', await word(one));
    for (let i = 0; i < 2; i++) { await p.press('Escape'); await sleep(1200); } for (const k of ['ArrowDown', 'ArrowRight', 'ArrowRight']) { await p.press(k); await sleep(250); } const last = await word('.tm-entry.sel'); await p.press('Enter'); await sleep(1300); const plea = await word('.speech'); await p.press('Enter').catch(() => {});
    say((await Promise.race([p.over, sleep(9000).then(() => 'still running')])) === 0, 'the last entry of the title closes the program, after one word from her', `${last}: ${plea}`);
  },
  async window(me) {
    let p = await launch(me); const full = () => p.run('({ full: shell.isFullscreen(), fills: innerWidth >= screen.width && innerHeight >= screen.height, w: innerWidth, h: innerHeight })'), kept = () => JSON.parse(read(me.at('settings.json'))).full; let s = await full();
    if (!s.fills) console.log(`--    full screen left out: nothing here makes windows big (no window manager?) ${JSON.stringify(s)}`);
    else {
      say(s.full, 'full screen from the first start', `${s.w} x ${s.h}`); await p.press('F11'); await sleep(900); s = await full(); say(!s.full && !s.fills && !kept(), 'F11: a window', `${s.w} x ${s.h}`); await p.shot('window'); await p.quit();
      p = await launch(me); await sleep(300); s = await full(); say(!s.full && !s.fills, 'the next start remembers it'); await p.press('Enter', 1); await sleep(900); s = await full(); say(s.full && s.fills && kept(), 'Alt+Enter: full screen again'); await p.run('(() => { game.data.settings.full = false; game.apply(); })()'); await sleep(900); s = await full(); say(!s.fills && !kept(), 'the switch in the options does the same');
    }
    for (const [w, h] of [[1920, 1080], [1280, 800], [1366, 768], [3440, 1440], [1024, 768]]) {
      await p.ask('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); const k = Math.min(w / 16, h / 9); let r = [], good = false;
      const fits = async () => { r = await p.run('(() => { const r = game.stage.canvas.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()'); return (good = Math.abs(r[2] - k * 16) < 2 && Math.abs(r[3] - k * 9) < 2 && Math.abs(r[0] - (w - r[2]) / 2) < 2 && Math.abs(r[1] - (h - r[3]) / 2) < 2); };
      await until('the new size', fits, 9000).catch(() => {}); await sleep(300); say(good, `${w} x ${h}: the whole picture, black bars around it`, r.map(Math.round).join(' ')); await p.shot(`size-${w}x${h}`);
    }
    await p.quit();
  },
  async pads(me) {
    // A pad that only Windows knows. On Linux a small library plays the part of XInput: it reads what is pressed from a file.
    const lib = path.join(work, 'fake-xinput.so'), pad = path.join(work, 'pad.txt'), hold = (t) => (t === null ? fs.rmSync(pad, { force: true }) : fs.writeFileSync(pad, t)); if (!linux) { const p = await launch(me); await sleep(700); say(/xinput: listening/.test(me.log()), 'Windows answers questions about pads', (/xinput.*/.exec(me.log()) ?? ['no word about it in the log'])[0]); await p.quit(); return; }
    const code = `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nstruct S { unsigned n; unsigned short b; unsigned char lt, rt; short lx, ly, rx, ry; };\nunsigned XInputGetState(unsigned slot, struct S *s) { static unsigned n; unsigned b = 0; int x = 0, y = 0; FILE *f = slot == 2 ? fopen(getenv("MGB_PAD"), "r") : 0; if (!f) return 1167; if (fscanf(f, "%x %d %d", &b, &x, &y) < 3) b = x = y = 0; fclose(f); memset(s, 0, sizeof *s); s->n = ++n; s->b = b; s->lx = x; s->ly = y; return 0; }\n`;
    try { fs.writeFileSync(`${lib}.c`, code); execFileSync('cc', ['-shared', '-fPIC', '-o', lib, `${lib}.c`]); } catch { console.log('--    left out: no C compiler here for the pretend pad'); return; }
    if (!fs.existsSync(path.join(import.meta.dirname, '../node_modules/koffi'))) { console.log('--    left out: koffi is not here'); return; }
    const p = await launch(me, { MGB_XINPUT: lib, MGB_PAD: pad, ...steam({ language: 'english', pad: 'PS5Controller' }) }); if (!/xinput: listening/.test(me.log())) { console.log('--    left out: this package has no koffi (only the one for Windows needs it)'); await p.quit(); return; }
    await p.run('(() => { window.heard = []; game.input.add({ key: (k) => { heard.push(k); return true; }, keyUp: (k) => { heard.push("-" + k); } }); })()'); const heard = async () => p.run('heard.splice(0).join(" ")'), wait = async (ms = 60) => { await sleep(ms); await p.frames(); }; hold('0 0 0'); await until('the pad', () => /xinput: pad in slot 2/.test(me.log()), 8000);
    if (!(await p.run('document.hasFocus()'))) { console.log('--    left out: the window has no focus here (no window manager?)'); await p.quit(); return; }
    hold('1000 0 0'); await wait(); hold('0 0 0'); await wait(); const a = await heard(); say(a === 'ok -ok', 'plugged in while the game runs: A arrives once', a); say((await p.run('document.documentElement.dataset.pad')) === 'ps', 'Steam says it is a PlayStation pad: its signs are shown');
    hold('0 -30000 0'); await wait(900); hold('0 0 0'); await wait(); const b = await heard(); say(/^left left/.test(b) && / -left$/.test(b), 'the stick walks on while it is held', b);
    hold('1000 0 0'); await p.press('F1'); hold('0 0 0'); await wait(); const c = await heard(); say(c === 'ok -ok', 'the same button through Steam and through Windows counts once', c);
    hold('1000 0 0'); await wait(); hold(null); await wait(); const d = await heard(); say(d === 'ok -ok', 'unplugged with a button down: nothing stays pressed', d);
    hold('0 0 0'); await until('the pad again', () => me.log().split('xinput: pad in slot 2').length === 3, 8000); hold('2000 0 0'); await wait(); hold('0 0 0'); await wait(); const f = await heard(); say(f === 'back -back', 'plugged in again: it plays on', f); await p.quit();
  },
};

console.log(`${exe}\n`);
for (const [name, f] of Object.entries(checks)) {
  if (only && !only.includes(name)) continue; const me = player(name), t = Date.now(); console.log(`-- ${name}`);
  try { await f(me); } catch (e) { say(false, `${name} stopped`, String(e?.message ?? e)); console.log(me.log().split('\n').slice(-12).join('\n')); }
  for (const p of running) { p.child.kill('SIGKILL'); await p.over; } if (opt.pictures) fs.writeFileSync(path.join(opt.pictures, `${name}.log`), me.log()); console.log(`   ${((Date.now() - t) / 1000).toFixed(0)} s\n`);
}
try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Windows still holds a file: it is in the temporary folder */ }
console.log(bad ? `${bad} of the checks failed` : 'everything works'); process.exit(bad ? 1 : 0);
