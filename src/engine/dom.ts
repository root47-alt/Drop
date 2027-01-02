/** Everything on paper is HTML. This is the one way to make it: h('button.big#go', { onclick }, 'text', child). */
type Child = Node | string | number | null | undefined | false | Child[];
type Props = Record<string, unknown> & { style?: Partial<CSSStyleDeclaration> | string };

/** 'button.big#go' is a tag, and then classes and an id. */
const SELECTOR = /^([a-z0-9]*)((?:[.#][\w-]+)*)$/i;
const CLASS_OR_ID = /[.#][\w-]+/g;

export function h<K extends keyof HTMLElementTagNameMap>(
  selector: K,
  props?: Props | null,
  ...children: Child[]
): HTMLElementTagNameMap[K];
export function h(selector: string, props?: Props | null, ...children: Child[]): HTMLElement;
export function h(selector: string, props?: Props | null, ...children: Child[]): HTMLElement {
  const [, tag, names = ''] = SELECTOR.exec(selector) ?? [];
  const el = document.createElement(tag || 'div');
  for (const name of names.match(CLASS_OR_ID) ?? []) {
    if (name.startsWith('.')) el.classList.add(name.slice(1));
    else el.id = name.slice(1);
  }
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value != null && value !== false) setProp(el, name, value);
  }
  appendAll(el, children);
  return el;
}

function setProp(el: HTMLElement, name: string, value: unknown): void {
  if (name === 'style') setStyle(el, value as string | object);
  else if (name === 'class') el.classList.add(...String(value).split(/\s+/).filter(Boolean));
  else if (name.startsWith('on') && typeof value === 'function')
    el.addEventListener(name.slice(2), value as EventListener);
  else if (name === 'html') el.innerHTML = String(value);
  else if (name in el && name !== 'role' && !name.includes('-'))
    (el as unknown as Record<string, unknown>)[name] = value;
  else el.setAttribute(name, value === true ? '' : String(value));
}

function setStyle({ style }: HTMLElement, value: string | object): void {
  if (typeof value === 'string') {
    style.cssText = value;
    return;
  }
  for (const [name, one] of Object.entries(value)) {
    if (name.startsWith('--')) style.setProperty(name, String(one));
    else (style as unknown as Record<string, string>)[name] = String(one);
  }
}

/** Whatever is null, undefined or false is left out: so a condition can stand in the list of children. */
function appendAll(el: HTMLElement, children: Child[]): void {
  for (const child of children) {
    if (Array.isArray(child)) appendAll(el, child);
    else if (child != null && child !== false) el.append(typeof child === 'number' ? String(child) : child);
  }
}

export function clear(el: HTMLElement): void {
  while (el.firstChild) el.firstChild.remove();
}

export function show(el: HTMLElement, isShown: boolean): void {
  el.classList.toggle('off', !isShown);
}

/** An empty picture and the pen for it. */
export function newCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  return [canvas, canvas.getContext('2d')!];
}
