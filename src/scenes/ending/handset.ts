import { h } from '../../engine/dom.ts';
import { INK, svg } from '../../ui/scrap.ts';
import { frame, headShape, wallpaper, type Who } from '../phone/chat.ts';
import { ln } from '../phone/draw.ts';
import { PHONE, crack, phoneBack, phoneFront } from '../phone/things.ts';
import { carve } from './ink.ts';

/** Your phone, the same one as in the evenings, crack and all, with one chat open. What happens on it goes into `screen`. */
export function handset(who: Who, name: string, face: HTMLElement, o: { head?: boolean } = {}): { el: HTMLElement; screen: HTMLElement } {
  const screen = h('div.en-screen'); screen.style.backgroundImage = wallpaper(who, false); if (o.head ?? true) screen.append(h('i', { html: svg(784, 190, headShape(who, false)) }), h('div.en-face', null, h('div', null, face), h('i', { html: svg(220, 220, frame(who, who === 'lumi' ? 2 : -1, false)) })), h('b', null, name));
  return { el: h('div.en-phone', null, h('i', { html: svg(PHONE.w, PHONE.h, phoneBack()) }), screen, h('i', { html: svg(PHONE.w, PHONE.h, phoneFront() + crack()) })), screen };
}
/** Two round buttons for a call. Nobody has a hand free. */
export const knobs = (): string => { const one = (x: number, c: string, r: number): string => carve(Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283; return [x + Math.cos(a) * 82 * (1 + 0.03 * Math.sin(i * 7)), 100 + Math.sin(a) * 80] as [number, number]; }), c, 10, r + 3, { shade: 18, cross: 0.4 }) + `<g transform="translate(${x} 100) rotate(${r ? 135 : 0})">` + ln([[-34, -30, 24], [-38, -6, 15], [-14, 24, 15], [18, 36, 24]], INK, r + 1, 0.6, 6) + ln([[-33, -29, 13], [-34, -7, 6], [-12, 19, 6], [16, 33, 13]], '#fff6e4', r + 2, 0.4, 6) + '</g>'; return svg(560, 210, one(110, '#5fae74', 0) + one(450, '#e0336f', 1)); };
