import { SITE_CONFIG } from '../config/site';
import type { BookingInquiryInput, ExtraService, PriceEstimateResult } from '../types/booking';
import type { PricingQuoteResult } from '../types/pricing';
import type { PromotionCampaign } from '../types/promotion';
import { formatCurrencyBRL } from './currency';
import { calculateNights, formatDatePtBr } from './dates';
import { buildQuoteBreakdownLines } from './pricing';

export type WhatsAppInquiryPayload =
  | {
      type: 'general';
      customMessage?: string;
    }
  | {
      type: 'location';
    }
  | {
      type: 'availability';
      inquiry: BookingInquiryInput;
      quote?: PricingQuoteResult;
      estimate?: PriceEstimateResult;
      extras?: ExtraService[];
    }
  | {
      type: 'promotion';
      campaign: PromotionCampaign;
      adults?: number;
      notes?: string;
    }
  | {
      type: 'extra';
      extra: ExtraService;
      notes?: string;
    };

/**
 * Monta o texto estruturado da consulta para o WhatsApp em português brasileiro.
 * Não presume confirmação de reserva — trata sempre como consulta de disponibilidade/informações.
 */
export function buildWhatsAppMessage(payload: WhatsAppInquiryPayload): string {
  switch (payload.type) {
    case 'general':
      return (
        payload.customMessage?.trim() ||
        `Olá, Joel! Gostaria de mais informações sobre a hospedagem no ${SITE_CONFIG.name} em ${SITE_CONFIG.location.city}.`
      );

    case 'location':
      return `Olá, Joel! Conheci o ${SITE_CONFIG.name} pelo site e gostaria de saber mais sobre a localização e o acesso à propriedade.`;

    case 'availability': {
      const { inquiry, quote } = payload;
      const nights =
        quote && quote.nights > 0
          ? quote.nights
          : calculateNights(inquiry.checkIn, inquiry.checkOut);
      const nightsText =
        nights && nights > 0
          ? `${nights} ${nights === 1 ? 'noite' : 'noites'}`
          : 'A confirmar';
      const isCampaignInquiry = Boolean(inquiry.promotionSlug);
      const openingLine =
        isCampaignInquiry && quote?.appliedCampaign
          ? `Olá, Joel! Conheci o Chalé JK pelo site e gostaria de consultar a disponibilidade para o ${quote.appliedCampaign.name}.`
          : 'Olá, Joel! Conheci o Chalé JK pelo site e gostaria de consultar a disponibilidade para uma hospedagem a dois.';

      const lines: string[] = [
        openingLine,
        '',
        '*Detalhes da estadia*',
        '',
        `Entrada: ${formatDatePtBr(inquiry.checkIn)}`,
        `Saída: ${formatDatePtBr(inquiry.checkOut)}`,
        `Duração: ${nightsText}`,
        `Hóspedes: ${quote?.adults ?? inquiry.adults ?? 2} adultos`,
      ];

      if (quote?.requiresManualConsultation) {
        lines.push(
          '',
          'Este período possui condições especiais. Poderia me informar a disponibilidade, o orçamento e as condições para realizarmos a reserva?',
        );
        return lines.join('\n');
      }

      if (quote?.valid && quote.totalCents !== null) {
        const breakdownLines = buildQuoteBreakdownLines(quote);
        const totalStr = formatCurrencyBRL(quote.totalCents);
        const depositStr = formatCurrencyBRL(quote.depositCents);
        const balanceStr = formatCurrencyBRL(quote.remainingBalanceCents);

        lines.push('', '*Orçamento estimado pelo site*', '');

        if (quote.appliedRateType === 'reveillon_package') {
          for (const item of breakdownLines) {
            const val = formatCurrencyBRL(item.amountCents);
            if (!val) continue;
            if (item.kind === 'base') {
              lines.push(`Pacote de Réveillon: ${val}`);
            } else {
              lines.push(`${item.label}: ${val}`);
            }
          }
        } else if (quote.appliedRateType === 'holiday') {
          const subtotalStr = formatCurrencyBRL(quote.subtotalCents);
          if (subtotalStr) {
            lines.push(`Diárias de feriado: ${subtotalStr}`);
          }
        } else {
          const subtotalStr = formatCurrencyBRL(quote.subtotalCents);
          if (subtotalStr) {
            lines.push(`Diárias: ${subtotalStr}`);
          }
          const discountItem = breakdownLines.find(
            (item) => item.kind === 'discount',
          );
          if (discountItem) {
            const discountStr = formatCurrencyBRL(discountItem.amountCents);
            if (discountStr) {
              lines.push(`${discountItem.label}: ${discountStr}`);
            }
          }
        }

        lines.push('Taxa de limpeza: Inclusa');

        if (totalStr) {
          lines.push('', `*Total estimado: ${totalStr}*`);
        }

        if (depositStr && balanceStr) {
          lines.push(
            '',
            `Sinal de 30%: ${depositStr}`,
            `Restante no check-in: ${balanceStr}`,
          );
        }
      }

      if (inquiry.notes?.trim()) {
        lines.push('', `*Observações:* ${inquiry.notes.trim()}`);
      }

      lines.push(
        '',
        isCampaignInquiry
          ? 'Poderia confirmar a disponibilidade para essas datas?'
          : 'Poderia confirmar a disponibilidade e as condições para realizarmos a reserva?',
      );
      return lines.join('\n');
    }

    case 'promotion': {
      const { campaign, notes } = payload;
      if (campaign.whatsappMessage) {
        return campaign.whatsappMessage;
      }

      const cleanCampaignName = campaign.name.replace(' no Chalé JK', '');

      if (campaign.flexibleDates) {
        const formattedPrice = formatCurrencyBRL(campaign.totalPriceCents);
        const nightsCount = campaign.flexibleDates.mainPackageNights;
        const nightsWord = nightsCount === 3 ? 'três noites' : `${nightsCount} noites`;
        const lines: string[] = [
          `Olá, Joel! Conheci o Chalé JK pelo site e tenho interesse no pacote de ${cleanCampaignName} para ${campaign.capacity} pessoas.`,
          '',
          formattedPrice
            ? `Gostaria de consultar a disponibilidade do pacote de ${nightsWord}, no valor de ${formattedPrice}, e saber mais sobre as condições de reserva.`
            : `Gostaria de consultar a disponibilidade do pacote de ${nightsWord} e saber mais sobre as condições de reserva.`,
        ];
        if (notes?.trim()) {
          lines.push('', `*Observações:* ${notes.trim()}`);
        }
        return lines.join('\n');
      }

      if (campaign.checkInDate && campaign.checkOutDate) {
        const nights = calculateNights(campaign.checkInDate, campaign.checkOutDate);
        const nightsText =
          nights && nights > 0
            ? `${nights} ${nights === 1 ? 'noite' : 'noites'}`
            : 'A confirmar';
        const lines: string[] = [
          `Olá, Joel! Conheci o Chalé JK pelo site e tenho interesse no pacote de ${campaign.name.replace(' no Chalé JK', '')}.`,
          '',
          `*Entrada:* ${formatDatePtBr(campaign.checkInDate)}`,
          `*Saída:* ${formatDatePtBr(campaign.checkOutDate)}`,
          `*Duração:* ${nightsText}`,
          `*Hóspedes:* ${campaign.capacity ?? 2} adultos`,
          '',
          'Poderia confirmar a disponibilidade e as condições de pagamento?',
        ];
        if (notes?.trim()) {
          lines.push(`*Observações:* ${notes.trim()}`);
        }
        return lines.join('\n');
      }

      const lines: string[] = [
        `Olá, Joel! Conheci o Chalé JK pelo site e tenho interesse em passar o ${campaign.name.replace(' no Chalé JK', '')} em Pirenópolis.`,
        '',
        'Gostaria de consultar a disponibilidade para duas pessoas, o valor do pacote e as condições de pagamento.',
      ];
      if (notes?.trim()) {
        lines.push(`*Observações:* ${notes.trim()}`);
      }
      return lines.join('\n');
    }

    case 'extra': {
      const lines: string[] = [
        `Olá! Gostaria de consultar o serviço adicional "${payload.extra.name}" no ${SITE_CONFIG.name}.`,
      ];
      if (payload.notes?.trim()) {
        lines.push(`- Observações: ${payload.notes.trim()}`);
      }
      return lines.join('\n');
    }
  }
}

/**
 * Gera a URL de atendimento do WhatsApp.
 * - Quando `whatsappDirectNumber` estiver configurado (apenas dígitos, com DDI), usa `https://wa.me/{numero}?text=...`.
 * - Enquanto o número direto estiver pendente (`null`), preserva o link encurtado atual (`wa.link/h1aq0t`)
 *   sem anexar parâmetros dinâmicos incompatíveis.
 */
export function buildWhatsAppUrl(
  payload: WhatsAppInquiryPayload = { type: 'general' },
  directNumberOverride?: string | null,
): string {
  const rawNumber =
    directNumberOverride !== undefined
      ? directNumberOverride
      : SITE_CONFIG.contact.whatsappDirectNumber;

  const normalizedNumber = rawNumber ? rawNumber.replace(/\D/g, '') : '';

  if (normalizedNumber.length >= 10) {
    const message = buildWhatsAppMessage(payload);
    return `https://wa.me/${normalizedNumber}?text=${encodeURIComponent(message)}`;
  }

  return SITE_CONFIG.contact.whatsappShortUrl;
}
