# Auditoria Técnica Pré-Deploy 2026 — Chalé JK Pirenópolis

**Data da auditoria:** 19/12/2026  
**Branch auditada:** `feature/reservas`  
**Escopo:** Diagnóstico completo de SEO On-Page, SEO Técnico, Dados Estruturados (Schema.org / Google Search Central), SEO Local, Performance, Campanhas Sazonais e Fluxo Comercial, sem alterações no código-fonte ou layout.

---

## Resumo das Validações Executadas
- `npm run lint` (`tsc --noEmit`): **Passou** (0 erros de TypeScript).
- `npm run build` (`vite build && node scripts/prerender.mjs`): **Passou** em `1.29s` + pré-renderização estática (`dist/index.html` com `58,3 kB`).
- **Bundle principal (`dist/assets/main-*.js`):** `453,53 kB` (`141,05 kB` gzip) + 6 chunks sob demanda (`BookingCalendar`: `89,87 kB`, `PromotionPage`: `15,36 kB`, `PhotoLightbox`: `7,15 kB`, `BookingSummaryModal`: `5,66 kB`, `AmenitiesModal`: `5,34 kB`, `PrivacyPolicy`: `5,19 kB`).
- **CSS (`dist/assets/main-*.css`):** `64,82 kB` (`11,21 kB` gzip).
- **Tamanho total de `dist/`:** `9,7 MB` (`9,4 MB` em `dist/assets/`).
- **Lighthouse / Chrome Headless:** **Não executado** — nem `lighthouse` CLI nem Google Chrome com depuração remota estão disponíveis neste ambiente; portanto, não há medições de laboratório (LCP, CLS, pontuação) nem dados de campo reais (INP).

---

## 1. CRÍTICO — Corrigir antes do deploy

### C1. 20 ocorrências de `style="opacity:0"` no HTML pré-renderizado das seções abaixo da dobra
- **Arquivo e localização:** `src/components/AccommodationSection.tsx` (linhas 201–263), `src/components/AmenitiesSection.tsx` (linhas 25, 53), `src/components/LocationSection.tsx` (linhas 46, 73, 134), `src/components/InteractiveFaq.tsx` (linhas 31, 53, 139), `src/components/Footer.tsx` (linha 26).
- **Evidência encontrada:** Embora a Hero e a barra `#reservas` já sejam renderizadas visíveis (`opacity: 1`), a inspeção de `dist/index.html` registrou **20 ocorrências** de `opacity:0` (ex.: `<h2 ... id="accommodation-heading" style="opacity:0;transform:translateY(12px)">Conheça o Chalé JK</h2>`).
- **Impacto:** Se o JavaScript falhar, demorar para hidratar ou um rastreador avaliar o layout inicial sem executar `IntersectionObserver`, as seções abaixo da dobra permanecem visualmente ocultas no HTML estático.
- **Solução recomendada:** Adotar melhoria progressiva nas seções abaixo da dobra (renderizar visível no SSR/primeiro paint e aplicar animação de entrada somente após hidratação no cliente, ou usar `initial={false}` no conteúdo textual essencial como `<h2>` e textos).
- **Prioridade:** Crítica.
- **Risco de regressão:** Baixo (preserva layout e melhora disponibilidade imediata do conteúdo).

### C2. Ausência de página `404.html` dedicada e configuração explícita da variável de produção na Vercel
- **Arquivo e localização:** `vercel.json` (linhas 1–16) e `src/config/features.ts` (linhas 58–62).
- **Evidência encontrada:** `vercel.json` lista apenas rewrites para `/`, `/privacidade` e `/privacidade/`, sem rota/arquivo `404.html` personalizado; além disso, `VITE_ENABLE_COMMERCIAL_INQUIRY` precisa estar configurada como `"true"` nas variáveis de ambiente da Vercel antes do deploy caso o objetivo seja ativar a barra `#reservas` em produção (sem ela, `vite build` gera a home em modo `'pre-launch'`).
- **Impacto:** URLs inexistentes recebem o 404 padrão genérico da plataforma sem navegação de retorno para a home; e esquecer `VITE_ENABLE_COMMERCIAL_INQUIRY=true` na Vercel publicaria o site sem a barra de consulta de datas.
- **Solução recomendada:** Criar `public/404.html` estático alinhado à identidade visual do Chalé JK com link para `/` e confirmar a definição de `VITE_ENABLE_COMMERCIAL_INQUIRY=true` na Vercel no momento do go-live comercial.
- **Prioridade:** Crítica (pré-requisito operacional do deploy).
- **Risco de regressão:** Muito baixo.

