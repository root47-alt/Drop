/**
 * A panel out of a comic: her lips from very near. It comes with the lines she lies loudest.
 * It never says anything about the cards, and in the dark it stays away: nobody can see her mouth there.
 */
import { stroke, type P2 } from '../art/brush.ts';
import { paintDrawnMouth } from '../art/drawnmouth.ts';
import { LIP } from '../art/face.ts';
import { BIG_LIP_PX, BIG_LIP_SHEET } from '../art/lipsheet.ts';
import { bitmap } from '../art/load.ts';
import type { Near } from '../content/types.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';

type Lips = keyof typeof BIG_LIP_SHEET;
/** Shut, half open, open. */
const POSES: Record<Near, readonly [Lips, Lips, Lips]> = {
  smile: ['smile', 'half', 'open'],
  grin: ['grin', 'grin', 'shout'],
  laugh: ['open', 'shout', 'shout'],
};

const WIDTH = 960;
const HEIGHT = 452;
/** Where the middle of her mouth is on it. */
const MOUTH = { x: 480, y: 214, zoom: 1 };
/**
 * A mouth that you drew stays a line here and never opens: without her face around it nobody knows what a dark hole in any shape is meant to be.
 * It is shown from a step further back, so that her nose is in the picture.
 */
const DRAWN = { x: 505, y: 236, zoom: 0.89 };
/** It is a little smaller than on her face, so that a deep one fits, and gets so much taller while she speaks. */
const DRAWN_SIZE = { still: 0.86, speaking: 0.16 };
/** So many pixels of the panel for one pixel of the painted chin, and for one unit of her drawing. */
const CHIN_SIZE = 1.98;
const UNIT = 5.5;
/** A drawing: so often in a second it is painted anew. */
const PICTURES_PER_SECOND = 11;
const CORNERS: readonly P2[] = [[44, 52], [WIDTH - 96, 12], [WIDTH - 26, HEIGHT - 66], [92, HEIGHT - 22]]; // prettier-ignore

/** Her lips and her chin, painted large. Loaded once. */
let paintings: Promise<ImageBitmap[]> | null = null;
let takeAway = (): void => {};

/** Shows the panel, or takes it away with null. Her lips move with her voice. */
export function closeUp(g: Game, near: Near | null): void {
  takeAway();
  takeAway = () => {};
  const { lit, lumi } = g.world;
  if (!near || lit < 0.3 || lumi.mouthAlpha < 0.5) return;

  let isGone = false;
  takeAway = () => (isGone = true);
  paintings ??= Promise.all(['lips_big', 'chin'].map((name) => bitmap(`lumi/${name}.webp`)));
  void paintings.then(([lips, chin]) => {
    if (isGone) return;
    const panel = new LipPanel(g, near, lips, chin);
    takeAway = () => panel.leave();
  });
}

class LipPanel {
  private readonly canvas = h('canvas.close-up') as HTMLCanvasElement;
  private readonly pen = this.canvas.getContext('2d')!;
  private readonly sharpness: number;
  private age = 0;
  private picture = 0;
  private readonly tick = (dt: number): void => this.update(dt);

  constructor(
    private readonly g: Game,
    private readonly near: Near,
    private readonly lips: ImageBitmap,
    private readonly chin: ImageBitmap,
  ) {
    this.sharpness = Math.min(2, Math.max(1, g.stage.scale * (devicePixelRatio || 1)));
    this.canvas.width = Math.round(WIDTH * this.sharpness);
    this.canvas.height = Math.round(HEIGHT * this.sharpness);
    this.draw();
    g.ticks.add(this.tick);
    g.ui.hud.append(this.canvas);
    g.snd.sfx('page', { vol: 0.5, rate: 1.3 });
    this.canvas.animate(
      [
        { transform: 'rotate(4deg) translate(-1100px, 40px)' },
        { transform: 'rotate(-3.6deg) translate(26px, 0)', offset: 0.7 },
        { transform: 'rotate(-2.6deg)' },
      ],
      { duration: 260, easing: 'cubic-bezier(.1,.8,.3,1)' },
    );
  }

