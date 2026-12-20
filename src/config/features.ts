export type SiteMode = 'pre-launch' | 'commercial';

export interface FeatureFlags {
  /** Modo geral de apresentação do site */
  siteMode: SiteMode;
  /** Habilita fluxo comercial de reservas/consultas */
  bookingsEnabled: boolean;
  /** Habilita consulta guiada de disponibilidade (datas e 2 adultos) */
  availabilityInquiryEnabled: boolean;
  /** Habilita canal de consulta via WhatsApp */
  whatsappChannelEnabled: boolean;
  /** Habilita acesso ao anúncio oficial no Airbnb */
  airbnbChannelEnabled: boolean;
  /** Exibe tarifas de diárias na interface */
  showPrices: boolean;
  /** Permite cálculo automático de estimativa de hospedagem */
  autoPriceCalculationEnabled: boolean;
  /** Habilita pagamentos online */
  paymentsEnabled: boolean;
  /** Habilita confirmação automática de reserva */
  autoConfirmationEnabled: boolean;
  /** Exibe campanhas promocionais sazonais ativas */
  promotionsEnabled: boolean;
  /** Exibe serviços adicionais opcionais */
  extrasEnabled: boolean;
  /** Exibe avaliações de hóspedes */
  reviewsEnabled: boolean;
  /** Exibe endereço exato publicamente quando confirmado */
  showExactLocation: boolean;
  /** Integração futura com calendário externo (ex.: iCal) */
  externalCalendarEnabled: boolean;
}

/**
 * Em desenvolvimento local (`vite dev`), habilitamos o fluxo de consulta comercial
 * (WhatsApp + Airbnb, sem preços/pagamentos) para validação.
 * No build de produção, permanece protegido como 'pre-launch' enquanto outras seções
 * ainda passam por atualização, bastando alterar `ENABLE_COMMERCIAL_INQUIRY` para
 * `true` quando todas as seções estiverem prontas para publicação.
 */
const VITE_ENV =
  typeof import.meta !== 'undefined'
    ? (
        import.meta as {
          env?: {
            DEV?: boolean;
            VITE_PREVIEW_PROMOTIONS?: string;
            VITE_ENABLE_COMMERCIAL_INQUIRY?: string;
          };
        }
      ).env
    : undefined;

const IS_LOCAL_DEV = Boolean(VITE_ENV?.DEV);

/**
 * Prévia de campanhas em rascunho permitida EXCLUSIVAMENTE em desenvolvimento local
 * com VITE_PREVIEW_PROMOTIONS=true. Em produção, permanece sempre false.
 */
export const IS_PROMOTION_PREVIEW =
  IS_LOCAL_DEV && VITE_ENV?.VITE_PREVIEW_PROMOTIONS === 'true';

/**
 * Em desenvolvimento local (`vite dev`), habilita por padrão o fluxo comercial de consultas
 * (a menos que `VITE_ENABLE_COMMERCIAL_INQUIRY=false`).
 * Em build de produção, permanece protegido em `'pre-launch'` quando a variável
 * `VITE_ENABLE_COMMERCIAL_INQUIRY` estiver ausente ou diferente de `'true'`.
 */
const ENV_COMMERCIAL_INQUIRY = VITE_ENV?.VITE_ENABLE_COMMERCIAL_INQUIRY;
export const ENABLE_COMMERCIAL_INQUIRY =
  ENV_COMMERCIAL_INQUIRY !== undefined
    ? ENV_COMMERCIAL_INQUIRY === 'true'
    : IS_LOCAL_DEV;

export const FEATURE_FLAGS: FeatureFlags = {
  siteMode: ENABLE_COMMERCIAL_INQUIRY ? 'commercial' : 'pre-launch',
  bookingsEnabled: ENABLE_COMMERCIAL_INQUIRY,
  availabilityInquiryEnabled: ENABLE_COMMERCIAL_INQUIRY,
  whatsappChannelEnabled: ENABLE_COMMERCIAL_INQUIRY,
  airbnbChannelEnabled: ENABLE_COMMERCIAL_INQUIRY,
  showPrices: false,
  autoPriceCalculationEnabled: false,
  paymentsEnabled: false,
  autoConfirmationEnabled: false,
  promotionsEnabled: ENABLE_COMMERCIAL_INQUIRY,
  extrasEnabled: false,
  reviewsEnabled: false,
  showExactLocation: true,
  externalCalendarEnabled: false,
};

/**
 * Verifica se um conjunto de flags possui dependências coerentes,
 * impedindo estados contraditórios (ex.: cálculo de preço ativo sem exibição de preços).
 */
export function resolveEffectiveFeatures(flags: FeatureFlags): FeatureFlags {
  const isCommercial = flags.siteMode === 'commercial';
  const bookingsEnabled = isCommercial && flags.bookingsEnabled;
  const availabilityInquiryEnabled =
    bookingsEnabled && flags.availabilityInquiryEnabled;
  const showPrices = bookingsEnabled && flags.showPrices;
  const autoPriceCalculationEnabled =
    showPrices && flags.autoPriceCalculationEnabled;

  return {
    siteMode: flags.siteMode,
    bookingsEnabled,
    availabilityInquiryEnabled,
    whatsappChannelEnabled:
      availabilityInquiryEnabled && flags.whatsappChannelEnabled,
    airbnbChannelEnabled:
      availabilityInquiryEnabled && flags.airbnbChannelEnabled,
    showPrices,
    autoPriceCalculationEnabled,
    paymentsEnabled: bookingsEnabled && flags.paymentsEnabled,
    autoConfirmationEnabled:
      bookingsEnabled && flags.autoConfirmationEnabled,
    promotionsEnabled: isCommercial && flags.promotionsEnabled,
    extrasEnabled: bookingsEnabled && flags.extrasEnabled,
    reviewsEnabled: isCommercial && flags.reviewsEnabled,
    showExactLocation: flags.showExactLocation,
    externalCalendarEnabled:
      bookingsEnabled && flags.externalCalendarEnabled,
  };
}

export const EFFECTIVE_FEATURES: FeatureFlags =
  resolveEffectiveFeatures(FEATURE_FLAGS);
