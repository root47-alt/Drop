/** Her last words when it was more light at once than you have ever given her. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { BEAMING, AMAZED, CONTENT } from './faces.ts';

/** Enough, and more light at once than you have ever given her. */
export const lastWordsOfARecord: Barks = {
  always: [
    {
      say: t("That's the BRIGHTEST you've ever been, lam...", 'Nunca habías brillado TANTO, lampar...'),
      pose: { ...CONTENT, hands: 'heart' },
    },
    {
      say: t('A new RECORD! Somebody tell the MOO...', '¡Nuevo RÉCORD! Que alguien le avise a la LU...'),
      pose: { ...BEAMING, hands: 'cheer' },
    },
    {
      say: t(
        'Frame that NUMBER. Hang it right over the...',
        'Enmarca ese NÚMERO. Cuélgalo justo arriba de la...',
      ),
      pose: { ...AMAZED, hands: 'point' },
    },
    {
      say: t('Nobody ever brought Mommy so much LI...', 'Nadie le había traído a Mami tanta LU...'),
      pose: { ...CONTENT, hands: 'cheek' },
    },
    {
      say: t('Write that number DOWN before I...', 'Apunta ese número ANTES de que...'),
      pose: { ...AMAZED, hands: 'point' },
    },
    {
      say: t("That's a NEW one! Somebody ring the BEL...", '¡Esa es NUEVA! Que alguien toque la CAMPAN...'),
      pose: { ...BEAMING, hands: 'cheer' },
    },
    {
      say: t(
        'You beat your best, lampy. Mommy is so PROU...',
        'Te superaste, lamparita. Mami está tan ORGULL...',
      ),
      pose: { ...CONTENT, hands: 'heart' },
    },
    {
      say: t(
        'Mommy is taking this one home. Keep the RECEI...',
        'Mami se lleva esta a su casa. Guarda el RECIB...',
      ),
      pose: { ...CONTENT, hands: 'cheek' },
    },
    {
      say: t(
        "Brighter than the streetlight! He'll be so JEAL...",
        '¡Más que el farol de la calle! Le va a dar una ENVI...',
      ),
      pose: { ...AMAZED, hands: 'hush' },
    },
    {
      say: t(
        'Somebody take a PICTURE. Quick, before my EYE...',
        'Que alguien tome una FOTO. Rápido, antes de que mis OJ...',
      ),
      pose: { ...AMAZED, hands: 'cheer' },
    },
    {
      say: t(
        'That goes in the BOOK. Somebody go and buy a BOO...',
        'Eso va en el LIBRO. Que alguien compre un LIB...',
      ),
      pose: { ...CONTENT, hands: 'chin' },
    },
  ],
};
