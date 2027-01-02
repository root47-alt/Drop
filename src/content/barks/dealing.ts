/** What she says while she deals. */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { SMUG, BEAMING, LAUGHING, STRICT, HURT, BLANK, SOFT, FAR_AWAY, AMAZED, CONTENT } from './faces.ts';

/** She deals, and it is not the last round. */
export const deal: Barks = {
  cool: [
    {
      say: t(
        "Mommy's only saying this ONCE. That one. That one. THAT one.",
        'Mami lo dice UNA sola vez. Esa. Esa. ESA.',
      ),
      pose: STRICT,
    },
    {
      say: t('Look both WAYS before you take one.~', 'Voltea a los dos LADOS antes de agarrar una.~'),
      pose: SMUG,
    },
    {
      say: t('All nice cards, sweetie. And one IN-LAW.', 'Puras cartas lindas, mi cielo. Y una SUEGRA.'),
      pose: SMUG,
    },
    {
      say: t('Mommy shuffled them. Then Mommy PEEKED.', 'Mami las barajó. Luego Mami ESPIÓ.'),
      pose: BEAMING,
    },
    {
      say: t(
        "Wash your hands. You've been touching the TRUTH.",
        'Lávate las manos. Anduviste tocando la VERDAD.',
      ),
      pose: STRICT,
    },
    {
      say: t(
        'No rush. Mommy has all night. ONLY night.',
        'Sin prisa. Mami tiene toda la noche. SOLO la noche.',
      ),
      pose: BEAMING,
    },
    {
      say: t("Fresh out of Mommy's SLEEVE.~", 'Recién salidas de la MANGA de Mami.~'),
      pose: SMUG,
    },
    {
      say: t("Good luck!~ Mommy doesn't MEAN that.", '¡Suerte!~ Mami no lo dice en SERIO.'),
      pose: BEAMING,
    },
    {
      say: t(
        "Elbows off the LAMP, sweetie. Mommy's HUNGRY.",
        'Los codos no van en la LÁMPARA. Mami tiene HAMBRE.',
      ),
      pose: STRICT,
    },
    {
      say: t('Pick any card you like, sweetie.~ Not THAT one.', 'Toma la que quieras, mi cielo.~ ESA no.'),
      pose: SMUG,
    },
    {
      say: t(
        'Nobody leaves the table until Mommy says SO.',
        'Nadie se levanta de la mesa hasta que Mami DIGA.',
      ),
      pose: STRICT,
    },
    {
      say: t('Mommy would never lie to you. ...AGAIN.', 'Mami jamás te mentiría. ...OTRA vez.'),
      pose: BEAMING,
    },
    {
      say: t(
        'Sit up straight, sweetie. Learn from your LAMP.',
        'Siéntate bien, mi cielo. Aprende de tu LÁMPARA.',
      ),
      pose: STRICT,
    },
    {
      say: t('So many cards. Every one of them INNOCENT.', 'Cuántas cartas. Y todas INOCENTES.'),
      pose: BLANK,
    },
    {
      say: t("Go on, sweetie. Nobody's COUNTING. ...I am.", 'Anda, mi cielo. Nadie está CONTANDO. ...Yo sí.'),
      pose: SMUG,
    },
    {
      say: t('Pick one. The lamp and I have a BET.', 'Escoge una. La lámpara y yo hicimos una APUESTA.'),
      pose: SMUG,
    },
    {
      say: t("I'm an open book, sweetie.~ It's FICTION.", 'Soy un libro abierto, mi cielo.~ De FICCIÓN.'),
      pose: BEAMING,
    },
  ],
  giggly: [
    {
      say: t('Mommy is NOT dizzy. The ROOM is dizzy!~', 'Mami NO está mareada. ¡El CUARTO está mareado!~'),
      pose: STRICT,
    },
    {
      say: t('WHO keeps moving these? ...Oh. Mommy does.', '¿QUIÉN mueve estas cartas? ...Ah. Mami.'),
      pose: BLANK,
    },
    {
      say: t("This chair goes fast.~ Where's the seat BELT?", 'Esta silla va rápido.~ ¿Y el CINTURÓN?'),
      pose: LAUGHING,
    },
    {
      say: t(
        'Mommy can deal with her eyes shut.~ Are they SHUT?',
        'Mami reparte con los ojos cerrados.~ ¿Están CERRADOS?',
      ),
      pose: AMAZED,
    },
    {
      say: t(
        "Your lamp just winked at me. I'm at WORK, lamp.",
        'Tu lámpara me guiñó el ojo. Estoy TRABAJANDO, lámpara.',
      ),
      pose: STRICT,
    },
    {
      say: t("They're all in order.~ Of WARMTH.", 'Van en orden.~ De CALORCITO.'),
      pose: BEAMING,
    },
    {
      say: t('Mommy LOVES you!~ Mommy also loves this CHAIR.', '¡Mami te QUIERE!~ Y a esta SILLA también.'),
      pose: LAUGHING,
    },
    {
      say: t("Ooh, cards!~ Who's winning? Don't TELL me.", '¡Uy, cartas!~ ¿Quién va ganando? No me DIGAS.'),
      pose: LAUGHING,
    },
    {
      say: t(
        'Mommy had seven cards. Now she has a FEELING.',
        'Mami tenía siete cartas. Ahora tiene una CORAZONADA.',
      ),
      pose: BLANK,
    },
    {
      say: t(
        "Who wants a card? You? YOU? ...Oh. It's only you.",
        '¿Quién quiere carta? ¿Tú? ¿TÚ? ...Ah. Nada más eres tú.',
      ),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    {
      say: t('Is anybody cold? Mommy brought a SOCK.', '¿Alguien tiene frío? Mami trajo un CALCETÍN.'),
      pose: CONTENT,
    },
    {
      say: t('Is this a fan, or one very WIDE card?', '¿Es un abanico o una carta muy ANCHA?'),
      pose: AMAZED,
    },
    {
      say: t('Which hand is mine? They all WAVED.', '¿Cuál mano es la mía? Todas me SALUDARON.'),
      pose: CONTENT,
    },
    {
      say: t('Can somebody turn the FLOOR down?', '¿Alguien le baja el volumen al PISO?'),
      pose: FAR_AWAY,
    },
    {
      say: t("I'm not dizzy. I'm a CHANDELIER.~", 'No estoy mareada. Soy un CANDIL.~'),
      pose: CONTENT,
    },
    {
      say: t(
        'Hold still, sweetie. You have a FACE on your face.',
        'No te muevas, mi cielo. Tienes una CARA en la cara.',
      ),
      pose: AMAZED,
    },
    {
      say: t("LAMPY. Lampy. ...You're so SHINY.~", 'LAMPARITA. Lamparita. ...Cuánto BRILLAS.~'),
      pose: AMAZED,
    },
    {
      say: t(
        "Love you. Love the lamp. Who's the COAT?",
        'Te quiero. Quiero a la lámpara. ¿Quién es el ABRIGO?',
      ),
      pose: CONTENT,
    },
    {
      write: t("i'm holding these very tightly. it helps.", 'las estoy agarrando muy fuerte. eso ayuda.'),
      pose: SOFT,
    },
    { say: t('I dealt. Or I folded LAUNDRY.', 'Ya repartí. O doblé ROPA.'), pose: CONTENT },
    {
      write: t("the cards are warm. that's me. sorry.", 'las cartas están tibias. soy yo. perdón.'),
      pose: SOFT,
    },
  ],
};

export const lastRound: Barks = {
  cool: [
    {
      say: t('Last round, sweetie.~ Mommy brought a BAG.', 'Última ronda, mi cielo.~ Mami trajo BOLSA.'),
      pose: SMUG,
    },
    {
      say: t('Last stop, lampy.~ Everybody OFF.', 'Última parada, lamparita.~ Se BAJAN todos.'),
      pose: STRICT,
    },
    {
      say: t(
        "Who wants the last one? Mommy. It's always MOMMY.",
        '¿Quién quiere la última? Mami. Siempre es MAMI.',
      ),
      pose: SMUG,
    },
    {
      say: t(
        'Last round! Mommy has already picked her LAMP.~',
        '¡Última ronda! Mami ya escogió su LÁMPARA.~',
      ),
      pose: BEAMING,
    },
    {
      say: t(
        'Last round. Your lamps already have their COATS on.',
        'Última ronda. Tus lámparas ya traen el ABRIGO puesto.',
      ),
      pose: SMUG,
    },
    {
      say: t('This is the one, sweetie. IMPRESS me.', 'Esta es la buena, mi cielo. SORPRÉNDEME.'),
      pose: SMUG,
    },
  ],
  giggly: [
    {
      say: t('The last one? But Mommy just got COMFY.~', '¿La última? Si Mami apenas se ACOMODÓ.~'),
      pose: HURT,
    },
    {
      say: t(
        'And after the last one comes ANOTHER one.~ Right?',
        'Y después de la última viene OTRA.~ ¿Verdad?',
      ),
      pose: LAUGHING,
    },
    {
      // She says it the way people do at the end of a phone call.
      say: t(
        'Last round! LOVE you!~ ...Wait. That comes LATER.',
        '¡Última ronda! ¡Te QUIERO!~ ...Espera. Eso va DESPUÉS.',
      ),
      pose: BEAMING,
    },
  ],
  dizzy: [
    {
      say: t('Which last round? I see THREE.', '¿Cuál última ronda? Yo veo TRES.'),
      pose: AMAZED,
    },
    {
      say: t('The floor is coming, too? Who INVITED it?', '¿El piso también viene? ¿Quién lo INVITÓ?'),
      pose: CONTENT,
    },
    {
      write: t("it's the last round. i wouldn't mind another.", 'es la última ronda. no me molestaría otra.'),
      pose: SOFT,
    },
    { say: t('Last round! Nobody PICNIC!', '¡Última ronda! ¡Que no cunda el PICNIC!'), pose: AMAZED },
  ],
};

/** You cannot win this night any more, and beside the switch lies the paper that ends it. She would not mind at all. */
export const farAhead: Barks = {
  cool: [
    {
      say: t('Shall Mommy just WIN this one?~', '¿Y si esta la gana MAMI y ya?~'),
      pose: SMUG,
    },
    {
      say: t(
        "We can stop here. Mommy won't TELL anyone. ...Mommy will.",
        'Podemos dejarlo aquí. Mami no le dice a NADIE. ...Sí le dice.',
      ),
      pose: BEAMING,
    },
    {
      say: t(
        'You may give up, sweetie. Mommy has a SPEECH ready.',
        'Puedes rendirte, mi cielo. Mami ya trae su DISCURSO.',
      ),
      pose: SMUG,
    },
    {
      say: t(
        "Mommy's so far ahead, she's stopped for a PICNIC.",
        'Mami va tan adelante que ya está de PICNIC.',
      ),
      pose: BEAMING,
    },
  ],
  giggly: [
    {
      say: t("I think I'm winning. Is this WINNING?", 'Creo que voy ganando. ¿Esto es GANAR?'),
      pose: AMAZED,
    },
  ],
  always: [
    {
      write: t(
        "it's late. you don't have to sit through this.",
        'ya es tarde. no tienes que quedarte hasta el final.',
      ),
      pose: SOFT,
    },
  ],
};
