/** Her part on the start page: she leans on her elbows, and she has an opinion about every string. */
import { START } from '../../content/frame.ts';
import type { Pose } from '../../content/types.ts';
import type { Game } from '../../game.ts';
import type { StringId } from '../../rules/strings.ts';

/** The table is full of your things, so both her hands are under her chin, where you can see them. */
const REST: Pose = { eyes: 'calm', mouth: 'smile', ant: 'up', wings: 'open', body: 'sit', hands: 'chin' };
/** So many milliseconds she looks at it before she opens her mouth: whoever only passes by hears nothing. */
const THINKS = 350;
/** And so long she keeps the pose. */
const HOLDS = 4500;

/**
 * What her hands do goes with what she says (START.sheSays): she blows out candles, wipes away a tear, shows how short
 * the cord is. The bubble hangs on the right, so no hand goes up there.
 */
const REACTIONS: Record<StringId, Pose> = {
  leftovers: { eyes: 'happy' },
  birthday: { eyes: 'half', mouth: 'kiss', hands: 'kiss' },
  savings: { eyes: 'wide', mouth: 'pout', hands: 'cheek' },
  gossip: { eyes: 'sly', mouth: 'smirk', hands: 'hush' },
  album: { eyes: 'half', mouth: 'pout', ant: 'left' },
  shortCord: { eyes: 'sly', mouth: 'grin', hands: 'hold' },
  jumpStart: { eyes: 'wide', mouth: 'grin', ant: 'twitch', hands: 'heart' },
};

/** What she has said about a string, she does not say again until the game is closed. */
const said = new Set<StringId>();

export class HerOpinion {
  /** Counts her reactions: only the last one ends in peace. */
  private reactions = 0;

  constructor(private readonly g: Game) {
    g.world.lumi.pose(REST);
  }

  /** She looks at what you have picked. What she said about the last one is over. After a while she leans on her hands again. */
  async about(start: StringId, isOpen: boolean): Promise<void> {
    const { ui, world } = this.g;
    const nth = ++this.reactions;
    const isStillThis = (): boolean => nth === this.reactions;
    world.lumi.pose({ ...REST, ...REACTIONS[start] });
    ui.hush('speech');
    await this.g.wait(THINKS);
    if (isStillThis() && isOpen && !said.has(start)) this.say(start);
    await this.g.wait(HOLDS);
    if (isStillThis()) world.lumi.pose(REST);
  }

  /** The lamps flare up in front of her. */
  seesTheLight(): void {
    this.reactions++;
    this.g.world.lumi.pose({ ...REST, eyes: 'wide' });
  }

  private say(start: StringId): void {
    const { ui } = this.g;
    said.add(start);
    ui.put('speech', START.sheSays[start]);
    ui.fadeAfter('speech', 3);
  }
}
