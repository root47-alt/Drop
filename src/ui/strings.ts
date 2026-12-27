import { t } from '../content/t.ts';
import type { BulbId, RuleId, T, TrickId } from '../content/types.ts';
import type { Change, Part } from '../game/talk.ts';

/** Every word of the interface that is not story. Paper is always true, plain and short. */
export const S = {
  title: t('Moth Girl Blackout', 'Moth Girl Blackout'),
  take: t('TAKE IT', 'TOMARLA'), go: t('YOUR TURN', 'TE TOCA'), pick: t('LET HER PICK', 'QUE ELIJA'),
  hold: t('HOLD ON', 'NO SOLTAR'), let: t('LET GO', 'SOLTAR'), yes: t('YES', 'SÍ'), no: t('NO', 'NO'),
  light: t('Give her a light', 'Regálale una luz'), lightHold: t('hold', 'mantén'),
  acting: t('ACTING', 'ACTÚA'), real: t('REAL', 'REAL'), unknown: t('?', '?'),
  nAct0: t('Body: all REAL', 'Cuerpo: todo REAL'), nFed: t('This draw: all REAL', 'Este turno: todo REAL'), nAct: t('Body: {n} ACTING', 'Cuerpo: {n} ACTÚAN'), nAct1: t('Body: 1 ACTING', 'Cuerpo: 1 ACTÚA'),
  stake: t('At stake: {n}', 'En juego: {n}'), stakeAll: t('At stake: every light', 'En juego: todas las luces'), free: t('No lights at stake', 'Sin luces en juego'),
  called: t('CALLED IT!', '¡LO SABÍA!'), called2: t('CALLED BOTH!', '¡LAS DOS!'), called3: t('CALLED ALL THREE!', '¡LAS TRES!'), inRules: t('In the rules', 'En las reglas'), caught: t('CAUGHT', 'ATRAPADA'), noIdea: t('NO IDEA', 'NI IDEA'), blackout: t('BLACKOUT', 'APAGÓN'),
  win: t('You win!', '¡Ganaste!'), lose: t('You lose!', '¡Perdiste!'), nobody: t('Nobody loses', 'Nadie pierde'),
  wasActing: t('was ACTING', 'ACTUABA'), wasReal: t('was REAL', 'era REAL'),
  pay1: t('She puts out 1 light.', 'Ella apaga 1 luz.'), payN: t('She puts out {n} lights.', 'Ella apaga {n} luces.'), pay0: t('You lose no lights.', 'No pierdes luces.'),
  dust: t('dust', 'polvo'), plusDust: t('+{n} dust', '+{n} de polvo'), /** Six lights or more: every hand you win drops one more. */ plusBright: t('+{n} dust. More light, more dust.', '+{n} de polvo. Más luz, más polvo.'), plusLight: t('+1 light', '+1 luz'), plusTrick: t('New trick: {x}', 'Truco nuevo: {x}'), full: t('No pocket left for it: +1 dust', 'No te cabe en los bolsillos: +1 de polvo'),
  pickReward: t('You won. Pick one.', 'Ganaste. Elige una cosa.'), again: t('And one more.', 'Y una más.'),
  truth: t('Truth', 'Verdad'), truthSub: t('She answers one question in writing.', 'Ella responde una pregunta por escrito.'), /** Every question that can be asked tonight has been answered this week. */ truthOut: t('No new questions tonight.', 'Por hoy no hay preguntas nuevas.'),
  dare: t('Dare', 'Reto'), /** The first line when she has done everything silly that she knows. What you get stands below it as always. */ dareOut: t('She is out of silly ideas tonight.', 'Por hoy se le acabaron las tonterías.'), dareSub: t('She does something silly. You get a trick.', 'Ella hace una tontería. Te llevas un truco.'), dareSub0: t('She does something silly. +1 dust.', 'Ella hace una tontería. +1 de polvo.'), /** Three tricks are all you can carry. */ dareFull: t('She does something silly. Your pockets are full: +1 dust.', 'Ella hace una tontería. No te caben más trucos: +1 de polvo.'),
  dustPick: t('Dust', 'Polvo'), dustSub: t('+3 dust from her wings.', '+3 de polvo de sus alas.'), wingsLeft: t('Her wings: {n} of 5', 'Sus alas: {n} de 5'),
  ask: t('Ask her one thing', 'Pregúntale una cosa'),
  rule: t('House rule for tonight', 'Regla de la casa para esta noche'),
  double: t('DOUBLE IT?', '¿DOBLE?'), doubleYes: t('Double', 'Doble'), doubleNo: t('Keep it small', 'Mejor normal'),
  /** What a hand costs and pays, on the two buttons. */ loss1: t('Lose: 1 light', 'Si pierdes: 1 luz'), lossN: t('Lose: {n} lights', 'Si pierdes: {n} luces'), lossAll: t('Lose: every light you have', 'Si pierdes: todas tus luces'), gain1: t('Win: 1 prize', 'Si ganas: 1 premio'), gainN: t('Win: {n} prizes', 'Si ganas: {n} premios'),
  herFirst: t('SHE STARTS', 'EMPIEZA ELLA'), leftHer: t('She is left with the Blackout.', 'Ella se quedó con el Apagón.'), leftYou: t('You are left with the Blackout.', 'Te quedaste con el Apagón.'), pointed: t('pointed at', 'señaló'), was: t('at the end', 'al final'), purse: t('Your dust', 'Tu polvo'),
  change: { swap: t('She changed one thing. The paper will not say which.', 'Cambió una sola cosa. El papel no dice cuál.'), less: t('Less light, less acting. Only one part of her is acting now.', 'Con menos luz actúa menos. Ahora solo actúa una parte de ella.'), lessN: t('Less light, less acting. {n} parts of her are acting now.', 'Con menos luz actúa menos. Ahora actúan {n} partes de ella.'), less0: t('Less light, less acting. Her whole body is REAL now.', 'Con menos luz actúa menos. Ahora todo su cuerpo es REAL.'), more1: t('She has pulled herself together. One part of her is acting now.', 'Ya se recompuso. Ahora actúa una parte de ella.'), more: t('She has pulled herself together. {n} parts of her are acting now.', 'Ya se recompuso. Ahora actúan {n} partes de ella.'), same: t('She changed nothing.', 'No cambió nada.') },
  dark: t('LIGHTS OUT', 'SIN LUZ'), relight: t('Turn the lights back on', 'Volver a encender las luces'), relightSub: t('The same night again, with one more light.', 'La misma noche otra vez, con una luz más.'), /** All eight sockets are taken. */ relightDust: t('The same night again, with 2 more dust.', 'La misma noche otra vez, con 2 de polvo más.'), oneTrick: t('Pick one trick.', 'Elige un truco.'), oneDare: t('Pick a dare for her.', 'Elige un reto para ella.'),
  moon: t('She would not put out the moon.', 'La luna no la quiso apagar.'), burnt: t('Colored bulbs last for one hand.', 'Los focos de color duran una mano.'),
  night: t('Night {n}', 'Noche {n}'), lasted: t('Your last light went out in', 'Tu última luz se apagó en la'), best: t('Best: night {n}', 'Mejor marca: noche {n}'), newBest: t('A new best', 'Nueva mejor marca'), ruleOut: t('Off the wall: {x}', 'Fuera de la pared: {x}'), wingsLast: t('This is the last of her wings.', 'Es lo último que queda de sus alas.'), wingsNone: t('There is nothing left on her wings.', 'Ya no queda nada en sus alas.'), next: t('Continue', 'Seguir'), skip: t('Skip', 'Saltar'), back: t('Back', 'Atrás'), menu: t('Menu', 'Menú'),
  stat: { left: t('You hide it on the left. {a} times out of {b}.', 'La escondes a la izquierda. {a} de {b} veces.'), middle: t('You hide it in the middle. {a} times out of {b}.', 'La escondes en el centro. {a} de {b} veces.'), right: t('You hide it on the right. {a} times out of {b}.', 'La escondes a la derecha. {a} de {b} veces.'), lifted: t('You lift it up. {a} times out of {b}.', 'Es la que levantas. {a} de {b} veces.') },
  why: { free: t('She does not have the Blackout. You do.', 'Ella no tiene el Apagón. Lo tienes tú.'), last: t('Not at the last two cards.', 'Con las dos últimas cartas, no.'), none: t('It would do nothing now.', 'Ahora no serviría de nada.'), turn: t('Not now.', 'Ahora no.'), used: t('Already in use.', 'Ya está en uso.') },
  done: t('Done', 'Listo'), wipe: t('Wipe it off', 'Borrar'), drawHere: t('Draw her mouth.', 'Dibújale la boca.'), drawKeys: t('Choose a mouth. OK when you like it.', 'Elige una boca. OK cuando te guste.'), putOut: t('Put out a light', 'Apagar una luz'), lie: t('That was the lie.', 'Esa fue la mentira.'),
  look: t('LOOK', 'MIRAR'), torch: t('Choose a card to look at.', 'Elige una carta para mirarla.'), cheese: t('SAY CHEESE!', '¡SONRÍE!'), wool: t('If you lose this hand, you lose no lights.', 'Si pierdes esta mano, no pierdes luces.'), liftFirst: t('Lift the card first.', 'Primero levanta la carta.'),
  notLast: t('It does not work at the last two cards.', 'No sirve con las dos últimas cartas.'),
  tints: { rose: t('The rose bulb is burning. In this hand her eyes are REAL.', 'Está prendido el foco rosa. En esta mano sus ojos son REALES.'), mint: t('The mint bulb is burning. In this hand her antennae are REAL.', 'Está prendido el foco menta. En esta mano sus antenas son REALES.'), violet: t('The violet bulb is burning. In this hand her wings are REAL.', 'Está prendido el foco violeta. En esta mano sus alas son REALES.') },
  noLight: t('You need at least two lights for that.', 'Para eso necesitas al menos dos luces.'),
} as const;

