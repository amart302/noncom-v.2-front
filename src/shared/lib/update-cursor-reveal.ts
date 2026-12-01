import type { PointerEvent } from 'react';

export function updateCursorReveal(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;

  const element = event.currentTarget;
  const bounds = element.getBoundingClientRect();
  element.style.setProperty('--reveal-x', `${event.clientX - bounds.left}px`);
  element.style.setProperty('--reveal-y', `${event.clientY - bounds.top}px`);
}
