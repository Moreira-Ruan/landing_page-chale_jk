import { getAllBlockedPeriods } from '../config/availability';
import { EFFECTIVE_FEATURES, IS_PROMOTION_PREVIEW } from '../config/features';
import { PRICING_CONFIG } from '../config/pricing';
import type { AvailabilityBlock } from '../types/pricing';
import type { PromotionCampaign } from '../types/promotion';
import { calculateNights } from '../utils/dates';
import {
  isPromotionFeaturedOnHome,
  isPromotionPageAccessible,
} from '../utils/promotions';
import { ACCOMMODATION } from './accommodation';

function buildCampaign(
  campaign: Omit<PromotionCampaign, 'calculatedNights'>,
): PromotionCampaign {
  const calculatedNights =
    campaign.checkInDate && campaign.checkOutDate
      ? calculateNights(campaign.checkInDate, campaign.checkOutDate)
      : null;

  return {
    ...campaign,
    calculatedNights:
      calculatedNights !== null && calculatedNights > 0
        ? calculatedNights
        : null,
  };
}

const reveillonConfig = PRICING_CONFIG.reveillonPackage;
const reveillonMainTotalCents =
  reveillonConfig.mainPackageNights * reveillonConfig.nightlyRateCents;

/**
 * Campanhas promocionais sazonais do Chalé JK Pirenópolis.
 * Os valores financeiros são derivados diretamente de `PRICING_CONFIG`.
 */
export const PROMOTIONS: PromotionCampaign[] = [
  buildCampaign({
    id: reveillonConfig.id,
    slug: 'reveillon-em-pirenopolis',
    name: `${reveillonConfig.name} no Chalé JK`,
    title: 'Réveillon 2027 em Pirenópolis para Casal | Chalé JK',
    subtitle:
      'Uma experiência de descanso, privacidade e contato com a natureza para celebrar a chegada do novo ano a dois.',
    description:
      'Passe o Réveillon 2027 em um chalé para casal em Pirenópolis, com hidromassagem aquecida, deck e fogueira. Pacote de três noites por R$ 3.747.',
    desktopImage: null,
    mobileImage: null,
    publishStartDate: null,
    publishEndDate: null,
    checkInDate: null,
    checkOutDate: null,
    minimumNights: reveillonConfig.minimumNights,
    flexibleDates: {
      firstEligibleCheckIn: reveillonConfig.firstEligibleCheckIn,
      mandatoryTurnNight: reveillonConfig.mandatoryTurnNight,
      mainPackageNights: reveillonConfig.mainPackageNights,
      nightlyRateCents: reveillonConfig.nightlyRateCents,
    },
    capacity: reveillonConfig.capacityAdults,
    totalPriceCents: reveillonMainTotalCents,
    depositPercentage: PRICING_CONFIG.depositPercentage,
    checkInTime: ACCOMMODATION.checkInTime.value,
    checkOutTime: ACCOMMODATION.checkOutTime.value,
    includedBenefits: [],
    extraServiceIds: [],
    specialRules: [
      'A hospedagem deve incluir obrigatoriamente a noite de 31/12/2026 para 01/01/2027.',
      'Check-in a partir das 14h e check-out até as 11h, com recepção presencial.',
      'Hospedagem exclusiva para um casal de adultos.',
    ],
    paymentConditions:
      'Restante de 70% no check-in. Pagamento via Pix, dinheiro ou cartão (parcelamento em até 12x com acréscimos).',
    cancellationPolicy: ACCOMMODATION.cancellationPolicy.value,
    airbnbAvailable: false,
    moments: [
      {
        id: 'relax-verde',
        eyebrow: 'RELAXE COM VISTA PARA O VERDE',
        description:
          'Banheira de hidromassagem aquecida para duas pessoas, junto à fachada envidraçada.',
        imageSlug: 'hidromassagem',
      },
      {
        id: 'desacelere-deck',
        eyebrow: 'DESACELERE NO DECK',
        description:
          'Deck de madeira com rede suspensa e vista para a vegetação nativa.',
        imageSlug: 'fachada',
      },
      {
        id: 'noites-ar-livre',
        eyebrow: 'NOITES AO AR LIVRE',
        description:
          'Espaço para fogueira com varal de luzes e um kit de lenha incluso por diária.',
        iconName: 'FlameKindling',
      },
    ],
    faqs: [],
    whatsappMessage: null,
    theme: {
      announcementDesktopText:
        'Réveillon 2027 em Pirenópolis · Pacote de 3 noites a partir de 29/12',
      announcementMobileText: 'Réveillon 2027 · Pacote de 3 noites',
      bannerEyebrow: 'RÉVEILLON 2027',
      bannerTitle: 'Uma virada de ano a dois',
      bannerDescription:
        'Comece 2027 em meio à natureza, com hidromassagem aquecida, deck e fogueira no Chalé JK.',
      bannerCtaLabel: 'Conhecer o pacote',
      bannerImageSlug: 'fachada-horizontal',
      heroEyebrow: 'RÉVEILLON 2027 · PIRENÓPOLIS, GO',
      heroTitlePrefix: 'Uma virada de ano ',
      heroTitleItalic: 'só de vocês.',
      heroSubtitle:
        'Celebrem a chegada de 2027 em um refúgio exclusivo para dois, cercado pela natureza, com hidromassagem aquecida e noites junto à fogueira.',
      heroPrimaryCtaLabel: 'Conhecer o pacote',
      heroSecondaryCtaLabel: 'Consultar pelo WhatsApp',
      heroImageSlug: 'sala-horizontal',
      packageSectionTitle: 'Seu Réveillon no Chalé JK',
      momentsSectionTitle: 'Momentos para compartilhar',
    },
    seo: {
      title: 'Réveillon 2027 em Pirenópolis para Casal | Chalé JK',
      description:
        'Passe o Réveillon 2027 em um chalé para casal em Pirenópolis, com hidromassagem aquecida, deck e fogueira. Pacote de três noites por R$ 3.747.',
      canonicalPath: '/reveillon-em-pirenopolis',
    },
    status: 'active',
  }),
];

export function getFeaturedHomePromotions(
  todayStr?: string,
  extraBlockedPeriods: AvailabilityBlock[] = [],
): PromotionCampaign[] {
  const blockedPeriods = getAllBlockedPeriods(extraBlockedPeriods);
  return PROMOTIONS.filter((campaign) =>
    isPromotionFeaturedOnHome(campaign, {
      isPreview: IS_PROMOTION_PREVIEW,
      promotionsEnabled: EFFECTIVE_FEATURES.promotionsEnabled,
      todayStr,
      blockedPeriods,
    }),
  );
}

export function getAccessiblePromotionBySlug(
  slug: string,
  todayStr?: string,
  extraBlockedPeriods: AvailabilityBlock[] = [],
): PromotionCampaign | null {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  const found = PROMOTIONS.find((campaign) => campaign.slug === cleanSlug);
  if (!found) return null;

  const blockedPeriods = getAllBlockedPeriods(extraBlockedPeriods);
  return isPromotionPageAccessible(found, {
    isPreview: IS_PROMOTION_PREVIEW,
    promotionsEnabled: EFFECTIVE_FEATURES.promotionsEnabled,
    todayStr,
    blockedPeriods,
  })
    ? found
    : null;
}
