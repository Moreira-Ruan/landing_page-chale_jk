import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Info, X } from 'lucide-react';
import {
  ACCESSIBILITY_INFO,
  AMENITY_CATEGORY_LABELS,
  MODAL_AMENITY_CATEGORY_ORDER,
  getAmenitiesByCategory,
} from '../data/amenities';
import { AmenityIcon } from './AmenityIcon';

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface AmenitiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

function useIsMobileModal(breakpointPx = 640): boolean {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < breakpointPx;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpointPx]);

  return isMobile;
}

export const AmenitiesModal: React.FC<AmenitiesModalProps> = ({
  isOpen,
  onClose,
  returnFocusRef,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobileModal(640);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  const groupedAmenities = getAmenitiesByCategory(true);
  const visibleCategories = MODAL_AMENITY_CATEGORY_ORDER.filter(
    (cat) => groupedAmenities[cat].length > 0,
  );

  // Bloqueio de rolagem da página + restauração de foco ao fechar
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });

      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      window.requestAnimationFrame(() => {
        returnFocusRef.current?.focus();
      });
    }
  }, [isOpen, returnFocusRef]);

  // Escape + Focus Trap dentro do modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const desktopVariants = {
    initial: shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98, y: 10 },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0 : 0.28, ease: MODAL_EASE },
    },
    exit: shouldReduceMotion
      ? { opacity: 0, transition: { duration: 0 } }
      : {
          opacity: 0,
          scale: 0.985,
          y: 8,
          transition: { duration: 0.22, ease: 'easeIn' as const },
        },
  };

  const mobileVariants = {
    initial: shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0 : 0.31, ease: MODAL_EASE },
    },
    exit: shouldReduceMotion
      ? { opacity: 0, transition: { duration: 0 } }
      : {
          opacity: 0,
          y: 24,
          transition: { duration: 0.24, ease: 'easeIn' as const },
        },
  };

  const activeVariants = isMobile ? mobileVariants : desktopVariants;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="amenities-modal-backdrop"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: shouldReduceMotion ? 0 : 0.24 },
          }}
          exit={{
            opacity: 0,
            transition: { duration: shouldReduceMotion ? 0 : 0.2 },
          }}
          className="fixed inset-0 z-[55] bg-[#111310]/70 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-6"
          onClick={() => {
            if (!isMobile) onClose();
          }}
          id="amenities-modal-backdrop"
        >
          <motion.div
            ref={dialogRef}
            key="amenities-modal-dialog"
            initial={activeVariants.initial}
            animate={activeVariants.animate}
            exit={activeVariants.exit}
            role="dialog"
            aria-modal="true"
            aria-labelledby="amenities-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full h-full sm:h-auto sm:max-w-[760px] sm:max-h-[85dvh] bg-brand-cream text-brand-ink sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
            id="amenities-modal-dialog"
          >
            {/* Cabeçalho fixo interno */}
            <div className="sticky top-0 z-10 bg-brand-cream/95 backdrop-blur-md border-b border-brand-dark/10 px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 shrink-0">
              <h3
                id="amenities-modal-title"
                className="serif-title text-xl sm:text-2xl text-brand-dark font-medium tracking-tight"
              >
                Tudo o que o chalé oferece
              </h3>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Fechar lista de comodidades"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full text-brand-dark hover:bg-brand-light transition-colors shrink-0"
                id="amenities-modal-close-btn"
              >
                <X size={22} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Corpo rolável */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 sm:py-8 space-y-7">
              {visibleCategories.map((category, catIdx) => {
                const items = groupedAmenities[category];
                const isLastCategory = catIdx === visibleCategories.length - 1;

                return (
                  <div
                    key={category}
                    className={
                      !isLastCategory
                        ? 'pb-6 border-b border-brand-dark/10'
                        : 'pb-2'
                    }
                  >
                    <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-brand-medium mb-4">
                      {AMENITY_CATEGORY_LABELS[category]}
                    </h4>

                    <ul className="space-y-4">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start gap-3.5 text-brand-dark"
                        >
                          <AmenityIcon
                            name={item.icon}
                            size={20}
                            strokeWidth={1.65}
                            className="text-brand-dark shrink-0 mt-0.5"
                          />
                          <div className="min-w-0">
                            <span className="font-sans font-medium text-[15px] sm:text-base text-brand-dark block leading-snug">
                              {item.name}
                            </span>
                            {item.description && (
                              <span className="font-sans font-normal text-xs sm:text-sm text-brand-dark/70 block mt-0.5 leading-relaxed">
                                {item.description}
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              {/* Área informativa sobre acessibilidade ao final do modal */}
              <div
                className="pt-6 border-t border-brand-dark/12 flex items-start gap-3.5"
                id="amenities-accessibility-info"
              >
                <Info
                  size={20}
                  strokeWidth={1.65}
                  aria-hidden="true"
                  className="text-brand-medium shrink-0 mt-0.5"
                />
                <div className="min-w-0">
                  <h4 className="font-sans font-semibold text-sm sm:text-[15px] text-brand-dark">
                    {ACCESSIBILITY_INFO.title}
                  </h4>
                  <p className="font-sans font-normal text-xs sm:text-sm text-brand-dark/75 mt-1 leading-relaxed">
                    {ACCESSIBILITY_INFO.description}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
