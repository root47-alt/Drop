/** What Watt says, and when. You never see him: his till prints it. He remembers what you have done this evening. */
import { SHOP } from '../../content/shop.ts';
import {
  BELL_LINE,
  FIRST_LINE,
  FUSE_LINE,
  LAMP_LINES,
  LAST_EVENING_LINE,
  LAST_LAMP_LINE,
  type LampForSale,
  NO_CREDIT_LINES,
  NOTE_LINES,
  ONCE_MORE_LINE,
  OTHERS_LINES,
  POCKETS_FULL_LINE,
  QUICK_RETURN_LINE,
  SELLING_LINES,
  STICKER_LINES,
  STRING_FULL_LINE,
  TRICK_LINES,
  WELCOME_LINES,
} from '../../content/watt.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import type { Run } from '../../rules/model.ts';
import { NIGHTS } from '../../rules/night.ts';
import { FUSE_PRICE } from '../../rules/shop.ts';
import { stickerKind, type StickerId } from '../../rules/stickers.ts';
import { trickKind, type TrickId } from '../../rules/tricks.ts';
import type { Till } from './till.ts';

/** That often you can ring the bell in one evening before he says something about it. */
const MANY_RINGS = 4;

/** Why you cannot have something. */
export type Refusal = 'no dust' | 'no socket' | 'no pocket';
const REFUSALS: Record<Refusal, readonly T[]> = {
  'no dust': NO_CREDIT_LINES,
  'no socket': [STRING_FULL_LINE],
  'no pocket': [POCKETS_FULL_LINE],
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
    if (run.again) this.say(ONCE_MORE_LINE);
    else if (run.night === NIGHTS - 2) this.say(LAST_EVENING_LINE);
    else if (g.first('shop.welcome')) this.say(FIRST_LINE);
    else this.say(this.oneOf('welcome', WELCOME_LINES));
  }

  sellsLamp(id: LampForSale): void {
    const { name, price } = lampKind(id);
    this.soldTonight.add(id);
    this.say(LAMP_LINES[id], name, `${price}`);
  }

  sellsTrick(id: TrickId): void {
    const { name, price } = trickKind(id);
    this.say(TRICK_LINES[id], name, `${price}`);
  }

  sellsSticker(id: StickerId): void {
    const { name, price } = stickerKind(id);
    this.say(STICKER_LINES[id], name, `${price}`);
  }

  sellsFuse(): void {
    this.say(FUSE_LINE, SHOP.fuse, `${FUSE_PRICE}`);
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
