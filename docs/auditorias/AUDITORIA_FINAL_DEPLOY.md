# Auditoria Técnica, Funcional, Comercial e Visual Definitiva Pré-Deploy — Chalé JK Pirenópolis

**Data:** 19/12/2026  
**Branch auditada:** `feature/reservas`  
**Escopo:** Auditoria independente de pré-publicação (somente diagnóstico; nenhuma alteração no código-fonte foi realizada nesta etapa).

---

## 1. Parecer Objetivo

### **APROVADO COM RESSALVAS**

O núcleo técnico, financeiro, de privacidade e de sincronização iCal do projeto está sólido (`npm run lint` sem erros, **51/51 testes automatizados aprovados**, zero vazamento de credenciais ou caminhos locais em `dist/`, e última geração comercial concluída com sucesso). Entretanto, a publicação definitiva em produção requer:
1. Correção dos **itens P1** identificados abaixo (especialmente a regressão de `opacity: 0` no HTML pré-renderizado dos componentes promocionais e a verificação das importações ESM na Vercel).
2. Configuração das variáveis de ambiente na Vercel (`VITE_ENABLE_COMMERCIAL_INQUIRY=true` e `AIRBNB_ICAL_URL`).
3. Validação visual e funcional em navegador real (desktop/mobile `320 px` a `2560 px`, Lighthouse e Vercel Preview), indisponível neste ambiente sem Chrome.

---

## 2. Achados Classificados por Severidade

### P0 — BLOQUEANTE
*Nenhum defeito P0 foi identificado no código-fonte atual.*

*(Observação operacional de infraestrutura: caso o deploy seja feito na Vercel sem cadastrar `VITE_ENABLE_COMMERCIAL_INQUIRY=true` e `AIRBNB_ICAL_URL`, o site entrará em modo pré-lançamento sem barra de reservas e sem sincronização automática — tratado no Checklist da Vercel abaixo.)*

---

### P1 — ALTA PRIORIDADE

#### P1.1 — Regressão de `opacity: 0` no HTML pré-renderizado da campanha de Réveillon (`index.html` e `/reveillon-em-pirenopolis`)
- **Arquivos e localização:**
  - `src/components/PromotionAnnouncement.tsx` (linha 20)
  - `src/components/PromotionBanner.tsx` (linha 38)
  - `src/components/PromotionHero.tsx` (linhas 33, 46, 63, 77, 122)
  - `src/components/PromotionPackage.tsx` (linha 134)
  - `src/components/PromotionPage.tsx` (linhas 77, 98)
- **Evidência:** inspeção direta no build comercial gerado revelou **2 ocorrências de `opacity: 0` em `dist/index.html`** (faixa e banner promocionais) e **10 ocorrências de `opacity: 0` em `dist/reveillon-em-pirenopolis/index.html`** (inclusive `<h1>`, subtítulo, CTAs e card do pacote).
- **Impacto:** prejudica indexação, leitura sem JavaScript e LCP percebido na página da campanha (além de gerar flash durante a hidratação), revertendo parcialmente a correção C1 na rota promocional.
- **Cenário de reprodução:** executar `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` e inspecionar `opacity:0` em `dist/index.html` e `dist/reveillon-em-pirenopolis/index.html`.
- **Solução recomendada:** substituir `initial={{ opacity: 0 }}` nos componentes promocionais por `ProgressiveReveal` (para blocos abaixo da dobra) e renderizar `PromotionAnnouncement` e `PromotionHero` com `opacity: 1` inicial no SSR/hidratação.
- **Risco de regressão:** baixo.

#### P1.2 — Validação do runtime ESM/Serverless na Vercel (`api/availability.ts` com `"type": "module"`)
- **Arquivos e localização:**
  - `package.json` (linha 5: `"type": "module"`)
  - `api/availability.ts` (linha 2: `import ... from '../server/airbnbCalendar'`)
  - `server/airbnbCalendar.ts` (linha 5: `import ... from './calendarParser'`)
  - `server/calendarParser.ts` (linha 2: `import ... from '../src/utils/dates'`)
