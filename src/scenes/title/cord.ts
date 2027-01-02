/**
 * The cord of the lamp in the sign: a tassel on a line that gives a little. When the line is slack it bows to one side,
 * so it never folds, whatever anybody does to it.
 */
import type { P3 } from '../../art/brush.ts';
import { DO_NOT_PULL } from '../../content/title.ts';
import { h } from '../../engine/dom.ts';
import { clamp } from '../../engine/ease.ts';
import type { Pt } from '../../engine/stage.ts';
import type { Game } from '../../game.ts';
import { LOGO } from '../../ui/logo.ts';
import { snug } from '../../ui/loud.ts';
import { CREAM, INK, ink, line, paper, PINK, spot, svg } from '../../ui/scrawl.ts';
import { onTheStage } from './sign.ts';
import './cord.css';

const LENGTH = 318;
/** It is always swung in steps of the same length, so that it behaves on slow machines too. In seconds. */
const STEP = 0.006;
/** More than this is never caught up with. */
const MOST_TO_CATCH_UP = 0.12;

/** A short pull without a hand: how long it takes, how soon it is down, and how far that is. */
const TUG = { seconds: 0.2, down: 0.13, far: 92 } as const;
/** A press that moves less than this is a click. */
const A_CLICK = 16;
/** A hand pulls the lamp off when the cord is this much longer than it is, and may do it again when it has let go this far. */
const PULLED = 66;
const LET_GO = 22;
/** The cord gives this much and no more. */
const GIVES = 112;
/** A hand holds the tassel a little below its upper end. */
const GRIP = 34;

const GRAVITY = 2300;
/** How stiff it is when it is pulled longer than it is, and how much of that swings back. */
const STIFF = 1500;
const DAMPED = 26;
const AIR = 0.7;
/** Faster than this it does not follow a hand, and does not hop back up either. */
const FASTEST = 900;
const FASTEST_HOP = 420;
/** The line is drawn through so many points. */
const POINTS = 9;

/** The tag is this wide and high, and its words have to fit in. */
const TAG = { wide: 118, high: 104, words: 84, size: 104 } as const;

export class Cord {
  readonly el = h('div.tm-cord', {
    html: `<svg width="1920" height="1080" viewBox="0 0 1920 1080"><path fill="${INK}"/><path fill="#ff9dc0"/></svg>`,
  });
  /** The tassel. It is the button. */
  readonly knob = h('button.tm-knob', { 'aria-label': 'lamp', html: svg(150, 210, tassel()) }, h('span.tag'));
  private readonly outline: SVGPathElement;
  private readonly core: SVGPathElement;

  /** It comes out from behind the wing and falls down next to the curtain. */
  private readonly top = onTheStage(LOGO.cord);
  private readonly end: Pt = { x: this.top.x + 26, y: this.top.y + LENGTH - 2 };
  private readonly speed: Pt = { x: 0, y: 0 };
  /** How far the middle of the line hangs to one side, because it lags behind the end. */
  private bow = 0;
  private bowSpeed = 0;
  private time = 0;
  private rest = 0;

  /** Where the hand is that holds it, and how far it has moved since it took hold. */
  private hand: Pt | null = null;
  private moved = 0;
  /** It has been let go since the last pull, so another one counts. */
  private armed = true;
  private tugLeft = 0;

  constructor(
    private readonly g: Game,
    private readonly onPull: () => void,
  ) {
    [this.outline, this.core] = this.el.querySelectorAll('path') as unknown as SVGPathElement[];
    this.el.append(this.knob);
    this.draw();
    this.letHandsIn();
  }

  /** What she wrote on the tag, on two lines: a longer tag would lie over her wrist while she rests her chin on her hands. */
  writeLabel(): void {
    const tag = this.knob.querySelector('.tag')!;
    const words = h('i', null, this.g.tr(DO_NOT_PULL));
    tag.replaceChildren(words);
    snug(words, TAG.words, TAG.size);
    tag.innerHTML = labelPaper();
    tag.append(words);
  }

  /** One short pull without a hand. */
  tug(): void {
    if (this.tugLeft <= 0 && !this.hand) this.tugLeft = TUG.seconds;
  }

  step(dt: number): void {
    this.rest = Math.min(MOST_TO_CATCH_UP, this.rest + dt);
    while (this.rest > STEP) {
      this.rest -= STEP;
      this.swing(STEP);
    }
    this.draw();
  }

