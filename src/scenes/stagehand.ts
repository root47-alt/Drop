/**
 * The stagehand: what the stage directions of a scene do to the room.
 * Each one says how things have to be from now on, never "the other way round", so it may come twice, or in a hurry.
 * Nobody waits for them longer than a beat: they go on while the next line is being typed.
 */
import { texture } from '../art/load.ts';
import type { Fx } from '../content/types.ts';
import { outCubic } from '../engine/ease.ts';
import type { RGB } from '../engine/gfx.ts';
import type { Game } from '../game.ts';
import { lift } from './fade.ts';
import type { Thing } from './things.ts';

/** What the scene leaves to those who play it. */
export interface House {
  /** You draw her mouth. */
  camera?: () => Promise<void>;
  /** The music of the night comes back. */
  music?: () => void;
  /** Your lamps go out, or on again. */
  power?: (isOn: boolean) => void;
}

type Direction = (g: Game, house: House) => Promise<void> | void;

const DIRECTIONS: Record<Fx, Direction> = {
  // ---------------------------------------------------------------- what one hears
  tap(g) {
    g.snd.sfx('tap', { pan: -0.1 });
    return g.wait(380);
  },
  knock(g) {
    g.snd.sfx('knock');
    g.world.shake(0.12);
    return g.wait(420);
  },
  door(g) {
    g.snd.sfx('door');
    return g.wait(420);
  },
  /** The one in the kitchen. */
  toast(g) {
    g.snd.sfx('toast');
    g.world.shake(0.1);
    return g.wait(420);
  },
  /** Her lipstick. */
  click(g) {
    g.snd.sfx('lipstick');
    return g.wait(320);
  },
  /** Nothing moves for a moment, not even she. */
  async silence(g) {
    const { lumi } = g.world;
    g.snd.music(null, undefined, 0.25);
    lumi.still = true;
    await g.wait(300);
    lumi.still = false;
  },
  music(_g, house) {
    house.music?.();
  },

  // ---------------------------------------------------------------- the weather and the window
  thunder(g) {
    flash(g, 0.5, [0.86, 0.88, 1], 700);
    g.snd.sfx('thunder', { delay: 350 });
    return g.wait(500);
  },
  rain(g) {
    g.world.rain = 1;
    g.snd.ambience('rain');
  },
  wind(g) {
    g.snd.sfx('wind', { vol: 0.8 });
    g.world.lumi.sway(3);
    g.world.blow();
    return g.wait(420);
  },
  'window-open': (g) => moveTheWindow(g, true),
  'window-shut': (g) => moveTheWindow(g, false),

  // ---------------------------------------------------------------- your lamps, your candle and the moon
  /** A loose contact: two short dips, or a single slow one for somebody who has switched off the flashes. */
  async flicker(g, house) {
    g.snd.sfx('bulb_flicker');
    for (const ms of g.data.settings.flash ? [70, 110] : [350]) {
      house.power?.(false);
      await g.wait(ms);
      house.power?.(true);
      await g.wait(160);
    }
  },
  'power-off'(g, house) {
    g.snd.sfx('power_down');
    g.snd.music(null, undefined, 0.3);
    g.snd.ambience('dark');
    house.power?.(false);
    return g.wait(700);
  },
  'power-on'(g, house) {
    const { world } = g;
    g.snd.sfx('power_up');
    g.snd.ambience('room');
    if (world.moon) world.lumi.colour = LAMPLIGHT;
    world.candle = world.moon = 0;
    house.power?.(true);
    flash(g, 0.5, [1, 0.93, 0.8], 900);
    world.shake(0.4);
    return g.wait(500);
  },
  candle: (g) => putDown(g, 'candle'),
  'no-candle': (g) => takeAway(g, 'candle'),
  match(g) {
    g.snd.sfx('match');
    g.snd.ambience('candle');
    g.world.candle = 1;
    return lift(g);
  },
  moonlight(g, house) {
    g.snd.ambience('night');
    house.power?.(false);
    g.world.full = g.world.moon = 1;
  },
  'no-moon'(g) {
    g.world.full = 0;
  },

  // ---------------------------------------------------------------- what lies on the table
  plate: (g) => putDown(g, 'plate'),
  'no-plate': (g) => takeAway(g, 'plate'),
  crumbs: (g) => putDown(g, 'crumbs'),
  /** The dust of her wings covers the table. */
  shed(g) {
    g.snd.sfx('dust');
    g.snd.sfx('wing_flap', { vol: 0.35, rate: 0.8 });
    g.world.shed();
    return g.wait(420);
  },
  /** She wipes the table with her arm: the dust, the crumbs and what she has written. */
  wipe(g) {
    g.ui.hush('writing');
    g.snd.sfx('dust', { vol: 0.8, rate: 0.7 });
    g.snd.sfx('wing_fold', { vol: 0.35 });
    g.world.arms.wipe();
    return g.wait(260);
  },

  // ---------------------------------------------------------------- what she does
  /** She holds her lipstick out to you. */
  async lipstick(g) {
    const { lumi } = g.world;
    const tex = await texture(g.gfx, 'props/lipstick_pointer.webp');
    lumi.held = { ...LIPSTICK, tex };
    lumi.hands = 'dangle';
  },
  /** You have taken it. */
  'no-lipstick'(g) {
    g.world.lumi.hands = 'arms';
  },
  /** She hangs from the ceiling. */
  hang(g) {
    g.world.lumi.hang = 1;
  },
  /** Something falls down. If she hung from the ceiling, it is she. */
  thud(g) {
    const { world } = g;
    const { lumi } = world;
    g.snd.sfx('thud');
    if (lumi.hang) {
      lumi.hang = 0;
      lumi.pose({ body: 'flop' });
      lumi.jump(1.2);
      world.dust(18);
    }
    world.shake(0.5);
    return g.wait(500);
  },
  dust(g) {
    g.snd.sfx('dust');
    g.world.dust();
    return g.wait(260);
  },
  /** She pats you on the head: the hand is hers, so her arms leave the table for it. */
  async pat(g) {
    const { world, snd } = g;
    const { lumi } = world;
    const before = lumi.hands;
    if (before === 'arms') lumi.hands = 'none';
    world.reachOver(true);
    await g.wait(360);
    for (const rate of [1, 1.07]) {
      world.nod();
      snd.sfx('pat', { rate });
      await g.wait(420);
    }
    world.reachOver(false);
    await g.wait(220);
    if (lumi.hands === 'none') lumi.hands = before;
    await g.wait(120);
  },
  /** The rain has got to her lipstick. */
  smear(g) {
    const { lumi } = g.world;
    void g.dir.tween(1100, (part) => (lumi.smear = Math.max(lumi.smear, 0.8 * part)));
  },

  // ---------------------------------------------------------------- where you look, and what you do
  /** Her face, also when it is in the window. Her hands lie below the picture, or the narrator's words would lie on them. */
  near(g) {
    const { world } = g;
    if (world.outside && world.peek) world.look(26, -128, 1.75);
    else world.look(0, -137, 1.2);
    return g.wait(260);
  },
  far(g) {
    g.world.sitBack();
    return g.wait(260);
  },
  camera: (_g, house) => house.camera?.(),
};

