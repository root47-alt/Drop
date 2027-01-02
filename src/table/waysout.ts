/**
 * You hold the Blackout. Guessing a word is only one way out, and the sign on the table names every other one that
 * exists right now: pay a part of her, give her the lamp she has kissed, or let a love letter speak.
 */
import { TABLE } from '../content/table.ts';
import type { T } from '../engine/i18n.ts';
import type { Choice, Part, Round } from '../rules/model.ts';
import { mustBeTrue, mustLie } from '../rules/slips.ts';

type WayOut = keyof typeof TABLE.waysOut;
type Translate = (text: T, values?: Record<string, string | number>) => string;

/** The cheapest one first. */
export function waysOut(possible: readonly Choice[]): WayOut[] {
  const count = (what: Choice['do']): number => possible.filter((choice) => choice.do === what).length;
  const ways: WayOut[] = [];
  if (count('bribe')) ways.push('pay');
  if (count('give')) ways.push(count('give') > 1 ? 'oneOfTheLamps' : 'lamp');
  if (count('trick')) ways.push('letter');
  return ways;
}

/** "Not sure? Pay a part 2 dust or use your love letter." Nothing at all if you can only guess. */
export function advice(
  ways: readonly WayOut[],
  { price, tr, language }: { price: number; tr: Translate; language: string },
): string {
  if (!ways.length) return '';
  const [first, ...others] = ways.map((way) => tr(TABLE.waysOut[way], { n: price }));
  const inOneSentence = [first, ...others.map(withSmallLetter)];
  const list = new Intl.ListFormat(language, { type: 'disjunction' }).format(inOneSentence);
  return tr(TABLE.notSure, { ways: list });
}

/** What you buy from a part that has only lies left, or none: you would know the word. Nothing at all if it can do both. */
export function certainty({ magic, slips }: Round, part: Part): T | null {
  if (magic.sweet === part || mustBeTrue(slips[part])) return TABLE.noLiesThere;
  return mustLie(slips[part]) ? TABLE.onlyLiesThere : null;
}

const withSmallLetter = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

/**
 * What a word can do for you now. `learnedTo`: only so many parts of her still point by themselves.
 * Once you have paid another one, that is no longer what is new.
 */
export function stakes({ magic, wordClaims }: Round, learnedTo: number | null, tr: Translate): string {
  if (magic.honest) return tr(TABLE.cannotLieNow);
  if (wordClaims.length !== learnedTo) return tr(wordClaims.length === 1 ? TABLE.oneTagSaysIt : TABLE.sayIt);
  const { one, many } = TABLE.sheHasLearned;
  return tr(learnedTo === 1 ? one : many, { n: learnedTo });
}