- **Evidência:** o projeto declara `"type": "module"`, enquanto os arquivos `api/` e `server/` utilizam importações relativas sem extensão `.js` (resolvidas pelo `esbuild`/`bundler` do Vite/Vitest/tsx, mas dependentes do empacotador `@vercel/node` na Vercel).
- **Impacto:** se a Vercel executar o output sem bundling completo de importações sem extensão em modo ESM estrito, `GET /api/availability` poderá falhar com `ERR_MODULE_NOT_FOUND` em produção.
- **Cenário de reprodução:** acessar `GET /api/availability` em Vercel Preview após o primeiro deploy.
- **Solução recomendada:** testar `GET /api/availability` imediatamente no deploy de **Preview** da Vercel antes de promover para produção; se houver erro de módulo, adicionar extensões `.js` ou `vercel.json` / ajuste de `tsconfig` conforme o runtime da Vercel.
- **Risco de regressão:** baixo (validável diretamente em Preview).

---

### P2 — MELHORIAS

#### P2.1 — Flash transitório de campanha pré-renderizada quando o Réveillon for bloqueado pelo iCal entre deploys
- **Arquivos e localização:** `scripts/prerender.mjs` e `src/App.tsx` (linhas 121–137).
- **Evidência:** `dist/index.html` e `dist/reveillon-em-pirenopolis/index.html` são pré-renderizados no build com a campanha ativa. Se a noite de `31/12/2026` for reservada no Airbnb sem novo deploy, o HTML inicial exibirá o banner por alguns milissegundos até `/api/availability` responder e `App.tsx` ocultar o destaque.
- **Impacto:** possível salto visual discreto no topo (`--promo-h: 40px -> 0px`) apenas se o pacote for vendido no Airbnb antes da atualização manual para `status: 'sold_out'`.
- **Solução recomendada:** manter o procedimento operacional já documentado em [GUIA_CAMPANHAS.md](../guias/GUIA_CAMPANHAS.md): ao vender o Réveillon, alterar `status: 'sold_out'` e publicar novo build.
- **Risco de regressão:** nenhum.

#### P2.2 — Conferência anual de pontos facultativos e decretos locais de feriados
- **Arquivos e localização:** `src/config/holidays.ts` (`PENDING_HOLIDAY_CONFIRMATIONS`).
- **Evidência:** Carnaval (2027) e Corpus Christi (2027) estão cadastrados com `active: false` por serem pontos facultativos, e o feriado municipal de `07/10` está ativo; eventuais decretos municipais (ex.: Festa do Divino) ou ativação comercial de Carnaval exigem revisão periódica.
- **Impacto:** períodos de Carnaval/Corpus Christi usam tarifa comum se não forem ativados manualmente antes do período.
- **Solução recomendada:** confirmar com o proprietário antes de 2027 se deseja ativar `special-carnaval-2027` e `special-corpus-christi-2027`.
- **Risco de regressão:** nenhum.

#### P2.3 — Consistência interna em `ACCOMMODATION.shortDescription` e revisão jurídica opcional
- **Arquivos e localização:** `src/data/accommodation.ts` (linha 11: `"Cabana A-frame..."`) e `src/components/PrivacyPolicy.tsx`.
- **Evidência:** `shortDescription` não é exibida no site público atual, mas ainda usa o termo `"A-frame"`; a Política de Privacidade e as regras comerciais de cancelamento/contrato foram redigidas fielmente às informações do proprietário, porém não passaram por revisão advocatícia formal.
- **Impacto:** zero impacto visual imediato; revisão jurídica confere maior segurança contratual.
- **Solução recomendada:** alinhar `shortDescription` se vier a ser exibida e submeter `PrivacyPolicy.tsx` e os termos de cancelamento à revisão jurídica quando oportuno.
- **Risco de regressão:** nenhum.

---

### P3 — EVOLUÇÃO FUTURA
- **Code splitting adicional do bundle principal:** `main-*.js` está em `484,70 kB` (`150,00 kB` gzip), dentro do limite de `500 kB` do Vite, tendo crescido `+32,05 kB` (`+8,74 kB` gzip) após inclusão de `pricing.ts`, `holidays.ts`, `promotions.ts` e `availability.ts`. O catálogo `HOLIDAYS` (2026–2028) e `PROMOTIONS` podem futuramente ser carregados sob demanda caso novas campanhas aumentem o arquivo.
- **Remoção do bloqueio manual redundante (`23/01/2027 → 24/01/2027`):** após validar o funcionamento contínuo do iCal em produção por algumas semanas, o registro `manual-2027-01-23` em `src/config/availability.ts` poderá ser removido.
- **Investigação comercial do bloqueio prolongado (`01/02/2027 → 19/12/2028`):** confirmar diretamente com Joel Júnior se o bloqueio prolongado retornado pelo iCal real do Airbnb é intencional (janela de abertura gradual no Airbnb) ou bloqueio administrativo.

