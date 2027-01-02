/** The options page. */
import { t } from './t.ts';

export const OPTIONS = {
  // ---- how loud
  everything: t('Everything', 'Todo'),
  music: t('Music', 'Música'),
  sounds: t('Sounds', 'Sonidos'),
  herVoice: t('Her voice', 'Su voz'),
  room: t('The room', 'El cuarto'),
  /** Her note below: while one can hear her, and when somebody has turned her voice off. */
  leaveMyVoiceOn: t('please leave my voice on', 'no me bajes la voz'),
  iHeardThat: t('i heard that', 'eso lo oí'),

  // ---- how fast
  language: t('Language', 'Idioma'),
  textSpeed: t('Text speed', 'Texto'),
  slow: t('slow', 'lento'),
  normal: t('normal', 'normal'),
  fast: t('fast', 'rápido'),
  atOnce: t('at once', 'ya'),
  sample: t('She speaks at this speed.', 'Ella habla a esta velocidad.'),
  /** Beside the key that hurries everything along while it is held. */
  hurry: t('Hold it down and she hurries.', 'Déjalo presionado y se apura.'),

  // ---- the five switches
  flashes: t('Flashes', 'Destellos'),
  shake: t('Screen shake', 'Sacudidas de pantalla'),
  goesOnByItself: t('Text goes on by itself', 'El texto avanza solo'),
  fullScreen: t('Full screen', 'Pantalla completa'),
  /** Off: she just comes in and deals, says nothing in her sleep, and after a run one sees the bill at once. */
  scenes: t('Story scenes', 'Escenas de historia'),

  // ---- the save file goes away, after two questions
  erase: t('Erase everything', 'Borrar todo'),
  eraseAll: t(
    'Erase every night, every ending and every mouth?',
    '¿Borrar todas las noches, los finales y las bocas?',
  ),
  eraseYes: t('Erase', 'Borrar'),
  eraseReally: t('She will not know you.\nErase it all?', 'Ella no te va a reconocer.\n¿Borrar todo?'),
  eraseReallyYes: t('Yes, all of it', 'Sí, todo'),
  keep: t('Keep it', 'Conservar'),
};
