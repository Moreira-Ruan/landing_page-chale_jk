import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { FAQS, CHALE_INFO } from '../data';

export const InteractiveFaq: React.FC = () => {
  const [openFaqId, setOpenFaqId] = useState<string | null>("f1");

  const toggleFaq = (id: string) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="py-24 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink scroll-mt-32"
      id="faq"
    >
      <div className="max-w-4xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-brand-medium font-semibold text-xs tracking-widest uppercase block mb-3 font-sans">
            Dúvidas Frequentes
          </span>
          <h2 className="serif-title text-3xl sm:text-4xl text-brand-dark font-medium tracking-tight">
            Perguntas Frequentes
          </h2>
          <p className="text-brand-dark/80 font-normal mt-4 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Reunimos aqui as principais respostas sobre o estágio atual da obra, localização, comodidades planejadas e como acompanhar a abertura das reservas.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4" id="faq-accordion-group">
          {FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            
            return (
              <div
                key={faq.id}
                className="bg-brand-light/55 border border-brand-dark/10 rounded-2xl overflow-hidden transition-all duration-300"
                id={`faq-item-${faq.id}`}
              >
                {/* Accordion Trigger */}
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full text-left px-6 py-5 sm:py-6 flex justify-between items-center gap-4 hover:bg-brand-light transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="font-sans font-semibold text-sm sm:text-base text-brand-dark leading-snug">
                    {faq.question}
                  </span>
                  <span className="text-brand-medium shrink-0 p-1.5 bg-brand-cream rounded-full border border-brand-dark/10" aria-hidden="true">
                    {isOpen ? <ChevronUp size={16} strokeWidth={1.75} /> : <ChevronDown size={16} strokeWidth={1.75} />}
                  </span>
                </button>

                {/* Accordion Content */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-6 text-xs sm:text-sm text-brand-dark/80 font-normal leading-relaxed border-t border-brand-dark/10 pt-4 bg-brand-cream/70">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Secondary Callout */}
        <div className="mt-12 p-6 sm:p-8 bg-brand-light/70 border border-brand-dark/10 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left shadow-sm">
          <div>
            <h4 className="font-sans font-semibold text-sm sm:text-base text-brand-dark">
              Quer perguntar sobre a abertura?
            </h4>
            <p className="text-xs sm:text-sm text-brand-dark/75 font-normal mt-1">
              Fale conosco pelo WhatsApp para tirar dúvidas sobre a reta final da obra ou perguntar sobre a abertura das reservas.
            </p>
          </div>
          
          <a
            href={CHALE_INFO.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 bg-brand-dark hover:bg-brand-medium text-brand-cream px-6 py-3 rounded-full text-sm font-semibold transition-all duration-300 shadow-sm hover:shadow active:scale-[0.98] flex items-center justify-center gap-2 group"
            id="faq-whatsapp-cta"
          >
            <span className="inline-flex h-2 w-2 rounded-full bg-[var(--color-accent-whatsapp)]" aria-hidden="true" />
            <MessageCircle size={16} strokeWidth={1.75} aria-hidden="true" className="group-hover:scale-110 transition-transform" />
            Perguntar no WhatsApp
          </a>
        </div>

      </div>
    </motion.section>
  );
};
