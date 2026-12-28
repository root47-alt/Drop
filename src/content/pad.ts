/**
 * What Steam's own controller screen writes next to every button. The game never shows these words:
 * steam/files.mjs puts them into steam/controller_config. They stand here so that translators find them.
 */
import type { T } from '../engine/i18n.ts';
import type { Key } from '../engine/input.ts';
import { t } from './t.ts';

type Button = Extract<
  Key,
  'ok' | 'back' | 'light' | 'trick' | 'note' | 'skip' | 'menu' | 'up' | 'down' | 'left' | 'right'
>;

export const PAD: Record<'description' | Button, T> = {
  description: t(
    'Made for this game. Every button does what the game says it does.',
    'Hecho para este juego. Cada botón hace lo que dice el juego.',
  ),
  ok: t('Choose, go on', 'Elegir, seguir'),
  back: t('Back', 'Volver'),
  light: t('Flip the switch, or one page back', 'Bajar el interruptor, o una página atrás'),
  trick: t('Use a trick, or one page on', 'Usar un truco, o una página adelante'),
  note: t('How it works', 'Cómo funciona'),
  skip: t('Go faster (hold)', 'Ir más rápido (mantener)'),
  menu: t('Menu', 'Menú'),
  up: t('Up', 'Arriba'),
  down: t('Down', 'Abajo'),
  left: t('Left', 'Izquierda'),
  right: t('Right', 'Derecha'),
};
