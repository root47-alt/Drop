/**
 * The last pictures of all runs, pinned to the wall as photos. What is missing is black, and its paper says how to get there.
 * One that is earned already, while another picture went first, is still developing.
 */
import { DEVELOPING } from '../../content/collection.ts';
import { ENDING_WORDS } from '../../content/endinglines.ts';
import { ENDING } from '../../content/frame.ts';
import type { Pose } from '../../content/types.ts';
import { ENDINGS_HERE } from '../../edition.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { endingKind, type EndingId } from '../../rules/endings.ts';
import { cap, lettering } from '../../ui/parts.ts';
import { lookBack } from '../ending.ts';
import { developingPhoto, emptyPhoto, endingPhoto, type Paper } from '../frame/endingphoto.ts';
import { checkbox } from '../frame/checkbox.ts';
import { mouthOnThePhoto } from '../hermouth.ts';
import type { Board, Exhibit } from './exhibit.ts';
import { photoOnCord } from './oncord.ts';
import type { Showcase } from './showcase.ts';
import './endingwall.css';

/** You have seen it. You have earned it. Or it is still to be earned. */
type Stage = 'yours' | 'developing' | 'missing';

/** Three photos in a row, or two large ones if there are only a few. */
const WALL =
  ENDINGS_HERE.length > 6
    ? { columns: 3, column: 258, row: 172, photo: 214 }
    : { columns: 2, column: 387, row: 252, photo: 330 };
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
  readonly el = h('div.co-endings', {
    style: `--columns:${WALL.columns};--column:${WALL.column}px;--row:${WALL.row}px`,
  });
  readonly first: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly showcase: Showcase,
  ) {
    const photos = ENDINGS_HERE.map((id, nth) => this.photo(id, nth));
    this.el.append(...photos);
    this.first = photos[ENDINGS_HERE.findIndex((id) => this.stageOf(id) !== 'missing')] ?? photos[0];
  }

  private photo(id: EndingId, nth: number): HTMLElement {
    const stage = this.stageOf(id);
    const button = h(`button.co-ending.is-${stage}`, null, this.print(id, { width: WALL.photo, seed: nth }));
    button.addEventListener('pick', () => this.showcase.show(this.exhibit(id)));
    button.addEventListener('click', () =>
      stage === 'yours' ? void this.lookBack(id) : this.showcase.touch(),
    );
    return button;
  }

  private stageOf(id: EndingId): Stage {
    const { endings, earned } = this.g.data.profile;
    if (endings.includes(id)) return 'yours';
    return earned.includes(id) ? 'developing' : 'missing';
  }

  private print(id: EndingId, paper: Paper): HTMLElement {
    const stage = this.stageOf(id);
    if (stage === 'missing') return emptyPhoto(paper);
    if (stage === 'developing') return developingPhoto(id, paper);
    return endingPhoto(id, mouthOnThePhoto(this.g, id), paper);
  }

  private async lookBack(id: EndingId): Promise<void> {
    const { g } = this;
    await lookBack(g, id, mouthOnThePhoto(g, id));
    g.playMusic('title', 0.8);
    g.snd.ambience('room', undefined, 0.8);
  }

  // ------------------------------------------------------------------ in front of her

  private exhibit(id: EndingId): Exhibit {
    const { g } = this;
    const stage = this.stageOf(id);
    const photo = this.print(id, LARGE);
    const exhibit = { things: [photoOnCord(photo)], ...this.about(id)[stage]() };
    if (stage !== 'yours') return exhibit;
    photo.append(h('b.co-again', null, g.tr(ENDING.again), cap('ok')));
    return { ...exhibit, open: () => void this.lookBack(id) };
  }

  /** What stands on her paper, and what she thinks of it. */
  private about(id: EndingId): Record<Stage, () => Omit<Exhibit, 'things'>> {
    const { g } = this;
    const { name, closer } = ENDING_WORDS[id];
    const { hint, after } = endingKind(id);
    const way = h('p.co-advice', null, g.tr(hint));
    return {
      yours: () => ({
        state: 'yours',
        lines: [h('h2', null, lettering(g.tr(name), 2)), h('p', null, g.tr(closer)), h('hr'), way],
        look: MEMORIES[id],
      }),
      developing: () => ({
        state: 'seen',
        lines: [
          h('h2', null, g.tr(DEVELOPING.name)),
          h('p.co-earned', null, checkbox(true), h('span', null, g.tr(hint))),
          h('hr'),
          h('p', null, after !== 'everything else' && g.tr(DEVELOPING.waitsFor[after])),
        ],
        look: { eyes: 'sly', mouth: 'smirk' },
      }),
      missing: () => ({ state: 'unknown', lines: [h('h2', null, g.tr(ENDING.missing)), h('hr'), way] }),
    };
  }
}
