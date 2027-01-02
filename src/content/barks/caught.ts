/**
 * You have caught her at a lie. Now it is "I" and never "Mommy": the act has slipped.
 * She is furious at her own body, and says so.
 */
import { t } from '../t.ts';
import type { Barks } from '../barks.ts';
import { LAUGHING, STRICT, HURT, SHY, SMUG, STARTLED, BLANK, SOFT, AMAZED, CONTENT } from './faces.ts';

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
    { say: t("That wasn't me. That was the LIPSTICK.", 'No fui yo. Fue el LABIAL.'), pose: SHY },
    {
      say: t(
        'My mouth is sorry. The rest of me is FURIOUS.',
        'Mi boca lo siente. El resto de mí está FURIOSO.',
      ),
      pose: STRICT,
    },
    {
      say: t('That was a test. You PASSED. Stop smiling.', 'Era una prueba. PASASTE. No te rías.'),
      pose: HURT,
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
      say: t('Eyes! We practiced this in the SPOON!', '¡Ojos! ¡Esto lo ensayamos frente a la CUCHARA!'),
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
    {
      say: t("They're on strike. Since your LAMP came in.", 'Están en huelga. Desde que llegó tu LÁMPARA.'),
      pose: BLANK,
    },
    { say: t('I told you not to look me in the EYES.', 'Te dije que no me miraras a los OJOS.'), pose: SHY },
  ],
  giggly: [
    {
      say: t('I was looking at you. The card was in the WAY.', 'Te miraba a ti. La carta estaba en MEDIO.'),
      pose: SHY,
    },
    {
      say: t(
        "My eyes went for a walk. They're not BACK yet.",
        'Mis ojos salieron a pasear. Todavía no VUELVEN.',
      ),
      pose: { eyes: 'closed', mouth: 'pout', ant: 'flat' },
    },
  ],
  dizzy: [
    {
      say: t('Which eyes? These, or my SUNDAY ones?', '¿Cuáles ojos? ¿Estos o los de los DOMINGOS?'),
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
      say: t("They lean that way when there's SOUP.", 'Se van para ese lado cuando hay SOPA.'),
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
    {
      say: t(
        'I comb them every morning. And this is the THANKS.',
        'Las peino cada mañana. Y así me lo AGRADECEN.',
      ),
      pose: HURT,
    },
    { say: t("That's not pointing. That's STATIC.", 'Eso no es señalar. Es ESTÁTICA.'), pose: BLANK },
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
      say: t("Who's STANDING on my head?", '¿Quién anda caminando en mi CABEZA?'),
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
    { say: t('I should have kept the RECEIPT.', 'Debí guardar el RECIBO.'), pose: HURT },
    { say: t("Wings! You're GROUNDED!", '¡Alas! ¡Hoy se quedan sin VOLAR!'), pose: STRICT },
  ],
  giggly: [
    {
      say: t('Down. DOWN. ...They heard MUSIC.', 'Abajo. ABAJO. ...Es que oyeron MÚSICA.'),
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

/** One of her cards lies open, everybody can see what it is, and a part of her says that it is the Blackout. */
export const openLie: Barks = {
  cool: [
    { say: t("That's the Blackout. Don't READ it.", 'Esa es el Apagón. No la LEAS.'), pose: BLANK },
    {
      say: t('Yes, you can see it. I STAND by it.', 'Ya sé que se ve. Pero lo SOSTENGO.'),
      pose: SHY,
    },
    { say: t("It's the Blackout. In DISGUISE.", 'Es el Apagón. Viene DISFRAZADO.'), pose: SMUG },
    {
      say: t(
        'Who left that one OPEN? My lie was going THERE.',
        '¿Quién dejó ABIERTA esa? Ahí iba mi MENTIRA.',
      ),
      pose: HURT,
    },
    {
      say: t('Forget what you see. Listen to MOMMY.', 'No creas lo que ves. Créele a MAMI.'),
      pose: STRICT,
    },
  ],
  giggly: [
    {
      say: t('You can see it? ...From THAT side, too?', '¿La ves? ...¿También de ESE lado?'),
      pose: STARTLED,
    },
  ],
  dizzy: [
    { say: t('It was closed when I STARTED.', 'Estaba cerrada cuando EMPECÉ.'), pose: AMAZED },
    { write: t('i point first. i look later.', 'primero señalo. luego miro.'), pose: SOFT },
  ],
};
