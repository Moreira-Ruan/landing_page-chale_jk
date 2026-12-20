import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface ProgressiveRevealProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  delayMs?: number;
  as?: 'div' | 'footer' | 'li';
}

/**
 * Melhoria progressiva compatível com SSG:
 * - No HTML pré-renderizado e na hidratação inicial, mantém opacity: 1 (zero opacity:0).
 * - Após hidratar no cliente, se o elemento ainda estiver abaixo da viewport e
 *   prefers-reduced-motion estiver desativado, aplica entrada suave ao entrar na tela.
 */
export const ProgressiveReveal: React.FC<ProgressiveRevealProps> = ({
  children,
  className = '',
  id,
  delayMs = 0,
  as = 'div',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const [revealState, setRevealState] = useState<'visible' | 'ready' | 'shown'>(
    'visible',
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || shouldReduceMotion || typeof IntersectionObserver === 'undefined') {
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
      { threshold: 0.05, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldReduceMotion]);

  const progressiveStyle: React.CSSProperties | undefined =
    revealState === 'ready'
      ? {
          opacity: 0,
          transform: 'translateY(12px)',
        }
      : revealState === 'shown'
        ? {
            opacity: 1,
            transform: 'translateY(0)',
            transition: `opacity 460ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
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
