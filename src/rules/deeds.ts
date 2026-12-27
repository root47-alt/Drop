/**
 * Deeds bring new lamps, tricks and strings into the game, for good: each one opens exactly one thing.
 * They stand in the order in which most players will do them. Some happen by themselves, also in a lost run,
 * some ask for a different way to play, and a few take many runs.
 * tools/run/deeds.ts and tools/run/career.ts measure how often they are done.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import { coloursOnString } from './lamps.ts';
import type { Run } from './model.ts';
import type { Profile } from './profile.ts';

export interface DeedKind {
  text: T;
  /** How far this run has come, or all runs of this player together. */
  count: (run: Run, profile: Profile) => number;
  goal: number;
}

export const DEEDS = {
  // ---- they happen in the first runs
  returned: {
    text: t(
      'Make her take the Blackout back twice in one run.',
      'Haz que reciba de vuelta el Apagón dos veces en una partida.',
    ),
    count: ({ stats }) => stats.returned,
    goal: 2,
  },
  mouth: {
    text: t('Catch her mouth five times in one run.', 'Pesca a su boca cinco veces en una partida.'),
    count: ({ stats }) => stats.caught.mouth,
    goal: 5,
  },
  unlucky: {
    text: t('Lose five charges in one run.', 'Pierde cinco cargas en una partida.'),
    count: ({ stats }) => stats.lostRounds,
    goal: 5,
  },
  halfway: {
    text: t('Reach night four.', 'Llega a la noche cuatro.'),
    count: ({ night }) => night + 1,
    goal: 4,
  },
  jackpots: {
    text: t('Win three jackpots in one run.', 'Gana tres premios mayores en una partida.'),
    count: ({ stats }) => stats.jackpots,
    goal: 3,
  },
  present: {
    text: t('Give her a lamp that she has kissed.', 'Regálale una lámpara que ella haya besado.'),
    count: ({ stats }) => stats.givenLamps,
    goal: 1,
  },
  confession: {
    text: t('Catch all four parts of her in one round.', 'Pesca a las cuatro partes de ella en una ronda.'),
    count: ({ stats }) => stats.fullConfessions,
    goal: 1,
  },
  sleepTalk: {
    text: t(
      'Hear fifteen different things that she says in her sleep.',
      'Escucha quince cosas distintas que ella dice dormida.',
    ),
    count: (_, profile) => thingsHeard(profile),
    goal: 15,
  },

  // ---- they come with a longer run
  blackouts: {
    text: t('Take twenty Blackouts in one run.', 'Saca veinte Apagones en una partida.'),
    count: ({ stats }) => stats.blackouts,
    goal: 20,
  },
  kissedOut: {
    text: t('Lose eight kissed lamps in one run.', 'Pierde ocho lámparas besadas en una partida.'),
    count: ({ stats }) => stats.lampsOut,
    goal: 8,
  },
  bigLoss: {
    text: t('Lose a charge of 3,000 W or more.', 'Pierde una carga de 3,000 W o más.'),
    count: ({ stats }) => stats.biggestLoss,
    goal: 3000,
  },
  fullString: {
    text: t('Fill every socket.', 'Llena todos los enchufes.'),
    count: ({ stats }) => Number(stats.fullString),
    goal: 1,
  },
  bigCharge: {
    text: t('Send 15,000 W to her head in one round.', 'Mándale 15,000 W a la cabeza en una ronda.'),
    count: ({ stats }) => stats.bestWatts,
    goal: 15_000,
  },
  lastNight: {
    text: t('Reach night seven.', 'Llega a la noche siete.'),
    count: ({ night }) => night + 1,
    goal: 7,
  },
  firstRound: {
    text: t(
      'Win three nights in the first round, all in one run.',
      'Gana tres noches en la primera ronda, todas en una partida.',
    ),
    count: ({ stats }) => stats.firstRoundNights,
    goal: 3,
  },
  lastRound: {
    text: t('Win a night in the last round.', 'Gana una noche en la última ronda.'),
    count: ({ stats }) => stats.lastRoundNights,
    goal: 1,
  },
  collector: {
    text: t(
      'Hang up thirty different lamps, over all your runs.',
      'Cuelga treinta lámparas distintas, entre todas tus partidas.',
    ),
    count: (_, profile) => differentLamps(profile),
    goal: 30,
  },
  win: {
    text: t('Win a run.', 'Gana una partida.'),
    count: ({ stats }) => Number(stats.won),
    goal: 1,
  },

  // ---- they ask for a way to play
  overload: {
    text: t('Give her eight times what she can take.', 'Dale ocho veces lo que aguanta.'),
    count: ({ stats }) => Math.floor(stats.mostOverload),
    goal: 8,
  },
  stickers: {
    text: t('Put a sticker on five pictures.', 'Pon calcomanías en cinco imágenes.'),
    count: ({ pictures }) => pictures.filter(({ sticker }) => sticker).length,
    goal: 5,
  },
  tricks: {
    text: t('Use four tricks in one run.', 'Usa cuatro trucos en una partida.'),
    count: ({ stats }) => stats.tricks,
    goal: 4,
  },
  dared: {
    text: t(
      'Choose the note that pays dust three times in one run.',
      'Elige la nota que paga polvo tres veces en una partida.',
    ),
    count: ({ stats }) => stats.paidNotes,
    goal: 3,
  },
  rich: {
    text: t('Own twenty dust.', 'Junta veinte de polvo.'),
    count: ({ stats }) => stats.mostDust,
    goal: 20,
  },
  fourColours: {
    text: t(
      'Have a red, a rose, a mint and a violet light on one string.',
      'Ten una luz roja, una rosa, una menta y una violeta en una guirnalda.',
    ),
    count: (run) => coloursOnString(run),
    goal: 4,
  },
  blind: {
    text: t('Win a night without catching a lie.', 'Gana una noche sin pescar ninguna mentira.'),
    count: ({ stats }) => stats.blindNights,
    goal: 1,
  },
  comeback: {
    text: t('Win a night after losing three charges.', 'Gana una noche después de perder tres cargas.'),
    count: ({ stats }) => stats.comebackNights,
    goal: 1,
  },
  dark: {
    text: t(
      'Win night four or a later one with three lights or fewer.',
      'Gana la noche cuatro o una posterior con tres luces o menos.',
    ),
    count: ({ stats }) => stats.darkNights,
    goal: 1,
  },
  closeCall: {
    text: t('Lose a night by less than a tenth.', 'Pierde una noche por menos de una décima parte.'),
    count: ({ stats }) => Number(stats.lostByLittle),
    goal: 1,
  },

  // ---- they are for the best
  row: {
    text: t('Catch ten lies in a row.', 'Pesca diez mentiras seguidas.'),
    count: ({ stats }) => stats.longestRow,
    goal: 10,
  },
  manyJackpots: {
    text: t('Win eight jackpots in one run.', 'Gana ocho premios mayores en una partida.'),
    count: ({ stats }) => stats.jackpots,
    goal: 8,
  },
  manyReturned: {
    text: t(
      'Make her take the Blackout back ten times in one run.',
      'Haz que reciba de vuelta el Apagón diez veces en una partida.',
    ),
    count: ({ stats }) => stats.returned,
    goal: 10,
  },
  hardTariff: {
    text: t('Win a run on tariff three.', 'Gana una partida con la tarifa tres.'),
    count: ({ stats, tariff }) => (stats.won ? tariff : 0),
    goal: 3,
  },
  hugeOverload: {
    text: t('Give her thirty times what she can take.', 'Dale treinta veces lo que aguanta.'),
    count: ({ stats }) => Math.floor(stats.mostOverload),
    goal: 30,
  },
  hugeCharge: {
    text: t('Send 100,000 W to her head in one round.', 'Mándale 100,000 W a la cabeza en una ronda.'),
    count: ({ stats }) => stats.bestWatts,
    goal: 100_000,
  },

  // ---- they add up over all runs, so that nobody goes home with empty hands
  eightNights: {
    text: t(
      'Put her to sleep eight times, over all your runs.',
      'Duérmela ocho veces, entre todas tus partidas.',
    ),
    count: (_, profile) => thingsHeard(profile),
    goal: 8,
  },
  fourStickers: {
    text: t(
      'Own four different stickers, over all your runs.',
      'Consigue cuatro calcomanías distintas, entre todas tus partidas.',
    ),
    count: (_, profile) => differentStickers(profile),
    goal: 4,
  },
  fifteenLamps: {
    text: t(
      'Hang up fifteen different lamps, over all your runs.',
      'Cuelga quince lámparas distintas, entre todas tus partidas.',
    ),
    count: (_, profile) => differentLamps(profile),
    goal: 15,
  },
  fiveTricks: {
    text: t(
      'Own five different tricks, over all your runs.',
      'Consigue cinco trucos distintos, entre todas tus partidas.',
    ),
    count: (_, profile) => differentTricks(profile),
    goal: 5,
  },
  eightRules: {
    text: t(
      'Play with eight different house rules, over all your runs.',
      'Juega con ocho reglas de la casa distintas, entre todas tus partidas.',
    ),
    count: (_, profile) => differentRules(profile),
    goal: 8,
  },
  twentyNights: {
    text: t(
      'Put her to sleep twenty times, over all your runs.',
      'Duérmela veinte veces, entre todas tus partidas.',
    ),
    count: (_, profile) => thingsHeard(profile),
    goal: 20,
  },
} satisfies Record<string, DeedKind>;

function thingsHeard({ mumbles }: Profile): number {
  return mumbles.length;
}

function differentLamps({ lamps }: Profile): number {
  return lamps.owned.length;
}

function differentStickers({ stickers }: Profile): number {
  return stickers.owned.length;
}

function differentTricks({ tricks }: Profile): number {
  return tricks.owned.length;
}

function differentRules({ houseRules }: Profile): number {
  return houseRules.length;
}

export type DeedId = keyof typeof DEEDS;
export const DEED_IDS = Object.keys(DEEDS) as DeedId[];

export const deedKind = (id: DeedId): DeedKind => DEEDS[id];

export const isDone = (id: DeedId, run: Run, profile: Profile): boolean =>
  deedKind(id).count(run, profile) >= DEEDS[id].goal;

/** Everything that is done with this run on the table. */
export const deedsOf = (run: Run, profile: Profile): DeedId[] =>
  DEED_IDS.filter((id) => isDone(id, run, profile));
