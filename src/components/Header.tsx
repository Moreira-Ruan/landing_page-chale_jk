import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Instagram, Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { CHALE_INFO } from '../data';

interface HeaderProps {
  onNavigate?: (path: string, hash?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    hash?: string,
  ) => {
    setMobileMenuOpen(false);
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate('/', hash);
  };

  const enterDuration = shouldReduceMotion ? 0 : 0.24;
  const exitDuration = shouldReduceMotion ? 0 : 0.18;
  const iconDuration = shouldReduceMotion ? 0 : 0.18;
  const linkTabIndex = mobileMenuOpen ? undefined : -1;

  return (
    <header className="bg-brand-cream/90 backdrop-blur-md border-b border-brand-dark/10 w-full z-40 transition-all" id="main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24 sm:h-28 md:h-32">
          
          {/* Left: Navigation Menu (Desktop) */}
          <nav className="hidden md:flex items-center space-x-4 lg:space-x-6 flex-1 justify-start whitespace-nowrap">
            <a 
              href="/" 
              onClick={(e) => handleNavClick(e)}
              className="text-brand-dark/80 hover:text-brand-dark text-xs font-sans font-bold uppercase tracking-widest transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[1.5px] after:bg-brand-medium after:transition-all hover:after:w-full"
            >
              Início
            </a>
            <a 
              href="/#por-dentro-do-projeto" 
              onClick={(e) => handleNavClick(e, '#por-dentro-do-projeto')}
              className="text-brand-dark/80 hover:text-brand-dark text-xs font-sans font-bold uppercase tracking-widest transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[1.5px] after:bg-brand-medium after:transition-all hover:after:w-full"
            >
              A Obra
            </a>
            <a 
              href="/#localizacao" 
              onClick={(e) => handleNavClick(e, '#localizacao')}
              className="text-brand-dark/80 hover:text-brand-dark text-xs font-sans font-bold uppercase tracking-widest transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[1.5px] after:bg-brand-medium after:transition-all hover:after:w-full"
            >
              Localização
            </a>
            <a 
              href="/#faq" 
              onClick={(e) => handleNavClick(e, '#faq')}
              className="text-brand-dark/80 hover:text-brand-dark text-xs font-sans font-bold uppercase tracking-widest transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[1.5px] after:bg-brand-medium after:transition-all hover:after:w-full"
            >
              Dúvidas
            </a>
          </nav>

          {/* Center: Brand Logo */}
          <div className="flex justify-start md:justify-center items-center w-6/12 md:w-auto shrink-0 h-full py-1">
            <a href="/" onClick={(e) => handleNavClick(e)} className="block transition-transform hover:scale-102 duration-300 h-full" aria-label="Chalé JK Home">
              <Logo cropped className="h-24 sm:h-26 md:h-28 lg:h-32 w-auto" />
            </a>
          </div>

          {/* Right: Instagram CTA (Desktop) */}
          <div className="hidden md:flex flex-1 justify-end items-center space-x-4 lg:space-x-6 whitespace-nowrap">
            <a
              href={CHALE_INFO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-medium hover:bg-brand-dark text-brand-cream px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-normal transition-all duration-300 shadow-sm hover:shadow active:scale-[0.98] flex items-center gap-2 group"
              id="header-cta-instagram"
            >
              <Instagram size={16} strokeWidth={1.75} aria-hidden="true" className="transition-transform group-hover:scale-110 text-brand-cream" />
              Acompanhe a obra
            </a>
          </div>

          {/* Mobile menu button (fixed size & position so logo never shifts) */}
          <div className="md:hidden flex items-center shrink-0">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="text-brand-dark hover:text-brand-medium inline-flex items-center justify-center w-11 h-11 rounded-md transition-colors active:scale-95"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? "Fechar menu principal" : "Abrir menu principal"}
              id="mobile-menu-trigger"
            >
              <span className="relative flex h-6 w-6 items-center justify-center" aria-hidden="true">
                <AnimatePresence initial={false}>
                  {mobileMenuOpen ? (
                    <motion.span
                      key="close-icon"
                      initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                      transition={{ duration: iconDuration, ease: 'easeOut' }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <X size={24} strokeWidth={1.75} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="menu-icon"
                      initial={{ opacity: 0, rotate: 45, scale: 0.8 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: -45, scale: 0.8 }}
                      transition={{ duration: iconDuration, ease: 'easeOut' }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Menu size={24} strokeWidth={1.75} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu with AnimatePresence */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-drawer"
            initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: enterDuration, ease: [0.22, 1, 0.36, 1] },
            }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, y: 0, transition: { duration: 0 } }
                : { opacity: 0, y: -8, transition: { duration: exitDuration, ease: [0.4, 0, 1, 1] } }
            }
            aria-hidden={!mobileMenuOpen}
            className="md:hidden bg-brand-cream border-b border-brand-dark/10"
            id="mobile-navigation-drawer"
          >
            <div className="px-4 pt-2 pb-6 space-y-4 shadow-inner">
              <a
                href="/"
                tabIndex={linkTabIndex}
                onClick={(e) => handleNavClick(e)}
                className="block px-3 py-2.5 rounded-md text-brand-dark/85 hover:bg-brand-light text-base font-medium transition-colors"
              >
                Início
              </a>

              <a
                href="/#por-dentro-do-projeto"
                tabIndex={linkTabIndex}
                onClick={(e) => handleNavClick(e, '#por-dentro-do-projeto')}
                className="block px-3 py-2.5 rounded-md text-brand-dark/85 hover:bg-brand-light text-base font-medium transition-colors"
              >
                Etapas da Obra
              </a>

              <a
                href="/#localizacao"
                tabIndex={linkTabIndex}
                onClick={(e) => handleNavClick(e, '#localizacao')}
                className="block px-3 py-2.5 rounded-md text-brand-dark/85 hover:bg-brand-light text-base font-medium transition-colors"
              >
                Localização
              </a>

              <a
                href="/#faq"
                tabIndex={linkTabIndex}
                onClick={(e) => handleNavClick(e, '#faq')}
                className="block px-3 py-2.5 rounded-md text-brand-dark/85 hover:bg-brand-light text-base font-medium transition-colors"
              >
                Dúvidas Frequentes
              </a>

              <div className="pt-4 border-t border-brand-dark/10 px-3">
                <a
                  href={CHALE_INFO.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkTabIndex}
                  className="w-full bg-brand-medium hover:bg-brand-dark text-brand-cream py-3 rounded-full text-sm font-semibold text-center shadow transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                  id="mobile-cta-instagram"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Instagram size={16} strokeWidth={1.75} aria-hidden="true" />
                  Acompanhe a obra
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
