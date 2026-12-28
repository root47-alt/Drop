/** The start page, the page of the day and the collection hang on the curtain of the title. There it is drawn further across the room. */
import { h } from '../../engine/dom.ts';
import { curtain } from '../../ui/curtain.ts';
import { svg } from '../../ui/scrawl.ts';
import './drawncurtain.css';

export const drawnCurtain = (): HTMLElement => h('div.tm-mass.drawn', { html: svg(1000, 1080, curtain()) });
