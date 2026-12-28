/** One line of text over the picture, in one of four voices. It is written letter by letter, and it knows when it has been read. */
import type { Whence } from '../content/types.ts';
import { clear, h } from '../engine/dom.ts';
import { getLang } from '../engine/i18n.ts';
import { TILDE, spaceless, weigh, words, type Word } from '../engine/words.ts';
import { brushShape, paperShape, washShape } from './ink.ts';
import { settle } from './loud.ts';

/** Her painted mouth, her own handwriting, the paper that explains something, and whoever tells the story. */
export type Voice = 'speech' | 'writing' | 'paper' | 'tell';

const LETTERS_PER_SECOND: Record<Voice, number> = { speech: 44, writing: 30, paper: 90, tell: 62 };
/** At normal speed. A Chinese or Japanese sign takes as long as two letters. */
export const pace = (voice: Voice): number => LETTERS_PER_SECOND[voice] * (spaceless(getLang()) ? 0.5 : 1);

/** Stands for OK in a text about keys. It is drawn as the key itself: Enter, or the button of the pad that is in your hands (style.css). */
const OK_KEY = '\uE002';
/** While a line is written it rests at these signs for a moment, in seconds. The first ones are the short rests. */
const SHORT_REST = /[,:，、：；]/;
const REST = /[.!?…,:。！？，、：；~～]/;
const REST_S = { short: 0.1, long: 0.22 };
/** The strip of the teller hangs from the top down. If it is higher than this it is moved up, so that it ends above the edge of the picture. */
const TELLER = { highest: 176, bottom: 1066 };

export class Line {
  readonly el: HTMLElement;
  text = '';
  typing = false;
  /** Seconds since it came up. */
  age = 0;
  /** Somebody waits for a click on it, so it has been read when the next one comes. */
  asked = false;
  /** Seconds after which it leaves by itself. */
  leave = Infinity;
  /** She is not to be seen: her voice comes out of there. */
  from: Whence | null = null;

  private readonly body = h('span');
  private letters: HTMLElement[] = [];
  /** So many letters are there, and so many should be. */
  private shown = 0;
  private due = 0;
  private rest = 0;
  private speed = 1;
  /** The player has gone on: then it has been read. */
  private isSeen = false;
  /** What it says, in the language of this moment, and which shape its brush stroke has. */
  private say: () => string = () => '';
  private seed = 1;

  constructor(
    readonly voice: Voice,
    private readonly onLetter: (voice: Voice) => void,
  ) {
    this.el = h(`div.line.${voice}`, null, this.body);
  }

  get on(): boolean {
    return this.el.classList.contains('on');
  }

  /** Everybody has had the time to read it, slow readers too. Counted from the first letter. */
  get read(): boolean {
    if (!this.on) return true;
    const patience = Math.min(1.3, Math.max(0.7, this.speed));
    return !this.typing && (this.isSeen || this.age > (1 + weigh(this.text) * 0.065) / patience);
  }

  // ------------------------------------------------------------------ it comes and goes
  set(say: () => string, seed: number): void {
    Object.assign(this, { say, seed, text: say(), age: 0, leave: Infinity, asked: false, isSeen: false });
    Object.assign(this, { shown: 0, due: 0, rest: 0, typing: true });
    this.write();
    this.el.classList.remove('on', 'ready', 'dim');
    void this.el.offsetWidth; // now the browser knows that it was gone
    this.el.classList.add('on');
    // The strip of the teller is a grid: there the lines of text are one level deeper.
    settle(getComputedStyle(this.body).display === 'inline' ? this.el : this.body);
    this.paint();
  }

  /** The same sentence in another language: somebody has opened the options in the middle of it. */
  again(): void {
    if (!this.on) return;
    const looks = ['ready', 'dim'].filter((name) => this.el.classList.contains(name));
    const { age, asked, isSeen, leave } = this;
    this.set(this.say, this.seed);
    this.finish();
    this.el.classList.add(...looks);
    Object.assign(this, { age, asked, isSeen, leave });
  }

  /** All letters are there at once. */
  finish(): void {
    for (const letter of this.letters.slice(this.shown)) letter.classList.add('in');
    this.shown = this.letters.length;
    this.typing = false;
    this.el.style.setProperty('--wet', 'none');
  }

  skim(): void {
    this.finish();
    this.isSeen = true;
  }

  hide(): void {
    this.el.classList.remove('on', 'ready', 'dim');
    this.typing = false;
  }

