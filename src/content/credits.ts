/**
 * The credits are an electricity bill: who has used how much, and for what. After KNOCK KNOCK there is a correction of it.
 * `id` names the small drawing beside a line (public/art/credits) and what Lumi does as it goes by (src/scenes/credits/comments.ts).
 */
import type { T } from '../engine/i18n.ts';
import { t } from './t.ts';

/** Who made this. The only place where the name of the studio stands. As long as it has none, the bill does not mention it. */
export const STUDIO: string = '';

interface Always {
  id: string;
  /** Only for somebody who has seen her leave for the moon: the endings MOONRISE and THE STAIRS. */
  moon?: true;
  /** Only if the studio has a name. */
  studio?: true;
}
/** A heading, somebody who has used electricity, or a sentence. The code adds up the watts. */
export type BillLine = Always &
  ({ head: T } | { who: T; what: T | string; watts?: number } | { line: T | string });

export const CREDITS: readonly BillLine[] = [
  { id: 'top', head: t('ELECTRICITY BILL', 'RECIBO DE LUZ') },
  { id: 'sub', line: t('for one week, always at 3:04', 'por una semana, siempre a las 3:04') },
  {
    id: 'lumi',
    who: t('Lumi', 'Lumi'),
    what: t('as herself, mostly', 'como ella misma, casi siempre'),
    watts: -6,
  },
  {
    id: 'mouth',
    who: t('Her mouth', 'Su boca'),
    what: t('as Mommy, holds 24 hours', 'en el papel de Mami, dura 24 horas'),
    watts: 100,
  },
  { id: 'lamp', who: t('The lamp', 'La lámpara'), what: t('no comment', 'sin comentarios'), watts: 60 },
  { id: 'watt', who: t('Watt', 'Watt'), what: t('nearly has a wing', 'ya casi tiene un ala'), watts: 1 },
  {
    id: 'broom',
    who: t('The neighbor', 'El vecino'),
    what: t('broom, second verse', 'escoba, segunda estrofa'),
    watts: 40,
  },
  {
    id: 'fridge',
    who: t('The fridge', 'El refrigerador'),
    what: t('lead vocals', 'voz principal'),
    watts: 150,
  },
  { id: 'bus', who: t('The 9', 'El 9'), what: t('arriving', 'está llegando'), watts: 9 },
  { id: 'moon', who: t('The moon', 'La luna'), what: t('waited', 'esperó'), watts: 0, moon: true },

  { id: 'also', head: t('ALSO ON THIS BILL', 'TAMBIÉN EN ESTE RECIBO') },
  { id: 'pen', who: t('Game, rules, story', 'Juego, reglas, historia'), what: STUDIO, studio: true },
  { id: 'brush', who: t('Pictures and light', 'Imágenes y luz'), what: STUDIO, studio: true },
  { id: 'hum', who: t('Humming', 'Tarareos'), what: t('one tune, eight notes', 'una melodía, ocho notas') },
  {
    id: 'toast',
    who: t('Food', 'Comida'),
    what: t('toast. Described, not served', 'pan tostado. Contado, no servido'),
  },
  {
    id: 'hole',
    who: t('Wardrobe', 'Vestuario'),
    what: t('has a hole in it. Not her', 'tiene un agujero. No fue ella'),
  },
  {
    id: 'plug',
    who: t('Electricity', 'Electricidad'),
    what: t('your neighbor. He has not noticed', 'tu vecino. No se ha dado cuenta'),
  },
  { id: 'wall', who: t('Card testing', 'Pruebas de cartas'), what: t('a wall', 'una pared') },
  {
    id: 'ai',
    line: t(
      'Pictures, music, words and program were made with AI tools. Directed by a person.',
      'Imágenes, música, textos y programa se hicieron con herramientas de IA. Dirigido por una persona.',
    ),
  },

  { id: 'letters', head: t('LETTERS AND INSTRUMENTS', 'LETRAS E INSTRUMENTOS') },
  // The letters of Chinese and Japanese (tools/fonts.mjs), and the one in the title. It is one sentence with the next line.
  {
    id: 'fonts',
    line: 'ZCOOL KuaiLe, ZCOOL QingKe HuangYou, Long Cang, Yusei Magic, Yomogi, RocknRoll One, Reggae One, New Rocker,',
  },
  {
    id: 'fonts',
    line: t(
      'Itim, Caveat Brush, Londrina Solid and Grenze Gotisch, used under the SIL Open Font License 1.1',
      'Itim, Caveat Brush, Londrina Solid y Grenze Gotisch, usadas bajo la licencia SIL Open Font License 1.1',
    ),
  },
  {
    id: 'fonts',
    line: t(
      'Played on VCSL and VSCO 2 CE by Versilian Studios, MuseScore General and FluidR3',
      'Tocado con VCSL y VSCO 2 CE de Versilian Studios, MuseScore General y FluidR3',
    ),
  },

  { id: 'total', head: t('TOTAL', 'TOTAL') },
  {
    id: 'harm',
    line: t(
      'No lamps were harmed. Several were kissed.',
      'Ninguna lámpara salió lastimada. A varias las besaron.',
    ),
  },
  { id: 'thanks', line: t('Thank you for leaving a light on.', 'Gracias por dejar una luz prendida.') },
  { id: 'off', line: t('And for turning it off.', 'Y por apagarla.'), moon: true },
];

export const CORRECTION: readonly BillLine[] = [
  { id: 'top', head: t('CORRECTION', 'CORRECCIÓN') },
  { id: 'sub', line: t('to your electricity bill', 'de tu recibo de luz') },
  {
    id: 'toast',
    who: t('Toast', 'Pan tostado'),
    what: t('eight slices, all described', 'ocho rebanadas, todas contadas'),
  },
  { id: 'door', who: t('The door', 'La puerta'), what: t('used as a door', 'usada como puerta') },
  { id: 'umbrella', who: t('Umbrella', 'Paraguas'), what: t('still dripping', 'sigue goteando') },
  {
    id: 'lamp',
    who: t('The lamp', 'La lámpara'),
    what: t('off. Somebody came anyway', 'apagada. Alguien vino igual'),
  },
  { id: 'moon', who: t('The moon', 'La luna'), what: t('says hello', 'manda saludos') },
  { id: 'you', who: t('You', 'Tú'), what: t('in person', 'en persona') },
  { id: 'total', head: t('TOTAL', 'TOTAL') },
  { id: 'thanks', line: t('Thank you for opening the door.', 'Gracias por abrir la puerta.') },
];
