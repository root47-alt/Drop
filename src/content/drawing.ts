/** You draw her mouth, and somebody takes a photo of it. */
import { t } from './t.ts';

export const DRAWING = {
  /** On the paper beside her: with a mouse or a finger, and with keys or a controller. */
  drawIt: t('Draw her mouth. Or take one with the arrows.', 'Dibújale la boca. O elige una con las flechas.'),
  chooseIt: t(
    'Choose a mouth. With a mouse you can draw your own.',
    'Elige una boca. Con el mouse puedes dibujar la tuya.',
  ),
  wipeItOff: t('Wipe it off', 'Borrar'),
  done: t('Done', 'Listo'),

  /** On the photo, in her handwriting: a mouth of your own, or one of the ready-made ones. */
  drawnByYou: t('drawn by you. worn by me.', 'la hiciste tú. la uso yo.'),
  chosenByYou: t('chosen by you. worn by me.', 'la elegiste tú. la uso yo.'),
  /** That is where the photo goes. */
  inYourCollection: t('In your collection', 'En tu colección'),
};
