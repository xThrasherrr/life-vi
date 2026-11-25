// Replays a CSS animation class on an element each time a number goes up: the bell shake, the siren stars, a bar flash.
import type { Attachment } from 'svelte/attachments';

export function restart(node: Element, cls: string): void {
  node.classList.remove(cls);
  void (node as HTMLElement).offsetWidth; // force a reflow so the animation starts over
  node.classList.add(cls);
}

// Make one per element: `const ring = onRise('ring')`, then `{@attach ring(count)}`. The first value never plays.
export function onRise(cls: string) {
  let prev: number | null = null;
  return (value: number): Attachment<HTMLElement> => (node) => {
    if (prev !== null && value > prev) restart(node, cls);
    prev = value;
  };
}