  // ---------------------------------------------------------------- hands
  private letHandsIn(): void {
    const { g, knob } = this;
    let pointer = -1;
    let start: Pt = { x: 0, y: 0 };
    const placeOf = (event: PointerEvent): Pt => g.stage.map(event.clientX, event.clientY);

    knob.addEventListener('pointerdown', (event) => {
      pointer = event.pointerId;
      try {
        knob.setPointerCapture(pointer);
      } catch {
        // it works without
      }
      start = placeOf(event);
      this.moved = 0;
      this.hand = start;
      g.snd.sfx('ui_move', { vol: 0.4, rate: 0.7 });
    });
    knob.addEventListener('pointermove', (event) => {
      if (event.pointerId !== pointer) return;
      const place = placeOf(event);
      this.moved = Math.max(this.moved, Math.hypot(place.x - start.x, place.y - start.y));
      this.hand = place;
    });
    const letGo = (event: PointerEvent): void => {
      if (event.pointerId !== pointer) return;
      pointer = -1;
      this.hand = null;
      if (this.moved < A_CLICK) this.tug();
    };
    knob.addEventListener('pointerup', letGo);
    knob.addEventListener('pointercancel', letGo);
    knob.addEventListener('click', ({ detail }) => {
      const isByKey = detail === 0;
      if (isByKey) this.tug();
    });
  }

  // ---------------------------------------------------------------- how it moves
  private swing(dt: number): void {
    this.time += dt;
    const { end } = this;
    const before = end.x;
    const to = this.whereItIsPulled(dt);
    if (to) this.follow(to, dt);
    else this.hang(dt);
    // The middle of the line lags behind its end.
    const drag = (-(end.x - before) / dt) * 7;
    this.bowSpeed += (drag - this.bow * 90 - this.bowSpeed * 9) * dt;
    this.bow += this.bowSpeed * dt;
  }

  private whereItIsPulled(dt: number): Pt | null {
    const { end, hand, top } = this;
    const isHeld = hand && this.moved > 3;
    const held = isHeld ? { x: hand.x, y: hand.y - GRIP } : null;
    if (this.tugLeft <= 0) return held;
    const down = Math.sin(Math.min(1, (TUG.seconds - this.tugLeft) / TUG.down) * 1.57);
    const to = { x: end.x, y: top.y + LENGTH + TUG.far * down };
    this.tugLeft -= dt;
    if (this.tugLeft <= 0) this.onPull();
    return to;
  }

  /** It goes where the hand goes, as far as it can. */
  private follow(to: Pt, dt: number): void {
    const { end, speed, top } = this;
    const right = to.x - top.x;
    const down = to.y - top.y;
    const distance = Math.hypot(right, down) || 1;
    const length = Math.min(distance, LENGTH + GIVES);
    const part = Math.min(1, dt * 60);
    const x = end.x + (top.x + (right / distance) * length - end.x) * part;
    const y = end.y + (top.y + (down / distance) * length - end.y) * part;
    speed.x = clamp((x - end.x) / dt, -FASTEST, FASTEST);
    speed.y = clamp((y - end.y) / dt, -FASTEST, FASTEST);
    end.x = x;
    end.y = y;
    const isPull = this.hand && this.armed && this.moved > A_CLICK && distance > LENGTH + PULLED;
    if (isPull) {
      this.armed = false;
      this.onPull();
    } else if (distance < LENGTH + LET_GO) {
      this.armed = true;
    }
  }

  /** Nobody holds it: it falls, and the line holds it back. */
  private hang(dt: number): void {
    const { end, speed, top } = this;
    this.armed = true;
    const right = end.x - top.x;
    const down = end.y - top.y;
    const distance = Math.hypot(right, down) || 1;
    const along = { x: right / distance, y: down / distance };
    const draught = Math.sin(this.time * 0.9) * 26;
    const push = { x: draught, y: GRAVITY };
    if (distance > LENGTH) {
      const pull = (distance - LENGTH) * STIFF + (speed.x * along.x + speed.y * along.y) * DAMPED;
      push.x -= along.x * pull;
      push.y -= along.y * pull;
    }
    speed.x = (speed.x + push.x * dt) * (1 - AIR * dt);
    speed.y = (speed.y + push.y * dt) * (1 - AIR * dt);
    // It hops, it does not fly.
    const back = speed.x * along.x + speed.y * along.y;
    if (back < -FASTEST_HOP) {
      speed.x -= along.x * (back + FASTEST_HOP);
      speed.y -= along.y * (back + FASTEST_HOP);
    }
    end.x += speed.x * dt;
    end.y += speed.y * dt;
  }

