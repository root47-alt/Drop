import { t } from '../content/t.ts';

/** Every word of the endings that the writers did not write: the picture on the wall, the credits, the sheet with the news, the notices. Paper is always true. */
export const E = {
  // ---- the picture on the wall
  no: t('Ending {n} of {m}', 'Final {n} de {m}'), fresh: t('NEW', 'NUEVO'), cont: t('Continue', 'Continuar'),
  // ---- an ending before night 7 was ever reached: the picture, and on it goes from where it could have gone another way
  still: t('Still.', 'Todavía.'), window: t('Back to the window', 'Volver a la ventana'), evening: t('Back to that evening', 'Volver a esa tarde'), eveningSub: t('Nothing is decided yet.', 'Todavía no hay nada decidido.'), night: t('That night again', 'Otra vez esa noche'), nightSub: t('Her wings are as they were.', 'Sus alas están como estaban.'),
  // ---- all the pictures
  wall: t('Endings', 'Finales'), of: t('{n} of {m}', '{n} de {m}'), missing: t('{n} are missing.', 'Faltan {n}.'), missing1: t('One is missing.', 'Falta uno.'), all: t('The wall is full.', 'La pared está llena.'),
  how: t('Pick a picture to see it big, or a number for its hint.', 'Elige una foto para verla en grande, o un número para su pista.'), howAll: t('Pick a picture to see it big.', 'Elige una foto para verla en grande.'), clue: t('Hint', 'Pista'),
  hint: t('Number {n}', 'Número {n}'), noHint: t('No more hints. She has moved in.', 'No quedan pistas. Ya se mudó aquí.'),
  // ---- in the scenes
  cut: t('And ANOTHER thing, lampy, Mommy is not ma', 'Y OTRA cosa, lamparita, a Mami el dinero no le sa'), nine: t('Nine days later', 'Nueve días después'), haha: t('ha', 'ja'),
  label: t('CLOTHES MOTH', 'POLILLA DE LA ROPA'), trainee: t('TRAINEE', 'APRENDIZ'), thursday: t('THU', 'JUE'), shopName: t("WATT'S", 'WATT'), opposite: t('across the street', 'enfrente'),
  now: t('now', 'ahora'), nolights: t('@nolights', '@nolights'), noa: t('Noa', 'Noa'), you: t('you', 'tú'), guestOfHonor: t('You', 'Tú'), guest: t('guest book', 'libro de visitas'),
  // ---- after WINNER: her credits break off
  after: t('The credits are over. The lights are still on.', 'Se acabaron los créditos. Las luces siguen encendidas.'), replay: t('Play the last night again', 'Jugar otra vez la última noche'), replaySub: t('She has not noticed yet.', 'Ella todavía no se da cuenta.'),
  // ---- the sheet with the news
  news: t('There is more of this', 'Hay más de esto'), newsSub: t('From now on, on the title screen:', 'Desde ahora, en la pantalla de inicio:'), ok: t('All right', 'Está bien'),
} as const;

/** What is new after the first week. The names are the ones on the title screen. */
export const NEWS = [
  { icon: 'album', name: t('Album', 'Álbum'), text: t('Endings, Truths, and every mouth you drew.', 'Finales, Verdades y todas tus bocas.') },
  { icon: 'moon', name: t('Any night again', 'Cualquier noche otra vez'), text: t('In the album. Every night you have reached.', 'En el álbum. Cada noche que jugaste.') },
  { icon: 'moth', name: t('Again, but she remembers', 'Otra vez, pero se acuerda'), text: t('A new week. She has practised.', 'Una semana nueva. Ella practicó.') },
  { icon: 'bulb', name: t('Insomnia', 'Insomnio'), text: t('Nights without an end. House rules pile up.', 'Noches sin final. Las reglas se acumulan.') },
] as const;

/**
 * The real credits, set like an electricity bill: who used the power, for what, and how much. `id` picks the drawing beside it and what she does when it comes by.
 * `moon` shows only after somebody has put the last light out, `studio` only when the studio has a name. The watts add up: whoever changes one has to change the total.
 */
