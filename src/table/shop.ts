/** Between two nights you go to Watt's counter: lamps, a trick, a sticker, and what tomorrow brings. */
import type { Choice } from '../rules/model.ts';
import type { CardTable } from './cardtable.ts';
import { Counter } from './shop/counter.ts';
import './shop.css';

/** A robot is quick. This long you can see what it has done. */
const ROBOT_PAUSE_MS = 500;

let counter: Counter | null = null;

/** Stays at the counter until you leave for the next night. */
export async function visitShop(table: CardTable): Promise<void> {
  counter = await Counter.open(table);
  let choice = await table.choose(table);
  while (choice.do !== 'next night') {
    counter.perform(choice);
    await table.g.wait(ROBOT_PAUSE_MS);
    choice = await table.choose(table);
  }
  await counter.close();
  counter = null;
  await table.perform(choice);
}

/** A deed was done while you stand there, and Watt has put something new on his counter. */
export const showNewGoods = (): void => counter?.refresh();

/** You are no robot: you press things on the counter, until you press the way out. */
export const askAtTheCounter = (): Promise<Choice> => counter!.ask();