---

## 3. Resumo das Auditorias Executadas

### 3.1. Git, Segurança e Higiene do Repositório
- `git status` e `git diff --stat`: 49 arquivos rastreados alterados + novos módulos organizados em `api/`, `server/`, `src/config/`, `src/data/`, `src/hooks/`, `src/services/`, `src/types/`, `src/utils/`, `tests/`, `scripts/`, `reveillon-em-pirenopolis/` e `public/`.
- `git diff --check`: **0** erros de whitespace/conflito.
- `.gitignore`: ignora `.env*` (preservando `!.env.example`), `node_modules/`, `dist/`, `.DS_Store`.
- **Varredura de vazamentos em `dist/`:** **0** ocorrências de `AIRBNB_ICAL_URL`, tokens `.ics?s=`, caminhos locais (`/Users/`, `/Volumes/`) ou dados de hóspedes.
- **Atenção para o futuro commit:** não adicionar `.env.local` nem arquivos de sistema; revisar a remoção intencional dos antigos `.webp` da obra e de `public/videos/drone.mp4` já registrados no `git status`.

### 3.2. Motor Financeiro, Feriados, Campanha e Sincronização iCal
- Todas as regras de diárias (`R$ 649` seg–qua, `R$ 749` qui–sex, `R$ 799` sáb–dom, `R$ 899` feriados, `R$ 1.249` Réveillon), mínimo de 2 noites (`sex/sáb/dom`), desconto de `10%` (`3+` noites sem feriado/pacote), limpeza inclusa, sinal de `30%` + saldo (`sinal + saldo = total`), abertura `26/12/2026` e bloqueios semiabertos foram conferidas por testes independentes.
- **Conteúdo comercial público:** busca em `dist/index.html` e `dist/reveillon-em-pirenopolis/index.html` confirmou **0** ocorrências de termos proibidos ou legados (`forno`, `cafeteira`, `churrasqueira`, `bebedouro`, `fumar`, `cigarro`, `200 Mbps`, `obra na reta final`, `evolução da obra`).

### 3.3. SEO, Performance e SSG
- **Rotas geradas em `dist/` (build comercial):**
  - `dist/index.html` (`84,2 kB`)
  - `dist/privacidade/index.html` (`17,8 kB`)
  - `dist/reveillon-em-pirenopolis/index.html` (`27,5 kB`)
  - `dist/404.html` (`3,9 kB`, `noindex`)
  - `dist/sitemap.xml` (com `/`, `/reveillon-em-pirenopolis` e `/privacidade`) e `dist/robots.txt`
- Fontes locais WOFF2 (`inter-v21-latin.woff2`, `lora-v37-latin.woff2`, `lora-v37-latin-italic.woff2`), JSON-LD com `GeoCoordinates` e 7 fotos válidas em `dist/assets/`, e preloads responsivos da Hero preservados.

---

## 4. Resultados dos Testes e Builds Executados

- `npm run lint` (`tsc --noEmit`): **aprovado (0 erros)**.
- `node --import tsx --test tests/*.test.ts`: **51/51 testes aprovados** (`0` falhas), cobrindo:
  - `tests/pricing.test.ts` (19 testes)
  - `tests/bookingIntegration.test.ts` (10 cenários)
  - `tests/promotions.test.ts` (9 testes cobrindo os 10 cenários obrigatórios)
  - `tests/icalAvailability.test.ts` (7 testes)
  - `tests/availabilityStabilization.test.ts` (6 testes) — total: **51 testes executados**.
- `npm run build` (pré-lançamento): **aprovado** (`dist/index.html` `71,8 kB`, `dist/privacidade/index.html` `17,6 kB`, omitindo corretamente `/reveillon-em-pirenopolis` e sua URL do `sitemap.xml`).
- `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` (mantido como último build): **aprovado** (`main-*.js` `484,70 kB` / `150,00 kB` gzip; `main-*.css` `66,35 kB` / `11,55 kB` gzip).

---

## 5. Pendências Externas (Não Executáveis Neste Ambiente)

1. **Testes visuais e responsivos em navegador real (`320×568` a `2560×1440`):** pendentes pela indisponibilidade de Chrome com depuração remota neste ambiente (incluindo checagem de overflow horizontal, navegação por teclado, foco nos modais, falha simulada de `/api/availability` e Lighthouse Mobile/Desktop).
2. **Validação em Preview da Vercel:** execução real de `GET /api/availability` no runtime Node.js da Vercel e inspeção dos cabeçalhos `Cache-Control` / `ETag`.
3. **Confirmações comerciais com Joel Júnior:**
   - Confirmação definitiva da Opção A do Réveillon (`10%` apenas nas noites adicionais).
   - Esclarecimento sobre o bloqueio prolongado `01/02/2027 → 19/12/2028` no calendário do Airbnb.

