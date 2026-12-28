/** Sets up a table for a test: exactly these lamps, exactly these cards, exactly these lies. */
import type { LampId } from '../../src/rules/lamps.ts';
import type { Card, Claim, Event, Part, Run, Slips } from '../../src/rules/model.ts';
import { finishRound } from '../../src/rules/night.ts';
import type { PictureId } from '../../src/rules/pictures.ts';
import { newRun, play } from '../../src/rules/run.ts';
import { newLamp } from '../../src/rules/shop.ts';
import type { StickerId } from '../../src/rules/stickers.ts';

/** Any picture, or the odd card. */
export type CardName = PictureId | 'blackout';

/** A run on its third night, without house rules, kisses, free cards and dust, so that only the thing under test happens. */
export function tableWith(lamps: readonly (LampId | null)[], seed = 1): Run {
  const run = newRun(seed);
  run.night = 2;
  run.dust = 0;
  run.limit = 1_000_000;
  run.sockets = Array.from({ length: 8 }, (_, socket) => (lamps[socket] ? newLamp(lamps[socket]) : null));
  run.stats.cards = 1;
  run.table.free = false;
  run.table.kissed = [];
  run.table.meter = { volts: 0, amps: 1 };
  return run;
}

/** Puts these cards into her fan. The first one is card 0. */
export function layCards(run: Run, ...names: CardName[]): void {
  run.table.fan = names.map((name): Card => {
    const picture = name === 'blackout' ? null : run.pictures.find(({ id }) => id === name)!;
    return { picture, open: false };
  });
}

export function putSticker(run: Run, picture: PictureId, sticker: StickerId): void {
  run.pictures.find(({ id }) => id === picture)!.sticker = sticker;
}

/** Lets these parts of her point at these cards. Whether one lies follows from the card. */
export function letPoint(run: Run, ...claims: [Part, number][]): void {
  run.table.claims = claims.map(([part, card]): Claim => ({
    part,
    card,
    lie: run.table.fan[card].picture !== null,
  }));
}

export function setSlips(run: Run, slips: Partial<Record<Part, Slips>>): void {
  Object.assign(run.table.slips, slips);
}

/** On the first round of a run she kisses no lamp. Tests stay in that round for ever, so that nothing works twice by chance. */
function withoutKisses(run: Run): void {
  run.stats.rounds = 0;
}

/** Takes the card with this name, whoever points at it, and returns what happened. */
export function take(run: Run, name: CardName, ...pointing: Part[]): Event[] {
  const card = run.table.fan.findIndex(({ picture }) => (picture?.id ?? 'blackout') === name);
  letPoint(run, ...pointing.map((part): [Part, number] => [part, card]));
  withoutKisses(run);
  return listen((tell) => play(run, { do: 'take', card }, tell));
}

/** Takes the Blackout and says the wrong word. */
export function loseRound(run: Run): Event[] {
  run.table.fan = [...run.table.fan.filter(({ picture }) => picture), { picture: null, open: false }];
  run.table.free = false;
  const events = take(run, 'blackout');
  return run.phase === 'word' ? [...events, ...say(run, 'wrong')] : events;
}

export function say(run: Run, word: 'right' | 'wrong'): Event[] {
  const { rightWord } = run.table;
  const wrongWord = rightWord === 'mine' ? 'yours' : 'mine';
  return listen((tell) => play(run, { do: 'say', word: word === 'right' ? rightWord : wrongWord }, tell));
}

export function flip(run: Run): Event[] {
  withoutKisses(run);
  return listen((tell) => play(run, { do: 'switch' }, tell));
}

/** Sends exactly this much light to her head, whatever lies on the table. */
export const shine = (run: Run, watts: number): Event[] =>
  listen((tell) => finishRound({ run, tell }, watts));

export function listen(action: (tell: (event: Event) => void) => void): Event[] {
  const heard: Event[] = [];
  action((event) => heard.push(event));
  return heard;
}

export const has = (events: readonly Event[], type: Event['type']): boolean =>
  events.some((event) => event.type === type);

/** The watts that went to her head. */
export function wattsIn(events: readonly Event[]): number {
  const event = events.find((one) => one.type === 'to her head');
  return event?.type === 'to her head' ? event.watts : 0;
}
