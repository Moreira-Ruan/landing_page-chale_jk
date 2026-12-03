import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { CHALE_INFO } from '../data';

interface PrivacyPolicyProps {
  onBackHome: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBackHome }) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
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
            Aviso sobre o funcionamento técnico deste site institucional do Chalé JK (Pirenópolis, Goiás).
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-brand-dark/85 leading-relaxed bg-brand-light/50 border border-brand-dark/10 rounded-3xl p-6 sm:p-8">
          <section className="space-y-2">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              1. Hospedagem e métricas da Vercel
            </h2>
            <p>
              Este site é hospedado na infraestrutura da Vercel e utiliza os recursos Vercel Web Analytics e Vercel Speed Insights para acompanhar estatísticas agregadas de acesso e métricas técnicas de desempenho (Core Web Vitals), sem formulário de cadastro e sem uso de cookies opcionais de publicidade.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              2. Carregamento de fontes externas (Google Fonts)
            </h2>
            <p>
              Enquanto o carregamento externo via Google Fonts estiver ativo no site, o navegador do visitante realiza requisições aos servidores do Google para baixar as tipografias Lora e Inter, o que envolve o envio técnico do endereço IP e cabeçalhos padrão de navegação.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              3. Contato voluntário pelo WhatsApp
            </h2>
            <p>
              O site não coleta dados diretamente por formulários. Quando o visitante escolhe entrar em contato pelo WhatsApp, as informações enviadas voluntariamente na conversa são utilizadas exclusivamente para responder a dúvidas sobre o andamento da obra e a futura abertura das reservas.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              4. Links para serviços de terceiros
            </h2>
            <p>
              Ao abrir os links externos disponíveis no site para <strong>WhatsApp</strong>, <strong>Instagram</strong>, <strong>Google Maps</strong> ou <strong>Waze</strong>, o visitante passa a utilizar plataformas de terceiros que possuem políticas de privacidade e termos próprios.
            </p>
          </section>

          <section className="space-y-2 pt-2 border-t border-brand-dark/10">
            <h2 className="serif-title text-xl text-brand-dark font-medium">
              5. Responsável pelo tratamento e solicitações
            </h2>
            <p>
              O controlador dos dados relacionados ao atendimento é <strong>Joel Júnior</strong>, responsável pelo <strong>Chalé JK</strong> (Pirenópolis, Goiás). O crédito de desenvolvimento exibido no rodapé refere-se apenas à autoria técnica do site e não define a GDR Tech como controladora dos dados.
            </p>
            <p>
              Canal oficial para dúvidas e solicitações de privacidade:{' '}
              <a
                href={CHALE_INFO.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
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
    </motion.section>
  );
};
