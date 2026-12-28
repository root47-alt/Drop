/** The page comes from inside the program: game://app/index.html is dist/index.html in the package. It gets nothing from anywhere else, and it goes nowhere else. */
const { net, protocol, session, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const program = require('./program.cjs');

const HOME = 'game://app/index.html';
const FILES = path.join(__dirname, '../../dist');
/** The game never talks to the internet, and with this it cannot. */
const RULES =
  "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; media-src 'self' data: blob:; base-uri 'none'; form-action 'none'";

/** Before Electron is ready: later nobody believes that game:// is as good as https://. */
function registerAddress() {
  protocol.registerSchemesAsPrivileged([
    { scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
  ]);
}

function servePage() {
  protocol.handle('game', serve);
  session.defaultSession.setPermissionRequestHandler((_page, _what, answer) => answer(false));
}

async function serve(request) {
  const url = new URL(request.url);
  const file = path.normalize(path.join(FILES, decodeURIComponent(url.pathname)));
  if (url.host !== 'app' || !file.startsWith(FILES + path.sep)) return nothing(403);
  try {
    const found = await net.fetch(pathToFileURL(file).href);
    const headers = new Headers(found.headers);
    headers.set('content-security-policy', RULES);
    return new Response(found.body, { status: found.status, headers });
  } catch {
    return nothing(404);
  }
}
const nothing = (status) => new Response('', { status });

/** A link opens in the player's browser. */
function stayInside(page) {
  page.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  page.on('will-navigate', (event) => {
    if (!isOurs(event.url)) event.preventDefault();
  });
}
const isOurs = (url) => !!url?.startsWith('game://app/');

function loadPage() {
  const address = process.argv.includes('--all-nights') ? `${HOME}?all` : HOME;
  void program.window.loadURL(address).catch(() => {}); // watch.cjs hears of it
}

module.exports = { isOurs, loadPage, registerAddress, servePage, stayInside };
