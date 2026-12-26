import type { T } from '../engine/i18n.ts';
import { t } from './t.ts';
/**
 * What Steam's own controller screen writes next to every button. The game never shows these words: steam/files.mjs puts them into steam/controller_config.
 * They stand here so that translators find them.
 */
export const PAD: Record<'description' | 'ok' | 'back' | 'light' | 'trick' | 'note' | 'skip' | 'menu' | 'up' | 'down' | 'left' | 'right', T> = {
  description: t('Made for this game. Every button does what the game says it does.', 'Hecho para este juego. Cada botón hace lo que dice el juego.'),
  ok: t('Choose, go on', 'Elegir, seguir'), back: t('Back', 'Volver'), light: t('Give a light (hold)', 'Regalar una luz (mantener)'), trick: t('Tricks', 'Trucos'), note: t('House rules', 'Reglas de la casa'), skip: t('Skip text (hold)', 'Pasar el texto (mantener)'),
  menu: t('Menu', 'Menú'), up: t('Up', 'Arriba'), down: t('Down', 'Abajo'), left: t('Left', 'Izquierda'), right: t('Right', 'Derecha'),
};
