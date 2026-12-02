import { type CSSProperties, useEffect, useId, useRef } from 'react';

import styles from './home-page.module.scss';

function weavePath(index: number, phase = 0) {
  return [
    `M ${-380 + index * 21} -120`,
    `C ${-170 + index * 18 + phase * 80} ${250 + phase * 150}`,
    `${1360 - index * 19 - phase * 110} ${90 + phase * 95}`,
    `${1150 - index * 12 - phase * 90} ${575 - phase * 65}`,
    `S ${290 + index * 16 + phase * 140} ${960 + phase * 45} ${1020 + index * 15} 1120`,
  ].join(' ');
}

const weaveLines = Array.from({ length: 62 }, (_, index) => ({
  path: weavePath(index),
  style: {
    '--weave-end': `path("${weavePath(index, 1)}")`,
  } as CSSProperties,
}));

const fieldRadius = 320;
const hoverScale = 42;

function createDisplacementField() {
  const canvas = document.createElement('canvas');
  const size = 512;
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return '';

  const field = context.createImageData(size, size);
  for (let row = 0; row < size; row += 1) {
    const y = (row + 0.5) * (2 / size) - 1;
    for (let column = 0; column < size; column += 1) {
      const x = (column + 0.5) * (2 / size) - 1;
      const distanceSquared = x * x + y * y;
      if (distanceSquared >= 1) continue;

      const falloff = 430 * (1 - distanceSquared) ** 2;
      const pixel = (row * size + column) * 4;
      field.data[pixel] = 128 + x * falloff;
      field.data[pixel + 1] = 128 + y * falloff;
      field.data[pixel + 3] = 255;
    }
  }

  context.putImageData(field, 0, 0);
  return canvas.toDataURL();
}

