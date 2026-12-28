# Auditoria Técnica de SEO, Indexabilidade e Performance — Chalé JK Pirenópolis

Data da auditoria: 19/12/2026  
Branch: `feature/reservas`

---

## 1. Diagnóstico Inicial
- **Renderização:** `index.html` entregava apenas `<div id="root"></div>`, dependendo 100% da execução do JavaScript para exibir `<h1>`, seções, comodidades, localização, FAQ e rodapé.
- **Bundle JavaScript:** `main-*.js` possuía **565,83 kB** (`171,99 kB` gzip), emitindo alerta do Vite por exceder 500 kB devido à inclusão antecipada de `react-day-picker`/`date-fns`, modais (`PhotoLightbox`, `AmenitiesModal`, `BookingSummaryModal`) e páginas secundárias (`PrivacyPolicy`).
- **Tamanho total do `dist/`:** **19 MB**, dos quais **9,1 MB** correspondiam a `public/videos/drone.mp4`, arquivo legado da antiga fase de construção sem referências ativas no código.
- **Fontes:** carregadas via `@import url(...)` dentro de `src/index.css`, criando requisição em cascata após o download do CSS principal.
- **Configuração de produção:** `ENABLE_COMMERCIAL_INQUIRY` estava atrelado apenas a `import.meta.env.DEV`, sem variável de ambiente explícita para habilitar consultas em produção na Vercel.

---

## 2. Alterações Executadas

### 2.1 Pré-renderização Estática (SSG)
- Implementado [src/entry-server.tsx](../../src/entry-server.tsx) com `renderToString` e script pós-build [scripts/prerender.mjs](../../scripts/prerender.mjs) executado automaticamente em `npm run build` (`vite build && node scripts/prerender.mjs`).
- Atualizado [src/main.tsx](../../src/main.tsx) para usar `hydrateRoot` quando houver HTML pré-renderizado e `createRoot` em desenvolvimento (`vite dev`).
- Ajustado `useIsDesktop` em [src/components/AccommodationSection.tsx](../../src/components/AccommodationSection.tsx) para iniciar consistente com o SSR e adaptar no cliente via `useEffect`, evitando erros de hidratação.
- Resultado: `dist/index.html` passou a entregar **58,4 kB** de HTML completo com `<h1>`, títulos das seções, descrição, comodidades, localização, FAQ e rodapé.

### 2.2 Otimização do JavaScript (Code Splitting sob demanda)
Aplicado `React.lazy` + `Suspense` em:
- `BookingCalendar` e `BookingSummaryModal` ([src/components/BookingSection.tsx](../../src/components/BookingSection.tsx))
- `PhotoLightbox` ([src/components/AccommodationSection.tsx](../../src/components/AccommodationSection.tsx))
- `AmenitiesModal` ([src/components/AmenitiesSection.tsx](../../src/components/AmenitiesSection.tsx))
- `PrivacyPolicy` e `PromotionPage` ([src/App.tsx](../../src/App.tsx))

### 2.3 Fontes, Imagens e Limpeza de Vídeo Legado
- **Fontes:** removido `@import` bloqueante de `src/index.css` e movido para `<link rel="preconnect">` + `<link rel="stylesheet">` com `display=swap` no `<head>` de `index.html` e `privacidade/index.html`, preservando Lora (com itálicos) e Inter.
- **Imagens:** preservado o pipeline responsivo em 3 resoluções (`600w`, `1080w`, `1800w`) via `ResponsiveImage` e `<picture>` na Hero (`loading="eager"` + `fetchPriority="high"` no recurso único correspondente ao viewport; `loading="lazy"` abaixo da primeira dobra).
- **Vídeo legado:** `public/videos/drone.mp4` (`8.783.625` bytes) foi copiado com integridade verificada por SHA-256 para `../midias_antigas/videos/drone.mp4` e removido de `public/videos/`.

### 2.4 Metadados, Dados Estruturados JSON-LD, Sitemap e Robots
- **Title:** `Chalé em Pirenópolis com Hidromassagem para Casal | Chalé JK`
- **Description:** `Conheça o Chalé JK em Pirenópolis, com hidromassagem, cama king size e deck de madeira, a 5 minutos de carro do Centro Histórico. Consulte a disponibilidade.`
- **Canonical:** `https://www.chalejkpiri.com.br/`
- **Metadados completos:** `lang="pt-BR"`, `charset="UTF-8"`, `viewport`, `theme-color="#2A4128"`, `robots="index, follow"`, `og:site_name`, `og:locale`, `og:title`, `og:description`, `og:url`, `og:image` (`1600×1200`), `twitter:card`, `favicon` e `apple-touch-icon`.
- **JSON-LD (`index.html`):** `@graph` com `WebSite`, `WebPage`, `LodgingBusiness` (`+5562992600095`, Pirenópolis/GO, Instagram, Airbnb, `amenityFeature` confirmadas) e `Accommodation` (`2 adultos`, `1 quarto`, `1 cama King size`, `1 banheiro`), sem endereço postal completo, preços, avaliações ou `FAQPage`. Em `privacidade/index.html`, adicionado `BreadcrumbList`.
- **`public/sitemap.xml` e `public/robots.txt`:** atualizados com `lastmod` `2026-12-19` apenas para `/` e `/privacidade` (sem campanhas em rascunho).

