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
    'Done already. It comes after one of your next runs.',
    'Ya está hecho. Llega después de una de tus próximas partidas.',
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
 * it comes at the end of a run that is over in the same way, unless that one has a new picture of its own.
 */
export const DEVELOPING = {
  name: t('Still developing', 'Aún se está revelando'),
  waitsFor: {
    lost: t(
      'One ending per run. This one waits until you lose again.',
      'Un final por partida. Este espera a que pierdas otra vez.',
    ),
    won: t(
      'One ending per run. This one waits until you win again.',
      'Un final por partida. Este espera a que ganes otra vez.',
    ),
    'stayed up': t(
      'One ending per run. This one waits until you win and play the endless nights again.',
      'Un final por partida. Este espera a que ganes y juegues otra vez las noches sin fin.',
    ),
  },
};

/** The issues of the Evening Bulb that you have taken home. */
export const NEWS = {
  tab: t('News', 'Noticias'),
  notRead: t('Not read yet', 'Aún sin leer'),
  whereToGet: t(
    "Every evening there is another issue on Watt's counter.",
    'Cada noche hay otra edición en el mostrador de Watt.',
  ),
  read: t('Read it', 'Leerla'),
};
