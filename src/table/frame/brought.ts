/** The thing that a deed brings, as a small picture with its name. It needs nothing that has to be loaded first, so it can also come up in the middle of a round. */
import { RESULT } from '../../content/frame.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Reward } from '../../rules/goals.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import { stringKind, type StringId } from '../../rules/strings.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';
import { lampUrl } from '../lampart.ts';
import { trickUrl } from '../trickart.ts';
import { cable, hangsAt } from './garland.ts';
import './brought.css';

export interface Brought {
  /** "New lamp" */
  kind: string;
  name: string;
  /** What it does. */
  text: string;
  picture: HTMLElement;
}

/** Every deed brings one thing: a lamp, a trick or a string. */
export function broughtBy(g: Game, { brings: { lamps, tricks, strings } }: Reward): Brought[] {
  return [
    ...lamps.map((id) => aboutLamp(g, id, RESULT.newLamp)),
    ...tricks.map((id) => ({
      kind: g.tr(RESULT.newTrick),
      ...inWords(g, trickKind(id)),
      picture: trickPicture(id),
    })),
    ...strings.map((id) => ({
      kind: g.tr(RESULT.newString),
      ...inWords(g, stringKind(id)),
      picture: stringPicture(id),
    })),
  ];
}

export const aboutLamp = (g: Game, id: LampId, kind: T): Brought => ({
  kind: g.tr(kind),
  ...inWords(g, lampKind(id)),
  picture: pictureOf(lampUrl(id), 'lamp'),
});

const inWords = (g: Game, { name, text }: Record<'name' | 'text', T>): Pick<Brought, 'name' | 'text'> => ({
  name: g.tr(name),
  text: g.tr(text),
});

const pictureOf = (url: string, what: string): HTMLElement =>
  h(`i.fr-brought.${what}`, { style: { backgroundImage: `url(${url})` } });

const trickPicture = (id: TrickId): HTMLElement => pictureOf(trickUrl(id), 'trick');

/** The size of the little string before it is fitted into its place. */
const STRING = { wide: 100, sag: 16 };

/** Its lamps on a short cable. */
function stringPicture(id: StringId): HTMLElement {
  const { lamps } = stringKind(id);
  const hang = (lamp: LampId, nth: number): HTMLElement => {
    const part = (nth + 0.5) / lamps.length;
    const place = { left: `${part * 100}%`, top: `${hangsAt(part, STRING.sag) + 14}%` };
    return h('i', { style: { ...place, backgroundImage: `url(${lampUrl(lamp)})` } });
  };
  return h(
    'i.fr-brought.string',
    null,
    h('i.wire', { html: cable(STRING.wide, STRING.sag) }),
    ...lamps.map(hang),
  );
}
