import React, { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { CalendarDays, ChevronDown, MessageCircle } from 'lucide-react';
import { EFFECTIVE_FEATURES } from '../config/features';
import { getFaqs } from '../data/faq';
import { trackAnalyticsEvent } from '../services/analytics';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { ProgressiveReveal } from './ProgressiveReveal';

const SECTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const INITIAL_VISIBLE_FAQS = 7;

export const InteractiveFaq: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const isInquiryEnabled = EFFECTIVE_FEATURES.availabilityInquiryEnabled;
  const faqs = getFaqs(isInquiryEnabled);
  const whatsappUrl = buildWhatsAppUrl({ type: 'general' });

  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);
  const [showAllFaqs, setShowAllFaqs] = useState(false);

  const initialFaqs = faqs.slice(0, INITIAL_VISIBLE_FAQS);
  const extraFaqs = faqs.slice(INITIAL_VISIBLE_FAQS);

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => {
      const next = prev === id ? null : id;
      if (next === id) {
        trackAnalyticsEvent('faq_open', {
          section: 'faq',
          placement: 'accordion',
          faq_id: id,
          page_type: 'home',
        });
      }
      return next;
    });
  };

  const renderFaqItem = (faq: (typeof faqs)[number]) => {
    const isOpen = openFaqId === faq.id;
    const panelId = `faq-panel-${faq.id}`;
    const triggerId = `faq-trigger-${faq.id}`;

    return (
      <div key={faq.id} id={`faq-item-${faq.id}`}>
        <button
          id={triggerId}
          type="button"
          onClick={() => toggleFaq(faq.id)}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="w-full text-left py-5 sm:py-6 flex items-center justify-between gap-4 group cursor-pointer"
        >
          <span className="font-sans font-medium text-[15px] sm:text-base text-brand-dark group-hover:text-brand-medium transition-colors leading-snug">
            {faq.question}
          </span>
          <ChevronDown
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
            className={`text-brand-medium shrink-0 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {isOpen && (
            <m.div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              initial={
                shouldReduceMotion
                  ? false
                  : { height: 0, opacity: 0 }
              }
              animate={{
                height: 'auto',
                opacity: 1,
                transition: {
                  duration: shouldReduceMotion ? 0 : 0.24,
                  ease: SECTION_EASE,
                },
              }}
              exit={{
                height: 0,
                opacity: 0,
                transition: {
                  duration: shouldReduceMotion ? 0 : 0.18,
                  ease: 'easeIn',
                },
              }}
              className="overflow-hidden"
            >
              <p className="pb-6 text-sm sm:text-[15px] text-brand-dark/80 font-sans font-normal leading-relaxed pr-8">
                {faq.answer}
              </p>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <section
      className="pb-20 sm:pb-24 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink scroll-mt-24 md:scroll-mt-28"
      id="faq"
    >
      <div className="max-w-[1240px] mx-auto pt-12 sm:pt-14 lg:pt-16 border-t border-brand-dark/10">
        <div className="max-w-3xl mx-auto">
          {/* Cabeçalho editorial */}
          <ProgressiveReveal className="mb-10 sm:mb-12 text-left">
            <span className="text-brand-medium font-sans font-semibold text-xs tracking-[0.18em] uppercase block mb-3">
              DÚVIDAS FREQUENTES
            </span>
            <h2
              className="serif-title text-3xl sm:text-4xl lg:text-[2.5rem] text-brand-dark font-medium tracking-tight leading-tight"
              id="faq-heading"
            >
              Antes da sua estadia
            </h2>
            <p className="text-brand-dark/80 font-sans font-normal mt-4 text-sm sm:text-base leading-relaxed [text-wrap:pretty]">
              Confira as principais informações sobre a hospedagem e como
              reservar o Chalé JK.
            </p>
          </ProgressiveReveal>

          {/* Acordeão refinado com divisórias discretas (7 iniciais + expansão acessível) */}
          <ProgressiveReveal
            delayMs={60}
            className="divide-y divide-brand-dark/12 border-t border-b border-brand-dark/12"
            id="faq-accordion-group"
          >
            {initialFaqs.map(renderFaqItem)}

            {extraFaqs.length > 0 && (
              <div
                id="faq-extra-list"
                hidden={!showAllFaqs}
                className="divide-y divide-brand-dark/12"
              >
                {extraFaqs.map(renderFaqItem)}
              </div>
            )}
          </ProgressiveReveal>

          {extraFaqs.length > 0 && (
            <div className="mt-6 flex justify-start">
              <button
                type="button"
                onClick={() => setShowAllFaqs((prev) => !prev)}
                aria-expanded={showAllFaqs}
                aria-controls="faq-extra-list"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-transparent border border-brand-dark/25 hover:border-brand-dark hover:bg-brand-light/70 text-brand-dark text-sm font-medium transition-colors duration-200 cursor-pointer"
                id="faq-toggle-all-btn"
              >
                <span>
                  {showAllFaqs
                    ? 'Ver menos dúvidas'
                    : 'Ver todas as dúvidas'}
                </span>
                <ChevronDown
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${
                    showAllFaqs ? 'rotate-180' : 'rotate-0'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Chamada final compacta para reservas */}
          <ProgressiveReveal
            delayMs={100}
            className="mt-14 sm:mt-16 bg-[#ECE9DF]/70 border border-brand-dark/10 rounded-[22px] p-7 sm:p-10 text-center"
            id="faq-final-cta"
          >
            <h3 className="serif-title text-2xl sm:text-3xl text-brand-dark font-medium">
              Pronto para conhecer o Chalé JK?
            </h3>
            <p className="text-sm sm:text-base text-brand-dark/80 font-sans mt-2.5 max-w-lg mx-auto leading-relaxed [text-wrap:pretty]">
              {isInquiryEnabled
                ? 'Escolha suas datas e consulte a disponibilidade para sua próxima estadia em Pirenópolis.'
                : 'Fale diretamente conosco pelo WhatsApp para tirar dúvidas sobre a hospedagem e consultar a disponibilidade.'}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              {isInquiryEnabled ? (
                <>
                  <a
                    href="#reservas"
                    className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors inline-flex items-center justify-center gap-2"
                    id="faq-booking-cta"
                  >
                    <CalendarDays
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Consultar disponibilidade</span>
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackAnalyticsEvent('whatsapp_inquiry_click', {
                        section: 'faq',
                        placement: 'final_cta',
                        channel: 'whatsapp',
                        page_type: 'home',
                      })
                    }
                    className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-full border border-brand-dark/25 hover:border-brand-dark hover:bg-brand-cream text-brand-dark text-sm font-medium transition-colors inline-flex items-center justify-center gap-2"
                    id="faq-whatsapp-cta"
                  >
                    <MessageCircle
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Falar pelo WhatsApp</span>
                  </a>
                </>
              ) : (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-full bg-brand-dark hover:bg-brand-medium text-brand-cream text-sm font-medium transition-colors inline-flex items-center justify-center gap-2"
                  id="faq-whatsapp-cta"
                >
                  <MessageCircle
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Falar pelo WhatsApp</span>
                </a>
              )}
            </div>
          </ProgressiveReveal>
        </div>
      </div>
    </section>
  );
};
