/** A page out of her notebook, in her own hand. Below it she signs with the mouth that she wears. */
import { THE_END } from '../../content/demo.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { mouthPicture } from '../frame/mouthpicture.ts';
import { mouthOf } from '../hermouth.ts';
import { torn } from '../voice/bubbleart.ts';
import { lettered, pauseAfter } from '../voice/letters.ts';
import type { LastSounds } from './sounds.ts';

/** The height of her handwriting here (demoend.css). It stands on the ruled lines. */
const HAND = 56;
const SIGNATURE = {
  width: 260,
  height: 130,
  middle: { x: 130, y: 65 },
  room: { width: 190, height: 96 },
};
const APPEARS_MS = 260;
const NEXT_WORD_MS = 130;
const BEFORE_SHE_SIGNS_MS = 250;

export class HerNote {
  readonly el: HTMLElement;
  private readonly signature: HTMLElement;

  constructor(
    private readonly g: Game,
    private readonly sounds: LastSounds,
  ) {
    const mouth = mouthOf(g);
    const words = g.tr(mouth ? THE_END.write : THE_END.writeWithLipstick);
    this.signature = mouthPicture(mouth, SIGNATURE);
    this.el = h('div.de-note', null, h('p', null, lettered(words)), this.signature);
  }

  /** Word by word. The last thing is her signature. */
  async write(): Promise<void> {
    const { g, el, signature, sounds } = this;
    el.style.backgroundImage = torn(el.offsetWidth, el.offsetHeight, 5, HAND);
    el.classList.add('there');
    sounds.paper();
    await g.wait(APPEARS_MS);
    for (const word of el.querySelectorAll('.w')) {
      word.classList.add('in');
      sounds.writes();
      await g.wait(NEXT_WORD_MS + 1000 * pauseAfter(word.textContent!));
    }
    await g.wait(BEFORE_SHE_SIGNS_MS);
    signature.classList.add('in');
    sounds.lipstick();
  }
}