/** What the paper says about her between two hands. `n`: how many parts of her act in the next one. */
export const changeText = (c: Change, n: number): T => (c === 'less' ? (n > 1 ? S.change.lessN : n ? S.change.less : S.change.less0) : c === 'more' && n === 1 ? S.change.more1 : S.change[c]);

/** The lessons. Each is shown once, on paper, when the player is in that situation. */
export const TEACH = {
  point: t('Point at a card. Watch her. Click to take it.', 'Apunta a una carta. Mírala a ella. Haz clic para tomarla.'),
  pointTouch: t('Slide your thumb down here. Watch her. Then press TAKE.', 'Desliza el pulgar por aquí abajo. Mírala a ella. Luego pulsa TOMARLA.'),
  pointKeys: t('Move left and right. Watch her. Press OK to take a card.', 'Muévete a los lados. Mírala a ella. Pulsa OK para tomar una carta.'),
  tookIt: t('The Blackout. She was happy because that was the bad one.', 'El Apagón. Estaba contenta porque esa era la mala.'),
  notOver: t('It is not over. Now she has to take a card from you.', 'Esto no ha terminado. Ahora ella tiene que tomar una de las tuyas.'),
  lift: t('Lift the Blackout. She loves a card that sticks out.', 'Levanta el Apagón. Le encantan las cartas que sobresalen.'),
  counts: t('This one counts. If you lose, she puts out 1 light.', 'Esta cuenta. Si pierdes, ella apaga 1 luz.'),
  mouth: t('Her mouth is painted on. It is always ACTING: it grins at a harmless card.', 'La boca es pintada. Siempre ACTÚA: le sonríe a una carta inofensiva.'),
  body: t('Her body is REAL tonight: it perks up at the Blackout.', 'Esta noche su cuerpo es REAL: se anima con el Apagón.'),
  stamp: t('A mark means: this part of her wants you to take that card.', 'Una marca quiere decir: esta parte de ella quiere que tomes esa carta.'),
  safe: t('You have the Blackout, so her cards are safe. This draw plays itself.', 'Tú tienes el Apagón, así que sus cartas son seguras. Esta jugada se hace sola.'),
  last: t('Last two cards. She hides her mouth. Watch her body.', 'Las dos últimas cartas. Se tapa la boca. Fíjate en el cuerpo.'),
  allIn: t('Every light is at stake now. If the last one goes out, the night ends in the dark.', 'Ahora están en juego todas las luces. Si se apaga la última, la noche termina a oscuras.'),
  antennae: t('Her antennae are ACTING in this hand: they perk up at a harmless card. The rest of her body is REAL.', 'En esta mano sus antenas ACTÚAN: se animan con una carta inofensiva. El resto de su cuerpo es REAL.'),
  parts: t('From tonight her body is ACTING too. Your notes say how many parts. Which ones, you have to find out.', 'Desde esta noche su cuerpo también ACTÚA. Tus notas dicen cuántas partes. Cuáles, lo averiguas tú.'),
  pale: t('Pale lines in your notes: these parts keep quiet in this draw.', 'Líneas pálidas en tus notas: esas partes no dicen nada en este turno.'),
  mix: t('She shuffles before you draw. Watch her, not the cards.', 'Ella baraja antes de que elijas. Mírala a ella, no a las cartas.'),
  moved: t('Caught! Both parts are REAL for the rest of this hand. Only the last one is ACTING now.', '¡La atrapaste! Las dos partes son REALES el resto de la mano. Ahora solo ACTÚA la que queda.'),
  bare: t('No part of her is left to lie. For the rest of this hand her whole body is REAL.', 'Ya no le queda ninguna parte que mienta. En lo que queda de la mano, todo su cuerpo es REAL.'),
  less: t('Less light, less acting. 1 to 3 lights: nobody. 4 or 5: one part. 6 or more: two.', 'Con menos luz actúa menos. De 1 a 3 luces: nadie. 4 o 5: una parte. 6 o más: dos.'),
  light: t('Hold a bulb to give it to her. For this draw, everything she shows is REAL.', 'Mantén pulsado un foco para regalárselo. En este turno, todo lo que muestre es REAL.'),
  heavy: t('Every time the Blackout comes back to you, one more light is at stake.', 'Cada vez que el Apagón vuelve a tus manos, hay una luz más en juego.'),
  trick: t('Tricks work once. Pick one to use it.', 'Los trucos sirven una vez. Elige uno para usarlo.'),
  double: t('Double: one more light at stake, and two prizes if you win.', 'Doble: una luz más en juego y dos premios si ganas.'),
  hold: t('This is her page about YOU, and she always does what it says. Make her take the Blackout.', 'Esta es su hoja sobre TI, y siempre hace lo que dice ahí. Haz que se lleve el Apagón.'),
  learns: t('She corrects the page after what she has seen. The same trick never works twice in a row.', 'Corrige la hoja según lo que vio. El mismo truco nunca funciona dos veces seguidas.'),
  home: t('Now she thinks she knows where it lives. Drag your cards to put them in another order.', 'Ahora cree saber dónde vive. Arrastra tus cartas para cambiarlas de lugar.'), homeKeys: t('Now she thinks she knows where it lives. Lift a card and move it left or right.', 'Ahora cree saber dónde vive. Levanta una carta y muévela a los lados.'),
  paint: t('From tonight her mouth is painted before the deal. It knows nothing.', 'Desde esta noche se pinta la boca antes de repartir. La boca no sabe nada.'),
  believes: t('She believes whatever you say.', 'Se cree todo lo que digas.'),
  mean: t('Everything she shows now is REAL.', 'Todo lo que muestra ahora es REAL.'),
  dust: t('Dust buys light. Keep it for the lamp shop.', 'Con polvo se compra luz. Guárdalo para la tienda de lámparas.'),
} as const;

