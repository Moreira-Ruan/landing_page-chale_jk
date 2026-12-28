import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { CalendarDays, Instagram, Menu, MessageCircle, X } from 'lucide-react';
import { Logo } from './Logo';
import { EFFECTIVE_FEATURES } from '../config/features';
import { shouldPlayInitialHeroSequence } from '../config/motion';
import { SITE_CONFIG } from '../config/site';
import { getAnalyticsPageType, trackAnalyticsEvent } from '../services/analytics';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface HeaderProps {
  currentPath?: string;
  onNavigate?: (path: string, hash?: string) => void;
}

type SectionKey = 'hero' | 'o-chale' | 'comodidades' | 'localizacao' | 'faq';

interface NavItem {
  key: SectionKey;
  label: string;
  mobileLabel: string;
  href: string;
  hash?: string;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'hero', label: 'Início', mobileLabel: 'Início', href: '/' },
  {
    key: 'o-chale',
    label: 'O Chalé',
    mobileLabel: 'O Chalé',
    href: '/#o-chale',
    hash: '#o-chale',
  },
  {
    key: 'comodidades',
    label: 'Comodidades',
    mobileLabel: 'Comodidades',
    href: '/#comodidades',
    hash: '#comodidades',
  },
  {
    key: 'localizacao',
    label: 'Localização',
    mobileLabel: 'Localização',
    href: '/#localizacao',
    hash: '#localizacao',
  },
  {
    key: 'faq',
    label: 'Dúvidas',
    mobileLabel: 'Dúvidas Frequentes',
    href: '/#faq',
    hash: '#faq',
  },
];

