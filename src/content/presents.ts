import { t } from './t.ts';
import type { Present, Sold, T } from './types.ts';

/**
 * What the dust is good for besides bulbs. Two things in Watt's shop:
 *   asks      the bulb that is not for sale. "Questions start at five", he says on the second evening, and he means it. One question a day, and what he
 *             has told you once he has told you for good. He lost that bulb at cards. Nobody ever says who she was.
 *   presents  one thing on the counter for Lumi, from the third evening on. She gets it the next night, and it stays in the room for the rest of the week.
 *             The small light matters most: it is the last one to go out on night 7, and it is hers to put out.
 */
export const asks: { q: T; a: T }[] = [
  { q: t('Whose lips are those?', '¿De quién son esos labios?'), a: t('A customer\'s. She never bought a thing. I lost that bulb to her at cards.', 'De una clienta. Nunca compró nada. Ese foco lo perdí con ella, jugando cartas.') },
  { q: t('Did she cheat?', '¿Hacía trampa?'), a: t('Out loud, every night. The quiet half of her was honest.', 'En voz alta, todas las noches. La mitad callada era honesta.') },
  { q: t('What happened on the last night?', '¿Qué pasó la última noche?'), a: t("Forty lamps on, so she'd stay. She said she couldn't see the way. I asked what way.", 'Prendí cuarenta lámparas para que se quedara. Dijo que no veía el camino. Le pregunté cuál camino.') },
  { q: t('What is all the dust for?', '¿Para qué es tanto polvo?'), a: t("I'm mending something. The green is never right.", 'Estoy arreglando algo. El verde nunca me queda igual.') },
  { q: t('Did she ever come back?', '¿Volvió alguna vez?'), a: t("I leave the window open. The cat upstairs thinks it's for him.", 'Dejo la ventana abierta. El gato de arriba cree que es por él.') },
];
/** What stands on the mug. */
export const mugWord: T = t('MOMMY', 'MAMI');
/** When there is nothing left to ask. */
export const askedAll: T = t("That's all I know. It took me fourteen years. You paid in dust and got a discount.", 'Es todo lo que sé. A mí me costó catorce años. A ti te hice descuento.');
/** Something is yours now, and he has one more word about it. */
export const sold: Sold = {
  bulb: [
    t('Turn it right. She knows left.', 'Gíralo a la derecha. La izquierda ya la conoce ella.'),
    t('Two years of warranty. One night, at your place.', 'Dos años de garantía. En tu casa, una noche.'),
    t('Good choice. That sentence is free.', 'Buena elección. Esa frase es gratis.'),
    t("That was the brightest one in here. I'll manage.", 'Era el que más brillaba aquí. Ya me acostumbraré.'),
  ],
  trick: [
    t("I never sold you this. That's included.", 'Yo nunca te vendí esto. Va incluido.'),
    t('Works once. Like a good excuse.', 'Sirve una vez. Como las buenas excusas.'),
    t('Cheating costs more than light. Always did.', 'Hacer trampa sale más caro que la luz. Siempre fue así.'),
  ],
  mug: t('Five left.', 'Quedan cinco.'),
  scarf: t('Send me a picture. Of the lamp.', 'Mándame una foto. De la lámpara.'),
  light: t('I once left forty on for somebody. One of those would have done.', 'Una vez dejé cuarenta prendidas para alguien. Con una de esas bastaba.'),
};

export const presents: Present[] = [
  { id: 'mug', cost: 5, name: t('A mug', 'Una taza'), rule: t('It says MOMMY. They come in sixes. I have six.', 'Dice MAMI. Vienen de seis en seis. Tengo seis.'), given: [
    { fx: 'mug' },
    { tell: t('You put a mug on her side of the table. She reads it twice.', 'Le pones una taza en su lado de la mesa. La lee dos veces.') },
    { say: t("It has Mommy's NAME on it. In PRINT!~", 'Tiene el NOMBRE de Mami. ¡IMPRESO!~'), pose: { body: 'lean', eyes: 'happy', mouth: 'open', ant: 'up', wings: 'open' } },
    { say: t("So it's OFFICIAL.", 'Entonces ya es OFICIAL.'), pose: { body: 'sit', eyes: 'closed', mouth: 'smirk', ant: 'calm' } },
    { tell: t('It is empty. She blows on it anyway.', 'Está vacía. Igual le sopla.') },
    { write: t("don't fill it. it's perfect.", 'no la llenes. así está perfecta.'), pose: { eyes: 'calm', look: 'table', mouth: 'smile', wings: 'calm' } },
  ] },
  { id: 'scarf', cost: 6, name: t('A scarf for a lamp', 'Una bufanda para lámpara'), rule: t("Knitted. Somebody left it here fourteen years ago. I'd like to see it worn.", 'Tejida a mano. Alguien la dejó aquí hace catorce años. Quisiera verla puesta.'), given: [
    { fx: 'scarf' },
    { tell: t('You tie a scarf around your lamp. Lumi watches your hands the whole time.', 'Le amarras una bufanda a tu lámpara. Lumi no te quita los ojos de las manos.') },
    { say: t('You are NOT going out like THAT!', '¡ASÍ no vas a SALIR!'), pose: { body: 'lean', eyes: 'cross', look: 'lamp', mouth: 'open', ant: 'flat', wings: 'open' } },
    { fx: 'pat-lamp' },
    { tell: t('She unties it and ties it again. It looks exactly the same.', 'Se la desata y se la vuelve a amarrar. Queda idéntica.') },
    { say: t('THERE. NOW you can go out.', 'Listo. AHORA sí puedes salir.'), pose: { body: 'sit', eyes: 'closed', mouth: 'smirk', ant: 'up', wings: 'calm' } },
    { tell: t("The lamp stays in. It doesn't know anybody.", 'La lámpara no sale. No conoce a nadie.') },
    { write: t('she says thank you. i only translate.', 'dice que gracias. yo solo traduzco.'), pose: { eyes: 'calm', look: 'lamp', mouth: 'smile' } },
  ] },
  { id: 'light', cost: 7, name: t('A very small light', 'Una luz muy chiquita'), rule: t("Fits in a pocket. It goes where she goes. That's the idea.", 'Cabe en un bolsillo. Va a donde ella vaya. De eso se trata.'), given: [
    { tell: t('You put a small light next to her elbow. It is the size of a bean.', 'Le pones una luz junto al codo. Es del tamaño de un frijol.') },
    { fx: 'bean' },
    { tell: t('Click: on. Click: off. Click: on.', 'Clic: prendida. Clic: apagada. Clic: prendida.') },
    { write: t('for me? to take outside?', '¿para mí? ¿para llevar?'), pose: { body: 'lean', eyes: 'wide', look: 'table', ant: 'up', wings: 'calm' } },
    { tell: t('She looks at the small light. At your lamp. At you.', 'Mira la luz chiquita. Tu lámpara. A ti.') },
    { write: t("then i don't have to come here for the light.", 'entonces ya no tengo que venir por la luz.'), pose: { body: 'sit', eyes: 'calm', look: 'you', ant: 'calm' } },
    { wait: 900 },
    { write: t("i haven't since the second night.", 'desde la segunda noche ya no vengo por eso.'), pose: { eyes: 'away', ant: 'droop', blush: 0.5 } },
  ] },
];
/** Night 7, after your last bulb: one light is still on, and it is hers. */
export const lastClick: T = t('One more click. Hers.', 'Un clic más. El de ella.');
/** Second week, first night. She has kept it. */
export const ownMug: T = t('She has brought her own mug. You know which one.', 'Trajo su propia taza. Tú sabes cuál.');
