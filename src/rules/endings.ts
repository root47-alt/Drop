/**
 * Fourteen ways it can end. Every run ends in exactly one painted picture, decided by the way it was played.
 * The lines that go with a picture: src/content/endinglines.ts. The page that shows it: src/table/ending.ts.
 */
import { t } from '../content/t.ts';
import type { T } from '../engine/i18n.ts';
import type { LampId } from './lamps.ts';
import type { Run } from './model.ts';
import { NIGHTS } from './night.ts';
import type { Profile } from './profile.ts';

/** How a run can be over. Whoever wins may stay up, and then it is over a second time. */
export type Finish = 'lost' | 'won' | 'stayed up';

export interface EndingKind {
  /** What the collection says about a picture that is still missing. */
  hint: T;
  /** It belongs to runs that are over in this way. */
  after: Finish | 'everything else';
  /** What else must be true of such a run. */
  fits: (run: Run) => boolean;
}

const LOTS_OF_DUST = 10;
const NEARLY_A_WING = 60;
const FEW_LAMPS = 3;
const FAR_TOO_MUCH_LIGHT = 5;
/** From this night on, the endless nights have a picture of their own. */
export const VERY_LATE = 10;

const nightOf = ({ night }: Run): number => night + 1;
const lampsOf = ({ sockets }: Run): LampId[] => sockets.flatMap((lamp) => (lamp ? [lamp.id] : []));
const always = (): boolean => true;

const finishOf = ({ phase, stats }: Run): Finish =>
  phase === 'won' ? 'won' : stats.won ? 'stayed up' : 'lost';

/** After every finish the last one is the plain one: it fits every such run. */
export const ENDINGS = {
  // ---- she takes your lamps
  goodnight: {
    hint: t('Win a night, then give up and go to bed.', 'Gana una noche, luego ríndete y vete a dormir.'),
    after: 'lost',
    fits: (run) => !!run.gaveUp && nightOf(run) > 1,
  },
  window: {
    hint: t('Lose on the very first night.', 'Pierde en la primerísima noche.'),
    after: 'lost',
    fits: (run) => !run.gaveUp && nightOf(run) === 1,
  },
  sleep: {
    hint: t('Lose on the last night. So close.', 'Pierde en la última noche. Por tan poquito.'),
    after: 'lost',
    fits: (run) => !run.gaveUp && nightOf(run) === NIGHTS,
  },
  stairs: {
    hint: t(
      `Lose with ${LOTS_OF_DUST} dust or more in your jar.`,
      `Pierde con ${LOTS_OF_DUST} de polvo o más en tu frasco.`,
    ),
    after: 'lost',
    fits: (run) => run.dust >= LOTS_OF_DUST,
  },
  lightsout: {
    hint: t('Lose a run in the middle of the week.', 'Pierde una partida a mitad de la semana.'),
    after: 'lost',
    fits: always,
  },
  // ---- she sleeps, seven nights in a row
  bzzt: {
    hint: t(
      `Win the last night with ${FAR_TOO_MUCH_LIGHT} times the light she can take.`,
      `Gana la última noche con ${FAR_TOO_MUCH_LIGHT} veces la luz que ella aguanta.`,
    ),
    after: 'won',
    fits: (run) => run.head >= FAR_TOO_MUCH_LIGHT * run.limit,
  },
  moonrise: {
    hint: t('Win with the Moon lamp on your string.', 'Gana con la Lámpara de luna en tu serie de luces.'),
    after: 'won',
    fits: (run) => lampsOf(run).includes('moon'),
  },
  specimen: {
    hint: t(
      `Win with ${FEW_LAMPS} lamps or fewer on your string.`,
      `Gana con ${FEW_LAMPS} lámparas o menos en tu serie de luces.`,
    ),
    after: 'won',
    fits: (run) => lampsOf(run).length <= FEW_LAMPS,
  },
  threadbare: {
    hint: t(
      `Win a run in which you paid Watt ${NEARLY_A_WING} dust.`,
      `Gana una partida en la que le hayas pagado ${NEARLY_A_WING} de polvo a Watt.`,
    ),
    after: 'won',
    fits: (run) => run.stats.paid >= NEARLY_A_WING,
  },
  wrapped: {
    hint: t('Win with eight lamps on your string.', 'Gana con ocho lámparas en tu serie de luces.'),
    after: 'won',
    fits: (run) => lampsOf(run).length === 8,
  },
  winner: {
    hint: t('Win a run.', 'Gana una partida.'),
    after: 'won',
    fits: always,
  },
  // ---- one more
  oldmaids: {
    hint: t(
      `Win, then reach night ${VERY_LATE} in the endless nights.`,
      `Gana y llega a la noche ${VERY_LATE} en las noches sin fin.`,
    ),
    after: 'stayed up',
    fits: (run) => nightOf(run) >= VERY_LATE,
  },
  onemore: {
    hint: t(
      `Win, go on with the endless nights, and end before night ${VERY_LATE}.`,
      `Gana, sigue con las noches sin fin y termina antes de la noche ${VERY_LATE}.`,
    ),
    after: 'stayed up',
    fits: always,
  },
  // ---- the door, not the window
  knock: {
    hint: t('It comes when you have seen all the others.', 'Llega cuando ya viste todos los demás.'),
    after: 'everything else',
    fits: always,
  },
} satisfies Record<string, EndingKind>;

