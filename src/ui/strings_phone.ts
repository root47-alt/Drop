import { t } from '../content/t.ts';

/** The few words of the phone that no character says. The papers are the game speaking: always true, plain, short. */
export const P = {
  online: t('online', 'en línea'), typing: t('typing', 'escribiendo'), onRead: t('leave her on read', 'dejarla en visto'), read: t('read', 'visto'),
  liked: t('liked by lumi.glows', 'le gusta a lumi.glows'), follower: t('1 follower', 'la sigue 1 persona'), shut: t('not yet', 'todavía no'), open: t('open it', 'ábrelo'),
  lumi: t('Lumi', 'Lumi'), noa: t('Noa', 'Noa'), stranger: t('Unknown number', 'Número desconocido'),
  once: t('Pick one', 'Elige una'), before: t('before 3:04', 'antes de las 3:04'), more: t('Tap again', 'Toca otra vez'), moreKeys: t('OK once more', 'OK otra vez'),
  write: t('Stay up writing to her', 'Escribirle hasta tarde'), visit: t('Go and see Noa', 'Ir a ver a Noa'), fix: t('Fix a bulb', 'Cambiar un foco'),
  writeWhy: t('She gets a bit more attached.', 'Se encariña un poco más.'), visitWhy: t('She trusts you more and clings a bit less.', 'Confía más en ti y se te pega un poco menos.'), fixWhy: t('Yours until she puts it out.', 'Tuyo hasta que ella lo apague.'),
  plusTrick: t('+1 trick', '+1 truco'), plusDust: t('+1 dust', '+1 de polvo'), plusLight: t('+1 light', '+1 luz'), pockets: t('pockets full', 'bolsillos llenos'), string: t('all 8 are lit', 'ya brillan los 8'),
  tired: t('Your eyes are closing.', 'Se te cierran los ojos.'),
  sleep: t('Good night', 'Buenas noches'), sleepWhy: t('She is already at the window.', 'Ya está en la ventana.'),
  lamps: t('lamps', 'lámparas'), notForSale: t('NOT FOR SALE', 'NO SE VENDE'), buy: t('BUY', 'COMPRAR'), sold: t('SOLD', 'VENDIDO'), poor: t('Not enough dust.', 'No te alcanza el polvo.'), noPocket: t('Your pockets are full.', 'Tienes los bolsillos llenos.'), noSocket: t('Every bulb is lit already.', 'Ya brillan todos los focos.'),
  app: { chat: t('Messages', 'Mensajes'), glows: '@lumi.glows', nolights: '@nolights', shop: t('Lamp shop', 'Tienda de lámparas') },
} as const;
