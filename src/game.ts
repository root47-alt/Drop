import { loadCards } from './art/cards.ts';
import type { Drawn } from './art/drawnmouth.ts';
import { loadGestures, loadRig, texture } from './art/load.ts';
import { Lumi } from './art/lumi.ts';
import type { EndingId } from './content/types.ts';
import { Sound } from './engine/audio.ts';
import { Director } from './engine/director.ts';
import { Gfx } from './engine/gfx.ts';
import { guessLang, setLang, tr, type Lang, type T } from './engine/i18n.ts';
import { speak, speaks, spoken } from './engine/langs.ts';
import { Input } from './engine/input.ts';
import { connect } from './engine/shell.ts';
import { Stage } from './engine/stage.ts';
import { load, save } from './engine/store.ts';
import { lights, type Run } from './game/run.ts';
import type { Run as TableRun } from './rules/model.ts';
import { completeProfile, newProfile, type Profile } from './rules/profile.ts';
import { playable } from './rules/saved.ts';
import type { Robot } from './scenes/duel.ts';
import { World } from './scenes/world.ts';
import type { Nav } from './ui/nav.ts';
import { Ui } from './ui/ui.ts';
import { Purse } from './ui/purse.ts';

export interface Settings { lang: Lang; master: number; music: number; sfx: number; voice: number; amb: number; /** 0.7 slow, 1 normal, 1.6 fast, 9 at once */ text: number; shake: boolean; flash: boolean; full: boolean; auto: boolean; /** seconds a bulb must be held; 0 = a click is enough */ hold: number }
/** Everything that survives a week. The running week itself is `run`; `nights` keeps how every night began. */
export interface SaveData {
  v: 1; settings: Settings; run: Run | null; nights: (Run | null)[]; /** The running night right after its opening scene. A retry starts here. */ open: Run | null; endings: EndingId[]; done: string[]; truths: string[]; dares: string[]; mouths: Drawn[]; /** The one of them that she wears at the card table, until the week is over or for good. (`mouth: null` is her own lipstick, chosen for good.) */ worn: { mouth: Drawn | null; forGood: boolean } | null; /** The mouths on the photos of the endings, if you had drawn one: see table/hermouth.ts. */ photos: Partial<Record<string, Drawn>>; taught: string[]; bags: Record<string, number[]>; best: number; weeks: number; name: string; /** The week as it was when an ending came, for showing it again in the same light. */ was: Partial<Record<EndingId, Run>>;
  /** Counters for achievements and the statistics page. */ n: Record<string, number>;
  /** The running run at the card table (src/rules), as it was after the last choice. */ table: TableRun | null; /** What the player has earned at the card table. */ profile: Profile;
}
const fresh = (): SaveData => ({ v: 1, settings: { lang: guessLang(spoken.map((l) => l.id)), master: 0.9, music: 0.7, sfx: 0.85, voice: 0.9, amb: 0.7, text: 1, shake: true, flash: true, full: false, auto: false, hold: 0.6 }, run: null, nights: [], open: null, endings: [], done: [], truths: [], dares: [], mouths: [], worn: null, photos: {}, taught: [], bags: {}, best: 0, weeks: 0, name: '', was: {}, n: {}, table: null, profile: newProfile() });

/** Holds the parts of the program together. Scenes are plain async functions that receive it. */
export class Game {
  stage!: Stage; gfx!: Gfx; input!: Input; snd = new Sound(); world!: World; ui!: Ui; data: SaveData = fresh(); dir = new Director();
  /** Developer switches from the address bar: ?jump=3&hand=1&lang=es&seed=5&fast=1 */
  readonly q = new URLSearchParams(location.search);
  run: Run | null = null; /** How the last hand of the week was decided. */ finale: EndingId | null = null; /** Set by the test tools: plays instead of a person. */ robot: Robot | null = null;
  private tense = false; /** What the game is waiting for, for the test tools: 'draw', 'offer', 'lights'. */ spot = ''; /** From the title card of a night until the curtain falls after it: nothing else may ask for attention. */ atTable = false; /** How much dust you have, in the corner. */ purse!: Purse;
  /** Runs every frame while set. Scenes use it for things that follow the pointer. */
  readonly ticks = new Set<(dt: number) => void>();
  private last = 0; paused = false; /** Open HTML screens, the newest last. */ navs: Nav[] = []; /** The menu key or the corner button. Set by the menu. */ onMenu: () => void = () => {}; /** Achievements: `onUnlock` takes one, it is shown as soon as the game rests. */ onUnlock: (id: string) => void = () => {}; /** The story makes a pause, on black: shows all that have come together. */ awards: () => Promise<void> = async () => {}; private slow = 0;