  leave(): void {
    const { canvas } = this;
    this.g.ticks.delete(this.tick);
    canvas.animate(
      [{ transform: 'rotate(-2.6deg)' }, { transform: 'rotate(-5deg) translate(-1050px, 60px)' }],
      { duration: 190, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' },
    ).onfinish = () => canvas.remove();
  }

  private update(dt: number): void {
    this.age += dt;
    const picture = Math.floor(this.age * PICTURES_PER_SECOND);
    if (picture === this.picture) return;
    this.picture = picture;
    this.draw();
  }

  // ---------------------------------------------------------------- the drawing
  private draw(): void {
    const { pen, sharpness } = this;
    /** Three drawings take turns, so that the ink breathes. */
    const nth = this.picture % 3;
    pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    pen.clearRect(0, 0, WIDTH, HEIGHT);
    this.fillPanel('#ff3d8b', 13, 13, 15);
    this.fillPanel('#fff6e4', 11);
    pen.save();
    this.fillPanel('#fffffe', 0);
    pen.clip();
    const { x, y, zoom } = this.g.world.lumi.drawn?.length ? DRAWN : MOUTH;
    const nearer = zoom * (1 + Math.min(1, this.age / 2.6) * 0.05);
    pen.translate(x, y);
    pen.scale(nearer, nearer);
    pen.drawImage(this.chin, -264 * CHIN_SIZE, -123 * CHIN_SIZE, 512 * CHIN_SIZE, 240 * CHIN_SIZE);
    this.drawBlush(-396, -146, nth);
    this.drawBlush(322, -168, nth);
    pen.rotate(0.006 * (nth - 1));
    pen.scale(1 + 0.004 * (nth - 1), 1);
    this.drawMouth(nth);
    pen.restore();
    this.drawEdges();
  }

  /** The crooked shape of the panel, `wider` on all sides. */
  private fillPanel(colour: string, wider: number, dx = 0, dy = 0): void {
    const { pen } = this;
    pen.beginPath();
    CORNERS.forEach(([x, y], i) => {
      const isLeft = i === 0 || i === 3;
      const isTop = i < 2;
      pen.lineTo(x + dx + (isLeft ? -wider : wider), y + dy + (isTop ? -wider : wider));
    });
    pen.closePath();
    pen.fillStyle = colour;
    pen.fill();
  }

  /** Six short pink strokes on her cheek. */
  private drawBlush(x: number, y: number, nth: number): void {
    for (let i = 0; i < 6; i++) {
      const left = x + i * 20;
      const low = y + 36 + ((i * 7 + nth * 2) % 5);
      const high = y - 10 - ((i * 5) % 7);
      stroke(this.pen, [[left, low, 2], [left + 8, y + 13, 5.5], [left + 20, high, 1.5]], '#ff86b4', 0.5, i + nth); // prettier-ignore
    }
  }

  private drawMouth(nth: number): void {
    const { near, pen } = this;
    const { drawn, talkLevel } = this.g.world.lumi;
    if (drawn?.length) {
      // In units of her drawing: there its middle is at 566, 454.
      const size = UNIT * DRAWN_SIZE.still;
      pen.scale(size, size * (1 + DRAWN_SIZE.speaking * talkLevel));
      pen.translate(-566, -454);
      paintDrawnMouth(pen, drawn, { shape: near, open: 0, color: LIP, seed: nth });
      return;
    }
    const pose = talkLevel < 0.2 ? 0 : talkLevel < 0.56 ? 1 : 2;
    const [x, y, width, height, left, top] = BIG_LIP_SHEET[POSES[near][pose]];
    const size = UNIT / BIG_LIP_PX;
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(this.lips, x, y, width, height, left * UNIT, top * UNIT, width * size, height * size);
  }

  /** Four lines of ink that cross at the corners. */
  private drawEdges(): void {
    CORNERS.forEach(([x, y], i) => {
      const [nextX, nextY] = CORNERS[(i + 1) % 4];
      const [dx, dy] = [nextX - x, nextY - y];
      const length = Math.hypot(dx, dy);
      const [alongX, alongY] = [dx / length, dy / length];
      stroke(
        this.pen,
        [
          [x - alongX * 12, y - alongY * 12, 3],
          [x + dx * 0.3, y + dy * 0.3 + (i % 2 ? 1.5 : -1.5), 12],
          [x + dx * 0.7, y + dy * 0.7, 9],
          [nextX + alongX * 14, nextY + alongY * 14, 2],
        ],
        '#07050b',
        0.5,
        i + 2,
      );
    });
  }
}
