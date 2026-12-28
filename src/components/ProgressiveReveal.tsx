import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  MOTION_EASE_CSS,
  MOTION_TIMING,
  MOTION_VIEWPORT,
} from '../config/motion';

interface ProgressiveRevealProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delayMs?: number;
  durationMs?: number;
  distancePx?: number;
  initialScale?: number;
  as?: 'div' | 'footer' | 'li';
}

/**
 * Melhoria progressiva compatível com SSG:
 * - No HTML pré-renderizado e na hidratação inicial, mantém opacity: 1 (zero opacity:0).
 * - Após hidratar no cliente, se o elemento ainda estiver abaixo da viewport e
 *   prefers-reduced-motion estiver desativado, aplica entrada suave uma única vez.
 */
export const ProgressiveReveal: React.FC<ProgressiveRevealProps> = ({
  children,
  className = '',
  id,
  delayMs = 0,
  durationMs = MOTION_TIMING.revealMs,
  distancePx = 18,
  initialScale = 1,
  as = 'div',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const [revealState, setRevealState] = useState<'visible' | 'ready' | 'shown'>(
    'visible',
  );

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      shouldReduceMotion ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    // Só prepara animação para elementos que ainda estão abaixo da dobra
    if (rect.top <= window.innerHeight * 0.95) {
      return;
    }

    setRevealState('ready');

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealState('shown');
          observer.disconnect();
        }
      },
      {
        threshold: MOTION_VIEWPORT.threshold,
        rootMargin: MOTION_VIEWPORT.rootMargin,
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldReduceMotion]);

  const hasScale = initialScale !== 1;
  const progressiveStyle: React.CSSProperties | undefined =
    revealState === 'ready'
      ? {
          opacity: 0,
          transform: hasScale
            ? `translateY(${distancePx}px) scale(${initialScale})`
            : `translateY(${distancePx}px)`,
        }
      : revealState === 'shown'
        ? {
            opacity: 1,
            transform: hasScale ? 'translateY(0) scale(1)' : 'translateY(0)',
            transition: `opacity ${durationMs}ms ${MOTION_EASE_CSS} ${delayMs}ms, transform ${durationMs}ms ${MOTION_EASE_CSS} ${delayMs}ms`,
          }
        : undefined;

  const Tag = as;

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      id={id}
      className={className}
      style={progressiveStyle}
    >
      {children}
    </Tag>
  );
};
