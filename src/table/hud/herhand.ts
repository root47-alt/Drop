/** Her hand on your switch (house rule `handOnSwitch`). The scene draws her arm, and here lies her hand, because the switch is part of the page. */
import { h, show } from '../../engine/dom.ts';
import { lerp } from '../../engine/ease.ts';
import type { Grip } from '../../scenes/world.ts';

const PICTURE = 'art/lumi/reach_flat.webp';
/** The grain of the room takes so much of the colour away. The page has no grain. */
const PALER = 0.3;
/** In the middle of the switch. */
const SWITCH: Grip['at'] = [1592, 902];

export class HerHand {
  /** A sheet in the colour of the light, cut out like her hand. */
  private readonly light = h('i', { style: { maskImage: `url(${PICTURE})` } });
  private readonly picture = h('div', null, h('img', { src: PICTURE, alt: '' }), this.light);
  /** Lies over everything on the page, in places of the whole stage. */
  readonly el = h('div.tb-herhand.off', null, this.picture);

  readonly grip: Grip = {
    at: SWITCH,
    show: (matrix, light) => {
      show(this.el, !!matrix);
      if (!matrix) return;
      const colour = light.map((part) => Math.min(1, lerp(part, Math.max(...light), PALER)));
      this.light.style.background = `rgb(${colour.map((part) => Math.round(255 * part)).join()})`;
      this.picture.style.transform = `matrix(${matrix.map((v) => v.toFixed(4)).join()})`;
    },
  };
}
