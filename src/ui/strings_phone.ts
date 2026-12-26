import { t } from '../content/t.ts';

/** The few words of the phone that no character says. The papers are the game speaking: always true, plain, short. */
export const P = {
  online: t('online', 'en línea'), typing: t('typing', 'escribiendo'), onRead: t('leave her on read', 'dejarla en visto'), read: t('read', 'visto'),
  liked: t('liked by lumi.glows', 'le gusta a lumi.glows'), follower: t('1 follower', 'la sigue 1 persona'), shut: t('not yet', 'todavía no'), open: t('open it', 'ábrelo'),
  stranger: t('Unknown number', 'Número desconocido'),
  once: t('One thing before 3:04', 'Una sola cosa antes de las 3:04'), more: t('Tap again', 'Toca otra vez'), moreKeys: t('OK once more', 'OK otra vez'),
  write: t('Stay up writing to her', 'Desvelarte escribiéndole'), visit: t('Go and see Noa', 'Ir a ver a Noa'), fix: t('Fix a bulb', 'Cambiar un foco'),
  writeWhy: t('She gets a bit more attached.', 'Se encariña un poco más.'), visitWhy: t('She trusts you more and clings a bit less.', 'Confía más en ti y se te pega un poco menos.'), fixWhy: t('For tonight and the nights after.', 'Para esta noche y las que siguen.'),
  plusTrick: t('+1 trick', '+1 truco'), plusDust: t('+1 dust', '+1 de polvo'), plusLight: t('+1 light', '+1 luz'), pockets: t('+1 dust: your pockets are full', '+1 de polvo: tus bolsillos están llenos'), string: t('+1 dust: every bulb is lit', '+1 de polvo: ya brillan todos los focos'),
  tired: t('Your eyes are closing.', 'Se te cierran los ojos.'),
  sleep: t('Good night', 'Buenas noches'), sleepWhy: t('She is already at the window.', 'Ya está en la ventana.'),
  lamps: t('lamps', 'lámparas'), notForSale: t('NOT FOR SALE', 'NO SE VENDE'), buy: t('BUY', 'COMPRAR'), sold: t('SOLD', 'VENDIDO'), poor: t('Not enough dust.', 'No te alcanza el polvo.'), noPocket: t('Your pockets are full.', 'Tienes los bolsillos llenos.'), noSocket: t('Every bulb is lit already.', 'Ya brillan todos los focos.'),
  app: { chat: t('Messages', 'Mensajes'), glows: '@lumi.glows', nolights: '@nolights', shop: t('Lamp shop', 'Tienda de lámparas') },
} as const;
