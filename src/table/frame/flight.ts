/**
 * MOONRISE: while you read that she gets smaller, she does. For that the painting has three layers that fit on top of it:
 * the sky without her, her wings, and the rest of her. The photo shows her as she was before she flew off.
 */
import { h } from '../../engine/dom.ts';
import type { Picture } from './endingpicture.ts';
import './flight.css';

const layer = (name: string): HTMLImageElement =>
  h('img', { src: `art/end/moonrise_${name}.webp`, alt: '', draggable: false }) as HTMLImageElement;

export class Flight implements Picture {
  readonly el: HTMLElement;
  readonly ready: Promise<void>;
  private readonly canFly: Promise<unknown>;

  constructor(painting: Picture) {
    const [sky, wings, body] = ['sky', 'wings', 'her'].map(layer);
    wings.classList.add('wings');
    this.el = h(
      'div.ed-flight',
      null,
      painting.el,
      h('div.layers', null, sky, h('div.her', null, wings, body)),
    );
    this.ready = painting.ready;
    this.canFly = Promise.all([sky, wings, body].map((picture) => picture.decode()));
  }

  /** Off she goes. If a layer is missing she stays where she is. */
  begin(): void {
    this.canFly.then(
      () => this.el.classList.add('flies'),
      () => {},
    );
  }

  /** For the photo: the painting again. */
  end(): void {
    this.el.classList.remove('flies');
    this.el.classList.add('is-over');
  }
}