/** In units of her drawing. She holds it by its lower end. */
const LIPSTICK = { w: 128, h: 156, ax: 0.76, ay: 0.84 } as const;

/** Between the cold green of moonlight (1) and the warm one of lamps (0): how she was painted. */
const LAMPLIGHT = 0.5;

export async function direct(g: Game, fx: Fx, house: House = {}): Promise<void> {
  await DIRECTIONS[fx](g, house);
}

/** A light over the whole picture that fades. Much weaker for those who have switched flashes off. */
function flash(g: Game, strength: number, colour: RGB, ms: number): void {
  const { post } = g.gfx;
  const allowed = g.data.settings.flash ? strength : strength / 4;
  post.flash = colour;
  post.flashK = allowed;
  void g.dir.tween(ms, (part) => (post.flashK = allowed * (1 - part)), outCubic);
}

async function moveTheWindow(g: Game, isOpen: boolean): Promise<void> {
  const { world } = g;
  if (world.windowOpen === isOpen) return;
  g.snd.sfx(isOpen ? 'window_open' : 'window_close');
  world.windowOpen = isOpen;
  world.shake(0.12);
  await g.wait(380);
}

/** How it sounds when a thing is put down. When it is taken away one hears the same, softer. */
const DOWN: Record<Thing, { sound: string; vol: number; rate: number }> = {
  plate: { sound: 'tap', vol: 0.8, rate: 1.45 },
  crumbs: { sound: 'dust', vol: 0.35, rate: 1.4 },
  candle: { sound: 'tap', vol: 0.7, rate: 0.85 },
};

async function putDown(g: Game, thing: Thing): Promise<void> {
  const { things } = g.world;
  if (things.has(thing)) return;
  const { sound, vol, rate } = DOWN[thing];
  things.add(thing);
  g.snd.sfx(sound, { vol, rate });
  await g.wait(180);
}

async function takeAway(g: Game, thing: Thing): Promise<void> {
  const { things } = g.world;
  if (!things.has(thing)) return;
  const { sound, vol, rate } = DOWN[thing];
  things.delete(thing);
  g.snd.sfx(sound, { vol: vol * 0.6, rate });
  await g.wait(180);
}
