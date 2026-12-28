/** Tiny DOM helper: h('button.big#go', { onclick }, 'text', child). */
type Child = Node | string | number | null | undefined | false | Child[];
type Props = Record<string, unknown> & { style?: Partial<CSSStyleDeclaration> | string };

export function h<K extends keyof HTMLElementTagNameMap>(sel: K, props?: Props | null, ...kids: Child[]): HTMLElementTagNameMap[K];
export function h(sel: string, props?: Props | null, ...kids: Child[]): HTMLElement;
export function h(sel: string, props?: Props | null, ...kids: Child[]): HTMLElement {
  const m = /^([a-z0-9]*)((?:[.#][\w-]+)*)$/i.exec(sel); const el = document.createElement(m?.[1] || 'div');
  for (const p of m?.[2].match(/[.#][\w-]+/g) ?? []) { if (p[0] === '.') el.classList.add(p.slice(1)); else el.id = p.slice(1); }
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'style') { if (typeof v === 'string') el.style.cssText = v; else for (const [a, b] of Object.entries(v as object)) { if (a.startsWith('--')) el.style.setProperty(a, String(b)); else (el.style as unknown as Record<string, string>)[a] = String(b); } }
    else if (k === 'class') el.classList.add(...String(v).split(/\s+/).filter(Boolean));
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'html') el.innerHTML = String(v);
    else if (k in el && k !== 'role' && !k.includes('-')) (el as unknown as Record<string, unknown>)[k] = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  put(el, kids); return el;
}
function put(el: HTMLElement, kids: Child[]): void { for (const c of kids) { if (Array.isArray(c)) put(el, c); else if (c != null && c !== false) el.append(typeof c === 'number' ? String(c) : c); } }
export const clear = (el: HTMLElement): void => { while (el.firstChild) el.firstChild.remove(); };
export const show = (el: HTMLElement, on: boolean): void => { el.classList.toggle('off', !on); };

/** An empty picture and the pen for it. */
export function newCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  return [canvas, canvas.getContext('2d')!];
}
