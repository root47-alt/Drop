/** What you can do to a round besides taking cards: tricks out of your pocket, and giving her a lamp. */
import { pointAtWordsAgain, sayWord } from './blackout.ts';
import { pointAtCard, speakingParts } from './claims.ts';
import { shownClaims, shuffleAndPoint } from './dealing.ts';
import { fire } from './flares.ts';
import type { Choice, Part, Run, Session } from './model.ts';
import { drawsALie } from './slips.ts';
import { isKissed, isLit, litSockets } from './sockets.ts';
import type { TrickId } from './tricks.ts';

const TIMES_WITH_SUGAR = 3;

type TrickChoice = Extract<Choice, { do: 'trick' }>;

/** You unscrew the lamp she has kissed and give it to her, for good. She is so happy that she cannot lie until your next card. */
export function giveLamp(session: Session, socket: number): void {
  const { run, tell } = session;
  const round = run.table;
  tell({ type: 'gift', socket, lamp: run.sockets[socket]!.id });
  run.sockets[socket] = null;
  run.stats.givenLamps++;
  round.kissed = round.kissed.filter((kissed) => kissed !== socket);
  round.magic.honest = true;
  const claims = run.phase === 'word' ? round.wordClaims : round.claims;
  const speakers = claims.length ? claims.map(({ part }) => part) : speakingParts(run).slice(0, 2);
  if (run.phase === 'word') {
    pointAtWordsAgain(session, speakers);
    return;
  }
  round.claims = speakers.map((part) => pointAtCard(run, part, false));
  tellClaims(session);
}

export function useTrick(session: Session, choice: TrickChoice): void {
  const { run, tell } = session;
  const { change, then } = TRICK_EFFECTS[choice.trick];
  run.tricks.splice(run.tricks.indexOf(choice.trick), 1);
  change?.(run, choice);
  run.stats.tricks++;
  tell({ ...choice, type: 'trick' });
  fire(session, 'trick');
  then?.(session, choice);
}

/** What a trick changes at once, and what happens because of it. */
interface TrickEffect {
  change?: (run: Run, choice: TrickChoice) => void;
  then?: (session: Session, choice: TrickChoice) => void;
}

const TRICK_EFFECTS: Record<TrickId, TrickEffect> = {
  flashlight: { change: ({ table }, { card }) => table.magic.seen.push(card!) },
  photo: {
    change: (run) => {
      const { claims } = run.table;
      const isSilent = (part: Part): boolean => !claims.some((claim) => claim.part === part);
      const silent = speakingParts(run).filter(isSilent);
      claims.push(...silent.map((part) => pointAtCard(run, part, drawsALie(run, part))));
    },
    then: tellClaims,
  },
  magnifier: {
    change: ({ table }) => {
      table.magic.seesLies = true;
    },
  },
  sugar: {
    change: (run, { part }) => {
      const { table } = run;
      Object.assign(table.magic, { sweet: part, sweetCards: TIMES_WITH_SUGAR });
      table.claims = table.claims.map((claim) =>
        claim.part === part ? pointAtCard(run, part, false) : claim,
      );
    },
    then: tellClaims,
  },
  plugs: { then: shuffleAndPoint },
  gloves: {
    change: ({ table }) => {
      table.magic.safe = true;
    },
  },
  letter: { then: (session) => sayWord(session, null) },
  lipstick: {
    change: ({ table }, { socket, from = table.kissed[0] }) => {
      table.kissed = table.kissed.map((kissed) => (kissed === from ? socket! : kissed));
    },
    then: ({ run, tell }, { socket }) => tell({ type: 'kiss moves', kissed: run.table.kissed, to: socket! }),
  },
  cord: {
    change: ({ table }) => {
      table.magic.nextPairCounts = 3;
    },
  },
  box: {
    change: ({ sockets }) => {
      for (const lamp of sockets) if (lamp) lamp.dark = false;
    },
  },
  coffee: {
    change: (run) => {
      run.rounds++;
    },
  },
  alarm: {
    change: ({ table }) => {
      const { onTable, openPictures } = table;
      table.fan.push(...onTable.map((picture) => ({ picture, open: openPictures.includes(picture.id) })));
      table.onTable = [];
    },
    then: shuffleAndPoint,
  },
};

function tellClaims({ run, tell }: Session): void {
  tell({ type: 'points', claims: shownClaims(run.table.claims), shuffled: false });
}

/** Which tricks make sense right now. */
export function canUse(run: Run, trick: TrickId): boolean {
  const { magic, claims, pairs, onTable, kissed } = run.table;
  if (!run.tricks.includes(trick)) return false;
  if (trick === 'letter') return run.phase === 'word';
  if (run.phase !== 'card') return false;
  switch (trick) {
    case 'photo':
      return !magic.honest && claims.length < speakingParts(run).length;
    case 'magnifier':
      return !magic.honest && !magic.seesLies && claims.length > 0;
    case 'sugar':
      return !magic.sweet;
    case 'gloves':
      return !magic.safe && !isLit(run, 'fuse');
    case 'cord':
      return magic.nextPairCounts === 1;
    case 'box':
      return run.sockets.some((lamp) => lamp?.dark);
    case 'alarm':
      return onTable.length > 0;
    case 'lipstick':
      return kissed.length > 0 && lampsToKiss(run).length > 0;
    default:
      return pairs >= 0;
  }
}

/** Lamps to which her kiss can move. */
export const lampsToKiss = (run: Run): number[] => litSockets(run).filter((socket) => !isKissed(run, socket));

export const PARTS_TO_SWEETEN = (run: Run): Part[] => speakingParts(run);
