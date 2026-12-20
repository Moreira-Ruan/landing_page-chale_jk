import { getAllBlockedPeriods } from '../config/availability';
import type { AvailabilityBlock } from '../types/pricing';
import type { PromotionCampaign, PromotionStatus } from '../types/promotion';
import { findBlockedNightsInStay, isNightBlocked } from './bookingRules';
import {
  addDays,
  compareISODates,
  enumerateStayNights,
  getTodayInSaoPaulo,
  isValidISODate,
} from './dates';

/**
 * Verifica se ainda existe ao menos uma combinação elegível de estadia mínima
 * (ex.: 3 noites) contendo a noite obrigatória da virada sem sobreposição com bloqueios.
 */
export function hasEligibleFlexibleCombination(
  flexibleDates: NonNullable<PromotionCampaign['flexibleDates']>,
  minimumNights: number,
  blockedPeriods: AvailabilityBlock[],
  todayStr: string = getTodayInSaoPaulo(),
): boolean {
  const { firstEligibleCheckIn, mandatoryTurnNight } = flexibleDates;
  if (
    !isValidISODate(firstEligibleCheckIn) ||
    !isValidISODate(mandatoryTurnNight)
  ) {
    return false;
  }

  const effectiveStart =
    isValidISODate(todayStr) &&
    compareISODates(todayStr, firstEligibleCheckIn) > 0
      ? todayStr
      : firstEligibleCheckIn;

  if (compareISODates(effectiveStart, mandatoryTurnNight) > 0) {
    return false;
  }

  if (isNightBlocked(mandatoryTurnNight, blockedPeriods)) {
    return false;
  }

  let candidateCheckIn = effectiveStart;
  while (compareISODates(candidateCheckIn, mandatoryTurnNight) <= 0) {
    const minCheckOutForTurn = addDays(mandatoryTurnNight, 1);
    const minCheckOutForDuration = addDays(candidateCheckIn, minimumNights);
    const candidateCheckOut =
      compareISODates(minCheckOutForDuration, minCheckOutForTurn) > 0
        ? minCheckOutForDuration
        : minCheckOutForTurn;

    const stayNights = enumerateStayNights(candidateCheckIn, candidateCheckOut);
    if (findBlockedNightsInStay(stayNights, blockedPeriods).length === 0) {
      return true;
    }

    candidateCheckIn = addDays(candidateCheckIn, 1);
  }

  return false;
}

/**
 * Resolve o estado efetivo da campanha considerando a data atual em America/Sao_Paulo
 * e eventuais bloqueios de calendário (manuais ou futura integração iCal):
 * - Para pacotes flexíveis (ex.: Réveillon), encerra automaticamente após `mandatoryTurnNight`
 *   ou marca como esgotado se não houver mais nenhuma combinação elegível para a virada.
 * - Para pacotes de datas fixas, encerra automaticamente quando `checkOutDate` já passou.
 * - Se `status === 'scheduled'`, avalia `publishStartDate` e `publishEndDate`.
 */
export function resolveEffectivePromotionStatus(
  campaign: PromotionCampaign,
  todayStr: string = getTodayInSaoPaulo(),
  blockedPeriods: AvailabilityBlock[] = getAllBlockedPeriods(),
): PromotionStatus {
  if (campaign.flexibleDates) {
    const { mandatoryTurnNight } = campaign.flexibleDates;
    if (
      isValidISODate(mandatoryTurnNight) &&
      isValidISODate(todayStr) &&
      compareISODates(todayStr, mandatoryTurnNight) > 0
    ) {
      if (
        campaign.status === 'active' ||
        campaign.status === 'scheduled' ||
        campaign.status === 'sold_out'
      ) {
        return 'ended';
      }
    }

    if (
      (campaign.status === 'active' || campaign.status === 'scheduled') &&
      !hasEligibleFlexibleCombination(
        campaign.flexibleDates,
        campaign.minimumNights ?? campaign.flexibleDates.mainPackageNights,
        blockedPeriods,
        todayStr,
      )
    ) {
      return 'sold_out';
    }
  }

  if (
    campaign.checkOutDate &&
    isValidISODate(campaign.checkOutDate) &&
    isValidISODatesOrder(todayStr, campaign.checkOutDate) >= 0
  ) {
    if (
      campaign.status === 'active' ||
      campaign.status === 'scheduled' ||
      campaign.status === 'sold_out'
    ) {
      return 'ended';
    }
  }

  if (campaign.status === 'scheduled') {
    if (
      campaign.publishStartDate &&
      isValidISODate(campaign.publishStartDate) &&
      compareISODates(todayStr, campaign.publishStartDate) < 0
    ) {
      return 'scheduled';
    }
    if (
      campaign.publishEndDate &&
      isValidISODate(campaign.publishEndDate) &&
      compareISODates(todayStr, campaign.publishEndDate) > 0
    ) {
      return 'ended';
    }
    return 'active';
  }

  return campaign.status;
}

function isValidISODatesOrder(a: string, b: string): number {
  if (!isValidISODate(a) || !isValidISODate(b)) return -1;
  return compareISODates(a, b);
}

export interface PromotionVisibilityOptions {
  isPreview: boolean;
  promotionsEnabled?: boolean;
  todayStr?: string;
  blockedPeriods?: AvailabilityBlock[];
}

/**
 * Define se a campanha pode ser exibida na faixa de topo e no banner da home.
 * - Em prévia local (DEV + VITE_PREVIEW_PROMOTIONS=true): permite visualizar 'draft' e 'active'.
 * - Em produção comercial: apenas campanhas efetivamente 'active' com `promotionsEnabled`.
 */
export function isPromotionFeaturedOnHome(
  campaign: PromotionCampaign,
  options: PromotionVisibilityOptions,
): boolean {
  const effectiveStatus = resolveEffectivePromotionStatus(
    campaign,
    options.todayStr,
    options.blockedPeriods,
  );
  if (options.isPreview && campaign.status === 'draft') {
    return true;
  }
  if (options.promotionsEnabled === false && !options.isPreview) {
    return false;
  }
  return effectiveStatus === 'active';
}

/**
 * Define se a rota exclusiva da campanha pode ser acessada pelo visitante.
 * - 'draft': acessível apenas em prévia local.
 * - 'scheduled' (antes da data de início): inacessível em produção.
 * - 'active', 'sold_out' e 'ended': acessíveis quando o módulo promocional está habilitado.
 */
export function isPromotionPageAccessible(
  campaign: PromotionCampaign,
  options: PromotionVisibilityOptions,
): boolean {
  const effectiveStatus = resolveEffectivePromotionStatus(
    campaign,
    options.todayStr,
    options.blockedPeriods,
  );

  if (effectiveStatus === 'draft') {
    return options.isPreview;
  }
  if (effectiveStatus === 'scheduled') {
    return options.isPreview;
  }
  if (options.promotionsEnabled === false && !options.isPreview) {
    return false;
  }
  return (
    effectiveStatus === 'active' ||
    effectiveStatus === 'sold_out' ||
    effectiveStatus === 'ended'
  );
}
