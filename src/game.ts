/** Holds the parts of the program together: picture, sound, input, page, save file. Scenes are plain async functions that receive it. */
import { loadCards } from './art/cards.ts';
import { loadGestures, loadRig, texture } from './art/load.ts';
import { Lumi } from './art/lumi.ts';
import { achievementsOf } from './content/achievements.ts';
import { Sound } from './engine/audio.ts';
import { Director } from './engine/director.ts';
import { Gfx, type Tex } from './engine/gfx.ts';
import { setLang, tr, type Lang, type T } from './engine/i18n.ts';
import { Input } from './engine/input.ts';
import { speak, speaks } from './engine/langs.ts';
import { award, connect } from './engine/shell.ts';
import { Stage } from './engine/stage.ts';
import { readSave, writeSave, type SaveData } from './savefile.ts';
import { World } from './scenes/world.ts';
import type { Nav } from './ui/nav.ts';
import { Ui, type Voice } from './ui/ui.ts';

/** For every language. What Chinese and Japanese need on top comes with speak(). The last one shows the names of the languages. */
const FONTS: readonly (readonly [font: string, signs?: string])[] = [
  ['400 40px Itim'],
  ['400 40px "Caveat Brush"'],
  ['400 40px "Londrina Solid"'],
  ['700 40px "Grenze Gotisch"'],
  ['400 40px "Moth Names"', '简日'],
];

/** One hears every third or fourth letter of a line being written. */
const LETTERS: Partial<Record<Voice, { every: number; vol: number; rate?: number; vary?: number }>> = {
  speech: { every: 3, vol: 0.5, rate: 1.25, vary: 0.12 },
  writing: { every: 3, vol: 0.4, rate: 0.8 },
  tell: { every: 4, vol: 0.34 },
};

/** Her gestures are not needed for the title, so they are fetched when everything else is there. */
const GESTURES_AFTER_MS = 1500;
/** With ?fast=1 lines are there at once, and everything else runs so many times faster. */
const FAST = { text: 9, speed: 4 };
/** A picture that takes longer than this (seconds) is late, and after so many late ones the game draws fewer pixels. */
const LATE = { after: 0.026, often: 90, smaller: 0.82, smallest: 0.5 };

/** A part of the game that takes over the whole screen, from its first picture to its last. */
export type Scene = (g: Game) => Promise<void>;

export class Game {
  stage!: Stage;
  gfx!: Gfx;
  input!: Input;
  world!: World;
  ui!: Ui;
  readonly snd = new Sound();
  data: SaveData = readSave();
  /** Everything that takes time in the scene that is running. */
  dir = new Director();
  /** Switches from the address bar, for developers: see docs/BUILD.md. */
  readonly q = new URLSearchParams(location.search);
  /** What the game is waiting for, for the test tools: 'table', 'shop' or 'credits'. */
  spot = '';
  /** Runs before every picture. Scenes use it for things that follow the pointer. */
  readonly ticks = new Set<(dt: number) => void>();
  paused = false;
  /** Something opaque lies over the whole picture. Then nobody draws it. */
  covered = false;
  /** Open pages with buttons, the newest last. */
  navs: Nav[] = [];
  /** When the last of those that lie over the game was closed, in milliseconds. */
  windowClosedAt = -Infinity;
  /** The menu key was pressed, on the keyboard or on a pad (scenes/menu.ts). */
  onMenu: () => void = () => {};
  /** When the last picture was drawn, and how many of them were late. tools/trailer/record holds `slow` at 0. */
  private last = 0;
  private slow = 0;
  /** Takes the input layers of the running scene away. */
  private layers: (() => void)[] = [];

  // ---------------------------------------------------------------- the start of the program
  async boot(host: HTMLElement, showProgress: (part: number) => void): Promise<void> {
    const words = this.chooseLanguage();
    this.stage = new Stage(host);
    this.gfx = new Gfx(this.stage.canvas);
    this.gfx.onRestore = () => location.reload();
    this.input = new Input(this.stage);
    this.ui = new Ui(this.stage.ui, this.input);
    showProgress(0.1);
    const letters = FONTS.map(([font, signs]) => document.fonts.load(font, signs).catch(() => null));
    const pictures = this.loadPictures();
    await Promise.all([pictures, this.snd.init('audio/'), words, ...letters]);
    showProgress(0.9);
    this.world = await pictures;
    this.apply();
    this.connectSound();
    this.connectKeys();
    connect(this);
    showProgress(1);
    setTimeout(() => void loadGestures(this.gfx, this.world.lumi), GESTURES_AFTER_MS);
    requestAnimationFrame((time) => {
      this.last = time;
      this.loop(time);
    });
  }

  /** Resolves when the words and the letters of the language are there. */
  private chooseLanguage(): Promise<unknown> {
    const { settings } = this.data;
    const wanted = (this.q.get('lang') as Lang | null) ?? settings.lang;
    settings.lang = speaks(wanted) ? wanted : 'en';
    // This one belongs to the computer and not to the save file, which may come from another one.
    if (window.shell) settings.full = window.shell.isFullscreen();
    return speak(settings.lang);
  }

  private async loadPictures(): Promise<World> {
    const { gfx } = this;
    const room = (name: string): Promise<Tex> => texture(gfx, `room/${name}.webp`);
    const [her, cards, night, noon, window, open, grain] = await Promise.all([
      loadRig(gfx),
      loadCards(gfx),
      room('night'),
      room('noon'),
      room('window'),
      room('open'),
      room('grain'),
    ]);
    const lumi = new Lumi(gfx, her.rig, her.tex);
    return new World(gfx, cards, { night, noon, window, open, grain }, lumi);
  }

