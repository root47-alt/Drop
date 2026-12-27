/** The evening paper on the counter. Nothing else ever happens in this town, so its front page is always a photo from her account. */
import { POSTS, type Post } from '../../content/newspaper.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { loud } from '../../ui/loud.ts';
import { note, paint, win } from '../../ui/parts.ts';
import { edges, svg } from '../../ui/scrawl.ts';

const photoUrl = ({ photo }: Post): string =>
  `url(${new URL(`art/post/${photo}.webp`, document.baseURI).href})`;

export class Newspaper {
  readonly el: HTMLElement;
  private readonly post: Post;

  constructor(
    private readonly g: Game,
    { seed, night }: Run,
  ) {
    this.post = POSTS[(seed + night) % POSTS.length];
    this.el = h(
      'button.sp-news',
      { onclick: () => this.read(), 'aria-label': g.tr(SHOP.newspaper) },
      h('b.masthead', null, g.tr(SHOP.newspaper)),
      photo(this.post, 300),
    );
    requestAnimationFrame(() => note(this.el, { seed: 41, drop: 8, fill: '#efe6d2', line: 4 }));
  }

  /** The whole front page, close to your eyes. */
  private read(): void {
    const { g, post } = this;
    g.snd.sfx('page', { vol: 0.7 });
    const { page, close } = win(g, {
      w: 860,
      h: 1010,
      rot: -1.5,
      cls: 'sp-front',
      tape: false,
      sheet: { seed: 41, fill: '#efe6d2', drop: 16 },
      bare: true,
    });
    page.append(
      h('b.masthead', null, g.tr(SHOP.newspaper)),
      photo(post, 640),
      ...('glows' in post ? headline(post.glows) : whisper(g.tr(post.nolights))),
    );
    page.parentElement!.addEventListener('click', close);
  }
}

/** Her painted mouth, loud as always. */
const headline = (text: T): HTMLElement[] => [
  h('p.headline', null, ...loud(text)),
  h('small', null, '@lumi.glows'),
];

/** Her own hand. Hardly anybody knows this account. */
const whisper = (text: string): HTMLElement[] => [h('p.whisper', null, text), h('small', null, '@nolights')];

function photo(post: Post, size: number): HTMLElement {
  const el = h('i.photo', {
    style: { width: `${size}px`, height: `${size}px`, backgroundImage: photoUrl(post) },
  });
  const frame = h('i.frame', { html: svg(size, size, edges([[2, 2], [size - 2, 2], [size - 2, size - 2], [2, size - 2]], 5, 4, 3)) }); // prettier-ignore
  el.append(frame);
  return el;
}
