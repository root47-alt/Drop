/** The papers on Watt's counter: labels, prices, tomorrow. The game says them, so they are always true. */
import { t } from './t.ts';

export const SHOP = {
  /** His neon sign. */
  sign: t("WATT'S", 'WATT'),
  /** Below a price: why you cannot have it. */
  short: t('{n} short', 'faltan {n}'),
  /** A price of nothing. */
  free: t('free', 'gratis'),
  noSocket: t('no socket', 'sin enchufe'),
  noPocket: t('no pocket', 'sin bolsillo'),
  isNew: t('new', 'nueva'),
  /** Behind the sign of one of her parts, while you look at a lamp in its color. */
  oneMoreLie: t('one more lie', 'una mentira más'),
  /** Where a lamp would hang: so many of yours do more with it, or it does more with them. */
  worksWith: t('works with {n} of yours', 'combina con {n} de las tuyas'),
  fuse: t('Spare fuse', 'Fusible de repuesto'),
  fuseText: t(
    'If she stays awake, the night begins again.',
    'Si sigue despierta, la noche empieza otra vez.',
  ),
  others: t('Show me others', 'Enséñame otras'),
  leave: t('Good night, Watt', 'Buenas noches, Watt'),
  /** She stayed awake: the same night begins again. On the plan for tomorrow, and on the way out. */
  onceMore: t('Night {n} once more', 'Noche {n}, otra vez'),
  tryAgain: t('Once more', 'Otra vez'),
  tomorrow: t('Tomorrow: night {n}', 'Mañana: noche {n}'),
  /** In front of what she has done all day, see `training` in nights.ts. */
  trainedWith: t('She trained with:', 'Entrenó con:'),
  sheCanTake: t('She can take', 'Aguanta'),
  /** On her second note with house rules: you may take that one. */
  instead: t('or this one', 'o esta'),
  /** On the paper about one of your own lamps, until you have moved one. */
  order: t(
    'Your lamps light up from left to right. Moving them is free.',
    'Tus lámparas se prenden de izquierda a derecha. Moverlas es gratis.',
  ),
  /** The price stands behind it. */
  wattPays: t('Watt pays', 'Watt te paga'),
  whichPicture: t('Which picture gets it?', '¿A qué imagen se la pones?'),
  replaces: t('This one comes off: {name}', 'Esta se despega: {name}'),
  notNow: t('Not now', 'Ahora no'),
  newspaper: t('The Evening Bulb', 'El Foco de la Tarde'),
  issue: t('Issue {n}', 'Edición {n}'),
  weather: t('Weather: night', 'Clima: noche'),
};
