/** The evening paper on the counter, folded once. Nothing else ever happens in this town, so its front page is always a photo from her account. */
import type { P2 } from '../../art/brush.ts';
import { NEWS } from '../../content/collection.ts';
import { SHOP } from '../../content/shop.ts';
import type { Post } from '../../content/newspaper.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { loud } from '../../ui/loud.ts';
import { cap, note, win, type Pane } from '../../ui/parts.ts';
import { edges, svg } from '../../ui/scrawl.ts';
import { issueOf, keepIssue, todaysPost } from '../issues.ts';
import './newspaper.css';

const GREY_PAPER = '#efe6d2';
/** The second click of a double click must not put it away again. */
const DOUBLE_CLICK_MS = 450;
/** The photo on the folded page: a wide strip, with her whole face in it. */
const STRIP = { wide: 296, high: 122 };
/** How far down that strip lies on the photo (in percent). In all the others her face is in the middle. */
const FACE_AT: Readonly<Record<string, number>> = {
  d1a: 76,
  d1b: 56,
  d2a: 54,
  d3a: 66,
  d3b: 57,
  d4a: 58,
  d5a: 64,
  shop: 38,
};

/** In the save: this player has opened one of them, so nobody has to say any longer that this is possible. */
const HAS_READ_ONE = 'news.opened';

const photoUrl = ({ photo }: Post): string =>
  `url(${new URL(`art/news/${photo}.webp`, document.baseURI).href})`;

export class Newspaper {
  readonly el: HTMLElement;
  private readonly post: Post;
  /** Until somebody has opened one. */
  private readonly readMe: HTMLElement | null;

  constructor(
    private readonly g: Game,
    night: number,
  ) {
    const { taught, profile } = g.data;
    this.post = todaysPost(taught, { night, runs: profile.runs });
    this.readMe = taught.includes(HAS_READ_ONE) ? null : h('span.sp-readme', null, g.tr(NEWS.read));
    this.el = h(
      'button.sp-news',
      { onclick: () => this.read(), 'aria-label': g.tr(SHOP.newspaper), 'data-perch': 'right' },
      h('b.sp-masthead', null, g.tr(SHOP.newspaper)),
      photo(this.post, STRIP.wide, STRIP.high),
      // The same button of a pad opens the notebook at the table.
      cap('note'),
    );
    requestAnimationFrame(() => note(this.el, { seed: 41, drop: 8, fill: GREY_PAPER, line: 4 }));
    if (this.readMe) this.el.append(this.readMe);
  }

  read(): void {
    this.g.first(HAS_READ_ONE);
    this.readMe?.remove();
    readIssue(this.g, this.post);
  }

  /** You take it with you. Tomorrow there is another one. */
  takeAlong(): void {
    keepIssue(this.g, this.post);
  }
}

/** The whole front page, close to your eyes. Any key puts it away. */
export function readIssue(g: Game, post: Post): Pane {
  g.snd.sfx('page', { vol: 0.7 });
  const putAway = (): void => {
    if (pane.nav.grace.counts()) pane.close();
  };
  const pane = win(g, {
    w: 860,
    h: 1010,
    rot: -1.5,
    cls: 'sp-front',
    tape: false,
    sheet: { seed: 41, fill: GREY_PAPER, drop: 16 },
    bare: true,
    key: (key) => (key === 'ok' || key === 'note') && (putAway(), true),
  });
  pane.page.append(
    h('span.sp-away', null, cap('back')),
    h('b.sp-masthead', null, g.tr(SHOP.newspaper)),
    h(
      'div.dateline',
      null,
      h('span', null, g.tr(SHOP.issue, { n: issueOf(post) })),
      h('span', null, g.tr(SHOP.weather)),
    ),
    photo(post, 600),
    ...herPost(g, post),
  );
  pane.page.parentElement!.addEventListener('click', putAway);
  pane.nav.grace.begin(DOUBLE_CLICK_MS);
  return pane;
}

/** What she has written below the photo, and the name of the account. */
export const herPost = (g: Game, post: Post): HTMLElement[] =>
  'glows' in post ? headline(post.glows) : whisper(g.tr(post.nolights));

/** Her painted mouth, loud as always. */
const headline = (text: T): HTMLElement[] => [
  h('p.headline', null, ...loud(text)),
  h('small', null, '@lumi.glows'),
];

/** Her own hand. Hardly anybody knows this account. */
const whisper = (text: string): HTMLElement[] => [h('p.whisper', null, text), h('small', null, '@nolights')];

/** A photo in a frame of ink. */
export function photo(post: Post, wide: number, high = wide): HTMLElement {
  const corners: P2[] = [
    [2, 2],
    [wide - 2, 2],
    [wide - 2, high - 2],
    [2, high - 2],
  ];
  const style = {
    width: `${wide}px`,
    height: `${high}px`,
    backgroundImage: photoUrl(post),
    backgroundPositionY: `${FACE_AT[post.photo] ?? 50}%`,
  };
  return h('i.sp-photo', { style }, h('i', { html: svg(wide, high, edges(corners, 5, 4, 3)) }));
}