---

## 6. Checklists de Publicação

### Checklist da Vercel (Development / Preview / Production)
- [ ] Cadastrar `VITE_ENABLE_COMMERCIAL_INQUIRY=true` em **Production** e **Preview** (manter `false` ou ausente apenas se desejar pré-lançamento).
- [ ] Cadastrar `AIRBNB_ICAL_URL` (variável privada, **sem** prefixo `VITE_`) em **Production** e **Preview**.
- [ ] Confirmar que `VITE_PREVIEW_PROMOTIONS` **não** está definida como `true` em Production.
- [ ] Confirmar Framework Preset `Vite`, Build Command `npm run build` e Output Directory `dist`.

### Checklist de Publicação
- [ ] Resolver o item **P1.1** (`opacity: 0` nos componentes promocionais) antes do merge/deploy definitivo, se desejado para SEO/SSR limpo.
- [ ] Revisar `git status` e criar commit limpo na branch `feature/reservas` (ou merge para `main`) sem incluir `.env.local`.
- [ ] Publicar primeiro em **Preview** e validar `GET /api/availability` (**P1.2**), `/`, `/privacidade`, `/reveillon-em-pirenopolis`, `/pagina-inexistente` (HTTP 404), `/sitemap.xml` e `/robots.txt`.

### Checklist Pós-Deploy
- [ ] Rodar Lighthouse (Mobile e Desktop) e Google Rich Results Test na URL oficial `https://www.chalejkpiri.com.br/`.
- [ ] Testar seleção de datas, orçamento e abertura da mensagem pré-preenchida do WhatsApp e link do Airbnb em celular físico.
- [ ] Monitorar logs da função `/api/availability` na Vercel e métricas do Vercel Speed Insights / Web Analytics.

---

## 7. Resolução dos Apontamentos Pré-Deploy (19/12/2026)

Após a auditoria inicial acima, foram executados ajustes pontuais sem alterar layout, tarifas ou regras comerciais:
- **P1.1 (Resolvido):** removidas todas as ocorrências de `opacity: 0` no SSR/pré-renderização de `PromotionAnnouncement.tsx`, `PromotionBanner.tsx`, `PromotionHero.tsx`, `PromotionPackage.tsx` e `PromotionPage.tsx` (passando para `0` ocorrências em `dist/index.html`, `dist/privacidade/index.html` e `dist/reveillon-em-pirenopolis/index.html`).
- **P2.1 (Mitigado):** `BookingCalendar` em modo promocional aguarda a conclusão da verificação inicial de disponibilidade (`availabilityStatus !== 'loading'`) antes de liberar a aplicação de orçamento de Réveillon, e `PromotionPackage` fecha imediatamente qualquer modal/calendário aberto caso a sincronização indique `sold_out` ou `ended` (mantendo fallback de consulta manual pelo WhatsApp em caso de falha de rede).
- **P2.3 (Resolvido):** `ACCOMMODATION.shortDescription` em `src/data/accommodation.ts` atualizada para *"Chalé para casais em Pirenópolis, com hidromassagem aquecida, deck de madeira e uma vista privilegiada para a natureza."*
- **P1.2 (Resolvido após teste no Preview da Vercel):** `GET /api/availability` retornou HTTP 500 (`ERR_MODULE_NOT_FOUND` para `/var/task/server/airbnbCalendar`) porque o projeto utiliza `"type": "module"` e o runtime Node.js ESM da Vercel exige extensões `.js` explícitas nos imports relativos após compilação. Adicionada extensão `.js` em `api/availability.ts` (`../server/airbnbCalendar.js`), `server/airbnbCalendar.ts` (`./calendarParser.js`) e `server/calendarParser.ts` (`../src/utils/dates.js`), validando compilação + execução direta em Node.js ESM puro (`HTTP 200`).
- **Revalidação pós-ajustes:** `npm run lint` (`0` erros), `node --import tsx --test tests/*.test.ts` (**51/51 aprovados**), `npm run build` e `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` aprovados com `0` vazamentos em `dist/`. **Projeto pronto para Preview Deployment na Vercel.**