  update(dt: number, isFast: boolean, speed: number): void {
    this.age += dt;
    this.speed = speed;
    if (!this.typing) return;
    if (isFast) return this.finish();
    this.rest -= dt;
    if (this.rest > 0) return;
    this.due += dt * pace(this.voice) * speed;
    this.writeOn();
    if (this.shown >= this.letters.length) this.finish();
    else if (this.voice === 'writing' && this.shown) this.wet(this.letters[this.shown - 1]);
  }

  private writeOn(): void {
    while (this.shown < this.letters.length && this.shown < this.due) {
      const letter = this.letters[this.shown++];
      letter.classList.add('in');
      const sign = letter.textContent!;
      const isHeard = this.shown % 2 || spaceless(getLang());
      if (isHeard && /[\p{L}\p{N}]/u.test(sign)) this.onLetter(this.voice);
      const next = this.letters[this.shown]?.textContent;
      if (this.voice === 'paper' || !next || TILDE.test(next) || !REST.test(sign)) continue;
      this.rest = SHORT_REST.test(sign) ? REST_S.short : REST_S.long;
      this.due = this.shown;
      return;
    }
  }

  // ------------------------------------------------------------------ its words
  /** Words in capitals are her mouth putting on a show: bigger and brighter. On paper they are terms. */
  private write(): void {
    const lang = getLang();
    const isLoud =
      this.voice === 'speech' || this.voice === 'paper' || (this.voice === 'tell' && spaceless(lang));
    const text = this.voice === 'paper' ? this.text.replace(/\bOK\b/g, OK_KEY) : this.text;
    clear(this.body);
    this.letters = [];
    for (const word of words(text, lang)) {
      if (word.space) this.body.append(' ');
      else this.append(word, this.spell(word, isLoud));
    }
    (this.body.lastElementChild ?? this.body).append(h('span.mark'));
  }

  private spell({ s: text, loud, sung }: Word, isLoud: boolean): HTMLElement {
    const isSung = sung && this.voice === 'speech';
    const word = h(`span.w${loud && isLoud ? '.loud' : ''}${isSung ? '.sung' : ''}`);
    for (const sign of text) {
      const isWave = isSung && TILDE.test(sign);
      const letter =
        sign === OK_KEY
          ? h('kbd.c', { 'data-b': 'A' }, 'Enter')
          : h(`span.c${isWave ? '.til' : ''}`, null, sign);
      if (isSung) letter.style.setProperty('--i', String(this.letters.length));
      this.letters.push(letter);
      word.append(letter);
    }
    return word;
  }

  /** Some words hang on the one before them: no line may end between the two. */
  private append({ hangs }: Word, word: HTMLElement): void {
    const before = hangs ? this.body.lastElementChild : null;
    if (!before) return this.body.append(word);
    const both = h('span.whole');
    before.replaceWith(both);
    both.append(before, word);
  }

  // ------------------------------------------------------------------ what lies behind them
  private paint(): void {
    const { el, seed, voice } = this;
    const { offsetWidth: width, offsetHeight: height } = el;
    if (voice === 'speech') el.dataset.from = this.from ?? '';
    // Three lines grow upwards and not over the edge.
    if (voice === 'tell') el.style.top = height > TELLER.highest ? `${TELLER.bottom - height}px` : '';
    if (voice === 'writing') {
      el.style.setProperty('--wash', washShape(width, height, this.rows(), (seed % 9) + 1));
      el.style.setProperty('--wet', 'inset(0 100% 0 0)');
    } else {
      const shape =
        voice === 'paper'
          ? paperShape(width, height, (seed % 9) + 1)
          : brushShape(width, height, (seed % 7) + 1);
      el.style.backgroundImage = shape;
    }
  }

  /** The rows of her handwriting: left, top, right and bottom of each. */
  private rows(): number[][] {
    const rows: number[][] = [];
    for (const child of this.body.children) {
      const { offsetLeft: left, offsetTop: top, offsetWidth, offsetHeight } = child as HTMLElement;
      const right = left + offsetWidth;
      const row = rows.at(-1);
      if (row && Math.abs(row[1] - top) < 20) row[2] = Math.max(row[2], right);
      else rows.push([left, top, right, top + offsetHeight]);
    }
    return rows;
  }

  /** The dark stroke behind her handwriting is painted while she writes: everything above the row of this letter, and the row as far as she has come. */
  private wet({ offsetLeft, offsetTop: top, offsetWidth, offsetHeight }: HTMLElement): void {
    const x = offsetLeft + offsetWidth;
    const bottom = top + offsetHeight + 5;
    const dry = `-60px -40px, 120% -40px, 120% ${top}px, ${x + 40}px ${top}px, ${x + 18}px ${bottom}px, -60px ${bottom}px`;
    this.el.style.setProperty('--wet', `polygon(${dry})`);
  }
}