/** The first lie you catch. From now on that part is honest and exactly one of the others acts, however many acted before. For two at once see TEACH.moved: that leaves only one that can. */
export const MOVED = {
  eyes: t('Caught! Her eyes are REAL for the rest of this hand. One other part is ACTING now.', '¡La atrapaste! Sus ojos son REALES el resto de la mano. Ahora ACTÚA otra parte.'),
  antennae: t('Caught! Her antennae are REAL for the rest of this hand. One other part is ACTING now.', '¡La atrapaste! Sus antenas son REALES el resto de la mano. Ahora ACTÚA otra parte.'),
  wings: t('Caught! Her wings are REAL for the rest of this hand. One other part is ACTING now.', '¡La atrapaste! Sus alas son REALES el resto de la mano. Ahora ACTÚA otra parte.'),
} as const;

/** Her page about you, in her handwriting: exactly what she is going to do. */
export const PAGE = {
  head: t('about you:', 'sobre ti:'), take: t('i take it.', 'me la llevo.'), leave: t('i leave it.', 'la dejo.'),
  not: { left: t('not the left ones.', 'las de la izquierda, no.'), middle: t('not the middle ones.', 'las del medio, no.'), right: t('not the right ones.', 'las de la derecha, no.') },
  first: { left: t('the left ones first.', 'primero, las de la izquierda.'), middle: t('the middle ones first.', 'primero, las del medio.'), right: t('the right ones first.', 'primero, las de la derecha.') },
  blind: t("can't see you. i'm guessing.", 'no te veo. voy a adivinar.'),
} as const;

export const PART: Record<Part, ReturnType<typeof t>> = { mouth: t('Mouth', 'Boca'), eyes: t('Eyes', 'Ojos'), antennae: t('Antennae', 'Antenas'), wings: t('Wings', 'Alas') };
export type Named = BulbId | TrickId | RuleId;
