import { INK, group, line, outline, svg, type P2 } from '../../ui/scrap.ts';
import { carve, dry, within } from './ink.ts';

const TIP: P2[] = [[44, 96], [50, 40], [92, 8], [104, 40], [104, 98]];
/** Her lipstick, 150 x 330, the tip is at (88, 14). */
export const stick = (): string => { const gold: P2[] = [[36, 92], [114, 90], [116, 152], [34, 154]], tube: P2[] = [[24, 148], [126, 146], [130, 330], [20, 330]];
  return svg(150, 330, outline(TIP, 24, 'var(--rim)', 3) + carve(TIP, '#15101d', 8, 3, { shade: 0, pen: 0 }) + within(TIP, dry([[60, 90, 10], [66, 48, 16], [92, 22, 5]], '#4a3d5e', 4, 6)) + line([[54, 78, 1], [57, 48, 6], [74, 30, 1]], '#a597b8', 3) + carve(gold, '#e8b84e', 8, 4, { soft: false, shade: 14, tone: '#a8691f', deep: 30, gap: 7, width: 2.6, cross: 0.4 }) + line([[46, 100, 1], [44, 122, 8], [46, 144, 1]], '#fff0bd', 5) + [106, 116].map((y, i) => line([[38, y, 2], [76, y + 3, 4], [112, y - 1, 2]], INK, i)).join('')
    + carve(tube, '#33225c', 9, 5, { soft: false, shade: 18, tone: '#170e2e', deep: 44, gap: 8, width: 3, cross: 0.4 }) + line([[40, 164, 1], [36, 236, 11], [40, 318, 2]], '#8a72c8', 6) + line([[54, 172, 1], [51, 214, 4], [53, 262, 1]], '#8a72c8', 7) + within(tube, [[76, 214, -8], [92, 268, 14]].map(([x, y, r]) => group(line([[0, 14, 3], [-14, -2, 5], [-8, -12, 4], [0, -4, 3], [9, -12, 4], [14, -1, 5], [0, 14, 2]], '#e8b84e', 3), x, y, 0.8, r)).join(''), false)); };
