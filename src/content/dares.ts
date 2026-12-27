import { t } from './t.ts';
import type { Dare } from './types.ts';

/**
 * Reward "Dare": a tiny scene, 4 to 8 beats. The game adds the trick (or dust) and the Attachment itself.
 * Dares without a single spoken line and without a mouth in any pose. Use only these while she has no mouth:
 * night 6, from the reward of hand 2 on. (By candle nothing is won, so nothing is chosen.)
 */
export const silentDares: readonly string[] = ['cat', 'plane', 'hide', 'draw'];

export const dares: Dare[] = [
  { id: 'lamp', from: 1, t: t('Be a lamp', 'Sé una lámpara'), beats: [
    { pose: { body: 'sit', eyes: 'closed', mouth: 'flat', ant: 'flat', wings: 'fold' }, ms: 600 },
    { tell: t('She sits up very straight and shuts her eyes. You look for the switch.', 'Se sienta muy derecha y cierra los ojos. Buscas el interruptor.') },
    { fx: 'click' },
    { say: t('SIXTY watts! Go on, READ something!', '¡SESENTA watts! ¡Anda, LEE algo!'), pose: { eyes: 'wide', mouth: 'grin', ant: 'up', wings: 'open' } },
    { tell: t('You hold a page up to her. It gets no brighter. You turn the page anyway, to be polite.', 'Le acercas una página. No se ilumina nada. Aun así pasas a la siguiente, por cortesía.') },
    { fx: 'click' },
    { tell: t('You switch her off. Nothing happens.', 'La apagas. No pasa nada.') },
    { say: t('Mommy has no OFF.~ This is the DELUXE model.', 'Mami no tiene botón de APAGADO.~ Es el modelo de LUJO.'), pose: { eyes: 'sly', mouth: 'smirk', ant: 'twitch' } },
  ] },
  { id: 'fridge', from: 2, t: t('Compliment the fridge light', 'Échale un piropo al refrigerador'), beats: [
    { fx: 'fridge-open' },
    { say: t("You're very... COLD.", 'Tu luz es muy... FRÍA.'), pose: { eyes: 'away', mouth: 'flat', ant: 'flat', wings: 'fold' } },
    { tell: t('She looks to the butter for help. None comes. She shuts the door.', 'Ella busca ayuda en la mantequilla. Nada. Cierra la puerta.'), pose: { eyes: 'calm', look: 'fridge' }, meanwhile: [{ at: 0.8 }, { fx: 'fridge-shut' }] },
    { tell: t('Then she opens it again, fast, to catch it off guard.', 'Y la abre de golpe, a ver si la agarra dormida.'), pose: { eyes: 'sly', look: 'fridge' }, meanwhile: [{ at: 0.4 }, { fx: 'fridge-open' }] },
    { say: t('Still ON! She WAITS for me!', '¡Sigue PRENDIDA! ¡Me ESPERÓ!'), pose: { eyes: 'wide', mouth: 'open', ant: 'up', wings: 'open' } },
    { tell: t('This time she closes it very gently.', 'Esta vez la cierra con mucho cuidado.'), pose: { look: 'fridge' }, meanwhile: [{ at: 0.45 }, { fx: 'fridge-ease' }] },
  ] },
  { id: 'cat', from: 1, t: t('Do cat ears', 'Haz orejas de gato'), beats: [
    { pose: { body: 'lean', eyes: 'sly', ant: 'up', wings: 'calm' }, ms: 500 },
    { tell: t('She folds both antennae into neat points and holds them there. It is very convincing.', 'Ella dobla las dos antenas en punta y las sostiene ahí. Convence muchísimo.'), meanwhile: [{ at: 0.2 }, { pose: { body: 'sit', ant: 'ears' } }] },
    { wait: 500 },
    { tell: t('Six floors down, a cat stops walking and looks up.', 'Seis pisos más abajo, un gato se detiene y mira hacia arriba.'), meanwhile: [{ at: 0.85 }, { pose: { eyes: 'wide', look: 'window' } }] },
    { pose: { body: 'low', eyes: 'wide', ant: 'flat', wings: 'fold' }, ms: 700 },
    { tell: t('She has never seen those ears before in her life.', 'Ella no ha visto esas orejas en su vida.') },
  ] },
  { id: 'story', from: 3, t: t('Tell the lamp a bedtime story', 'Cuéntale un cuento a la lámpara'), beats: [
    { tell: t('She pulls her chair up to the lamp and tucks in the cable.', 'Ella arrima la silla a la lámpara y le arropa el cable.'), meanwhile: [{ at: 0.15 }, { fx: 'to-lamp' }, { pose: { eyes: 'calm', mouth: 'smile', look: 'lamp' } }] },
    { say: t('Once upon a time there was a LAMP.~ And in the wall there lived a SWITCH.', 'Había una vez una LÁMPARA.~ Y en la pared vivía un INTERRUPTOR.'), pose: { body: 'lean', eyes: 'happy', mouth: 'smile', ant: 'up', wings: 'open' } },
    { fx: 'flicker' },
    { say: t('No, no! He was a NICE switch! He only clicked ONCE.', '¡No, no! ¡Era un interruptor BUENO! Solo hizo clic UNA vez.'), pose: { eyes: 'wide', mouth: 'open', ant: 'twitch', wings: 'calm', look: 'lamp' } },
    { fx: 'pat-lamp' },
    { say: t("Shh.~ There's no SWITCH under the table. Mommy LOOKED.", 'Shh.~ Debajo de la mesa no hay ningún INTERRUPTOR. Mami ya MIRÓ.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'droop', wings: 'fold', look: 'lamp' } },
    { tell: t('Tonight the lamp will only sleep with the light on.', 'Esta noche la lámpara solo quiere dormir con la luz prendida.') },
    { fx: 'to-table' },
  ] },
  { id: 'plane', from: 3, t: t('Land a plane', 'Haz aterrizar un avión'), beats: [
    { tell: t('A small light is blinking over the city. She climbs on the chair and opens both wings.', 'Una lucecita parpadea sobre la ciudad. Ella se sube a la silla y abre las dos alas.'), meanwhile: [{ fx: 'plane' }, { at: 0.4 }, { pose: { body: 'turn', eyes: 'calm', ant: 'up', wings: 'open' } }, { fx: 'to-window' }] },
    { fx: 'wobble' },
    { pose: { ant: 'left' }, ms: 500 },
    { pose: { ant: 'right' }, ms: 500 },
    { tell: t('A little left. A little right. She is very strict with it.', 'Un poco a la izquierda. Un poco a la derecha. Es muy estricta con él.'), meanwhile: [{ at: 0.1 }, { pose: { ant: 'left' } }, { at: 0.4 }, { pose: { ant: 'right' } }] },
    { fx: 'plane-lands' }, { fx: 'wind' },
    { tell: t('Forty minutes later it lands, at the airport. She bows.', 'Cuarenta minutos después aterriza, en el aeropuerto. Ella hace una reverencia.'), meanwhile: [{ at: 0.6 }, { pose: { body: 'lean', eyes: 'closed', ant: 'droop', wings: 'fold' } }] },
    { fx: 'to-table' }, { pose: { body: 'sit', eyes: 'happy', ant: 'up', wings: 'calm' }, ms: 300 },
  ] },
  { id: 'me', from: 2, t: t('Do an impression of me', 'Imítame'), beats: [
    { pose: { body: 'sit', eyes: 'calm', mouth: 'flat', ant: 'flat', wings: 'fold' }, ms: 600 },
    { tell: t('She holds up five cards that are not there and stares at one of them.', 'Ella levanta cinco cartas que no existen y se queda mirando una.'), meanwhile: [{ at: 0.1 }, { pose: { hands: 'air' } }, { at: 0.7 }, { pose: { look: 'table' } }] },
    { say: t('Is it THIS one? ...Is it this one NOW?', '¿Es ESTA? ...¿Y AHORA es esta?'), pose: { eyes: 'wide', mouth: 'wobble', body: 'lean', hands: 'air' } },
    { tell: t('Her thumb goes back and forth along the edge. You did not know you do that.', 'Su pulgar va y viene por el borde. No sabías que hacías eso.') },
    { say: t('And then you look at ME.', 'Y después me miras a MÍ.'), pose: { eyes: 'calm', mouth: 'smile', ant: 'up', hands: 'air' } },
    { tell: t('The impression ends there. She goes on looking.', 'Ahí termina la imitación. Ella sigue mirando.'), meanwhile: [{ at: 0.2 }, { pose: { hands: 'arms', look: 'you' } }] },
  ] },
  { id: 'bill', from: 2, t: t('Read me the electricity bill', 'Léeme el recibo de la luz'), beats: [
    { tell: t('You go and look for it. She already has it in her hand.', 'Vas a buscarlo. Ella ya lo tiene en la mano.'), meanwhile: [{ at: 0.55 }, { fx: 'bill' }] },
    { say: t('"Dear customer." DEAR! Already!', '"Apreciable cliente." ¡APRECIABLE! ¡Así, de entrada!'), pose: { body: 'lean', eyes: 'wide', mouth: 'open', ant: 'up', look: 'paper' } },
    { say: t('"Two hundred and twelve kilowatt HOURS."', '"Doscientos doce KILOWATTS hora."'), pose: { eyes: 'closed', mouth: 'wobble', wings: 'open' } },
    { tell: t('She has to sit down. She is already sitting down.', 'Tiene que sentarse. Ya está sentada.') },
    { say: t("\"Pay by the ninth.\" There's a DEADLINE! Oh, this is GOOD.", '"Fecha límite de pago." ¡Hay FECHA LÍMITE! Ay, qué BUENO está.'), pose: { body: 'sit', eyes: 'wide', mouth: 'grin', ant: 'twitch', wings: 'fold', look: 'paper' } },
    { fx: 'no-bill' },
  ] },
  { id: 'whisper', from: 3, t: t('Whisper', 'Habla bajito'), beats: [
    { say: t('THIS is Mommy whispering.', 'ASÍ habla Mami bajito.'), pose: { body: 'lean', eyes: 'sly', mouth: 'smirk', ant: 'flat', wings: 'fold' } },
    { fx: 'thud' },
    { tell: t('Downstairs, the neighbor hits the ceiling with a broom.', 'Abajo, tu vecino golpea el techo con una escoba.') },
    { say: t("Somebody's LISTENING to us!", '¡Alguien nos está OYENDO!'), pose: { eyes: 'wide', mouth: 'grin', ant: 'up', wings: 'open' } },
    { pose: { body: 'sit', eyes: 'calm', mouth: 'flat', ant: 'calm', wings: 'calm' }, ms: 700 },
    { tell: t('She gives up. With one finger, in the dust on the table, very small: hi.', 'Se rinde. Con un dedo, en el polvo de la mesa, muy chiquito: hola.'), meanwhile: [{ at: 0.6 }, { dust: t('hi.', 'hola.') }] },
  ] },
  { id: 'moon', from: 4, t: t('Apologize to the moon', 'Pídele perdón a la luna'), beats: [
    { say: t('Fine. SORRY.', 'Bueno. PERDÓN.'), pose: { body: 'sit', eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'fold', look: 'lamp' } },
    { tell: t('She says it to the lamp. The moon is behind her.', 'Se lo dice a la lámpara. La luna está detrás de ella.'), pose: { look: 'lamp' }, meanwhile: [{ at: 0.3 }, { fx: 'to-lamp' }] },
    { say: t('It HEARD me.', 'Me OYÓ.'), pose: { eyes: 'closed', mouth: 'flat' } },
    { pose: { ant: 'right' }, ms: 900 },
    { tell: t('Her antennae turn around to look. The rest of her does not.', 'Las antenas se voltean para mirar. El resto de ella, no.') },
    { wait: 700 },
    { say: t('Whose TURN is it?', '¿A quién le TOCA?'), pose: { eyes: 'happy', mouth: 'grin' } },
    { fx: 'to-table' },
  ] },
  { id: 'hide', from: 5, t: t('Hide', 'Escóndete'), beats: [
    { pose: { body: 'gone', ant: 'flat', wings: 'open' }, ms: 300 }, { fx: 'to-drapes' }, { fx: 'see-curtain' },
    { tell: t('The curtain is one meter wide. Her wings are three.', 'La cortina mide un metro. Sus alas, tres.') },
    { tell: t('You look under the table. You look in the fridge.', 'Buscas debajo de la mesa. Buscas en el refrigerador.'), meanwhile: [{ fx: 'far' }, { at: 0.55 }, { fx: 'fridge-open' }] },
    { fx: 'fridge-shut' }, { fx: 'hum' },
    { tell: t('The curtain is humming. You look in a drawer.', 'La cortina tararea. Buscas en un cajón.') },
    { pose: { body: 'sit', eyes: 'happy', ant: 'up', wings: 'open' }, ms: 500 },
    { tell: t('You take a long time to find her. It seems to matter.', 'Tardas mucho en encontrarla. Parece que es importante.') },
  ] },
  { id: 'draw', from: 6, t: t('Draw me', 'Dibújame'), beats: [
    { pose: { body: 'lean', eyes: 'calm', ant: 'calm', wings: 'calm' }, ms: 600 },
    { tell: t('She draws you in the dust on the table. It takes her a long time. She keeps looking up.', 'Te dibuja en el polvo de la mesa. Tarda mucho. A cada rato levanta la vista.'), meanwhile: [{ at: 0.1 }, { sketch: 'you' }] },
    { tell: t("It looks just like you. Something is missing. It's the lamp.", 'Se parece mucho a ti. Falta algo. Es la lámpara.'), meanwhile: [{ fx: 'see-table' }] },
    { pose: { eyes: 'wide', ant: 'up' }, ms: 700 },
    { tell: t('She notices. She puts it in, very small, in a corner.', 'Se da cuenta. La agrega, muy chiquita, en una esquina.'), meanwhile: [{ at: 0.3 }, { sketch: 'lamp' }] },
    { fx: 'far' },
  ] },
];
