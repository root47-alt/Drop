/** Left and right belong to this element as long as it is chosen: see `data-lr` in nav.ts. */
export function onLeftRight(element: HTMLElement, press: (step: 1 | -1) => void): void {
  element.dataset.lr = '';
  element.addEventListener('lr', (event) => press((event as CustomEvent<1 | -1>).detail));
}
