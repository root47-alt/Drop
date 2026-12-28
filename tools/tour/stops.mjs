/** Where the tour goes (tour.mjs): one stop for every page of the game. */
import { ENDING_IDS } from '../../src/rules/endings.ts';
import { AT_THE_COUNTER, AT_THE_END, AT_THE_TABLE, PLAYED_A_LOT } from './saves.ts';

const NIGHTS = 7;
const PAGES_OF_HOW_IT_WORKS = 5;

export const STOPS = {
  async welcome(visitor) {
    await visitor.open();
    await visitor.see('sheet');
    await visitor.click('.start');
    await visitor.wait(4);
    await visitor.see('title');
  },

  async title(visitor) {
    await visitor.open('', PLAYED_A_LOT);
    await visitor.wait(3);
    await visitor.see('title');
    await visitor.click('.tm-knob');
    await visitor.wait(4);
    await visitor.see('dark');
  },

  async options(visitor) {
    await visitor.open('', PLAYED_A_LOT);
    await visitor.go('options');
    await visitor.wait(1);
    await visitor.see('options');
    await visitor.click('.wipe');
    await visitor.wait(1);
    await visitor.see('erase');
  },

  ...Object.fromEntries(
    ['room', 'moon', 'door'].map((kind) => [
      `credits_${kind}`,
      async (visitor) => {
        await visitor.open(`credits=${kind}`, PLAYED_A_LOT);
        for (let part = 1; part <= 12; part++) {
          await visitor.wait(3.5);
          await visitor.see(`part${part}`);
        }
      },
    ]),
  ),

  async start(visitor) {
    await visitor.open('', PLAYED_A_LOT);
    await visitor.go('play');
    await visitor.wait(2);
    await visitor.see('strings');
  },

  async daily(visitor) {
    await visitor.open('', PLAYED_A_LOT);
    await visitor.go('daily');
    await visitor.wait(2);
    await visitor.see('tonight');
  },

  async collection(visitor) {
    await visitor.open('', PLAYED_A_LOT);
    await visitor.go('collection');
    for (const [nth, tab] of ['lamps', 'things', 'deeds', 'endings', 'news', 'her'].entries()) {
      await visitor.click('.co-tab', nth);
      await visitor.wait(2);
      await visitor.see(tab);
    }
  },

  async table(visitor) {
    await visitor.open('', AT_THE_TABLE);
    await visitor.go('continue');
    await visitor.until('window.game.spot === "table"');
    await visitor.wait(1);
    await visitor.see('cards');
  },

  async pause(visitor) {
    await visitor.open('', AT_THE_TABLE);
    await visitor.go('continue');
    await visitor.until('window.game.spot === "table"');
    await visitor.key('Escape');
    await visitor.wait(1);
    await visitor.see('pause');
    await visitor.click('.pa-list button', 1);
    for (let page = 1; page <= PAGES_OF_HOW_IT_WORKS; page++) {
      await visitor.wait(1);
      await visitor.see(`how${page}`);
      await visitor.key('ArrowRight');
    }
    await visitor.key('Escape');
    await visitor.wait(1);
    for (const [nth, question] of ['callitanight', 'giveup'].entries()) {
      await visitor.click('.pa-list [data-danger]', nth);
      await visitor.wait(1);
      await visitor.see(question);
      await visitor.key('Escape');
      await visitor.wait(1);
    }
  },

  async shop(visitor) {
    await visitor.open('', AT_THE_COUNTER);
    await visitor.go('continue');
    await visitor.until('window.game.spot === "shop"');
    await visitor.wait(2);
    await visitor.see('counter');
    await visitor.click('.sp-news');
    await visitor.wait(2);
    await visitor.see('newspaper');
  },

  async result(visitor) {
    await visitor.open('', AT_THE_END);
    await visitor.go('continue');
    await visitor.read();
    await visitor.wait(7);
    await visitor.see('bill');
  },

  ...Object.fromEntries(
    Array.from({ length: NIGHTS }, (_, night) => [
      `visit${night + 1}`,
      async (visitor) => {
        // Whoever has seen all scenes gets only this one, and not the one of the first night after it.
        await visitor.open(`table=7&visit=${night + 1}`, PLAYED_A_LOT);
        await visitor.read();
      },
    ]),
  ),

  ...Object.fromEntries(
    ENDING_IDS.map((id) => [
      `ending_${id}`,
      async (visitor) => {
        await visitor.open(`table=7&end=${id}`, PLAYED_A_LOT);
        await visitor.read();
      },
    ]),
  ),
};
