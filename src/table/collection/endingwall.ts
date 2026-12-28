/** The fourteen last pictures, pinned to the wall as photos. What is missing is black, and its paper says how to get there. */
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { ENDING } from '../../content/frame.ts';
import type { Pose } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { ENDING_IDS, endingKind, type EndingId } from '../../rules/endings.ts';
import { cap, lettering } from '../../ui/parts.ts';
import { peg, svg } from '../../ui/scrawl.ts';
import { lookBack } from '../ending.ts';
import { emptyPhoto, endingPhoto } from '../frame/endingphoto.ts';
import { mouthOnThePhoto } from '../hermouth.ts';
import type { Board, Exhibit } from './exhibit.ts';
import type { Showcase } from './showcase.ts';
import './endingwall.css';

const SMALL = 214;
/** In the white below it stands what a click does. */
const LARGE = { width: 540, seed: 3, foot: 58 };

/** She has been there, and she remembers. */
const MEMORIES: Partial<Record<EndingId, Pose>> = {
  goodnight: { eyes: 'sly', mouth: 'grin' },
  window: { eyes: 'away', mouth: 'smile', ant: 'flat', hands: 'cheek' },
  sleep: { eyes: 'calm', mouth: 'smile' },
  stairs: { eyes: 'away', mouth: 'pout', ant: 'droop' },
  bzzt: { eyes: 'happy', mouth: 'laugh', ant: 'twitch', hands: 'hush' },
  specimen: { eyes: 'cross', mouth: 'pout', ant: 'flat' },
  winner: { eyes: 'happy', mouth: 'laugh', ant: 'up', hands: 'heart' },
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
    const picture = isSeen
      ? endingPhoto(id, mouthOnThePhoto(this.g, id), { width: SMALL, seed: nth })
      : emptyPhoto({ width: SMALL, seed: nth });
    const button = h(`button.co-ending.is-${isSeen ? 'yours' : 'unknown'}`, null, picture);
    button.addEventListener('pick', () => this.showcase.show(this.exhibit(id, isSeen)));
    button.addEventListener('click', () => (isSeen ? void this.lookBack(id) : this.showcase.touch()));
    return button;
  }

  private async lookBack(id: EndingId): Promise<void> {
    const { g } = this;
    await lookBack(g, id, mouthOnThePhoto(g, id));
    g.playMusic('title', 0.8);
    g.snd.ambience('room', undefined, 0.8);
  }

  private exhibit(id: EndingId, isSeen: boolean): Exhibit {
    const { g } = this;
    const { name, closer } = ENDING_WORDS[id];
    const way = h('p.co-advice', null, g.tr(endingKind(id).hint));
    if (!isSeen) {
      const lines = [h('h2', null, g.tr(ENDING.missing)), h('hr'), way];
      return { state: 'unknown', things: [onCord(emptyPhoto(LARGE))], lines };
    }
    const lines = [h('h2', null, lettering(g.tr(name), 2)), h('p', null, g.tr(closer)), h('hr'), way];
    const photo = endingPhoto(id, mouthOnThePhoto(g, id), LARGE);
    photo.append(h('b.co-again', null, g.tr(ENDING.again), cap('ok')));
    return { state: 'yours', things: [onCord(photo)], lines, look: MEMORIES[id] };
  }
}

const onCord = (photo: HTMLElement): HTMLElement =>
  h('span.co-large.co-photo', null, h('i.fr-cord'), photo, h('i.co-pin', { html: svg(60, 110, peg(5)) }));
