# Checklist de Publicação — Chalé JK Pirenópolis (Fase 2)

Este guia orienta o commit, a configuração na Vercel, a validação em Preview, o deploy em produção e o rollback seguro.

---

## 1. Arquivos Necessários para o Commit (`feature/reservas`)
- **Aplicação e API:** `src/`, `api/`, `server/`, `scripts/`, `public/`, `index.html`, `privacidade/index.html`, `reveillon-em-pirenopolis/index.html`
- **Configurações e pacotes:** `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, `.env.example`, `.gitignore`, `metadata.json`
- **Testes e documentação:** `tests/`, [CONTEXTO_PROJETO.md](../../CONTEXTO_PROJETO.md), [REGRAS_COMERCIAIS.md](../comercial/REGRAS_COMERCIAIS.md), [GUIA_TARIFAS.md](GUIA_TARIFAS.md), [GUIA_CAMPANHAS.md](GUIA_CAMPANHAS.md), [GUIA_SINCRONIZACAO_AIRBNB.md](GUIA_SINCRONIZACAO_AIRBNB.md), [AUDITORIA_FINAL_DEPLOY.md](../auditorias/AUDITORIA_FINAL_DEPLOY.md), [CHECKLIST_PUBLICACAO.md](CHECKLIST_PUBLICACAO.md)
- **Nunca incluir no commit:** `.env.local`, `dist/`, `node_modules/`, `.DS_Store`, links privados iCal ou tokens.

---

## 2. Variáveis Obrigatórias na Vercel (Preview e Production)

| Variável | Escopo | Valor / Regra |
| :--- | :--- | :--- |
| **`VITE_ENABLE_COMMERCIAL_INQUIRY`** | Preview e Production | `true` (ativa reservas, orçamento, WhatsApp, Airbnb e campanha de Réveillon) |
| **`AIRBNB_ICAL_URL`** | Preview e Production (Privada) | Link `.ics` exportado do painel do Airbnb (**nunca** usar prefixo `VITE_`) |
| **`VITE_PREVIEW_PROMOTIONS`** | Production | **Não definir** como `true` (rascunhos permanecem bloqueados) |

**Configurações do projeto na Vercel:** Framework Preset `Vite` · Build Command `npm run build` · Output Directory `dist`.

---

## 3. Validação Obrigatória no Preview Deployment

1. **Endpoint iCal:** abrir `https://<preview-url>/api/availability`:
   - Confirmar HTTP `200`, `Content-Type: application/json`, `Cache-Control: public, max-age=0, s-maxage=900, stale-while-revalidate=60`.
   - Confirmar `status: "success"`, `updatedAt` preenchido e `blockedPeriods` contendo apenas `{ startDate, endDate }` (sem nomes, telefones, UIDs ou URL).
2. **Rotas principais e HTTP status:**
   - `/` (home comercial com `#reservas`, faixa superior e banner de Réveillon).
   - `/reveillon-em-pirenopolis` (abertura direta e recarregamento F5).
   - `/privacidade` (abertura direta e recarregamento F5).
   - `/rota-inexistente-teste` (deve retornar **HTTP 404** com a página personalizada creme/verde).
   - `/sitemap.xml` e `/robots.txt` (devem retornar XML/TXT puros).
3. **Calendário e Orçamento (Homepage e Réveillon):**
   - Verificar abertura a partir de `26/12/2026`.
   - Verificar que `23/01/2027` está bloqueado para check-in, mas liberado como check-out (`21/01 → 23/01`) e entrada em `24/01/2027`.
   - Simular `01/02/2027 → 02/02/2027` (ou datas livres) e conferir resumo, `Sinal de 30%`, `Restante no check-in` e edição de datas.
   - Na página de Réveillon, testar `29/12/2026 → 01/01/2027` (`R$ 3.747,00`, sinal `R$ 1.124,10`, saldo `R$ 2.622,90`) e tentar `29/12 → 31/12` (deve exigir a noite da virada).
4. **Canais de Conversão e GPS:**
   - Clicar em **Consultar pelo WhatsApp** (confirmar texto limpo em UTF-8, sem emojis ou `%25` duplicado — sem enviar a mensagem).
   - Clicar em **Ver disponibilidade no Airbnb** (confirmar preenchimento de `check_in`, `check_out` e `adults=2`, sem parâmetros financeiros).
   - Testar links de **Google Maps** e **Waze**.
5. **Responsividade:** inspecionar em celular físico e desktop (`320 px` a `2560 px`) confirmando ausência de overflow horizontal, fechamento do menu mobile e fechamento dos modais/calendário.

---

## 4. Procedimento de Publicação e Rollback

- **Publicação:** após aprovar o Preview, realizar merge de `feature/reservas` para `main` (ou promover o deployment na Vercel) e conferir `https://www.chalejkpiri.com.br/`.
- **Rollback rápido:**
  - Para voltar instantaneamente à versão anterior sem alterar código: na Vercel, acessar **Deployments → deployment anterior estável → Promote to Production**.
  - Para ocultar imediatamente apenas a campanha de Réveillon caso vendida: alterar `status: 'sold_out'` em `src/data/promotions.ts` e publicar novo deploy (enquanto o iCal também oculta automaticamente no navegador quando `31/12/2026` estiver bloqueada).

---

## 5. Verificações Pós-Deploy (Produção)
- Executar **Lighthouse** (Mobile e Desktop) e **Google Rich Results Test** em `https://www.chalejkpiri.com.br/`.
- Monitorar logs de `/api/availability`, **Vercel Web Analytics** e **Vercel Speed Insights**.
- Confirmar com Joel Júnior se o bloqueio prolongado no calendário do Airbnb (`01/02/2027 → 19/12/2028`) reflete a janela de abertura desejada.
