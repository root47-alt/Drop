/** What Steam notices: so far one for each of the fourteen endings. The names joke, the descriptions do not. */
import type { T } from '../engine/i18n.ts';
import type { Profile } from '../rules/profile.ts';
import { t } from './t.ts';

export interface Achievement {
  /** "end." and the id of the ending (src/rules/endings.ts). Steam knows it by this name, so it must never change. */
  id: string;
  name: T;
  desc: T;
  /** Steam keeps it secret until somebody has it: it would give something away. */
  hidden?: boolean;
}

export const achievements: readonly Achievement[] = [
  {
    id: 'end.goodnight',
    name: t('Best Performance in a Blanket', 'Mejor actuación bajo una cobija'),
    desc: t('Ending 1: GOOD NIGHT.', 'Final 1: BUENAS NOCHES.'),
  },
  {
    id: 'end.lightsout',
    name: t('It Was Here Somewhere', 'Por aquí estaba'),
    desc: t('Ending 2: LIGHTS OUT.', 'Final 2: SIN LUZ.'),
  },
  {
    id: 'end.wrapped',
    name: t('Arms In', 'Brazos adentro'),
    desc: t('Ending 3: WRAPPED UP.', 'Final 3: PARA REGALO.'),
    hidden: true,
  },
  {
    id: 'end.window',
    name: t('Nothing Personal', 'Nada personal'),
    desc: t("Ending 4: SOMEONE ELSE'S WINDOW.", 'Final 4: LA VENTANA DE ALGUIEN MÁS.'),
    hidden: true,
  },
  {
    id: 'end.threadbare',
    name: t('Employee of the Month', 'Empleada del mes'),
    desc: t('Ending 5: THREADBARE.', 'Final 5: DESHILACHADA.'),
    hidden: true,
  },
  {
    id: 'end.specimen',
    name: t('Read the Label', 'Lee la etiqueta'),
    desc: t('Ending 6: SPECIMEN.', 'Final 6: EJEMPLAR.'),
    hidden: true,
  },
  {
    id: 'end.bzzt',
    name: t('Tough Crowd', 'Público difícil'),
    desc: t('Ending 7: BZZT.', 'Final 7: BZZT.'),
    hidden: true,
  },
  {
    id: 'end.sleep',
    name: t('Talk to the Hand', 'De puño y letra'),
    desc: t('Ending 8: SLEEP MODE.', 'Final 8: MODO SUEÑO.'),
    hidden: true,
  },
  {
    id: 'end.winner',
    name: t('Congratulations, Probably', 'Felicidades, supongo'),
    desc: t('Ending 9: WINNER.', 'Final 9: GANASTE.'),
    hidden: true,
  },
  {
    id: 'end.onemore',
    name: t('3:04, Then 3:04', 'Las 3:04, y luego las 3:04'),
    desc: t('Ending 10: ONE MORE GAME.', 'Final 10: UNA PARTIDA MÁS.'),
    hidden: true,
  },
  {
    id: 'end.stairs',
    name: t('Good Step', 'Buen escalón'),
    desc: t('Ending 11: THE STAIRS.', 'Final 11: LAS ESCALERAS.'),
    hidden: true,
  },
  {
    id: 'end.moonrise',
    name: t('There Was a Light On', 'Había una luz prendida'),
    desc: t('Ending 12: MOONRISE.', 'Final 12: SALE LA LUNA.'),
    hidden: true,
  },
  {
    id: 'end.knock',
    name: t('You Had a Door', 'Tenías puerta'),
    desc: t('Ending 13: KNOCK KNOCK.', 'Final 13: TOC TOC.'),
    hidden: true,
  },
  {
    id: 'end.oldmaids',
    name: t('Since the Second Fridge', 'Desde el segundo refrigerador'),
    desc: t('Ending 14: OLD MAIDS.', 'Final 14: LA SOLTERONA.'),
    hidden: true,
  },
];

/** The ones that this player has earned. */
export const achievementsOf = ({ endings }: Pick<Profile, 'endings'>): string[] =>
  endings.map((id) => `end.${id}`);
