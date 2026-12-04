import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import useEmblaCarousel from "embla-carousel-react";
import {
  CheckCircle2,
  Circle,
  Clock,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowLeft,
  X,
} from "lucide-react";
import { CHALE_HOJE_ITEMS, GALLERY_ITEMS, MILESTONES } from "../data";
import { GalleryItem } from "../types";

const AUTO_INTERVAL_MS = 6000;
const MANUAL_RESUME_DELAY_MS = 10000;

// Todas as 22 mídias atuais da galeria são 4:3 ou 16:9; apenas o corte arquitetônico usa contain
const CONTAIN_FRAME_IDS = new Set(["g1"]);

// Ordem dos grupos na galeria única:
// 1. 7 fotos recentes (Outubro 2026), começando pela fachada iluminada
// 2. 16 fotos anteriores da construção e vídeo de drone
// 3. 1 imagem do projeto (corte arquitetônico)
const CONSTRUCTION_HISTORY_ITEMS = GALLERY_ITEMS.filter(
  (item) => item.mediaType !== "Imagem do projeto",
);

const PROJECT_RENDER_ITEMS = GALLERY_ITEMS.filter(
  (item) => item.mediaType === "Imagem do projeto",
);

const COMBINED_GALLERY_ITEMS: GalleryItem[] = [
  ...CHALE_HOJE_ITEMS,
  ...CONSTRUCTION_HISTORY_ITEMS,
  ...PROJECT_RENDER_ITEMS,
];

const getVisibleCountForWidth = (width: number): 1 | 2 | 3 => {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
};

