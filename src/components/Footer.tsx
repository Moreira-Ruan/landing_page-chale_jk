import React from 'react';
import { motion } from 'motion/react';
import { Instagram, MessageSquare, MapPin } from 'lucide-react';
import { Logo } from './Logo';
import { CHALE_INFO } from '../data';

interface FooterProps {
  onNavigate?: (path: string, hash?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  const handleInternalNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string,
  ) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(path, hash);
  };

  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.3 }}
      className="bg-brand-dark text-brand-cream pt-20 pb-12 px-4 sm:px-6 lg:px-8 border-t border-brand-medium/20"
      id="main-footer"
    >
      <div className="max-w-7xl mx-auto">
        
        {/* Upper footer grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-brand-cream/10">
          
          {/* Logo and Slogan Column (5 cols) */}
          <div className="md:col-span-5 flex flex-col items-center md:items-start text-center md:text-left gap-6">
            <Logo light className="w-64 sm:w-72 md:w-80 h-auto" />
            <p className="text-brand-cream/75 text-sm font-light max-w-sm leading-relaxed font-sans mt-2">
              Um refúgio triangular arquitetado sob medida para desconectar da rotina urbana e reconectar com o pulsar orgânico da natureza do Planalto Central.
            </p>
          </div>

          {/* Quick links column (3 cols) */}
          <div className="md:col-span-3 flex flex-col items-center md:items-start gap-4">
            <h4 className="font-sans font-semibold text-xs tracking-widest uppercase text-brand-cream/50 mb-2">
              Navegação
            </h4>
            <ul className="space-y-3 text-center md:text-left text-sm font-light">
              <li>
                <a
                  href="/#hero"
                  onClick={(e) => handleInternalNav(e, '/', '#hero')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-all"
                >
                  Início
                </a>
              </li>
              <li>
                <a
                  href="/#por-dentro-do-projeto"
                  onClick={(e) => handleInternalNav(e, '/', '#por-dentro-do-projeto')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-all"
                >
                  Etapas da Obra
                </a>
              </li>
              <li>
                <a
                  href="/#localizacao"
                  onClick={(e) => handleInternalNav(e, '/', '#localizacao')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-all"
                >
                  A Localização
                </a>
              </li>
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => handleInternalNav(e, '/', '#faq')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-all"
                >
                  Perguntas Frequentes
                </a>
              </li>
              <li>
                <a
                  href="/privacidade"
                  onClick={(e) => handleInternalNav(e, '/privacidade')}
                  className="text-brand-cream/85 hover:text-brand-cream hover:underline underline-offset-4 transition-all"
                  id="footer-privacy-nav"
                >
                  Política de Privacidade
                </a>
              </li>
            </ul>
          </div>

          {/* Contact / Social links column (4 cols) */}
          <div className="md:col-span-4 flex flex-col items-center md:items-start gap-4">
            <h4 className="font-sans font-semibold text-xs tracking-widest uppercase text-brand-cream/50 mb-2">
              Acompanhe & Contato
            </h4>
            <ul className="space-y-4 text-center md:text-left text-sm font-light w-full">
              {/* Instagram */}
              <li>
                <a
                  href={CHALE_INFO.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center md:justify-start gap-2.5 text-brand-cream/85 hover:text-brand-cream transition-colors"
                  id="footer-instagram"
                >
                  <Instagram size={16} className="text-brand-cream" />
                  <span>@chalejkpiri — Acompanhe a obra</span>
                </a>
              </li>

              {/* WhatsApp */}
              <li>
                <a
                  href={CHALE_INFO.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center md:justify-start gap-2.5 text-brand-cream/85 hover:text-brand-cream transition-colors"
                  id="footer-whatsapp"
                >
                  <MessageSquare size={16} className="text-brand-cream" />
                  <span>WhatsApp — Perguntar sobre a abertura</span>
                </a>
              </li>

              {/* Status note */}
              <li className="text-brand-cream/65 text-xs">
                Obra na reta final • Reservas ainda sem data confirmada
              </li>

              {/* Location indication */}
              <li className="flex items-center justify-center md:justify-start gap-2.5 text-brand-cream/80 text-xs">
                <MapPin size={16} strokeWidth={1.75} aria-hidden="true" className="text-brand-cream/65" />
                <span>Pirenópolis - GO, Brasil</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Lower footer copyright section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-12 text-xs text-brand-cream/85 font-normal">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center md:text-left leading-relaxed">
            <p>&copy; {currentYear} {CHALE_INFO.name}. Todos os direitos reservados.</p>
            <span className="hidden sm:inline text-brand-cream/40" aria-hidden="true">•</span>
            <a
              href="/privacidade"
              onClick={(e) => handleInternalNav(e, '/privacidade')}
              className="text-brand-cream/90 hover:text-brand-cream underline decoration-brand-cream/40 underline-offset-4 hover:decoration-brand-cream transition-colors"
              id="footer-privacy-link"
            >
              Política de Privacidade
            </a>
          </div>

          <p className="text-center md:text-right text-brand-cream/85">
            Desenvolvido por{' '}
            <a
              href="https://gdrtech.com.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-cream underline decoration-brand-cream/40 underline-offset-4 hover:decoration-brand-cream transition-colors"
              id="footer-gdr-tech"
            >
              GDR Tech
            </a>
          </p>
        </div>

      </div>
    </motion.footer>
  );
};
