/** What Watt says, and when. You never see him: his till prints it. He remembers what you have done this evening. */
import { COUNTER } from '../../content/counter.ts';
import { SHOP } from '../../content/shop.ts';
import {
  FUSE_LINES,
  KISS_LINES,
  LAMP_LINES,
  type LampForSale,
  STICKER_LINES,
  TRICK_LINES,
} from '../../content/watt.ts';
import {
  AFTER_THE_WEEK_LINES,
  BELL_LINE,
  BRIGHT_LINES,
  FIRST_LINE,
  LAST_EVENING_LINES,
  LAST_LAMP_LINE,
  NO_CREDIT_LINES,
  NOTE_LINES,
  OTHERS_LINES,
  POCKETS_FULL_LINES,
  QUICK_RETURN_LINE,
  SELLING_LINES,
  SOBER_LINES,
  STRING_FULL_LINES,
  TIMES_LINES,
  WELCOME_LINES,
} from '../../content/wattchat.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import type { Run } from '../../rules/model.ts';
import { NIGHTS } from '../../rules/night.ts';
import { stickerKind, type StickerId } from '../../rules/stickers.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';
import type { Till } from './till.ts';

/** That often you can ring the bell in one evening before he says something about it. */
const MANY_RINGS = 4;
/** So many times over what she can take, and the light was seen in the whole street. */
const BRIGHT = 20;
/** After the week almost every night is that bright, and he has other things to say as well. */
const AFTER_THE_WEEK = 0.5;

/** In the shop before this night he looks at your string. */
const TIMES_COUNT_FROM = 4;
/** Is there an x on its paper? */
const multiplies = (id: LampId): boolean => /\bx\d/.test(lampKind(id).text.en);

/** Why you cannot have something. */
export type Refusal = 'no dust' | 'no socket' | 'no pocket' | 'no lamp';
const REFUSALS: Record<Refusal, readonly T[]> = {
  'no dust': NO_CREDIT_LINES,
  'no socket': STRING_FULL_LINES,
  'no pocket': POCKETS_FULL_LINES,
  'no lamp': [COUNTER.noLampNeedsIt],
};

export class Watt {
  private readonly soldTonight = new Set<LampId>();

  constructor(
    private readonly g: Game,
    private readonly run: Run,
    private readonly till: Till,
  ) {}

  welcomes(): void {
    const { g, run } = this;
    const isBright = run.head >= BRIGHT * run.limit;
    const isUsedToIt = run.stats.won && Math.random() < AFTER_THE_WEEK;
    if (run.again) this.say(this.oneOf('sober', SOBER_LINES));
    else if (run.night === NIGHTS - 2 && !run.justCards)
      this.say(this.oneOf('last evening', LAST_EVENING_LINES));
    else if (g.first('shop.welcome')) this.say(FIRST_LINE);
    else if (this.seesWhatIsMissing) this.say(this.oneOf('times', TIMES_LINES));
    // The light of last night is still in her head.
    else if (isBright && !isUsedToIt) this.say(this.oneOf('bright', BRIGHT_LINES));
    else if (isUsedToIt) this.say(this.oneOf('after', AFTER_THE_WEEK_LINES));
    else this.say(this.oneOf('welcome', WELCOME_LINES));
  }

  /**
   * From the fourth night on more volts and amps alone are not enough. He tells it once in a run, and only as long as
   * you have never made it through a week: then you know.
   */
  private get seesWhatIsMissing(): boolean {
    const { g, run } = this;
    if (run.night !== TIMES_COUNT_FROM - 2 || g.data.profile.wins) return false;
    return (
      run.shop!.lamps.some((id) => id && multiplies(id)) &&
      !run.sockets.some((lamp) => lamp && multiplies(lamp.id))
    );
  }

  sellsLamp(id: LampForSale): void {
    const { name, price } = lampKind(id);
    this.soldTonight.add(id);
    this.say(LAMP_LINES[id], name, `${price}`);
  }

  sellsTrick(id: TrickId): void {
    const { name, price } = trickKind(id);
    this.say(this.oneOf(`trick.${id}`, TRICK_LINES[id]), name, `${price}`);
  }

  sellsSticker(id: StickerId): void {
    const { name, price } = stickerKind(id);
    this.say(this.oneOf(`sticker.${id}`, STICKER_LINES[id]), name, `${price}`);
  }

  sellsFuse(price: number): void {
    this.say(this.oneOf('fuse', FUSE_LINES), SHOP.fuse, `${price}`);
  }

  sellsKiss(price: number): void {
    this.say(this.oneOf('kiss', KISS_LINES), COUNTER.kiss, `${price}`);
  }

  /** One of yours. */
  buysLamp(id: LampId, price: number): void {
    this.say(this.aboutBuying(id), lampKind(id).name, `+${price}`);
  }

  private aboutBuying(id: LampId): T {
    const isStringEmpty = this.run.sockets.every((lamp) => !lamp);
    if (isStringEmpty) return LAST_LAMP_LINE;
    return this.soldTonight.has(id) ? QUICK_RETURN_LINE : this.oneOf('selling', SELLING_LINES);
  }

  showsOthers(): void {
    const isAnnoyed = this.run.shop!.rerolls === MANY_RINGS;
    this.say(isAnnoyed ? BELL_LINE : this.oneOf('others', OTHERS_LINES));
  }

  /** You have taken the other one of her two notes. */
  seesOtherNote(): void {
    this.say(this.oneOf('notes', NOTE_LINES));
  }

  refuses(because: Refusal): void {
    this.say(this.oneOf(because, REFUSALS[because]));
  }

  /** What you have bought or sold stands above his words, with its price. */
  private say(words: T, name?: T, price = ''): void {
    const { g, till } = this;
    till.print(g.tr(words), name && { name: g.tr(name), price });
  }

  /** He does not repeat himself until he has said everything. */
  private oneOf(subject: string, lines: readonly T[]): T {
    return this.g.bag(`watt.${subject}`, lines)!;
  }
}