### 2.5 Configuração de Produção e Vercel
- Em `src/config/features.ts`, adicionada leitura de `VITE_ENABLE_COMMERCIAL_INQUIRY` para permitir habilitar consultas em produção explicitamente sem expor segredos, mantendo proteção `'pre-launch'` quando ausente/false.
- Criado `.env.example` documentando `VITE_ENABLE_COMMERCIAL_INQUIRY`, `VITE_PREVIEW_PROMOTIONS`, `VITE_EXACT_MAPS_URL` e `VITE_EXACT_WAZE_URL`.
- `vercel.json` mantém rotas explícitas (`/` e `/privacidade`), evitando soft 404 em URLs inexistentes ou campanhas em rascunho.

---

## 3. Comparativo Antes vs. Depois (Medidas Reais)

| Métrica | Antes (Etapa 8b) | Depois (Etapa 9) | Redução / Resultado |
|---|---|---|---|
| `main-*.js` (não comprimido) | `565,83 kB` | **`453,98 kB`** | **-19,8%** (sem warning >500 kB) |
| `main-*.js` (gzip) | `171,99 kB` | **`141,05 kB`** | **-18,0%** |
| Chunks sob demanda | `15,32 kB` (1 chunk) | **`128,80 kB`** (6 chunks) | Carregados só ao abrir modais/rotas |
| `dist/index.html` | `2,48 kB` (`<div id="root"></div>`) | **`58,4 kB`** (SSG completo) | HTML indexável imediato |
| `dist/` total | `19 MB` | **`9,7 MB`** | **-48,9%** (`drone.mp4` movido) |

---

## 4. Testes Realizados e Limitações
- `npm run lint` (`tsc --noEmit`): **Passou** (0 erros).
- `npm run build` (`vite build && node scripts/prerender.mjs`): **Passou** (`1.50s` + SSG).
- **Cenários de build:** testado com `VITE_ENABLE_COMMERCIAL_INQUIRY=true` (pré-renderiza `#reservas`) e sem a variável (mantém `#reservas` e rascunhos fora de `dist/index.html`).
- **Limitações:** sem Chrome/Lighthouse disponível neste ambiente, métricas de laboratório (Lighthouse Performance/Accessibility/Best Practices/SEO, LCP, CLS) e dados de campo (INP real) não foram medidos localmente.

---

## 5. Variáveis na Vercel e Validação Pós-Deploy
- **Variável recomendada na Vercel quando desejar ativar as consultas públicas:**
  - `VITE_ENABLE_COMMERCIAL_INQUIRY=true`
- **Procedimento após deploy:**
  1. Verificar HTTP `200` em `/` e `/privacidade`, e HTTP `404` real em `/rota-inexistente` e `/reveillon-em-pirenopolis` (enquanto em `draft`).
  2. Inspecionar o código-fonte HTML servido em `/` confirmando `<h1>`, metadados e JSON-LD.
  3. Rodar PageSpeed Insights / Lighthouse em mobile e desktop e validar os dados estruturados no Rich Results Test do Google.

---

## 6. Atualização — Responsividade Vertical da Primeira Dobra e Visibilidade no SSG
- **Diagnóstico:** a Hero usava `md:min-h-[84vh] md:max-h-[880px]` sem considerar a soma da faixa promocional (`~40 px`), Header (`96 px`), porção da barra de reservas abaixo da dobra (`~68 px`) e margem de segurança, cortando a barra em notebooks/janelas menores; além disso, `motion` na Hero e `BookingSection` gerava `style="opacity:0;transform:translateY(18px)"` no HTML pré-renderizado pelo SSG.
- **Correção estrutural em CSS (`src/index.css`, `src/App.tsx`, `src/components/HeroSection.tsx`, `src/components/BookingSection.tsx`):**
  - Definidas variáveis `--promo-h`, `--header-h: 96px`, `--booking-tail-h` e `--hero-safety-mb` em `#app-root` (`.jk-first-fold-vars`), ajustadas por `@media (min-width: 768px)` nos limites `min-height: 1000px`, `max-height: 850px` e `max-height: 720px`.
  - Altura desktop da Hero calculada por `clamp(400px, calc(100dvh - var(--promo-h, 0px) - var(--header-h, 96px) - var(--booking-tail-h, 0px) - var(--hero-safety-mb, 36px)), 860px)`, aproveitando automaticamente o espaço livre quando faixa promocional ou barra de reservas estiverem ausentes e mantendo `min-h-[82svh]` intacto no mobile.
  - Título desktop com `clamp(3rem, min(4.8vw, 7.6vh), 4.75rem)` e margem inferior de segurança em `BookingSection` (`md:pb-[var(--hero-safety-mb,36px)]`).
  - Removido `initial={{ opacity: 0 }}` de `HeroSection` e `BookingSection`, garantindo `<h1>`, subtítulo, CTAs e barra `#reservas` 100% visíveis no HTML pré-renderizado antes da hidratação.
- **Validação pós-ajuste:** `npm run lint` e `npm run build` passaram (`1.28s` + SSG `58,3 kB`), confirmando `<h1 id="hero-title">` sem `opacity:0` e `#reservas` presente no build com `VITE_ENABLE_COMMERCIAL_INQUIRY=true`.
