// Looks for text that is cut off, too small, off the screen, hanging over its button or lying on other text. Used by tour.mjs and walk.mjs; runs inside the page.
export function audit(min = 27.5) {
  const st = window.game.stage, c = st.canvas.getBoundingClientRect(), k = c.width / 1920, out = [], all = []; const css = new Map(); const cs = (e) => { let s = css.get(e); if (!s) css.set(e, (s = getComputedStyle(e))); return s; };
  const force = document.createElement('style'); force.textContent = '* { pointer-events: auto !important }'; document.head.append(force);
  const solid = (e) => { const s = cs(e); if (e instanceof SVGElement && e.tagName !== 'svg') return s.fill !== 'none' && !/, 0(\.\d+)?\)$/.test(s.fill) && +s.fillOpacity > 0.7 && +s.opacity > 0.7; if (e.tagName === 'IMG') return true; const m = /rgba?\(([^)]+)\)/.exec(s.backgroundColor), a = m ? (m[1].split(',')[3] ?? 1) : 0; return +a > 0.8; };
  const seen = (e) => { let o = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = cs(x); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const list = []; while (w.nextNode()) list.push(w.currentNode);
  for (const n of list) {
    const t = n.data.replace(/\s+/g, ' ').trim(); if (!t || !/[\p{L}\p{N}]/u.test(t)) continue; const e = n.parentElement; if (!e || e.closest('script, style, noscript, title') || seen(e) < 0.3) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    // scrolled away inside a list: not on the screen at all
    let away = false, cut = 0; for (let x = e; x && x !== document.body; x = x.parentElement) { const s = cs(x); if (s.overflowX === 'visible' && s.overflowY === 'visible') continue; const q = x.getBoundingClientRect(); if (b.right < q.left + 4 || b.left > q.right - 4 || b.bottom < q.top + 4 || b.top > q.bottom - 4) { away = true; break; } if (x.dataset.scroll !== undefined || x.closest('[data-scroll]')) { cut = Math.max(cut, (q.left - b.left) / k, (b.right - q.right) / k); continue; } cut = Math.max(cut, (q.left - b.left) / k, (b.right - q.right) / k, (q.top - b.top) / k - 6, (b.bottom - q.bottom) / k - 6); } if (away) continue;
    const mid = [Math.min(innerWidth - 1, Math.max(0, (b.left + b.right) / 2)), Math.min(innerHeight - 1, Math.max(0, (b.top + b.bottom) / 2))]; let hidden = false; for (const x of document.elementsFromPoint(...mid)) { if (x === e || e.contains(x) || x.contains(e)) break; if (solid(x)) { hidden = true; break; } } if (hidden) continue;
    const box = { t: t.slice(0, 60), e, x0: (b.left - c.left) / k, x1: (b.right - c.left) / k, y0: (b.top - c.top) / k, y1: (b.bottom - c.top) / k }; all.push(box);
    let f = parseFloat(cs(e).fontSize); if (e.offsetWidth) f *= Math.min(1.6, Math.max(e.getBoundingClientRect().width / e.offsetWidth, e.getBoundingClientRect().height / e.offsetHeight) / k); else if (e instanceof SVGElement && e.getScreenCTM) { const m = e.getScreenCTM(); if (m) f *= Math.hypot(m.a, m.b) / k; }
    const say = (why, v = '') => out.push(`${why}${v ? ` ${v}` : ''}: "${box.t}" <${e.className?.baseVal ?? e.className ?? e.tagName}>`);
    if (f < min) say('small', f.toFixed(0)); if (cut > 3) say('cut', cut.toFixed(0)); if (box.x0 < -3 || box.x1 > 1923 || box.y0 < -3 || box.y1 > 1083) say('off screen');
    const holder = e.closest('button, .choice'); if (holder) { const q = holder.getBoundingClientRect(), d = Math.max(q.left - b.left, b.right - q.right, q.top - b.top - 4 * k, b.bottom - q.bottom - 4 * k) / k; if (d > 5) say('over its button', d.toFixed(0)); }
  }
  force.remove();
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e) || (a.e.parentElement === b.e.parentElement && (cs(a.e).display === 'inline' || (a.t.length < 3 && b.t.length < 3)))) continue; const ink = (q) => 0.24 * Math.min(q.y1 - q.y0, 60); const w2 = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1 - ink(a), b.y1 - ink(b)) - Math.max(a.y0 + ink(a), b.y0 + ink(b)); /* letters fill only the middle of their line */ if (w2 <= 3 || h <= 3) continue; const s = (w2 * h) / Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)); if (s > 0.14) out.push(`on top of each other ${(s * 100).toFixed(0)}%: "${a.t.slice(0, 34)}" and "${b.t.slice(0, 34)}"`); }
  return [...new Set(out)];
}
