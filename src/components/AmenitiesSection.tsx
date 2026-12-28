import React, { lazy, Suspense, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { getHighlightedAmenities } from '../data/amenities';
import { AmenityIcon } from './AmenityIcon';
import { ProgressiveReveal } from './ProgressiveReveal';

const AmenitiesModal = lazy(() =>
  import('./AmenitiesModal').then((m) => ({ default: m.AmenitiesModal })),
);

export const AmenitiesSection: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);

  const highlights = getHighlightedAmenities(8);

  return (
    <section
      className="pb-16 sm:pb-20 lg:pb-24 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink scroll-mt-24 md:scroll-mt-28"
      id="comodidades"
    >
      <div className="max-w-[1240px] mx-auto pt-12 sm:pt-14 lg:pt-16 border-t border-brand-dark/10">
        {/* Cabeçalho editorial */}
        <ProgressiveReveal className="max-w-xl mb-10 sm:mb-12">
          <span className="text-brand-medium font-sans font-semibold text-xs tracking-[0.18em] uppercase block mb-3">
            COMODIDADES
          </span>
          <h2
            className="serif-title text-3xl sm:text-4xl lg:text-[2.5rem] text-brand-dark font-medium tracking-tight leading-tight"
            id="amenities-heading"
          >
            Conforto em cada detalhe
          </h2>
          <p className="text-brand-dark/80 font-sans font-normal mt-4 text-sm sm:text-base leading-relaxed [text-wrap:pretty]">
            Aproveitem a hidromassagem aquecida para dois, descansem na rede
            suspensa e desfrutem de noites junto à fogueira. O chalé conta ainda
            com cama queen size e cozinha equipada para preparar suas refeições.
          </p>
        </ProgressiveReveal>

        {/* Grid de 8 destaques: 2x4 no mobile/tablet compacto, 4x2 no desktop */}
        <ul
          className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-7 sm:gap-x-8 sm:gap-y-9"
          id="amenities-highlights-grid"
        >
          {highlights.map((item, idx) => (
            <ProgressiveReveal
              as="li"
              key={item.id}
              delayMs={idx * 45}
              className="flex items-start gap-3 sm:gap-3.5 text-brand-dark"
              id={`amenity-highlight-${item.id}`}
            >
              <AmenityIcon
                name={item.icon}
                size={24}
                strokeWidth={1.6}
                className="text-brand-dark shrink-0 mt-0.5 sm:w-[27px] sm:h-[27px]"
              />
              <span className="font-sans font-medium text-[14px] sm:text-[16px] leading-snug text-brand-dark">
                {item.highlightName ?? item.name}
              </span>
            </ProgressiveReveal>
          ))}
        </ul>

        {/* Botão discreto para lista completa */}
        <div className="mt-10 sm:mt-12">
          <button
            ref={triggerBtnRef}
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-transparent border border-brand-dark/25 hover:border-brand-dark hover:bg-brand-light/70 text-brand-dark text-sm font-medium transition-colors duration-200 cursor-pointer"
            id="amenities-view-all-btn"
          >
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Ver todas as comodidades</span>
          </button>
        </div>
      </div>

      {isModalOpen && (
        <Suspense fallback={null}>
          <AmenitiesModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            returnFocusRef={triggerBtnRef}
          />
        </Suspense>
      )}
    </section>
  );
};
