import React, { lazy, Suspense, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, LayoutGrid, X } from 'lucide-react';
import {
  getGalleryItemsForDevice,
  getMosaicGalleryItems,
  resolveGalleryIndexInCollection,
} from '../data/gallery';
import { MOTION_TIMING } from '../config/motion';
import { trackAnalyticsEvent } from '../services/analytics';
import type { GalleryItem } from '../types/gallery';
import { ProgressiveReveal } from './ProgressiveReveal';
import { ResponsiveImage } from './ResponsiveImage';

const PhotoLightbox = lazy(() =>
  import('./PhotoLightbox').then((m) => ({ default: m.PhotoLightbox })),
);

const SECTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function useMinWidth(breakpointPx: number): boolean {
  // Inicia com true para manter consistência com pré-renderização estática e atualiza no cliente
  const [matches, setMatches] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia(`(min-width: ${breakpointPx}px)`);
    const update = () => setMatches(mediaQuery.matches);
    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, [breakpointPx]);

  return matches;
}

export const AccommodationSection: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  // Layout do mosaico vs carrossel (>= 1024px); curadoria da coleção (>= 768px vs < 768px)
  const isDesktopLayout = useMinWidth(1024);
  const isDesktopCollection = useMinWidth(768);

  const activeItems = useMemo(
    () => getGalleryItemsForDevice(isDesktopCollection),
    [isDesktopCollection],
  );
  const mosaicItems = useMemo(() => getMosaicGalleryItems(), []);
  const totalItems = activeItems.length;

  const [mobileSlideIndex, setMobileSlideIndex] = useState(0);
  const [loadedMobileSlides, setLoadedMobileSlides] = useState<Set<number>>(
    () => new Set([0, 1]),
  );
  const [isAllPhotosOpen, setIsAllPhotosOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [openedFrom, setOpenedFrom] = useState<'main' | 'all'>('main');

  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const allPhotosReturnFocusRef = useRef<HTMLElement | null>(null);
  const allPhotosCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileSlideSlugRef = useRef<string | null>(activeItems[0]?.slug ?? null);
  const activeLightboxSlugRef = useRef<string | null>(null);
  const prevActiveItemsRef = useRef<GalleryItem[]>(activeItems);

  // Controle de swipe sem disparo acidental de clique no Embla
  const isDraggingRef = useRef(false);
  const wasDraggedRef = useRef(false);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
    slidesToScroll: 1,
    duration: shouldReduceMotion ? 0 : 24,
  });

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      const idx = emblaApi.selectedScrollSnap();
      setMobileSlideIndex(idx);
      mobileSlideSlugRef.current = activeItems[idx]?.slug ?? null;
      if (totalItems > 0) {
        const prevIdx = (idx - 1 + totalItems) % totalItems;
        const nextIdx = (idx + 1) % totalItems;
        setLoadedMobileSlides((prev) => {
          if (prev.has(idx) && prev.has(prevIdx) && prev.has(nextIdx)) {
            return prev;
          }
          const next = new Set(prev);
          next.add(idx);
          next.add(prevIdx);
          next.add(nextIdx);
          return next;
        });
      }
    };
    const onPointerDown = () => {
      isDraggingRef.current = true;
      wasDraggedRef.current = false;
    };
    const onScroll = () => {
      if (isDraggingRef.current) {
        wasDraggedRef.current = true;
      }
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
      window.setTimeout(() => {
        wasDraggedRef.current = false;
      }, 80);
    };

    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('pointerDown', onPointerDown);
    emblaApi.on('scroll', onScroll);
    emblaApi.on('pointerUp', onPointerUp);

    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('pointerDown', onPointerDown);
      emblaApi.off('scroll', onScroll);
      emblaApi.off('pointerUp', onPointerUp);
    };
  }, [emblaApi, activeItems, totalItems]);

  // Sincroniza carrossel e lightbox caso a coleção mude em redimensionamento/rotação
  useEffect(() => {
    if (prevActiveItemsRef.current === activeItems) return;
    prevActiveItemsRef.current = activeItems;

    if (totalItems > 0) {
      const targetCarouselIdx = mobileSlideSlugRef.current
        ? resolveGalleryIndexInCollection(mobileSlideSlugRef.current, activeItems)
        : 0;
      const safeCarouselIdx = Math.max(0, Math.min(targetCarouselIdx, totalItems - 1));
      setMobileSlideIndex(safeCarouselIdx);
      mobileSlideSlugRef.current = activeItems[safeCarouselIdx]?.slug ?? null;
      setLoadedMobileSlides(
        new Set([
          safeCarouselIdx,
          (safeCarouselIdx + 1) % totalItems,
          (safeCarouselIdx - 1 + totalItems) % totalItems,
        ]),
      );
      if (emblaApi) {
        emblaApi.reInit();
        emblaApi.scrollTo(safeCarouselIdx, true);
      }
    }

    if (selectedIndex !== null && activeLightboxSlugRef.current) {
      const mappedLightboxIdx = resolveGalleryIndexInCollection(
        activeLightboxSlugRef.current,
        activeItems,
      );
      if (mappedLightboxIdx !== -1) {
        setSelectedIndex(mappedLightboxIdx);
        activeLightboxSlugRef.current =
          activeItems[mappedLightboxIdx]?.slug ?? null;
      }
    }
  }, [activeItems, totalItems, emblaApi, selectedIndex]);

  const openPhotoModal = useCallback(
    (
      item: GalleryItem,
      origin: 'main' | 'all',
      triggerEl?: HTMLElement | null,
    ) => {
      const idx = resolveGalleryIndexInCollection(item, activeItems);
      if (idx === -1) return;
      lastTriggerRef.current =
        triggerEl ?? (document.activeElement as HTMLElement | null);
      activeLightboxSlugRef.current = activeItems[idx]?.slug ?? item.slug;
      setOpenedFrom(origin);
      setSelectedIndex(idx);
      trackAnalyticsEvent('gallery_open', {
        section: 'accommodation',
        placement: origin === 'all' ? 'all_photos_grid' : 'lightbox',
        page_type: 'home',
      });
    },
    [activeItems],
  );

  const closePhotoModal = useCallback(() => {
    setSelectedIndex(null);
    activeLightboxSlugRef.current = null;
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const openAllPhotos = useCallback((triggerEl?: HTMLElement | null) => {
    allPhotosReturnFocusRef.current =
      triggerEl ?? (document.activeElement as HTMLElement | null);
    setIsAllPhotosOpen(true);
    trackAnalyticsEvent('gallery_open', {
      section: 'accommodation',
      placement: 'all_photos_modal',
      page_type: 'home',
    });
  }, []);

  const closeAllPhotos = useCallback(() => {
    setIsAllPhotosOpen(false);
    window.requestAnimationFrame(() => {
      allPhotosReturnFocusRef.current?.focus();
    });
  }, []);

  // Bloqueio de rolagem no body quando qualquer camada está aberta
  useEffect(() => {
    if (!isAllPhotosOpen && selectedIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isAllPhotosOpen, selectedIndex]);

  // Foco inicial ao abrir a galeria completa (o PhotoLightbox gerencia o próprio foco)
  useEffect(() => {
    if (isAllPhotosOpen && selectedIndex === null) {
      window.requestAnimationFrame(() => {
        allPhotosCloseBtnRef.current?.focus();
      });
    }
  }, [isAllPhotosOpen, selectedIndex]);

  // Teclado: Escape na galeria completa quando o lightbox individual não está aberto
  useEffect(() => {
    if (!isAllPhotosOpen || selectedIndex !== null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAllPhotos();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAllPhotosOpen, selectedIndex, closeAllPhotos]);

  const principalMosaicItem = mosaicItems[0];
  const secondaryMosaicItems = mosaicItems.slice(1, 5);

  return (
    <section
      className="pt-14 pb-14 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink scroll-mt-24 md:scroll-mt-28"
      id="o-chale"
      aria-labelledby="accommodation-heading"
    >
      <div className="max-w-[1240px] mx-auto">
        {/* Cabeçalho editorial da seção */}
        <ProgressiveReveal className="max-w-xl mb-10 sm:mb-12">
          <span className="text-brand-medium font-sans font-semibold text-xs tracking-[0.18em] uppercase block mb-3">
            O CHALÉ
          </span>

          <h2
            className="serif-title text-3xl sm:text-4xl lg:text-[2.625rem] text-brand-dark font-medium tracking-tight leading-tight"
            id="accommodation-heading"
          >
            Conheça o Chalé JK
          </h2>

          <p className="text-brand-dark/80 font-sans font-normal mt-4 text-sm sm:text-base leading-relaxed [text-wrap:pretty]">
            Um chalé privativo em Pirenópolis, pensado para casais que buscam
            tranquilidade e conexão com a natureza. A arquitetura em madeira, as
            amplas janelas de vidro e o deck com vista panorâmica tornam cada
            momento a dois ainda mais especial.
          </p>
        </ProgressiveReveal>

        {/* Galeria Principal: Mosaico no Desktop (>=1024px) OU Carrossel Embla no Mobile/Tablet */}
        <ProgressiveReveal delayMs={90}>
          {isDesktopLayout ? (
            /* MOSAICO DESKTOP (5 fotografias: 40% principal à esquerda + 2x2 à direita) */
            <div
              className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] grid-rows-[minmax(0,1fr)] gap-3 h-[clamp(450px,37vw,580px)]"
              id="accommodation-mosaic"
            >
              {principalMosaicItem && (
                <ProgressiveReveal
                  durationMs={MOTION_TIMING.mosaicMs}
                  distancePx={14}
                  initialScale={1.025}
                  className="min-w-0 min-h-0 w-full h-full"
                >
                  <button
                    type="button"
                    onClick={(e) =>
                      openPhotoModal(principalMosaicItem, 'main', e.currentTarget)
                    }
                    aria-label={`Ampliar foto: ${principalMosaicItem.title}`}
                    className="relative w-full h-full rounded-2xl overflow-hidden bg-[var(--color-brand-frame)] group cursor-pointer text-left block"
                    id={`mosaic-photo-${principalMosaicItem.slug}`}
                  >
                    <ResponsiveImage
                      src={principalMosaicItem.sources.medium}
                      srcSet={`${principalMosaicItem.sources.small} 600w, ${principalMosaicItem.sources.medium} 1080w`}
                      sizes="(max-width: 1280px) 38vw, 490px"
                      alt={principalMosaicItem.alt}
                      width={principalMosaicItem.width}
                      height={principalMosaicItem.height}
                      loading="lazy"
                      decoding="async"
                      objectFit="cover"
                      objectPosition={principalMosaicItem.objectPosition}
                      className="absolute inset-0 w-full h-full transition-[transform,filter] duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.03] [@media(hover:hover)]:group-hover:brightness-[1.02]"
                    />
                  </button>
                </ProgressiveReveal>
              )}

              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_minmax(0,1fr)] gap-3 min-w-0 min-h-0 h-full">
                {secondaryMosaicItems.map((item, idx) => {
                  const isLastMosaicItem = idx === secondaryMosaicItems.length - 1;
                  const mosaicDelay = (idx + 1) * MOTION_TIMING.mosaicStaggerMs;

                  if (!isLastMosaicItem) {
                    return (
                      <ProgressiveReveal
                        key={item.id}
                        delayMs={mosaicDelay}
                        durationMs={MOTION_TIMING.mosaicMs}
                        distancePx={14}
                        initialScale={1.025}
                        className="min-w-0 min-h-0 w-full h-full"
                      >
                        <button
                          type="button"
                          onClick={(e) =>
                            openPhotoModal(item, 'main', e.currentTarget)
                          }
                          aria-label={`Ampliar foto: ${item.title}`}
                          className="relative w-full h-full rounded-2xl overflow-hidden bg-[var(--color-brand-frame)] group cursor-pointer text-left block"
                          id={`mosaic-photo-${item.slug}`}
                        >
                          <ResponsiveImage
                            src={item.sources.medium}
                            srcSet={`${item.sources.small} 600w, ${item.sources.medium} 1080w`}
                            sizes="(max-width: 1280px) 28vw, 360px"
                            alt={item.alt}
                            width={item.width}
                            height={item.height}
                            loading="lazy"
                            decoding="async"
                            objectFit="cover"
                            objectPosition={item.objectPosition}
                            className="absolute inset-0 w-full h-full transition-[transform,filter] duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.03] [@media(hover:hover)]:group-hover:brightness-[1.02]"
                          />
                        </button>
                      </ProgressiveReveal>
                    );
                  }

                  return (
                    <ProgressiveReveal
                      key={item.id}
                      delayMs={mosaicDelay}
                      durationMs={MOTION_TIMING.mosaicMs}
                      distancePx={14}
                      initialScale={1.025}
                      className="relative min-w-0 min-h-0 w-full h-full rounded-2xl overflow-hidden bg-[var(--color-brand-frame)] group"
                    >
                      <button
                        type="button"
                        onClick={(e) =>
                          openPhotoModal(item, 'main', e.currentTarget)
                        }
                        aria-label={`Ampliar foto: ${item.title}`}
                        className="relative w-full h-full block cursor-pointer text-left"
                        id={`mosaic-photo-${item.slug}`}
                      >
                        <ResponsiveImage
                          src={item.sources.medium}
                          srcSet={`${item.sources.small} 600w, ${item.sources.medium} 1080w`}
                          sizes="(max-width: 1280px) 28vw, 360px"
                          alt={item.alt}
                          width={item.width}
                          height={item.height}
                          loading="lazy"
                          decoding="async"
                          objectFit="cover"
                          objectPosition={item.objectPosition}
                          className="absolute inset-0 w-full h-full transition-[transform,filter] duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.03] [@media(hover:hover)]:group-hover:brightness-[1.02]"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => openAllPhotos(e.currentTarget)}
                        className="absolute bottom-3.5 right-3.5 z-10 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-brand-cream/95 hover:bg-white text-brand-dark text-xs font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.22)] active:scale-[0.98] transition-[background-color,transform] duration-200 cursor-pointer"
                        id="mosaic-view-all-btn"
                      >
                        <LayoutGrid
                          size={15}
                          strokeWidth={1.85}
                          aria-hidden="true"
                        />
                        <span>Ver todas as fotos</span>
                      </button>
                    </ProgressiveReveal>
                  );
                })}
              </div>
            </div>
          ) : (
            /* CARROSSEL MOBILE / TABLET (Embla Carousel, 100% da largura, 3:4, sem autoplay) */
            <div className="max-w-lg mx-auto" id="accommodation-mobile-gallery">
              <div className="relative rounded-2xl overflow-hidden bg-[var(--color-brand-frame)]">
                <div
                  ref={emblaRef}
                  className="overflow-hidden cursor-grab active:cursor-grabbing"
                  role="region"
                  aria-roledescription="carrossel"
                  aria-label="Fotos da acomodação Chalé JK"
                >
                  <div className="flex touch-pan-y">
                    {activeItems.map((item, idx) => {
                      const shouldLoadSlide = loadedMobileSlides.has(idx);
                      return (
                        <div
                          key={item.id}
                          className="flex-[0_0_100%] min-w-0"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              if (wasDraggedRef.current) {
                                wasDraggedRef.current = false;
                                return;
                              }
                              openPhotoModal(item, 'main', e.currentTarget);
                            }}
                            aria-label={`Ampliar foto: ${item.title}`}
                            className="w-full block aspect-[3/4] overflow-hidden text-left bg-[var(--color-brand-frame)]"
                            id={`mobile-slide-${item.slug}`}
                          >
                            {shouldLoadSlide ? (
                              <ResponsiveImage
                                src={item.sources.medium}
                                srcSet={`${item.sources.small} 600w, ${item.sources.medium} 1080w`}
                                sizes="(max-width: 639px) calc(100vw - 2rem), 512px"
                                alt={item.alt}
                                width={item.width}
                                height={item.height}
                                loading="lazy"
                                decoding="async"
                                objectFit="cover"
                                objectPosition={item.objectPosition}
                                draggable={false}
                                className="w-full h-full"
                              />
                            ) : (
                              <span className="sr-only">{item.alt}</span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Setas discretas integradas */}
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollPrev()}
                  aria-label="Foto anterior"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-black/35 hover:bg-black/55 text-white transition-colors active:scale-95"
                  id="mobile-gallery-prev"
                >
                  <ChevronLeft size={20} strokeWidth={1.85} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => emblaApi?.scrollNext()}
                  aria-label="Próxima foto"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-black/35 hover:bg-black/55 text-white transition-colors active:scale-95"
                  id="mobile-gallery-next"
                >
                  <ChevronRight size={20} strokeWidth={1.85} aria-hidden="true" />
                </button>

                {/* Contador discreto no canto inferior direito */}
                <span
                  className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-full bg-black/55 text-white text-xs font-mono font-medium tabular-nums pointer-events-none"
                  aria-live="polite"
                  id="mobile-gallery-counter"
                >
                  {mobileSlideIndex + 1} / {totalItems}
                </span>
              </div>

              {/* Botão único abaixo da fotografia */}
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={(e) => openAllPhotos(e.currentTarget)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-sm font-semibold text-brand-dark hover:text-brand-medium transition-colors"
                  id="mobile-view-all-btn"
                >
                  <LayoutGrid size={16} strokeWidth={1.85} aria-hidden="true" />
                  <span>Ver todas as fotos</span>
                </button>
              </div>
            </div>
          )}
        </ProgressiveReveal>
      </div>

      {/* GALERIA COMPLETA EM CAMADA DE TELA CHEIA */}
      <AnimatePresence>
        {isAllPhotosOpen && (
          <m.div
            key="all-photos-overlay"
            initial={
              shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
            }
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: shouldReduceMotion ? 0 : 0.28,
                ease: SECTION_EASE,
              },
            }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    y: 12,
                    transition: { duration: 0.22, ease: 'easeIn' },
                  }
            }
            role="dialog"
            aria-modal="true"
            aria-labelledby="all-photos-title"
            className="fixed inset-0 z-50 bg-brand-cream text-brand-ink overflow-y-auto"
            id="all-photos-dialog"
          >
            {/* Cabeçalho discreto da galeria completa */}
            <div className="sticky top-0 z-10 bg-brand-cream/95 backdrop-blur-md border-b border-brand-dark/10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <h3
                    id="all-photos-title"
                    className="serif-title text-xl sm:text-2xl text-brand-dark font-medium"
                  >
                    Fotos do Chalé JK
                  </h3>
                  <span className="text-xs sm:text-sm font-sans text-brand-dark/75 tabular-nums">
                    {totalItems} fotos
                  </span>
                </div>

                <button
                  ref={allPhotosCloseBtnRef}
                  type="button"
                  onClick={closeAllPhotos}
                  aria-label="Fechar galeria completa"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-full text-brand-dark hover:bg-brand-light transition-colors"
                  id="all-photos-close-btn"
                >
                  <X size={22} strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Grid responsivo da galeria completa */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
              <div
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
                id="all-photos-grid"
              >
                {activeItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) =>
                      openPhotoModal(item, 'all', e.currentTarget)
                    }
                    aria-label={`Ampliar foto: ${item.title}`}
                    className="relative aspect-[3/4] md:aspect-[4/3] w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[var(--color-brand-frame)] group cursor-pointer text-left"
                    id={`all-photos-item-${item.slug}`}
                  >
                    <ResponsiveImage
                      src={item.sources.medium}
                      srcSet={`${item.sources.small} 600w, ${item.sources.medium} 1080w`}
                      sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 23vw"
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      loading="lazy"
                      decoding="async"
                      objectFit="cover"
                      objectPosition={item.objectPosition}
                      className="w-full h-full transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.03]"
                    />
                  </button>
                ))}
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* VISUALIZAÇÃO INDIVIDUAL AMPLIADA COM CROSSFADE REAL */}
      {selectedIndex !== null && (
        <Suspense fallback={null}>
          <PhotoLightbox
            items={activeItems}
            initialIndex={selectedIndex}
            openedFrom={openedFrom}
            onClose={closePhotoModal}
            onActiveItemChange={(item) => {
              activeLightboxSlugRef.current = item.slug;
            }}
          />
        </Suspense>
      )}
    </section>
  );
};
