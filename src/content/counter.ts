/** More papers on Watt's counter: her two notes, your own lamps, and what is still missing. They are always true. */
import { t } from './t.ts';

export const COUNTER = {
  /** Between her two notes for tomorrow: this one or that one. */
  or: t('or', 'o'),
  /** Below the name of a lamp: its color, her sign for the part of her that it tempts, and what that part gets. */
  oneMoreLie: t('{colour}: {sign} +1 lie', '{colour}: {sign} +1 mentira'),
  /** The same on the large paper about a lamp of yours. There is room to name the part. */
  oneMoreLieFor: {
    mouth: t('{colour}: {sign} +1 lie for her mouth', '{colour}: {sign} +1 mentira de su boca'),
    eyes: t('{colour}: {sign} +1 lie for her eyes', '{colour}: {sign} +1 mentira de sus ojos'),
    antennae: t('{colour}: {sign} +1 lie for her antennae', '{colour}: {sign} +1 mentira de sus antenas'),
    wings: t('{colour}: {sign} +1 lie for her wings', '{colour}: {sign} +1 mentira de sus alas'),
  },
  /** The same below all four signs, for a lamp that has every color. */
  oneMoreLieEach: t('each: +1 lie', 'cada una: +1 mentira'),
  /** What a lamp does as your string hangs now, if its own sentence does not say the number. */
  now: t('Now: {what}', 'Ahora: {what}'),
  /** The same for a lamp that you have not bought yet. */
  onYourString: t('With yours: {what}', 'Con las tuyas: {what}'),
  /** It counts something, and there is none. Or it does what its neighbor does, and nobody hangs there. */
  nothing: t('nothing', 'nada'),
  /** The first lamp, if you have chosen the note with the sticky finger. */
  underHerFinger: t('Her finger is on it tomorrow.', 'Mañana le pone el dedo encima.'),
  /** Tomorrow's house rule keeps it from doing anything: a lamp that waits for her eyes, if she keeps them shut. */
  notTomorrow: t('Not tomorrow: {rule}', 'Mañana no: {rule}'),
  /** Beside the keys that do it: what one can do with a lamp on your own string, and then with the lamp in your hand. */
  takeItDown: t('Take it down', 'Descolgarla'),
  anotherPlace: t('Another socket', 'Otro sóquet'),
  intoHisDrawer: t('Sell it', 'Venderla'),
  letGo: t('Hang it up', 'Colgarla'),
  /** On a ribbon: a deed has just brought it. */
  newLamp: t('New!', '¡Nueva!'),
  newTrick: t('New!', '¡Nuevo!'),
  /** You have never had one like it, and a goal on your list asks for different ones. Then follows how many you have had: "4 of 6". */
  forYourList: t('For your list: {count}', 'Para tu lista: {count}'),
  /** The same on a narrow paper. */
  onYourList: t('Your list: {count}', 'Tu lista: {count}'),
  /** Every socket has its lamp. */
  makeRoom: t('Sell one to make room', 'Vende una para hacer lugar'),
  /** At the fuse, by the number of lamps that she takes home. In your pocket it says more. */
  fuse: {
    1: t(
      'Play one lost night again. She takes a lamp home.',
      'Repite una noche perdida. Ella se lleva una lámpara.',
    ),
    2: t(
      'Play one lost night again. She takes two lamps home.',
      'Repite una noche perdida. Ella se lleva dos lámparas.',
    ),
  },
  /** The same, after a night that you lost. */
  burnedOut: t('Yours has burned out. A new one?', 'El tuyo se quemó. ¿Uno nuevo?'),
  /** You have bought one before, and now it costs more. */
  dearerFuse: t('Each one costs more than the last.', 'Cada uno sale más caro que el anterior.'),
  /** You cannot carry more than three tricks. */
  pocketsFull: t('Your pockets are full.', 'Tus bolsillos están llenos.'),

  /** Once the week is won Watt sells one every evening. */
  kiss: t('Kiss under glass', 'Beso bajo vidrio'),
  kissText: t(
    'Put it on a lamp: that lamp works twice, and she can never take it.',
    'Ponlo en una lámpara: funciona dos veces y ella nunca se la lleva.',
  ),
  noLampNeedsIt: t('No lamp of yours needs it.', 'Ninguna de tus lámparas lo necesita.'),
  whichLamp: t('Which lamp gets it?', '¿A qué lámpara se lo pones?'),
  /** Why a lamp is dark while you choose. */
  hasOne: t('This one has one already.', 'Esta ya tiene uno.'),
  /** It would work as before. */
  onlySafe: t(
    'A kiss changes nothing here, but she could never take it.',
    'Aquí un beso no cambia nada, pero ella nunca se la llevaría.',
  ),
  /** On the paper of a lamp that has one. */
  underGlass: t(
    'Under glass: works twice, and she can never take it.',
    'Bajo vidrio: funciona dos veces y ella nunca se la lleva.',
  ),
  underGlassAsBefore: t('Under glass: she can never take it.', 'Bajo vidrio: ella nunca se la lleva.'),
  underGlassThrice: t(
    'Under glass: works three times, and she can never take it.',
    'Bajo vidrio: funciona tres veces y ella nunca se la lleva.',
  ),
};
