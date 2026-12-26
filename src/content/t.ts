import type { T } from '../engine/i18n.ts';
/** One text in English and Spanish (Latin American, "tú", no gender for the player). */
export const t = (en: string, es: string): T => ({ en, es });