export function HomeBackground() {
  const filterId = `home-weave-${useId()}`;
  const gradientId = `${filterId}-color`;
  const svgRef = useRef<SVGSVGElement>(null);
  const fieldRef = useRef<SVGFEImageElement>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement>(null);
  const linesRef = useRef<SVGGElement>(null);
  const gradientRef = useRef<SVGRadialGradientElement>(null);
  const highlightRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const page = svg?.parentElement;
    const field = fieldRef.current;
    const displacement = displacementRef.current;
    const lines = linesRef.current;
    const gradient = gradientRef.current;
    const highlight = highlightRef.current;

    if (
      !svg ||
      !page ||
      !field ||
      !displacement ||
      !lines ||
      !gradient ||
      !highlight
    )
      return;

    const image = createDisplacementField();
    if (image) field.setAttribute('href', image);

    const root = document.documentElement;
    const mouseHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    let target: DOMPoint | null = null;
    let position: DOMPoint | null = null;
    let scale = 0;
    let hovering = false;
    let frame = 0;
    let previousTime = 0;

    const reset = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      target = null;
      position = null;
      scale = 0;
      hovering = false;
      lines.removeAttribute('filter');
      highlight.setAttribute('opacity', '0');
    };

    const animate = (time: number) => {
      frame = 0;
      if (!position || !target) return;

      const elapsed = previousTime ? Math.min(time - previousTime, 50) : 16;
      previousTime = time;
      const follow = 1 - Math.exp(-elapsed / 110);
      const ease = 1 - Math.exp(-elapsed / (hovering ? 130 : 160));
      const targetScale = hovering ? hoverScale : 0;

      position.x += (target.x - position.x) * follow;
      position.y += (target.y - position.y) * follow;
      scale += (targetScale - scale) * ease;

      field.setAttribute('x', (position.x - fieldRadius).toFixed(2));
      field.setAttribute('y', (position.y - fieldRadius).toFixed(2));
      displacement.setAttribute('scale', scale.toFixed(3));
      gradient.setAttribute('cx', position.x.toFixed(2));
      gradient.setAttribute('cy', position.y.toFixed(2));
      highlight.setAttribute(
        'opacity',
        ((scale / hoverScale) * 0.25).toFixed(3),
      );

      if (image && scale > 0.05) {
        lines.setAttribute('filter', `url(#${filterId})`);
      } else {
        lines.removeAttribute('filter');
      }

      if (
        Math.abs(targetScale - scale) > 0.05 ||
        Math.hypot(target.x - position.x, target.y - position.y) > 0.05
      ) {
        frame = window.requestAnimationFrame(animate);
      } else {
        previousTime = 0;
        if (!hovering) highlight.setAttribute('opacity', '0');
      }
    };

    const move = (event: PointerEvent) => {
      if (
        event.pointerType !== 'mouse' ||
        root.dataset.homeMotion !== 'true' ||
        !mouseHover.matches
      )
        return;
      const transform = svg.getScreenCTM();
      if (!transform) return;

      target = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        transform.inverse(),
      );
      position ??= new DOMPoint(target.x, target.y);
      hovering = true;
      if (!frame) frame = window.requestAnimationFrame(animate);
    };

    const leave = () => {
      hovering = false;
      if (position && !frame) frame = window.requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(([entry]) => {
      svg.classList.toggle(
        styles['home-page__background--paused'],
        !entry.isIntersecting,
      );
      if (!entry.isIntersecting) reset();
    });
    observer.observe(svg);

    page.addEventListener('pointermove', move, { passive: true });
    page.addEventListener('pointerleave', leave);
    page.addEventListener('pointercancel', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('resize', reset);
    window.addEventListener('scroll', reset, true);
    const motionObserver = new MutationObserver(() => {
      if (root.dataset.homeMotion !== 'true') reset();
    });
    motionObserver.observe(root, {
      attributes: true,
      attributeFilter: ['data-home-motion'],
    });
    mouseHover.addEventListener('change', reset);

    return () => {
      reset();
      observer.disconnect();
      page.removeEventListener('pointermove', move);
      page.removeEventListener('pointerleave', leave);
      page.removeEventListener('pointercancel', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('resize', reset);
      window.removeEventListener('scroll', reset, true);
      motionObserver.disconnect();
      mouseHover.removeEventListener('change', reset);
    };
  }, [filterId]);

  const paths = weaveLines.map(({ path, style }) => (
    <path
      key={path}
      className={styles['home-page__background-line']}
      d={path}
      style={style}
    />
  ));

  return (
    <svg
      ref={svgRef}
      className={styles['home-page__background']}
      viewBox="0 0 1440 1000"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <defs className={styles['home-page__background-definitions']}>
        <radialGradient
          className={styles['home-page__background-gradient']}
          id={gradientId}
          ref={gradientRef}
          gradientUnits="userSpaceOnUse"
          r="220"
        >
          <stop className={styles['home-page__background-glow']} offset="0" />
          <stop
            className={styles['home-page__background-glow']}
            offset="1"
            stopOpacity="0"
          />
        </radialGradient>
        <filter
          className={styles['home-page__background-filter']}
          id={filterId}
          x="-80"
          y="-80"
          width="1600"
          height="1160"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood
            className={styles['home-page__background-neutral']}
            floodColor="rgb(50%, 50%, 50%)"
            result="neutral"
          />
          <feImage
            className={styles['home-page__background-field']}
            ref={fieldRef}
            width={fieldRadius * 2}
            height={fieldRadius * 2}
            result="pull"
          />
          <feComposite
            className={styles['home-page__background-composite']}
            in="pull"
            in2="neutral"
            operator="over"
            result="field"
          />
          <feDisplacementMap
            className={styles['home-page__background-displacement']}
            ref={displacementRef}
            in="SourceGraphic"
            in2="field"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <g className={styles['home-page__background-lines']} ref={linesRef}>
        <g className={styles['home-page__background-base']}>{paths}</g>
        <g
          className={styles['home-page__background-highlight']}
          ref={highlightRef}
          stroke={`url(#${gradientId})`}
          opacity="0"
        >
          {paths}
        </g>
      </g>
    </svg>
  );
}