export const ProjectDetails: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showAllGrid, setShowAllGrid] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<1 | 2 | 3>(() =>
    typeof window !== "undefined" ? getVisibleCountForWidth(window.innerWidth) : 3,
  );

  // Auto-advance state: paused by default for prefers-reduced-motion
  const [userPaused, setUserPaused] = useState<boolean>(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [nextDelayMs, setNextDelayMs] = useState<number>(AUTO_INTERVAL_MS);
  const [isInView, setIsInView] = useState<boolean>(true);
  const [isTabVisible, setIsTabVisible] = useState<boolean>(() =>
    typeof document !== "undefined" ? document.visibilityState === "visible" : true,
  );

  const galleryRef = useRef<HTMLDivElement | null>(null);
  const initialIndexRef = useRef<number>(currentIndex);
  const isDraggingRef = useRef<boolean>(false);
  const wasDraggedRef = useRef<boolean>(false);
  const totalItems = COMBINED_GALLERY_ITEMS.length;

  // Atualiza índice inicial apenas quando a grade é aberta/fechada para evitar re-inicialização durante o arraste
  if (showAllGrid) {
    initialIndexRef.current = currentIndex;
  }

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    slidesToScroll: 1,
    startIndex: initialIndexRef.current,
    duration: shouldReduceMotion ? 0 : 26,
  });

  // Responsive card count for counter display
  useEffect(() => {
    const handleResize = () => {
      setVisibleCount(getVisibleCountForWidth(window.innerWidth));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Sync Embla events: select, pointerDown, pointerUp/settle
  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setCurrentIndex(emblaApi.selectedScrollSnap());
    };

    const onPointerDown = () => {
      isDraggingRef.current = true;
      wasDraggedRef.current = false;
      setIsDragging(true);
    };

    const onScroll = () => {
      if (isDraggingRef.current) {
        wasDraggedRef.current = true;
      }
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
      setIsDragging(false);
      setNextDelayMs(MANUAL_RESUME_DELAY_MS);
      window.setTimeout(() => {
        wasDraggedRef.current = false;
      }, 80);
    };

    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("pointerDown", onPointerDown);
    emblaApi.on("scroll", onScroll);
    emblaApi.on("pointerUp", onPointerUp);

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("pointerDown", onPointerDown);
      emblaApi.off("scroll", onScroll);
      emblaApi.off("pointerUp", onPointerUp);
    };
  }, [emblaApi]);

  // Suspend auto-advance when gallery is outside viewport
  useEffect(() => {
    const el = galleryRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Suspend auto-advance when browser tab is in background
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Single auto-advance timer tied to Embla API
  useEffect(() => {
    if (
      !emblaApi ||
      userPaused ||
      isDragging ||
      showAllGrid ||
      !isInView ||
      !isTabVisible ||
      selectedPhoto !== null ||
      totalItems <= 1
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      emblaApi.scrollNext();
      setNextDelayMs(AUTO_INTERVAL_MS);
    }, nextDelayMs);

    return () => window.clearTimeout(timer);
  }, [
    emblaApi,
    currentIndex,
    userPaused,
    isDragging,
    showAllGrid,
    isInView,
    isTabVisible,
    selectedPhoto,
    nextDelayMs,
    totalItems,
  ]);

  const handleManualPrev = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollPrev();
    setNextDelayMs(MANUAL_RESUME_DELAY_MS);
  }, [emblaApi]);

  const handleManualNext = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollNext();
    setNextDelayMs(MANUAL_RESUME_DELAY_MS);
  }, [emblaApi]);

  const handleToggleAutoplay = () => {
    setUserPaused((prev) => {
      const next = !prev;
      if (!next) {
        setNextDelayMs(AUTO_INTERVAL_MS);
      }
      return next;
    });
  };

  const handleCardOpen = (item: GalleryItem, fromCarousel: boolean) => {
    if (fromCarousel && wasDraggedRef.current) {
      wasDraggedRef.current = false;
      return;
    }
    setSelectedPhoto(item);
  };

  const rangeStart = currentIndex + 1;
  const rangeEnd = ((currentIndex + visibleCount - 1) % totalItems) + 1;
  const rangeLabel =
    visibleCount === 1
      ? `${rangeStart} de ${totalItems}`
      : `${rangeStart}–${rangeEnd} de ${totalItems}`;

  const renderMediaCard = (item: GalleryItem, fromCarousel: boolean) => {
    const useContain = CONTAIN_FRAME_IDS.has(item.id);
    const isProjectBlueprint = item.mediaType === "Imagem do projeto";

    return (
      <button
        type="button"
        onClick={() => handleCardOpen(item, fromCarousel)}
        className="w-full text-left rounded-2xl overflow-hidden bg-brand-cream border border-brand-dark/15 hover:border-brand-medium hover:shadow-md transition-[border-color,box-shadow] duration-200 flex flex-col group cursor-pointer h-full select-none"
        id={fromCarousel ? `gallery-card-${item.id}` : `gallery-grid-card-${item.id}`}
      >
        {/* Frame with reserved 4:3 aspect ratio */}
        <div
          className={`aspect-[4/3] w-full overflow-hidden relative ${
            isProjectBlueprint ? "bg-white" : "bg-[var(--color-brand-frame)]"
          }`}
        >
          <img
            src={item.imageUrl}
            alt={item.alt}
            loading={fromCarousel ? "eager" : "lazy"}
            draggable={false}
            className={`w-full h-full ${
              useContain ? "object-contain" : "object-cover"
            } group-hover:scale-[1.02] transition-transform duration-500 ease-out`}
          />

          {/* Subtle badge for drone video without darkening photo at rest */}
          {item.videoUrl && (
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-cream/95 text-brand-dark text-xs font-semibold shadow-sm border border-brand-dark/15">
              <Play size={12} strokeWidth={2} aria-hidden="true" className="fill-current" />
              <span>Vídeo</span>
            </span>
          )}
        </div>

        {/* Card info: category + title */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-brand-cream border-t border-brand-dark/10">
          <div>
            <span className="text-xs font-semibold text-brand-medium block">
              {item.mediaType} · {item.subject}
            </span>
            <h3 className="font-sans font-semibold text-sm sm:text-base text-brand-dark mt-1.5 leading-snug line-clamp-2 min-h-[2.75rem]">
              {item.title}
            </h3>
          </div>
        </div>
      </button>
    );
  };

  return (
    <section
      className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink"
      id="por-dentro-do-projeto"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header: Conheça o Chalé JK (antes da galeria) */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14" id="conheca-o-chale-jk">
          <span className="text-brand-medium font-semibold text-xs tracking-widest uppercase block mb-3 font-sans">
            Obra na reta final
          </span>
          <h2
            className="serif-title text-3xl sm:text-4xl text-brand-dark font-medium tracking-tight"
            id="project-details-heading"
          >
            Conheça o Chalé JK
          </h2>
          <p className="text-brand-dark/80 font-normal mt-4 text-sm sm:text-base leading-relaxed">
            O Chalé JK fica a cerca de 5 minutos de carro do Centro Histórico de Pirenópolis, em um terreno cercado pela mata nativa. A fachada envidraçada abre a vista da cabana para o verde. A obra está na reta final, e você já pode conhecer o espaço pelas fotos e acompanhar as novidades sobre a abertura.
          </p>
        </div>

        {/* 1. GALERIA RESPONSIVA (Embla Carousel contínuo + Grade completa) */}
        <motion.div
          ref={galleryRef}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="scroll-mt-36"
          id="galeria-chale"
        >
          {!showAllGrid ? (
            <div id="gallery-carousel-container">
              {/* Embla Viewport */}
              <div
                ref={emblaRef}
                className="overflow-hidden cursor-grab active:cursor-grabbing"
                role="region"
                aria-roledescription="carrossel"
                aria-label="Galeria de fotos e registros da obra do Chalé JK"
              >
                {/* Continuous Horizontal Track: 1 card (100%) on mobile, 2 on tablet, 3 on desktop */}
                <div className="flex -ml-4 touch-pan-y">
                  {COMBINED_GALLERY_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="pl-4 flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.3333%] min-w-0"
                    >
                      {renderMediaCard(item, true)}
                    </div>
                  ))}
                </div>
              </div>

              {/* Compact Controls Row (no heavy panel background) */}
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleManualPrev}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-brand-dark/25 bg-brand-cream hover:bg-brand-dark hover:text-brand-cream text-brand-dark transition-colors active:scale-95"
                    aria-label="Slide anterior"
                    id="gallery-prev-btn"
                  >
                    <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
                  </button>

                  <span
                    className="text-xs sm:text-sm font-mono font-medium text-brand-dark/80 px-2 tabular-nums"
                    aria-live="polite"
                    id="gallery-counter"
                  >
                    {rangeLabel}
                  </span>

                  <button
                    type="button"
                    onClick={handleManualNext}
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-brand-dark/25 bg-brand-cream hover:bg-brand-dark hover:text-brand-cream text-brand-dark transition-colors active:scale-95"
                    aria-label="Próximo slide"
                    id="gallery-next-btn"
                  >
                    <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleAutoplay}
                    aria-pressed={userPaused}
                    aria-label={
                      userPaused
                        ? "Reproduzir apresentação automática"
                        : "Pausar apresentação automática"
                    }
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full border border-brand-dark/25 bg-brand-cream hover:bg-brand-dark hover:text-brand-cream text-brand-dark transition-colors active:scale-95 ml-1"
                    id="gallery-toggle-autoplay"
                  >
                    {userPaused ? (
                      <Play size={16} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Pause size={16} strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setShowAllGrid(true)}
                    className="inline-flex items-center min-h-[44px] py-2 text-xs sm:text-sm font-semibold text-brand-dark hover:text-brand-medium underline decoration-brand-dark/35 underline-offset-4 hover:decoration-brand-medium transition-colors"
                    id="gallery-view-all-btn"
                  >
                    Ver galeria completa
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div id="gallery-all-grid-container">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-semibold text-brand-dark">
                  Todas as {totalItems} mídias em ordem
                </p>
                <button
                  type="button"
                  onClick={() => setShowAllGrid(false)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] py-2 text-xs sm:text-sm font-semibold text-brand-dark hover:text-brand-medium underline decoration-brand-dark/35 underline-offset-4 hover:decoration-brand-medium transition-colors"
                  id="gallery-back-to-carousel-btn"
                >
                  <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>Voltar ao carrossel</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" id="gallery-all-grid">
                {COMBINED_GALLERY_ITEMS.map((item) => (
                  <div key={item.id}>{renderMediaCard(item, false)}</div>
                ))}
              </div>

              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setShowAllGrid(false);
                    galleryRef.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-brand-dark hover:text-brand-medium underline decoration-brand-dark/35 underline-offset-4 hover:decoration-brand-medium transition-colors"
                  id="gallery-back-to-carousel-bottom-btn"
                >
                  <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>Voltar ao carrossel</span>
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-brand-dark/70 italic leading-relaxed text-left mt-2">
            Clique em qualquer cartão para ampliar a imagem, ler os detalhes ou assistir ao vídeo aéreo.
          </p>
        </motion.div>

        {/* 2. LINHA DO TEMPO: Evolução da obra */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="mt-16 sm:mt-20 max-w-5xl mx-auto bg-brand-light/70 border border-brand-dark/10 rounded-3xl p-6 sm:p-10 shadow-sm scroll-mt-36"
          id="evolucao-da-obra"
        >
          <h3 className="serif-title text-2xl sm:text-3xl text-brand-dark font-medium mb-6 flex items-center gap-2.5">
            <Clock size={22} strokeWidth={1.75} aria-hidden="true" className="text-brand-medium shrink-0" />
            Evolução da obra
          </h3>

          {/* Confirmed current details shown first */}
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-brand-cream border border-brand-dark/10 text-xs sm:text-sm text-brand-dark/85 font-normal leading-relaxed space-y-1.5">
            <p>
              <strong className="font-semibold text-brand-dark">Situação atual:</strong> Na cabana, falta principalmente a mobília.
            </p>
            <p>
              O deck de madeira da frente e o muro de separação dos acessos estão em execução.
            </p>
          </div>

          {/* Milestones list */}
          <div className="space-y-6">
            {MILESTONES.map((milestone, idx) => {
              const isCompleted = milestone.status === "completed";
              const isInProgress = milestone.status === "in-progress";

              return (
                <div
                  key={milestone.id}
                  className="relative pl-8 flex flex-col group"
                  id={`milestone-${milestone.id}`}
                >
                  {/* Vertical Connecting Line */}
                  {idx < MILESTONES.length - 1 && (
                    <div className="absolute left-3 top-6 bottom-[-24px] w-[1.5px] bg-brand-dark/15" aria-hidden="true"></div>
                  )}

                  {/* Milestone Status Marker */}
                  <div className="absolute left-0 top-1" aria-hidden="true">
                    {isCompleted ? (
                      <CheckCircle2
                        size={21}
                        strokeWidth={1.75}
                        className="text-brand-dark bg-brand-cream rounded-full"
                      />
                    ) : isInProgress ? (
                      <span className="relative flex h-[21px] w-[21px] items-center justify-center">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-medium/30 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-medium"></span>
                      </span>
                    ) : (
                      <Circle
                        size={21}
                        strokeWidth={1.75}
                        className="text-brand-dark/30 bg-brand-cream rounded-full"
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4
                        className={`font-sans font-semibold text-sm sm:text-base ${
                          isCompleted
                            ? "text-brand-dark"
                            : isInProgress
                              ? "text-brand-medium"
                              : "text-brand-dark/70"
                        }`}
                      >
                        {milestone.title}
                      </h4>
                      <span
                        className={`shrink-0 text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full ${
                          isCompleted
                            ? "bg-brand-dark/10 text-brand-dark"
                            : isInProgress
                              ? "bg-brand-medium/15 text-brand-medium"
                              : "bg-brand-dark/5 text-brand-dark/65"
                        }`}
                      >
                        {milestone.statusLabel}
                      </span>
                    </div>

                    <p
                      className={`text-xs sm:text-sm font-normal mt-1.5 leading-relaxed ${
                        isCompleted
                          ? "text-brand-dark/75"
                          : isInProgress
                            ? "text-brand-dark/85"
                            : "text-brand-dark/65"
                      }`}
                    >
                      {milestone.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* PHOTO / VIDEO LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedPhoto && (
          <div
            className="fixed inset-0 bg-brand-dark/95 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedPhoto(null)}
            id="gallery-lightbox"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="bg-brand-cream text-brand-ink rounded-3xl max-w-4xl w-full max-h-[85dvh] md:max-h-[90vh] overflow-y-auto md:overflow-hidden shadow-2xl relative my-auto flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Botão de Fechar Fixo */}
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-3 right-3 bg-brand-dark/85 hover:bg-brand-dark text-brand-cream p-2.5 rounded-full transition-all z-30 shadow-md active:scale-95"
                aria-label="Fechar visualização"
                id="lightbox-close-btn"
              >
                <X size={20} strokeWidth={2} aria-hidden="true" />
              </button>

              {(() => {
                const isProjectBlueprint =
                  selectedPhoto.id === "g1" ||
                  selectedPhoto.mediaType === "Imagem do projeto";

                return (
                  <div className="grid grid-cols-1 md:grid-cols-12 w-full h-full">
                    {/* Media panel (Foto ou Vídeo — player só carrega ao abrir) */}
                    <div
                      className={`md:col-span-8 flex items-center justify-center overflow-hidden bg-[var(--color-brand-frame)] relative ${
                        isProjectBlueprint ? "bg-white max-md:p-4" : ""
                      } ${
                        selectedPhoto.videoUrl
                          ? "max-h-[50dvh] md:max-h-none md:h-[70vh]"
                          : "max-h-[45dvh] md:max-h-none md:h-[70vh]"
                      }`}
                    >
                      {selectedPhoto.videoUrl ? (
                        <video
                          src={selectedPhoto.videoUrl}
                          poster={selectedPhoto.imageUrl}
                          controls
                          autoPlay
                          loop
                          playsInline
                          className="w-full h-full object-contain bg-black/40"
                        />
                      ) : (
                        <img
                          src={selectedPhoto.imageUrl}
                          alt={selectedPhoto.alt}
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>

                    {/* Details panel */}
                    <div className="md:col-span-4 p-5 sm:p-8 flex flex-col justify-between bg-brand-cream min-h-fit md:h-[70vh]">
                      <div>
                        <span className="text-xs font-semibold text-brand-medium block mb-2">
                          {selectedPhoto.mediaType} · {selectedPhoto.subject}
                        </span>
                        <h4 className="serif-title text-lg sm:text-2xl text-brand-dark font-medium leading-tight mb-3">
                          {selectedPhoto.title}
                        </h4>
                        <p className="text-brand-dark/80 text-xs sm:text-sm font-normal leading-relaxed">
                          {selectedPhoto.description}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-brand-dark/10 flex items-center justify-between text-xs text-brand-dark/70 font-mono">
                        <span>{selectedPhoto.subject}</span>
                        <span>{selectedPhoto.date}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
