import { h } from '../engine/dom.ts';
import type { T } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import { M } from './strings_menu.ts';

/** Hands a picture to the player: the share sheet on a phone, a folder of the game among the pictures in the desktop program, the downloads in a browser. Says where it is, or null if nothing was kept. */
async function hand(g: Game, b: Blob, name: string): Promise<T | null> {
  if (g.robot || g.q.has('monkey')) return M.inDown; const shell = window.shell; if (shell?.savePicture) return (await shell.savePicture(name, new Uint8Array(await b.arrayBuffer()))) ? M.inPics : null;
  const f = new File([b], name, { type: 'image/png' }); if (g.input.mode === 'touch' && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return M.saved1; } catch (e) { if ((e as Error).name === 'AbortError') return null; } }
  const a = h('a', { href: URL.createObjectURL(b), download: name }) as HTMLAnchorElement; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); return M.inDown;
}
/** What a press on "Save picture" does, for the poster of an ending and for the album. `say` writes on the button: the words, and below them where the picture is. In the desktop program the next press opens that folder. */
export function keeper(g: Game, name: string, make: () => Promise<Blob | null>, say: (t: T, sub?: T) => void): () => void {
  let busy = false, there = false; return () => {
    if (busy) return; if (there && window.shell?.openPictures) { g.snd.sfx('ui_ok'); window.shell.openPictures(); return; } busy = true; say(M.saving); g.snd.sfx('ui_ok');
    void make().catch(() => null).then((b) => (b ? hand(g, b, name) : null)).catch(() => null).then((where) => { busy = false; there = !!where; if (where) { g.snd.sfx('t_photo'); say(window.shell?.openPictures ? M.openPics : M.saved1, where === M.saved1 ? undefined : where); } else { g.snd.sfx('ui_deny'); say(M.failed); setTimeout(() => { if (!busy && !there) say(M.save); }, 2600); } });
  };
}
