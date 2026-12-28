# Auditoria Técnica de SEO, Posicionamento Orgânico e Conversão — Chalé JK Pirenópolis

**Data da auditoria:** 21/12/2026  
**Branch auditada:** `feature/reservas` (somente leitura; nenhuma alteração de código foi realizada)  
**Domínio oficial:** `https://www.chalejkpiri.com.br/`  
**Escopo:** Arquitetura e renderização, indexação e rastreamento, metadados, SEO semântico e conteúdo, dados estruturados (JSON-LD), imagens e performance, SEO local e monitoramento/conversão.

---

## 1. Resumo Executivo

### Diagnóstico geral
A base técnica construída na branch `feature/reservas` já resolve os bloqueios clássicos de uma SPA em React/Vite: há **pré-renderização estática** via `scripts/prerender.mjs` + `src/entry-server.tsx`, **0 ocorrências de `opacity: 0`** no HTML estático de `dist/index.html`, fontes WOFF2 locais pré-carregadas e JSON-LD estruturado (`WebSite`, `WebPage`, `LodgingBusiness`, `Accommodation`) na página inicial. Além disso, a atualização factual de **cama queen size** já foi aplicada de forma consistente (0 ocorrências residuais de `king` em `src/`, `index.html`, `metadata.json`, `privacidade/` e `reveillon-em-pirenopolis/`).

Por outro lado, a auditoria identificou **lacunas concretas de indexação, dados estruturados, imagem de compartilhamento e mensuração** que explicam parte dos sinais observados no Google Search Console e limitam o CTR e a captura de tráfego orgânico de fundo de funil (especialmente no mobile e para a página de Réveillon).

### Interpretação dos dados reais do Google Search Console (21/09/2026 a 20/12/2026)

| Métrica / Sinal GSC | Valor observado | Interpretação técnica |
| :--- | :--- | :--- |
| Impressões totais | 405 | Base ainda inicial de descoberta (média de ~4,5 impressões/dia no trimestre), típica de domínio novo/em transição de construção para hospedagem. |
| Cliques e CTR geral | 13 cliques (CTR 3,21%) | Posição média de **9,25** coloca o site na transição entre a 1ª e a 2ª página, onde diferenças pequenas de título/rich snippet impactam fortemente o CTR. |
| Mobile vs. Desktop | Mobile: 273 imp. / **CTR 1,83%** · Desktop: **CTR 6,15%** | **Ponto crítico:** quase 67% das impressões ocorrem no mobile, mas o CTR mobile é 3,36× menor que o desktop. Títulos > 55 caracteres tendem a truncar `\| Chalé JK` no mobile, e não há rich snippets visuais (`VacationRental`, `FAQPage`, avaliações) nem preço/disponibilidade visível no snippet. |
| Página inicial (`/`) | Indexada | Conteúdo pré-renderizado e canônica consistentes. |
| `/privacidade` | Detectada, não indexada | Comportamento normal/esperado para página legal com pouco valor de busca orgânica e único link no rodapé; não é prioridade indexar, mas pode permanecer acessível e limpa. |
| `/reveillon-em-pirenopolis` | Desconhecida pelo Google em 21/12/2026 | **Causa confirmada:** a campanha foi ativada e adicionada ao `sitemap.xml` apenas na etapa 10.7.1 (`2026-12-19` na branch `feature/reservas`), além de ainda depender de deploy em produção e de sinalização estruturada própria (`jsonLdCount: 0`). |
| Core Web Vitals (GSC) | Sem dados suficientes | Volume de acessos Chrome (CrUX) ainda insuficiente para relatório de campo; exige validação sintética (Lighthouse) e telemetria RUM (`@vercel/speed-insights/react` já instalado). |

---

## 2. Diagnóstico Detalhado por Categoria

