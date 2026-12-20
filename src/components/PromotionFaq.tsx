import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { FaqItem } from '../types/accommodation';

interface PromotionFaqProps {
  faqs: FaqItem[];
}

export const PromotionFaq: React.FC<PromotionFaqProps> = ({ faqs }) => {
  const shouldReduceMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <section
      className="pb-20 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink"
      id="promotion-faq"
    >
      <div className="max-w-3xl mx-auto">
        <h2 className="serif-title text-2xl sm:text-3xl text-brand-dark font-medium text-center mb-8">
          Dúvidas sobre o pacote
        </h2>

        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-brand-light/55 border border-brand-dark/10 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 hover:bg-brand-light transition-colors"
                >
                  <span className="font-sans font-semibold text-sm sm:text-base text-brand-dark">
                    {faq.question}
                  </span>
                  <span
                    className="text-brand-medium shrink-0"
                    aria-hidden="true"
                  >
                    {isOpen ? (
                      <ChevronUp size={17} strokeWidth={1.75} />
                    ) : (
                      <ChevronDown size={17} strokeWidth={1.75} />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={
                        shouldReduceMotion ? false : { height: 0, opacity: 0 }
                      }
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                    >
                      <div className="px-6 pb-5 pt-3 text-sm text-brand-dark/80 border-t border-brand-dark/10 bg-brand-cream/70 leading-relaxed">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
