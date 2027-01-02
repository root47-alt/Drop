/** She has flopped on the seventh night. The papers leave, your lamps say good night, and she sleeps. */
import { START } from '../../content/frame.ts';
import { JUST_CARDS } from '../../content/justcards.ts';
import { TABLE } from '../../content/table.ts';
import { h } from '../../engine/dom.ts';
import type { Event, Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import { onPaper } from '../frame/onpaper.ts';
import { press, stampMark } from '../frame/stamp.ts';
import './won.css';

/** In the recording every lamp has its own note, from the first to the last, and they come slower and slower. */
const NEXT_NOTE_MS = 119;
const SLOWER_MS = 8;
const BANNER_MS = 2700;
/** After the last note one hears her breathe. */
const STILL_MS = 1200;
/** So long the stamp can be looked at, and so long it takes to go. */
const STAMP_MS = 2600;
const LEAVE_MS = 260;

export async function weekIsWon(table: CardTable, _event: Event, run: Run): Promise<void> {
  const { g, hud, strand, sounds } = table;
  hud.el.classList.add('gone');
  hud.floats.banner(g.tr(TABLE.won), [960, 330], 'gold', BANNER_MS);
  sounds.won();
  for (const [socket, { lamp }] of strand.hangings.entries()) {
    if (lamp) strand.flare(socket);
    await g.wait(NEXT_NOTE_MS + SLOWER_MS * socket);
  }
  if (run.justCards) await stampTheWeek(table, run);
  else await g.wait(STILL_MS);
}

/** "Just cards" knows no ending, and the bill is still far away. So the stamp of a won week comes down right here. */
async function stampTheWeek({ g, hud }: CardTable, { tariff }: Run): Promise<void> {
  const mark = stampMark(g.tr(START.won, { n: tariff }), { size: 76, colour: '#d9155a', turn: -4, seed: 3 });
  const paper = h('div.tb-weekwon', null, mark, h('p', null, g.tr(JUST_CARDS.itCounts)));
  hud.el.append(onPaper(paper, { seed: 12, drop: 12 }));
  press(mark, paper);
  g.snd.sfx('stamp');
  await g.wait(STAMP_MS);
  await g.dir.tween(LEAVE_MS, (k) => (paper.style.opacity = String(1 - k)));
  paper.remove();
}
