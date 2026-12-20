# Guia Prático de Campanhas Sazonais — Chalé JK

Este guia explica como criar, visualizar localmente, publicar, pausar/esgotar e encerrar campanhas sazonais (Réveillon, Carnaval, Semana Santa, Dia dos Namorados, feriados prolongados e pacotes românticos) sem precisar investigar toda a aplicação.

---

## 1. Onde ficam os dados das campanhas
- Cadastro centralizado: `src/data/promotions.ts` (`PROMOTIONS`)
- Tipagem: `src/types/promotion.ts` (`PromotionCampaign`)
- Regras de estado e visibilidade: `src/utils/promotions.ts`
- Componentes reutilizáveis:
  - Faixa no topo: `src/components/PromotionAnnouncement.tsx`
  - Banner na home: `src/components/PromotionBanner.tsx`
  - Página exclusiva (carregada sob demanda): `src/components/PromotionPage.tsx`, `PromotionHero.tsx`, `PromotionPackage.tsx`, `PromotionFaq.tsx`

---

## 2. Como criar uma nova campanha
1. Abra `src/data/promotions.ts` e adicione um novo objeto usando o helper `buildCampaign({ ... })` (ele calcula `calculatedNights` automaticamente a partir de `checkInDate` e `checkOutDate`).
2. Defina `id` único (ex.: `carnaval-2027`) e `slug` limpo sem barra inicial (ex.: `carnaval-em-pirenopolis`).
3. Mantenha `status: 'draft'` enquanto estiver preparando o conteúdo.

---

## 3. Como configurar fotografias
- Utilize apenas slugs existentes em `src/data/gallery.ts` (`fachada`, `deck-madeira`, `hidromassagem`, `sala`, `espaco-interno`, `cozinha`, `escada`, `quarto`, `vista-quarto`, `banheiro`) nos campos:
  - `theme.bannerImageSlug` (foto do banner horizontal na home)
  - `theme.heroImageSlug` (foto vertical na hero dividida da página da campanha)
  - `moments[].imageSlug` (foto de cada destaque de experiência; se um ambiente ainda não tiver foto, use `iconName` sem `imageSlug`)
- Para adicionar novas fotos otimizadas antes de usar na campanha, salve os originais em `../midias_novas/originais_webp/` e rode `npm run images:optimize`, cadastrando-as em `src/data/gallery.ts`.

---

## 4. Como alterar títulos e textos
Edite o objeto `theme` da campanha em `src/data/promotions.ts`:
- `announcementDesktopText` / `announcementMobileText`: textos da faixa no topo da home
- `bannerEyebrow`, `bannerTitle`, `bannerDescription`, `bannerCtaLabel`: textos do banner da home
- `heroEyebrow`, `heroTitlePrefix`, `heroTitleItalic`, `heroSubtitle`, `heroPrimaryCtaLabel`, `heroSecondaryCtaLabel`: textos da hero da página exclusiva
- `packageSectionTitle`, `momentsSectionTitle`: títulos das seções internas

---

## 5. Como configurar datas e preços
- **Datas de hospedagem:** preencha `checkInDate` e `checkOutDate` no formato `'AAAA-MM-DD'` (ex.: `'2026-12-29'` e `'2027-01-03'`). `calculatedNights` será calculado automaticamente sem desvio de fuso (`America/Sao_Paulo`).
- **Datas de divulgação (para `status: 'scheduled'`):** preencha `publishStartDate` e `publishEndDate` em `'AAAA-MM-DD'`.
- **Preços:** armazene `totalPriceCents` em **centavos inteiros** (ex.: `R$ 4.800,00` -> `480000`). Nunca use `0` para representar valor desconhecido; deixe `null` para exibir *"Valor sob consulta"*.

---

## 6. Como adicionar benefícios, condições e regras
Preencha os campos opcionais da campanha em `src/data/promotions.ts`:
- `includedBenefits`: array de strings com benefícios inclusos no pacote
- `depositPercentage`: percentual de sinal (ex.: `50`)
- `paymentConditions`: texto das condições de pagamento
- `cancellationPolicy`: texto da política de cancelamento
- `checkInTime` / `checkOutTime`: horários de entrada e saída
- `specialRules`: lista de regras específicas do pacote
- `faqs`: perguntas frequentes exclusivas do pacote (`{ id, question, answer }`)

