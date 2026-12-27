import { t } from './t.ts';
import type { BulbId, ItemText, RuleId, TrickId } from './types.ts';

/**
 * Names, rules and her first reaction. The rule is paper: always true, one sentence, the same rule as in docs/DESIGN.md 3.
 * "lumi" is the painted mouth, said once when the thing comes out.
 */
export const bulbs: Record<BulbId, ItemText> = {
  warm: {
    name: t('Warm bulb', 'Foco cálido'),
    rule: t('One more light.', 'Una luz más.'),
    lumi: t("Warm and golden. Are we SURE it isn't toast?", 'Calentito y dorado. ¿SEGURO que no es pan tostado?'),
  },
  rose: {
    name: t('Rose bulb', 'Foco rosa'),
    rule: t('Her eyes cannot act for one hand, then it burns out.', 'Sus ojos no pueden actuar durante una mano, y luego se funde.'),
    lumi: t("Pink! So FLATTERING. Look, I'm winking. Why am I not winking?", '¡Rosa! Qué FAVORECEDOR. Mira, te guiño el ojo. ¿Por qué no me sale?'),
  },
  mint: {
    name: t('Mint bulb', 'Foco menta'),
    rule: t('Her antennae cannot act for one hand, then it burns out.', 'Sus antenas no pueden actuar durante una mano, y luego se funde.'),
    lumi: t('Minty. My antennae have gone all straight and HONEST. I hate it.', 'Qué fresco. Mis antenas se pusieron derechas y SINCERAS. Qué horror.'),
  },
  violet: {
    name: t('Violet bulb', 'Foco violeta'),
    rule: t('Her wings cannot act for one hand, then it burns out.', 'Sus alas no pueden actuar durante una mano, y luego se funde.'),
    lumi: t("Quick, sit on my wings. They're about to TALK.", 'Rápido, siéntate en mis alas. Van a HABLAR.'),
  },
  night: {
    name: t('Night light', 'Luz de noche'),
    rule: t('A light that does not make her act more.', 'Una luz que no la hace actuar más.'),
    lumi: t('Aw!~ When does it get its GROWN-UP light?', '¡Ay, qué chiquita!~ ¿Cuándo le sale la luz de ADULTA?'),
  },
  gold: {
    name: t('Gold bulb', 'Foco dorado'),
    rule: t('While it burns, every hand you win drops 1 dust.', 'Mientras esté encendido, cada mano que ganes suelta 1 de polvo.'),
    lumi: t("It's looking at me like I owe it MONEY.", 'Me mira como si le debiera DINERO.'),
  },
  moon: {
    name: t('Moon lamp', 'Lámpara de luna'),
    rule: t('She will not put it out, and it saves you from LIGHTS OUT once.', 'Ella no la apaga, y te salva una vez de quedarte SIN LUZ.'),
    lumi: t('Turn it to the WALL, please. I still owe it a phone call.', 'Ponla mirando a la PARED, por favor. Todavía le debo una llamada.'),
  },
};

export const tricks: Record<TrickId, ItemText> = {
  flashlight: {
    name: t('Flashlight', 'Linterna'),
    rule: t('See the face of one of her cards.', 'Mira la cara de una de sus cartas.'),
    lumi: t('Mommy did not RAISE you like this. Do it AGAIN.', 'Mami no te EDUCÓ así. Hazlo OTRA vez.'),
  },
  photo: {
    name: t('Photo', 'Foto'),
    rule: t('The parts that stayed quiet speak too, even at the last two cards.', 'Las partes que se quedaron calladas también hablan, incluso con las dos últimas cartas.'),
    // The screen shouts SAY CHEESE! in English and ¡SONRÍE! in Spanish, so the answers differ.
    lumi: t('Say WHAT? Cheese? On toast?', '¿Que sonría? Si ya la tengo PUESTA.'),
  },
  sugar: {
    name: t('Sugar water', 'Agua con azúcar'),
    rule: t('While two parts are acting, one of them stops for this hand, and you see which.', 'Si actúan dos partes, una deja de actuar en esta mano, y ves cuál es.'),
    lumi: t("Delicious!~ Mommy had the WHOLE glass. Don't look at the GLASS.", '¡Delicioso!~ Mami se tomó el vaso ENTERO. No mires el VASO.'),
  },
  takeback: {
    name: t('Take-backsies', 'Mejor no'),
    rule: t('If you just took the Blackout, put it back in her hand and draw again.', 'Si acabas de tomar el Apagón, devuélvelo a su mano y toma otra carta.'),
    lumi: t("You can't! We'd said GOODBYE! There was a speech!", '¡No puedes! ¡Ya nos habíamos DESPEDIDO! ¡Hubo discurso!'),
  },
  sweater: {
    name: t('Wool sweater', 'Suéter de lana'),
    rule: t('If you lose this hand you lose no lights, because she is too offended.', 'Si pierdes esta mano no pierdes luces, porque ella está demasiado ofendida.'),
    lumi: t('You put on a SWEATER!~ Mommy is so proud. ...Is that WOOL?', '¡Te pusiste un SUÉTER!~ Qué orgullo para Mami. ...¿Eso es LANA?'),
  },
  letter: {
    name: t('Love letter', 'Carta de amor'),
    rule: t('On her turn she takes the card you lifted, for certain.', 'En su turno se lleva la carta que levantaste, sin falta.'),
    lumi: t('Somebody ADORES Mommy, lampy!~ They recommend this card.', '¡Alguien ADORA a Mami, lamparita!~ Y le recomienda esta carta.'),
  },
};

