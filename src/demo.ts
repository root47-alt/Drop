import { LATER } from './content/demo.ts';
import type { Run } from './game/run.ts';

/** This is the free demo (npm run build:demo). Everything that is different there asks here. */
export const DEMO: boolean = import.meta.env.MODE === 'demo';
/** Is this file of the public folder in the game that is running? */
export const have = (file: string): boolean => !DEMO || !LATER.test(file);
/** Two endings can already come after the second evening: no dust left on her wings, and a window that stays shut. In the demo they wait, so that everybody gets to the lipstick. */
export function hold(r: Run): null { r.wings = Math.max(1, r.wings); r.att = Math.min(9.6, Math.max(0.7, r.att)); return null; }
