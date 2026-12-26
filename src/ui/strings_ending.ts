import { t } from '../content/t.ts';

/** Every word of the endings that the writers did not write: the picture on the wall, the credits, the sheet with the news, the notices. Paper is always true. */
export const E = {
  // ---- the picture on the wall
  no: t('Ending {n} of {m}', 'Final {n} de {m}'), fresh: t('NEW', 'NUEVO'), cont: t('Continue', 'Continuar'),
  save: t('Save picture', 'Guardar imagen'), saving: t('One moment', 'Un momento'), saved: t('Saved', 'Guardada'), failed: t('That did not work', 'No se pudo'),
  // ---- all the pictures
  wall: t('Endings', 'Finales'), of: t('{n} of {m}', '{n} de {m}'), missing: t('{n} are missing.', 'Faltan {n}.'), missing1: t('One is missing.', 'Falta uno.'), all: t('The wall is full.', 'La pared está llena.'),
  hint: t('Number {n}', 'Número {n}'), noHint: t('No more hints. She has moved in.', 'No quedan pistas. Ya se mudó aquí.'),
  // ---- in the scenes
  cut: t('And ANOTHER thing, lampy, your curt', 'Y OTRA cosa, lamparita, tus cort'), nine: t('Nine days later', 'Nueve días después'), haha: t('ha', 'ja'),
  id: t('IDENTITY CARD', 'CREDENCIAL'), idJob: t('visitor', 'visita'), label: t('CLOTHES MOTH', 'POLILLA DE LA ROPA'), trainee: t('TRAINEE', 'APRENDIZ'), thursday: t('THU', 'JUE'), shopName: t("WATT'S", 'WATT'), opposite: t('across the street', 'enfrente'),
  now: t('now', 'ahora'), nolights: t('@nolights', '@nolights'), noa: t('Noa', 'Noa'), you: t('you', 'tú'), guest: t('guest book', 'libro de visitas'),
  // ---- after WINNER: her credits break off, and the game asks
  after: t('The credits are over. The lights are still on.', 'Se acabaron los créditos. Las luces siguen encendidas.'), replay: t('Play the last night again', 'Jugar otra vez la última noche'), replaySub: t('She has not noticed yet.', 'Ella todavía no se da cuenta.'), enough: t('Enough for tonight', 'Por hoy ya'),
  // ---- the sheet with the news
  news: t('There is more of this', 'Hay más de esto'), newsSub: t('From now on, on the title screen:', 'Desde ahora, en la pantalla de inicio:'), ok: t('All right', 'Está bien'),
} as const;

/** What is new after the first week. The names are the ones on the title screen. */
export const NEWS = [
  { icon: 'album', name: t('Album', 'Álbum'), text: t('Endings, Truths, and every mouth you drew.', 'Finales, Verdades y todas las bocas que dibujaste.') },
  { icon: 'moth', name: t('Again, but she remembers', 'Otra vez, pero se acuerda'), text: t('A new week. She has practised.', 'Una semana nueva. Ella practicó.') },
  { icon: 'moon', name: t('Nights', 'Noches'), text: t('Start again from any night you have reached.', 'Empieza otra vez desde cualquier noche que hayas alcanzado.') },
  { icon: 'bulb', name: t('Insomnia', 'Insomnio'), text: t('Nights without an end. The house rules pile up.', 'Noches sin final. Las reglas de la casa se acumulan.') },
] as const;