---

## 2. ALTO — Impacto relevante em SEO, conversão ou funcionamento

### A1. Política de Privacidade desatualizada em relação à divulgação de rotas GPS (Waze e Google Maps da propriedade)
- **Arquivo e localização:** `src/components/PrivacyPolicy.tsx` (seção 4, linha 77) vs. `src/components/LocationSection.tsx` (linhas 150–198) e `src/config/features.ts` (`showExactLocation: true`).
- **Evidência encontrada:** A seção 4 de `PrivacyPolicy.tsx` cita apenas *"WhatsApp, Airbnb, Instagram ou rotas de pontos turísticos públicos no Google Maps"*, omitindo o **Waze** e o redirecionamento direto para a localização da propriedade ativado na Etapa 8b.
- **Impacto:** Inconsistência informativa na página `/privacidade` em relação aos links de terceiros efetivamente presentes na home.
- **Solução recomendada:** Atualizar a seção 4 de `PrivacyPolicy.tsx` para incluir explicitamente **Google Maps** e **Waze** (incluindo rotas até a localização da propriedade).
- **Prioridade:** Alta.
- **Risco de regressão:** Nulo.

### A2. Dados Estruturados JSON-LD: ausência de `GeoCoordinates` públicas e portfólio completo de imagens
- **Arquivo e localização:** `index.html` (linhas 60–125).
- **Evidência encontrada:** Conforme consulta à documentação oficial do **Google Search Central** e **Schema.org**:
  - `LodgingBusiness` + `Accommodation` atualmente declara apenas `PostalAddress` (`addressLocality: "Pirenópolis"`, `addressRegion: "GO"`, `addressCountry: "BR"`) e uma única imagem (`background.webp`).
  - As coordenadas exatas (`-15.8627080, -48.9770890`) já estão publicamente autorizadas e expostas no botão do Waze.
  - Sobre `VacationRental`: a documentação do Google Search Central exige vínculo com o **Google Hotel Center / Account Manager**, `identifier` persistente, `streetAddress`, `geo` com pelo menos 5 casas decimais e mínimo de 8 imagens categorizadas (quarto, banheiro, área comum). Portanto, o site não é elegível aos Rich Results de `VacationRental` apenas com JSON-LD avulso.
- **Impacto:** Perda de sinal geográfico preciso (`GeoCoordinates`) para SEO local e associação de `image` único baseado em foto antiga.
- **Solução recomendada:** Manter `LodgingBusiness` + `Accommodation` (semanticamente correto sem prometer rich results de Hotel Center), adicionar `"geo": { "@type": "GeoCoordinates", "latitude": -15.862708, "longitude": -48.977089 }` e expandir `image` para incluir as fotos reais finalizadas (após otimização para URLs públicas estáveis ou importadas em `public/`).
- **Prioridade:** Alta (SEO Local).
- **Risco de regressão:** Baixo.

### A3. Fotografia da Hero Desktop e Open Graph (`public/background.webp`) ainda pertence à fase anterior
- **Arquivo e localização:** `public/background.webp` (`1600×1200`), `index.html` (linhas 40, 54), `src/data/gallery.ts` (`HERO_BACKGROUND_URL`).
- **Evidência encontrada:** `public/background.webp` é uma imagem diurna anterior à finalização (mostra interior em acabamento/escada/geladeira), enquanto a galeria já possui 10 fotografias reais finalizadas (`3:4` verticais).
- **Impacto:** Ao compartilhar o link no WhatsApp/Facebook (`og:image`) ou visualizar no desktop, a foto de capa não representa o chalé finalizado com deck e mobiliário/acabamentos atuais.
- **Solução recomendada:** Produzir uma nova fotografia horizontal diurna da fachada/deck finalizados para substituir `public/background.webp` (mantendo `1600×1200` ou `1200×630`/`1600×900` coerente com `og:image:width`/`height`).
- **Prioridade:** Alta (conversão e CTR em compartilhamentos).
- **Risco de regressão:** Baixo (após nova foto horizontal).

