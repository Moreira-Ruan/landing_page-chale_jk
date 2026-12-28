import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { trackAnalyticsEvent } from '../services/analytics';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface PrivacyPolicyProps {
  onBackHome: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBackHome }) => {
  return (
    <section
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-brand-cream text-brand-ink"
      id="privacidade-page"
    >
      <div className="max-w-3xl mx-auto">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackHome();
          }}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-brand-dark hover:text-brand-medium transition-colors mb-8"
          id="privacy-back-home"
        >
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Voltar ao início</span>
        </a>

        <div className="mb-8">
          <span className="text-brand-medium font-semibold text-xs tracking-widest uppercase block mb-2 font-sans">
            Transparência
          </span>
          <h1 className="serif-title text-3xl sm:text-4xl text-brand-dark font-medium tracking-tight">
            Política de Privacidade
          </h1>
          <p className="text-sm sm:text-base text-brand-dark/80 mt-3 leading-relaxed">
            Aviso sobre o funcionamento técnico deste site do Chalé JK (Pirenópolis, Goiás).
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-brand-dark/85 leading-relaxed bg-brand-light/50 border border-brand-dark/10 rounded-3xl p-6 sm:p-8">
          <section className="space-y-2">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              1. Seleção de datas e consulta de hospedagem
            </h2>
            <p>
              Quando o fluxo de consulta de disponibilidade está ativo, o site permite selecionar datas de entrada e saída para hospedagem de 2 adultos. Essa seleção ocorre localmente no navegador apenas para montar a consulta, sem cadastro ou armazenamento permanente no site.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              2. Redirecionamento para WhatsApp e Airbnb
            </h2>
            <p>
              Ao escolher consultar pelo <strong>WhatsApp</strong>, o site gera localmente uma mensagem com as datas de entrada e saída e a quantidade de hóspedes (2 adultos) e abre a conversa externa no serviço do WhatsApp. As informações enviadas voluntariamente na conversa são utilizadas exclusivamente para atendimento e consulta de disponibilidade.
            </p>
            <p>
              Ao escolher verificar a disponibilidade no <strong>Airbnb</strong>, o visitante é redirecionado para a plataforma externa com os parâmetros de entrada, saída e quantidade de hóspedes (2 adultos) incluídos no endereço da página.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              3. Hospedagem, métricas, cookies e tipografia
            </h2>
            <p>
              Este site é hospedado na infraestrutura da Vercel e utiliza as ferramentas <strong>Vercel Web Analytics</strong> e <strong>Vercel Speed Insights</strong> para acompanhar estatísticas agregadas de acesso e métricas técnicas de desempenho (Core Web Vitals).
            </p>
            <p>
              Quando autorizado pelo visitante, o site também utiliza o <strong>Google Analytics 4 (GA4)</strong> com finalidade estritamente estatística, para compreender visualizações de página e rolagens e aprimorar a experiência de navegação. O carregamento do Google Analytics 4 utiliza o <strong>Google Consent Mode v2</strong> em modo básico: antes do aceite explícito, nenhum script ou cookie opcional do GA4 é carregado, e as permissões publicitárias permanecem negadas mesmo após o aceite.
            </p>
            <p>
              Sua escolha de aceitar ou recusar cookies opcionais fica registrada localmente no navegador (<code>localStorage</code>) por até 180 dias. Você pode revisar ou revogar seu consentimento a qualquer momento pelo link <strong>Preferências de cookies</strong> no rodapé do site, o que interrompe a coleta estatística e remove os cookies do Google Analytics acessíveis no domínio. Mais informações sobre o tratamento realizado pelo Google estão disponíveis na{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand-dark underline underline-offset-4 hover:text-brand-medium"
                id="privacy-google-link"
              >
                Política de Privacidade do Google
              </a>
              .
            </p>
            <p>
              As tipografias Lora e Inter são servidas localmente em formato WOFF2 a partir do próprio domínio do site, sem requisições externas ao Google Fonts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              4. Serviços de terceiros e navegação por GPS
            </h2>
            <p>
              O site disponibiliza links externos para <strong>WhatsApp</strong>, <strong>Airbnb</strong>, <strong>Instagram</strong>, <strong>Google Maps</strong> e <strong>Waze</strong>, incluindo tanto rotas direcionadas à localização da propriedade quanto rotas para pontos turísticos de Pirenópolis. Ao abrir qualquer um desses serviços, o visitante passa a utilizar plataformas de terceiros sujeitas às respectivas políticas de privacidade e termos de uso.
            </p>
          </section>

          <section className="space-y-2 pt-2 border-t border-brand-dark/10">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              5. Responsável pelo tratamento e solicitações
            </h2>
            <p>
              O responsável pelo tratamento dos dados relacionados ao atendimento é <strong>{SITE_CONFIG.contact.responsibleName}</strong>, anfitrião do <strong>{SITE_CONFIG.name}</strong> ({SITE_CONFIG.location.city}, {SITE_CONFIG.location.state}). O crédito de desenvolvimento exibido no rodapé refere-se apenas à autoria técnica do site e não define a {SITE_CONFIG.developer.name} como responsável pela hospedagem ou pelo tratamento dos dados.
            </p>
            <p>
              Canal oficial para dúvidas e solicitações de privacidade:{' '}
              <a
                href={buildWhatsAppUrl({ type: 'general' })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('whatsapp_inquiry_click', {
                    section: 'privacy_policy',
                    placement: 'controller_contact',
                    channel: 'whatsapp',
                    page_type: 'privacy',
                  })
                }
                className="font-semibold text-brand-dark underline underline-offset-4 hover:text-brand-medium"
                id="privacy-whatsapp-link"
              >
                WhatsApp do Chalé JK
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </section>
  );
};
