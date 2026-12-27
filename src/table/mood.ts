/** Her face at the table: the more light in her head, the dizzier she gets. And what each part does while it speaks. */
import type { Pose } from '../content/types.ts';
import type { Game } from '../game.ts';
import { PARTS, type Part } from '../rules/model.ts';

/** From cool to asleep on the table. `from` is the part of what she can take. */
interface Stage {
  from: number;
  dizzy: number;
  blush: number;
  pose: Pose;
}

const STAGES: readonly Stage[] = [
  {
    from: 0,
    dizzy: 0,
    blush: 0,
    pose: { eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm', body: 'sit' },
  },
  {
    from: 0.1,
    dizzy: 0.1,
    blush: 0.5,
    pose: { eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'calm', body: 'sit' },
  },
  {
    from: 0.3,
    dizzy: 0.4,
    blush: 0.8,
    pose: { eyes: 'half', mouth: 'grin', ant: 'calm', wings: 'open', body: 'sit' },
  },
  {
    from: 0.6,
    dizzy: 0.8,
    blush: 1,
    pose: { eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', body: 'sit' },
  },
  {
    from: 0.85,
    dizzy: 1,
    blush: 1,
    pose: { eyes: 'half', mouth: 'dizzy', ant: 'droop', wings: 'droop', body: 'lean' },
  },
];
const ASLEEP: Pose = { eyes: 'closed', mouth: 'smile', ant: 'droop', wings: 'droop', body: 'flop' };

export class Mood {
  private stage: Stage = STAGES[0];

  constructor(private readonly g: Game) {}

  private get lumi() {
    return this.g.world.lumi;
  }

  /** How dizzy she is, from 0 (cool) to 4 (hardly holding the cards). */
  get level(): number {
    return STAGES.indexOf(this.stage);
  }

  /** As much light in her head as `head` of `limit`. */
  show(head: number, limit: number): void {
    this.stage = STAGES.filter(({ from }) => head / limit >= from).at(-1)!;
    this.rest();
  }

  /** How she sits while nobody speaks. */
  rest(): void {
    const { lumi } = this;
    lumi.dizzy = this.stage.dizzy;
    lumi.blush = this.stage.blush;
    lumi.pose(this.stage.pose);
    this.light([]);
  }

  /** These parts of her glow, because you look at the card they point at. */
  light(parts: readonly Part[]): void {
    for (const part of PARTS) this.lumi.hot[part] = parts.includes(part) ? 1 : 0;
  }

  /** One part of her speaks: it moves and lights up for a moment. */
  speak(part: Part): void {
    const { lumi, g } = this;
    lumi.hot[part] = 1;
    switch (part) {
      case 'mouth':
        lumi.mouth('smirk');
        g.snd.hum('sly', { vol: 0.35 });
        return;
      case 'eyes':
        lumi.eyes('wide');
        lumi.pop();
        return;
      case 'antennae':
        lumi.antennae('up');
        g.snd.sfx('ant_twitch', { vol: 0.5 });
        return;
      case 'wings':
        lumi.wings('open');
        lumi.flutter(0.5);
        g.snd.sfx('wing_open', { vol: 0.5 });
    }
  }

  /** She has been caught at a lie. */
  caught(): void {
    this.lumi.pose({ eyes: 'fluster', mouth: 'wobble', ant: 'twitch' });
    this.lumi.jump(0.5);
  }

  /** You drew the Blackout. */
  triumph(): void {
    this.lumi.pose({ eyes: 'sly', mouth: 'grin', ant: 'up', wings: 'open' });
  }

  sulk(): void {
    this.lumi.pose({ eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold' });
  }

  /** She has had enough: down on the table, asleep. */
  flop(): void {
    this.lumi.dizzy = 0;
    this.lumi.hands = 'arms';
    this.lumi.pose(ASLEEP);
    this.g.snd.sfx('flop', { vol: 0.9 });
    this.g.world.shake(1);
  }

  /** Where the voice of this part comes from, on the stage. */
  mouthOf(part: Part, towardX: number): [number, number] {
    const { lumi, g } = this;
    const at = (x: number, y: number): [number, number] => lumi.at(g.world.lumiCam, x, y);
    const left = towardX < 960;
    switch (part) {
      case 'mouth':
        return at(566, 470);
      case 'eyes':
        return left ? at(492, 400) : at(631, 396);
      case 'antennae':
        return left ? at(425, 92) : at(715, 88);
      case 'wings':
        return left ? at(250, 330) : at(890, 330);
    }
  }
}
