/** Everything a player has found. It hangs on her curtain, and she looks at whatever you choose. */
import { START } from '../content/frame.ts';
import { MUMBLES } from '../content/mumbles.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { DEED_IDS, type DeedId } from '../rules/deeds.ts';
import { ENDING_IDS } from '../rules/endings.ts';
import { SURPRISES } from '../rules/goals.ts';
import { HOUSE_RULE_IDS } from '../rules/houserules.ts';
import { LAMP_IDS } from '../rules/lamps.ts';
import type { Profile } from '../rules/profile.ts';
import { STICKER_IDS } from '../rules/stickers.ts';
import { TRICK_IDS } from '../rules/tricks.ts';
import { title } from '../scenes/title.ts';
import { Nav } from '../ui/nav.ts';
import { btn } from '../ui/parts.ts';
import { Deeds } from './collection/deeds.ts';
import { EndingWall } from './collection/endingwall.ts';
import type { Board } from './collection/exhibit.ts';
import { LampWall } from './collection/lampwall.ts';
import { NewsStand } from './collection/newsstand.ts';
import { Showcase } from './collection/showcase.ts';
import { SleepTalk } from './collection/sleeptalk.ts';
import { ThingsBoard } from './collection/things.ts';
import { PAGES, Tabs, type Count, type PageId } from './collection/tabs.ts';
import { drawnCurtain } from './frame/drawncurtain.ts';
import { loadLampMeasures } from './frame/hanglamp.ts';
import { hangHouseLamps } from './frame/houselamps.ts';
import { hasIssue, ISSUES } from './issues.ts';
import { Sleeper } from './sleeper.ts';
import './collection.css';

export async function collectionPage(g: Game): Promise<void> {
  const [sleeper] = await Promise.all([Sleeper.load(g), loadLampMeasures()]);
  await new CollectionPage(g, sleeper).closed;
  g.flow((game) => title(game, undefined, 'collection'));
}

/** She sits far to the right, so that the wall gets most of the picture, and far enough back that her elbows rest above the paper. */
const SEAT = [-803, 134, 0.8] as const;

type BoardMaker = new (g: Game, showcase: Showcase) => Board;
const BOARDS: Record<PageId, BoardMaker> = {
  lamps: LampWall,
  things: ThingsBoard,
  deeds: Deeds,
  endings: EndingWall,
  news: NewsStand,
  her: SleepTalk,
};

class CollectionPage {
  readonly closed: Promise<void>;
  private readonly root = h('div.tm.co');
  private readonly wall = h('div.co-wall');
  private readonly showcase: Showcase;
  private readonly tabs: Tabs;
  private readonly nav: Nav;
  private open: PageId = 'lamps';

  constructor(
    private readonly g: Game,
    sleeper: Sleeper,
  ) {
    let close = (): void => {};
    this.closed = new Promise((resolve) => {
      close = (): void => {
        g.snd.sfx('ui_back');
        resolve();
      };
    });
    this.showcase = new Showcase(g, sleeper, hangHouseLamps(g));
    this.tabs = new Tabs(g, countOf(g.data), (page) => this.turnTo(page));
    this.root.append(
      drawnCurtain(),
      this.wall,
      this.tabs.el,
      btn(g.tr(START.back), close, { seed: 8, cls: 'co-back', go: 'title', key: 'back' }),
      this.showcase.el,
    );
    g.ui.hud.append(this.root);
    g.world.look(...SEAT);
    void this.showcase.waitForHer();
    g.playMusic('title', 0.8);
    this.nav = new Nav(g, this.root, {
      bare: true,
      stay: true,
      back: close,
      escape: true,
      turn: (by) => this.turn(by),
    });
    this.turnTo('lamps', true);
  }

  private turn(by: 1 | -1): void {
    this.turnTo(PAGES[(PAGES.indexOf(this.open) + by + PAGES.length) % PAGES.length]);
  }

  private turnTo(page: PageId, isFirst = false): void {
    if (page === this.open && !isFirst) return;
    if (!isFirst) this.g.snd.sfx('page');
    const board = new BOARDS[page](this.g, this.showcase);
    this.open = page;
    this.tabs.mark(page);
    this.wall.replaceChildren(board.el);
    this.wall.animate([{ opacity: 0, transform: 'translateX(-40px)' }, {}], {
      duration: 170,
      delay: isFirst ? 130 : 0, // the curtain comes first
      fill: 'backwards',
      easing: 'ease-out',
    });
    this.nav.focus(board.first, true);
  }
}

function countOf({ profile, taught }: Game['data']): Record<PageId, Count> {
  const { lamps, tricks, stickers, houseRules, deeds, endings, mumbles } = profile;
  return {
    lamps: [lamps.owned.length, LAMP_IDS.length],
    things: [
      tricks.owned.length + stickers.owned.length + houseRules.length,
      TRICK_IDS.length + STICKER_IDS.length + HOUSE_RULE_IDS.length,
    ],
    deeds: [deeds.length, deedsToTellOf(profile).length],
    endings: [endings.length, ENDING_IDS.length],
    news: [ISSUES.filter((post) => hasIssue(taught, post)).length, ISSUES.length],
    her: [mumbles.length, MUMBLES.length],
  };
}

/** What only bad luck brings is counted once it has happened. Nobody should go looking for it. */
const deedsToTellOf = ({ deeds }: Profile): DeedId[] =>
  DEED_IDS.filter((id) => deeds.includes(id) || !SURPRISES.includes(id));
