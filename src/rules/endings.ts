/**
 * Fourteen ways it can end. Every run ends in exactly one painted picture, decided by the way it was played.
 * The lines that go with a picture: src/content/endinglines.ts. The page that shows it: src/table/ending.ts.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { LampId } from './lamps.ts';
import type { Run } from './model.ts';

export interface EndingKind {
  /** What the collection says about a picture that is still missing. */
  hint: T;
  /** Can a run that was played like this end in this picture? */
  fits: (run: Run) => boolean;
}

const LOTS_OF_DUST = 10;
const NEARLY_A_WING = 60;
const FEW_LAMPS = 3;
const FAR_TOO_MUCH_LIGHT = 5;
const VERY_LATE = 10;

const nightOf = ({ night }: Run): number => night + 1;
const lampsOf = ({ sockets }: Run): LampId[] => sockets.flatMap((lamp) => (lamp ? [lamp.id] : []));

const isLost = ({ phase, stats }: Run): boolean => phase === 'lost' && !stats.won;
const isWon = ({ phase }: Run): boolean => phase === 'won';
/** Won, and then lost some night after the seventh. */
const wentOn = ({ phase, stats }: Run): boolean => phase === 'lost' && stats.won;

/** In every group the last one fits every run of that group. */
export const ENDINGS = {
  // ---- she takes your lamps
  goodnight: {
    hint: t('Give up and go to bed.', 'Ríndete y vete a dormir.'),
    fits: (run) => isLost(run) && !!run.gaveUp,
  },
  window: {
    hint: t('Lose on the very first night.', 'Pierde en la primerísima noche.'),
    fits: (run) => isLost(run) && nightOf(run) === 1,
  },
  sleep: {
    hint: t('Lose on the last night. So close.', 'Pierde en la última noche. Por tan poquito.'),
    fits: (run) => isLost(run) && nightOf(run) === 7,
  },
  stairs: {
    hint: t(
      `Lose with ${LOTS_OF_DUST} dust or more in your jar.`,
      `Pierde con ${LOTS_OF_DUST} de polvo o más en tu frasco.`,
    ),
    fits: (run) => isLost(run) && run.dust >= LOTS_OF_DUST,
  },
  lightsout: {
    hint: t('Lose a run.', 'Pierde una partida.'),
    fits: isLost,
  },
  // ---- she sleeps, seven nights in a row
  bzzt: {
    hint: t(
      `Win the last night with ${FAR_TOO_MUCH_LIGHT} times what she can take.`,
      `Gana la última noche con ${FAR_TOO_MUCH_LIGHT} veces lo que ella aguanta.`,
    ),
    fits: (run) => isWon(run) && run.head >= FAR_TOO_MUCH_LIGHT * run.limit,
  },
  moonrise: {
    hint: t('Win with the Moon on your string.', 'Gana con la Luna en tu guirnalda.'),
    fits: (run) => isWon(run) && lampsOf(run).includes('moon'),
  },
  specimen: {
    hint: t(
      `Win with ${FEW_LAMPS} lamps or fewer on your string.`,
      `Gana con ${FEW_LAMPS} lámparas o menos en tu guirnalda.`,
    ),
    fits: (run) => isWon(run) && lampsOf(run).length <= FEW_LAMPS,
  },
  threadbare: {
    hint: t(
      `Win a run in which Watt got ${NEARLY_A_WING} dust from you.`,
      `Gana una partida en la que Watt recibió ${NEARLY_A_WING} de polvo de ti.`,
    ),
    fits: (run) => isWon(run) && run.stats.paid >= NEARLY_A_WING,
  },
  wrapped: {
    hint: t('Win with eight lamps on your string.', 'Gana con ocho lámparas en tu guirnalda.'),
    fits: (run) => isWon(run) && lampsOf(run).length === 8,
  },
  winner: {
    hint: t('Win a run.', 'Gana una partida.'),
    fits: isWon,
  },
  // ---- one more
  oldmaids: {
    hint: t(`Stay up until night ${VERY_LATE}.`, `Quédate hasta la noche ${VERY_LATE}.`),
    fits: (run) => wentOn(run) && nightOf(run) >= VERY_LATE,
  },
  onemore: {
    hint: t('Win, and stay up for one more.', 'Gana, y quédate para una más.'),
    fits: wentOn,
  },
  // ---- the door, not the window
  knock: {
    hint: t('It comes when you have seen all the others.', 'Llega cuando ya viste todos los demás.'),
    fits: () => false,
  },
} satisfies Record<string, EndingKind>;

export type EndingId = keyof typeof ENDINGS;
export const ENDING_IDS = Object.keys(ENDINGS) as EndingId[];
export const endingKind = (id: EndingId): EndingKind => ENDINGS[id];

/** A picture that this player has not seen yet comes first, so there is a new one as often as possible. */
export function endingOf(run: Run, seen: readonly EndingId[]): EndingId {
  const fitting = ENDING_IDS.filter((id) => endingKind(id).fits(run));
  return fitting.find((id) => !seen.includes(id)) ?? fitting[0];
}

/** She comes once more when everything else has happened. */
export const isTimeToKnock = (seen: readonly EndingId[]): boolean =>
  !seen.includes('knock') && ENDING_IDS.every((id) => id === 'knock' || seen.includes(id));
