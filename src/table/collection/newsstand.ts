/** The Evening Bulb: every issue that you have taken home from Watt's counter. Choose one, and you can read it again. */
import { NEWS } from '../../content/collection.ts';
import type { Post } from '../../content/newspaper.ts';
import { SHOP } from '../../content/shop.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { cap } from '../../ui/parts.ts';
import { onPaper } from '../frame/onpaper.ts';
import { hasIssue, issueOf, ISSUES } from '../issues.ts';
import { herPost, photo, readIssue } from '../shop/newspaper.ts';
import type { Board, Exhibit } from './exhibit.ts';
import { onCord } from './oncord.ts';
import type { Showcase } from './showcase.ts';
import './newsstand.css';

const GREY_PAPER = '#efe6d2';
const IN_THE_DARK = '#2a1d4c';
/** How large the photo is. */
const SMALL = { wide: 152, high: 124 };
const LARGE = { wide: 268, high: 250 };

/** She is proud of what her painted mouth has posted. The other account is a little embarrassing. */
const PROUD: Pose = { eyes: 'happy', mouth: 'grin', ant: 'up' };
const SHY: Pose = { eyes: 'away', mouth: 'smile', ant: 'flat' };

export class NewsStand implements Board {
  readonly el = h('div.co-news');
  readonly first: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    const papers = ISSUES.map((post) => this.paper(post));
    this.el.append(...papers);
    this.first = papers.findLast((paper) => !paper.querySelector('.dark')) ?? papers[0];
  }

  private paper(post: Post): HTMLElement {
    const isYours = hasIssue(this.g.data.taught, post);
    const page = isYours ? this.frontPage(post, SMALL) : this.missing(post);
    const button = h('button.co-issue', null, page);
    button.addEventListener('pick', () => this.showcase.show(isYours ? this.yours(post) : this.notYet(post)));
    button.addEventListener('click', () => (isYours ? readIssue(this.g, post) : this.showcase.touch()));
    return button;
  }

  /** Folded once, as on the counter. */
  private frontPage(post: Post, { wide, high }: typeof SMALL): HTMLElement {
    const name = h('b.sp-masthead', null, this.g.tr(SHOP.newspaper));
    return this.page(post, GREY_PAPER, name, photo(post, wide, high));
  }

  private missing(post: Post): HTMLElement {
    const page = this.page(post, IN_THE_DARK, h('b.co-nopost', null, '?'));
    page.classList.add('dark');
    return page;
  }

  private page(post: Post, fill: string, ...front: HTMLElement[]): HTMLElement {
    const number = h('small', null, this.g.tr(SHOP.issue, { n: issueOf(post) }));
    const page = h('span.co-page', null, ...front, number);
    return onPaper(page, { seed: issueOf(post), fill, drop: 8, line: 4 });
  }

  // ------------------------------------------------------------------ in front of her

  private yours(post: Post): Exhibit {
    const { g } = this;
    const page = this.frontPage(post, LARGE);
    page.lastChild!.replaceWith(h('b.co-read', null, g.tr(NEWS.read), cap('ok')));
    const look = 'glows' in post ? PROUD : SHY;
    const open = (): void => void readIssue(g, post);
    return { state: 'yours', things: [onCord(page, 'yours')], lines: herPost(g, post), look, open };
  }

  private notYet(post: Post): Exhibit {
    const { g } = this;
    const lines = [h('h2', null, g.tr(NEWS.notRead)), h('hr'), h('p', null, g.tr(NEWS.whereToGet))];
    return { state: 'unknown', things: [onCord(this.missing(post), 'seen')], lines };
  }
}
