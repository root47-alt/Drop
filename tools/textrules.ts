/** The rules of docs/WRITING.md that a script can check. Every rule looks at one text and says what is wrong, or nothing. */

/**
 * What a text is. Her painted mouth: `say` in the scenes, `bark` at the card table, `post` on the phone.
 * Her own hand: `write` in the scenes, `note` at the card table. White paper: everything else.
 */
export type Kind =
  'say' | 'bark' | 'post' | 'write' | 'note' | 'paper' | 'tell' | 'ask' | 'name' | 'rule' | 'label';

export interface Text {
  where: string;
  kind: Kind;
  en: string;
  es: string;
}

/** The most letters in English and in Spanish. */
const LIMITS: Record<Kind, [number, number]> = {
  say: [90, 105],
  bark: [61, 70],
  post: [140, 160],
  write: [110, 125],
  note: [70, 80],
  paper: [150, 170],
  tell: [150, 170],
  ask: [32, 38],
  name: [30, 32],
  rule: [90, 100],
  label: [150, 170],
};

const MOUTH: readonly Kind[] = ['say', 'bark'];
const OWN_HAND: readonly Kind[] = ['write', 'note'];
/** The game itself speaks. It never uses her words. */
const GAME: readonly Kind[] = ['paper', 'tell', 'name', 'rule'];

const FORBIDDEN_EN =
  /\b(lonely|loneliness|dying|dies|die|dead|killed?|kills|sexy|drunk|sober|drinks?|drank|uwu|senpai|baby|darling|naughty|somehow|testament)\b/i;
/** `cachar` is harmless in Mexico and rude in Peru: whoever sees through a lie does `atrapar`. (`\b` does not know é and ó.) */
const FORBIDDEN_ES =
  /(?<!\p{L})(vosotros|vuestr[oa]s?|os vais|muert[oa]s?|morir|matar|borrach[oa]s?|sobri[oa]s?|sexy|te amo|bebé|travies[oa]|traviesit[oa]|coger|cach(a|as|an|o|ó|é|ar|amos|aste|aron|ad[oa]s?|ando))(?!\p{L})/iu;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
/** Short words that are written with capitals anyway. */
const NOT_LOUD = ['OK', 'ID', 'LED', 'AM', 'TV', 'LEDS', 'W', 'V', 'A'];

const inBoth = ({ en, es }: Text, english: RegExp, spanish: RegExp): boolean =>
  english.test(en) === spanish.test(es);
const inEither = ({ en, es }: Text, pattern: RegExp): boolean => pattern.test(en) || pattern.test(es);
const tildes = (text: string): number => text.split('~').length - 1;
const loudWords = (text: string): string[] =>
  (text.match(/\p{Lu}{2,}/gu) ?? []).filter((word) => !NOT_LOUD.includes(word));

type Rule = (text: Text) => string | false;

const RULES: readonly Rule[] = [
  ({ en, es }) => (!en.trim() || !es.trim()) && 'empty text',
  ({ kind, en }) =>
    en.length > LIMITS[kind][0] && `English too long for ${kind}: ${en.length} > ${LIMITS[kind][0]}`,
  ({ kind, es }) =>
    es.length > LIMITS[kind][1] && `Spanish too long for ${kind}: ${es.length} > ${LIMITS[kind][1]}`,

  // Three voices, and everybody can hear which one it is.
  (text) =>
    OWN_HAND.includes(text.kind) && inEither(text, /\p{Lu}/u) && 'capital letter in her own handwriting',
  (text) => OWN_HAND.includes(text.kind) && inEither(text, /lampy|lamparita/i) && '"lampy" is a mouth word',
  (text) =>
    OWN_HAND.includes(text.kind) && inEither(text, /mommy|mami\b|~/i) && 'Mommy and the tilde are the mouth',
  (text) =>
    ['name', 'rule'].includes(text.kind) &&
    inEither(text, /mommy|mami\b|lampy|lamparita/i) &&
    'the game never uses her words',
  (text) => GAME.includes(text.kind) && inEither(text, /~/) && 'tilde outside her mouth',
  ({ kind, en }) =>
    [...OWN_HAND, 'tell', 'paper'].includes(kind) &&
    /\blove you\b/i.test(en) &&
    !/thirty-one/.test(en) &&
    '"love you" belongs to the mouth',

  // The same person in both languages.
  (text) =>
    MOUTH.includes(text.kind) &&
    !inBoth(text, /lampy/i, /lamparita/i) &&
    'lampy / lamparita should appear in both or neither',
  (text) =>
    MOUTH.includes(text.kind) &&
    !inBoth(text, /\bmommy/i, /\bmami\b/i) &&
    'Mommy / Mami should appear in both or neither',
  ({ kind, en, es }) =>
    [...MOUTH, 'post'].includes(kind) &&
    (tildes(en) !== tildes(es) || tildes(en) > 2) &&
    'tildes: the same number in both languages, two at most',

  ({ kind, en }) => kind === 'say' && loudWords(en).length > 6 && 'too much shouting',
  ({ kind, en, es }) =>
    kind === 'bark' &&
    Math.max(loudWords(en).length, loudWords(es).length) > 3 &&
    'too much shouting for a short line',

  ({ en }) => FORBIDDEN_EN.test(en) && `forbidden word: ${en.match(FORBIDDEN_EN)![0]}`,
  ({ es }) => FORBIDDEN_ES.test(es) && `forbidden word: ${es.match(FORBIDDEN_ES)![0]}`,
  (text) => inEither(text, EMOJI) && 'emoji',
  (text) => inEither(text, /[—–]/) && 'dash: use a full stop or a comma',
  ({ es }) => es.includes('¿') !== es.includes('?') && 'Spanish question marks',
  ({ es }) => es.includes('¡') !== es.includes('!') && 'Spanish exclamation marks',
];

export const problemsOf = (text: Text): string[] =>
  RULES.map((rule) => rule(text)).filter((problem): problem is string => !!problem);
