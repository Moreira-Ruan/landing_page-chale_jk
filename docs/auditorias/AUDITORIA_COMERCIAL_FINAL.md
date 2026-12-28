# Auditoria Comercial, Editorial e Funcional Final — Chalé JK Pirenópolis

**Data:** 19/12/2026  
**Branch auditada:** `feature/reservas`  
**Escopo:** Etapa 10.4 — Auditoria integral pré-deploy (sem alterações em código-fonte, layout ou configurações comerciais).

---

## 1. Diagnóstico Geral

O site comercial do **Chalé JK Pirenópolis** encontra-se **tecnicamente consistente, visualmente limpo e editorialmente alinhado às informações confirmadas**. A transição da antiga comunicação de acompanhamento de obra para hospedagem exclusiva para casais foi concluída sem vazamentos de texto legado no HTML público de produção.

No build comercial (`VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build`), o fluxo principal apresenta:
- Proposta clara de hospedagem a dois em Pirenópolis (capacidade fixa para **2 adultos**, `1` quarto, `1` cama king size, `1` banheiro com hidromassagem, espaço inteiro).
- Separação objetiva entre **consulta guiada pelo WhatsApp** (`5562992600095`) e **reserva pela plataforma Airbnb** (`https://www.airbnb.com.br/rooms/1838357965560157052`), sem prometer preços, descontos ou confirmação instantânea no próprio site.
- Campanhas sazonais isoladas em rascunho (`draft`), sem qualquer vazamento para o visitante comum em produção.

---

## 2. Inspeção Individual por Área Pública

| Área / Arquivo | Situação | Achados e Observações |
| :--- | :--- | :--- |
| **Header** (`Header.tsx`) | Aprovado | Navegação objetiva (`Início`, `O Chalé`, `Comodidades`, `Localização`, `Dúvidas`), logotipo centralizado e CTA único (`Consultar disponibilidade` rolando para `#reservas` no modo comercial; `Falar pelo WhatsApp` no fallback). |
| **Hero** (`HeroSection.tsx`) | Aprovado | Título claro (*"Seu refúgio a dois em Pirenópolis"*), subtítulo confirmando cabana para casais, hidromassagem e distância aproximada de 5 min de carro do Centro Histórico, mais CTAs coerentes. |
| **Barra de Reservas** (`BookingSection.tsx`, `BookingBar.tsx`) | Aprovado | Entrada, Saída, Hóspedes fixo (`2 adultos`), botão `Consultar disponibilidade` e link secundário discreto `Ver no Airbnb`. Sem promessa de confirmação automática. |
| **Apresentação e Galeria** (`AccommodationSection.tsx`, `gallery.ts`, `PhotoLightbox.tsx`) | Aprovado | 10 fotografias reais com legendas factuais em português brasileiro, sem prometer varal de luzes, aquecimento da hidromassagem ou comodidades pendentes. |
| **Comodidades e Modal** (`AmenitiesSection.tsx`, `AmenitiesModal.tsx`, `amenities.ts`) | Aprovado | Exibe exclusivamente os 13 itens confirmados pelo responsável e destaca em bloco separado **Informações sobre o acesso** (presença de escadas e ausência de acesso integral sem degraus). |
| **Localização** (`LocationSection.tsx`, `location.ts`) | Aprovado | Pontos públicos com rotas para Google Maps e cartão da propriedade com Google Maps e Waze apontando para as coordenadas confirmadas (`-15.8627080, -48.9770890`). |
| **FAQ** (`InteractiveFaq.tsx`, `faq.ts`) | Aprovado com lacunas pendentes | As 9 perguntas publicadas são 100% verdadeiras e consistentes. Faltam respostas comerciais importantes (check-in/out, cancelamento, pagamento, pets, crianças, lenha, aquecimento da hidro), que **não devem ser publicadas** sem confirmação do proprietário. |
| **CTA Final e Rodapé** (`InteractiveFaq.tsx`, `Footer.tsx`) | Aprovado | Direciona para `#reservas`, WhatsApp, Airbnb, Instagram, `/privacidade` e crédito técnico `GDR Tech`. |
| **Política de Privacidade** (`PrivacyPolicy.tsx`) | Aprovado | Atualizada com fluxo de seleção de datas, WhatsApp, Airbnb (com parâmetros na URL), Vercel Analytics, Speed Insights, fontes locais WOFF2 (sem requisições externas ao Google Fonts), Maps e Waze. |
| **Página 404** (`public/404.html`) | Aprovado | Estática, `noindex, follow`, identidade visual preservada e retorno direto para `/`. |
| **Campanhas** (`promotions.ts`, `Promotion*.tsx`) | Aprovado | `reveillon-2027` está em `status: 'draft'`, sem datas nem valores inventados, invisível em build comercial sem modo dev. |
| **Mensagens WhatsApp** (`whatsapp.ts`) | Aprovado | Sem emojis (evita caracteres corrompidos), negrito nativo, datas `DD/MM/AAAA`, duração singular/plural, `2 adultos` e tom explícito de *consulta de disponibilidade e valores*. |
| **Metadados e JSON-LD** (`index.html`, `structuredData.ts`, `App.tsx`) | Aprovado | Title, description, OG, Twitter, canonical, `GeoCoordinates` e 7 imagens válidas alinhados entre HTML pré-renderizado e navegação React. |

