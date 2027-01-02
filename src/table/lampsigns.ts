/** What one sees on a lamp of the string besides its light: her kiss, her finger, whom its colour helps to lie, and what it has collected. */
import type { CardArt } from '../art/cards.ts';
import { mul, place, type Gfx, type Mat, type Tex } from '../engine/gfx.ts';
import { lampKind, type LampId } from '../rules/lamps.ts';
import { PARTS_OF_COLOUR } from '../rules/model.ts';
import type { LampPicture } from './lampart.ts';
import { LampCounters } from './lampcounter.ts';
import { paintFingerprint, paintGlass } from './strandart.ts';

/** How strongly a kiss beats: always a little, and like a heart while the lamp could help you. */
const BEAT = { calm: 0.05, strong: 0.24, speed: 6 } as const;

/** `hung` is where the lamp hangs, on the stage: its socket is the point 0, 0. */
export class LampSigns {
  private readonly finger: Tex;
  private readonly cover: Tex;
  private readonly counters: LampCounters;

  constructor(
    private readonly gfx: Gfx,
    private readonly art: CardArt,
  ) {
    this.finger = gfx.tex(paintFingerprint(), true);
    this.cover = gfx.tex(paintGlass(), true);
    this.counters = new LampCounters(gfx);
  }

  /** Her kiss: this lamp works twice. */
  kiss(hung: Mat, { gx, gy, ax, ay }: LampPicture, isBeating: boolean, time: number): void {
    const strength = isBeating ? BEAT.strong : BEAT.calm;
    const size = 0.62 * (1 + strength * Math.sin(time * BEAT.speed));
    const at = place(gx - ax + 8, gy - ay + 6, 0.12, size, size, 64, 64);
    this.gfx.sprite(this.art.kiss, mul(hung, at), { alpha: 0.95 });
  }

  /** Watt has put this kiss under glass. */
  glass(hung: Mat, { gx, gy, ax, ay }: LampPicture): void {
    const { cover } = this;
    const at = place(gx - ax + 6, gy - ay + 4, 0.06, 0.6, 0.6, cover.w / 2, cover.h / 2);
    this.gfx.sprite(cover, mul(hung, at));
  }

  /** Something sticky and pink. She has had cake. */
  fingerprint(hung: Mat, { gx, gy, ax, ay }: LampPicture): void {
    const { finger } = this;
    const at = place(gx - ax, gy - ay, 0.25, 0.62, 0.62, finger.w / 2, finger.h / 2);
    this.gfx.sprite(finger, mul(hung, at));
  }

  /** A paper below the glass, a little to the right: the kiss and her finger have to stay visible. A lone number is what the lamp is about, so it is larger. */
  counter(hung: Mat, { gx, gy, gr, ax, ay }: LampPicture, text: string): void {
    const paper = this.counters.picture(text);
    const size = text.length > 1 ? 0.5 : 0.8;
    const at = place(gx - ax + gr * 0.5, gy - ay + gr * 0.8, 0.07, size, size, paper.w / 2, paper.h / 2);
    this.gfx.sprite(paper, mul(hung, at));
  }

  /** A coloured lamp gives one of her parts one more lie. Its sign hangs at the socket. */
  parts(hung: Mat, lamp: LampId): void {
    PARTS_OF_COLOUR[lampKind(lamp).colour].forEach((part, nth) => {
      const sign = this.art.stamp[part];
      const at = place(-40, 16 + nth * 38, -0.12, 0.27, 0.27, sign.w / 2, sign.h / 2);
      this.gfx.sprite(sign, mul(hung, at));
    });
  }
}
