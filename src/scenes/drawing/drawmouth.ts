/**
 * The player draws her mouth, straight on her face, or takes a ready-made one. It is kept: whoever has called for this
 * decides for how long she wears it, and it hangs on her page of the collection.
 */
import type { Drawn } from '../../art/drawnmouth.ts';
import { thinned } from '../../art/readymouths.ts';
import { BUTTONS } from '../../content/buttons.ts';
import { DRAWING } from '../../content/drawing.ts';
import { clamp } from '../../engine/ease.ts';
import { apply, invert } from '../../engine/gfx.ts';
import type { Key } from '../../engine/input.ts';
import type { Pt } from '../../engine/stage.ts';
import type { Game } from '../../game.ts';
import { Nav } from '../../ui/nav.ts';
import { btn } from '../../ui/parts.ts';
import { LIPS, isNearHerMouth, onHerFace } from './herface.ts';
import { LipstickBar } from './lipstickbar.ts';
import { LipstickPointer } from './lipstickpointer.ts';
import { Tries } from './tries.ts';
import './drawing.css';

/** So close you come to her with the lipstick. */
const CLOSE_TO_HER = [6, -26, 3.1] as const;
/** So many mouths are kept. The oldest one leaves first. */
const MOUTHS = 10;
/** A quick hand sends few points, so the way between two of them is walked in steps of so many pixels. */
const STEP = 12;

/** `leave` is given where nobody has to draw: a step back from a bare face leads there. */
export async function drawMouth(g: Game, leave?: () => void): Promise<Drawn> {
  const { world, snd } = g;
  const { lumi } = world;
  g.ui.hush();
  lumi.sit('sit');
  lumi.pose({ mouth: 'none', eyes: 'closed', ant: 'calm', wings: 'calm' });
  Object.assign(lumi, { drawn: null, smear: 0, mouthAlpha: 1, gaze: { x: 0, y: 0.35 } });
  world.look(...CLOSE_TO_HER);
  lumi.still = true;
  lumi.breathe = 0.2;
  snd.sfx('lipstick');
  await g.wait(900);

  const mouth = thinned(await new MouthDrawing(g, leave).kept);

  g.data.mouths = [...g.data.mouths, mouth].slice(-MOUTHS);
  Object.assign(lumi, { drawn: mouth, still: false, breathe: 1, blush: 0, gaze: null });
  world.sitBack();
  snd.hum('happy');
  return mouth;
}

class MouthDrawing {
  readonly kept: Promise<Drawn>;
  private readonly tries = new Tries();
  private readonly bar: LipstickBar;
  private readonly pointer: LipstickPointer;
  private readonly nav: Nav;
  private readonly peeking: Peeking;
  /** Only where nobody has to draw. */
  private readonly backButton: HTMLElement | null;
  private readonly stopListening: () => void;
  /** Mouse, finger or keys: the paper beside her says what to do with it. */
  private toldAbout = '';
  /** Where the hand was before, as long as it presses the lipstick against her. */
  private hand: Pt | null = null;
  private keep = (_mouth: Drawn): void => {};

  constructor(
    private readonly g: Game,
    private readonly leave?: () => void,
  ) {
    this.kept = new Promise((resolve) => (this.keep = resolve));
    this.pointer = new LipstickPointer(g);
    this.peeking = new Peeking(g);
    this.bar = new LipstickBar(g, {
      turn: (by) => this.turn(by),
      wipe: () => this.wipe(),
      keep: () => this.finish(),
    });
    this.nav = new Nav(g, this.bar.el, {
      first: () => (this.tries.hasMouth ? this.bar.keep : this.bar.next),
      back: () => this.stepBack(),
      escape: !!leave,
      key: (key) => this.press(key),
    });
    this.stopListening = g.listen({
      down: (point) => this.putDown(point),
      move: (point) => this.move(point),
      up: () => this.lift(),
    });
    g.ticks.add(this.update);
    this.backButton = leave ? this.putBackButton(leave) : null;
    this.show();
  }

  private readonly update = (dt: number): void => {
    this.peeking.update(dt, this.hand !== null);
    if (this.toldAbout !== this.g.input.mode) this.sayWhatToDo();
  };

  private show(): void {
    const { tries, bar, nav, g } = this;
    const { lumi } = g.world;
    const { hasMouth } = tries;
    lumi.drawn = hasMouth ? tries.mouth : null;
    lumi.pose({ mouth: hasMouth ? 'smile' : 'none' }); // Her reflection in the spoon looks at the pose.
    lumi.redraw();
    // A button that is not there any more, or not yet, cannot be the chosen one.
    if (!hasMouth && (nav.el === bar.keep || nav.el === bar.wipe)) nav.focus(bar.next, true);
    bar.show(tries.lipstick, hasMouth);
    if (hasMouth && (nav.el === bar.before || nav.el === bar.next)) nav.focus(bar.keep, true);
  }

  // ------------------------------------------------------------------ the buttons and the keys
  private putBackButton(leave: () => void): HTMLElement {
    const { g } = this;
    const look = { seed: 8, cls: 'dm-back', key: 'back' } as const;
    const button = btn(g.tr(BUTTONS.back), () => this.goAway(leave), look);
    g.ui.layer.append(button);
    return button;
  }

  private turn(by: 1 | -1): void {
    this.tries.turn(by);
    this.g.snd.sfx('lipstick', { vol: 0.6 });
    this.show();
  }

