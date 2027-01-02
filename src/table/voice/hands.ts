/**
 * What her hands do while they hold no cards: between two rounds, and when a night begins or ends.
 * She always has her cards back before you choose.
 */
import type { Pose } from '../../content/types.ts';
import { canTalk } from '../../rules/claims.ts';
import type { Event, Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';

/** The more light goes to her head at once, the bigger the gesture. `gain`: as a part of what she can take. */
const REACTIONS: readonly { gain: number; pose: Pose }[] = [
  { gain: 0.5, pose: { eyes: 'wide', ant: 'up', hands: 'hide' } },
  { gain: 0.12, pose: { eyes: 'happy', ant: 'up', hands: 'cheek' } },
  { gain: 0, pose: { eyes: 'sly', ant: 'calm', hands: 'chin' } },
];
const HELLO: Pose = { eyes: 'happy', mouth: 'grin', ant: 'up', hands: 'wave' };
/** You read on the wall that she hears nothing tonight, and she shows you what that means. */
const HEARS_NOTHING: Pose = { eyes: 'closed', mouth: 'smile', ant: 'flat', hands: 'ears' };
/** She has been talking for half a minute, and now she wants to play. */
const YOUR_MOVE: Pose = { eyes: 'sly', mouth: 'grin', ant: 'up', hands: 'chin' };

export class Hands {
  private isReacting = false;

  constructor(private readonly table: CardTable) {}

  before(event: Event): void {
    switch (event.type) {
      case 'still sober':
      case 'lights out':
        this.table.fan.putAway();
        return;
      case 'deal':
        if (this.isReacting) this.table.mood.relax([]);
        this.isReacting = false;
    }
  }

  /** A night begins. She waves, unless a scene has brought her in already. */
  welcome(run: Run, isHereAlready: boolean): void {
    this.table.g.world.lumi.hands = 'arms';
    if (!canTalk(run)) this.makeAFace(HEARS_NOTHING);
    else this.makeAFace(isHereAlready ? YOUR_MOVE : HELLO);
  }

  /** The light of a whole round is on its way to her: `gain` in parts of what she can take. */
  feel(gain: number): void {
    this.table.fan.putAway();
    this.makeAFace(REACTIONS.find((reaction) => gain >= reaction.gain)!.pose);
  }

  private makeAFace(pose: Pose): void {
    this.isReacting = true;
    this.table.mood.wear(pose);
  }
}