export const rules: Record<RuleId, ItemText> = {
  open: {
    name: t('Open book', 'Libro abierto'),
    rule: t('Three parts speak instead of two, and one more of them is acting, two at most.', 'Hablan tres partes en vez de dos, y actúa una más, dos como máximo.'),
    lumi: t("Mommy's an open BOOK.~ Don't skip to the end.", 'Mami es un LIBRO abierto.~ No te saltes al final.'),
  },
  bow: {
    name: t('Pretty bow', 'Moño bonito'),
    rule: t('Each draw, one card that some part of her wants you to take wears a bow. If it is harmless, you get 2 dust.', 'En cada jugada hay una carta con moño: alguna parte de ella quiere que la tomes. Si es inofensiva, te da 2 de polvo.'),
    lumi: t("Mommy wrapped it HERSELF.~ It's a present or a trap.", 'Mami lo envolvió con sus PROPIAS manos.~ Es un regalo o una trampa.'),
  },
  mask: {
    name: t('Sleep mask', 'Antifaz para dormir'),
    rule: t('Her eyes are covered: they never speak, and on her turn she can only guess.', 'Tiene los ojos tapados: nunca hablan, y en su turno solo puede adivinar.'),
    lumi: t("I can't see a THING. Is the lamp still pretty? Describe her.", 'No veo NADA. ¿La lámpara sigue linda? Descríbemela.'),
  },
  hat: {
    name: t('Big hat', 'Sombrero enorme'),
    rule: t('Her antennae are hidden and never speak.', 'Sus antenas están escondidas y nunca hablan.'),
    lumi: t("It's a HAT. Why, are you missing a lampshade?", 'Es un SOMBRERO. ¿Por qué, te falta una pantalla de lámpara?'),
  },
  blanket: {
    name: t('Cold night', 'Noche fría'),
    rule: t('She is wrapped in your blanket, so her wings never speak.', 'Está envuelta en tu cobija, así que sus alas nunca hablan.'),
    lumi: t('You looked COLD, lampy. So Mommy took the BLANKET.', 'Mami te vio con FRÍO, lamparita. Así que se puso la COBIJA.'),
  },
  hot: {
    name: t('Hot seat', 'Silla caliente'),
    rule: t('Every hand costs 1 more light and pays 2 more dust.', 'Cada mano cuesta 1 luz más y paga 2 de polvo más.'),
    lumi: t("Careful, sweetie, it's HOT.~ Mommy put a BULB under it.", 'Cuidado, mi cielo, que QUEMA.~ Mami le puso un FOCO abajo.'),
  },
  lucky: {
    name: t('Lucky Blackout', 'Apagón de la suerte'),
    rule: t('Whoever is left with the Blackout wins, so she points at the card she wants to keep.', 'Gana quien se quede con el Apagón, así que ella señala la carta que quiere conservar.'),
    lumi: t("Losing is WINNING now? Then Mommy's been a genius for WEEKS.", '¿Ahora perder es GANAR? Entonces Mami lleva SEMANAS siendo un genio.'),
  },
  two: {
    name: t('Two Blackouts', 'Dos apagones'),
    rule: t('You each start with a Blackout: bring them together and nobody loses.', 'Cada quien empieza con un Apagón: si los juntan, nadie pierde.'),
    lumi: t('TWO of them!~ They should MEET. What does Mommy wear?', '¡Son DOS!~ Tendrían que CONOCERSE. ¿Qué se pone Mami?'),
  },
  long: {
    name: t('Long game', 'Partida larga'),
    rule: t('Every hand has seven pairs.', 'Cada mano tiene siete parejas.'),
    lumi: t("SEVEN pairs! It's not as if I had somewhere to be.", '¡SIETE parejas! Ni que tuviera que estar en otro lado.'),
  },
  shy: {
    name: t('Shy night', 'Noche tímida'),
    rule: t('Her real parts sometimes stay silent.', 'A veces sus partes reales se quedan calladas.'),
    lumi: t("I'm SHY tonight. Ask me about it. Go on. ASK.", 'Hoy ando TÍMIDA. Pregúntame. Anda. PREGÚNTAME.'),
  },
};
