# Guia de Sincronização de Disponibilidade — Airbnb iCal

Este documento explica como funciona a importação automática de bloqueios do calendário do Airbnb via iCal no site do **Chalé JK Pirenópolis**, mantendo a URL privada totalmente isolada no servidor.

---

## 1. Arquitetura da Integração

1. **Endpoint Serverless ([api/availability.ts](../../api/availability.ts)):** expõe `GET /api/availability` em runtime Node.js na Vercel.
2. **Serviço Server-side ([server/airbnbCalendar.ts](../../server/airbnbCalendar.ts)):** lê `process.env.AIRBNB_ICAL_URL`, valida protocolo `https:` e domínio oficial do Airbnb (`airbnb.com` / `airbnb.com.br`), limita redirecionamentos (máx. 3 para origens autorizadas), aplica timeout (`8 s`) e tamanho máximo (`2 MB`).
3. **Parser iCalendar ([server/calendarParser.ts](../../server/calendarParser.ts)):** usa `node-ical` para interpretar eventos `VCALENDAR`/`VEVENT`, respeitar `DTEND` exclusivo, ignorar eventos `CANCELLED` e `TRANSPARENT`, converter datas com horário para `America/Sao_Paulo`, preservar datas civis de dia inteiro e remover **100%** dos dados privados (nomes, telefones, UIDs, descrições e preços).
4. **Store e Hook no Frontend ([src/services/availability.ts](../../src/services/availability.ts), [src/hooks/useAvailability.ts](../../src/hooks/useAvailability.ts)):** deduplica requisições simultâneas e compartilha os bloqueios externos com o calendário, o simulador de orçamento e a campanha de Réveillon.
5. **Desenvolvimento Local ([vite.config.ts](../../vite.config.ts)):** middleware no `npm run dev` (porta `3000`) reutiliza exatamente o mesmo handler `handleAvailabilityRequest` usando `AIRBNB_ICAL_URL` do `.env.local`, sem expor a variável ao bundle.

---

## 2. Como Obter e Configurar o Link iCal

1. No painel do anfitrião do Airbnb, acesse **Calendário → Disponibilidade → Conectar calendários / Exportar calendário**.
2. Copie o link `.ics` gerado pelo Airbnb.
3. **Localmente:** adicione em `.env.local` (arquivo ignorado pelo Git):
   ```env
   AIRBNB_ICAL_URL=https://www.airbnb.com.br/calendar/ical/SEU_ID_DO_ANUNCIO.ics?s=SEU_TOKEN_PRIVADO
   ```
4. **Na Vercel (Produção):** acesse **Project Settings → Environment Variables**, crie a variável **`AIRBNB_ICAL_URL`** (sem prefixo `VITE_`) para Production/Preview e faça um redeploy.

> **Segurança:** nunca utilize o prefixo `VITE_`, nunca adicione o link real no `.env.example`, no código-fonte ou na documentação. Para revogar/substituir o link caso vaze, gere uma nova URL de exportação no Airbnb e atualize a variável na Vercel.

---

## 3. Política de Cache e Limitações de Atualização

- **Cache compartilhado na Vercel Edge:** `Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=30` (navegador sempre revalida com a Edge; a Edge mantém cache compartilhado por **5 minutos** com janela curta de `30 s` de SWR).
- **Atualização periódica, timeout e coordenador único no frontend:** um único timer compartilhado a cada **5 minutos** (ativo somente quando a aba está visível), revalidação ao retornar à aba (se `updatedAt` exceder 5 min), ao recuperar conexão (`online`) e ao abrir o resumo da hospedagem (janela máxima de **1 minuto**, respeitando cooldown de `15 s` e deduplicação), com timeout de `10 s` via `AbortController`, proteção contra respostas fora de ordem por `updatedAt` e backoff progressivo (`30s → 1m → 2m → 5m`) em falhas.
- **Janela efetiva de desatualização:** somando o cache da Edge (`5 min` + `30 s` SWR) ao tempo de atualização do próprio export `.ics` pelo Airbnb (que pode levar alguns minutos após uma nova reserva na plataforma), a janela típica no site é de aproximadamente **5 a 5,5 minutos** no lado da aplicação, sujeita à latência do feed do Airbnb. Por isso, a consulta pelo WhatsApp permanece sujeita à confirmação final do anfitrião.
- **Resiliência a falhas e bloqueios prolongados:** caso o Airbnb falhe ou dê timeout, o servidor preserva o último snapshot válido em memória (`status: 'stale'`) com `Cache-Control: no-store`. Intervalos longos (> 1 ano) são comparados diretamente em `[startDate, endDate)` e meses sem datas livres exibem aviso discreto com link para o WhatsApp.
- **Limitação do SSG:** a homepage e `/reveillon-em-pirenopolis` são pré-renderizadas no build (`dist/`). Se a noite de Réveillon for bloqueada no Airbnb entre deploys, o navegador oculta imediatamente a faixa/banner e o pacote após carregar `/api/availability`, mas o HTML inicial pré-renderizado só será atualizado após um novo build/deploy (ou alteração manual de `status` em `src/data/promotions.ts`).

---

## 4. Bloqueio Manual de Reservas Diretas

- Reservas fechadas diretamente pelo WhatsApp devem ser **bloqueadas no calendário do Airbnb** pelo anfitrião (para refletirem automaticamente na sincronização) **ou** cadastradas em `MANUAL_BLOCKED_PERIODS` em [src/config/availability.ts](../../src/config/availability.ts).
- O bloqueio manual confirmado de **`23/01/2027` → `24/01/2027`** permanece ativo como redundância de segurança mesmo se o Airbnb estiver fora do ar (e já foi confirmado no retorno real do iCal). **Importante:** após validação definitiva em produção, esse registro manual poderá ser removido, assim como em caso de cancelamento da reserva.

---

## 5. Como Testar e Identificar Falhas

- **Testes automatizados (offline com fixtures sintéticas):**
  ```bash
  node --import tsx --test tests/*.test.ts
  ```
- **Teste local do endpoint real:** inicie `npm run dev` e acesse `http://localhost:3000/api/availability`. A resposta deve conter apenas `{ status, updatedAt, lastAttemptAt, blockedPeriods: [{ startDate, endDate }] }`.
- Se `status` retornar `"unconfigured"`, verifique se `AIRBNB_ICAL_URL` está definida em `.env.local` (sem `VITE_`). Se retornar `"error"`, confirme no painel do Airbnb se o link `.ics` não foi redefinido.