export const Header: React.FC<HeaderProps> = ({
  currentPath = '/',
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [playNavEntrance] = useState(() => shouldPlayInitialHeroSequence());
  const [isScrolled, setIsScrolled] = useState(false);
  const isHomePage = currentPath === '/';
  const [activeSection, setActiveSection] = useState<SectionKey | null>(() =>
    isHomePage ? 'hero' : null,
  );
  const shouldReduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const isInquiryEnabled = EFFECTIVE_FEATURES.availabilityInquiryEnabled;
  const whatsappUrl = buildWhatsAppUrl({ type: 'general' });

  // Detecta rolagem para transição discreta do fundo e borda/sombra
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scrollspy determinístico considerando todas as seções no DOM e a altura real do Header
  useEffect(() => {
    if (!isHomePage) {
      setActiveSection(null);
      return;
    }

    const sectionIds: SectionKey[] = [
      'hero',
      'o-chale',
      'comodidades',
      'localizacao',
      'faq',
    ];

    let rafId: number | null = null;

    const computeActiveSection = () => {
      rafId = null;
      const headerHeight =
        headerRef.current?.getBoundingClientRect().height ?? 96;
      const referenceY =
        headerHeight + Math.min(72, Math.round(window.innerHeight * 0.12));

      if (window.scrollY < 40) {
        setActiveSection('hero');
        return;
      }

      const docBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (docBottom && document.getElementById('faq')) {
        setActiveSection('faq');
        return;
      }

      let current: SectionKey = 'hero';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= referenceY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const scheduleCompute = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(computeActiveSection);
    };

    // Reavalia imediatamente ao entrar/voltar na home e após montagem tardia de seções
    computeActiveSection();
    const lateTimer = window.setTimeout(computeActiveSection, 120);

    window.addEventListener('scroll', scheduleCompute, { passive: true });
    window.addEventListener('resize', scheduleCompute, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.clearTimeout(lateTimer);
      window.removeEventListener('scroll', scheduleCompute);
      window.removeEventListener('resize', scheduleCompute);
    };
  }, [isHomePage]);

  // Fechamento por Escape e bloqueio de rolagem no body quando o menu mobile está aberto
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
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

  const ctaLabel = isInquiryEnabled
    ? 'Consultar disponibilidade'
    : 'Falar pelo WhatsApp';
  const CtaIcon = isInquiryEnabled ? CalendarDays : MessageCircle;

  return (
    <header
      ref={headerRef}
      className={`w-full z-40 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-200 border-b ${
        isScrolled
          ? 'bg-brand-cream/90 backdrop-blur-md border-brand-dark/12 shadow-[0_2px_16px_rgba(26,42,24,0.06)]'
          : 'bg-brand-cream border-brand-dark/8'
      }`}
      id="main-header"
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${
          playNavEntrance ? 'jk-nav-inner-enter' : ''
        }`}
      >
        <div className="flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] h-[76px] md:h-[96px] gap-4">
          {/* Coluna Esquerda: Navegação Desktop */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center space-x-3.5 lg:space-x-5 xl:space-x-6 justify-self-start whitespace-nowrap"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.key;
              return (
                <a
                  key={item.key}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.hash)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative py-2 text-[11px] lg:text-xs font-sans font-semibold uppercase tracking-[0.09em] xl:tracking-[0.11em] transition-colors duration-200 after:content-[''] after:absolute after:bottom-0.5 after:left-0 after:h-[1.5px] after:bg-brand-dark after:transition-[width] after:duration-200 ${
                    isActive
                      ? 'text-brand-dark after:w-full'
                      : 'text-brand-dark/80 hover:text-brand-dark after:w-0 hover:after:w-full'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Coluna Central: Logotipo perfeitamente centralizado na viewport no desktop */}
          <div className="flex items-center justify-start md:justify-center shrink-0 h-full py-1.5">
            <a
              href="/"
              onClick={(e) => handleNavClick(e)}
              className="inline-flex items-center h-full transition-transform duration-200 hover:scale-[1.02]"
              aria-label="Chalé JK — Voltar ao início"
            >
              <Logo cropped className="h-14 sm:h-16 md:h-20 w-auto" />
            </a>
          </div>

          {/* Coluna Direita: CTA Comercial Desktop */}
          <div className="hidden md:flex items-center justify-self-end whitespace-nowrap">
            {isInquiryEnabled ? (
              <a
                href="/#reservas"
                onClick={(e) => handleNavClick(e, '#reservas')}
                className="inline-flex items-center gap-2 bg-brand-dark hover:bg-brand-medium text-brand-cream px-5 py-2.5 rounded-full text-xs lg:text-sm font-medium tracking-normal transition-colors duration-200 min-h-[44px]"
                id="header-cta-primary"
              >
                <CtaIcon size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{ctaLabel}</span>
              </a>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('whatsapp_inquiry_click', {
                    section: 'header',
                    placement: 'desktop_cta',
                    channel: 'whatsapp',
                    page_type: getAnalyticsPageType(currentPath),
                  })
                }
                className="inline-flex items-center gap-2 bg-brand-dark hover:bg-brand-medium text-brand-cream px-5 py-2.5 rounded-full text-xs lg:text-sm font-medium tracking-normal transition-colors duration-200 min-h-[44px]"
                id="header-cta-primary"
              >
                <CtaIcon size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{ctaLabel}</span>
              </a>
            )}
          </div>

          {/* Botão do Menu Mobile (posição e área de toque mínima 44x44px preservadas) */}
          <div className="md:hidden flex items-center shrink-0">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="text-brand-dark hover:text-brand-medium inline-flex items-center justify-center w-11 h-11 rounded-md transition-colors active:scale-95"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={
                mobileMenuOpen
                  ? 'Fechar menu principal'
                  : 'Abrir menu principal'
              }
              id="mobile-menu-trigger"
            >
              <span
                className="relative flex h-6 w-6 items-center justify-center"
                aria-hidden="true"
              >
                <AnimatePresence initial={false}>
                  {mobileMenuOpen ? (
                    <m.span
                      key="close-icon"
                      initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                      transition={{ duration: iconDuration, ease: 'easeOut' }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <X size={24} strokeWidth={1.75} />
                    </m.span>
                  ) : (
                    <m.span
                      key="menu-icon"
                      initial={{ opacity: 0, rotate: 45, scale: 0.8 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: -45, scale: 0.8 }}
                      transition={{ duration: iconDuration, ease: 'easeOut' }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Menu size={24} strokeWidth={1.75} />
                    </m.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Gaveta Mobile com AnimatePresence */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <m.div
            key="mobile-drawer"
            initial={
              shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }
            }
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: enterDuration, ease: [0.22, 1, 0.36, 1] },
            }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, y: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    y: -8,
                    transition: { duration: exitDuration, ease: [0.4, 0, 1, 1] },
                  }
            }
            aria-hidden={!mobileMenuOpen}
            className="md:hidden bg-brand-cream border-b border-brand-dark/10"
            id="mobile-navigation-drawer"
          >
            <nav
              aria-label="Navegação mobile"
              className="px-4 pt-2 pb-6 space-y-1.5 shadow-inner"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  tabIndex={linkTabIndex}
                  onClick={(e) => handleNavClick(e, item.hash)}
                  className="flex items-center min-h-[44px] px-3 py-2.5 rounded-lg text-brand-dark/85 hover:bg-brand-light hover:text-brand-dark text-base font-medium transition-colors"
                >
                  {item.mobileLabel}
                </a>
              ))}

              <div className="pt-4 mt-3 border-t border-brand-dark/10 px-1 space-y-3">
                {isInquiryEnabled ? (
                  <a
                    href="/#reservas"
                    tabIndex={linkTabIndex}
                    onClick={(e) =>
                      handleNavClick(e, '#reservas')
                    }
                    className="w-full min-h-[46px] bg-brand-dark hover:bg-brand-medium text-brand-cream py-3 px-5 rounded-full text-sm font-medium text-center transition-colors duration-200 flex items-center justify-center gap-2"
                    id="mobile-cta-primary"
                  >
                    <CtaIcon size={17} strokeWidth={1.75} aria-hidden="true" />
                    <span>{ctaLabel}</span>
                  </a>
                ) : (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={linkTabIndex}
                    className="w-full min-h-[46px] bg-brand-dark hover:bg-brand-medium text-brand-cream py-3 px-5 rounded-full text-sm font-medium text-center transition-colors duration-200 flex items-center justify-center gap-2"
                    id="mobile-cta-primary"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      trackAnalyticsEvent('whatsapp_inquiry_click', {
                        section: 'header',
                        placement: 'mobile_menu',
                        channel: 'whatsapp',
                        page_type: getAnalyticsPageType(currentPath),
                      });
                    }}
                  >
                    <CtaIcon size={17} strokeWidth={1.75} aria-hidden="true" />
                    <span>{ctaLabel}</span>
                  </a>
                )}

                <a
                  href={SITE_CONFIG.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={linkTabIndex}
                  className="w-full min-h-[44px] text-brand-dark/75 hover:text-brand-dark py-2 px-3 rounded-lg text-sm font-normal flex items-center justify-center gap-2 transition-colors"
                  id="mobile-cta-instagram"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Instagram size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Instagram ({SITE_CONFIG.contact.instagramHandle})</span>
                </a>
              </div>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
};
