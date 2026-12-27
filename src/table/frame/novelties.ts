/** Everything that can be new after a run, as things that hang from the ceiling: lamps, tricks, strings, a tariff. */
import { RESULT, START } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { News } from '../../rules/books.ts';
import type { DeedId } from '../../rules/deeds.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import { stringKind, type StringId } from '../../rules/strings.ts';
import { TARIFFS } from '../../rules/tariffs.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';
import { note } from '../../ui/parts.ts';
import { line, svg } from '../../ui/scrawl.ts';
import { trickUrl } from '../trickart.ts';
import { Garland } from './garland.ts';
import { hangingLamp, setLook } from './hanglamp.ts';
import { stampMark } from './stamp.ts';
import './novelties.css';

/** One thing that comes down, and what stands on its paper. */
export interface Novelty {
  el: HTMLElement;
  /** "New lamp" */
  kind: string;
  name: string;
  text: T;
  /** What it was earned with. */
  deed?: DeedId;
  /** It comes down dark, as a shape. */
  lightUp: () => void;
}

/** Higher than the ceiling, wherever it hangs. */
const LONG_CORD = 700;

/** `size` is the size of the lamps, 1 is as large as over the table. */
export function noveltiesOf(
  g: Game,
  { deeds, tariff }: Pick<News, 'deeds' | 'tariff'>,
  size: number,
): Novelty[] {
  const things = deeds.flatMap(({ deed, lamps, tricks, strings }) => [
    ...lamps.map((id) => newLamp(g, id, deed, size)),
    ...tricks.map((id) => newTrick(g, id, deed, size)),
    ...strings.map((id) => newString(g, id, deed, size)),
  ]);
  if (tariff) things.push(newTariff(g, tariff, size));
  return things;
}

export const countNovelties = ({ deeds, tariff }: News): number =>
  deeds.reduce((sum, { lamps, tricks, strings }) => sum + lamps.length + tricks.length + strings.length, 0) +
  (tariff ? 1 : 0);

/** Nobody can choose it before it is down. */
const hung = (size: number, ...things: HTMLElement[]): HTMLElement =>
  h('button.fr-new', { style: `--size:${size}`, disabled: true }, ...things);
const cord = (): HTMLElement => h('i.fr-cord');

function newLamp(g: Game, id: LampId, deed: DeedId, size: number): Novelty {
  const lamp = hangingLamp(id, { look: 'shape', size, cable: LONG_CORD });
  const { name, text } = lampKind(id);
  return {
    el: hung(size, lamp),
    kind: g.tr(RESULT.newLamp),
    name: g.tr(name),
    text,
    deed,
    lightUp: () => setLook(lamp, 'lit'),
  };
}

function newTrick(g: Game, id: TrickId, deed: DeedId, size: number): Novelty {
  const { name, text } = trickKind(id);
  const picture = h('img.fr-dark', { src: trickUrl(id), alt: '', draggable: false });
  return {
    el: hung(size, cord(), picture),
    kind: g.tr(RESULT.newTrick),
    name: g.tr(name),
    text,
    deed,
    lightUp: () => picture.classList.remove('fr-dark'),
  };
}

function newString(g: Game, id: StringId, deed: DeedId, size: number): Novelty {
  const { name, text } = stringKind(id);
  const width = 140 * size;
  const garland = new Garland(id, { look: 'shape', width, size: size * 0.44, sag: 12 });
  const hanger = h('span.fr-hanger', { html: hangerArt(width) });
  const el = hung(size, cord(), hanger, garland.el);
  return {
    el,
    kind: g.tr(RESULT.newString),
    name: g.tr(name),
    text,
    deed,
    lightUp: () => garland.setLook('lit'),
  };
}

/** Both ends of the little string are tied to one cord. */
const hangerArt = (width: number): string =>
  svg(
    width,
    50,
    line(
      [
        [0, 50, 4],
        [width / 2, 0, 4],
        [width, 50, 4],
      ].map(([x, y, w]) => [x, y, w]),
      '#17101f',
      2,
      0.2,
    ),
    'style="overflow:visible"',
  );

function newTariff(g: Game, tariff: number, size: number): Novelty {
  const mark = stampMark(String(tariff), { size: 64 * size, colour: '#d9155a', turn: -6, seed: 8 });
  const card = h('span.fr-card.fr-dark', null, mark);
  requestAnimationFrame(() => note(card, { seed: 5, drop: 6, line: 4 }));
  return {
    el: hung(size, cord(), card),
    kind: g.tr(RESULT.newTariff),
    name: g.tr(START.tariff, { n: tariff }),
    text: TARIFFS[tariff - 1],
    lightUp: () => card.classList.remove('fr-dark'),
  };
}
