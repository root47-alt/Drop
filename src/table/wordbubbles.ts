/**
 * You hold the Blackout and may say one word: "Mine!" or "Yours!". One of them makes her take it back.
 * Two speech bubbles, one on each side of the card. The parts of her that point at a word pin their tag to it.
 */
import { TABLE } from '../content/table.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import type { Part, Slips, Word, WordClaim } from '../rules/model.ts';
import { area, CREAM, edges, PINK, svg } from '../ui/scrawl.ts';
import type { P2 } from '../art/brush.ts';
import type { TagPictures, Verdict } from './tags.ts';

const WORDS: readonly Word[] = ['mine', 'yours'];
const OTHER: Record<Word, Word> = { mine: 'yours', yours: 'mine' };
const GOLD = '#ffd23d';
const WIDTH = 380;
const HEIGHT = 250;
/** Before you answer her, you have to have seen that she asks. */
const TIME_TO_SEE_MS = 700;
/** The middle of each bubble on the stage. */
const PLACES: Record<Word, readonly [number, number]> = { mine: [604, 662], yours: [1316, 662] };
/** From the middle of a bubble to its end that is further away from her. */
const OUTWARDS = 200;
/** Corners of the bubble. Its tail points down at you, because it is you who speaks. */
const OUTLINE: P2[] = [
  [26, 58],
  [190, 40],
  [352, 54],
  [364, 112],
  [350, 176],
  [236, 186],
  [196, 238],
  [178, 188],
  [32, 180],
  [14, 118],
];

export class WordBubbles {
  readonly el = h('div.tb-words.off');
  /** Since when you see them, on the clock of `performance.now()`. */
  private openedAt = 0;
  /** She asks again in this round, and only so many parts of her give themselves away now. Null if they are not fewer than before. */
  learnedTo: number | null = null;
  /** So many of them pointed when she asked for the first time. */
  private atFirst = 0;
  private readonly bubbles: Record<Word, HTMLButtonElement>;
  private onWord: (word: Word) => void = () => {};

  constructor(
    private readonly g: Game,
    private readonly tags: TagPictures,
  ) {
    this.bubbles = { mine: this.makeBubble('mine'), yours: this.makeBubble('yours') };
    this.el.append(this.bubbles.mine, this.bubbles.yours);
  }

  private makeBubble(word: Word): HTMLButtonElement {
    const [x, y] = PLACES[word];
    const place = { left: `${x - WIDTH / 2}px`, top: `${y - HEIGHT / 2}px` };
    const bubble = h(
      `button.tb-bubble.${word}`,
      // It turns pink when it is chosen. The moth of the keys would only sit beside her mouth.
      { style: place, onclick: () => this.onWord(word), 'data-perch': 'none' },
      h('span.skin', { html: bubbleShape(CREAM) }),
      h('span.skin.hot', { html: bubbleShape(PINK) }),
      h('span.skin.gold', { html: bubbleShape(GOLD) }),
      h('span.word', null, this.g.tr(TABLE[word])),
      h('span.tags'),
    );
    return bubble as HTMLButtonElement;
  }

  /** Both bubbles, in the order in which keys and pads walk through them. */
  get buttons(): HTMLElement[] {
    return WORDS.map((word) => this.bubbles[word]);
  }

  /** So many milliseconds are left until you have seen what she asks. */
  get untilSeen(): number {
    return Math.max(0, this.openedAt + TIME_TO_SEE_MS - performance.now());
  }

  get isOpen(): boolean {
    return !this.el.classList.contains('off');
  }

  /** The bubbles pop up, without tags. */
  open(): void {
    this.openedAt = performance.now();
    this.el.classList.remove('off');
    for (const word of WORDS) this.bubbles[word].classList.remove('said', 'unsaid', 'right', 'wrong');
    this.clearTags();
    this.allow(null);
  }

  close(): void {
    this.el.classList.add('off');
  }

  /** She asks for the `nth` time in this round, and so many parts of her point at a word. */
  count(pointing: number, nth: number): void {
    if (nth === 1) this.atFirst = pointing;
    this.learnedTo = nth > 1 && pointing < this.atFirst ? pointing : null;
  }

  /** She thinks again: nobody points at a word any more. */
  clearTags(): void {
    for (const word of WORDS) this.tagsOf(word).replaceChildren();
  }

  /** Neither of them has been chosen yet: both lean towards you. */
  nod(): void {
    for (const button of this.buttons) {
      const leaning = { translate: '0 14px' };
      button.animate([leaning, { translate: '0 0' }], { duration: 240, easing: 'ease-out' });
    }
  }

  /** From now on a word can be said, or with null no more. */
  allow(onWord: ((word: Word) => void) | null): void {
    this.onWord = onWord ?? (() => {});
    for (const button of Object.values(this.bubbles)) button.disabled = !onWord;
  }

  /** Where the tags of a bubble hang: the end of the chalk line. */
  tagPlace(word: Word): [number, number] {
    const [x, y] = PLACES[word];
    return [x, y - HEIGHT / 2 + 10];
  }

  /** A part of her points at this word. */
  tag({ part, word }: Omit<WordClaim, 'lie'>, slips: Slips): void {
    this.tagsOf(word).append(this.tagPicture(part, this.tags.openPicture(part, slips)));
  }

  /** You have said one of them. The tags show who lied. */
  say(said: Word | null, claims: readonly WordClaim[]): void {
    this.allow(null);
    for (const word of WORDS) this.bubbles[word].classList.add(word === said ? 'said' : 'unsaid');
    this.judge(claims);
  }

  /** Now one sees which word saves the round, also if you have said the other one. */
  reveal(said: Word, works: boolean): void {
    const right = works ? said : OTHER[said];
    this.bubbles[right].classList.add('right');
    this.bubbles[OTHER[right]].classList.add('wrong');
  }

  /** From here stars can fly without coming near her face. */
  outerEnd(word: Word): [x: number, y: number] {
    const [x, y] = PLACES[word];
    return [x + (word === 'mine' ? -1 : 1) * OUTWARDS, y];
  }

  /** These tags show whether they lie. */
  judge(claims: readonly WordClaim[]): void {
    for (const { part, word, lie } of claims) {
      const verdict: Verdict = lie ? 'lie' : 'truth';
      const judged = this.tagPicture(part, this.tags.judgedPicture(part, verdict));
      this.tagsOf(word).querySelector(`[data-part=${part}]`)?.replaceWith(judged);
    }
  }

  private tagPicture(part: Part, picture: HTMLCanvasElement): HTMLElement {
    picture.dataset.part = part;
    return picture;
  }

  private tagsOf(word: Word): HTMLElement {
    return this.bubbles[word].querySelector('.tags')!;
  }
}

/** Also for the pictures of the comic (pause/props.ts). */
export function bubbleShape(fill: string): string {
  return svg(WIDTH, HEIGHT, area(OUTLINE, fill, false) + edges(OUTLINE, 9, 4, 5));
}
