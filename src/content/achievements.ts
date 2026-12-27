import { t } from './t.ts';
import type { Achievement } from './types.ts';

/**
 * 26 in all: the 14 endings, then 12 for the way you play. "end." + EndingId is what src/scenes/ending.ts unlocks.
 * The names joke, the descriptions do not. Hidden ones would spoil something: most endings, and what you may do on night 6.
 */
export const achievements: Achievement[] = [
  { id: 'end.goodnight', name: t('Best Performance in a Blanket', 'Mejor actuación bajo una cobija'), desc: t('Ending 1: GOOD NIGHT.', 'Final 1: BUENAS NOCHES.') },
  { id: 'end.lightsout', name: t('It Was Here Somewhere', 'Por aquí estaba'), desc: t('Ending 2: LIGHTS OUT.', 'Final 2: SIN LUZ.') },
  { id: 'end.wrapped', name: t('Arms In', 'Brazos adentro'), desc: t('Ending 3: WRAPPED UP.', 'Final 3: PARA REGALO.'), hidden: true },
  { id: 'end.window', name: t('Nothing Personal', 'Nada personal'), desc: t("Ending 4: SOMEONE ELSE'S WINDOW.", 'Final 4: LA VENTANA DE ALGUIEN MÁS.'), hidden: true },
  { id: 'end.threadbare', name: t('Employee of the Month', 'Empleada del mes'), desc: t('Ending 5: THREADBARE.', 'Final 5: DESHILACHADA.'), hidden: true },
  { id: 'end.specimen', name: t('Read the Label', 'Lee la etiqueta'), desc: t('Ending 6: SPECIMEN.', 'Final 6: EJEMPLAR.'), hidden: true },
  { id: 'end.bzzt', name: t('Tough Crowd', 'Público difícil'), desc: t('Ending 7: BZZT.', 'Final 7: BZZT.'), hidden: true },
  { id: 'end.sleep', name: t('Talk to the Hand', 'De puño y letra'), desc: t('Ending 8: SLEEP MODE.', 'Final 8: MODO SUEÑO.'), hidden: true },
  { id: 'end.winner', name: t('Congratulations, Probably', 'Felicidades, supongo'), desc: t('Ending 9: WINNER.', 'Final 9: GANASTE.'), hidden: true },
  { id: 'end.onemore', name: t('3:04, Then 3:04', 'Las 3:04, y luego las 3:04'), desc: t('Ending 10: ONE MORE GAME.', 'Final 10: UNA PARTIDA MÁS.'), hidden: true },
  { id: 'end.stairs', name: t('Good Step', 'Buen escalón'), desc: t('Ending 11: THE STAIRS.', 'Final 11: LAS ESCALERAS.'), hidden: true },
  { id: 'end.moonrise', name: t('There Was a Light On', 'Había una luz prendida'), desc: t('Ending 12: MOONRISE.', 'Final 12: SALE LA LUNA.'), hidden: true },
  { id: 'end.knock', name: t('You Had a Door', 'Tenías puerta'), desc: t('Ending 13: KNOCK KNOCK.', 'Final 13: TOC TOC.'), hidden: true },
  { id: 'end.oldmaids', name: t('Since the Second Fridge', 'Desde el segundo refrigerador'), desc: t('Ending 14: OLD MAIDS.', 'Final 14: LA SOLTERONA.'), hidden: true },

  { id: 'first-win', name: t("That One Didn't Count", 'Esa no cuenta'), desc: t('Win your first hand.', 'Gana tu primera mano.') },
  { id: 'called', name: t('Like a Cereal Box', 'Te leí como caja de cereal'), desc: t('Take a harmless card that an acting part of her was pushing.', 'Agarra una carta inofensiva que una parte que actúa quería venderte.') },
  { id: 'one-light', name: t('Mood Lighting', 'A media luz'), desc: t('Win a hand with one light left.', 'Gana una mano con una sola luz prendida.') },
  { id: 'watts', name: t('HOW MANY WATTS', '¿DE CUÁNTOS WATTS?'), desc: t('Have eight lights lit at once.', 'Ten ocho luces prendidas a la vez.') },
  { id: 'dark', name: t('Power Saving', 'Ahorro de energía'), desc: t('Have no light left.', 'Quédate sin una sola luz.') },
  { id: 'truths', name: t('Under Oath', 'Bajo juramento'), desc: t('Hear every Truth.', 'Escucha todas las Verdades.') },
  { id: 'dares', name: t('Peer Pressure', 'Presión social'), desc: t('See every Dare.', 'Mira todos los Retos.') },
  { id: 'artist', name: t('A REAL Artist', 'Mano de ARTISTA'), desc: t('Draw her mouth yourself.', 'Dibújale la boca con tu propia mano.') },
  { id: 'noes', name: t('Nicely, Though', 'De buena manera'), desc: t('Tell her an honest no three times.', 'Dile tres veces un no honesto.') },
  { id: 'noticed', name: t('My Hand Slipped', 'Se me fue la mano'), desc: t('Take the Blackout from her when you know exactly where it is.', 'Quítale el Apagón sabiendo perfectamente dónde está.'), hidden: true },
  { id: 'insomnia-5', name: t('Five More HOURS', 'Cinco HORITAS más'), desc: t('Reach night 5 in Insomnia.', 'Llega a la noche 5 en Insomnio.') },
  { id: 'insomnia-12', name: t('The Milk Has an Idea', 'La leche tiene una idea'), desc: t('Reach night 12 in Insomnia.', 'Llega a la noche 12 en Insomnio.') },
];
