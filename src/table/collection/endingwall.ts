/** The fourteen last pictures, pinned to the wall as photos. What is missing is black, and its paper says how to get there. */
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { ENDING } from '../../content/frame.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { ENDING_IDS, endingKind, type EndingId } from '../../rules/endings.ts';
import { lettering } from '../../ui/parts.ts';
import { peg, svg } from '../../ui/scrawl.ts';
import { emptyPhoto, endingPhoto } from '../frame/endingphoto.ts';
import type { Board, Exhibit } from './exhibit.ts';
import type { Showcase } from './showcase.ts';
import './endingwall.css';

const SMALL = 214;
const LARGE = 540;

/** She has been there, and she remembers. */
const MEMORIES: Partial<Record<EndingId, Pose>> = {
  goodnight: { eyes: 'sly', mouth: 'grin' },
  window: { eyes: 'away', mouth: 'smile', ant: 'flat' },
  sleep: { eyes: 'calm', mouth: 'smile' },
  stairs: { eyes: 'away', mouth: 'pout', ant: 'droop' },
  bzzt: { eyes: 'happy', mouth: 'laugh', ant: 'twitch' },
  specimen: { eyes: 'cross', mouth: 'pout', ant: 'flat' },
  winner: { eyes: 'happy', mouth: 'laugh', ant: 'up' },
};

export class EndingWall implements Board {
  readonly el = h('div.co-endings');
  readonly first: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    const photos = ENDING_IDS.map((id, nth) => this.photo(id, nth));
    this.el.append(...photos);
    this.first = photos[0];
  }

  private photo(id: EndingId, nth: number): HTMLElement {
    const isSeen = this.g.data.profile.endings.includes(id);
    const picture = isSeen ? endingPhoto(id, SMALL, nth) : emptyPhoto(SMALL, nth);
    const button = h(`button.co-ending.is-${isSeen ? 'yours' : 'unknown'}`, null, picture);
    button.addEventListener('pick', () => this.showcase.show(this.exhibit(id, isSeen)));
    button.addEventListener('click', () => this.showcase.touch());
    return button;
  }

  private exhibit(id: EndingId, isSeen: boolean): Exhibit {
    const { g } = this;
    const { name, closer } = ENDING_WORDS[id];
    const way = h('p.co-advice', null, g.tr(endingKind(id).hint));
    if (!isSeen) {
      const lines = [h('h2', null, g.tr(ENDING.missing)), h('hr'), way];
      return { state: 'unknown', things: [onCord(emptyPhoto(LARGE, 3))], lines };
    }
    const lines = [h('h2', null, lettering(g.tr(name), 2)), h('p', null, g.tr(closer)), h('hr'), way];
    return { state: 'yours', things: [onCord(endingPhoto(id, LARGE, 3))], lines, look: MEMORIES[id] };
  }
}

const onCord = (photo: HTMLElement): HTMLElement =>
  h('span.co-large.co-photo', null, h('i.fr-cord'), photo, h('i.co-pin', { html: svg(60, 110, peg(5)) }));
