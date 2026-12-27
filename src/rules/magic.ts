/** What you can do to a round besides taking cards: tricks out of your pocket, and giving her a lamp. */
import { pointAtCard, speakingParts } from './claims.ts';
import type { Choice, Part, Run, Session } from './model.ts';
import { sayWord, shuffleAndPoint } from './round.ts';
import { drawsALie } from './slips.ts';
import type { TrickId } from './tricks.ts';

type TrickChoice = Extract<Choice, { do: 'trick' }>;

/** You unscrew a lamp and give it to her, for good. She is so happy that for this card everything she shows is true. */
export function giveLamp(session: Session, socket: number): void {
  const { run, tell } = session;
  const round = run.table;
  tell({ type: 'gift', socket, lamp: run.sockets[socket]!.id });
  run.sockets[socket] = null;
  run.stats.givenLamps++;
  round.kissed = round.kissed.filter((kissed) => kissed !== socket);
  round.magic.honest = true;
  const speakers = round.claims.length
    ? round.claims.map(({ part }) => part)
    : speakingParts(run).slice(0, 2);
  round.claims = speakers.map((part) => pointAtCard(run, part, false));
  tellClaims(session);
}

export function useTrick(session: Session, choice: TrickChoice): void {
  const { run, tell } = session;
  run.tricks.splice(run.tricks.indexOf(choice.trick), 1);
  tell({ ...choice, type: 'trick' });
  TRICK_EFFECTS[choice.trick](session, choice);
}

const TRICK_EFFECTS: Record<TrickId, (session: Session, choice: TrickChoice) => void> = {
  flashlight: ({ run }, { card }) => run.table.magic.seen.push(card!),
  photo: (session) => {
    const { run } = session;
    const silent = speakingParts(run).filter(
      (part) => !run.table.claims.some((claim) => claim.part === part),
    );
    run.table.claims.push(...silent.map((part) => pointAtCard(run, part, drawsALie(run, part))));
    tellClaims(session);
  },
  magnifier: ({ run }) => {
    run.table.magic.seesLies = true;
  },
  sugar: (session, { part }) => {
    const round = session.run.table;
    round.magic.sweet = part!;
    round.claims = round.claims.map((claim) =>
      claim.part === part ? pointAtCard(session.run, part, false) : claim,
    );
    tellClaims(session);
  },
  plugs: (session) => shuffleAndPoint(session),
  gloves: ({ run }) => {
    run.table.magic.safe = true;
  },
  letter: (session) => sayWord(session, null),
  lipstick: ({ run, tell }, { socket }) => {
    const round = run.table;
    round.kissed = [socket!, ...round.kissed.slice(1)];
    tell({ type: 'kiss moves', kissed: round.kissed });
  },
  cord: ({ run }) => {
    run.table.magic.nextPairCounts = 3;
  },
  box: ({ run }) => {
    for (const lamp of run.sockets) if (lamp) lamp.dark = false;
  },
  coffee: ({ run }) => {
    run.rounds++;
  },
  alarm: (session) => {
    const round = session.run.table;
    round.fan.push(...round.onTable.map((picture) => ({ picture, open: picture.sticker === 'corner' })));
    round.onTable = [];
    shuffleAndPoint(session);
  },
};

function tellClaims({ run, tell }: Session): void {
  tell({ type: 'points', claims: run.table.claims.map(({ part, card }) => ({ part, card })) });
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
      return !magic.safe;
    case 'cord':
      return magic.nextPairCounts === 1;
    case 'box':
      return run.sockets.some((lamp) => lamp?.dark);
    case 'alarm':
      return onTable.length > 0;
    case 'lipstick':
      return run.sockets.some((lamp, socket) => lamp && !lamp.dark && !kissed.includes(socket));
    default:
      return pairs >= 0;
  }
}

export const PARTS_TO_SWEETEN = (run: Run): Part[] => speakingParts(run);
