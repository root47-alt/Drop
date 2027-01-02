/**
 * Deeds bring new lamps, tricks and strings into the game, for good: each one opens exactly one thing.
 * They stand in the order in which most players will do them. Some happen by themselves, also in a lost run,
 * some ask for a different way to play, and a few add up over all runs: those come to everybody with time.
 * tools/run/deeds.ts and tools/run/career.ts measure how often they are done.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import { coloursOnString } from './lamps.ts';
import type { Run } from './model.ts';
import type { Profile } from './profile.ts';

export type DeedKind = { text: T; goal: number } & Count;

/** Most deeds have to be done in one run. The others add up over all runs of a player. */
type Count = { inOneRun: (run: Run) => number } | { inAllRuns: (profile: Profile) => number };

export const DEEDS = {
  // ---- they happen in the first runs
  returned: {
    text: t(
      'Make her take the Blackout back twice in one run.',
      'Regrésale el Apagón dos veces en una partida.',
    ),
    inOneRun: ({ stats }) => stats.returned,
    goal: 2,
  },
  mouth: {
    text: t(
      'Catch her mouth lying five times in one run.',
      'Atrapa a su boca mintiendo cinco veces en una partida.',
    ),
    inOneRun: ({ stats }) => stats.caught.mouth,
    goal: 5,
  },
  unlucky: {
    text: t('Lose five rounds in one run.', 'Pierde cinco rondas en una partida.'),
    inOneRun: ({ stats }) => stats.lostRounds,
    goal: 5,
  },
  halfway: {
    text: t('Reach night four.', 'Llega a la noche cuatro.'),
    inOneRun: ({ night }) => night + 1,
    goal: 4,
  },
  jackpots: {
    text: t('Win five jackpots in one run.', 'Gana cinco premios mayores en una partida.'),
    inOneRun: ({ stats }) => stats.jackpots,
    goal: 5,
  },
  nights: {
    text: t(
      'Make her fall asleep ten times, across all your runs.',
      'Haz que se duerma diez veces, sumando todas tus partidas.',
    ),
    inAllRuns: nightsWon,
    goal: 10,
  },
  stickerKinds: {
    text: t(
      'Own six different stickers, across all your runs.',
      'Consigue seis calcomanías distintas, sumando todas tus partidas.',
    ),
    inAllRuns: differentStickers,
    goal: 6,
  },
  confession: {
    text: t(
      'Catch her mouth, eyes, antennae and wings lying in one round.',
      'En una sola ronda, atrápale una mentira a cada parte: boca, ojos, antenas y alas.',
    ),
    inOneRun: ({ stats }) => stats.fullConfessions,
    goal: 1,
  },
  present: {
    text: t('Give her a lamp that she has kissed.', 'Regálale una lámpara que ella haya besado.'),
    inOneRun: ({ stats }) => stats.givenLamps,
    goal: 1,
  },

  // ---- they come with a longer run, or with the next one
  fullString: {
    text: t('Have a lamp in every socket.', 'Ten una lámpara en cada sóquet.'),
    inOneRun: ({ stats }) => Number(stats.fullString),
    goal: 1,
  },
  lampKinds: {
    text: t(
      'Hang up twenty-five different lamps, across all your runs.',
      'Cuelga veinticinco lámparas distintas, sumando todas tus partidas.',
    ),
    inAllRuns: differentLamps,
    goal: 25,
  },
  blackouts: {
    text: t('Take twenty Blackouts in one run.', 'Que te salgan veinte Apagones en una partida.'),
    inOneRun: ({ stats }) => stats.blackouts,
    goal: 20,
  },
  firstRound: {
    text: t(
      'Win three nights in the first round, all in one run.',
      'Gana tres noches en la primera ronda, todas en una partida.',
    ),
    inOneRun: ({ stats }) => stats.firstRoundNights,
    goal: 3,
  },
  lastRound: {
    text: t('Win a night in the last round.', 'Gana una noche en la última ronda.'),
    inOneRun: ({ stats }) => stats.lastRoundNights,
    goal: 1,
  },
  kissedOut: {
    text: t(
      'Have eight kissed lamps go out in one run.',
      'Que se te apaguen ocho lámparas besadas en una partida.',
    ),
    inOneRun: ({ stats }) => stats.lampsOut,
    goal: 8,
  },
  bigLoss: {
    text: t('Lose a round with 3,000 W or more.', 'Pierde una ronda con 3,000 W o más.'),
    inOneRun: ({ stats }) => stats.biggestLoss,
    goal: 3000,
  },
  ruleKinds: {
    text: t(
      'Play with twelve different house rules, across all your runs.',
      'Juega con doce reglas de la casa distintas, sumando todas tus partidas.',
    ),
    inAllRuns: differentRules,
    goal: 12,
  },
  bigCharge: {
    text: t('Send 20,000 W to her head in one round.', 'Mándale 20,000 W a la cabeza en una ronda.'),
    inOneRun: ({ stats }) => stats.bestWatts,
    goal: 20_000,
  },
  manyReturned: {
    text: t(
      'Make her take the Blackout back twelve times in one run.',
      'Regrésale el Apagón doce veces en una partida.',
    ),
    inOneRun: ({ stats }) => stats.returned,
    goal: 12,
  },
  lastNight: {
    text: t('Reach night seven.', 'Llega a la noche siete.'),
    inOneRun: ({ night }) => night + 1,
    goal: 7,
  },

  // ---- they ask for a way to play
  dared: {
    text: t(
      'Choose three house rules that pay dust, all in one run.',
      'Elige tres reglas de la casa que paguen polvo, todas en una partida.',
    ),
    inOneRun: ({ stats }) => stats.paidNotes,
    goal: 3,
  },
  sleepTalk: {
    text: t(
      'Hear sixty different things that she says in her sleep.',
      'Escucha sesenta cosas distintas que ella dice dormida.',
    ),
    inAllRuns: thingsHeard,
    goal: 60,
  },
  fourColours: {
    text: t(
      'Have a red, a rose, a mint and a violet lamp lit at the same time.',
      'Ten prendidas a la vez una lámpara roja, una rosa, una menta y una violeta.',
    ),
    inOneRun: coloursOnString,
    goal: 4,
  },
  closeCall: {
    text: t(
      'Lose a night by less than a tenth of the watts she can take.',
      'Pierde una noche por menos de la décima parte de los watts que ella aguanta.',
    ),
    inOneRun: ({ stats }) => Number(stats.lostByLittle),
    goal: 1,
  },
  stickers: {
    text: t('Put stickers on five pictures.', 'Pon calcomanías en cinco dibujos.'),
    inOneRun: ({ stats }) => stats.stuckOn.length,
    goal: 5,
  },
  trickKinds: {
    text: t(
      'Own eight different tricks, across all your runs.',
      'Consigue ocho trucos distintos, sumando todas tus partidas.',
    ),
    inAllRuns: differentTricks,
    goal: 8,
  },
  tricks: {
    text: t('Use four tricks in one run.', 'Usa cuatro trucos en una partida.'),
    inOneRun: ({ stats }) => stats.tricks,
    goal: 4,
  },
  rich: {
    text: t('Have twenty dust in your jar.', 'Junta veinte de polvo en tu frasco.'),
    inOneRun: ({ stats, dust }) => Math.max(stats.mostDust, dust),
    goal: 20,
  },
  blind: {
    text: t('Win a night without catching a lie.', 'Gana una noche sin atrapar ninguna mentira.'),
    inOneRun: ({ stats }) => stats.blindNights,
    goal: 1,
  },

  // ---- they take some skill, or many runs
  manyJackpots: {
    text: t('Win ten jackpots in one run.', 'Gana diez premios mayores en una partida.'),
    inOneRun: ({ stats }) => stats.jackpots,
    goal: 10,
  },
  collector: {
    text: t(
      'Hang up fifty-five different lamps, across all your runs.',
      'Cuelga cincuenta y cinco lámparas distintas, sumando todas tus partidas.',
    ),
    inAllRuns: differentLamps,
    goal: 55,
  },
  row: {
    text: t('Catch ten lies in a row.', 'Atrapa diez mentiras seguidas.'),
    inOneRun: ({ stats }) => stats.longestRow,
    goal: 10,
  },
  win: {
    text: t('Win a run.', 'Gana una partida.'),
    inOneRun: ({ stats }) => Number(stats.won),
    goal: 1,
  },
  overload: {
    text: t('Send her eight times the light she can take.', 'Mándale ocho veces la luz que aguanta.'),
    inOneRun: ({ stats }) => Math.floor(stats.mostOverload),
    goal: 8,
  },
  manyNights: {
    text: t(
      'Make her fall asleep ninety times, across all your runs.',
      'Haz que se duerma noventa veces, sumando todas tus partidas.',
    ),
    inAllRuns: nightsWon,
    goal: 90,
  },
  comeback: {
    text: t(
      'Win a night after losing three of its rounds.',
      'Gana una noche después de perder tres de sus rondas.',
    ),
    inOneRun: ({ stats }) => stats.comebackNights,
    goal: 1,
  },
  dark: {
    text: t(
      'Win night four or a later one with three lit lamps or fewer.',
      'Gana la noche cuatro o una posterior con tres lámparas prendidas o menos.',
    ),
    inOneRun: ({ stats }) => stats.darkNights,
    goal: 1,
  },

  // ---- they are for the best
  hugeCharge: {
    text: t('Send 100,000 W to her head in one round.', 'Mándale 100,000 W a la cabeza en una ronda.'),
    inOneRun: ({ stats }) => stats.bestWatts,
    goal: 100_000,
  },
  hardTariff: {
    text: t(
      'Win a run on tariff three or a harder one.',
      'Gana una partida con la tarifa tres o una más difícil.',
    ),
    inOneRun: ({ stats, tariff }) => (stats.won ? tariff : 0),
    goal: 3,
  },
  hugeOverload: {
    text: t('Send her twenty times the light she can take.', 'Mándale veinte veces la luz que aguanta.'),
    inOneRun: ({ stats }) => Math.floor(stats.mostOverload),
    goal: 20,
  },
} satisfies Record<string, DeedKind>;

function nightsWon({ nightsWon }: Profile): number {
  return nightsWon;
}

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

/** It adds up over all runs of a player: nobody can fail at it. */
export const addsUp = (id: DeedId): boolean => 'inAllRuns' in deedKind(id);

/** How far this player has come. Between two runs, everything that has to happen in one run stands at nothing. */
export function progressOf(id: DeedId, run: Run | null, profile: Profile): number {
  const kind = deedKind(id);
  if ('inAllRuns' in kind) return kind.inAllRuns(profile);
  return run ? kind.inOneRun(run) : 0;
}

export const isDone = (id: DeedId, run: Run, profile: Profile): boolean =>
  progressOf(id, run, profile) >= deedKind(id).goal;
