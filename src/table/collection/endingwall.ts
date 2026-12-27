/** The fourteen last pictures, pinned to the wall as photos. What is missing is black, and its paper says how to get there. */
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { ENDING } from '../../content/frame.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { ENDING_IDS, endingKind, type EndingId } from '../../rules/endings.ts';
import { cap, lettering } from '../../ui/parts.ts';
import { peg, svg } from '../../ui/scrawl.ts';
import { showEnding } from '../ending.ts';
import { emptyPhoto, endingPhoto } from '../frame/endingphoto.ts';
import type { Board, Exhibit } from './exhibit.ts';
import type { Showcase } from './showcase.ts';
import './endingwall.css';

const SMALL = 214;
const LARGE = 540;
/** The white below the large one, where it says what a click does. */
const FOOT = 58;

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
    button.addEventListener('click', () => (isSeen ? void this.lookBack(id) : this.showcase.touch()));
    return button;
  }

  /** You are back in that night, until you have seen the photo. Meanwhile nothing on the wall can be chosen. */
  private async lookBack(id: EndingId): Promise<void> {
    const { g } = this;
    const nav = g.navs.at(-1)!;
    g.snd.sfx('page');
    nav.on = false;
    nav.root.inert = true;
    await showEnding(g, id, false);
    nav.root.inert = false;
    nav.on = true;
    g.playMusic('title', 0.8);
    g.snd.ambience('room', undefined, 0.8);
  }

  private exhibit(id: EndingId, isSeen: boolean): Exhibit {
    const { g } = this;
    const { name, closer } = ENDING_WORDS[id];
    const way = h('p.co-advice', null, g.tr(endingKind(id).hint));
    if (!isSeen) {
      const lines = [h('h2', null, g.tr(ENDING.missing)), h('hr'), way];
      return { state: 'unknown', things: [onCord(emptyPhoto(LARGE, 3, FOOT))], lines };
    }
    const lines = [h('h2', null, lettering(g.tr(name), 2)), h('p', null, g.tr(closer)), h('hr'), way];
    const photo = endingPhoto(id, LARGE, 3, FOOT);
    photo.append(h('b.co-again', null, g.tr(ENDING.again), cap('ok')));
    return { state: 'yours', things: [onCord(photo)], lines, look: MEMORIES[id] };
  }
}

const onCord = (photo: HTMLElement): HTMLElement =>
  h('span.co-large.co-photo', null, h('i.fr-cord'), photo, h('i.co-pin', { html: svg(60, 110, peg(5)) }));