Grupos vazios ou `null` são ocultados automaticamente na interface.

---

## 7. Como configurar WhatsApp e Airbnb
- **WhatsApp:** já utiliza o número oficial `5562992600095` (`src/config/site.ts`) e gera a mensagem automaticamente via `src/utils/whatsapp.ts` (sem emojis, com datas formatadas se preenchidas). Para sobrescrever com um texto específico, preencha `whatsappMessage`.
- **Airbnb:** defina `airbnbAvailable: true` **somente** se o pacote com as mesmas datas estiver confirmado e disponível no anúncio oficial do Airbnb. Enquanto `airbnbAvailable: false` (ou sem datas preenchidas), apenas o botão do WhatsApp será exibido na seção do pacote.

---

## 8. Como visualizar um rascunho localmente
1. Garanta que `.env.local` na raiz do projeto contenha:
   ```env
   VITE_PREVIEW_PROMOTIONS=true
   ```
2. Inicie o servidor local com `npm run dev`.
3. A variável funciona **somente** quando `import.meta.env.DEV` é `true` — em produção, campanhas com `status: 'draft'` nunca são exibidas, mesmo se alguém tentar acessar a URL diretamente.

---

## 9. Como ativar uma campanha (e publicar na Vercel)
Quando todos os dados comerciais estiverem confirmados:
1. Em `src/data/promotions.ts`, altere `status` de `'draft'` para `'active'` (ou `'scheduled'` com `publishStartDate`/`publishEndDate`).
2. **Para que a URL funcione diretamente e tenha metadados SEO próprios no HTML inicial na Vercel:**
   - Crie uma entrada HTML em `<slug>/index.html` (seguindo o padrão de `privacidade/index.html`) com `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph e Twitter Cards da campanha.
   - Registre essa entrada em `vite.config.ts` (`build.rollupOptions.input`).
   - Adicione o rewrite da rota em `vercel.json` (ex.: `"source": "/<slug>", "destination": "/<slug>/index.html"`).
   - Adicione a URL canônica em `public/sitemap.xml`.
3. **Quando é necessário publicar um novo deploy:** qualquer alteração em `src/data/promotions.ts`, `vercel.json`, `public/sitemap.xml` ou arquivos HTML exige **commit + push + novo deploy na Vercel** para passar a valer em produção.

---

## 10. Como marcar como esgotada ou encerrar rapidamente
- **Esgotada (`status: 'sold_out'`):** em `src/data/promotions.ts`, altere `status` para `'sold_out'`. Isso remove imediatamente a faixa e o banner da home, mantém `/reveillon-em-pirenopolis` acessível exibindo *"Este período já foi reservado."* e direciona para `/#reservas`. Na sincronização iCal (`/api/availability`), o bloqueio da noite da virada (`mandatoryTurnNight`) ou a ausência de combinação elegível de 3 noites também marca automaticamente o pacote como `sold_out` no navegador.
- **Encerrada (`status: 'ended'`):** remove faixa, banner e contratação. Além disso, `resolveEffectivePromotionStatus()` encerra automaticamente no navegador (fuso `America/Sao_Paulo`):
  - pacotes de datas fixas quando `checkOutDate` chega;
  - pacotes flexíveis (Réveillon) quando a data atual ultrapassa `mandatoryTurnNight` (`2026-12-31`).
- **Limpeza de SEO após encerramento:** após o encerramento definitivo, remova a URL de `public/sitemap.xml` (ou rode novo build, pois `scripts/prerender.mjs` já omite automaticamente campanhas não ativas de `dist/sitemap.xml` e remove a página estática do `dist/`). Observação: quando o iCal marcar a virada como vendida entre deploys, o HTML pré-renderizado permanece no ar até o próximo build, enquanto o navegador oculta imediatamente os destaques após consultar `/api/availability`.
