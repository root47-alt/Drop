/**
 * You have caught her at a lie. Now it is "I" and never "Mommy": the act has slipped.
 * She is furious at her own body, and says so.
 */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { AMAZED, BLANK, CONTENT, FAR_AWAY, HURT, LAUGHING, SHY, SOFT, STARTLED, STRICT } from './faces.ts';

export const mouth: Barks = {
  cool: [
    {
      say: t('My mouth? We hardly SPEAK.', '¿Mi boca? Casi no nos HABLAMOS.'),
      pose: BLANK,
    },
    {
      say: t('I said it with confidence. That should COUNT.', 'Lo dije con seguridad. Eso debería CONTAR.'),
      pose: HURT,
    },
    {
      say: t("It's a cheap lipstick. What did you EXPECT?", 'Es un labial de oferta. ¿Qué ESPERABAS?'),
      pose: HURT,
    },
    {
      say: t('I take it back. All of it. Since TUESDAY.', 'Lo retiro. Todo. Desde el MARTES.'),
      pose: SHY,
    },
    {
      say: t('My mouth started WITHOUT me.', 'Mi boca empezó SIN mí.'),
      pose: SHY,
    },
  ],
  giggly: [
    {
      say: t('I meant the OTHER that one.', 'Yo decía la OTRA esa.'),
      pose: BLANK,
    },
    {
      say: t("I said that? And you BELIEVED... oh. You didn't.", '¿Yo dije eso? ¿Y me CREÍSTE...? Ah. No.'),
      pose: STARTLED,
    },
  ],
  dizzy: [
    {
      say: t('My mouth is... it was HERE a minute ago.', 'Mi boca está... hace un minuto estaba AQUÍ.'),
      pose: AMAZED,
    },
    {
      write: t(
        'the mouth does the talking. i just carry it around.',
        'la que habla es la boca. yo solo la llevo puesta.',
      ),
      pose: SOFT,
    },
  ],
};

export const eyes: Barks = {
  cool: [
    {
      say: t('Eyes! We practiced this in the SPOON!', '¡Ojos! ¡Esto lo ensayamos en la CUCHARA!'),
      pose: STRICT,
    },
    {
      say: t(
        "I wasn't looking at that card. I was RESTING on it.",
        'No miraba esa carta. DESCANSABA en ella.',
      ),
      pose: SHY,
    },
    {
      say: t('There was something BEHIND it.', 'Había algo DETRÁS.'),
      pose: BLANK,
    },
    {
      say: t('Both of you? Not even ONE eye on my side?', '¿Los dos? ¿Ni UN ojo de mi lado?'),
      pose: HURT,
    },
    {
      say: t('That was a wink. With BOTH.', 'Fue un guiño. Con los DOS.'),
      pose: SHY,
    },
  ],
  giggly: [
    {
      say: t('I was looking at you. The card was in the WAY.', 'Te miraba a ti. La carta estaba en MEDIO.'),
      pose: SHY,
    },
    {
      say: t("My eyes went for a walk. They're not BACK yet.", 'Mis ojos salieron a pasear. Aún no VUELVEN.'),
      pose: { eyes: 'closed', mouth: 'pout', ant: 'flat' },
    },
  ],
  dizzy: [
    {
      say: t(
        'Which eye? The left, the right or the SPARE?',
        '¿Cuál ojo? ¿El izquierdo, el derecho o el de REPUESTO?',
      ),
      pose: AMAZED,
    },
    {
      write: t(
        'they look at the light first. then at you. then they look busy.',
        'primero miran la luz. luego a ti. luego se hacen los ocupados.',
      ),
      pose: SOFT,
    },
  ],
};