### 2.1 Arquitetura e Renderização
- **Evidência positiva (`scripts/prerender.mjs`, `dist/index.html`):** Build comercial (`VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build`) gera HTML estático completo em `dist/index.html` (84,1 kB), `dist/privacidade/index.html` (17,8 kB), `dist/reveillon-em-pirenopolis/index.html` (30,0 kB) e `dist/404.html` (4,0 kB), com `SSR_OPACITY_0_COUNT: 0` em `dist/index.html`.
- **Problema confirmado (`P1` — Conteúdo rico preso em modais client-side):** As 28 comodidades detalhadas (ex.: Smart TV 75", Alexa, cooktop de indução, taças de vinho, ducha higiênica, aquecedor de toalhas, dimensões exatas do deck `2,20 x 8,50 m`) estão no JSON-LD (`LodgingBusiness.amenityFeature` e `Accommodation.amenityFeature`), mas no HTML visível da home só aparecem os destaques resumidos — o detalhamento completo fica em `AmenitiesModal`, que é carregado sob demanda (`AmenitiesModal-N61PXabS.js`, 5,3 kB) e só entra no DOM após clique.
- **Problema confirmado (`P2` — FAQs secundárias ocultas com atributo `hidden`):** Em `InteractiveFaq.tsx`, 7 perguntas são exibidas por padrão e 8 perguntas ficam no DOM com `hidden={!showAllFaqs}` (`display: none`). Embora o Googlebot consiga indexar texto em acordeões/abas, respostas inicialmente visíveis em blocos curtos ou expandíveis com markup semântico têm melhor leitura por usuários e menor risco de despriorização.
- **Problema confirmado (`P2` — Divergência pré-render vs. runtime no Réveillon):** Se o período de Réveillon (`31/12/2026` a `03/01/2027`) for bloqueado via iCal entre deploys, o HTML pré-renderizado de `dist/reveillon-em-pirenopolis/index.html` continuará entregando `index, follow` e texto de oferta ativa até que o JavaScript cliente sincronize `/api/availability` e alterne para o estado `sold_out`.

### 2.2 Indexação, Rastreamento e Rotas
- **`dist/robots.txt`:** Limpo (`User-agent: *`, `Allow: /`, `Sitemap: https://www.chalejkpiri.com.br/sitemap.xml`).
- **`dist/sitemap.xml` (`P2` — `lastmod` fixo):** Contém as 3 URLs (`/` prioridade `1.0`, `/reveillon-em-pirenopolis` `0.8`, `/privacidade` `0.3`), porém `scripts/prerender.mjs` grava `<lastmod>2026-12-19</lastmod>` de forma estática/manual.
- **`vercel.json` (`P2` — Trailing slash e política de canônica):** As rewrites aceitam `/privacidade` e `/privacidade/`, `/reveillon-em-pirenopolis` e `/reveillon-em-pirenopolis/` servindo o mesmo HTML via rewrite interna (`destination`), sem redirecionamento HTTP `301` para a forma canônica sem barra final. Embora `<link rel="canonical">` aponte corretamente para a URL sem barra final, o ideal é validar em produção se a Vercel aplica `trailingSlash: false` ou se responde `200 OK` em ambas as formas (gerando duplicidade de rastreamento caso links externos apontem com `/`).
- **Descoberta interna de `/reveillon-em-pirenopolis` (`P1`):** Na home, a campanha aparece em `PromotionAnnouncement` e `PromotionBanner`, mas **não** consta no menu de navegação principal nem no rodapé. Em builds sem `VITE_ENABLE_COMMERCIAL_INQUIRY=true`, a rota é omitida do sitemap e dos links internos.
- **`public/.DS_Store` (`P3`):** Existe um arquivo `.DS_Store` (8,2 kB) dentro de `public/`, que é copiado para o output de build se não for filtrado/removido.

### 2.3 Metadados, Open Graph e Twitter Cards

| Página | `<title>` (tamanho) | `<meta name="description">` (tamanho) | Canônica & Robots | Open Graph / Twitter / Imagem |
| :--- | :--- | :--- | :--- | :--- |
| `/` (`index.html`) | `Chalé em Pirenópolis para Casal com Hidromassagem \| Chalé JK` (61 chars) | `Chalé romântico em Pirenópolis com hidromassagem, cama queen size e deck privativo em meio à natureza, a 5 minutos do Centro Histórico. Consulte as datas.` (153 chars) | `https://www.chalejkpiri.com.br/` · `index, follow` | `og:*` e `twitter:*` completos. **Atenção:** `og:image` e `twitter:image` apontam para `/background.webp` (`1600×1200`), foto da fase anterior/construção em `public/background.webp`. |
| `/reveillon-em-pirenopolis` (`reveillon-em-pirenopolis/index.html`) | `Réveillon 2027 em Pirenópolis para Casal \| Chalé JK` (52 chars) | `Passe o Réveillon 2027 em um chalé para casal em Pirenópolis, com hidromassagem aquecida, deck e fogueira. Pacote de três noites por R$ 3.747.` (145 chars) | `https://www.chalejkpiri.com.br/reveillon-em-pirenopolis` · `index, follow` | `og:*` e `twitter:*` presentes, porém `og:image` e `twitter:image` **também** apontam para `/background.webp` (não há `og:image:alt` nem `twitter:image:alt`). |
| `/privacidade` (`privacidade/index.html`) | `Política de Privacidade \| Chalé JK Pirenópolis` (47 chars) | `Política de Privacidade do site do Chalé JK em Pirenópolis, Goiás.` (66 chars) | `https://www.chalejkpiri.com.br/privacidade` · `index, follow` | Possui `og:type`, `og:site_name`, `og:url`, `og:title`, `og:description`, `og:locale`; **ausentes** `og:image` e todas as tags `twitter:*`. |
| `/404.html` (`public/404.html`) | `Página não encontrada \| Chalé JK Pirenópolis` (45 chars) | — | `noindex, follow` | OK para página de erro. |

- **Ponto de atenção para CTR Mobile (`P1`):** O título atual da home tem 61 caracteres. Em resultados mobile do Google (limite visual aproximado de 55–58 caracteres / ~580 px), `| Chalé JK` frequentemente é cortado ou substituído. Testar variações mais diretas no início (ex.: `Chalé em Pirenópolis para Casal · Hidromassagem | Chalé JK` ou mantendo a marca dentro dos ~55–58 chars) e reforçar na meta description diferenciais objetivos de decisão (ex.: diária/consulta imediata no WhatsApp, exclusividade para 2 adultos) é uma alavanca direta para o CTR mobile de 1,83%.

### 2.4 SEO Semântico, Hierarquia e Palavras-Chave
- **Hierarquia verificada no `dist/index.html`:**
  - `H1` (1): `Seu refúgio a dois em Pirenópolis`
  - `H2` (5): `Conheça o Chalé JK`, `Conforto em cada detalhe`, `Uma virada de ano a dois`, `Perto do Centro Histórico, cercado pela natureza`, `Antes da sua estadia`
  - `H3` (3): subtítulos estruturais nas seções.
- **Ocorrências confirmadas no texto visível pré-renderizado de `dist/index.html`:**
  - `chalé`: 29 · `pirenópolis`: 18 · `hidromassagem`: 15 · `centro histórico`: 8 · `deck`: 8 · `queen size`: 7 · `fogueira`: 7 · `estacionamento`: 4 · `airbnb`: 4 · `cabana`: 3 · `casal`: 3 · `wi-fi`: 3 · `whatsapp`: 3 · `banheira`: 2 · `romântic*`: 2 · `casais`: 2 · `king size`: **0**.
- **Oportunidades semânticas (`P1`/`P2`):**
  1. O `H1` atual (`Seu refúgio a dois em Pirenópolis`) é elegante, porém **não contém nenhum dos termos principais de busca** (`chalé`, `cabana`, `hidromassagem`). O termo aparece no título `<title>` e no primeiro `H2` (`Conheça o Chalé JK`), mas não no `H1`.
  2. Os termos secundários de alto valor comercial como **`cabana romântica`**, **`chalé com banheira`** e **`vista panorâmica`** têm baixa frequência no HTML inicial (ex.: `cabana`: 3, `banheira`: 2, `romântic*`: 2), e não há uma seção visível resumindo em texto natural a combinação *exclusivo para 2 adultos + hidromassagem aquecida + cama queen size + deck privativo + vista panorâmica + fogueira + cozinha equipada* antes do clique no modal.
  3. Na página `/reveillon-em-pirenopolis` (`dist/reveillon-em-pirenopolis/index.html`), há `H1` (`Uma virada de ano só de vocês.`), 2 `H2` (`Seu Réveillon no Chalé JK`, `Momentos para compartilhar`) e 4 `H3`, com boa cobertura editorial, mas `H1` também não menciona `Réveillon` nem `Pirenópolis` (que ficam no badge/subtítulo e no `<title>`).

### 2.5 Dados Estruturados (JSON-LD)
- **Home (`src/utils/structuredData.ts` e `dist/index.html`):**
  - Presença de 1 bloco JSON-LD válido contendo `@graph` com `WebSite`, `WebPage`, `LodgingBusiness` e `Accommodation`.
  - Pontos fortes já implementados: `geo` (`GeoCoordinates`), `hasMap` (Google Maps), `sameAs` (Instagram + Airbnb), `telephone`, `checkinTime`/`checkoutTime`, `petsAllowed: false`, `floorSize` (100 m²), `occupancy` (2 adultos), `bed` (`BedDetails` com `Queen size`), 7 `image`s das fotos otimizadas e 28 `amenityFeature`.
  - **Lacunas confirmadas (`P1`/`P2`):**
    1. **`LodgingBusiness` sem `priceRange`** (`LB_PRICE_RANGE: undefined`) e sem `Offer` / faixa de diária indicativa em schema (mesmo com tarifas definidas no motor de preços).
    2. **Uso de `LodgingBusiness` + `Accommodation` em vez de `VacationRental` (ou tipo combinado):** Para aluguel por temporada de unidade única, o schema `VacationRental` (adotado pelo Google para imóveis de temporada) traz propriedades específicas como `containsPlace` / `identifier` / `additionalType`.
    3. **Ausência de `FAQPage` em JSON-LD:** Há 15 perguntas e respostas reais na página (`src/data/faq.ts`), mas nenhum schema `FAQPage` (observação: o Google restringiu exibição visual de rich results de FAQ para sites que não são de saúde/governo, portanto o impacto hoje é mais semântico/IA/LLMs do que visual na SERP).
- **Página de Réveillon (`/reveillon-em-pirenopolis`):**
  - **Problema confirmado (`P0`/`P1`):** **`jsonLdCount: 0`** em `dist/reveillon-em-pirenopolis/index.html`. Não há `WebPage`, `BreadcrumbList`, nem `LodgingBusiness` / `Offer` com o pacote confirmado (`R$ 3.747,00` por 3 noites, `31/12/2026` a `03/01/2027`) nem `FAQPage` da campanha. Isso prejudica a compreensão semântica da página recém-criada pelo Google.
- **Página de Privacidade (`/privacidade`):**
  - Possui `BreadcrumbList` válido (`Início` → `Política de Privacidade`).

### 2.6 SEO de Imagens, Mídia e Performance
- **Pesos observados no build comercial (`dist/`):**
  - Peso total de `dist/`: **10.400.214 bytes (~9,92 MB)** (incluindo todas as variantes 640/1080/1800 px das 10 fotografias WebP).
  - Bundle JS principal: `main-56VJNOE-.js` (**484,4 kB** brutos).
  - CSS principal: `main-DAI3y3QK.css` (**71,1 kB** brutos).
  - Chunks lazy-loaded sob demanda: `BookingCalendar` (`92,2 kB`), `PromotionPage` (`22,2 kB`), `BookingSummaryModal` (`9,8 kB`), `PhotoLightbox` (`7,1 kB`), `AmenitiesModal` (`5,3 kB`), `PrivacyPolicy` (`5,1 kB`).
  - **Ponto de atenção no JS inicial (`P2`):** `main-56VJNOE-.js` com **484,4 kB** brutos é relativamente pesado para uma landing page estática (causado principalmente por `react` + `motion` + `lucide-react` + `embla-carousel` carregados na rota inicial), o que pode afetar **INP** e **TBT** em celulares intermediários e justificar atenção ao Lighthouse mobile.
- **Imagens e LCP (`P1`):**
  - `public/background.webp` (**191,4 kB**, `1600×1200`) continua sendo usada como fotografia de fundo desktop da Hero da home e como `og:image`/`twitter:image` da home e da página de Réveillon, apesar de ser uma imagem da etapa anterior do site. Enquanto isso, a pasta `dist/assets/` já contém as 10 fotos reais profissionais em 3 resoluções (`640`, `1080`, `1800` px), sendo as versões `1800` entre `391 kB` (`hidromassagem-1800`) e `885 kB` (`deck-madeira-1800`).
  - Em `index.html` há preload para as 3 fontes locais WOFF2, mas **não** há verificação de preload explícito para a imagem LCP da hero em `dist/index.html` além de `<!--app-head-preload-->` (o `HeroSection.tsx` usa `<picture>` com `fetchPriority="high"` e `loading="eager"`).
  - **Hipótese a validar:** Medir em navegador real (Lighthouse/PageSpeed no build de produção servido localmente ou Vercel Preview) o **LCP mobile/desktop**, **INP**, **CLS** e o comportamento de `main-56VJNOE-.js` (484 kB), visto que o GSC ainda reporta *Core Web Vitals sem dados suficientes*.

### 2.7 SEO Local (Pirenópolis, GO)
- **Pontos fortes confirmados:**
  - `src/utils/structuredData.ts` já informa `PostalAddress` (`Pirenópolis`, `GO`, `BR`), `GeoCoordinates`, `hasMap` com link oficial do Google Maps e `sameAs` com Instagram e Airbnb.
  - `LocationSection.tsx` já exibe localização aproximada contextualizada (~5 minutos de carro do Centro Histórico) e links diretos para Google Maps e Waze.
- **Lacunas / Itens externos a validar (`P1`):**
  - **Google Business Profile (Perfil da Empresa no Google):** Não é auditable pelo código-fonte se a ficha do **Chalé JK Pirenópolis** já está criada, verificada, com categoria primária correta (*Chalé* / *Hotel* / *Casa de temporada*), fotos reais atuais, link oficial `https://www.chalejkpiri.com.br/` e WhatsApp ativo. Para buscas locais com intenção imediata ("chalé em Pirenópolis", "chalé com hidromassagem em Pirenópolis"), o **Local Pack (mapa)** capta grande parte dos cliques no mobile.
  - **Consistência NAP (Nome, Endereço, Telefone):** Confirmar alinhamento exato entre site (`Chalé JK`, `+55 62 99260-0095`, `Pirenópolis, GO`), Google Business Profile, Airbnb e Instagram.

### 2.8 Monitoramento, Analytics e Conversão
- **Confirmado em `src/App.tsx` (linhas 20–21 e 272–275):**
  - Estão instalados e renderizados apenas `<Analytics />` (`@vercel/analytics/react`) e `<SpeedInsights />` (`@vercel/speed-insights/react`).
- **Problema confirmado (`P1` — Cegueira de funil de conversão):**
  - Busca por `gtag`, `googletagmanager`, `dataLayer` e `track(` retornou **0 ocorrências** em todo o projeto.
  - Hoje **não há rastreamento de eventos de conversão**, impedindo medir quantos visitantes vindos do Google:
    1. Selecionam datas no calendário;
    2. Visualizam orçamento no `BookingSummaryModal`;
    3. Clicam no botão do **WhatsApp** (home, barra de reservas, Réveillon ou rodapé);
    4. Clicam no link do **Airbnb**;
    5. Abrem o modal de comodidades ou clicam em rotas (Maps/Waze).
  - Sem eventos personalizados (ex.: `track()` da Vercel Analytics e/ou GA4), não é possível correlacionar melhorias de SEO/CTR com pedidos reais de reserva.

---

## 3. Lista Priorizada de Achados (Confirmados vs. Hipóteses)

| Prioridade | Tipo | Achado | Evidência verificada | Impacto esperado | Complexidade |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **P0 / P1** | Confirmado | `/reveillon-em-pirenopolis` sem JSON-LD (`jsonLdCount: 0`) e ausente da produção/índice em 21/12/2026 | `dist/reveillon-em-pirenopolis/index.html`; GSC 21/12/2026 | Alto (habilita compreensão semântica de pacote, preço e breadcrumb; acelera indexação pós-deploy) | Baixa |
| **P1** | Confirmado | `og:image` e `twitter:image` da home e do Réveillon apontam para `/background.webp` (foto antiga) | `index.html:56,73`, `reveillon-em-pirenopolis/index.html:46,57`, `public/background.webp` | Médio-Alto (melhora CTR em compartilhamentos WhatsApp/redes e coerência visual com o chalé pronto) | Baixa |
| **P1** | Confirmado | Ausência total de tracking de conversão (WhatsApp, Airbnb, seleção de datas, Maps/Waze) | `src/App.tsx:20-21,272-275`; 0 ocorrências de `track(` / `gtag` | Alto para negócio (permite medir ROI do tráfego orgânico e otimizar CTR/conversão) | Baixa |
| **P1** | Confirmado | Baixo CTR mobile (1,83% vs 6,15% desktop) + `<title>` de 61 chars + `H1` sem termo principal de busca | GSC; `index.html:9`; `dist/index.html` (`H1`: `Seu refúgio a dois em Pirenópolis`) | Alto (ganho direto de cliques no mobile mesmo na posição média ~9) | Baixa / Média |
| **P1** | Confirmado | `LodgingBusiness` sem `priceRange` e sem destaque visível/SSR para comodidades detalhadas (presas em modal lazy) | `src/utils/structuredData.ts`; `AmenitiesModal-N61PXabS.js` | Médio (enriquece relevância para "chalé com hidromassagem", "banheira", "cabana romântica") | Média |
| **P1** | Confirmado | Descoberta interna do Réveillon apenas por banners na home (ausente de rodapé/nav fixa) | `Footer.tsx`, `Header.tsx`, `PromotionBanner.tsx` | Médio (distribui autoridade interna e garante rastreamento contínuo da campanha) | Baixa |
| **P1** | A validar | Validação de Google Business Profile (GBP) e consistência NAP para Local Pack de Pirenópolis | Externo ao repositório | Alto para buscas locais no mobile | Baixa (operacional) |
| **P2** | Confirmado | Bundle JS inicial `main-56VJNOE-.js` com 484,4 kB brutos + falta de medição Lighthouse em produção | `dist/assets/main-56VJNOE-.js`; GSC CWV sem dados | Médio (protege INP/LCP mobile para futura coleta de CWV no CrUX) | Média |
| **P2** | Confirmado | `vercel.json` reescreve `/rota` e `/rota/` com `200 OK` sem redirect `301` explícito + `lastmod` estático no `sitemap.xml` | `vercel.json:1-25`, `scripts/prerender.mjs` | Baixo-Médio (evita consolidação dividida de sinais em URLs com barra final) | Baixa |
| **P2** | Confirmado | `/privacidade/index.html` sem `og:image` e sem `twitter:*` | `privacidade/index.html:40-46` | Baixo | Baixa |
| **P3** | Confirmado | Arquivo `.DS_Store` dentro de `public/` e 8 FAQs com `hidden` no DOM inicial | `public/.DS_Store`; `InteractiveFaq.tsx` | Baixo | Baixa |

---

## 4. Plano de Execução Recomendado (Por Etapas)

### Etapa 1 — Correções Rápidas de Alto Impacto (Baixa Complexidade)
1. **Publicar em produção a versão comercial consolidada** (após validação final da branch `feature/reservas`) e **solicitar indexação manual** no Google Search Console para `/` e `/reveillon-em-pirenopolis`.
2. **Adicionar JSON-LD completo em `/reveillon-em-pirenopolis`** (`BreadcrumbList` + `WebPage` + `LodgingBusiness` / `Offer` com pacote de 3 noites `R$ 3.747,00`, datas `2026-12-31` a `2027-01-03` e vínculo com a acomodação).
3. **Substituir `og:image` e `twitter:image`** da home e do Réveillon por imagens públicas reais do chalé pronto (ex.: fachada atual/deck/hidromassagem em `public/` com dimensões declaradas exatas) e completar `twitter:*` + `og:image` em `/privacidade`.
4. **Adicionar link discreto para `/reveillon-em-pirenopolis` no rodapé** enquanto a campanha estiver ativa e remover `public/.DS_Store`.

### Etapa 2 — Otimização de CTR Mobile, Semântica e Conversão
1. **Refinar `<title>` e `<meta description>` da home** visando leitura integral no mobile (~55 chars no title mantendo `Chalé em Pirenópolis` + `Hidromassagem` + `Chalé JK`) e reforço de diferenciais na descrição (2 adultos, hidromassagem aquecida, reserva direta no WhatsApp).
2. **Avaliar ajuste cirúrgico de `H1` / subtítulo e cobertura textual visível no HTML inicial** para incluir naturalmente termos secundários relevantes (`cabana romântica`, `banheira de hidromassagem`, `vista panorâmica`) sem alterar o visual editorial aprovado.
3. **Implementar rastreamento de eventos de conversão** usando `track()` de `@vercel/analytics` (ou GA4 se aprovado pelo proprietário, observando atualização correspondente da Política de Privacidade caso sejam introduzidos cookies de terceiros): cliques em WhatsApp, Airbnb, seleção de datas, abertura de orçamento e GPS (Maps/Waze).
4. **Enriquecer `src/utils/structuredData.ts`** com `priceRange` real baseado nas tarifas confirmadas e compatibilidade com `VacationRental` (mantendo `LodgingBusiness` / `Accommodation`).

### Etapa 3 — Performance Técnica, Infraestrutura e SEO Local Externo
1. **Rodar auditoria Lighthouse (Mobile e Desktop)** contra o build de produção servido localmente ou Vercel Preview para obter linha de base real de LCP, INP e CLS; avaliar oportunidade de reduzir `main-*.js` (484,4 kB) via code-splitting de animações/carrossel abaixo da dobra, se necessário.
2. **Padronizar trailing slash no `vercel.json`** (redirect `301` de `/rota/` para `/rota`) e automatizar `<lastmod>` no `scripts/prerender.mjs`.
3. **Checklist externo (fora do código):** Configurar/revisar o **Google Business Profile** do Chalé JK Pirenópolis (categoria, endereço/área de cobertura, fotos reais, link `https://www.chalejkpiri.com.br/`, telefone `+55 62 99260-0095`) e monitorar semanalmente no GSC o CTR mobile e a indexação de `/reveillon-em-pirenopolis`.