### A4. Página `/privacidade` não recebe pré-renderização estática no build
- **Arquivo e localização:** `scripts/prerender.mjs` (linhas 33–45) e `dist/privacidade/index.html`.
- **Evidência encontrada:** `grep -c "<!--app-html-->" dist/privacidade/index.html` retornou `1` (o marcador não foi substituído porque `prerender.mjs` renderiza apenas `/` e `PrivacyPolicy` usa `React.lazy`).
- **Impacto:** `/privacidade` depende de JavaScript para exibir o texto legal no HTML inicial.
- **Solução recomendada:** Estender `scripts/prerender.mjs` para pré-renderizar também `/privacidade` usando import síncrono no `entry-server.tsx` ou removendo `lazy` apenas no bundle SSR.
- **Prioridade:** Alta (consistência técnica de SSG).
- **Risco de regressão:** Baixo.

---

## 3. MÉDIO — Melhorias recomendadas

### M1. Dependências de servidor/AI não utilizadas no frontend em `package.json`
- **Arquivo e localização:** `package.json` (linhas 14–34: `@google/genai`, `express`, `dotenv`, `@types/express`, `bun-types`).
- **Evidência encontrada:** Nenhuma dessas dependências é importada em `src/` ou `scripts/`, permanecendo herdadas do template inicial. Embora o Vite faça tree-shaking e não as inclua no `dist/`, aumentam o tempo de `npm install` e superfície de auditoria (`12 vulnerabilities` reportadas pelo `npm`).
- **Impacto:** Manutenção e tempo de CI/deploy na Vercel.
- **Solução recomendada:** Remover as dependências não utilizadas após confirmar que não há servidor Express auxiliar necessário.
- **Prioridade:** Média.
- **Risco de regressão:** Baixo.

### M2. Ausência de `<link rel="preload" as="image">` responsivo para a imagem LCP da Hero
- **Arquivo e localização:** `index.html` (`<head>`) e `src/components/HeroSection.tsx` (`<picture>`).
- **Evidência encontrada:** A Hero usa `<picture>` com `fetchPriority="high"`, mas sem `<link rel="preload" as="image" media="...">` no `<head>`.
- **Impacto:** O navegador descobre `/background.webp` (desktop) ou `fachada-*.webp` (mobile) apenas ao parsear o `<body>`.
- **Solução recomendada:** Adicionar `<link rel="preload" as="image" href="/background.webp" media="(min-width: 768px)" fetchpriority="high" />` no `index.html` (para o mobile, os hashes do Vite mudam a cada build, podendo ser injetados via plugin Vite ou `prerender.mjs`).
- **Prioridade:** Média (LCP).
- **Risco de regressão:** Baixo (desde que `media` impeça download duplicado).

### M3. Headers explícitos de cache para assets imutáveis na Vercel
- **Arquivo e localização:** `vercel.json`.
- **Evidência encontrada:** `vercel.json` possui apenas `rewrites`, sem seção `headers` definindo `Cache-Control: public, max-age=31536000, immutable` para `/assets/(.*)`.
- **Impacto:** Depende apenas da política padrão da CDN da Vercel para cache de longo prazo.
- **Solução recomendada:** Adicionar bloco `headers` em `vercel.json` para `/assets/(.*)` com `public, max-age=31536000, immutable`.
- **Prioridade:** Média.
- **Risco de regressão:** Muito baixo.

### M4. Hospedagem local das fontes WOFF2 (Inter e Lora)
- **Arquivo e localização:** `index.html` (linhas 20–25) e `privacidade/index.html`.
- **Evidência encontrada:** O carregamento atual via `<link rel="stylesheet">` com `preconnect` já eliminou o `@import` bloqueante do CSS, mas ainda realiza DNS/TLS/CSS externo em `fonts.googleapis.com` e `fonts.gstatic.com`.
- **Impacto:** Pequena latência adicional em redes móveis instáveis e dependência de terceiros na Política de Privacidade.
- **Solução recomendada:** Opcionalmente baixar os `.woff2` (`latin`/`latin-ext`) e licenças OFL em `public/fonts/` com `@font-face` e `font-display: swap`.
- **Prioridade:** Média.
- **Risco de regressão:** Baixo.

---

## 4. BAIXO — Refinamentos opcionais

- **B1. `metadata.json` legado (`MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`):** campo herdado do ambiente AI Studio em `metadata.json` (linha 5) sem efeito em runtime.
- **B2. Scripts de teste em `package.json`:** incorporar os testes unitários (`dates.ts`, `currency.ts`, `whatsapp.ts`, `airbnb.ts`, `promotions.ts`) no repositório para execução via `npm test`.
- **B3. Pré-renderização futura de campanhas publicadas:** quando uma campanha passar para `active`, seguir integralmente [GUIA_CAMPANHAS.md](../guias/GUIA_CAMPANHAS.md) (criar `<slug>/index.html`, entrada no `vite.config.ts`, rewrite no `vercel.json`, inclusão no `sitemap.xml`, e remover/aplicar `noindex` ao encerrar como `ended`).

