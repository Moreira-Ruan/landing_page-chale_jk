# Documentação de Analytics e Eventos — Chalé JK Pirenópolis

Esta documentação descreve a arquitetura de mensuração com **Google Analytics 4 (`G-MPJTGYTBPQ`)**, **Google Consent Mode v2 (modo básico)** e o funil de eventos personalizados implementado em [src/services/analytics.ts](../src/services/analytics.ts).

---

## 1. Estratégia de Consentimento e Privacidade

- **Modo básico (Consent Mode v2):** antes do aceite explícito no banner de cookies, `analytics_storage`, `ad_storage`, `ad_user_data` e `ad_personalization` permanecem `denied` e nenhum script (`gtag.js`) ou requisição ao Google Analytics é executado.
- **Após aceite explícito:** apenas `analytics_storage` passa para `granted`; as permissões publicitárias permanecem sempre `denied`.
- **Ambiente restrito:** a inicialização ocorre exclusivamente em builds de produção (`import.meta.env.PROD === true`) no domínio oficial (`www.chalejkpiri.com.br` / `chalejkpiri.com.br`), permanecendo bloqueada em `localhost` e previews da Vercel (`*.vercel.app`).
- **Persistência e revogação:** a escolha é salva no `localStorage` (`chale_jk_cookie_consent`) por **180 dias**. O visitante pode revisar ou revogar a qualquer momento pelo link **Preferências de cookies** no rodapé, ativando `ga-disable-G-MPJTGYTBPQ`, retornando `analytics_storage` para `denied` e removendo cookies `_ga*` acessíveis.
- **Dados proibidos:** nunca são enviados nomes, telefones, e-mails, mensagens do WhatsApp, datas individuais de check-in/check-out ou URLs externas de reserva. URLs e parâmetros são filtrados por `sanitizeAnalyticsUrl` e `sanitizeEventParams` usando allowlist explícita (`ALLOWED_EVENT_PARAMS`).

---

## 2. Eventos Implementados e Momento de Disparo

| Evento | Momento de disparo | Componentes instrumentados | Parâmetros permitidos |
| :--- | :--- | :--- | :--- |
| `page_view` | Visualização inicial após aceite e navegação SPA entre rotas (com URL sanitizada e deduplicação) | `App.tsx` | `page_location`, `page_path`, `page_title` |
| `whatsapp_inquiry_click` | Clique em contatos diretos pelo WhatsApp **fora** do resumo válido de pré-reserva | `Header`, `HeroSection`, `BookingCalendar`, `LocationSection`, `InteractiveFaq`, `Footer`, `PrivacyPolicy`, `PromotionHero`, `PromotionPackage` | `section`, `placement`, `channel` (`whatsapp`), `page_type` |
| `booking_start` | Primeira interação intencional com o processo de seleção de datas em cada tentativa (só marca como registrado se houver consentimento ativo e reinicia ao fechar o resumo/limpar datas) | `BookingSection`, `PromotionPackage` | `section`, `placement`, `page_type`, `booking_type` |
| `booking_dates_selected` | Aplicação de um período válido (`checkIn` e `checkOut` com `nights > 0`) no calendário | `BookingSection`, `PromotionPackage` | `section`, `placement`, `page_type`, `booking_type`, `nights_count` |
| `booking_summary_view` | Exibição efetiva do modal de resumo da pré-reserva para um período válido (uma vez por abertura) | `BookingSummaryModal` | `section`, `placement`, `page_type`, `booking_type`, `nights_count` |
| `booking_whatsapp_click` | Clique em **Consultar pelo WhatsApp** dentro do resumo válido da pré-reserva (não dispara `whatsapp_inquiry_click`) | `BookingSummaryModal` | `section`, `placement`, `channel` (`whatsapp`), `page_type`, `booking_type`, `nights_count` |
| `airbnb_channel_click` | Clique em links que encaminham ao anúncio oficial no Airbnb | `BookingBar`, `BookingSummaryModal`, `PromotionPackage`, `Footer` | `section`, `placement`, `channel` (`airbnb`), `page_type`, `booking_type`?, `nights_count`? |
| `directions_click` | Clique para abrir rotas externas no Google Maps ou Waze (propriedade ou pontos de interesse) | `LocationSection` | `section`, `placement`, `navigation_provider`, `page_type` |
| `gallery_open` | Abertura intencional da galeria completa ou do visualizador ampliado (lightbox) | `AccommodationSection` | `section`, `placement`, `page_type` |
| `faq_open` | Abertura intencional de uma pergunta frequente (não dispara ao fechar) | `InteractiveFaq`, `PromotionFaq` | `section`, `placement`, `faq_id`, `page_type` |

---

## 3. Valores Permitidos por Parâmetro

- `page_type`: `'home' | 'promotion' | 'privacy'`
- `booking_type`: `'standard' | 'promotion'`
- `channel`: `'whatsapp' | 'airbnb'`
- `navigation_provider`: `'google_maps' | 'waze'`
- `nights_count`: inteiro positivo entre `1` e `365`
- `section`, `placement`, `faq_id`: identificadores estáticos curtos (`^[a-z0-9_-]{1,64}$`), sem texto livre.

---

## 4. Funil de Conversão Sugerido no GA4

1. **Descoberta e Engajamento:** `page_view` → `gallery_open` / `faq_open` / `directions_click`
2. **Início da Consulta:** `booking_start`
3. **Seleção de Estadia:** `booking_dates_selected`
4. **Avaliação de Orçamento:** `booking_summary_view`
5. **Intenção Comercial:** `booking_whatsapp_click` (principal), `whatsapp_inquiry_click` (contato direto) e `airbnb_channel_click` (canal alternativo)

---

## 5. Eventos Principais (Key Events) Recomendados no GA4

Recomenda-se marcar no painel do Google Analytics 4 como **Eventos Principais (Key Events)**:
1. **`booking_whatsapp_click`** — indicador primário de intenção comercial qualificada (pré-reserva com datas e orçamento visualizado).
2. **`airbnb_channel_click`** — redirecionamento intencional ao canal de reserva externa.
3. **`whatsapp_inquiry_click`** — contato direto para dúvidas ou períodos sob consulta.

*(Não configurar `purchase` ou receita fictícia, pois a confirmação final da hospedagem ocorre via atendimento direto com o anfitrião ou pela plataforma Airbnb.)*