  private connectSound(): void {
    this.input.onAny = () => this.snd.unlock();
    this.ui.onSound = (name) => this.snd.sfx(name, { vol: 0.6 });
    let letters = 0;
    this.ui.onChar = (voice) => {
      const sound = LETTERS[voice];
      if (sound && ++letters % sound.every === 0) this.snd.sfx('ui_type', sound);
    };
    addEventListener('visibilitychange', () => this.snd.sleep(document.hidden));
  }

  private connectKeys(): void {
    this.input.add({
      key: (key) => {
        if (key === 'skip') this.ui.fast = true;
        if (key === 'menu') this.onMenu();
        return key === 'skip' || key === 'menu';
      },
      keyUp: (key) => {
        if (key === 'skip') this.ui.fast = false;
      },
    });
    if (this.q.has('fast')) this.dir.speed = FAST.speed;
  }

  /** The settings have changed. */
  apply(): void {
    const { lang, text, auto, shake, full, ...volumes } = this.data.settings;
    setLang(lang);
    for (const bus of ['master', 'music', 'sfx', 'voice', 'amb'] as const) this.snd.setVol(bus, volumes[bus]);
    this.ui.speed = this.q.has('fast') ? FAST.text : text;
    this.ui.auto = auto ? 1.1 : 0;
    this.world.shakeOk = shake;
    window.shell?.setFullscreen(full);
  }

  // ---------------------------------------------------------------- time
  private loop = (time: number): void => {
    requestAnimationFrame(this.loop);
    const seconds = (time - this.last) / 1000;
    this.last = time;
    this.input.poll(time / 1000);
    if (this.paused) {
      if (this.stage.empty) this.draw();
      return;
    }
    // Before drawing, because a new size empties the picture.
    this.watchTheSpeed(seconds);
    this.step(Math.min(0.05, Math.max(0.001, seconds)));
    if (!this.covered || this.stage.empty) this.draw();
  };

  private draw(): void {
    this.world.draw();
    this.stage.empty = false;
  }

  /** On a slow machine the game draws fewer pixels instead of leaving pictures out. */
  private watchTheSpeed(seconds: number): void {
    const isLate = seconds > LATE.after && !document.hidden;
    this.slow = isLate ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow <= LATE.often || this.stage.quality <= LATE.smallest) return;
    this.stage.quality *= LATE.smaller;
    this.stage.fit();
    this.slow = 0;
  }

  /** Everything moves on by so many seconds. */
  step(dt: number): void {
    const { world, ui, input } = this;
    const { lumi } = world;
    const { speech, writing } = ui.lines;
    lumi.talk = speech.typing && speech.on ? 1 : 0;
    world.inner = writing.on && !world.dustWriting.isWriting;
    const isMouseThere = input.mode === 'mouse' && input.p.x > -999;
    lumi.follow = isMouseThere ? { x: (input.p.x - 960) / 1100, y: (input.p.y - 470) / 700 } : null;
    this.dir.update(dt);
    for (const tick of [...this.ticks]) tick(dt);
    ui.update(dt);
    world.update(dt);
  }

  /** Freezes the scene: nothing moves, and nothing that waits goes on. Pages that lie over the game use it. */
  pause(isPaused: boolean): void {
    this.paused = isPaused;
    if (isPaused) this.input.letGo();
    this.ui.fast = false;
    this.snd.cover(isPaused);
  }

  wait(ms: number): Promise<void> {
    return this.dir.wait(this.ui.fast ? Math.min(ms, 40) : ms);
  }

  // ---------------------------------------------------------------- scenes
  /** Starts a scene and silently ends the one before. */
  flow(scene: Scene): void {
    for (const nav of [...this.navs]) nav.end();
    for (const takeAway of this.layers) takeAway();
    this.layers = [];
    this.ticks.clear();
    this.covered = false;
    const { speed } = this.dir;
    this.dir.kill();
    this.dir = new Director();
    this.dir.speed = speed;
    this.ui.reset();
    this.world.reset();
    this.stage.root.style.cursor = '';
    scene(this).catch((error: unknown) => {
      console.error(error);
      window.__error = String((error as Error)?.stack ?? error);
    });
  }

  /** An input layer that ends with the scene. */
  listen(layer: Parameters<Input['add']>[0]): () => void {
    const takeAway = this.input.add(layer);
    this.layers.push(takeAway);
    return () => {
      takeAway();
      this.layers = this.layers.filter((other) => other !== takeAway);
    };
  }

  playMusic(name: string, fade = 1.4): void {
    this.snd.music(name, undefined, fade);
  }

  // ---------------------------------------------------------------- memory
  /** Writes the save file, and Steam hears what the player has earned. */
  store(): void {
    writeSave(this.data);
    award(achievementsOf(this.data.profile));
  }

  /** True only the first time. */
  first(what: string): boolean {
    const { taught } = this.data;
    if (taught.includes(what)) return false;
    taught.push(what);
    return true;
  }

  /** Draws from a bag, so that nothing repeats until everything has been said. */
  bag<Thing>(name: string, list: readonly Thing[]): Thing | null {
    if (!list.length) return null;
    const { bags } = this.data;
    const left = (bags[name] ?? []).filter((place) => place < list.length);
    const bag = left.length ? left : shuffled(list.map((_, place) => place));
    const place = bag.pop()!;
    bags[name] = bag;
    return list[place];
  }

  tr(text: T | string, values?: Record<string, string | number>): string {
    return tr(text, values);
  }
}

function shuffled(places: number[]): number[] {
  for (let last = places.length - 1; last > 0; last--) {
    const other = Math.floor(Math.random() * (last + 1));
    [places[last], places[other]] = [places[other], places[last]];
  }
  return places;
}

declare global {
  interface Window {
    /** What went wrong in a scene, for the test tools. */
    __error?: string;
  }
}
