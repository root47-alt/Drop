/** The sign with the name of the game: two moth wings, and a lamp between them that somebody can switch off. */
import { ALL_NIGHTS, NOTHING_IS_SAVED } from '../../allnights.ts';
import { DEMO } from '../../demo.ts';
import { h } from '../../engine/dom.ts';
import type { Pt } from '../../engine/stage.ts';
import type { Game } from '../../game.ts';
import { LOGO, sign } from '../../ui/logo.ts';
import { lettering } from '../../ui/parts.ts';
import { paper, svg, tape } from '../../ui/scrawl.ts';
import './sign.css';

/** Where it hangs on the stage. `turn` is in degrees. */
const PLACE = { x: 14, y: 20, width: 1000, turn: -1.6 } as const;
const SCALE = PLACE.width / LOGO.w;
/** The middle of the lamp in the drawing, and how far around it a finger still touches the glass. */
const [BULB_X, BULB_Y, BULB_RADIUS] = LOGO.bulb;
/** The height of the eyes on the wings in the drawing. */
const EYES_Y = 110;
/** Where those eyes look when there is no pointer: at her face. */
const HER_FACE: Pt = { x: 1380, y: 420 };
/** Further away than this, and the eyes cannot turn any more. */
const AS_FAR_AS_THEY_LOOK = 420;

/** Where a point of the drawing ends up on the stage. */
export function onTheStage([x, y]: readonly number[]): Pt {
  const turn = PLACE.turn * 0.01745;
  const right = (x - BULB_X) * SCALE;
  const down = y * SCALE;
  return {
    x: PLACE.x + BULB_X * SCALE + right * Math.cos(turn) - down * Math.sin(turn),
    y: PLACE.y + right * Math.sin(turn) + down * Math.cos(turn),
  };
}

export class Sign {
  readonly el = h('div.tm-sign', {
    style: `left:${PLACE.x}px;top:${PLACE.y}px;width:${PLACE.width}px;height:${Math.round(LOGO.h * SCALE)}px;--turn:${PLACE.turn}deg`,
  });
  private readonly lit = h('div.on', { html: sign(PLACE.width, true) });
  private readonly dead = h('div.dead');
  /** Where the eyes on the wings look right now. */
  private gaze: Pt = { x: 0, y: 0 };

  constructor(g: Game) {
    this.el.append(this.dead, this.lit);
    if (DEMO) this.el.append(taped('demo', 270, h('b', null, lettering('DEMO', 9))));
    if (ALL_NIGHTS) this.el.append(taped('open', 420, h('p', null, g.tr(NOTHING_IS_SAVED))));
  }

  /** The dark sign costs as much to draw as the bright one, so it is made while nobody waits for it. */
  drawTheDarkOne(): void {
    if (!this.dead.firstChild) this.dead.innerHTML = sign(PLACE.width, false);
  }

  lightUp(isOn: boolean): void {
    this.lit.classList.toggle('off2', !isOn);
  }

  /** It drops into the picture and swings until it hangs straight. */
  fallIn(): void {
    const { turn } = PLACE;
    this.el.animate(
      [
        { transform: 'translateY(-520px) rotate(5deg)' },
        { transform: `rotate(${turn - 2.4}deg)`, offset: 0.55 },
        { transform: `rotate(${turn + 1}deg)`, offset: 0.8 },
        { transform: `rotate(${turn}deg)` },
      ],
      { duration: 760, easing: 'ease-out' },
    );
  }

  isOnTheBulb({ x, y }: Pt): boolean {
    const bulb = onTheStage([BULB_X, BULB_Y]);
    return Math.hypot(x - bulb.x, y - bulb.y) < BULB_RADIUS * SCALE;
  }

  /** Somebody has touched it. */
  wobble(): void {
    const { turn } = PLACE;
    this.el.animate(
      [
        { transform: `rotate(${turn}deg)` },
        { transform: `rotate(${turn + 1.7}deg)`, offset: 0.22 },
        { transform: `rotate(${turn - 0.9}deg)`, offset: 0.55 },
        { transform: `rotate(${turn}deg)` },
      ],
      { duration: 460, easing: 'ease-out' },
    );
  }

  /** The lamp goes out twice and comes back. */
  flicker(): void {
    this.drawTheDarkOne();
    const darkness = [0, 1, 1, 0, 0, 1, 0];
    const offsets = [0, 0.12, 0.3, 0.34, 0.6, 0.68, 0.8];
    const frames = (opacityOf: (dark: number) => number): Keyframe[] =>
      darkness.map((dark, nth) => ({
        opacity: opacityOf(dark),
        offset: offsets[nth],
        easing: 'step-end',
      }));
    this.lit.animate(
      frames((dark) => 1 - dark),
      420,
    );
    this.dead.animate(
      frames((dark) => dark),
      420,
    );
  }

  /** The eyes on the wings follow the pointer. Without one they look at her. */
  watch(pointer: Pt | null): void {
    const eyes = onTheStage([BULB_X, EYES_Y]);
    const to = pointer ?? HER_FACE;
    const right = to.x - eyes.x;
    const down = to.y - eyes.y;
    const distance = Math.hypot(right, down) || 1;
    const far = Math.min(1, distance / AS_FAR_AS_THEY_LOOK);
    const x = Math.round((right / distance) * far * 9);
    const y = Math.round((down / distance) * far * 5);
    if (x === this.gaze.x && y === this.gaze.y) return;
    this.gaze = { x, y };
    this.el.style.setProperty('--ex', `${x}px`);
    this.el.style.setProperty('--ey', `${y}px`);
  }
}

/** A small paper that sticks to the sign. */
function taped(cls: string, wide: number, text: HTMLElement): HTMLElement {
  const sheet = paper(wide, 118, { seed: 12, fill: '#fff3dc', drop: 7, line: 5 });
  const strip = `<g transform="translate(${wide / 2 - 43} -16) rotate(-5)">${tape(88, 34, 5)}</g>`;
  const html = svg(wide, 118, sheet + strip, 'style="overflow:visible"');
  return h(`div.tm-taped.${cls}`, { style: { width: `${wide}px` }, html }, text);
}