export type EndingId = keyof typeof ENDINGS;
export const ENDING_IDS = Object.keys(ENDINGS) as EndingId[];
export const endingKind = (id: EndingId): EndingKind => ENDINGS[id];

/** All pictures that a run could end in. */
const picturesFor = (run: Run): EndingId[] =>
  ENDING_IDS.filter((id) => endingKind(id).after === finishOf(run) && endingKind(id).fits(run));

/** Everything but the plain one. */
const specialPicturesFor = (run: Run): EndingId[] => picturesFor(run).slice(0, -1);

/** What this player knows about the pictures: those already seen, and those that an earlier run has earned. */
type Wall = Pick<Profile, 'endings' | 'earned'>;

/**
 * The very first win is always the plain one: a winner. After that something new goes first, if there is anything:
 * what is special about this run, then what an earlier run has earned, then the plain picture.
 * Without anything new a lost run ends in what was special about it. A won one ends in the picture with the confetti.
 */
export function endingOf(run: Run, { endings: seen, earned }: Wall): EndingId {
  const pictures = picturesFor(run);
  const plain = pictures.at(-1)!;
  if (plain === 'winner' && !seen.includes('winner')) return 'winner';
  const special = specialPicturesFor(run).find((id) => !seen.includes(id));
  const waiting = earned.find((id) => endingKind(id).after === finishOf(run));
  const isPlainOneDue = plain === 'winner' || !seen.includes(plain);
  return special ?? waiting ?? (isPlainOneDue ? plain : pictures[0]);
}

/** One picture for every run: whatever else was special about this one comes after another run that is over in the same way. */
export const alsoEarnedBy = (run: Run, seen: readonly EndingId[]): EndingId[] =>
  specialPicturesFor(run).filter((id) => !seen.includes(id));

/** A picture that nobody has to lose for, and that is still to be earned. */
export function nextPicture({ endings, earned }: Wall): EndingId | null {
  const comesByItself = [...endings, ...earned, 'knock'];
  const isWorthPlayingFor = (id: EndingId): boolean =>
    endingKind(id).after !== 'lost' && !comesByItself.includes(id);
  return ENDING_IDS.find(isWorthPlayingFor) ?? null;
}

/** She comes once more when everything else has happened. */
export const isTimeToKnock = (seen: readonly EndingId[]): boolean =>
  !seen.includes('knock') && ENDING_IDS.every((id) => id === 'knock' || seen.includes(id));
