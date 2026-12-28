/**
 * With a mouse the lipstick is the pointer, wherever it can paint. Below its tip lies a dab, as thick as the line will be.
 * As long as it is on the screen the usual arrow is hidden (drawing.css), so it takes the arrow back along when it goes.
 */
import { h } from '../../engine/dom.ts';
import type { Pt } from '../../engine/stage.ts';
import type { Game } from '../../game.ts';
import { LIPS } from './herface.ts';

/** In units of her drawing. */
const DAB = 6;

export class LipstickPointer {
  private readonly dab = h('i');
  private readonly el = h(
    'div.tm-lipstick',
    null,
    this.dab,
    h('img', { src: 'art/props/lipstick_pointer.webp', alt: '' }),
  );

  constructor(private readonly g: Game) {
    g.ui.layer.append(this.el);
  }

  moveTo({ x, y }: Pt): void {
    const size = DAB * this.pixelsPerUnit;
    this.el.classList.add('on');
    this.el.style.transform = `translate(${x}px, ${y}px)`;
    this.dab.style.cssText = `width:${size}px;height:${size}px;margin:${-size / 2}px`;
  }

  hide(): void {
    this.el.classList.remove('on');
  }

  remove(): void {
    this.el.remove();
  }

  /** She moves a little and may be drawn larger or smaller, so it is measured on her mouth. */
  private get pixelsPerUnit(): number {
    const { lumi, lumiCam } = this.g.world;
    const [x, y] = lumi.at(lumiCam, LIPS.x, LIPS.y);
    const [nextX, nextY] = lumi.at(lumiCam, LIPS.x + 10, LIPS.y);
    return Math.hypot(nextX - x, nextY - y) / 10;
  }
}