  private wipe(): void {
    this.tries.wipe();
    this.g.snd.sfx('card_place', { rate: 0.7 });
    this.show();
  }

  private stepBack(): void {
    if (this.leave && !this.tries.hasMouth) this.goAway(this.leave);
    else this.wipe();
  }

  private goAway(leave: () => void): void {
    this.g.snd.sfx('ui_back');
    this.cleanUp();
    leave();
  }

  private finish(): void {
    if (!this.tries.hasMouth) return;
    this.g.snd.sfx('ui_ok');
    this.tries.lift();
    this.cleanUp();
    this.keep(this.tries.mouth);
  }

  private cleanUp(): void {
    this.stopListening();
    this.nav.end();
    this.pointer.remove();
    this.bar.remove();
    this.backButton?.remove();
    this.g.ticks.delete(this.update);
    this.g.world.lumi.peek = 0;
    this.g.ui.hush();
  }

  /** Left and right go through the mouths, up and down between keeping one and wiping it off. */
  private press(key: Key): boolean {
    const { bar, nav, tries } = this;
    switch (key) {
      case 'left':
      case 'right': {
        const by = key === 'left' ? -1 : 1;
        bar.nod(by);
        this.turn(by);
        return true;
      }
      case 'up':
      case 'down':
        if (tries.hasMouth) nav.focus(nav.el === bar.keep ? bar.wipe : bar.keep);
        return true;
      default:
        return false;
    }
  }

  /** With keys nobody can draw, so the first ready-made mouth is there at once. */
  private sayWhatToDo(): void {
    const { mode } = this.g.input;
    this.toldAbout = mode;
    this.g.ui.put('paper', mode === 'keys' ? DRAWING.chooseIt : DRAWING.drawIt);
    if (mode !== 'keys') return;
    this.pointer.hide();
    if (!this.tries.hasMouth) this.turn(1);
    this.nav.focus(this.bar.keep, true);
  }

  // ------------------------------------------------------------------ the lipstick in your hand
  private putDown(point: Pt): true {
    this.hand = point;
    this.paint(point);
    return true;
  }

  private move(point: Pt): true {
    this.showLipstick(point);
    const { hand } = this;
    if (!hand) return true;
    const [wide, high] = [point.x - hand.x, point.y - hand.y];
    const steps = Math.max(1, Math.ceil(Math.hypot(wide, high) / STEP));
    for (let step = 1; step <= steps; step += 1)
      this.paint({ x: hand.x + (wide * step) / steps, y: hand.y + (high * step) / steps });
    this.hand = point;
    return true;
  }

  private lift(): true {
    this.hand = null;
    this.endTheLine();
    return true;
  }

  private endTheLine(): void {
    if (!this.tries.isDrawing) return;
    this.tries.lift();
    this.show();
  }

  private showLipstick(point: Pt): void {
    const isUseful = this.tries.lipstick > 0 && isNearHerMouth(...this.onHer(point));
    if (isUseful && this.g.input.mode === 'mouse') this.pointer.moveTo(point);
    else this.pointer.hide();
  }

  /** A line that begins on her cheek starts to show where the lipstick may paint, and ends where it may not. */
  private paint(point: Pt): void {
    const { tries } = this;
    const at = this.onHer(point);
    if (!tries.lipstick) return;
    if (!isNearHerMouth(...at)) return this.endTheLine();
    const place = onHerFace(...at);
    if (!tries.isDrawing) tries.touch(...place);
    else if (tries.drag(...place)) this.sheFeelsIt(place);
    else return;
    this.show();
  }

  /** A point of the screen, in units of her drawing. She holds still, but her head may be bent. */
  private onHer(point: Pt): [x: number, y: number] {
    const { lumi, lumiCam } = this.g.world;
    const [x, y] = apply(invert(lumi.matrix(lumiCam)), point.x, point.y);
    const bent = { x: 0, y: 0 };
    lumi.warp(x, y, bent);
    return [2 * x - bent.x, 2 * y - bent.y];
  }

  /** It tickles. She looks down at the lipstick and blushes more and more. */
  private sheFeelsIt([x]: [x: number, y: number]): void {
    const { lumi } = this.g.world;
    if (this.tries.mouth.at(-1)!.length % 5 === 0)
      this.g.snd.sfx('lipstick', { vol: 0.14, rate: 1.1 + Math.random() * 0.3 });
    lumi.gaze = { x: clamp((x - LIPS.x) / 60, -1, 1) * 0.6, y: 0.7 };
    lumi.blush = Math.max(lumi.blush, Math.min(0.6, lumi.blush + 0.02));
  }
}

/** She has promised to keep her eyes shut. Whenever the lipstick rests for a while, one of them checks. */
class Peeking {
  private resting = 0;
  private patience = 1.5;

  constructor(private readonly g: Game) {}

  update(dt: number, isPainting: boolean): void {
    const { lumi } = this.g.world;
    this.resting = isPainting ? 0 : this.resting + dt;
    if (this.resting > this.patience + 1.1) {
      this.resting = 0;
      this.patience = 4 + Math.random() * 4;
    }
    const isCurious = this.resting > this.patience;
    lumi.peek = isPainting ? 0 : clamp(lumi.peek + dt * (isCurious ? 9 : -7));
  }
}
