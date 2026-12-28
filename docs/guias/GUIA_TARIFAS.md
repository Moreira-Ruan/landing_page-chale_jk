# Guia Prático de Tarifas e Regras Comerciais — Chalé JK Pirenópolis

Este guia explica onde ficam centralizadas as tarifas, feriados, bloqueios, descontos e pacotes especiais do Chalé JK, e como ajustá-los sem alterar componentes visuais.

> **Importante:** todos os valores monetários no código são armazenados em **centavos inteiros** (ex.: `R$ 649,00` → `64900`) para evitar erros de ponto flutuante.

---

## 1. Onde alterar cada configuração

| O que alterar | Arquivo | Chave / Estrutura |
| :--- | :--- | :--- |
| **Valores das diárias (seg–dom)** | `src/config/pricing.ts` | `PRICING_CONFIG.nightlyRatesByWeekday` (`0` = domingo … `6` = sábado) |
| **Dias que acionam mínimo de final de semana** | `src/config/pricing.ts` | `PRICING_CONFIG.weekendRuleDays` (`[5, 6, 0]` — sexta, sábado e domingo) |
| **Estadia mínima comum / final de semana** | `src/config/pricing.ts` | `commonMinimumNights` (`1`) e `weekendMinimumNights` (`2`) |
| **Desconto para estadias prolongadas** | `src/config/pricing.ts` | `PRICING_CONFIG.extendedStayDiscount` (`enabled`, `minNights: 3`, `percentage: 10`) |
| **Sinal e parcelamento** | `src/config/pricing.ts` | `depositPercentage` (`30`), `depositDeadlineHours` (`24`), `maxInstallments` (`12`) |
| **Pacote de Réveillon 2027** | `src/config/pricing.ts` | `PRICING_CONFIG.reveillonPackage` |
| **Feriados e períodos comerciais** | `src/config/holidays.ts` | `HOLIDAYS` (`active`, `priority`, `nightlyRateCents`, `startDate`, `endDate`) |
| **Motor de cálculo e agrupamento visual** | `src/utils/pricing.ts` | `calculatePricingQuote()` e `buildQuoteBreakdownLines()` |
| **Data de abertura e bloqueios manuais** | `src/config/availability.ts` | `OPENING_DATE` (`'2026-12-26'`) e `MANUAL_BLOCKED_PERIODS` |
| **Calendário e resumo integrados** | `src/components/BookingCalendar.tsx`, `src/components/BookingSummaryModal.tsx` | Consomem `calculatePricingQuote()` sem cálculos duplicados |
| **Mensagem automática WhatsApp** | `src/utils/whatsapp.ts` | `buildWhatsAppMessage()` com orçamento dinâmico ou consulta manual |

---

## 2. Ordem de Prioridade das Regras

Ao chamar `calculatePricingQuote({ checkIn, checkOut })` em `src/utils/pricing.ts`, o motor avalia exatamente nesta ordem:

1. **Validação das datas** (`AAAA-MM-DD`, calendário real inclusive ano bissexto, `checkOut > checkIn`, não passada em `America/Sao_Paulo`).
2. **Data de abertura** (`checkIn >= 2026-12-26`).
3. **Bloqueios e indisponibilidade** (intervalos semiabertos `[startDate, endDate)` — inclui entrada e exclui saída).
4. **Pacotes especiais elegíveis** (Réveillon 2027 — tem prioridade sobre a regra geral de feriados).
5. **Feriados** (se ao menos uma noite hospedada for feriado ativo, **todas** as noites da reserva passam para `R$ 899,00`, sem desconto).
6. **Tarifas normais por noite** e validação de mínimo de 2 noites em finais de semana.
7. **Desconto de estadia prolongada** (`10%` para `3+` noites em períodos comuns/finais de semana sem feriado ou pacote).
8. **Sinal e saldo** (`sinal = Math.round(total * 30 / 100)`, `saldo = total - sinal`, garantindo `sinal + saldo === total`).

---

## 3. Exemplos Financeiros Reais

- **Segunda a terça (1 noite):** `R$ 649,00` (sinal `R$ 194,70` + saldo `R$ 454,30`).
- **Quinta a sexta (1 noite):** `R$ 749,00` (quinta não aciona mínimo de final de semana).
- **Sexta a domingo (2 noites):** `R$ 749,00 + R$ 799,00 = R$ 1.548,00`.
- **Segunda a quinta (3 noites):** subtotal `R$ 1.947,00` − `10%` (`R$ 194,70`) = **`R$ 1.752,30`** (sinal `R$ 525,69` + saldo `R$ 1.226,61`).
- **Quinta a domingo (3 noites):** `R$ 749 + R$ 749 + R$ 799 = R$ 2.297,00` − `10%` (`R$ 229,70`) = **`R$ 2.067,30`**.
- **Sexta a segunda (3 noites):** `R$ 749 + R$ 799 + R$ 799 = R$ 2.347,00` − `10%` (`R$ 234,70`) = **`R$ 2.112,30`**.
- **3 noites contendo feriado (ex.: 19 a 22/04/2027):** `3 × R$ 899,00` = **`R$ 2.697,00`** (sem desconto).
- **Réveillon (29/12/2026 a 01/01/2027, 3 noites):** `3 × R$ 1.249,00` = **`R$ 3.747,00`** (sinal `R$ 1.124,10` + saldo `R$ 2.622,90`).

---

## 4. Interpretações Provisórias (Pendentes de Confirmação Comercial)

1. **Desconto de 10% nas noites adicionais do Réveillon (Opção A):** aplicado **exclusivamente** às noites extras a partir da 4ª noite, preservando integralmente o pacote principal de `R$ 3.747,00` — sujeito à confirmação definitiva do proprietário. Pode ser desligado em `PRICING_CONFIG.reveillonPackage.additionalNightsDiscount.enabled = false`.
2. **Pontos facultativos e feriados locais (`src/config/holidays.ts`):** Carnaval e Corpus Christi estão cadastrados como períodos comerciais **inativos** (`active: false`) até decisão comercial; Festa do Divino e eventuais decretos municipais/estaduais de 26/07 e 24/10 permanecem para confirmação.
