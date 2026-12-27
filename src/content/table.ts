/** Everything the card table says as a game: labels, papers, tickets. Always true. */
import { t } from './t.ts';

export const TABLE = {
  inHerHead: t('In her head', 'En su cabeza'),
  watts: t('{n} W', '{n} W'),
  ofLimit: t('{n} / {limit} W', '{n} / {limit} W'),
  volts: t('V', 'V'),
  amps: t('A', 'A'),
  switch: t('To her head!', '¡A su cabeza!'),
  /** On the switch while nothing is charged. */
  switchOff: t('Find a pair first', 'Primero busca un par'),
  liesLeft: t('What she still has', 'Lo que le queda'),
  lies: t('lies', 'mentiras'),
  truths: t('truths', 'verdades'),
  freeCard: t('The first card is free', 'La primera carta es gratis'),
  pickCard: t('Pick a card', 'Elige una carta'),
  round: t('Round {n} of {all}', 'Ronda {n} de {all}'),
  night: t('Night {n}', 'Noche {n}'),
  canTake: t('She can take {n} W', 'Aguanta {n} W'),
  mine: t('Mine!', '¡Mía!'),
  yours: t('Yours!', '¡Tuya!'),
  sayIt: t(
    'One of these words makes her take it back.',
    'Una de estas palabras hace que la acepte de vuelta.',
  ),
  giveUp: t('Give up', 'Me rindo'),
  caught: t('Caught!', '¡La caché!'),
  jackpot: t('All six pairs! Amps x2', '¡Los seis pares! Amperios x2'),
  blackout: t('Blackout!', '¡Apagón!'),
  chargeLost: t('The charge is gone', 'Se fue la carga'),
  /** A fuse saves half of it, rubber gloves save all of it. */
  saved: t('{n} W are saved', 'Se salvaron {n} W'),
  itWorked: t('She takes it back!', '¡La acepta de vuelta!'),
  itDidNot: t('Wrong word.', 'Palabra equivocada.'),
  dripsOff: t('It drips off your umbrella', 'Te resbala por el paraguas'),
  freeOne: t('That one was free', 'Esa fue gratis'),
  giveLamp: t('Give her this light', 'Darle esta luz'),
  giveLampWhy: t(
    'Then everything she shows for this card is true. The lamp is hers for good.',
    'Entonces todo lo que muestra para esta carta es verdad. La lámpara ya es de ella.',
  ),
  oneMoreLie: {
    mouth: t('Her mouth has one more lie.', 'Su boca tiene una mentira más.'),
    eyes: t('Her eyes have one more lie.', 'Sus ojos tienen una mentira más.'),
    antennae: t('Her antennae have one more lie.', 'Sus antenas tienen una mentira más.'),
    wings: t('Her wings have one more lie.', 'Sus alas tienen una mentira más.'),
  },
  grown: t('So far: +{n}', 'Hasta ahora: +{n}'),
  overload: t('Overload x{n}', 'Sobrecarga x{n}'),
  dust: t('Dust', 'Polvo'),
  nextNight: t('Next night', 'Siguiente noche'),
  /** By the number of lights she finds. From the fourth tariff on she looks for two. */
  sheTakes: [
    t('She is still sober. There is no light left to take.', 'Sigue sobria. Ya no hay luz que llevarse.'),
    t('She is still sober, and she takes a light home.', 'Sigue sobria y se lleva una luz.'),
    t('She is still sober, and she takes two lights home.', 'Sigue sobria y se lleva dos luces.'),
  ],
  lightsOut: t('Lights out', 'Se apagó todo'),
  won: t('You made it through the week', 'Sobreviviste la semana'),
};