export const antennae: Barks = {
  cool: [
    {
      say: t(
        'My antennae pick up radio. That was the WEATHER.',
        'Mis antenas captan la radio. Ese era el CLIMA.',
      ),
      pose: BLANK,
    },
    {
      say: t("Antennae! Down! You weren't even INVITED!", '¡Antenas! ¡Abajo! ¡Ustedes ni estaban INVITADAS!'),
      pose: { eyes: 'cross', mouth: 'open', ant: 'twitch' },
    },
    {
      say: t("They swing that way when there's SOUP.", 'Se van para ese lado cuando hay SOPA.'),
      pose: SHY,
    },
    {
      say: t(
        "That was the left one. The left one's an ARTIST.",
        'Fue la izquierda. La izquierda es ARTISTA.',
      ),
      pose: { eyes: 'away', mouth: 'pout', ant: 'left' },
    },
    {
      say: t('Does nobody up there LISTEN to me?', '¿Allá arriba nadie me hace CASO?'),
      pose: STRICT,
    },
  ],
  giggly: [
    {
      say: t("Ignore them. They're HAIR with opinions.", 'Ignóralas. Son PELO con opiniones.'),
      pose: { eyes: 'closed', mouth: 'pout', ant: 'twitch' },
    },
    {
      say: t("It's very windy up THERE.", 'Allá arriba hay mucho VIENTO.'),
      pose: { eyes: 'wide', mouth: 'flat', ant: 'right' },
    },
  ],
  dizzy: [
    {
      say: t("Who's STANDING on my head?", '¿Quién se PARÓ en mi cabeza?'),
      pose: AMAZED,
    },
    {
      write: t('they pointed at you first. i moved them.', 'primero te señalaban a ti. yo las moví.'),
      pose: SOFT,
    },
  ],
};

export const wings: Barks = {
  cool: [
    {
      say: t('Wings. We TALKED about this.', 'Alas. Esto ya lo HABLAMOS.'),
      pose: STRICT,
    },
    {
      say: t(
        "They're new. They haven't read the INSTRUCTIONS.",
        'Son nuevas. Todavía no leen el INSTRUCTIVO.',
      ),
      pose: SHY,
    },
    {
      say: t('That was a sneeze. A WIDE one.', 'Fue un estornudo. De los ANCHOS.'),
      pose: BLANK,
    },
    {
      say: t('All that wing, and not a drop of TALENT.', 'Tanta ala, y ni una gota de TALENTO.'),
      pose: HURT,
    },
    {
      say: t(
        'It was the wings! I was in FRONT the whole time!',
        '¡Fueron las alas! ¡Yo estuve siempre ADELANTE!',
      ),
      pose: STARTLED,
    },
  ],
  giggly: [
    {
      say: t(
        "Down. DOWN. ...They do that when they're happy.",
        'Abajo. ABAJO. ...Así se ponen de contentas.',
      ),
      pose: { eyes: 'cross', mouth: 'pout', ant: 'flat', wings: 'flap' },
    },
    {
      say: t("I can't fold them when I'm LAUGHING.", 'No puedo doblarlas si me estoy RIENDO.'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    {
      say: t("Whose wings are these? They're GORGEOUS.", '¿De quién son estas alas? Son DIVINAS.'),
      pose: CONTENT,
    },
    {
      write: t("i bought them a coat once. it didn't work out.", 'una vez les compré un abrigo. no resultó.'),
      pose: SOFT,
    },
  ],
};

/** Two lies about one card. */
export const twoAtOnce: Barks = {
  cool: [
    {
      say: t("At once? I'm surrounded by MYSELF.", '¿A la vez? Estoy rodeada de MÍ.'),
      pose: STARTLED,
    },
    {
      say: t('One lie is an accident. Two are a CHOIR.', 'Una mentira es un accidente. Dos son un CORO.'),
      pose: HURT,
    },
    {
      say: t('I told them. One at a TIME.', 'Se los dije. De una en UNA.'),
      pose: STRICT,
    },
  ],
  giggly: [
    {
      say: t('Who else knew about this? All of ME?', '¿Quién más sabía de esto? ¿Toda YO?'),
      pose: LAUGHING,
    },
  ],
  dizzy: [
    {
      write: t("that was half of me. you're getting good.", 'esa era la mitad de mí. vas aprendiendo.'),
      pose: SOFT,
    },
  ],
};

/** All four parts of her in one round. */
export const allFour: Barks = {
  always: [
    {
      say: t("That's all of me. There's nobody LEFT to lie.", 'Esa soy toda yo. Ya no queda QUIEN mienta.'),
      pose: STARTLED,
    },
    {
      say: t("Only the CHAIR hasn't lied to you yet.", 'Solo falta que te mienta la SILLA.'),
      pose: HURT,
    },
    {
      say: t(
        'Mouth, eyes, antennae, wings. Want my KEYS too?',
        'Boca, ojos, antenas, alas. ¿Quieres también mis LLAVES?',
      ),
      pose: SHY,
    },
    {
      write: t(
        'that was all of me. nobody ever found all of me.',
        'esa era toda yo. nadie me había encontrado completa.',
      ),
      pose: FAR_AWAY,
    },
  ],
};
