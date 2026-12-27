/** The evening paper on the counter. Nothing else ever happens in this town, so its front page is always a photo from her account. */
import type { P2 } from '../../art/brush.ts';
import { frontPage, type Post } from '../../content/newspaper.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { loud } from '../../ui/loud.ts';
import { note, win } from '../../ui/parts.ts';
import { edges, svg } from '../../ui/scrawl.ts';
import { comeUp } from './paper.ts';
import { A_LOOK_MS } from './wishes.ts';
import './newspaper.css';

/** From the masthead down to her chin. */
const HER_FACE = 292;

const photoUrl = ({ photo }: Post): string =>
  `url(${new URL(`art/post/${photo}.webp`, document.baseURI).href})`;

export class Newspaper {
  readonly el: HTMLElement;
  private readonly post: Post;
  private readonly issue: number;

  constructor(
    private readonly g: Game,
    { seed, night }: Run,
  ) {
    this.issue = night + 1;
    this.post = frontPage(seed, night);
    this.el = h(
      'button.sp-news',
      { onclick: () => this.read(), 'aria-label': g.tr(SHOP.newspaper) },
      h('b.sp-masthead', null, g.tr(SHOP.newspaper)),
      photo(this.post, 300),
    );
    this.el.addEventListener('pick', () => comeUp(this.el, HER_FACE));
    requestAnimationFrame(() => note(this.el, { seed: 41, drop: 8, fill: '#efe6d2', line: 4 }));
  }

  /** The whole front page, close to your eyes. */
  private read(): void {
    const { g, post, issue } = this;
    g.snd.sfx('page', { vol: 0.7 });
    let putAway = (): void => {};
    const { page, close } = win(g, {
      w: 860,
      h: 1010,
      rot: -1.5,
      cls: 'sp-front',
      tape: false,
      sheet: { seed: 41, fill: '#efe6d2', drop: 16 },
      bare: true,
      key: (key) => key === 'ok' && putAway(),
    });
    page.append(
      h('b.sp-masthead', null, g.tr(SHOP.newspaper)),
      h(
        'div.dateline',
        null,
        h('span', null, g.tr(SHOP.issue, { n: issue })),
        h('span', null, g.tr(SHOP.weather)),
      ),
      photo(post, 600),
      ...('glows' in post ? headline(post.glows) : whisper(g.tr(post.nolights))),
    );
    page.parentElement!.addEventListener('click', () => putAway());
    // Not at once, or a double click would open and close it.
    void g.dir.wait(A_LOOK_MS).then(() => (putAway = close));
  }
}

/** Her painted mouth, loud as always. */
const headline = (text: T): HTMLElement[] => [
  h('p.headline', null, ...loud(text)),
  h('small', null, '@lumi.glows'),
];

/** Her own hand. Hardly anybody knows this account. */
const whisper = (text: string): HTMLElement[] => [h('p.whisper', null, text), h('small', null, '@nolights')];

/** A photo in a frame of ink. */
function photo(post: Post, size: number): HTMLElement {
  const [near, far] = [2, size - 2];
  const corners: P2[] = [
    [near, near],
    [far, near],
    [far, far],
    [near, far],
  ];
  return h(
    'i.sp-photo',
    { style: { width: `${size}px`, height: `${size}px`, backgroundImage: photoUrl(post) } },
    h('i', { html: svg(size, size, edges(corners, 5, 4, 3)) }),
  );
}
