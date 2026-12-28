import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../types/gallery';
import { resolveGalleryIndexInCollection } from '../data/gallery';

const LIGHTBOX_EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];
const CROSSFADE_DURATION_S = 0.4; // 400ms (entre 380 e 420ms)
const OPEN_DURATION_S = 0.32;
const CLOSE_DURATION_S = 0.25;
const TITLE_DURATION_S = 0.2;
const LIGHTBOX_SIZES = '(max-width: 767px) 96vw, 85vw';

interface PhotoLightboxProps {
  items: GalleryItem[];
  initialIndex: number | null;
  openedFrom: 'main' | 'all';
  onClose: () => void;
  onActiveItemChange?: (item: GalleryItem) => void;
}

/**
 * Seleciona a mesma variante responsiva (1080w ou 1800w) considerando viewport e DPR,
 * garantindo que preload/decode e <img> renderizado utilizem exatamente o mesmo recurso.
 */
function resolveTargetLightboxSrc(item: GalleryItem): string {
  if (typeof window === 'undefined') return item.sources.large;
  const viewportW = window.innerWidth;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const renderedWidth = viewportW < 768 ? viewportW * 0.96 : viewportW * 0.85;
  const effectivePixels = renderedWidth * dpr;
  return effectivePixels <= 1120 ? item.sources.medium : item.sources.large;
}

function loadAndDecodeImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';

    const finishWithDecode = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => resolve())
          .catch(() => {
            // Se já carregou mas decode() falhar em algum browser, ainda está pronta para renderizar
            if (img.complete && img.naturalWidth > 0) {
              resolve();
            } else {
              reject(new Error(`Falha ao decodificar ${src}`));
            }
          });
      } else {
        resolve();
      }
    };

    img.onload = finishWithDecode;
    img.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      finishWithDecode();
    }
  });
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  items,
  initialIndex,
  openedFrom,
  onClose,
  onActiveItemChange,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const isOpen = initialIndex !== null && items.length > 0;
  const totalItems = items.length;

  // Índice efetivamente exibido no topo e índice da camada inferior durante o crossfade
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    if (initialIndex === null || items.length === 0) return 0;
    return Math.max(0, Math.min(initialIndex, items.length - 1));
  });
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [isSlowLoading, setIsSlowLoading] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const requestIdRef = useRef(0);
  const activeIndexRef = useRef(activeIndex);
  const activeSlugRef = useRef<string | null>(
    initialIndex !== null ? (items[initialIndex]?.slug ?? null) : null,
  );
  const prevItemsRef = useRef<GalleryItem[]>(items);
  const wasOpenRef = useRef(false);
  const isMountedRef = useRef(true);
  const decodeCacheRef = useRef<Map<string, Promise<void>>>(new Map());

  // Controle de swipe mobile (preserva pinça/zoom com múltiplos toques)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const ignoreTouchRef = useRef(false);

  activeIndexRef.current = activeIndex;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const ensureDecoded = useCallback((item: GalleryItem): Promise<void> => {
    const src = resolveTargetLightboxSrc(item);
    const cached = decodeCacheRef.current.get(src);
    if (cached) return cached;

    const promise = loadAndDecodeImage(src).catch((err) => {
      decodeCacheRef.current.delete(src);
      throw err;
    });
    decodeCacheRef.current.set(src, promise);
    return promise;
  }, []);

  // Sincroniza abertura inicial e limpa cache/estados ao fechar
  useEffect(() => {
    if (initialIndex === null || items.length === 0) {
      wasOpenRef.current = false;
      activeSlugRef.current = null;
      requestIdRef.current += 1;
      setPreviousIndex(null);
      setIsSlowLoading(false);
      decodeCacheRef.current.clear();
      return;
    }

    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      const safeInitial = Math.max(0, Math.min(initialIndex, items.length - 1));
      setActiveIndex(safeInitial);
      setPreviousIndex(null);
      setIsSlowLoading(false);

      const currentItem = items[safeInitial];
      if (currentItem) {
        activeSlugRef.current = currentItem.slug;
        void ensureDecoded(currentItem).catch(() => {});
      }
      window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    }
  }, [initialIndex, items, ensureDecoded]);

  // Preserva o ambiente visualizado quando a coleção muda (ex.: redimensionamento ou rotação)
  useEffect(() => {
    if (prevItemsRef.current === items) return;
    prevItemsRef.current = items;

    if (!isOpen || !activeSlugRef.current) return;
    const mappedIdx = resolveGalleryIndexInCollection(
      activeSlugRef.current,
      items,
    );
    if (mappedIdx !== -1) {
      setPreviousIndex(null);
      setIsSlowLoading(false);
      setActiveIndex(mappedIdx);
      const mappedItem = items[mappedIdx];
      if (mappedItem) {
        activeSlugRef.current = mappedItem.slug;
        void ensureDecoded(mappedItem).catch(() => {});
      }
    }
  }, [items, isOpen, ensureDecoded]);

  useEffect(() => {
    if (!isOpen) return;
    const activeItem = items[activeIndex];
    if (activeItem) {
      activeSlugRef.current = activeItem.slug;
      onActiveItemChange?.(activeItem);
    }
  }, [isOpen, items, activeIndex, onActiveItemChange]);

  // Pré-carrega e decodifica apenas a foto imediatamente anterior e a seguinte
  useEffect(() => {
    if (!isOpen || totalItems <= 1) return;

    const prevItem = items[(activeIndex - 1 + totalItems) % totalItems];
    const nextItem = items[(activeIndex + 1) % totalItems];

    void ensureDecoded(prevItem).catch(() => {});
    void ensureDecoded(nextItem).catch(() => {});
  }, [isOpen, activeIndex, items, totalItems, ensureDecoded]);

  const navigateToIndex = useCallback(
    (targetIndex: number) => {
      if (!isOpen || totalItems === 0) return;
      const normalized = ((targetIndex % totalItems) + totalItems) % totalItems;
      if (normalized === activeIndexRef.current) return;

      const targetItem = items[normalized];
      if (!targetItem) return;

      const reqId = ++requestIdRef.current;

      // Indicador discreto apenas se o carregamento ultrapassar 350ms
      const slowTimer = window.setTimeout(() => {
        if (isMountedRef.current && requestIdRef.current === reqId) {
          setIsSlowLoading(true);
        }
      }, 350);

      ensureDecoded(targetItem)
        .then(() => {
          window.clearTimeout(slowTimer);
          if (!isMountedRef.current || requestIdRef.current !== reqId) return;

          setIsSlowLoading(false);
          if (shouldReduceMotion) {
            setPreviousIndex(null);
            setActiveIndex(normalized);
            return;
          }

          setPreviousIndex(activeIndexRef.current);
          setActiveIndex(normalized);
        })
        .catch(() => {
          window.clearTimeout(slowTimer);
          if (!isMountedRef.current || requestIdRef.current !== reqId) return;
          // Em caso de falha, mantém a fotografia atual visível sem flash
          setIsSlowLoading(false);
        });
    },
    [isOpen, totalItems, items, ensureDecoded, shouldReduceMotion],
  );

  // Mantém intenção acumulada em cliques/teclas rápidos consecutivos
  const pendingOffsetRef = useRef(0);
  const lastStepBaseRef = useRef<number | null>(null);

  const stepBy = useCallback(
    (delta: -1 | 1) => {
      const base =
        lastStepBaseRef.current !== null &&
        requestIdRef.current > 0 &&
        pendingOffsetRef.current !== 0
          ? lastStepBaseRef.current
          : activeIndexRef.current;

      const nextTarget =
        ((base + delta) % totalItems + totalItems) % totalItems;
      lastStepBaseRef.current = nextTarget;
      pendingOffsetRef.current += 1;
      navigateToIndex(nextTarget);
    },
    [totalItems, navigateToIndex],
  );

  // Reseta a base de passos rápidos quando a foto exibida alcança o alvo
  useEffect(() => {
    lastStepBaseRef.current = null;
    pendingOffsetRef.current = 0;
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, stepBy]);

  const currentPhoto = isOpen ? items[activeIndex] : null;
  const previousPhoto =
    isOpen && previousIndex !== null && previousIndex !== activeIndex
      ? items[previousIndex]
      : null;

  return (
    <AnimatePresence>
      {isOpen && currentPhoto && (
        <m.div
          key="photo-lightbox-backdrop"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{
            opacity: 1,
            transition: {
              duration: shouldReduceMotion ? 0 : OPEN_DURATION_S,
              ease: LIGHTBOX_EASE,
            },
          }}
          exit={{
            opacity: 0,
            transition: {
              duration: shouldReduceMotion ? 0 : CLOSE_DURATION_S,
              ease: LIGHTBOX_EASE,
            },
          }}
          role="dialog"
          aria-modal="true"
          aria-label={currentPhoto.title}
          className="fixed inset-0 z-[60] bg-[#111310] text-brand-cream flex flex-col justify-between select-none"
          onClick={onClose}
          onTouchStart={(e) => {
            if (e.touches.length > 1) {
              ignoreTouchRef.current = true;
              touchStartRef.current = null;
              return;
            }
            ignoreTouchRef.current = false;
            const touch = e.touches[0];
            touchStartRef.current = touch
              ? { x: touch.clientX, y: touch.clientY }
              : null;
          }}
          onTouchMove={(e) => {
            if (e.touches.length > 1) {
              ignoreTouchRef.current = true;
            }
          }}
          onTouchEnd={(e) => {
            if (ignoreTouchRef.current || !touchStartRef.current) {
              touchStartRef.current = null;
              return;
            }
            const endTouch = e.changedTouches[0];
            const start = touchStartRef.current;
            touchStartRef.current = null;
            if (!endTouch) return;

            const deltaX = endTouch.clientX - start.x;
            const deltaY = endTouch.clientY - start.y;

            if (
              Math.abs(deltaX) > 48 &&
              Math.abs(deltaX) > Math.abs(deltaY) * 1.25
            ) {
              if (deltaX > 0) {
                stepBy(-1);
              } else {
                stepBy(1);
              }
            }
          }}
          id="photo-lightbox-dialog"
        >
          {/* Barra superior estável */}
          <div
            className="flex items-center justify-between gap-4 px-4 sm:px-6 h-16 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <span
              className="text-xs sm:text-sm font-mono text-brand-cream/80 tabular-nums min-w-[56px]"
              aria-live="polite"
              id="lightbox-counter"
            >
              {activeIndex + 1} / {totalItems}
            </span>

            <div className="flex-1 min-w-0 flex justify-center">
              <AnimatePresence mode="wait" initial={false}>
                <m.h4
                  key={currentPhoto.id}
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : TITLE_DURATION_S,
                    ease: LIGHTBOX_EASE,
                  }}
                  className="text-xs sm:text-sm font-sans font-medium text-brand-cream text-center truncate max-w-md"
                  id="lightbox-title"
                >
                  {currentPhoto.title}
                </m.h4>
              </AnimatePresence>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={
                openedFrom === 'all'
                  ? 'Voltar para todas as fotos'
                  : 'Fechar visualização'
              }
              className="inline-flex items-center justify-center w-11 h-11 rounded-full text-brand-cream hover:bg-white/10 transition-colors shrink-0"
              id="lightbox-close-btn"
            >
              <X size={22} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>

          {/* Palco central: animação de escala apenas na abertura/fechamento do visualizador */}
          <m.div
            initial={
              shouldReduceMotion ? false : { opacity: 0, scale: 0.975 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              transition: {
                duration: shouldReduceMotion ? 0 : OPEN_DURATION_S,
                ease: LIGHTBOX_EASE,
              },
            }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    scale: 0.985,
                    transition: {
                      duration: CLOSE_DURATION_S,
                      ease: LIGHTBOX_EASE,
                    },
                  }
            }
            className="relative flex-1 min-h-0 flex items-center justify-center px-3 sm:px-16 pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Foto anterior"
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-brand-cream transition-colors absolute left-4 top-1/2 -translate-y-1/2 z-20"
              id="lightbox-prev-btn"
            >
              <ChevronLeft size={22} strokeWidth={1.85} aria-hidden="true" />
            </button>

            {/* Stage de duas camadas sobrepostas para crossfade contínuo */}
            <div className="relative w-full h-full flex items-center justify-center">
              {previousPhoto && (
                <img
                  key={`prev-${previousPhoto.id}`}
                  src={resolveTargetLightboxSrc(previousPhoto)}
                  sizes={LIGHTBOX_SIZES}
                  alt=""
                  aria-hidden="true"
                  width={1800}
                  height={Math.round(
                    (previousPhoto.height / previousPhoto.width) * 1800,
                  )}
                  decoding="async"
                  className="absolute inset-0 m-auto max-h-[calc(100dvh-6rem)] max-w-full w-auto h-auto object-contain rounded-lg pointer-events-none"
                />
              )}

              <m.img
                key={`curr-${currentPhoto.id}`}
                src={resolveTargetLightboxSrc(currentPhoto)}
                sizes={LIGHTBOX_SIZES}
                alt={currentPhoto.alt}
                width={1800}
                height={Math.round(
                  (currentPhoto.height / currentPhoto.width) * 1800,
                )}
                decoding="async"
                fetchPriority="high"
                initial={
                  previousPhoto && !shouldReduceMotion
                    ? { opacity: 0 }
                    : false
                }
                animate={{ opacity: 1 }}
                transition={{
                  duration:
                    previousPhoto && !shouldReduceMotion
                      ? CROSSFADE_DURATION_S
                      : 0,
                  ease: LIGHTBOX_EASE,
                }}
                onAnimationComplete={() => {
                  setPreviousIndex(null);
                }}
                className="relative z-10 max-h-[calc(100dvh-6rem)] max-w-full w-auto h-auto object-contain rounded-lg"
              />

              {isSlowLoading && (
                <span
                  aria-live="polite"
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-black/65 text-brand-cream/85 text-xs font-sans"
                >
                  Carregando foto...
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Próxima foto"
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-brand-cream transition-colors absolute right-4 top-1/2 -translate-y-1/2 z-20"
              id="lightbox-next-btn"
            >
              <ChevronRight size={22} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </m.div>

          {/* Navegação inferior acessível no mobile */}
          <div
            className="sm:hidden flex items-center justify-center gap-6 pb-4 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Foto anterior"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-brand-cream transition-colors"
              id="lightbox-mobile-prev-btn"
            >
              <ChevronLeft size={22} strokeWidth={1.85} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Próxima foto"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-brand-cream transition-colors"
              id="lightbox-mobile-next-btn"
            >
              <ChevronRight size={22} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};