---

## 5. APROVADO — Itens corretamente implementados

- **SEO On-Page da Home:** `Title` (`Chalé em Pirenópolis com Hidromassagem para Casal | Chalé JK`), `meta description`, `canonical` (`https://www.chalejkpiri.com.br/`), `Open Graph`, `Twitter Cards`, `theme-color` e `lang="pt-BR"` consistentes e livres de texto da fase de construção.
- **Semântica e Hierarquia:** exatamente 1 `<h1>` (`Seu refúgio a dois em Pirenópolis`), `<h2>` para seções (`Conheça o Chalé JK`, `Conforto em cada detalhe`, `Perto do Centro Histórico, cercado pela natureza`, `Antes da sua estadia`), `<h3>` para subseções, `<header>`, `<nav>`, `<main>` e `<footer>` bem estruturados e `alt` descritivos nas 10 fotos.
- **SEO Técnico e Roteamento:** `public/robots.txt` válido; `public/sitemap.xml` com `lastmod` `2026-12-19` contendo apenas `/` e `/privacidade` (campanha `reveillon-em-pirenopolis` em `draft` isolada e inacessível em produção).
- **Otimização de JS e Imagens:** bundle inicial abaixo de 500 kB (`453,53 kB`, `141,05 kB` gzip) via `React.lazy`; 30 WebP otimizados (`89,58%` de redução) com `ResponsiveImage`, `srcSet`, `sizes`, `loading="lazy"` abaixo da dobra, `<picture>` na Hero e vídeo legado `drone.mp4` removido de `public/videos/` (`dist/` reduzido de `19 MB` para `9,7 MB`).
- **Fluxo Comercial e Localização:** calendário controlado `react-day-picker` v10 com fuso `America/Sao_Paulo`, bloqueio de datas passadas/mesmo dia/saída anterior, capacidade fixa `2 adultos`, mensagem WhatsApp UTF-8 sem emojis para `+5562992600095`, URL do Airbnb com `check_in`/`check_out`/`adults=2`, Google Maps oficial e Waze permanente (`-15.8627080, -48.9770890`).
- **SEO Local (Ações Externas Recomendadas):** fora do código, manter consistência NAP (*Chalé JK Pirenópolis*, `+55 62 99260-0095`, `https://www.chalejkpiri.com.br/`) no **Perfil da Empresa no Google (Google Business Profile)**, vincular o site oficial, categorizar como *Chalé / Aluguel por temporada* e incentivar avaliações reais de hóspedes após as primeiras estadias.

---

## Plano de Implementação Recomendado (Antes do Deploy)

1. **Etapa A — Correções Críticas e Privacidade (Bloqueantes para Go-Live):**
   - Remover `opacity: 0` inicial dos elementos pré-renderizados abaixo da dobra (`C1`).
   - Criar `public/404.html` (`C2`) e estender `scripts/prerender.mjs` para `/privacidade` (`A4`).
   - Atualizar `PrivacyPolicy.tsx` incluindo Waze e rotas diretas (`A1`).
2. **Etapa B — Enriquecimento de SEO e Performance (Pós-foto nova / Pré-escala):**
   - Adicionar `GeoCoordinates` em `index.html` (`A2`) e `Cache-Control` em `vercel.json` (`M3`).
   - Substituir `public/background.webp` por foto horizontal do chalé finalizado (`A3`) e adicionar `<link rel="preload" as="image">` responsivo (`M2`).
   - Limpar dependências não utilizadas de `package.json` (`M1`).
3. **Etapa C — Deploy e Validação em Produção:**
   - Configurar `VITE_ENABLE_COMMERCIAL_INQUIRY=true` na Vercel (`C2`).
   - Validar pós-deploy: HTTP `200`/`404`, código-fonte HTML servido, PageSpeed Insights / Lighthouse (desktop e mobile) e Rich Results Test do Google.

### Avaliação Objetiva de Preparação para Produção
O projeto encontra-se **tecnicamente sólido na arquitetura comercial, no fluxo de reservas (WhatsApp + Airbnb), na otimização de imagens/bundle e na proteção contra vazamento de campanhas em rascunho**. Para liberação segura em produção com máxima qualidade de indexação e conformidade informativa, recomenda-se executar os ajustes **Críticos (`C1`, `C2`)** e **Altos (`A1`, `A2`, `A4`)** antes do deploy definitivo.
