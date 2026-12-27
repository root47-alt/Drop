/**
 * What her hands do while they hold no cards: between two rounds, and when a night begins or ends.
 * She always has her cards back before you choose.
 */
import type { Pose } from '../../content/types.ts';
import type { Event } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';

/** The more light goes to her head at once, the bigger the gesture. `gain`: as a part of what she can take. */
const REACTIONS: readonly { gain: number; pose: Pose }[] = [
  { gain: 0.5, pose: { eyes: 'wide', ant: 'up', hands: 'hide' } },
  { gain: 0.12, pose: { eyes: 'happy', ant: 'up', hands: 'cheek' } },
  { gain: 0, pose: { eyes: 'sly', ant: 'calm', hands: 'chin' } },
];
const HELLO: Pose = { eyes: 'happy', mouth: 'grin', ant: 'up', hands: 'wave' };
/** She has been talking for half a minute, and now she wants to play. */
const YOUR_MOVE: Pose = { eyes: 'sly', mouth: 'grin', ant: 'up', hands: 'chin' };
/** So long her cards still show which of the tags were lies. */
const LAST_LOOK_MS = 450;
/** Far enough down that the edge of the table hides the whole fan. */
const BELOW_THE_TABLE = 460;

export class Hands {
  /** Counts the steps, because she puts her cards away a moment after a step has begun. */
  private step = 0;
  private isReacting = false;

  constructor(private readonly table: CardTable) {}

  before(event: Event): void {
    this.step++;
    switch (event.type) {
      case 'to her head':
        void this.feel((event.after - event.before) / event.limit);
        return;
      case 'charge lost':
      case 'still sober':
      case 'lights out':
        this.putCardsAway();
        return;
      case 'deal':
        if (this.isReacting) this.table.mood.relax([]);
        this.isReacting = false;
    }
  }

  /** A night begins. She waves, unless a scene has brought her in already. */
  welcome(isHereAlready: boolean): void {
    this.table.g.world.lumi.hands = 'arms';
    this.makeAFace(isHereAlready ? YOUR_MOVE : HELLO);
  }

  private async feel(gain: number): Promise<void> {
    const { step } = this;
    await this.table.g.wait(LAST_LOOK_MS);
    if (step !== this.step) return;
    this.putCardsAway();
    this.makeAFace(REACTIONS.find((reaction) => gain >= reaction.gain)!.pose);
  }

  private makeAFace(pose: Pose): void {
    this.isReacting = true;
    this.table.mood.wear(pose);
  }

  /** The fan goes down behind the edge of the table. The next deal takes these cards away. */
  private putCardsAway(): void {
    const { world } = this.table.g;
    for (const id of world.hers) world.cards.get(id)!.y.to += BELOW_THE_TABLE;
    world.lumi.hands = 'arms';
  }
}