export interface Line { id?: string; head?: ReturnType<typeof t>; who?: ReturnType<typeof t>; what?: ReturnType<typeof t>; text?: ReturnType<typeof t> | string; w?: string; moon?: boolean; studio?: boolean }
export const CREDITS: readonly Line[] = [
  { id: 'top', head: t('ELECTRICITY BILL', 'RECIBO DE LUZ') },
  { id: 'sub', text: t('for one week, always at 3:04', 'por una semana, siempre a las 3:04') },
  { id: 'lumi', who: t('Lumi', 'Lumi'), what: t('as herself, mostly', 'como ella misma, casi siempre'), w: '-6 W' },
  { id: 'mouth', who: t('Her mouth', 'Su boca'), what: t('as Mommy, holds 24 hours', 'en el papel de Mami, dura 24 horas'), w: '100 W' },
  { id: 'lamp', who: t('The lamp', 'La lámpara'), what: t('no comment', 'sin comentarios'), w: '60 W' },
  { id: 'watt', who: t('Watt', 'Watt'), what: t('nearly has a wing', 'ya casi tiene un ala'), w: '1 W' },
  { id: 'broom', who: t('The neighbor', 'El vecino'), what: t('broom, second verse', 'escoba, segunda estrofa'), w: '40 W' },
  { id: 'fridge', who: t('The fridge', 'El refrigerador'), what: t('lead vocals', 'voz principal'), w: '150 W' },
  { id: 'bus', who: t('The 9', 'El 9'), what: t('arriving', 'está llegando'), w: '9 W' },
  { id: 'moon', who: t('The moon', 'La luna'), what: t('waited', 'esperó'), w: '0 W', moon: true },
  { id: 'also', head: t('ALSO ON THIS BILL', 'TAMBIÉN EN ESTE RECIBO') },
  { id: 'pen', who: t('Game, rules, story', 'Juego, reglas, historia'), what: t('{studio}', '{studio}'), studio: true },
  { id: 'brush', who: t('Drawings and light', 'Dibujos y luz'), what: t('{studio}', '{studio}'), studio: true },
  { id: 'hum', who: t('Humming', 'Tarareos'), what: t('one tune, eight notes', 'una melodía, ocho notas') },
  { id: 'toast', who: t('Food', 'Comida'), what: t('toast. Described, not served', 'pan tostado. Contado, no servido') },
  { id: 'hole', who: t('Wardrobe', 'Vestuario'), what: t('has a hole in it. Not her', 'tiene un agujero. No fue ella') },
  { id: 'plug', who: t('Electricity', 'Electricidad'), what: t('your neighbor. He has not noticed', 'tu vecino. No se ha dado cuenta') },
  { id: 'wall', who: t('Card testing', 'Pruebas de cartas'), what: t('a wall', 'una pared') },
  { id: 'ai', text: t('Pictures, music, words and program were made with AI tools. Directed by a person.', 'Imágenes, música, textos y programa se hicieron con herramientas de IA. Dirigido por una persona.') },
  { id: 'letters', head: t('LETTERS AND INSTRUMENTS', 'LETRAS E INSTRUMENTOS') },
  { id: 'fonts', text: 'ZCOOL KuaiLe, ZCOOL QingKe HuangYou, Long Cang, Yusei Magic, Yomogi, RocknRoll One, Reggae One, New Rocker,' }, // Chinese and Japanese (tools/fonts.mjs), the last one is in the title. One sentence with the next line
  { id: 'fonts', text: t('Itim, Caveat Brush, Londrina Solid and Grenze Gotisch, used under the SIL Open Font License 1.1', 'Itim, Caveat Brush, Londrina Solid y Grenze Gotisch, usadas bajo la licencia SIL Open Font License 1.1') },
  { id: 'fonts', text: t('Played on VCSL and VSCO 2 CE by Versilian Studios, MuseScore General and FluidR3', 'Tocado con VCSL y VSCO 2 CE de Versilian Studios, MuseScore General y FluidR3') },
  { id: 'total', head: t('TOTAL', 'TOTAL'), w: '354 W' },
  { id: 'harm', text: t('No lamps were harmed. Several were kissed.', 'Ninguna lámpara salió lastimada. A varias las besaron.') },
  { id: 'thanks', text: t('Thank you for leaving a light on.', 'Gracias por dejar una luz encendida.') },
  { id: 'off', text: t('And for turning it off.', 'Y por apagarla.'), moon: true },
];
/** After KNOCK KNOCK the bill gets a correction. It is short, and the player is in it. */
export const CORRECTION: readonly Line[] = [
  { id: 'top', head: t('CORRECTION', 'CORRECCIÓN') },
  { id: 'sub', text: t('to your electricity bill', 'de tu recibo de luz') },
  { id: 'toast', who: t('Toast', 'Pan tostado'), what: t('eight slices, all described', 'ocho rebanadas, todas contadas') },
  { id: 'door', who: t('The door', 'La puerta'), what: t('used as a door', 'usada como puerta') },
  { id: 'umbrella', who: t('Umbrella', 'Paraguas'), what: t('still dripping', 'sigue goteando') },
  { id: 'lamp', who: t('The lamp', 'La lámpara'), what: t('off. Somebody came anyway', 'apagada. Alguien vino igual') },
  { id: 'moon', who: t('The moon', 'La luna'), what: t('says hello', 'manda saludos') },
  { id: 'you', who: t('{name}', '{name}'), what: t('in person', 'en persona') },
  { id: 'total', head: t('TOTAL', 'TOTAL'), w: '0 W' },
  { id: 'thanks', text: t('Thank you for opening the door.', 'Gracias por abrir la puerta.') },
];

/** WINNER: she has written the credits herself, in lipstick. The last line is never finished. */
export const FAKE = {
  title: t('THE END', 'FIN'),
  lines: [
    t('A game by LUMI', 'Un juego de LUMI'), t('Starring LUMI as MOMMY', 'Con LUMI en el papel de MAMI'), t('and, as the lamp, the LAMP', 'y, como la lámpara, la LÁMPARA'), t('Directed by MOMMY, from the table', 'Dirigido por MAMI, desde la mesa'), t('Wings: LUMI. All FOUR', 'Alas: LUMI. Las CUATRO'),
    t('Stunts: LUMI. It was ONE stunt', 'Acrobacias: LUMI. Fue UNA sola'), t('Singing: LUMI and a FRIDGE', 'Voces: LUMI y un REFRIGERADOR'), t('Lights: ON', 'Luces: ENCENDIDAS'), t('You were played by YOU. Mommy CRIED', 'En tu papel: TÚ. Mami LLORÓ'),
  ],
  last: t('No moths were SAD during the making of thi', 'Ninguna polilla estuvo TRISTE durante la realización de es'),
} as const;

/** The notice for an achievement. */
export const AWARD = t('Achievement', 'Logro');
