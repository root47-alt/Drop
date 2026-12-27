import { t } from '../content/t.ts';

/** The few words of the phone that no character says. The papers are the game speaking: always true, plain, short. */
export const P = {
  online: t('online', 'en línea'), typing: t('typing', 'escribiendo'), onRead: t('leave her on read', 'dejarla en visto'), read: t('read', 'visto'),
  liked: t('liked by lumi.glows', 'le gusta a lumi.glows'), follower: t('1 follower', 'la sigue 1 persona'), shut: t('when she trusts you more', 'cuando confíe más en ti'), open: t('open it', 'ábrelo'),
  lumi: t('Lumi', 'Lumi'), noa: t('Noa', 'Noa'), stranger: t('Unknown number', 'Número desconocido'),
  once: t('Pick one', 'Elige una'), before: t('before 3:04', 'antes de las 3:04'), more: t('Tap again', 'Toca otra vez'), moreClick: t('Click again', 'Clic otra vez'), moreKeys: t('OK once more', 'OK otra vez'),
  write: t('Stay up writing to her', 'Escribirle hasta tarde'), visit: t('Go and see Noa', 'Ir a ver a Noa'), fix: t('Fix a bulb', 'Cambiar un foco'),
  writeWhy: t('Lumi gets a bit more attached.', 'Lumi se encariña un poco más.'), visitWhy: t('Lumi trusts you more and clings a bit less.', 'Lumi confía más en ti y se te pega un poco menos.'), fixWhy: t('Yours until she puts it out.', 'Tuyo hasta que ella lo apague.'),
  plusTrick: t('+1 trick', '+1 truco'), plusDust: t('+1 dust', '+1 de polvo'), plusLight: t('+1 light', '+1 luz'), pockets: t('pockets full', 'bolsillos llenos'), string: t('all 8 are lit', 'ya brillan los 8'),
  /** More light, more lies. Said before you pay for it. */
  acts: [t('With {n} lights, one part of her acts.', 'Con {n} luces, una parte de ella actúa.'), t('With {n} lights, two parts of her act.', 'Con {n} luces, dos partes de ella actúan.')] as const,
  spares: t('(+{n} spare)', '(+{n} de repuesto)'), lastPocket: t('It fills your last pocket. After that, every new trick turns into dust.', 'Llena tu último bolsillo. Después, cada truco nuevo se vuelve polvo.'),
  dust: t('Dust from her wings', 'Polvo de sus alas'), dustTip: t('Watt takes it as money.', 'Watt lo acepta como dinero.'),
  tired: t('Your eyes are closing.', 'Se te cierran los ojos.'),
  sleep: t('Good night', 'Buenas noches'), sleepWhy: t('She is already at the window.', 'Ya está en la ventana.'),
  lamps: t('lamps', 'lámparas'), notForSale: t('NOT FOR SALE', 'NO SE VENDE'), buy: t('BUY', 'COMPRAR'), sold: t('SOLD', 'VENDIDO'), poor: t('Not enough dust.', 'No te alcanza el polvo.'), noPocket: t('Your pockets are full.', 'Tienes los bolsillos llenos.'), noSocket: t('Every bulb is lit already.', 'Ya brillan todos los focos.'),
  /** The bulb that is not for sale, and what stands on the counter for Lumi. */
  ask: t('ASK', 'PREGUNTAR'), askCost: t('5 dust. One question a day.', '5 de polvo. Una pregunta al día.'), forHer: t('For Lumi. She gets it tonight.', 'Para Lumi. Se la das esta noche.'),
  app: { chat: t('Messages', 'Mensajes'), glows: '@lumi.glows', nolights: '@nolights', shop: t('Lamp shop', 'Tienda de lámparas') },
} as const;