  async boot(host: HTMLElement, step: (k: number) => void = () => {}): Promise<void> {
    const d = load<SaveData>('save'); if (d?.v === 1) { this.data = { ...fresh(), ...d, settings: { ...fresh().settings, ...d.settings }, profile: completeProfile(d.profile), table: playable(d.table) }; } const lang = this.q.get('lang') as Lang | null; if (lang) this.data.settings.lang = lang; if (!speaks(this.data.settings.lang)) this.data.settings.lang = 'en'; if (window.shell) this.data.settings.full = window.shell.isFullscreen(); /* belongs to the computer, not to the save */ const words = speak(this.data.settings.lang);
    this.stage = new Stage(host); this.gfx = new Gfx(this.stage.canvas); this.input = new Input(this.stage); this.ui = new Ui(this.stage.ui, this.input); step(0.1); const g = this.gfx;
    const fonts = [['400 40px Itim'], ['400 40px "Caveat Brush"'], ['400 40px "Londrina Solid"'], ['700 40px "Grenze Gotisch"'], ['400 40px "Moth Names"', '简日']].map(([f, signs]) => document.fonts.load(f, signs).catch(() => null)); /* for every language: speak() fetches what zh and ja need on top */ const opt = (p: string) => texture(g, p).catch(() => null);
    const [rig, cards, night, noon, glass, open, day, grain] = await Promise.all([loadRig(g), loadCards(g), texture(g, 'room/night.webp'), opt('room/noon.webp'), opt('room/window.webp'), opt('room/open.webp'), opt('room/day.webp'), opt('room/grain.webp'), this.snd.init('audio/'), words, ...fonts]); step(0.9);
    const lumi = new Lumi(g, rig.rig, rig.tex); this.world = new World(g, cards, { night, noon: noon ?? night, window: glass, open, day, grain }, lumi); g.onRestore = () => location.reload(); this.apply();
    this.input.onAny = () => { this.snd.unlock(); }; this.ui.onSound = (n) => this.snd.sfx(n, { vol: 0.6 }); let hum = 0;
    this.ui.onChar = (k) => { if (k === 'speech' && ++hum % 3 === 0) this.snd.sfx('ui_type', { vol: 0.5, rate: 1.25, vary: 0.12 }); else if (k === 'writing' && ++hum % 3 === 0) this.snd.sfx('ui_type', { vol: 0.4, rate: 0.8 }); else if (k === 'tell' && ++hum % 4 === 0) this.snd.sfx('ui_type', { vol: 0.34 }); };
    addEventListener('visibilitychange', () => this.snd.sleep(document.hidden)); this.input.add({ key: (k) => { if (k === 'skip') { this.ui.fast = true; return true; } if (k === 'menu') { this.onMenu(); return true; } }, keyUp: (k) => { if (k === 'skip') this.ui.fast = false; } }); if (this.q.has('fast')) { this.ui.speed = 9; this.dir.speed = 4; }
    this.purse = new Purse(this); connect(this); step(1); setTimeout(() => void loadGestures(g, lumi), 1500); requestAnimationFrame((t) => { this.last = t; this.loop(t); });
  }
  apply(): void { const s = this.data.settings; setLang(s.lang); for (const k of ['master', 'music', 'sfx', 'voice', 'amb'] as const) this.snd.setVol(k, s[k]); this.ui.speed = this.q.has('fast') ? 9 : s.text; this.ui.auto = s.auto ? 1.1 : 0; if (this.world) this.world.shakeOk = s.shake; window.shell?.setFullscreen(s.full); }
  /** Freezes the scene: nothing moves, waits do not run on. Windows over the game (menu, album) use it. */
  pause(on: boolean): void { this.paused = on; if (on) this.input.letGo(); this.ui.fast = false; this.snd.cover(on); }
  /** Writes the save file: settings, album, counters. The running week in it stays as it was at the last checkpoint, so that closing the game in the middle of a hand neither costs nor wins anything. */
  store(): void { save('save', this.data); }
  /** Saves the week as it stands now: when a night begins, after every hand, after an evening. With `run = null` it forgets the saved week. */
  checkpoint(): void { this.data.run = this.run && (JSON.parse(JSON.stringify(this.run)) as Run); this.store(); }
  /** A fresh copy of the saved week, to go on with. */
  recall(): Run | null { return this.data.run && (JSON.parse(JSON.stringify(this.data.run)) as Run); }