---

## 3. Problemas, Inconsistências e Recomendações Editoriais

1. **Divergência interna menor não visível ao público (`src/data/accommodation.ts`):**
   - `ACCOMMODATION.shortDescription` contém a expressão *"Cabana A-frame"*, enquanto a linha editorial pública e o SEO priorizam *"cabana para casais"* / *"chalé"*. Embora `shortDescription` não seja renderizada na home atual, recomenda-se padronizar futuramente se o campo passar a ser exibido.
2. **Ativação comercial dependente de variável de ambiente no deploy (`src/config/features.ts`):**
   - Em produção (`import.meta.env.DEV === false`), `ENABLE_COMMERCIAL_INQUIRY` só fica ativo se `VITE_ENABLE_COMMERCIAL_INQUIRY=true` estiver configurada na Vercel (ou se o padrão em `features.ts` for alterado para `true`). Sem isso, o build padrão de produção oculta a barra `#reservas`.
3. **Objeções comerciais ainda sem resposta pública no FAQ (`src/data/faq.ts`):**
   - Um casal em primeira visita frequentemente busca, antes mesmo de chamar no WhatsApp: horários de entrada e saída, política de pets, aceitação de crianças/bebês, formas de pagamento, política de cancelamento, se a hidromassagem possui aquecimento e o que há na cozinha (geladeira/frigobar, micro-ondas, cafeteira).
   - **Recomendação editorial:** após receber as respostas do proprietário (via [QUESTIONARIO_FINAL_PROPRIETARIO.md](../comercial/QUESTIONARIO_FINAL_PROPRIETARIO.md)), incorporar apenas as mais objetivas ao acordeão existente do FAQ, sem criar novas seções nem excesso de texto.

---

## 4. Auditoria do Sistema de Consulta de Disponibilidade

- **Seleção de datas e cálculo:** seleção controlada em `BookingCalendar.tsx` com bloqueio de datas passadas, validação de intervalo mínimo de 1 noite, virada correta de mês e ano sem desvio de fuso (`America/Sao_Paulo`) e cálculo preciso de diárias.
- **Estado vazio:** clicar em `Consultar disponibilidade` sem datas selecionadas abre o calendário em vez de enviar consulta incompleta.
- **Edição, limpeza e fechamento:** editar datas preserva o período anterior até confirmação; `Confirmar limpeza` evita apagamento acidental; fechar por `X`, `Escape` ou clique fora restaura o foco no botão de origem.
- **Clareza de intenção (sem falso positivo de reserva):**
  - Nenhum texto afirma que a data está disponível, bloqueada ou reservada automaticamente.
  - O `BookingSummaryModal.tsx` reforça explicitamente: *"A disponibilidade e os valores serão confirmados pelo canal escolhido."*
  - A URL do Airbnb (`check_in`, `check_out`, `adults=2`) e o texto do WhatsApp funcionam estritamente como encaminhamento de consulta.

---

## 5. Auditoria da Campanha de Réveillon 2027

- **Status atual:** `draft` (`reveillon-2027`, slug `reveillon-em-pirenopolis`).
- **Visibilidade:** visível apenas localmente com `VITE_PREVIEW_PROMOTIONS=true` em `npm run dev`. No build comercial de produção (`VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build`), `dist/index.html` não contém nenhuma referência à campanha e a rota `/reveillon-em-pirenopolis` não possui entrada HTML nem rewrite público na Vercel.
- **Dados configurados:** `checkInDate: null`, `checkOutDate: null`, `totalPriceCents: null`, `includedBenefits: []`, `airbnbAvailable: false`, `capacity: 2`. Nenhum preço ou condição foi inventado.
- **Encerramento automático:** `resolveEffectivePromotionStatus()` encerra automaticamente qualquer campanha ativa quando a data atual em `America/Sao_Paulo` atinge `checkOutDate`.
- **Requisitos para ativação futura:** confirmação das datas, valor do pacote, benefícios inclusos, sinal/pagamento, cancelamento, horários, disponibilidade no Airbnb, imagem Open Graph e criação da entrada HTML + rewrite em `vercel.json` + inclusão no `sitemap.xml` (conforme [GUIA_CAMPANHAS.md](../guias/GUIA_CAMPANHAS.md)).

