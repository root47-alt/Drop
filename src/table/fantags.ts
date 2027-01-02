/** The tags on the cards in her hands: one for every part of her that points at a card. */
import { Spring } from '../engine/ease.ts';
import type { Claim, Part, Slips } from '../rules/model.ts';
import type { CardView } from '../scenes/world.ts';
import type { TagPictures, Verdict } from './tags.ts';

type Pointing = Omit<Claim, 'lie'>;

const isSame = (a: Pointing, b: Pointing): boolean => a.part === b.part && a.card === b.card;

/** The tag under your mouse grows a little. */
const LIFTED = 1.22;

export class FanTags {
  private hanging: Pointing[] = [];

  constructor(
    private readonly pictures: TagPictures,
    private readonly viewOf: (card: number) => CardView | undefined,
  ) {}

  /** The cards are gone, and the tags with them. */
  forget(): void {
    this.hanging = [];
  }

  /** This part of her points at the card. Several parts on one card are clipped together: all of them lie, or none. */
  hang({ part, card }: Pointing, slips: Slips): void {
    const view = this.viewOf(card);
    if (!view) return;
    this.hanging.push({ part, card });
    view.tags.push({ tex: this.pictures.open(part, slips), k: new Spring(2.2, 1, 300, 0.55) });
    view.clip = this.pictures.clip;
  }

  /** The tags show what they were: a lie or the truth. */
  judge(claims: readonly Claim[]): void {
    this.each((tag, k, view, index) => {
      const claim = claims.find((other) => isSame(other, tag));
      if (!claim) return;
      const verdict: Verdict = claim.lie ? 'lie' : 'truth';
      view.tags[index].tex = this.pictures.judged(tag.part, verdict);
      k.kick(5);
    });
  }

  /** Takes away the tags of parts that do not point there any more. Returns the claims that need a new tag. */
  keep(claims: readonly Pointing[]): Pointing[] {
    const gone = this.hanging.filter((tag) => !claims.some((claim) => isSame(claim, tag)));
    for (const tag of gone.reverse()) this.takeOff(tag);
    return claims.filter(({ part }) => !this.hanging.some((tag) => tag.part === part));
  }

  takeAllOff(): void {
    this.keep([]);
  }

  private takeOff(tag: Pointing): void {
    const onTheCard = this.hanging.filter(({ card }) => card === tag.card);
    this.viewOf(tag.card)?.tags.splice(onTheCard.indexOf(tag), 1);
    this.hanging.splice(this.hanging.indexOf(tag), 1);
  }

  /** You look at this card, or at none. */
  lift(card: number | null): void {
    this.each((tag, k) => {
      k.to = tag.card === card ? LIFTED : 1;
    });
  }

  /** Which parts point at this card. */
  accusers(card: number): Part[] {
    return this.hanging.filter((tag) => tag.card === card).map(({ part }) => part);
  }

  private each(visit: (tag: Pointing, k: Spring, view: CardView, index: number) => void): void {
    const seen = new Map<number, number>();
    for (const tag of this.hanging) {
      const index = seen.get(tag.card) ?? 0;
      seen.set(tag.card, index + 1);
      const view = this.viewOf(tag.card);
      if (view?.tags[index]) visit(tag, view.tags[index].k, view, index);
    }
  }
}
