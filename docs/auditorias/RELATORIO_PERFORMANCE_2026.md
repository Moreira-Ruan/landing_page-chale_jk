# Relatório de Performance Pré-Deploy — Chalé JK Pirenópolis

**Data:** 19/12/2026  
**Branch:** `feature/reservas`  
**Escopo:** Etapa 3 da preparação pré-deploy (velocidade de carregamento, eficiência de recursos, cache e estabilidade visual).

---

## 1. Comparativo Antes e Depois (Build Comercial `VITE_ENABLE_COMMERCIAL_INQUIRY=true`)

| Métrica / Recurso | Linha de base (Antes) | Após otimização | Observação |
| :--- | :--- | :--- | :--- |
| **Tamanho total de `dist/`** | `9,8 MB` | `10 MB` (`+124 KB` das 3 fontes WOFF2 locais) | Elimina requisições externas ao Google Fonts |
| **JS principal (`main-*.js`)** | `452,65 kB` (`141,26 kB` gzip) | `452,65 kB` (`141,26 kB` gzip) | Code splitting já isolava modais, calendário e campanhas |
| **CSS principal (`main-*.css`)** | `65,01 kB` (`11,25 kB` gzip) | `65,88 kB` (`11,45 kB` gzip) | Inclui regras `@font-face` locais (`font-display: swap`) |
| **HTML inicial (`/`)** | `69,7 kB` (com 2 preconnects + CSS externo do Google Fonts) | `70,1 kB` (com preloads de fontes locais e Hero LCP responsivo) | Zero CSS bloqueante externo |
| **HTML `/privacidade`** | `17,9 kB` | `17,8 kB` | Pré-renderizado sem preload de imagens da Hero |
| **Requisições externas de fonte** | 2 origens (`fonts.googleapis.com` + `fonts.gstatic.com`) | **0** | 100% servido pelo domínio próprio |
| **Dependências removidas** | 111 + 121 pacotes no `node_modules` | **121 pacotes removidos** (`@google/genai`, `express`, `dotenv`, `@types/express`, `bun-types`, `autoprefixer`, `esbuild` + `vite` duplicado) | `package.json` e `package-lock.json` limpos |

### Chunks carregados sob demanda (inalterados e preservados)
- `BookingCalendar-*.js`: `89,87 kB` (`26,45 kB` gzip)
- `PromotionPage-*.js`: `15,36 kB` (`4,12 kB` gzip)
- `PhotoLightbox-*.js`: `7,15 kB` (`2,56 kB` gzip)
- `BookingSummaryModal-*.js`: `5,66 kB` (`2,00 kB` gzip)
- `AmenitiesModal-*.js`: `5,34 kB` (`2,14 kB` gzip)
- `PrivacyPolicy-*.js`: `5,10 kB` (`1,90 kB` gzip)

---

## 2. Estratégia de Fontes Locais (`WOFF2`)

- **Arquivos oficiais baixados para `public/fonts/` (licença Open Font License):**
  - `inter-v21-latin.woff2` (`47 KB`, fonte variável pesos `300..700`, `latin` com suporte completo a acentuação em pt-BR).
  - `lora-v37-latin.woff2` (`37 KB`, fonte variável pesos `400..700` normal).
  - `lora-v37-latin-italic.woff2` (`40 KB`, fonte variável pesos `400..700` itálico).
- **Configuração:**
  - `@font-face` com `font-display: swap` em `src/index.css` e no `<style>` inline de `public/404.html`.
  - `<link rel="preload" as="font" type="font/woff2" crossorigin>` para as 3 fontes usadas na primeira dobra em `index.html` e para `Inter` + `Lora` normal em `privacidade/index.html`.
  - Removidas todas as tags `preconnect` e `stylesheet` de `fonts.googleapis.com` / `fonts.gstatic.com`.
  - `PrivacyPolicy.tsx` atualizado para informar com precisão que as tipografias são servidas localmente sem requisições ao Google Fonts.

---

## 3. Hero, LCP e Galeria

- **Hero (`src/components/HeroSection.tsx`, `src/entry-server.tsx`, `scripts/prerender.mjs`):**
  - Preservada a imagem `/background.webp` (`187 KB`) no desktop e `fachada-{600,1080,1800}.webp` no mobile via `<picture>`, com `loading="eager"`, `decoding="async"`, `fetchPriority="high"` e dimensões `1600×1200`.
  - Injetados exclusivamente em `dist/index.html` (via `renderHomeHeadPreloads()` no `prerender.mjs`) dois `<link rel="preload" as="image" fetchpriority="high">` com media queries mutuamente exclusivas:
    - `(min-width: 768px)` → `/background.webp` (não baixado no mobile).
    - `(max-width: 767px)` → `imagesrcset` de `fachada-600/1080/1800.webp` com `imagesizes="100vw"` (não baixado no desktop).
- **Galeria (`src/components/AccommodationSection.tsx`, `src/components/PhotoLightbox.tsx`):**
  - Todas as imagens abaixo da dobra utilizam `loading="lazy"`, `decoding="async"`, `width`/`height` explícitos, `aspect-[3/4]` no mobile e `sizes` proporcionais.
  - Lightbox carregado sob demanda com pré-carregamento limitado às fotos adjacentes (`activeIndex - 1` e `activeIndex + 1`).