---

## 6. Reclassificação das Pendências ([PENDENCIAS_PROPRIETARIO.md](../comercial/PENDENCIAS_PROPRIETARIO.md))

### A — CONFIRMADO (Pronto para publicação)
- **Capacidade e estrutura:** acomodação exclusiva para casais (`2 adultos`, `1 quarto`, `1 cama king size`, `1 banheiro`, `Espaço inteiro`).
- **Comodidades principais:** cama king size, enxoval, ar-condicionado frio, Wi-Fi de alta velocidade, Smart TV com streaming, cooktop, utensílios de cozinha, banheira de hidromassagem, deck de madeira, rede suspensa, espaço para fogueira (acesso pela escada do deck), vista para a natureza e estacionamento privativo.
- **Acessibilidade:** presença de escadas internas e de acesso à fogueira; ausência de acessibilidade sem degraus.
- **Localização e GPS:** ~5 min de carro do Centro Histórico; Google Maps e Waze (`-15.8627080, -48.9770890`) autorizados.
- **Canais oficiais e controlador:** WhatsApp `5562992600095`, Airbnb `1838357965560157052`, Instagram `@chalejkpiri` e responsável Joel Júnior.

### B — BLOQUEANTE PARA PUBLICAÇÃO
- **Confirmação de abertura efetiva do chalé para reservas comerciais** (liberação final de `VITE_ENABLE_COMMERCIAL_INQUIRY=true` em produção). *Justificativa:* publicar o fluxo comercial antes da autorização final de operação abre consultas para um imóvel ainda indisponível.
- **Aquecimento da banheira de hidromassagem** (sim/não). *Justificativa:* é o principal atrativo visual da hero/galeria e o primeiro questionamento de quem busca chalé com hidro em Pirenópolis; sem confirmação, o atendimento não consegue responder com segurança.
- **Controle operacional de calendário entre WhatsApp e Airbnb** (como Joel Júnior evitará reservas duplicadas). *Justificativa:* como os dois canais estão ativos na interface, a ausência de regra operacional de bloqueio gera risco imediato de overbooking.
- **Períodos já bloqueados** (caso existam datas indisponíveis no lançamento). *Justificativa:* evita gerar consultas frustradas no WhatsApp se houver datas já ocupadas por manutenção ou uso próprio.

*(Nota: como o modelo atual do site encaminha a consulta de valores e disponibilidade para o WhatsApp sem tabela pública de preços, a ausência de tarifas públicas no site **não bloqueia** o layout atual, mas impede o atendimento imediato no WhatsApp — ver Classe C.)*

### C — NECESSÁRIO PARA COMERCIALIZAÇÃO DIRETA (Atendimento pelo WhatsApp)
- **Tarifas de semana, final de semana e feriados** + definição de quais dias contam como final de semana + política de paridade ou diferença entre WhatsApp e Airbnb. *Justificativa:* o site não exibe preços, mas Joel Júnior precisa ter os valores definidos para responder às mensagens geradas pelo site.
- **Estadia mínima padrão** e eventual **taxa de limpeza**. *Justificativa:* indispensáveis para compor o orçamento na conversa do WhatsApp.
- **Meios de pagamento, percentual de sinal e prazo de quitação.** *Justificativa:* necessários para fechar e confirmar a reserva direta.
- **Horários de check-in e check-out** e forma de entrada (presencial ou fechadura eletrônica). *Justificativa:* informação operacional obrigatória no fechamento da estadia.
- **Política de cancelamento, remarcação e no-show.** *Justificativa:* protege anfitrião e hóspede antes do pagamento do sinal.
- **Política definitiva de pets, crianças e bebês + regras da casa** (silêncio, visitas, fumo). *Justificativa:* evita conflitos na chegada e reduz atrito no atendimento.
- **Horário de atendimento no WhatsApp.** *Justificativa:* alinha expectativa de resposta sem exigir exibição pública imediata.
- **Eletrodomésticos da cozinha, composição do enxoval, itens de banho, streaming e lenha da fogueira.** *Justificativa:* respondem às dúvidas recorrentes no atendimento e permitem futura inclusão objetiva no FAQ.

