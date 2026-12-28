/** After a lost night your fuse has burned out. If you can pay for a new one, chalk leads from its empty place to the one on the counter. */
import { h } from '../../engine/dom.ts';
import type { Run } from '../../rules/model.ts';
import { FUSE_PRICE } from '../../rules/shop.ts';
import './fusearrow.css';

/** From the empty place beside your dust, down between the last lamp and the till, to the counter. */
const WAY = 'M1838,376 C1800,486 1592,474 1568,600 S1430,738 1284,744';
const POINT = 'M1312,722 L1278,745 L1316,764';

export class FuseArrow {
  readonly el = h('div.sp-fuse-arrow', {
    html: `<svg width="1920" height="1080"><path d="${WAY}"/><path class="point" d="${POINT}"/></svg>`,
  });

  show({ again, fuses, dust }: Run): void {
    const isUseful = again && !fuses && dust >= FUSE_PRICE;
    this.el.classList.toggle('there', isUseful);
  }
}
