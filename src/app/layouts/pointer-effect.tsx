import { useEffect, useRef } from 'react';

import styles from './pointer-effect.module.scss';

export function PointerEffect() {
  const dotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    const layout = dot?.parentElement;

    if (!dot || !ring || !layout) return;

    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    let visible = false;
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let overControl = false;

    const shouldAnimate = () =>
      root.dataset.homeMotion === 'true' && !reducedMotion.matches;

    const hide = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      visible = false;
      delete layout.dataset.customPointer;
    };

    const animate = () => {
      frame = 0;
      const animated = shouldAnimate();
      const follow = animated ? 0.23 : 1;
      const dx = (targetX - x) * follow;
      const dy = (targetY - y) * follow;
      x += dx;
      y += dy;

      const stretch = animated
        ? 1 + Math.min(Math.hypot(dx, dy) / 180, 0.16)
        : 1;
      const angle = animated ? Math.atan2(dy, dx) : 0;
      const size = animated && overControl ? 70 : 54;
      ring.style.width = `${size}px`;
      ring.style.height = `${size}px`;
      ring.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}rad) scale(${stretch}, ${1 / stretch})`;

      if (animated && Math.hypot(targetX - x, targetY - y) > 0.15) {
        frame = window.requestAnimationFrame(animate);
      }
    };

    const move = (event: PointerEvent) => {
      const target = event.target;
      if (
        root.dataset.cursorEffect !== 'true' ||
        !mouse.matches ||
        event.pointerType !== 'mouse' ||
        !(target instanceof Element) ||
        target.closest(
          'input, textarea, select, dialog, [contenteditable], :disabled',
        )
      ) {
        hide();
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;
      overControl = Boolean(target.closest('a, button, summary, h1, h2, h3'));
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

      if (!visible) {
        x = targetX;
        y = targetY;
        animate();
        visible = true;
        layout.dataset.customPointer = 'true';
        return;
      }

      if (!shouldAnimate()) {
        window.cancelAnimationFrame(frame);
        animate();
      } else if (!frame) {
        frame = window.requestAnimationFrame(animate);
      }
    };

    const toggleObserver = new MutationObserver(() => {
      if (root.dataset.cursorEffect !== 'true') {
        hide();
      } else if (visible && !shouldAnimate()) {
        window.cancelAnimationFrame(frame);
        animate();
      }
    });
    toggleObserver.observe(root, {
      attributes: true,
      attributeFilter: ['data-cursor-effect', 'data-home-motion'],
    });

    layout.addEventListener('pointermove', move, { passive: true });
    layout.addEventListener('pointerleave', hide);
    layout.addEventListener('pointercancel', hide);
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', hide);
    mouse.addEventListener('change', hide);

    return () => {
      hide();
      layout.removeEventListener('pointermove', move);
      layout.removeEventListener('pointerleave', hide);
      layout.removeEventListener('pointercancel', hide);
      window.removeEventListener('blur', hide);
      toggleObserver.disconnect();
      document.removeEventListener('visibilitychange', hide);
      mouse.removeEventListener('change', hide);
    };
  }, []);

  return (
    <>
      <span
        ref={dotRef}
        className={styles['pointer-effect__dot']}
        aria-hidden="true"
      />
      <span
        ref={ringRef}
        className={styles['pointer-effect__ring']}
        aria-hidden="true"
      />
    </>
  );
}