### D — NECESSÁRIO PARA CAMPANHAS (Réveillon 2027 e futuros pacotes)
- **Datas oficiais do pacote de Réveillon 2027 e estadia mínima.**
- **Janela de divulgação da campanha** (`publishStartDate` e `publishEndDate`).
- **Valor total do pacote para o casal, sinal e pagamento específicos.**
- **Benefícios inclusos** (sem presumir café, espumante, decoração ou lenha) e **regras/cancelamento específicos do pacote**.
- **Venda ou não pelo Airbnb (`airbnbAvailable`)** e **foto noturna/definitiva da fogueira + varal de luzes** quando instalado.
*Justificativa:* a campanha está corretamente protegida em `draft` e não afeta a publicação do site principal.

### E — MELHORIA FUTURA
- **E-mail oficial de atendimento** e revisão jurídica formal da Política de Privacidade / Termos de Hospedagem.
- **Endereço textual completo no cartão de localização** (os links de GPS já atendem a rota), **área em m²**, **cobertura/vagas do estacionamento** e **mobiliário complementar do deck**.
- **Instalação futura do varal de luzes na fogueira** (`varal-luzes-fogueira`, hoje `pending`), **serviços adicionais/extras** (cesta de café, decoração romântica), **seção de avaliações**, **sincronização iCal no calendário do site**, **novas fotos diurnas/noturnas complementares** e **decisão sobre eventual novo vídeo de drone**.
*Justificativa:* agregam valor e conversão ao longo da operação, mas não impedem o lançamento nem o atendimento comercial imediato.

---

## 7. Bloqueios Reais e Avaliação de Prontidão Comercial

- **Prontidão técnica e editorial do site:** **Pronto para deploy** após a validação visual/responsiva final em navegador e ativação da variável `VITE_ENABLE_COMMERCIAL_INQUIRY=true` na Vercel.
- **Bloqueios operacionais antes de divulgar ao público:**
  1. Confirmação de **Joel Júnior** liberando a operação comercial das reservas.
  2. Confirmação sobre o **aquecimento da hidromassagem** e **controle de bloqueio entre WhatsApp e Airbnb**.
  3. Definição das **condições de atendimento direto** (tarifas, sinal, check-in/out, cancelamento, pets/crianças) para que as consultas recebidas no WhatsApp sejam respondidas de imediato.

---

## 8. Validação Executada Nesta Auditoria

- `npm run lint` (`tsc --noEmit`): **0 erros**.
- `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build`: **concluído com sucesso** (`dist/index.html` com `70,1 kB` / `71.821 bytes`; `dist/privacidade/index.html` com `17,8 kB`).
- Inspeção confirmou no HTML comercial gerado: presença de `#reservas`, barras desktop/mobile (`booking-bar-desktop`, `booking-bar-mobile`), links oficiais de WhatsApp (`5562992600095`), Airbnb (`1838357965560157052`), Google Maps e Waze, ausência de vazamento da campanha `draft` de Réveillon e ausência de copy legada de obra/construção.

---

## 9. Atualização Pós-Reunião com o Proprietário (19/12/2026)

Após a reunião presencial com **Joel Júnior**, os bloqueios informacionais de comodidades, horários, pagamento, cancelamento, privacidade, acessibilidade e regras da hospedagem foram **resolvidos** e incorporados ao site e a [REGRAS_COMERCIAIS.md](../comercial/REGRAS_COMERCIAIS.md):
- **Abertura confirmada:** `26/12/2026` (registrada em `BOOKING_CONFIG.openingDate`; restrições no calendário ficam para a etapa seguinte).
- **Comodidades:** catálogo expandido para todas as comodidades confirmadas em 7 categorias no modal, mantendo 8 destaques na home (`Wi-Fi de 200 Mbps`, `Hidromassagem aquecida`, `Fogueira com lenha inclusa`, etc.) e zero menções a itens não confirmados (`forno`, `cafeteira`, `bebedouro`, `churrasqueira`).
- **FAQ:** reestruturado para 15 perguntas confirmadas (7 iniciais + expansão *"Ver todas as dúvidas"* preservando todo o conteúdo no HTML pré-renderizado), sem publicar regra sobre fumo.
- **Pendências remanescentes para etapas futuras:** tarifas dinâmicas, simulador de valores, descontos comerciais, sincronização iCal do Airbnb (sem expor link privado), ativação do pacote de Réveillon e atualização das fotografias definitivas.
