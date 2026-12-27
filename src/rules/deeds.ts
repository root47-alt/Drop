/**
 * Deeds bring new lamps, tricks and strings into the game, for good.
 * They happen while you play, well or badly: a lost run gives you something as well.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { Run } from './model.ts';

export interface DeedKind {
  text: T;
  done: (run: Run) => boolean;
}

export const DEEDS = {
  mouth: {
    text: t('Catch her mouth five times in one run.', 'Descubre a su boca cinco veces en una partida.'),
    done: (run) => run.stats.caught.mouth >= 5,
  },
  confession: {
    text: t('Catch all four parts of her in one round.', 'Descubre las cuatro partes de ella en una ronda.'),
    done: (run) => run.stats.fullConfessions > 0,
  },
  jackpots: {
    text: t('Win two jackpots in one run.', 'Gana dos premios mayores en una partida.'),
    done: (run) => run.stats.jackpots >= 2,
  },
  dark: {
    text: t('Win a night with three lights or fewer.', 'Gana una noche con tres luces o menos.'),
    done: (run) => run.stats.darkNights > 0,
  },
  blackouts: {
    text: t('Take five Blackouts in one run.', 'Saca cinco Apagones en una partida.'),
    done: (run) => run.stats.blackouts >= 5,
  },
  returned: {
    text: t(
      'Make her take the Blackout back three times in one run.',
      'Haz que reciba de vuelta el Apagón tres veces en una partida.',
    ),
    done: (run) => run.stats.returned >= 3,
  },
  rich: {
    text: t('Own 15 dust.', 'Ten 15 de polvo.'),
    done: (run) => run.stats.mostDust >= 15,
  },
  fullString: {
    text: t('Fill every socket.', 'Llena todos los enchufes.'),
    done: (run) => run.stats.fullString,
  },
  kissedOut: {
    text: t('Lose three kissed lamps in one run.', 'Pierde tres lámparas besadas en una partida.'),
    done: (run) => run.stats.lampsOut >= 3,
  },
  lastRound: {
    text: t('Win a night in the last round.', 'Gana una noche en la última ronda.'),
    done: (run) => run.stats.lastRoundNights > 0,
  },
  overload: {
    text: t('Give her five times what she can take.', 'Dale cinco veces lo que aguanta.'),
    done: (run) => run.stats.mostOverload >= 5,
  },
  soberByLittle: {
    text: t('Lose a night by less than a tenth.', 'Pierde una noche por menos de una décima parte.'),
    done: (run) => run.stats.lostByLittle,
  },
  stickers: {
    text: t('Put a sticker on five pictures.', 'Pon calcomanías en cinco imágenes.'),
    done: (run) => run.pictures.filter((picture) => picture.sticker).length >= 5,
  },
  tricks: {
    text: t('Use five tricks in one run.', 'Usa cinco trucos en una partida.'),
    done: (run) => run.stats.tricks >= 5,
  },
  firstRound: {
    text: t('Win a night in the first round.', 'Gana una noche en la primera ronda.'),
    done: (run) => run.stats.firstRoundNights > 0,
  },
  blind: {
    text: t('Win a night without catching a lie.', 'Gana una noche sin descubrir ninguna mentira.'),
    done: (run) => run.stats.blindNights > 0,
  },
  unlucky: {
    text: t('Lose five rounds in one run.', 'Pierde cinco rondas en una partida.'),
    done: (run) => run.stats.lostRounds >= 5,
  },
  thousand: {
    text: t('Send 1,000 W to her head in one round.', 'Mándale 1,000 W a la cabeza en una ronda.'),
    done: (run) => run.stats.bestWatts >= 1000,
  },
  tenTimes: {
    text: t('Give her ten times what she can take.', 'Dale diez veces lo que aguanta.'),
    done: (run) => run.stats.mostOverload >= 10,
  },
  rules: {
    text: t(
      'Live through four house rules in one run.',
      'Sobrevive a cuatro reglas de la casa en una partida.',
    ),
    done: (run) => run.pastRules.length - run.tonight.length >= 4,
  },
  halfway: {
    text: t('Reach night 4.', 'Llega a la noche 4.'),
    done: (run) => run.night >= 3,
  },
  lastNight: {
    text: t('Reach night 7.', 'Llega a la noche 7.'),
    done: (run) => run.night >= 6,
  },
  win: {
    text: t('Win a run.', 'Gana una partida.'),
    done: (run) => run.stats.won,
  },
} satisfies Record<string, DeedKind>;

export type DeedId = keyof typeof DEEDS;
export const DEED_IDS = Object.keys(DEEDS) as DeedId[];

/** Everything this run has achieved. */
export const deedsOf = (run: Run): DeedId[] => DEED_IDS.filter((id) => DEEDS[id].done(run));
