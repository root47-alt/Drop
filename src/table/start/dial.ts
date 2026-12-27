/**
 * The tariffs, on the dial of an old electricity meter: eight numbers, a red needle,
 * and one signal lamp for every tariff that you have won with this string.
 */
import { h } from '../../engine/dom.ts';
import { HARDEST_TARIFF } from '../../rules/tariffs.ts';
import { INK, line, spot } from '../../ui/scrawl.ts';
import './dial.css';

/** All of this is measured in the painting (public/art/frame/meter.webp). */
const PAINTING = { width: 484, height: 608 };
const MIDDLE = { x: 240, y: 224 };
const NUMBERS = 118;
const SIGNALS = 190;
/** The needle turns from lower left to lower right, like the hand of a clock. */
const FIRST_TURN = -130;
const LAST_TURN = 130;

const TARIFFS = Array.from({ length: HARDEST_TARIFF }, (_, i) => i + 1);

const turnOf = (tariff: number): number =>
  FIRST_TURN + ((tariff - 1) / (HARDEST_TARIFF - 1)) * (LAST_TURN - FIRST_TURN);

function placeOf(tariff: number, distance: number): { x: number; y: number } {
  const angle = (turnOf(tariff) * Math.PI) / 180;
  return { x: MIDDLE.x + distance * Math.sin(angle), y: MIDDLE.y - distance * Math.cos(angle) };
}

export interface DialState {
  tariff: number;
  /** The hardest one that is open. */
  open: number;
  /** Tariffs that were won with the chosen string. */
  won: readonly number[];
}

export class TariffDial {
  readonly el: HTMLElement;
  private readonly needle: SVGGElement;

  constructor(pick: (tariff: number) => void) {
    this.el = h('div.sd', { html: drawing() });
    this.needle = this.el.querySelector<SVGGElement>('.sd-needle')!;
    this.el.addEventListener('click', (e) => {
      const target = e.target as Element;
      const number = target.closest<SVGElement>('[data-tariff]')?.dataset.tariff;
      if (number) pick(Number(number));
    });
  }

  show({ tariff, open, won }: DialState): void {
    this.needle.style.transform = `rotate(${turnOf(tariff)}deg)`;
    for (const mark of this.el.querySelectorAll<SVGElement>('[data-tariff]')) {
      const number = Number(mark.dataset.tariff);
      mark.classList.toggle('chosen', number === tariff);
      mark.classList.toggle('locked', number > open);
      mark.classList.toggle('won', won.includes(number));
    }
  }

  /** The needle wants to go there, but something holds it. */
  refuse(from: number, to: number): void {
    const start = turnOf(from);
    const most = start + (turnOf(to) - start) * 0.45;
    const turns = [start, most, start + (most - start) * 0.6, most, start];
    this.needle.animate(
      turns.map((turn) => ({ transform: `rotate(${turn}deg)` })),
      { duration: 420, easing: 'ease-in-out' },
    );
  }
}

// ------------------------------------------------------------------ the drawing

function drawing(): string {
  const { width, height } = PAINTING;
  const picture = `<image href="art/frame/meter.webp" width="${width}" height="${height}"/>`;
  return `<svg viewBox="0 0 ${width} ${height}">${picture}${TARIFFS.map(mark).join('')}${needle()}</svg>`;
}

/** One tariff: its signal lamp on the ring, its tick and its number. All of it can be pressed. */
function mark(tariff: number): string {
  const signal = placeOf(tariff, SIGNALS);
  const number = placeOf(tariff, NUMBERS);
  const [from, to] = [placeOf(tariff, 143), placeOf(tariff, 157)];
  const field = placeOf(tariff, (NUMBERS + SIGNALS) / 2);
  return (
    `<g data-tariff="${tariff}">` +
    `<circle class="sd-field" cx="${field.x}" cy="${field.y}" r="62"/>` +
    `<circle class="sd-glow" cx="${signal.x}" cy="${signal.y}" r="30"/>` +
    spot(signal.x, signal.y, 19, INK, tariff) +
    `<g class="sd-off">${spot(signal.x, signal.y, 13, '#4a3f5c', tariff + 2)}</g>` +
    `<g class="sd-on">${spot(signal.x, signal.y, 14, '#ffd45c', tariff + 2)}${spot(signal.x - 4, signal.y - 5, 4, '#fff', 3)}</g>` +
    line(
      [
        [from.x, from.y, 7],
        [to.x, to.y, 8],
      ],
      INK,
      tariff,
    ) +
    `<text x="${number.x}" y="${number.y}">${tariff}</text>` +
    `</g>`
  );
}

/** Drawn as if it pointed straight up. */
function needle(): string {
  const { x, y } = MIDDLE;
  const hand = (thicker: number, colour: string): string =>
    line(
      [
        [x, y + 46, 15 + thicker],
        [x, y + 18, 11 + thicker],
        [x, y - 40, 8 + thicker],
        [x, y - 88, 3 + thicker],
      ],
      colour,
      4,
      0.4,
    );
  const hub = spot(x, y, 21, INK, 6) + spot(x - 5, y - 6, 6, '#8d86a0', 7);
  return `<g class="sd-needle">${hand(7, INK)}${hand(0, '#d9153a')}${hub}</g>`;
}
