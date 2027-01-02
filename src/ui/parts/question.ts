/** One question, two answers. */
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { whole } from '../loud.ts';
import { PINK } from '../scrawl.ts';
import { btn } from './button.ts';
import { win } from './window.ts';
import './question.css';

interface AskOpt {
  /** Something would be lost for good. */
  danger?: boolean;
  /** A run goes: not everything, but the pink stroke is not on that either. */
  loss?: boolean;
  /** A smaller line below the question. */
  sub?: string;
}

/** True means yes. Whoever closes the question without an answer has said no. */
export async function ask(...question: Parameters<typeof decide>): Promise<boolean> {
  return (await decide(...question)) ?? false;
}

/**
 * True means yes, false means no, and null: the question was put away without an answer.
 * The careful answer is chosen first, and where something can be lost it is the pink one.
 */
export function decide(
  g: Game,
  question: string,
  yes: string,
  no: string,
  { danger, loss, sub }: AskOpt = {},
): Promise<boolean | null> {
  return new Promise((resolve) => {
    let answer: boolean | null = null;
    const { page, close } = win(g, {
      w: 980,
      h: 470,
      rot: 1.4,
      cls: 'tm-ask',
      sheet: { seed: 9, torn: 'b', drop: 16 },
      dim: 0.5,
      first: (paper) => paper.querySelector<HTMLElement>('.stay'),
      onClose: () => resolve(answer),
    });
    const sayNo = (): void => {
      answer = false;
      g.snd.sfx('ui_back');
      close();
    };
    const sayYes = (): void => {
      answer = true;
      g.snd.sfx('ui_ok');
      close();
    };
    const isCostly = danger || loss;
    const noButton = btn(no, sayNo, {
      seed: 5,
      fill: isCostly ? PINK : undefined,
      go: 'stay',
      cls: 'big.stay',
    });
    const yesButton = btn(yes, sayYes, {
      seed: 8,
      fill: isCostly ? undefined : PINK,
      danger,
      go: danger ? undefined : 'yes',
      cls: 'big',
    });
    page.append(
      h('p.q', null, ...whole(question)),
      ...(sub ? [h('p.s', null, ...whole(sub))] : []),
      h('div.row', null, yesButton, noButton),
    );
    g.snd.sfx('page', { vol: 0.7 });
    fitSideBySide([yesButton, noButton]);
  });
}

/** Both have to stay on the paper, however long the answers are. */
function fitSideBySide(buttons: readonly HTMLElement[]): void {
  const width = (): number => buttons.reduce((sum, { offsetWidth }) => sum + offsetWidth, 0);
  for (let size = 59; size >= 42 && width() > 860; size--) {
    for (const button of buttons) button.style.fontSize = `${size}px`;
  }
}
