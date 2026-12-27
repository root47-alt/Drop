import { t } from '../content/t.ts';

/** The few words of the phone that no character says. The papers are the game speaking: always true, plain, short. */
export const P = {
  online: t('online', 'en línea'), typing: t('typing', 'escribiendo'), onRead: t('leave her on read', 'dejarla en visto'), read: t('read', 'visto'),
  liked: t('liked by lumi.glows', 'le gusta a lumi.glows'), follower: t('1 follower', 'la sigue 1 persona'), open: t('open it', 'ábrelo'),
  /** What stands beside a lock: how many links of the chain above it are still whole, and beside the first one what breaks them. In her own hand, so small letters, and true. */
  link1: t('one more link.', 'falta un eslabón.'), links: t('{n} more links.', 'faltan {n} eslabones.'), breaks: t('they break when i tell you the truth. or when you tell me', 'se rompen cuando te digo la verdad. o cuando me la dices tú'),
  lumi: t('Lumi', 'Lumi'), noa: t('Noa', 'Noa'), stranger: t('Unknown number', 'Número desconocido'), wrong: t('Wrong number.', 'Número equivocado.'),
  once: t('Pick one', 'Elige una'), before: t('before 3:04', 'antes de las 3:04'), more: t('Tap again', 'Toca otra vez'), moreClick: t('Click again', 'Clic otra vez'), /** Behind the key: "Enter once more". */ moreKeys: t('once more', 'otra vez'),
  write: t('Stay up writing to her', 'Escribirle hasta tarde'), visit: t('Go and see Noa', 'Ir a ver a Noa'), fix: t('Fix a bulb', 'Cambiar un foco'),
  writeWhy: t('Lumi gets a bit more attached.', 'Lumi se encariña un poco más.'), visitWhy: t('Lumi trusts you more and clings a bit less.', 'Lumi confía más en ti y se te pega un poco menos.'), fixWhy: t('Yours until she puts it out.', 'Tuyo hasta que ella lo apague.'),
  plusTrick: t('+1 trick', '+1 truco'), plusDust: t('+1 dust', '+1 de polvo'), plusLight: t('+1 light', '+1 luz'), pockets: t('pockets full', 'bolsillos llenos'), string: t('all 8 are lit', 'ya brillan los 8'),
  /** More light, more lies. Said before you pay for it. */
  acts: [t('With {n} lights, one part of her acts.', 'Con {n} luces, una parte de ella actúa.'), t('With {n} lights, two parts of her act.', 'Con {n} luces, dos partes de ella actúan.')] as const,
  spares: t('(+{n} spare)', '(+{n} de repuesto)'), /** What comes of that, the papers say when the time has come: "+1 dust, pockets full". */ lastPocket: t('It fills your last pocket.', 'Llena tu último bolsillo.'),
  dust: t('Dust from her wings', 'Polvo de sus alas'), dustTip: t('Watt takes it as money.', 'Watt lo acepta como dinero.'),
  /** Your string of lights, when you point at it. */
  lit: t('{n} lights', '{n} luces'), lit1: t('1 light', '1 luz'), litTip: t('When the last one goes out, the night is over.', 'Cuando se apaga la última, se acaba la noche.'), out: t('Out', 'Apagado'), outTip: t('Room for a new bulb.', 'Lugar para un foco nuevo.'),
  tired: t('Your eyes are closing.', 'Se te cierran los ojos.'),
  sleep: t('Good night', 'Buenas noches'), sleepWhy: t('She is already at the window.', 'Ya está en la ventana.'),
  lamps: t('lamps', 'lámparas'), notForSale: t('NOT FOR SALE', 'NO SE VENDE'), buy: t('BUY', 'COMPRAR'), sold: t('SOLD', 'VENDIDO'), poor: t('Not enough dust.', 'No te alcanza el polvo.'), noPocket: t('Your pockets are full.', 'Tienes los bolsillos llenos.'), noSocket: t('Every bulb is lit already.', 'Ya brillan todos los focos.'),
  /** The bulb that is not for sale, and what stands on the counter for Lumi. */
  ask: t('ASK', 'PREGUNTAR'), askCost: t('5 dust. One question a day.', '5 de polvo. Una pregunta al día.'), forHer: t('For Lumi. She gets it tonight.', 'Para Lumi. Se la das esta noche.'),
  app: { chat: t('Messages', 'Mensajes'), glows: '@lumi.glows', nolights: '@nolights', shop: t('Lamp shop', 'Tienda de lámparas') },
} as const;