---

## 4. Política de Cache na Vercel (`vercel.json`)

| Padrão de rota | Política `Cache-Control` | Finalidade |
| :--- | :--- | :--- |
| `/assets/(.*)` | `public, max-age=31536000, immutable` | JS, CSS e imagens WebP com hash de conteúdo gerado pelo Vite |
| `/fonts/(.*)` | `public, max-age=31536000, immutable` | Arquivos WOFF2 versionados (`inter-v21`, `lora-v37`) |
| `/(background.webp\|logo.webp\|favicon.png)` | `public, max-age=86400, stale-while-revalidate=604800` | Arquivos públicos sem hash; permite atualização rápida sem cache eterno |
| `/`, `/privacidade`, `/404.html`, `/sitemap.xml`, `/robots.txt` | `public, max-age=0, must-revalidate` | Garante entrega imediata de HTML, rotas e rastreamento atualizados |

Todos os `rewrites` existentes para `/` e `/privacidade` foram preservados.

---

## 5. Dependências Removidas e Justificativas

- **Removidas de `dependencies`:** `@google/genai`, `express`, `dotenv` (resíduos do template original, sem uso em `src/`, `scripts/` ou `vite.config.ts`) e `vite` duplicado (mantido apenas em `devDependencies`).
- **Removidas de `devDependencies`:** `@types/express`, `bun-types` (substituído em `tsconfig.json` por `"types": ["node"]`), `autoprefixer` (o Tailwind v4 via `@tailwindcss/vite` já aplica prefixos automaticamente) e `esbuild` direto (já provido pelo Vite).
- **Total removido:** 121 pacotes via `npm uninstall`, mantendo `package-lock.json` consistente.

---

## 6. Validações Efetivamente Executadas e Pendências

- **Executado neste ambiente:**
  - `npm run lint` (`tsc --noEmit`): 0 erros.
  - `npm run build` padrão e `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` (último build mantido em modo comercial).
  - Auditoria programática em `dist/`: presença de `#reservas`, links oficiais de WhatsApp (`5562992600095`) e Airbnb (`1838357965560157052`), JSON-LD com 7 URLs válidas em `dist/assets/` e `GeoCoordinates` (`-15.862708, -48.977089`), preloads responsivos exclusivos na home, ausência de requisições ao Google Fonts em `index.html`/`privacidade`/`404.html`, `dist/privacidade/index.html` pré-renderizado, `dist/404.html` com `noindex`, e `0` ocorrências de `opacity:0`.
- **Não pôde ser executado aqui (pendente pós-deploy / ambiente com navegador):**
  - Medições de laboratório do Lighthouse (Mobile > 90 / Desktop > 95), LCP (`<= 2,5 s`), CLS (`<= 0,1`), INP (`<= 200 ms`) e métricas reais de usuários (CrUX / Vercel Speed Insights em produção), por indisponibilidade de Chrome com depuração remota neste ambiente.
- **Risco de regressão baixo:** caso no futuro sejam usados caracteres fora do subconjunto `latin` (ex.: símbolos especiais não cobertos por `U+0000-00FF`), o navegador aplicará a fonte de fallback do sistema.

---

## 7. Atualização de Performance — Etapa 2 (`27/12/2026`)

| Indicador (`VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false`) | Antes (Baseline 27/12) | Depois | Diferença |
| :--- | :--- | :--- | :--- |
| **JS principal (`main-*.js`)** | `494,80 kB` (`153,08 kB` gzip) | `447,52 kB` (`139,36 kB` gzip) | **-47,28 kB** (`-13,72 kB` gzip / `-8,96%`) |
| **CSS principal (`main-*.css`)** | `70,78 kB` (`12,15 kB` gzip) | `71,26 kB` (`12,23 kB` gzip) | `+0,48 kB` (`+0,08 kB` gzip) |
| **Imgs montadas no carrossel mobile inicial** | 14 `<img>` no DOM inicial | **2 `<img>`** (slides `0` e `1`, com `loading="lazy"`) | **-12 `<img>`** na abertura mobile |
| **Chunks sob demanda** | `BookingCalendar` (`92,24 kB`), `PromotionPage` (`22,15 kB`), `BookingSummaryModal` (`9,78 kB`), `PhotoLightbox` (`7,21 kB`), `AmenitiesModal` (`5,34 kB`), `PrivacyPolicy` (`5,10 kB`) | Preservados com mesmos tamanhos | `0` regressões |

- **Otimizações aplicadas:**
  1. Migração de `motion.*` para `<LazyMotion features={domAnimation} strict>` + `m.*`, permitindo ao Rollup remover `domMax` (layout projection/drag não utilizados) do bundle inicial sem adicionar requisições sequenciais.
  2. Montagem progressiva dos slides do carrossel mobile em `src/components/AccommodationSection.tsx` (`loadedMobileSlides` iniciando com `[0, 1]` e expandindo para `prev`/`next` durante o swipe), evitando downloads horizontais antecipados em conexões móveis lentas.
- **Testes:** `npm run lint` e **54/54 testes** aprovados; Lighthouse ao vivo (LCP, CLS, TBT) pendente de execução em navegador com depuração remota.
