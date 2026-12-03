import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, HardHat, MessageCircle } from 'lucide-react';
import { CHALE_INFO, backgroundWebp } from '../data';

export const HeroSection: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const hasProgress = typeof CHALE_INFO.progress === 'number';
  const clampedProgress = hasProgress
    ? Math.max(0, Math.min(100, CHALE_INFO.progress as number))
    : 0;

  return (
    <section
      className="relative min-h-[calc(100dvh-6rem)] sm:min-h-[84vh] flex items-center justify-center overflow-hidden bg-brand-dark py-10 sm:py-20 px-4 sm:px-6 lg:px-8"
      id="hero"
    >
      {/* Background Image: foto real diurna da versão publicada, com camada escura localizada */}
      <div className="absolute inset-0 z-0">
        <img
          src={backgroundWebp}
          alt="Fachada A-frame do Chalé JK sob luz natural, com céu azul, árvores e forro de madeira visíveis"
          className="w-full h-full object-cover object-[48%_32%] sm:object-[50%_28%] transition-all duration-[2000ms] ease-out filter brightness-[0.76] contrast-[1.03]"
          loading="eager"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(24,38,23,0.74)_0%,rgba(24,38,23,0.34)_56%,rgba(24,38,23,0.12)_100%)]"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/70 via-transparent to-brand-dark/20"></div>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center">
        {/* Slogan */}
        <motion.p
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-1.5 text-brand-cream/95 text-xs sm:text-sm font-medium tracking-wide mb-3.5 sm:mb-5"
          id="hero-badge"
        >
          <Compass size={15} strokeWidth={1.75} aria-hidden="true" className="text-brand-cream/90" />
          <span>{CHALE_INFO.slogan}</span>
        </motion.p>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="serif-title text-[2rem] sm:text-5xl md:text-6xl text-brand-cream font-medium tracking-tight leading-[1.14] px-2 drop-shadow-sm"
          id="hero-title"
        >
          Seu refúgio em <span className="italic font-normal">Pirenópolis</span> está na reta final
        </motion.h1>

        {/* Single-line proximity subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14 }}
          className="text-brand-cream/95 text-sm sm:text-lg md:text-xl font-normal mt-3.5 sm:mt-5 max-w-xl leading-relaxed font-sans drop-shadow-sm"
          id="hero-subtitle"
        >
          A apenas 5 minutos do Centro Histórico, cercado pela mata nativa.
        </motion.p>

        {/* Progress Panel + CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full mt-5 sm:mt-8 flex flex-col items-center gap-5 sm:gap-7"
          id="hero-status-panel"
        >
          {hasProgress ? (
            <div
              className="w-full max-w-md bg-brand-dark/75 border border-brand-cream/25 backdrop-blur-md rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 text-left shadow-lg"
              id="hero-progress-card"
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-cream">
                  <HardHat size={15} strokeWidth={1.75} aria-hidden="true" className="text-amber-300" />
                  Progresso da obra
                </span>
                <span
                  className="text-lg sm:text-xl font-serif font-bold text-brand-cream tabular-nums"
                  aria-label={`Progresso da obra: ${clampedProgress}%`}
                  id="hero-progress-value"
                >
                  {clampedProgress}%
                </span>
              </div>

              <div
                className="w-full h-2 bg-brand-cream/20 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={clampedProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progresso da obra"
              >
                {shouldReduceMotion ? (
                  <div
                    className="h-full bg-brand-cream rounded-full"
                    style={{ width: `${clampedProgress}%` }}
                  />
                ) : (
                  <motion.div
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${clampedProgress}%` }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className="h-full bg-brand-cream rounded-full"
                  />
                )}
              </div>

              <p className="text-brand-cream/90 text-xs mt-2 font-normal">
                Reservas ainda sem data confirmada
              </p>
            </div>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2 rounded-full bg-brand-dark/75 border border-brand-cream/25 backdrop-blur-md text-xs sm:text-sm text-brand-cream">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <HardHat size={15} strokeWidth={1.75} aria-hidden="true" className="text-amber-300" />
                {CHALE_INFO.statusLabel}
              </span>
              <span className="text-brand-cream/40 hidden sm:inline" aria-hidden="true">•</span>
              <span className="text-brand-cream/90 font-normal">
                Reservas ainda sem data confirmada
              </span>
            </div>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
            <a
              href="#galeria-chale"
              className="w-full sm:w-auto bg-brand-cream hover:bg-brand-light text-brand-dark px-7 py-3.5 sm:px-8 sm:py-4 rounded-full text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2 group"
              id="hero-gallery-cta"
            >
              Ver fotos do chalé
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={CHALE_INFO.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-brand-dark/85 hover:bg-brand-medium text-brand-cream border border-brand-cream/30 px-7 py-3.5 sm:px-8 sm:py-4 rounded-full text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-2.5"
              id="hero-whatsapp-cta"
            >
              <span className="inline-flex h-2 w-2 rounded-full bg-[var(--color-accent-whatsapp)]" aria-hidden="true" />
              <MessageCircle size={17} strokeWidth={1.75} aria-hidden="true" />
              Perguntar sobre a abertura
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
