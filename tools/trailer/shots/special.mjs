/** Short looks at other nights: how strong the lamps can get, and what a night with a rule of its own looks like. */
import { KNOWS_EVERYTHING } from './save.ts';
import { flipTheSwitch, robotUntil, sitDown } from './moves.mjs';

/** The switch goes down, and the light runs into her head. Other nights with a great number: tools/trailer/seek/watts.ts. */
const boom = (name, query, { after, sharp = 1 }) => ({
  name,
  seconds: 0.95 + after,
  sharp,
  dice: 4,
  save: KNOWS_EVERYTHING,
  query,
  hasPointer: true,
  async play(camera) {
    await sitDown(camera);
    await camera.hurry(1.2);
    await camera.point(1500, 980);
    await camera.roll();
    await camera.run(0.3);
    await flipTheSwitch(camera, 0.35, 0.15);
    await camera.run(after);
  },
});

/** Seven strong lamps on the last night. */
export const THE_GREATEST_NUMBER = robotUntil('charged', {
  seed: 203,
  night: 7,
  lamps: 'prism,cuckoo,kisses,mirror,cat,toast,dice,heart',
});

/** She sits there, and the pointer goes to a card. */
const nightWithARule = (name, query, card = 3) => ({
  name,
  seconds: 1.1,
  sharp: 1.25,
  dice: 2,
  save: KNOWS_EVERYTHING,
  query,
  hasPointer: true,
  async play(camera) {
    await sitDown(camera);
    await camera.hurry(2.5);
    await camera.point(1250, 1010);
    await camera.roll();
    await camera.run(0.5);
    await camera.pointAtCard(card, 0.5);
    await camera.run(0.1);
  },
});

export const special = [
  boom(
    'boom1',
    robotUntil('charged', {
      seed: 7,
      night: 2,
      lamps: 'cat,dice,pumpkin,disco,chandelier,rose,moon,siren',
      more: '&head=0.2',
    }),
    { after: 2.1 },
  ),
  boom(
    'boom2',
    robotUntil('charged', {
      seed: 23,
      night: 5,
      lamps: 'sunrise,mirror,cat,toast,tophat,dice,stars,disco',
    }),
    { after: 2.1 },
  ),
  boom(
    'boom3',
    robotUntil('charged', {
      seed: 23,
      night: 7,
      lamps: 'prism,cuckoo,kisses,mirror,cat,toast,dice,heart',
    }),
    { after: 2.1 },
  ),
  // This one goes on until she sleeps.
  boom('boom4', THE_GREATEST_NUMBER, { after: 9.8, sharp: 1.5 }),

  nightWithARule('snow', 'table=11&night=5&lamps=ghost,moon,toast,lava,rose,lantern&rules=coldStart'),
  nightWithARule('moon', 'table=12&night=5&lamps=lantern,genie,disco,exit,moon,mint&rules=fullMoon', 2),
  nightWithARule(
    'guard',
    'table=11&night=5&lamps=lantern,ghost,genie,disco,lava,exit,bus,moon&rules=handOnSwitch&tricks=sugar',
  ),
  nightWithARule('shut', 'table=14&night=6&lamps=rose,mirror,cuckoo,siren,cat,ufo,mint&rules=eyesShut', 4),
];
