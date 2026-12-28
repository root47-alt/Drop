/** Words for the moments when there is no page that could say them. A message waits until the player has pressed OK. */
const { app, dialog } = require('electron');
const { game } = require('../edition.cjs');
const steam = require('../steam.cjs');
const { at, root } = require('./folders.cjs');

const WORDS = {
  /** It never got to its first picture. */
  start: {
    en: 'The game could not start.',
    es: 'El juego no pudo arrancar.',
    pt: 'O jogo não conseguiu iniciar.',
    zh: '游戏无法启动。',
    ja: 'ゲームを起動できませんでした。',
  },
  /** The same, and the reason is known. */
  card: {
    en: 'The game could not start: this computer gives it no 3D picture. A new driver for the graphics card often helps.',
    es: 'El juego no pudo arrancar: esta computadora no le da imagen en 3D. Suele ayudar un controlador nuevo para la tarjeta gráfica.',
    pt: 'O jogo não conseguiu iniciar: este computador não oferece imagem 3D. Um driver novo para a placa de vídeo costuma ajudar.',
    zh: '游戏无法启动：这台电脑无法显示3D画面。更新显卡驱动程序通常会有帮助。',
    ja: 'ゲームを起動できませんでした。このコンピューターでは3D画面を表示できません。グラフィックドライバーを更新すると直ることがあります。',
  },
  /** It went down in the middle of the game. */
  stop: {
    en: 'The game stopped working. Your last save is safe.',
    es: 'El juego dejó de funcionar. Tu última partida guardada está a salvo.',
    pt: 'O jogo parou de funcionar. O que foi salvo por último não se perdeu.',
    zh: '游戏停止运行了。上次的存档没有丢失。',
    ja: 'ゲームが動作を停止しました。最後のセーブデータは無事です。',
  },
  save: {
    en: 'Your progress could not be saved. Is the disk full?',
    es: 'No se pudo guardar tu progreso. ¿Estará lleno el disco?',
    pt: 'Não foi possível salvar o seu progresso. Será que o disco está cheio?',
    zh: '无法保存进度。磁盘是不是满了？',
    ja: '進行状況を保存できませんでした。ディスクの空き容量を確認してください。',
  },
  read: {
    en: 'Your saved game is there, but the computer will not open it right now. Another program may be holding it. Please try again in a moment.',
    es: 'Tu partida guardada está ahí, pero ahora mismo no se puede abrir. Puede que otro programa la esté usando. Inténtalo de nuevo en un momento.',
    pt: 'O seu progresso salvo está lá, mas agora não dá para abrir. Talvez outro programa esteja usando o arquivo. Tente de novo daqui a pouco.',
    zh: '存档还在，但现在无法打开，可能正被其他程序占用。请稍后再试。',
    ja: 'セーブデータは残っていますが、今は開けません。ほかのプログラムが使用中かもしれません。少し待ってから、もう一度お試しください。',
  },
  /** The name of the folder follows. */
  folder: {
    en: 'The game is not allowed to write into this folder, so it could not save anything:',
    es: 'El juego no tiene permiso para escribir en esta carpeta, así que no podría guardar nada:',
    pt: 'O jogo não tem permissão para gravar nesta pasta, então não conseguiria salvar nada:',
    zh: '游戏无法写入这个文件夹，因此无法保存进度：',
    ja: 'このフォルダーに書き込めないため、進行状況を保存できません：',
  },
  /** Behind all the others: the name of the log follows. */
  log: {
    en: 'What happened is written down here:',
    es: 'Lo que pasó está anotado aquí:',
    pt: 'O que aconteceu está anotado aqui:',
    zh: '发生的情况记录在这里：',
    ja: '何が起きたかは、このファイルに記録されています：',
  },
};

/** `what` is one of the words above. */
exports.tell = (what) => {
  const l = language();
  const where = what === 'folder' ? root : `${WORDS.log[l]}\n${at('game.log')}`;
  dialog.showErrorBox(game, `${WORDS[what][l]}\n\n${where}`);
};

/** Steam has its own words for the languages ("latam", "schinese"), a computer says "es-MX" or "zh-CN". */
const MEANS = {
  es: /^(es|spanish|latam)/i,
  pt: /^(pt|portuguese|brazilian)/i,
  zh: /^(zh|[st]chinese)/i,
  ja: /^ja/i,
};
/** Steam's language, else the one of the computer. */
function language() {
  const word = steam.info().language || app.getLocale() || app.getPreferredSystemLanguages()[0] || '';
  return Object.keys(MEANS).find((l) => MEANS[l].test(word)) ?? 'en';
}