  // ---------------------------------------------------------------- how it looks
  private draw(): void {
    const { end, knob } = this;
    const points = this.pointsOfTheLine();
    const thin = points.map(([x, y]): P3 => [x - 0.6, y, 3.6]);
    this.outline.setAttribute('d', ink(points, 3, 0.4, 4));
    this.core.setAttribute('d', ink(thin, 5, 0.3, 4));
    const [[x0, y0], [x1, y1]] = points.slice(-2);
    const turn = clamp(Math.atan2(-(x1 - x0), y1 - y0), -1.1, 1.1);
    const place = `${(end.x - 75).toFixed(1)}px, ${(end.y - 8).toFixed(1)}px`;
    knob.style.transform = `translate(${place}) rotate(${turn.toFixed(3)}rad)`;
  }

  /** From the sign to the tassel, bowed to one side by what is too long and by how it swings. */
  private pointsOfTheLine(): P3[] {
    const { bow, end, top } = this;
    const right = end.x - top.x;
    const down = end.y - top.y;
    const distance = Math.hypot(right, down) || 1;
    const aside = { x: -down / distance, y: right / distance };
    const tooLong = Math.sqrt(Math.max(0, LENGTH * LENGTH - distance * distance));
    const slack = Math.min(150, tooLong * 0.42);
    const most = clamp(bow * 0.5, -60, 60) + (bow < 0 ? -slack : slack);
    return Array.from({ length: POINTS }, (_, nth): P3 => {
      const t = nth / (POINTS - 1);
      const out = 4 * t * (1 - t) * (0.7 + 0.6 * t) * most;
      const isOdd = nth % 2;
      return [top.x + right * t + aside.x * out, top.y + down * t + aside.y * out, 9 + isOdd];
    });
  }
}

/** The paper tag and the thread that holds it. */
function labelPaper(): string {
  const { wide, high } = TAG;
  const thread: P3[] = [
    [8, 50, 3],
    [30, 40, 5],
    [52, 46, 4],
  ];
  const sheet = paper(wide + 22, high, { seed: 6, fill: '#fff3dc', drop: 6, line: 4.5, bow: 0.6 });
  return svg(
    wide + 60,
    112,
    `<path d="${ink(thread, 2)}" fill="${INK}"/><g transform="translate(34 4)">${sheet}</g>`,
  );
}

/** A pink tassel with a wooden bead, 150 x 210. */
function tassel(): string {
  const threads = Array.from({ length: 9 }, (_, nth) => nth);
  const outline = threads.map((nth) =>
    line(
      [
        [62 + nth * 3.4, 74, 6],
        [52 + nth * 6, 124, 13],
        [40 + nth * 9, 176 + Math.sin(nth * 2) * 12, 5],
      ],
      INK,
      nth + 2,
    ),
  );
  const wool = threads.map((nth) =>
    line(
      [
        [62 + nth * 3.4, 74, 3],
        [52 + nth * 6, 122, 8],
        [41 + nth * 8.7, 168 + Math.sin(nth * 2) * 12, 3],
      ],
      nth % 3 ? PINK : '#ff9dc0',
      nth + 2,
    ),
  );
  const bead = [
    spot(75, 34, 30, INK, 2),
    spot(74, 32, 22.5, '#ffc861', 3),
    spot(66, 24, 7, '#fff3dc', 4),
    line(
      [
        [88, 46, 3],
        [92, 32, 7],
        [84, 18, 3],
      ],
      '#e08a2b',
      5,
    ),
  ];
  const knot = [
    line(
      [
        [52, 66, 7],
        [75, 72, 13],
        [98, 65, 7],
      ],
      INK,
      6,
    ),
    line(
      [
        [56, 65, 3],
        [75, 69, 6],
        [94, 64, 3],
      ],
      CREAM,
      7,
    ),
  ];
  return [...outline, ...wool, ...bead, ...knot].join('');
}
