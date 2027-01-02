/** What the collection says about things that are still on their way. The other words of its pages: COLLECTION in frame.ts. */
import { t } from './t.ts';

export const ON_ITS_WAY = {
  /** The heading above everything that has been done. Next to it hangs "To do". */
  done: t('Done', 'Hechos'),
  /** On "To do", when the list is empty. */
  nothingToDo: t('Nothing left. Just play.', 'Nada más. Ponte a jugar.'),
  /** About a lamp, a trick or a sticker. In Spanish they are not all of one gender, so nothing here says "la" or "el". */
  notSeen: t('Nobody has seen this one yet.', 'Esto no lo ha visto nadie.'),
  stillLooking: t('Watt is still looking for it.', 'Watt todavía lo anda buscando.'),
  nowAndThen: t('Watt gets one now and then.', 'A Watt le llega de vez en cuando.'),
  /** You have done what it takes before it was on the list. */
  comesSoon: t(
    'You have already done what it takes. It comes after one of your next runs.',
    'Ya hiciste lo que pide. Llega después de una de tus próximas partidas.',
  ),
  neverYours: t('You know it, but it was never yours.', 'Esto ya lo conoces, pero nunca fue tuyo.'),
  /** About something that she says only in her deepest sleep. */
  fromFarDown: t(
    'She says this one only with {n} times the light she can take.',
    'Esto solo lo dice con {n} veces la luz que aguanta.',
  ),
};

/**
 * A photo of an ending that you have earned while another picture went first. It hangs in red light until it is dry:
 * it comes at the end of one of the next runs that are over in the same way, as soon as one has no new picture of its own.
 */
export const DEVELOPING = {
  name: t('Still developing', 'Todavía se está revelando'),
  waitsFor: {
    lost: t(
      'One ending per run. This one comes with one of your next lost runs.',
      'Un final por partida. Este llega con una de tus próximas derrotas.',
    ),
    won: t(
      'One ending per run. This one comes with one of your next wins.',
      'Un final por partida. Este llega con una de tus próximas victorias.',
    ),
    'stayed up': t(
      'One ending per run. This one comes when you win and play the endless nights again.',
      'Un final por partida. Este llega cuando ganes y juegues otra vez las noches sin fin.',
    ),
  },
};

/** The issues of the Evening Bulb that you have taken home. */
export const NEWS = {
  tab: t('News', 'Noticias'),
  notRead: t('Not read yet', 'Todavía sin leer'),
  whereToGet: t(
    "One of these evenings it lies on Watt's counter.",
    'Una de estas noches estará en el mostrador de Watt.',
  ),
  read: t('Read it', 'Leer'),
};
