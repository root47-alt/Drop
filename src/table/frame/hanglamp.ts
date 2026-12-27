/** A painted lamp on its cable, made of HTML: for the pages before and after a run, and for the collection. */
import { h } from '../../engine/dom.ts';
import type { LampId } from '../../rules/lamps.ts';
import { lampUrl } from '../lampart.ts';
import './hanglamp.css';

/** `shape`: nobody has seen this lamp yet, so there is only its black outline. */
export type LampLook = 'lit' | 'off' | 'shape';

export interface LampOptions {
  look: LampLook;
  /** 1 is as large as over the table. */
  size?: number;
  /** Length of the cable above the lamp, in stage pixels. */
  cable?: number;
}

/** What the page needs to know about a painting (public/art/lamps/lamps.json). */
interface Measures {
  w: number;
  h: number;
  ax: number;
  ay: number;
  gx: number;
  gy: number;
  light: string;
}

const LOOKS: readonly LampLook[] = ['lit', 'off', 'shape'];
/** Its painting stands in for every lamp that has none yet, in the colour of that lamp. */
const STAND_IN: LampId = 'gold';
const PLAIN_COLOURS: Partial<Record<LampId, string>> = {
  warm: 'ffa847',
  red: 'ff4036',
  rose: 'ff5c99',
  mint: '73ffad',
  violet: '9e73ff',
};

let measures: Partial<Record<LampId, Measures>> = {};
let loading: Promise<void> | null = null;

/** Every page that shows lamps waits for this once. */
export function loadLampMeasures(): Promise<void> {
  return (loading ??= fetch(new URL('lamps.json', lampUrl(STAND_IN)))
    .then((answer) => answer.json())
    .then((all) => {
      measures = all;
    }));
}

/** The element is a point: the end of the cable. The lamp hangs below it, the cable goes up from it. */
export function hangingLamp(id: LampId, { look, size = 1, cable = 40 }: LampOptions): HTMLElement {
  const painted = measures[id];
  const place = painted ?? measures[STAND_IN]!;
  const colour = painted?.light ?? PLAIN_COLOURS[id] ?? place.light;
  const picture = lampUrl(painted ? id : STAND_IN);
  const pixels = (value: number): string => `${value * size}px`;
  const lamp = h('span.hl', {
    style: variables({
      light: `#${colour}`,
      w: pixels(place.w),
      h: pixels(place.h),
      x: pixels(-place.ax),
      y: pixels(-place.ay),
      gx: pixels(place.gx - place.ax),
      gy: pixels(place.gy - place.ay),
      cable: `${cable}px`,
      size,
    }),
  });
  lamp.append(
    h('i.hl-cable'),
    h('i.hl-glow'),
    h('img.hl-picture', { src: picture, alt: '', draggable: false }),
  );
  if (!painted) lamp.append(h('i.hl-tint', { style: variables({ picture: `url(${picture})` }) }));
  setLook(lamp, look);
  return lamp;
}

/** CSS variables, as the text of a style attribute. */
const variables = (values: Record<string, string | number>): string =>
  Object.entries(values)
    .map(([name, value]) => `--${name}:${value}`)
    .join(';');

export function setLook(lamp: HTMLElement, look: LampLook): void {
  for (const each of LOOKS) lamp.classList.toggle(`is-${each}`, each === look);
}

/** Somebody has touched it, or it has just been let down. */
export function swing(lamp: HTMLElement, degrees = 9): void {
  const at = (part: number): Keyframe => ({ transform: `rotate(${degrees * part}deg)` });
  lamp.animate([at(0), at(1), at(-0.7), at(0.42), at(-0.22), at(0.1), at(0)], {
    duration: 1500,
    easing: 'ease-in-out',
  });
}