  /** Something opaque lies over the whole picture. Then nobody draws it. */
  covered = false;
  private loop = (t: number): void => {
    requestAnimationFrame(this.loop); const raw = (t - this.last) / 1000; this.last = t; const dt = Math.min(0.05, Math.max(0.001, raw)); this.input.poll(t / 1000); if (this.paused) { if (this.stage.empty) { this.stage.empty = false; this.world.draw(); } return; }
    // Slow machine: draw fewer pixels instead of dropping frames. Before drawing, because a new size empties the picture.
    if (raw > 0.026 && !document.hidden) { if (++this.slow > 90 && this.stage.quality > 0.5) { this.stage.quality *= 0.82; this.stage.fit(); this.slow = 0; } } else this.slow = Math.max(0, this.slow - 1);
    this.step(dt); if (this.covered && !this.stage.empty) return; this.world.draw(); this.stage.empty = false;
  };
  step(dt: number): void { const L = this.world.lumi, p = this.input.p; L.talk = this.ui.lines.speech.typing && this.ui.lines.speech.on ? 1 : 0; this.world.inner = this.ui.lines.writing.on && !this.world.slates.taken; if (this.world.inner || this.ui.lines.paper.on) this.world.slates.lower(); L.follow = this.input.mode === 'mouse' && p.x > -999 ? { x: (p.x - 960) / 1100, y: (p.y - 470) / 700 } : null; this.dir.update(dt); for (const f of [...this.ticks]) f(dt); this.ui.update(dt); this.world.update(dt); }

  // ---------------------------------------------------------------- music that follows the lights
  track = 'duel';
  /** Each pair of lit bulbs adds a layer. In the dark only her hum is left. */
  levels(): Record<string, number> { const n = this.run ? lights(this.run) : 1, k = Math.ceil(n / 2), order = ['bass', 'pluck', 'keys', 'drums', 'bells']; const l: Record<string, number> = { pad: n ? 0.7 : 0.25, hum: n <= 2 ? 0.8 : 0.35, tension: 0 }; order.forEach((x, i) => { l[x] = i <= k ? 1 : 0; }); if (this.tense) { for (const x of order) l[x] = x === 'bass' ? 0.25 : 0; l.pad = 0.3; l.hum = 0; l.tension = 1; } return l; }
  /** Only the music of the card table is built in layers that follow the lights. Everything else plays as it was written. */
  private get layered(): boolean { return this.track === 'duel' || this.track === 'duel2' || this.track === 'last'; }
  playMusic(name = this.track, fade = 1.4): void { this.track = name; this.snd.music(name, this.layered ? this.levels() : undefined, fade); }
  tuneMusic(secs = 1.2): void { if (this.layered) for (const [k, v] of Object.entries(this.levels())) this.snd.layer(k, v, secs); }
  tension(on: boolean): void { this.tense = on; this.tuneMusic(on ? 0.5 : 1); }

  /** Starts a new flow of scenes and silently ends the old one. */
  flow(fn: (g: Game) => Promise<void>): void { for (const n of [...this.navs]) n.end(); this.atTable = false; this.covered = false; this.purse.pin(false); const speed = this.dir.speed; this.dir.kill(); this.dir = new Director(); this.dir.speed = speed; this.ticks.clear(); this.layers.forEach((f) => f()); this.layers = []; this.ui.reset(); this.world.reset(); this.tense = false; this.stage.root.style.cursor = ''; void fn(this).catch((e) => { console.error(e); (window as unknown as { __error?: string }).__error = String((e as Error)?.stack ?? e); }); }
  private layers: (() => void)[] = [];
  /** An input layer that ends with the flow. */
  listen(l: Parameters<Input['add']>[0]): () => void { const off = this.input.add(l); this.layers.push(off); return () => { off(); this.layers = this.layers.filter((x) => x !== off); }; }
  wait(ms: number): Promise<void> { return this.ui.fast ? this.dir.wait(Math.min(ms, 40)) : this.dir.wait(ms); }

  // ---------------------------------------------------------------- memory of small things
  /** True only the first time. */
  first(k: string): boolean { if (this.data.taught.includes(k)) return false; this.data.taught.push(k); return true; }
  /** Draws from a bag, so that nothing repeats until everything has been said. */
  bag<A>(name: string, list: readonly A[]): A | null { if (!list.length) return null; let b = (this.data.bags[name] ?? []).filter((i) => i < list.length); if (!b.length) { b = list.map((_, i) => i); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } } const i = b.pop()!; this.data.bags[name] = b; return list[i]; }
  tally(k: string, d = 1): number { return (this.data.n[k] = (this.data.n[k] ?? 0) + d); }
  unlock(id: string): void { if (this.data.done.includes(id)) return; this.data.done.push(id); this.onUnlock(id); this.store(); }
  tr(t: T | string, v?: Record<string, string | number>): string { return tr(t, v); }
}
