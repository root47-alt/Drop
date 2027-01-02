/** Her part on the start page: she leans on her elbows, and she has an opinion about every string. */
import { START } from '../../content/frame.ts';
import { JUST_CARDS } from '../../content/justcards.ts';
import type { Pose } from '../../content/types.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { StringId } from '../../rules/strings.ts';
import { mouthBetweenRuns, paintHerMouth } from '../hermouth.ts';

/** The table is full of your things, so both her hands are under her chin, where you can see them. */
const REST: Pose = { eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'open', body: 'sit', hands: 'chin' };
/** So many milliseconds she looks at it before she opens her mouth: whoever only passes by hears nothing. */
const THINKS = 350;
/** And so long she keeps the pose. */
const HOLDS = 4500;

/**
 * What she does goes with what she says (START.sheSays): she blows out candles, wipes away a tear, feels her heart.
 * Your deeds hang on her left and her bubble on her right, so no hand goes up beside her head.
 */
const REACTIONS: Record<StringId, Pose> = {
  leftovers: { eyes: 'happy' },
  birthday: { eyes: 'half', mouth: 'kiss', hands: 'kiss' },
  savings: { eyes: 'wide', mouth: 'pout', hands: 'cheek' },
  gossip: { eyes: 'sly', mouth: 'smirk', hands: 'hush' },
  album: { eyes: 'half', mouth: 'pout', ant: 'left' },
  shortCord: { eyes: 'sly', mouth: 'grin' },
  jumpStart: { eyes: 'wide', mouth: 'grin', ant: 'twitch', hands: 'heart' },
};

/** What she has said once, she does not say again until the game is closed. */
const said = new Set<T>();

export class HerOpinion {
  /** Counts her reactions: only the last one ends in peace. */
  private reactions = 0;

  constructor(private readonly g: Game) {
    g.world.lumi.pose(REST);
    paintHerMouth(g, mouthBetweenRuns(g));
  }

  /** She looks at what you have picked. */
  about(start: StringId, isOpen: boolean): Promise<void> {
    return this.react(REACTIONS[start], isOpen ? START.sheSays[start] : null);
  }

  /** No stories? She pouts, and shuffles. */
  aboutJustCards(): Promise<void> {
    return this.react({ eyes: 'half', mouth: 'pout', ant: 'left' }, JUST_CARDS.sheSays);
  }

  /** What she said about the last thing is over. After a while she leans on her hands again. */
  async react(pose: Pose, line: T | null): Promise<void> {
    const { ui, world } = this.g;
    const nth = ++this.reactions;
    const isStillThis = (): boolean => nth === this.reactions;
    world.lumi.pose({ ...REST, ...pose });
    ui.hush('speech');
    await this.g.wait(THINKS);
    if (isStillThis() && line && !said.has(line)) this.say(line);
    await this.g.wait(HOLDS);
    if (isStillThis()) world.lumi.pose(REST);
  }

  /** The lamps flare up in front of her. */
  seesTheLight(): void {
    this.reactions++;
    this.g.world.lumi.pose({ ...REST, eyes: 'wide' });
  }

  private say(line: T): void {
    const { ui } = this.g;
    said.add(line);
    ui.put('speech', line);
    ui.fadeAfter('speech', 3);
  }
}