/** The real credits, set like an electricity bill. `who` is what the bill charges for, `what` what it cost. `moon` shows only after somebody has put the last light out. */
export interface Line { head?: ReturnType<typeof t>; who?: ReturnType<typeof t>; what?: ReturnType<typeof t>; text?: ReturnType<typeof t>; moon?: boolean }
export const CREDITS: readonly Line[] = [
  { head: t('ELECTRICITY BILL', 'RECIBO DE LUZ') },
  { text: t('for one week, always at 3:04', 'por una semana, siempre a las 3:04') },
  { who: t('Lumi', 'Lumi'), what: t('as herself, mostly', 'como ella misma, casi siempre') },
  { who: t('Her mouth', 'Su boca'), what: t('lipstick, holds 24 hours', 'labial, dura 24 horas') },
  { who: t('The lamp', 'La lámpara'), what: t('no comment', 'sin comentarios') },
  { who: t('Noa', 'Noa'), what: t('still typing', 'sigue escribiendo') },
  { who: t('Watt', 'Watt'), what: t('nearly has a wing', 'ya casi tiene un ala') },
  { who: t('The neighbour', 'El vecino'), what: t('broom, second verse', 'escoba, segunda estrofa') },
  { who: t('The fridge', 'El refrigerador'), what: t('lead vocals', 'voz principal') },
  { who: t('The 9', 'El 9'), what: t('arriving', 'está llegando') },
  { who: t('The moon', 'La luna'), what: t('waited', 'esperó'), moon: true },
  { head: t('ALSO ON THIS BILL', 'TAMBIÉN EN ESTE RECIBO') },
  { who: t('Game, rules, story', 'Juego, reglas, historia'), what: t('{studio}', '{studio}') },
  { who: t('Drawings and light', 'Dibujos y luz'), what: t('{studio}', '{studio}') },
  { who: t('Humming', 'Tarareos'), what: t('one tune, eight notes', 'una melodía, ocho notas') },
  { who: t('Food', 'Comida'), what: t('toast. Described, not served', 'pan tostado. Contado, no servido') },
  { who: t('Wardrobe', 'Vestuario'), what: t('has a hole in it. Not her', 'tiene un agujero. No fue ella') },
  { who: t('Electricity', 'Electricidad'), what: t('your neighbour. He has not noticed', 'tu vecino. No se ha dado cuenta') },
  { who: t('Card testing', 'Pruebas de cartas'), what: t('a wall', 'una pared') },
  { text: t('Made with the help of generative AI for pictures, sound and text, directed and edited by hand.', 'Hecho con ayuda de IA generativa para imágenes, sonido y texto, dirigido y editado a mano.') },
  { head: t('LETTERS', 'LETRAS') },
  { text: t('Itim, Caveat Brush, Londrina Solid and Grenze Gotisch, used under the SIL Open Font License 1.1', 'Itim, Caveat Brush, Londrina Solid y Grenze Gotisch, usadas bajo la licencia SIL Open Font License 1.1') },
  { head: t('TOTAL', 'TOTAL') },
  { text: t('No lamps were harmed. Several were kissed.', 'Ninguna lámpara salió lastimada. A varias las besaron.') },
  { text: t('Thank you for leaving a light on.', 'Gracias por dejar una luz encendida.') },
  { text: t('And for turning it off.', 'Y por apagarla.'), moon: true },
];

/** WINNER: she has written the credits herself, in lipstick. The last line is never finished. */
export const FAKE = {
  title: t('THE END', 'FIN'),
  lines: [
    t('A game by LUMI', 'Un juego de LUMI'), t('Starring LUMI', 'Con LUMI'), t('and, as the lamp, the LAMP', 'y, como la lámpara, la LÁMPARA'), t('Directed by LUMI, from the table', 'Dirigido por LUMI, desde la mesa'), t('Wings: LUMI. All FOUR', 'Alas: LUMI. Las CUATRO'),
    t('Stunts: LUMI. It was ONE stunt', 'Acrobacias: LUMI. Fue UNA sola'), t('Singing: LUMI and a FRIDGE', 'Voces: LUMI y un REFRIGERADOR'), t('Lights: ON', 'Luces: ENCENDIDAS'), t('You were played by YOU. Quite well', 'En tu papel: TÚ. Bastante bien'),
  ],
  last: t('No moths were SAD during the making of thi', 'Ninguna polilla estuvo TRISTE durante la realización de es'),
} as const;

/** The notice for an achievement. */
export const AWARD = t('Achievement', 'Logro');
