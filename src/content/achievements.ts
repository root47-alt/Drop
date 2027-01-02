/**
 * What Steam notices: the fourteen endings and the forty deeds. The names joke, the descriptions do not.
 * The pictures are in steam/achievements/pictures. `npm run steam:files` writes the lists for Steamworks from here.
 */
import type { T } from '../engine/i18n.ts';
import { DEED_IDS, DEEDS, type DeedId } from '../rules/deeds.ts';
import { SURPRISES } from '../rules/goals.ts';
import type { Profile } from '../rules/profile.ts';
import { t } from './t.ts';

export interface Achievement {
  /**
   * "end." and the id of an ending (src/rules/endings.ts), or "deed." and the id of a deed (src/rules/deeds.ts).
   * Steam knows it by this name, so it must never change.
   */
  id: string;
  name: T;
  desc: T;
  /** Steam keeps it secret until somebody has it: it would give something away. */
  hidden?: boolean;
}

const FOR_ENDINGS: readonly Achievement[] = [
  {
    id: 'end.goodnight',
    name: t('Best Performance in a Blanket', 'Mejor actuación con cobija'),
    desc: t('Ending 1: GOOD NIGHT.', 'Final 1: BUENAS NOCHES.'),
  },
  {
    id: 'end.lightsout',
    name: t('It Was Here Somewhere', 'Por aquí estaba'),
    desc: t('Ending 2: LIGHTS OUT.', 'Final 2: SIN LUZ.'),
  },
  {
    id: 'end.wrapped',
    name: t('Do Not Unplug', 'No desconectar'),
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
    name: t('Valued Customer', 'Cliente distinguido'),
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
    name: t('It Was the Weather', 'Fue el clima'),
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
    desc: t('Ending 14: OLD FRIENDS.', 'Final 14: VIEJAS AMISTADES.'),
    hidden: true,
  },
];

const DEED_NAMES: Record<DeedId, T> = {
  returned: t('Return to Sender', 'Devolver al remitente'),
  mouth: t('Read Her Lips', 'De dientes para afuera'),
  unlucky: t('All Part of the Plan', 'Todo es parte del plan'),
  halfway: t('Halfway to Sunday', 'A medio camino del domingo'),
  jackpots: t('All Six, Five Times', 'Las seis, cinco veces'),
  nights: t('Night Shift', 'Turno de noche'),
  stickerKinds: t('Stuck on You', 'Tienes pegue'),
  confession: t('Four-Part Harmony', 'Coro a cuatro voces'),
  present: t('Hers Anyway', 'Ya era suya'),
  fullString: t('The Neighbors Got Curtains', 'Los vecinos pusieron cortinas'),
  lampKinds: t('Just Looking, Thanks', 'Solo estoy viendo, gracias'),
  blackouts: t('The Opposite of a Moth', 'Lo contrario de una polilla'),
  firstRound: t('Early Night', 'Hoy se duerme temprano'),
  lastRound: t('Never in Doubt', 'Nunca lo dudé'),
  kissedOut: t('Kiss Goodnight', 'Beso de buenas noches'),
  bigLoss: t('I Had It, Though', 'Pero ya la tenía'),
  ruleKinds: t('Terms and Conditions', 'Términos y condiciones'),
  bigCharge: t('Straight to Her Head', 'Se le subió a la cabeza'),
  manyReturned: t('Not My Card', 'Esa no es mía'),
  lastNight: t('It Is Already Sunday', 'Ya es domingo'),
  dared: t('Hazard Pay', 'Bono por riesgo'),
  sleepTalk: t('Off the Record', 'Que no salga de aquí'),
  fourColours: t('Mood Lighting', 'Luz de ambiente'),
  closeCall: t('Missing: One Toaster', 'Faltó un tostador'),
  stickers: t('Do Not Peel', 'No despegar'),
  trickKinds: t('Up Both Sleeves', 'Bajo las dos mangas'),
  tricks: t('Technically Legal', 'Técnicamente legal'),
  rich: t('Nobody Vacuums Here', 'Aquí nadie barre'),
  blind: t('Benefit of the Doubt', 'El beneficio de la duda'),
  manyJackpots: t('Empty Hands', 'Con las manos vacías'),
  collector: t('Nearly the Whole Catalog', 'Casi todo el catálogo'),
  row: t('Under Oath', 'Bajo juramento'),
  win: t("I'm NOT Tired", 'NO tengo sueño'),
  overload: t('Hello, Ceiling', 'Hola, techo'),
  manyNights: t('Permanent Position', 'Plaza fija'),
  comeback: t("Fourth Time's the Charm", 'A la cuarta es la vencida'),
  dark: t('Saving Electricity', 'Ahorro de energía'),
  hugeCharge: t('The Whole Street Went Out', 'Se fue la luz en toda la calle'),
  hardTariff: t('Peak Hours', 'Hora punta'),
  hugeOverload: t('Oh. Hello, Everything.', 'Ah. Hola, todo.'),
};

/** What to do says the deed itself. The ones that only bad luck brings stay secret here as well. */
const FOR_DEEDS: readonly Achievement[] = DEED_IDS.map((id) => ({
  id: `deed.${id}`,
  name: DEED_NAMES[id],
  desc: DEEDS[id].text,
  hidden: SURPRISES.includes(id),
}));

export const achievements: readonly Achievement[] = [...FOR_ENDINGS, ...FOR_DEEDS];

/** The ones that this player has earned. Steam names them all from the first day, so a deed counts before it is on the list. */
export const achievementsOf = ({
  endings,
  deeds,
  doneEarly,
}: Pick<Profile, 'endings' | 'deeds' | 'doneEarly'>): string[] => [
  ...endings.map((id) => `end.${id}`),
  ...[...deeds, ...doneEarly].map((id) => `deed.${id}`),
];
