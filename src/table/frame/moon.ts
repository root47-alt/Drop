/**
 * A little moon for a lamp: she has fallen asleep under it, and the run was won.
 * With the easiest tariff it is a thin crescent. Every harder one lets it grow, and the hardest makes it full.
 */
import { h } from '../../engine/dom.ts';
import { HARDEST_TARIFF } from '../../rules/tariffs.ts';
import { at, flow, INK, spot, svg } from '../../ui/scrawl.ts';
import './moon.css';

const SIZE = 54;
const MIDDLE = SIZE / 2;
const RADIUS = 20;
const YELLOW = '#ffd45c';
const DARK_SIDE = '#43317a';
/** Points along one side of the moon. */
const POINTS = 12;

export function moonFor(tariff: number): HTMLElement {
  const behind = spot(MIDDLE, MIDDLE, RADIUS + 5, INK, tariff);
  const disc = spot(MIDDLE, MIDDLE, RADIUS, DARK_SIDE, tariff + 3);
  const light = at(flow(litSide(tariff / HARDEST_TARIFF)), YELLOW);
  return h('i.fr-moon', { html: svg(SIZE, SIZE, behind + disc + light) });
}

/** The outline of its bright part, 0..1: down the right side, and back up along the border of the shadow. */
function litSide(part: number): [number, number][] {
  const side = (width: number, nth: number): [number, number] => {
    const angle = Math.PI * (nth / POINTS - 0.5);
    return [MIDDLE + RADIUS * width * Math.cos(angle), MIDDLE + RADIUS * Math.sin(angle)];
  };
  const steps = Array.from({ length: POINTS + 1 }, (_, nth) => nth);
  return [...steps.map((nth) => side(1, nth)), ...steps.map((nth) => side(1 - 2 * part, POINTS - nth))];
}

/** It is stuck on: large at first, and then it sits. */
export function stick(moon: HTMLElement): void {
  moon.animate(
    [
      { transform: 'scale(2.4) rotate(-40deg)', opacity: 0 },
      { transform: 'scale(.86) rotate(4deg)', opacity: 1, offset: 0.6 },
      { transform: 'none' },
    ],
    { duration: 260, easing: 'ease-out' },
  );
}
