/**
 * "How it works" as a comic: five pages, and every panel has one picture and one or two short sentences.
 * It is the game that speaks here, not she, so every word is true. ∿ (a lie) and ▮ (the truth) are painted like on her
 * tags. `small`: what one only has to read who wants to know it exactly. What stands in braces comes from the rules and
 * from your own run (src/table/pause/gaps.ts), the pictures from src/table/pause/panels.ts.
 */
import type { T } from '../engine/i18n.ts';
import { t } from './t.ts';

export interface PanelWords {
  words: T;
  small?: T;
}

/** A title, and panels from left to right. */
interface ComicPage {
  title: T;
  panels: Record<string, PanelWords>;
}

export const HOW_IT_WORKS = {
  round: {
    title: t('A round', 'Una ronda'),
    panels: {
      pair: {
        words: t(
          'Take a card from her. Every pair gives your light more volts.',
          'Toma una de sus cartas. Cada par le da más volts a tu luz.',
        ),
      },
      blackout: {
        words: t(
          'One of her cards is the Blackout. It takes all your light.',
          'Una de sus cartas es el Apagón. Se lleva toda tu luz.',
        ),
        small: t('The first card of a round is {firstCard}.', 'La primera carta de cada ronda {firstCard}.'),
      },
      claims: {
        words: t(
          'Her mouth, eyes, antennae and wings point at cards. A lie ∿ points at a good card, the truth ▮ at the Blackout. Follow her lies!',
          'Su boca, sus ojos, sus antenas y sus alas señalan cartas. La mentira ∿ señala una carta buena; la verdad ▮, el Apagón. ¡Sigue sus mentiras!',
        ),
        small: t(
          'After every card she shuffles and points again.',
          'Después de cada carta, ella baraja y vuelve a señalar.',
        ),
      },
      switch: {
        words: t(
          'Flip the switch in time: volts x amps go to her head. Every lie you catch gives amps.',
          'Baja el interruptor a tiempo: volts x amperes van a su cabeza. Cada mentira que atrapas da amperes.',
        ),
      },
    },
  },

  lies: {
    title: t('Her lies', 'Sus mentiras'),
    panels: {
      notebook: {
        words: t(
          'Her list shows what every part has left. Only ∿ left? Then its next tag is a lie.',
          'Su lista muestra lo que le queda a cada parte. ¿Solo le queda ∿? Entonces su próximo papelito es mentira.',
        ),
        small: t(
          'Her face tells you nothing. She practices with a spoon.',
          'Su cara no te dice nada. Practica con una cuchara.',
        ),
      },
      fresh: {
        words: t(
          'When a part has used its last lie ∿, it gets all its lies and truths back.',
          'Cuando una parte usa su última mentira ∿, recupera todas sus mentiras y verdades.',
        ),
      },
      row: {
        words: t(
          'Every lie in a row gives one more amp. The count goes on in the next round.',
          'Cada mentira seguida da un ampere más. La cuenta sigue en la próxima ronda.',
        ),
        small: t(
          'You start over if she lies and you catch nothing, or when you hold the Blackout.',
          'Empiezas de cero si miente y no atrapas nada, o cuando tienes el Apagón.',
        ),
      },
      jackpot: {
        words: t(
          'Take all her pictures: JACKPOT! The switch flips by itself, and all your light doubles.',
          'Quítale todos sus dibujos: ¡PREMIO MAYOR! El interruptor baja solo y toda tu luz se duplica.',
        ),
      },
    },
  },

  blackout: {
    title: t('The Blackout', 'El Apagón'),
    panels: {
      words: {
        words: t(
          'You have the Blackout? Say one of two words! The right one makes her take it back. The wrong one costs you the round.',
          '¿Te tocó el Apagón? ¡Di una de dos palabras! Con la correcta, ella se lo queda. Con la otra, pierdes la ronda.',
        ),
      },
      wordTags: {
        words: t(
          'Here a lie ∿ points at the right word, the truth ▮ at the wrong one. So follow her lies again!',
          'Aquí la mentira ∿ señala la palabra correcta; la verdad ▮, la equivocada. ¡Sigue otra vez sus mentiras!',
        ),
      },
      bribe: {
        words: t(
          'Not sure? For {bribe} dust, one more part of her points at a word. It can lie, too.',
          '¿Dudas? Por {bribe} de polvo, otra parte de ella señala una palabra. También puede mentir.',
        ),
        small: t(
          'That costs 1 more every night, and 1 more every time you do it again tonight.',
          'Cuesta 1 más cada noche, y 1 más cada vez que lo repites en la misma noche.',
        ),
      },
      gift: {
        words: t(
          'Or give her the lamp she has kissed. It is hers for good, but she cannot lie until your next card.',
          'O regálale la lámpara que besó. Se queda con ella, pero no puede mentir hasta tu próxima carta.',
        ),
        small: t(
          'You can also do that before you take a card.',
          'También puedes hacerlo antes de tomar una carta.',
        ),
      },
    },
  },

  night: {
    title: t('A night', 'Una noche'),
    panels: {
      asleep: {
        words: t(
          'All the light of a night adds up in her head. When it is as much as she can take, she falls asleep, and you win.',
          'Toda la luz de una noche se suma en su cabeza. Cuando llega a lo que aguanta, se queda dormida y tú ganas.',
        ),
      },
      awake: {
        words: t(
          'Still awake? She takes {lamps} home, your spare fuse burns out, and you play this night again. Without a fuse the run is over.',
          '¿Sigue despierta? Se lleva {lamps}, se quema tu fusible de repuesto y juegas esta noche otra vez. Sin fusible se acaba la partida.',
        ),
      },
      kiss: {
        words: t(
          'A lamp that she has kissed works twice. If you lose the round, it goes out for the night.',
          'Una lámpara que ella besó funciona dos veces. Si pierdes la ronda, se apaga toda la noche.',
        ),
        small: t(
          'Every round she kisses another one, whichever she likes.',
          'En cada ronda besa otra, la que se le antoje.',
        ),
      },
      colours: {
        words: t(
          'A lit lamp in the color of a part gives that part one more lie ∿. Good for you: more to catch!',
          'Una lámpara prendida, del color de una parte, le da a esa parte una mentira ∿ más. ¡Mejor para ti: hay más que atrapar!',
        ),
      },
    },
  },

  week: {
    title: t('The week', 'La semana'),
    panels: {
      watt: {
        words: t(
          'After every night, Watt sells lamps for dust. They work from left to right, and you can only move them here.',
          'Después de cada noche, Watt te vende lámparas y tú pagas con polvo de alas. Funcionan de izquierda a derecha, y solo aquí puedes moverlas.',
        ),
        small: t(
          'A trick works once. A sticker stays on its picture for the whole run.',
          'Un truco sirve una sola vez. Una calcomanía se queda en su dibujo toda la partida.',
        ),
      },
      dust: {
        words: t(
          'Every round you do not need pays 1 dust. Twice what she can take, or more, pays even better.',
          'Cada ronda que te sobra paga 1 de polvo. El doble de lo que aguanta, o más, paga todavía mejor.',
        ),
        small: t(
          'With a lot of light, she also says more in her sleep.',
          'Con mucha luz, también dice más cosas dormida.',
        ),
      },
      house: {
        words: t(
          'Later in the week, every night has a house rule. You choose one of two: the nasty ones pay dust, or she can take less.',
          'Más adelante, cada noche tiene una regla de la casa. Tú eliges una de dos: las más difíciles pagan polvo, o ella aguanta menos.',
        ),
      },
      tariffs: {
        words: t(
          'Seven nights are one run. Win it, and you may try the next tariff: a harder week.',
          'Siete noches son una partida. Si la ganas, se abre la siguiente tarifa: una semana más difícil.',
        ),
      },
    },
  },
} satisfies Record<string, ComicPage>;

/** Whoever asks before the very first card only gets the first page. */
export const FIRST_PAGE = {
  nowDeal: t('Now deal!', '¡Ahora reparte!'),
  theRest: t('The rest comes while you play.', 'Lo demás viene mientras juegas.'),
};

/** What the first card of a round is: a tariff or a house rule can take that away. */
export const FIRST_CARD = {
  free: t('free: there it costs nothing', 'es gratis: ahí no cuesta nada'),
  notFree: t('not free tonight', 'no es gratis esta noche'),
};

/** What she takes home when she stays awake. The tariff says how many (`lampsSheTakes`). */
export const LAMPS_SHE_TAKES = {
  1: t('a lamp', 'una lámpara'),
  2: t('two lamps', 'dos lámparas'),
};
