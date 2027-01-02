/** The page after a run: the bill, what the run has brought, and what there is to do next. */
import { BEAMING, SMUG, SOFT } from './barks/faces.ts';
import type { Bark } from './types.ts';
import { t } from './t.ts';

export const BILL = {
  /** A little table. Her four signs stand above it, and below them how often. */
  herLies: t('Her lies', 'Sus mentiras'),
  caught: t('you caught', 'atrapaste'),
  /** Her tag sent you to another card, and that one was the Blackout. */
  fooled: t('you fell for', 'te creíste'),
  /** The number stands in front of it. */
  longestRow: t('caught in a row', 'atrapadas seguidas'),

  /** Above the lamps, tricks and strings that its deeds have brought. */
  brought: t('This run brought', 'Lo nuevo de esta partida'),
  /** You have drawn her a mouth in this run. A click leads to her page in the collection. */
  newMouth: t('Her new mouth', 'Su boca nueva'),
  sheMayKeepIt: t(
    'Choose it in your collection, and she wears it in every run.',
    'Elígela en tu colección, y así jugará en todas las partidas.',
  ),
  /** The first time that lamps have won a run. */
  moonForEach: t('A moon for every lamp', 'Una luna para cada lámpara'),
  /** Above the count of a goal that begins at the start again with every run. */
  thisRun: t('This run', 'Esta partida'),
  /** After she has taken your lamps. Then follows what it takes. */
  brighter: t('A brighter ending', 'Un final más alegre'),
  /** And after a run that was won. */
  another: t('Another ending', 'Otro final'),

  /** On the button "Again!", below the word. */
  newCards: t('same lights, new cards', 'mismas luces, cartas nuevas'),
  sameCards: t('same cards, just for fun', 'mismas cartas, por diversión'),
  /** As soon as you touch the other buttons. */
  chooseAnew: t('Choose your lights and your tariff.', 'Elige tus luces y tu tarifa.'),
  endless: t(
    'The week is won, but she comes back every night, and every night she can take a lot more light. How many nights can you win?',
    'Ganaste la semana, pero ella vuelve cada noche, y cada noche aguanta mucha más luz. ¿Cuántas noches más puedes ganar?',
  ),
  /** Below it, as long as you have not seen what comes of it. */
  endlessEnding: t('Another ending waits there.', 'Ahí te espera otro final.'),
};

/** You had won the week, you stayed up, and now she has your lamps after all. */
export const SHE_WON_LATE: readonly Bark[] = [
  {
    say: t(
      'You won the week, sweetie. Mommy won the OVERTIME.',
      'Ganaste la semana, mi cielo. Mami ganó las horas EXTRA.',
    ),
    pose: SMUG,
  },
  {
    say: t(
      'So many nights asleep! Mommy has never been so AWAKE.',
      '¡Tantas noches dormida! Mami nunca estuvo tan DESPIERTA.',
    ),
    pose: BEAMING,
  },
  {
    say: t(
      'Mommy gets the lights on her way out.~ ...Oh. She DID.',
      'Mami apaga las luces al salir.~ ...Ah. Ya las APAGÓ.',
    ),
    pose: BEAMING,
  },
  {
    write: t(
      'the week is still yours. i only took the lamps.',
      'la semana sigue siendo tuya. yo solo me llevé las lámparas.',
    ),
    pose: SOFT,
  },
];
