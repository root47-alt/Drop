/** As long as the game stands still, she holds her breath. Sooner or later she cannot any longer, and says something about it. */
import { OUT_OF_BREATH, PAUSE } from '../../content/frame.ts';
import { PAUSE_MENU } from '../../content/pausemenu.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { photo } from '../../scenes/photo.ts';
import { print } from '../../ui/parts.ts';
import { snug } from '../../ui/loud.ts';
import { rowsOf } from '../voice/bubble.ts';
import { brushed, MARGIN } from '../voice/bubbleart.ts';
import { lettered } from '../voice/letters.ts';

const HOLDING: Pose = { eyes: 'closed', mouth: 'pout', ant: 'up', wings: 'fold' };
/** The longer it takes, the redder she gets. `from`: the part of her time that has passed. */
const REDDER: readonly { from: number; pose: Pose }[] = [
  { from: 0.3, pose: { ...HOLDING, blush: 0.4 } },
  { from: 0.6, pose: { ...HOLDING, blush: 1 } },
  { from: 0.85, pose: { ...HOLDING, blush: 1, eyes: 'wide' } },
];
const GASPING: Pose = { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open' };
/** The photo is that large, and it is taken with twice as many pixels. */
const PHOTO = { width: 420, height: 400 };
const PIXELS = [PHOTO.width * 2, PHOTO.height * 2] as const;
/** Seconds she can do it. */
const SECONDS = { least: 17, most: 34 };
/** Where her lips are, seen from the words above the photo. */
const HER_LIPS: [number, number] = [-330, 330];
const WORD_MS = 90;

export class HeldBreath {
  readonly photo: HTMLElement;
  private readonly face = h('div.pa-face');
  private readonly seconds = Math.round(SECONDS.least + Math.random() * (SECONDS.most - SECONDS.least));
  private readonly timers: readonly number[];
  private isOver = false;

  /** `room`: where her words stand, in stage pixels. */
  constructor(
    private readonly g: Game,
    private readonly room: HTMLElement,
  ) {
    this.face.append(this.portrait(HOLDING));
    this.photo = h('div.pa-photo', { style: `--seconds:${this.seconds}s` }, this.printed());
    this.timers = [
      ...REDDER.map(({ from, pose }) => this.after(from, () => this.showFace(pose))),
      this.after(1, () => this.gasp()),
    ];
  }

  /** The clock of the game stands still here, but her breath does not. */
  private after(part: number, act: () => void): number {
    return window.setTimeout(() => this.photo.isConnected && act(), part * this.seconds * 1000);
  }

  /** What stands below the photo is always true. */
  write(): void {
    const { g, isOver, seconds } = this;
    const caption = this.photo.querySelector<HTMLElement>('.cap')!;
    caption.textContent = g.tr(isOver ? PAUSE.sheMadeIt : PAUSE_MENU.holdingHerBreath, { n: seconds });
  }

  end(): void {
    this.timers.forEach(clearTimeout);
  }

  private printed(): HTMLElement {
    return print(this.face, PHOTO.width, PHOTO.height, {
      seed: 5,
      cap: this.g.tr(PAUSE_MENU.holdingHerBreath),
    });
  }

  private portrait(pose: Pose): HTMLCanvasElement {
    const { lumi } = this.g.world;
    const drawn = pose.mouth === HOLDING.mouth ? lumi.drawn : null;
    const look = { pose, drawn, zoom: 2.35, y: 110, tilt: -0.05, lit: 0.95, back: 'night' } as const;
    return photo(this.g, look, ...PIXELS);
  }

  private showFace(pose: Pose): void {
    this.face.querySelector('canvas')!.replaceWith(this.portrait(pose));
  }

  /** She cannot any longer, and she has an excuse. */
  private gasp(): void {
    this.isOver = true;
    this.photo.classList.add('gasping');
    this.showFace(GASPING);
    this.write();
    this.excuse();
    if (getComputedStyle(this.photo).visibility === 'visible') this.g.snd.hum('gasp');
  }

  /** It looks like at the table: one pull of the brush for every row. */
  private excuse(): void {
    const { g } = this;
    const text = h('p', null, lettered(g.tr(g.bag('pause.breath', OUT_OF_BREATH)!)));
    const bubble = h('div.tb-say.right.pa-excuse', { 'data-dizzy': 0 }, text);
    this.room.append(bubble);
    snug(text, 170);
    const { offsetWidth: w, offsetHeight: height } = text;
    const paint = h('i.paint', { style: { inset: `${-MARGIN}px` } });
    const speech = {
      w,
      h: height,
      rows: rowsOf(text),
      side: 'right',
      mouth: HER_LIPS,
      end: Infinity, // no other paper is in the way
      seed: w % 23,
    } as const;
    paint.style.backgroundImage = brushed(speech);
    bubble.prepend(paint);
    text.querySelectorAll('.w').forEach(popUp);
  }
}

/** Her words come one after the other. */
function popUp(word: Element, nth: number): void {
  const [away, there] = [
    { opacity: 0, transform: 'scale(.6)' },
    { opacity: 1, transform: 'none' },
  ];
  word.animate([away, there], { duration: 180, delay: 350 + nth * WORD_MS, fill: 'forwards' });
}
