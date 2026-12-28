/**
 * The switch is down. The charge lies on the table in large letters, the lamps have their last word one after the other,
 * and what each of them brings flies into the sum. The last one shakes the picture. Then all of it goes to her head.
 */
import { TABLE } from '../content/table.ts';
import type { Meter, Run } from '../rules/model.ts';
import { wattsOf } from '../rules/round.ts';
import type { CardTable } from './cardtable.ts';
import { beatMs, explosionIn, recordBefore, strengthOf, type Explosion } from './explosion.ts';
import { flash } from './flash.ts';
import { Landings } from './landings.ts';
import { below, flareUp, type Label, type LampAnswer } from './moments/lamp.ts';
import { inEveryWatt } from './numbers.ts';
import type { Step } from './steps.ts';
import { makesMore } from './truesum.ts';
import { ON_THE_TABLE, type Place } from './ways.ts';

/** From the meter to the middle of the table. */
const LAID_DOWN_MS = 200;
/** So long one looks at all of it, before it goes to her head. */
const LOOK_MS = { small: 200, enough: 480, gigantic: 1000, record: 1300 } as const;
/** So much later comes the word for a record: a second blow, and her hands are up by then. */
const RECORD_AFTER_MS = 200;
/** After one click everything goes so many times faster. A second one ends it. */
const HASTE = 2.6;

/** Between the edge of the table and the sum. Her cards have been blown away then, and her hands are up. */
const OVER_THE_SUM: Place = [960, 868];
/** What flies into the sum is so small in the end. */
const SWALLOWED = 0.25;

const GOLD = [1, 0.84, 0.45] as const;

export class Release {
  /** From the switch until the light is in her head. */
  isOn = false;
  private explosion: Explosion | null = null;
  /** So many lamps have made it more so far, and so much of that has arrived in the sum. */
  private thrown = 0;
  private landed = 0;
  /** What still flies. */
  private readonly landings = new Landings();

  constructor(private readonly table: CardTable) {}

  /** The steps of a whole choice are known before the first one is shown. So the first beat knows how many will follow. */
  prepare(steps: readonly Step[]): void {
    const { profile } = this.table.g.data;
    this.explosion = steps.length ? explosionIn(steps, recordBefore(profile, steps[0].run)) : null;
    this.isOn = false;
  }

  /** The first click makes it faster. Answers no if that has happened already, or if there is nothing to hurry. */
  hasten(): boolean {
    const { dir } = this.table.g;
    if (!this.isOn || dir.haste > 1 || dir.hurried) return false;
    dir.haste = HASTE;
    return true;
  }

  /** Your pictures make room, and the charge comes over from the meter. */
  async begin(): Promise<void> {
    if (!this.explosion) return;
    const { g, hud, mood, partners } = this.table;
    const { from, isEnough } = this.explosion;
    this.isOn = true;
    this.thrown = this.landed = 0;
    if (isEnough) g.dir.hold(); // Whoever has clicked the last card away still wants to see this.
    partners.duck(true);
    mood.watch(ON_THE_TABLE);
    hud.meter.layDown(true);
    await hud.floats.fly(
      inEveryWatt(wattsOf(from)).join(' '),
      hud.meter.wattsAt,
      ON_THE_TABLE,
      'sum',
      LAID_DOWN_MS,
    );
    this.hit(from);
  }

  /** One lamp has its last word. */
  async answer(event: LampAnswer, run: Run): Promise<void> {
    const { g, hud } = this.table;
    const label = flareUp(this.table, event, run);
    const at = below(this.table, event.socket);
    this.throwSparks(event.socket);
    if (label && makesMore(event.change)) return this.throw(label, at, event.meter);
    if (label) hud.floats.pop(label.text, at, label.look);
    await g.wait(beatMs(this.thrown));
  }

  /** Something flies into the sum. It lands with the beat after the next one, and the next one does not wait for it. */
  async throw({ text, look }: Label, from: Place, meter: Meter): Promise<void> {
    const { g, hud } = this.table;
    const ms = beatMs(this.thrown++);
    const untilItLands = ms + beatMs(this.thrown);
    const flight = hud.floats.fly(text, from, ON_THE_TABLE, `${look}.loud`, untilItLands, SWALLOWED);
    this.landings.expect(flight, () => this.hit(meter));
    await g.wait(ms);
  }

  /** Everything has arrived, and everybody looks at it for a moment. */
  async end(): Promise<void> {
    if (!this.explosion) return;
    await this.landings.all;
    await this.table.g.wait(LOOK_MS[sizeOf(this.explosion)]);
  }

  /** The light is in her head. */
  over(): void {
    this.isOn = false;
    this.table.mood.watch(null);
  }

  /** The sum has just become so much. */
  private hit(meter: Meter): void {
    const { hud, g } = this.table;
    const explosion = this.explosion!;
    const strength = strengthOf(explosion, this.landed);
    const sum = wattsOf(meter);
    hud.meter.count(meter);
    hud.sum.hit(sum, strength, sum >= explosion.needed);
    g.world.shake(0.3 * strength);
    this.sparks(strength);
    if (this.landed++ === explosion.beats) this.explode(strength);
  }

  /** The lamp bursts, in the colour of its light. Its sparks stay near it, because two lamps hang beside her face. */
  private throwSparks(socket: number): void {
    const { g, strand } = this.table;
    g.world.burst('dot', ...strand.at(socket), 9, strand.colourOf(socket), {
      v: 250,
      g: 420,
      s: 0.3,
      life: 0.36,
    });
  }

  private sparks(strength: number): void {
    const [x, y] = ON_THE_TABLE;
    const pace = { v: 420 + 380 * strength, g: 1100, s: 0.12 + 0.1 * strength, life: 0.5 };
    this.table.g.world.burst('star', x, y, Math.round(4 + 16 * strength), [...GOLD], pace);
  }

  /** That was the last lamp. */
  private explode(strength: number): void {
    const { g, hud, strand, sounds } = this.table;
    const { isEnough, isRecord, isGigantic } = this.explosion!;
    strand.flareAll();
    g.world.shake(strength);
    hud.quake(strength);
    sounds.explosion(strength);
    if (!isEnough) return;
    hud.sum.burst();
    flash(g, [...GOLD], 0.35 * strength, 320);
    if (isGigantic) this.blowAway();
    if (isRecord) void this.callItARecord();
  }

  /** It is gone before she takes her hands down again. */
  private async callItARecord(): Promise<void> {
    const { g, hud, sounds } = this.table;
    await g.wait(RECORD_AFTER_MS);
    hud.floats.banner(g.tr(TABLE.record), OVER_THE_SUM, 'pink.record', LOOK_MS.record - RECORD_AFTER_MS);
    sounds.record();
  }

  /** So much light that it blows the cards out of her hands. */
  private blowAway(): void {
    const { fan, g, hud, mood } = this.table;
    hud.sum.shine();
    fan.scatter();
    g.world.lumi.hands = 'arms';
    mood.wear({ eyes: 'wide', mouth: 'open', ant: 'up', wings: 'flap', hands: 'cheer' });
  }
}

function sizeOf({ isEnough, isGigantic, isRecord }: Explosion): keyof typeof LOOK_MS {
  if (isRecord) return 'record';
  if (isGigantic) return 'gigantic';
  return isEnough ? 'enough' : 'small';
}
