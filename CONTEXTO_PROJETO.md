# Contexto do Projeto — Chalé JK (Pirenópolis)

## Estado Atual do Chalé
- **Estágio geral:** Obra na reta final.
- **Cabana:** Estrutura, cobertura, infraestrutura e acabamentos principais concluídos; falta principalmente a mobília.
- **Em execução:** Deck de madeira da frente e muro de separação dos acessos.
- **Reservas:** Ainda não abriram e não há data de abertura confirmada.
- **Canais ativos:** Instagram (`@chalejkpiri`) para acompanhar a obra e WhatsApp (`https://wa.link/h1aq0t`) para perguntas sobre a abertura.

## Decisões Visuais, Tipográficas e de Movimento
- **Paleta centralizada (`src/index.css`):** preservados `#2A4128` (`--color-brand-dark`) e `#486144` (`--color-brand-medium`), adotado `#F7F5EF` (`--color-brand-cream`) como fundo quente e `#ECE9DF` (`--color-brand-light`) para cartões/controles, com texto principal `#1A2A18` (`--color-brand-ink`).
- **Botões e cores de serviços:** botões principais padronizados nos tons da marca; cores de WhatsApp (`#25D366`), Google Maps (`#4285F4`) e Waze (`#33CCFF`) restritas a pontos indicadores de identificação.
- **Tipografia e rótulos:** `Lora` para títulos e `Inter` para textos, navegação e controles; caixa normal nos CTAs e legendas; separação entre tipo de mídia e assunto no cartão do carrossel (`{mediaType} · {subject}`), evitando acúmulo de etiquetas.
- **Ícones e acessibilidade:** ícones Lucide padronizados (`strokeWidth={1.75}`), ícones decorativos com `aria-hidden="true"`, botões sem texto com `aria-label`, estados `focus-visible` globais no CSS e cards de localização convertidos em `<button>`.
- **Movimento e `prefers-reduced-motion`:** `<MotionConfig reducedMotion="user">` em `src/App.tsx`; entrada discreta (`opacity: 0 → 1`, `y: 14 → 0`, `380 ms`, `viewport={{ once: true, amount: 0.06 }}`) na Galeria, Evolução da obra, Localização e FAQ, e transição simples de opacidade no rodapé.

## Auditoria Completa dos 24 Slides do Carrossel

Ordem na galeria única: **1–7** (`CHALE_HOJE_ITEMS`, fotos recentes de outubro de 2026) → **8–23** (`GALLERY_ITEMS`, registros anteriores da obra e vídeo de drone) → **24** (`g1`, imagem do projeto arquitetônico).

> **Nota sobre datas dos registros anteriores (`g1`–`g17`):** como não foi possível confirmar mês/ano exatos apenas pela inspeção visual das imagens, os registros antigos usam `"Registro anterior"` e o corte técnico usa `"Projeto arquitetônico"`. As 7 fotos de outubro de 2026 têm data confirmada pelo lote `chale-jk-obra-2026-10-11-*`.

| # | ID | Arquivo | Tipo de mídia | Assunto | Título | Descrição | Texto alternativo (`alt`) | Data |
|---|---|---|---|---|---|---|---|---|
| 1 | `ch1` | `chale-jk-2026-10-fachada-frontal.jpg` (derivada de `-12.webp`) | Foto recente | Fachada | Fachada A-frame iluminada à noite | Vista frontal noturna da fachada triangular envidraçada e do volume lateral iluminados. | Vista frontal noturna da fachada triangular envidraçada do Chalé JK iluminada por dentro. | Outubro 2026 |
| 2 | `ch2` | `chale-jk-2026-10-fachada-angulo.jpg` (derivada de `-13.webp`) | Foto recente | Fachada | Fachada em ângulo com fita de LED | Vista em ângulo com fita de LED na borda do telhado, parede de pedra e esquadrias de vidro. | Fachada noturna em ângulo mostrando a fita de LED na borda da cobertura, parede de pedra e vidros. | Outubro 2026 |
| 3 | `ch3` | `chale-jk-2026-10-sala-pedra.jpg` (derivada de `-02.webp`) | Foto recente | Sala | Sala com pé-direito duplo e parede em pedra | Sala com pé-direito duplo, parede revestida em pedra, forro amadeirado e luminária em anéis. | Interior da sala com pé-direito duplo, parede revestida em pedra, forro amadeirado e pendente em anéis. | Outubro 2026 |
| 4 | `ch4` | `chale-jk-2026-10-mezanino-amplo.jpg` (derivada de `-04.webp`) | Foto recente | Mezanino | Fechamento em vidro e mezanino | Vista interna da fachada triangular em vidro, com escada metálica e guarda-corpo do mezanino. | Enquadramento interno da fachada envidraçada triangular, escada metálica e guarda-corpo do mezanino. | Outubro 2026 |
| 5 | `ch5` | `chale-jk-2026-10-mezanino-escada.jpg` (derivada de `-03.webp`) | Foto recente | Mezanino | Escada metálica e cobertura A-frame | Escada metálica de acesso ao mezanino sob a cobertura inclinada com forro amadeirado. | Escada metálica sob a cobertura inclinada em formato A-frame com forro amadeirado e luminária. | Outubro 2026 |
| 6 | `ch6` | `chale-jk-obra-2026-10-11-07.webp` (original) | Foto recente | Cozinha | Cozinha e ilha em pedra 3D | Cozinha com ilha central em pedra 3D, fita de LED sob o tampo escuro e bancada ao fundo. | Cozinha com ilha revestida em pedra 3D iluminada por fita de LED sob o tampo escuro e bancada ao fundo. | Outubro 2026 |
| 7 | `ch7` | `chale-jk-2026-10-ilha-detalhe.jpg` (derivada de `-05.webp`) | Foto recente | Cozinha | Detalhe da ilha em pedra 3D | Enquadramento aproximado da ilha revestida em pedra 3D com iluminação inferior e tampo escuro. | Vista aproximada da ilha em pedra 3D com iluminação inferior, tampo escuro e parede amadeirada. | Outubro 2026 |
| 8 | `g4` | `fundacao.webp` | Foto da obra | Fundação | Alvenaria de embasamento e vigas baldrame | Paredes de embasamento em alvenaria com vigas de concreto e gabarito de madeira no terreno. | Paredes de tijolo cerâmico com vigas de concreto e esperas de aço sobre o gramado, cercadas por gabarito de madeira. | Registro anterior |
| 9 | `g11` | `fundacao2.webp` | Foto da obra | Fundação | Marcação do gabarito e escavação inicial | Demarcação da área da obra com gabarito de madeira e abertura inicial das valas no gramado. | Terreno gramado com cavaletes de madeira do gabarito e valas escavadas antes da alvenaria. | Registro anterior |
| 10 | `g12` | `fundacao3.webp` | Foto da obra | Fundação | Levantamento da alvenaria e ferragens | Execução das paredes de alvenaria da base com armaduras verticais posicionadas. | Alvenaria de tijolo cerâmico sendo executada com armaduras metálicas verticais e trabalhador no canteiro. | Registro anterior |
| 11 | `g13` | `fundacao4.webp` | Foto da obra | Fundação | Impermeabilização das vigas baldrame | Vigas da base impermeabilizadas em preto e preenchimento interno com terra no terreno. | Base de alvenaria com topo das vigas impermeabilizado em preto e aterro interno ao entardecer. | Registro anterior |
| 12 | `g3` | `estrutura.webp` | Foto da obra | Estrutura | Montagem da estrutura metálica A-frame | Estrutura metálica triangular erguida sobre a base de concreto junto à alvenaria do anexo. | Armação metálica triangular escura erguida sobre a base de concreto, ao lado da alvenaria do volume anexo. | Registro anterior |
| 13 | `g14` | `estrutura2.webp` | Foto da obra | Estrutura | Pórticos metálicos e anexo ao pôr do sol | Vista lateral dos pórticos metálicos triangulares e da estrutura de cobertura do anexo. | Pórticos metálicos em A-frame e cobertura do anexo vistos ao pôr do sol. | Registro anterior |
| 14 | `g15` | `estrutura3.webp` | Foto da obra | Estrutura | Estrutura interna com escada e mezanino | Registro noturno da armação metálica com a escada e o guarda-corpo do mezanino instalados. | Armação metálica do A-frame ao anoitecer mostrando o guarda-corpo do mezanino e a escada já instalados. | Registro anterior |
| 15 | `g2` | `quarto.webp` | Foto da obra | Mezanino | Mezanino em fase de acabamento | Mezanino com guarda-corpo metálico, forro amadeirado e abertura triangular voltada para a mata. | Piso superior do mezanino protegido com papelão, guarda-corpo metálico, forro amadeirado e abertura triangular para as árvores. | Registro anterior |
| 16 | `g5` | `banheiro.webp` | Foto da obra | Banheiro | Banheiro revestido em porcelanato | Banheiro em obra com revestimento cinza assentado, vão do nicho e forro amadeirado. | Banheiro em obra com porcelanato cinza nas paredes e no piso, nicho em tijolo aparente e teto amadeirado. | Registro anterior |
| 17 | `g6` | `cozinha.webp` | Foto da obra | Cozinha | Base da ilha da cozinha em pedra | Cozinha durante a obra com a base da ilha em pedra, parede revestida e janela instalada. | Cozinha em obra mostrando a base da ilha em pedra 3D sem tampo, parede revestida e piso em concreto. | Registro anterior |
| 18 | `g7` | `sala.webp` | Foto da obra | Sala | Sala com parede de pedra em execução | Interior em obra com a parede em pedra aplicada, piso em concreto e escada de acesso. | Sala em obra com piso de concreto, parede em pedra, escada de alumínio apoiada no forro e geladeira branca. | Registro anterior |
| 19 | `g8` | `paisagem.webp` | Foto da obra | Área externa | Vista da área externa a partir do terraço | Vista a partir do terraço lateral para o gramado, cerca do terreno e morros da região. | Terraço lateral com piso claro abrindo vista para o gramado, área de areia cercada e morros ao fundo. | Registro anterior |
| 20 | `g9` | `paisagem2.webp` | Foto da obra | Fachada | Cobertura A-frame antes dos vidros | Frente da construção com cobertura e forro amadeirado instalados antes do fechamento em vidro. | Frente da cabana com cobertura A-frame e forro amadeirado instalados antes da colocação das esquadrias de vidro. | Registro anterior |
| 21 | `g10` | `paisagem3.webp` | Foto da obra | Área externa | Vista frontal do terreno e gramado | Vista frontal a partir da base de concreto para o gramado e vegetação do entorno. | Vista a partir da laje frontal mostrando o gramado, área de areia, árvore à direita e horizonte. | Registro anterior |
| 22 | `g16` | `paisagem4.webp` | Foto da obra | Fachada | Lateral e cobertura metálica do chalé | Vista externa da cobertura metálica e das paredes rebocadas antes dos vidros frontais. | Vista externa em ângulo mostrando o telhado metálico escuro, paredes externas rebocadas e gramado ao redor. | Registro anterior |
| 23 | `g17` | `thumbnail-drone.webp` + `/videos/drone.mp4` | Vídeo | Drone | Filmagem aérea de drone ao pôr do sol | Registro aéreo da obra e da paisagem do entorno gravado por drone. | Vista aérea ao pôr do sol sobre a vegetação e os morros, com o telhado do chalé no canto inferior esquerdo. | Registro anterior |
| 24 | `g1` | `projeto-sem-metragem.webp` | Imagem do projeto | Projeto | Corte arquitetônico do projeto (Corte AA) | Desenho técnico em corte frontal (escala 1:50) com a distribuição prevista entre térreo e mezanino. | Desenho técnico em corte frontal do projeto A-frame em escala 1:50 indicando térreo e mezanino. | Projeto arquitetônico |

## Rodapé, Crédito e Política de Privacidade (`/privacidade`)
- **Rodapé (`src/components/Footer.tsx`):**
  - Crédito atualizado para `Desenvolvido por GDR Tech`, com link (`https://gdrtech.com.br/`) apenas em `GDR Tech`, contraste preservado e `focus-visible` claro sobre o fundo `#2A4128`.
  - Adicionado o link **Política de Privacidade** (`/privacidade`) na navegação e na barra inferior do rodapé.
- **Página `/privacidade` (`src/components/PrivacyPolicy.tsx`) e hospedagem (`vercel.json`):**
  - Página responsiva com acesso direto em `/privacidade` e botão/link **Voltar ao início** (`/`).
  - Adicionado `vercel.json` com rewrite `/(.*) -> /index.html` para garantir abertura e recarregamento direto de `/privacidade` na Vercel.
  - **Versão confirmada:** identifica **Joel Júnior**, responsável pelo Chalé JK, como controlador dos dados de atendimento e utiliza o link de WhatsApp já presente no site (`https://wa.link/h1aq0t`) como canal oficial para dúvidas e solicitações de privacidade. Cobre hospedagem e métricas da Vercel (`@vercel/analytics` e `@vercel/speed-insights`), carregamento externo do Google Fonts enquanto ativo, envio voluntário de mensagens pelo WhatsApp e regras próprias de WhatsApp, Instagram, Google Maps e Waze. O crédito “Desenvolvido por GDR Tech” no rodapé refere-se apenas ao desenvolvimento e não define controlador.
- **Auditoria de cookies, armazenamento e terceiros:**
  - Inspecionados `src/`, `index.html` e `dist/index.html`: não há uso de `document.cookie`, `localStorage`, `sessionStorage` nem scripts de anúncios ou rastreamento opcional.
  - Requisições externas limitam-se ao Google Fonts (`fonts.googleapis.com` em `src/index.css`) e às métricas da Vercel em produção (`@vercel/analytics` e `@vercel/speed-insights`), sem cookies opcionais; mantido o acesso direto sem banner.

## Acabamento Final (Rodada de Polimento + Hero Diurna)
- **Hero (`HeroSection.tsx`, `data.ts`):**
  - **Imagem escolhida:** `src/assets/background.webp` (`1600×1200`, `187 KB`), confirmada como **foto real diurna** usada na versão publicada (`HEAD`), exibindo luz natural, céu azul com nuvens, vegetação lateral e o forro amadeirado do A-frame.
  - **Enquadramento e leitura:** `object-[48%_32%] sm:object-[50%_28%]` para manter o pico e o triângulo do A-frame reconhecíveis no desktop e a `390 px`, com camada escura localizada (`brightness-[0.76]` + gradiente radial central `rgba(24,38,23,0.74)` para `0.12` nas bordas).
  - **Texto, progresso e CTAs:** título **“Seu refúgio em Pirenópolis está na reta final”**, subtítulo sobre a proximidade do Centro Histórico, painel compacto com `CHALE_INFO.progress = 90` exibindo **“Progresso da obra”**, **“90%”** e barra fina que preenche uma única vez de `0` a `90%` ao entrar na tela (ou já preenchida para `prefers-reduced-motion`, com fallback para “Obra na reta final” caso `progress` esteja ausente), aviso **“Reservas ainda sem data confirmada”** abaixo da barra e CTAs **“Ver fotos do chalé”** e **“Perguntar sobre a abertura”**. A foto noturna (`ch1`, `chale-jk-2026-10-fachada-frontal.jpg`) permanece como primeiro item da galeria.
- **Entradas por rolagem/âncora e rodapé (`ProjectDetails.tsx`, `LocationSection.tsx`, `InteractiveFaq.tsx`, `Footer.tsx`):** `viewport={{ once: true, amount: "some" }}` aplicado nas seções e no rodapé para garantir transição completa para `opacity: 1` em qualquer altura de tela, rolagem, navegação por âncora e `prefers-reduced-motion`; `scroll-mt-36` adicionado em `#evolucao-da-obra` e `scroll-mt-32` em `#localizacao` e `#faq`.
- **Galeria (`ProjectDetails.tsx`, `index.css`):** largura ampliada para `max-w-7xl` alinhada à seção de Localização; carrossel contínuo com **Embla Carousel** (`embla-carousel-react`, `loop: true`, `align: "start"`, `slidesToScroll: 1`, `duration: 26` ou `0` em `prefers-reduced-motion`), mantendo todos os 24 slides montados com chaves estáveis. Exibe **3 cards no desktop** (`lg:flex-[0_0_33.3333%]`), **2 no tablet** (`sm:flex-[0_0_50%]`) e **1 card inteiro ocupando 100% da largura útil no celular** (`flex-[0_0_100%]`, sem prévia do próximo card e com `pl-4` + `-ml-4` mantendo margens externas simétricas). Corrigido `startIndex` para usar `initialIndexRef` (evitando re-inicialização do Embla a cada troca de slide), `transition-[border-color,box-shadow]` nos cards (sem interferir em `transform`), `touch-pan-y` na faixa para rolagem vertical natural e reinício da espera de `10s` no `pointerUp` (ao final do gesto). Um único temporizador ligado à API do Embla avança 1 card a cada `6s` (`10s` após navegação manual ou fim do gesto), pausando durante o arraste, fora da tela, em aba inativa, com visualizador ou grade abertos e em pausa explícita; proteção contra clique acidental após arraste (`wasDraggedRef`). Controles compactos sem painel abaixo dos cards (`min-h-[44px] min-w-[44px]`), contador discreto (`1–3 de 24` / `1 de 24`) e link **“Ver galeria completa”** abrindo a grade na mesma seção e restaurando `initialIndexRef` ao voltar.
- **Localização (`LocationSection.tsx`, `Header.tsx`):** título alterado de “A Localização Perfeita” para **“Perto do Centro Histórico de Pirenópolis”**; aba “Atração Ativa” substituída por **“Pontos de interesse”** antes de qualquer seleção e pelo nome da atração selecionada após o clique, preservando os links de rota (Google Maps, Waze GPS e Ver rotas).

## Rodada de SEO (Metadados, Conteúdo Visível, URLs e Rastreamento)
- **URL canônica e imagem de compartilhamento confirmadas em produção:**
  - `https://chalejkpiri.com.br/` redireciona (`308`) para `https://www.chalejkpiri.com.br/` (`200`), confirmada como URL canônica da home.
  - `https://www.chalejkpiri.com.br/background.webp` está acessível publicamente (`200`, `image/webp`) com dimensões reais de `1600×1200` (atualizadas em `og:image:width` e `og:image:height` no `index.html`, substituindo o `1200×630` incorreto anterior).
- **Metadados da home (`index.html`) e de `/privacidade` (`privacidade/index.html`, `vite.config.ts`, `App.tsx`):**
  - Home com `<title>Chalé JK | Chalé perto do Centro Histórico de Pirenópolis</title>`, meta description, Open Graph e Twitter alinhados e `<link rel="canonical" href="https://www.chalejkpiri.com.br/" />`.
  - Entrada multi-página `privacidade/index.html` configurada em `vite.config.ts` (`build.rollupOptions.input`) para que `/privacidade` sirva HTML inicial próprio com `<title>Política de Privacidade | Chalé JK Pirenópolis</title>`, descrição própria e `<link rel="canonical" href="https://www.chalejkpiri.com.br/privacidade" />`, sem herdar a canônica da home; `App.tsx` também sincroniza título, descrição e canônica durante a navegação SPA.
- **Conteúdo visível (`ProjectDetails.tsx`):** incluído antes da galeria o bloco com H2 **“Conheça o Chalé JK”** e o texto destacando os ~5 minutos de carro do Centro Histórico de Pirenópolis, o terreno cercado pela mata nativa, a fachada envidraçada e o estágio de obra na reta final, preservando a hero atual e o carrossel/galeria completa.
- **Rastreamento e hospedagem (`public/sitemap.xml`, `public/robots.txt`, `vercel.json`):**
  - `public/sitemap.xml` limpo com as duas URLs canônicas válidas (`/` e `/privacidade`, `lastmod` `2026-12-03`).
  - `public/robots.txt` criado apontando para `https://www.chalejkpiri.com.br/sitemap.xml`.
  - `vercel.json` atualizado com rewrites específicos para `/privacidade` e exclusão explícita de `/robots.txt`, `/sitemap.xml`, `/assets/`, `/videos/`, `/favicon.png` e `/background.webp` no fallback SPA.

## Conferência de Referências após Reorganização das Imagens (`src/assets` e `public`)
- **Referências corrigidas:**
  - `src/data.ts`: `backgroundWebp` alterado de `new URL('./assets/background.webp', import.meta.url).href` (arquivo movido para `midias/webp-retirados-de-assets/background.webp`) para `'/background.webp'`, apontando para `public/background.webp` (`1600×1200`).
  - `src/data.ts` (`g17`): `alt` da miniatura `galeria-drone-por-do-sol-ajustar.webp` ajustado para descrever apenas a vista aérea do pôr do sol sobre a vegetação e os morros do Cerrado.
  - `src/components/ProjectDetails.tsx`: substituído `HORIZONTAL_COVER_IDS` por `CONTAIN_FRAME_IDS = new Set(["g1"])`, pois todas as 22 imagens atuais da galeria (`galeria-*.webp`) possuem proporção 4:3 (`3840×2880`) ou 16:9 (`3840×2160`), mantendo `object-contain` no corte arquitetônico (`g1`) e `object-cover` nas demais.

## Verificações Realizadas
- **Inventário e existência de arquivos locais:** conferidos em disco todos os 22 caminhos da galeria em `src/data.ts`, `src/assets/logo.webp` (`1536×1024`), `public/background.webp` (`1600×1200`), `public/favicon.png`, `public/videos/drone.mp4`, `public/robots.txt` e `public/sitemap.xml` (`TOTAL MISSING: 0`).
- **Auditoria de cookies/armazenamento/terceiros:** conferida em `src/`, `index.html` e `dist/index.html` após o build de produção.
- **Redirecionamento e imagem em produção (`curl`):** `https://chalejkpiri.com.br/` → `308` → `https://www.chalejkpiri.com.br/` (`200`) e `https://www.chalejkpiri.com.br/background.webp` (`200`, `1600×1200`).
- **HTML inicial e arquivos estáticos no build (`dist/`):** conferidos `dist/index.html`, `dist/privacidade/index.html`, `dist/robots.txt` e `dist/sitemap.xml`.
- `npm run lint` (`tsc --noEmit`): **Passou** (código de saída `0`).
- `npm run build` (`vite build`): **Passou** sem avisos de caminhos ausentes (bundle gerado em `dist/`).
- **Validação interativa no navegador (`localhost`):** **Pendente** neste ambiente porque o Google Chrome não estava com a depuração remota habilitada (`chrome://inspect/#remote-debugging`).

## Pendências que Dependem do Deploy e Validação no Navegador
- **Dependentes do deploy na Vercel:** confirmar em produção após publicar que `https://www.chalejkpiri.com.br/privacidade` (abertura direta e recarregamento), `https://www.chalejkpiri.com.br/robots.txt` e `https://www.chalejkpiri.com.br/sitemap.xml` respondem com os respectivos conteúdos esperados (e sem devolver o HTML da home).
- **Validação no navegador (`localhost` ou celular real a `393 px` e `430 px`):** abrir a galeria completa, ampliar as imagens substituídas, conferir a hero em desktop e mobile sem imagens quebradas ou requisições 404, testar swipe nos dois sentidos, bloqueio de abertura acidental após arraste, bloco “Conheça o Chalé JK”, `/privacidade` e reprodução do drone.
- Alterações locais mantidas para revisão antes de `git commit`, `git push` e deploy.


---

## Fase 2 — Preparação de Arquitetura Comercial e Infraestrutura de Reservas (Branch `feature/reservas`)
- **Início da Fase 2:** transição do site institucional de acompanhamento de obra para site comercial de hospedagem (acomodação única) com consultas de disponibilidade e reservas via WhatsApp.
- **Isolamento Git:** trabalho isolado na branch local `feature/reservas`, preservando integralmente as remoções das fotos antigas da obra e a adição das 10 novas imagens WebP feitas pelo proprietário. Sem commit, push, merge ou deploy nesta etapa.
- **Stack preservada:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion, Embla Carousel, Lucide React, Vercel Analytics e Vercel Speed Insights. Nenhuma dependência nova foi instalada.

### Arquitetura e Organização dos Dados
Substituídos os antigos `src/data.ts` e `src/types.ts` por módulos especializados sem duplicação:
- **`src/types/`:** `accommodation.ts` (`ConfirmationStatus`, `ConfirmableValue<T>`, `Accommodation`, `AmenityItem`, `Attraction`, `FaqItem`, `Milestone`), `gallery.ts` (`GalleryItem`, `MediaType`), `booking.ts` (`BookingPricingConfig`, `BlockedPeriod`, `SpecialRate`, `BookingInquiryInput`, `BookingValidationResult`, `PriceEstimateResult`, `ExtraService`), `promotion.ts` (`PromotionCampaign`, `PromotionStatus`, `PromotionSeo`) e `index.ts`.
- **`src/config/`:**
  - `site.ts`: fonte única de dados verificados do Chalé JK (`Joel Júnior`, `Pirenópolis/GO`, domínio `https://www.chalejkpiri.com.br`, Instagram, `wa.link/h1aq0t`, Google Maps, Waze, crédito `GDR Tech`). Campos não confirmados (`whatsappDirectNumber`, `email`, `exactAddress`, `businessHours`) mantidos como `null`.
  - `features.ts`: controle central de funcionalidades com `resolveEffectiveFeatures()` impedindo estados contraditórios. Todos os recursos comerciais (`bookingsEnabled`, `availabilityInquiryEnabled`, `showPrices`, `autoPriceCalculationEnabled`, `promotionsEnabled`, `extrasEnabled`, `reviewsEnabled`, `showExactLocation`, `externalCalendarEnabled`) permanecem **desativados** (`siteMode: 'pre-launch'`). Nenhum seletor de fases ou barra administrativa foi adicionado.
  - `booking.ts`: configuração de fuso `America/Sao_Paulo`, `weekendDays: [5, 6]`, valores monetários em centavos inteiros (todos `null` até confirmação).
- **`src/data/`:** `accommodation.ts`, `amenities.ts` (10 categorias com distinção entre `confirmed`, `pending` e `unavailable`, preparado para destaque de até 8 itens + lista completa), `gallery.ts` (exclusivamente as 10 novas fotos da acomodação), `location.ts`, `faq.ts`, `promotions.ts` (modelo em rascunho `reveillon-em-pirenopolis` para Réveillon 2027 com `status: 'draft'`), `extras.ts` (vazio tipado) e `milestones.ts` (preservado temporariamente durante a transição).
- **`src/utils/`:**
  - `dates.ts`: aritmética de calendário `YYYY-MM-DD` sem desvio UTC, fuso `America/Sao_Paulo`, validação de datas passadas, mesmo dia, saída anterior, estadia mínima e sobreposição de bloqueios com **saída exclusiva** (`[startDate, endDate)`).
  - `currency.ts`: formatação em centavos inteiros (nunca retorna `R$ 0,00` para tarifa ausente) e cálculo de estimativa/campanhas retornando `{ available: false }` quando faltam tarifas ou o recurso está desativado.
  - `whatsapp.ts`: gerador de mensagens e URLs para consultas geral, disponibilidade, campanha e extras; usa `https://wa.me/{numero}?text=...` quando `whatsappDirectNumber` for preenchido e preserva `https://wa.link/h1aq0t` enquanto pendente.

### Correção de Referências de Imagens
- Removidas todas as 22 referências quebradas às imagens antigas da obra (`galeria-*.webp`).
- Galeria temporária em `src/data/gallery.ts` e `src/components/ProjectDetails.tsx` atualizada com exclusivamente as 10 novas fotos WebP presentes em `src/assets/`: `fachada.webp`, `deck_madeira.webp`, `sala.webp`, `espaco_interno.webp`, `cozinha.webp`, `escada.webp`, `quarto.webp`, `vista_quarto.webp`, `banheiro.webp` e `hidromassagem.webp`, com legendas factuais baseadas em inspeção visual e `fit: 'contain'` para preservar o enquadramento vertical `3024×4032`.
- Preservados `src/assets/logo.webp`, `public/favicon.png` e `public/background.webp` (`1600×1200`) na hero e nos metadados Open Graph/Twitter sem 404. Nenhum arquivo de imagem foi renomeado, redimensionado ou comprimido nesta etapa.

### Informações Pendentes do Proprietário
- Consolidado o checklist completo em [PENDENCIAS_PROPRIETARIO.md](docs/comercial/PENDENCIAS_PROPRIETARIO.md), separado por categorias e destacando os itens indispensáveis para a abertura comercial das reservas.

### Validações Executadas na Fase 2 (Etapa 1)
- `npm run lint` (`tsc --noEmit`): **Passou** (0 erros).
- `npm run build` (`vite build`): **Passou** em `1.32s` sem erros nem warnings de assets ausentes (todos os 10 WebP novos + `logo.webp` empacotados em `dist/assets/`).
- **Testes unitários dos utilitários (`npx tsx`):** **11/11 passaram** (mesmo dia, saída anterior à entrada, datas passadas, períodos consecutivos com saída exclusiva, sobreposição de bloqueios, virada de mês e ano bissexto, virada de ano, tarifas ausentes sem `R$ 0,00`, campanha em rascunho/desativada, coerência de feature flags, geração de URL WhatsApp com fallback `wa.link` e com `wa.me`).
- **Verificação HTTP local (`vite preview` em `127.0.0.1:4173`):** **HTTP 200** confirmado em `/`, `/privacidade`, `/privacidade/`, `/robots.txt`, `/sitemap.xml`, `/background.webp`, `/favicon.png` e em todos os 13 arquivos gerados em `dist/assets/`.
- **Observação:** o navegador Chrome com depuração remota segue indisponível neste ambiente, ficando a inspeção visual interativa (menu mobile, carrossel e console do navegador) para conferência direta no navegador local.

### Próximas Etapas
1. Coletar e confirmar presencialmente com Joel Júnior os dados listados em [PENDENCIAS_PROPRIETARIO.md](docs/comercial/PENDENCIAS_PROPRIETARIO.md).
2. Executar a etapa dedicada de otimização/redimensionamento das 10 novas imagens WebP (atualmente entre 6,2 MB e 10,6 MB cada, totalizando ~86,7 MB em `dist/assets/`).
3. Implementar o redesenho visual comercial da Fase 2: substituir textos de construção, ativar seção de comodidades confirmadas, componente de consulta de disponibilidade/WhatsApp e, quando confirmado, a campanha do Réveillon 2027.


---

## Fase 2 (Etapa 2) — Otimização Profissional de Imagens e Galeria Responsiva
- **Preservação dos originais:** as 10 fotografias WebP originais (`3024×4032`, orientação vertical, 82,56 MB / 86.573.192 bytes no total) foram copiadas integralmente para `../midias_novas/originais_webp/`, com integridade verificada por comparação de hashes SHA-256, sem sobrescrever arquivos existentes e sem alterar os `.HEIC`, `.png`, `src/assets/logo.webp`, `public/background.webp` ou `public/favicon.png`.
- **Dependência adicionada:** `sharp` em `devDependencies` (`package.json`).
- **Script reutilizável (`scripts/optimize-images.mjs` + `npm run images:optimize`):** lê sempre os originais preservados em `../midias_novas/originais_webp/` (sem recomprimir saídas já otimizadas), aplica `.rotate()`, conversão para `sRGB`, redimensionamento com kernel `Lanczos3` (`fit: 'inside'`, `withoutEnlargement: true`) e remoção de metadados (EXIF/GPS), gerando 30 arquivos em `src/assets/images/accommodation/` (`-600.webp` q=82, `-1080.webp` q=85, `-1800.webp` q=88). O processamento não é obrigatório no build da Vercel, e os 10 originais pesados foram removidos de `src/assets/` após validação.

### Tabela Comparativa das Fotografias Otimizadas

| Fotografia | Original (`3024×4032`) | Small (`600×800`) | Medium (`1080×1440`) | Large (`1800×2400`) |
|---|---|---|---|---|
| `banheiro` | 9,38 MB (9.830.586 B) | 70,4 KB | 236,8 KB | 661,1 KB |
| `cozinha` | 8,44 MB (8.850.402 B) | 68,8 KB | 224,2 KB | 613,9 KB |
| `deck-madeira` | 9,67 MB (10.140.346 B) | 107,6 KB | 337,8 KB | 865,0 KB |
| `escada` | 9,01 MB (9.450.396 B) | 72,8 KB | 235,0 KB | 626,0 KB |
| `espaco-interno` | 7,14 MB (7.490.104 B) | 50,2 KB | 155,1 KB | 417,1 KB |
| `fachada` | 8,06 MB (8.455.504 B) | 81,8 KB | 248,4 KB | 626,8 KB |
| `hidromassagem` | 5,95 MB (6.243.804 B) | 47,4 KB | 143,2 KB | 382,0 KB |
| `quarto` | 10,16 MB (10.657.182 B) | 90,6 KB | 276,9 KB | 727,4 KB |
| `sala` | 7,21 MB (7.562.354 B) | 61,2 KB | 185,4 KB | 483,4 KB |
| `vista-quarto` | 7,53 MB (7.892.514 B) | 60,7 KB | 179,5 KB | 472,2 KB |

- **Totais:**
  - Peso total original (10 arquivos): **82,56 MB** (86.573.192 bytes)
  - Peso total Small (`600×800`): **0,69 MB** (728.628 bytes)
  - Peso total Medium (`1080×1440`): **2,17 MB** (2.275.616 bytes)
  - Peso total Large (`1800×2400`): **5,74 MB** (6.015.894 bytes)
  - Peso total final dos 30 arquivos otimizados: **8,60 MB** (9.020.138 bytes)
  - **Redução percentual em disco:** **89,58%**

### Arquitetura Responsiva e Galeria (`ResponsiveImage`, `gallery.ts`, `ProjectDetails.tsx`)
- Criado `src/components/ResponsiveImage.tsx` com suporte nativo a `src`, `srcSet`, `sizes`, `alt`, `width`, `height`, `loading`, `decoding`, `fetchPriority`, `className`, `objectFit` e `objectPosition`.
- Atualizados `src/types/gallery.ts` e `src/data/gallery.ts` com importações estáticas das 30 variantes (`sources: { small, medium, large }`), `slug`, `width: 1080`, `height: 1440`, `objectPosition`, `featured` e `order`.
- Em `src/components/ProjectDetails.tsx`, os cards foram ajustados de `aspect-[4/3]` para **`aspect-[3/4]`** com `objectFit="cover"`, eliminando barras laterais; utilizam `loading="lazy"`, `decoding="async"` e `srcSet` apenas com `600w` e `1080w` (`sizes` coerente com 1/2/3 colunas). A variante `1800w` é carregada exclusivamente sob demanda ao abrir o modal (com `objectFit="contain"`).
- Preservados temporariamente `public/background.webp` na hero/Open Graph, `logo.webp`, `favicon.png` e todas as configurações comerciais e textos atuais.

### Validações Executadas (Etapa 2)
- `npm run images:optimize`: **Passou** (30 arquivos gerados com sucesso a partir dos originais em `../midias_novas/originais_webp/`).
- `npm run lint` (`tsc --noEmit`): **Passou** (0 erros).
- `npm run build` (`vite build`): **Passou** em `1.02s`, sem erros e sem imagens originais de alta resolução no `dist/assets/`.
- **Inspeção visual direta das saídas:** verificadas amostras (`fachada-600.webp`, `deck-madeira-1080.webp`, `hidromassagem-1800.webp`), confirmando orientação vertical 3:4, fidelidade cromática e preservação de texturas de madeira, vegetação, reflexos e sombras.
- **Verificação HTTP local (`vite preview` em `127.0.0.1:4173`):** **HTTP 200** em `/`, `/privacidade`, `/privacidade/`, `/robots.txt`, `/sitemap.xml`, `/background.webp`, `/favicon.png` e nos **33 arquivos** de `dist/assets/` (0 falhas).
- **Testes unitários dos utilitários (`npx tsx`):** **11/11 passaram**.
- **Limitação encontrada:** o navegador Chrome com depuração remota continua indisponível neste ambiente; portanto, a inspeção visual interativa e o monitoramento de requisições de rede nas larguras `360px`, `390px`, `430px`, `768px`, `1024px`, `1440px` e `1920px` não foram executados por navegador automatizado e permanecem para validação manual no navegador local.


---

## Fase 2 (Etapa 3) — Redesign Visual do Header e Hero Section
- **Header (`src/components/Header.tsx`):**
  - Layout desktop reorganizado em grid simétrico (`md:grid-cols-[1fr_auto_1fr]`) para centralização real do logotipo na viewport, com altura de `76px` no mobile e `96px` no desktop.
  - Navegação atualizada para **Início**, **O Chalé** (`/#por-dentro-do-projeto`), **Localização** (`/#localizacao`) e **Dúvidas** (`/#faq`), removendo referências à obra e mantendo indicação discreta de seção ativa via `IntersectionObserver`.
  - Transição suave durante a rolagem para fundo creme levemente translúcido (`bg-brand-cream/90 backdrop-blur-md`) com sombra sutil.
  - CTA comercial condicional via `EFFECTIVE_FEATURES.availabilityInquiryEnabled` e `buildWhatsAppUrl({ type: 'general' })`: exibe **Falar pelo WhatsApp** (`MessageCircle`) enquanto a consulta estiver desativada, preparado para alternar para **Consultar disponibilidade** (`CalendarDays`) quando habilitada.
  - Menu mobile preserva animações com `AnimatePresence`, fechamento por `Escape` com restauração de foco, áreas de toque `>= 44×44px`, bloqueio de rolagem no `body` enquanto aberto e Instagram como link secundário discreto.
- **Hero Section (`src/components/HeroSection.tsx`, `src/data/gallery.ts`):**
  - Removidos visualmente barra de progresso, 90%, capacete, badges/status de construção e avisos de reservas fechadas.
  - Comunicação editorial centralizada: eyebrow `CHALÉ JK · PIRENÓPOLIS, GO`, H1 único `Seu refúgio a dois em Pirenópolis` (com *Pirenópolis* em itálico serifado, `clamp(2.375rem, 4.8vw, 4.75rem)`, `[text-wrap:balance]`) e subtítulo `Uma cabana cercada pela natureza, a apenas 5 minutos de carro do Centro Histórico.`.
  - Art direction responsiva com `<picture>` + `<source media="(max-width: 767px)">`: mobile exibe as variantes otimizadas verticais da fachada (`HERO_MOBILE_SOURCES` de `src/data/gallery.ts`, `600w / 1080w / 1800w`) com `object-[50%_42%]`; desktop preserva `public/background.webp` (`1600×1200`) com `object-[50%_28%]`, `loading="eager"`, `decoding="async"` e `fetchPriority="high"`, sem downloads duplicados.
  - Overlay calibrado (radial escuro central + gradiente vertical suave) para legibilidade mantendo cores naturais da fotografia; altura `min-h-[82svh]` no mobile e `md:min-h-[84vh] md:max-h-[880px]` no desktop.
  - Dois CTAs: principal condicional (`Falar pelo WhatsApp` em fundo creme e texto verde escuro, sem verde fluorescente) e secundário (`Conhecer o chalé` com `ArrowDown` para `#por-dentro-do-projeto`).
  - Motion respeitando `prefers-reduced-motion`: escala única da fotografia (`1.035 → 1` em `1,55s`) e entrada escalonada suave de eyebrow, título, subtítulo e CTAs (`[0.22, 1, 0.36, 1]`).
- **Escopo preservado:** galeria, linha do tempo, localização, FAQ, rodapé, política de privacidade, configurações comerciais e arquivos de imagem não foram alterados.
- **Validações executadas:**
  - `npm run lint` (`tsc --noEmit`): **Passou** (0 erros).
  - `npm run build` (`vite build`): **Passou** em `1.01s`.
  - **Limitação:** sem navegador Chrome com depuração remota neste ambiente, a conferência visual nos viewports `360×800` até `2560×1440`, rede de `<picture>` e `prefers-reduced-motion` permanece pendente de inspeção manual no navegador local.


---

## Fase 2 (Etapa 4) — Seção Comercial da Acomodação (`AccommodationSection.tsx`)
- **Substituição de `ProjectDetails.tsx` por `src/components/AccommodationSection.tsx` (`id="o-chale"`):**
  - Removidos da interface pública toda a linha do tempo de construção (`MILESTONES` / `src/data/milestones.ts`), indicadores de progresso de obra, datas de acompanhamento e descrições construtivas.
  - Âncoras atualizadas para `#o-chale` em `Header.tsx`, `HeroSection.tsx` e `Footer.tsx`, mantendo em `App.tsx` compatibilidade com hashes legados (`#por-dentro-do-projeto`, `#galeria-chale`, `#evolucao-da-obra`) redirecionando o scroll para `#o-chale`.
  - Copy editorial aplicada: eyebrow `O CHALÉ`, título `Conheça o Chalé JK` e introdução curta destacando madeira, pedra e painéis de vidro em contato com a natureza.
- **Ordem e seleção das 10 fotografias (`src/data/gallery.ts`):**
  - Ordem completa: `1. hidromassagem`, `2. fachada`, `3. deck-madeira`, `4. cozinha`, `5. vista-quarto`, `6. quarto`, `7. sala`, `8. espaco-interno`, `9. banheiro`, `10. escada`, com `objectPosition` calibrado individualmente e `MOSAIC_FEATURED_SLUGS` para seleção declarativa sem duplicação.
- **Mosaico Desktop (`>= 1024px`):**
  - Grid `2fr / 3fr` (`h-[490px] xl:h-[540px]`, espaçamento `12px`, `rounded-2xl`) com `hidromassagem` à esquerda (2 linhas) e 4 fotos à direita (`fachada`, `deck-madeira`, `cozinha`, `vista-quarto`), todas usando `ResponsiveImage` (`600w` e `1080w`, `objectFit="cover"`, `loading="lazy"`), hover apenas em dispositivos com ponteiro (`@media(hover:hover)`) e botão `Ver todas as fotos` (`LayoutGrid`) sobreposto no canto inferior direito da última foto.
- **Carrossel Mobile (`< 1024px`):**
  - Embla Carousel sem autoplay, 1 slide por vez (`100%` de largura, `aspect-[3/4]`, sem vizinho visível), contador discreto `1 / 10`, setas acessíveis (`>= 44×44px`) e botão único `Ver todas as fotos` abaixo da fotografia. Montagem condicional desktop/mobile evita imagens duplicadas no DOM.
- **Galeria Completa e Modal Individual:**
  - `Ver todas as fotos` abre camada de tela cheia (`Fotos do Chalé JK`, contagem `10 fotos`, grid `2/3/4` colunas).
  - Modal individual em fundo escuro próximo ao preto (`object-fit: contain`), carregando `1800w` sob demanda e pré-carregando apenas a foto imediatamente anterior e seguinte enquanto aberto. Suporta setas do teclado, `Escape`, swipe mobile, bloqueio de rolagem no `body`, restauração de foco e retorno fiel à galeria completa ou à página principal.
- **Validações:** `npm run lint` e `npm run build` passaram sem erros (`1.05s`). Inspeção visual interativa em navegador permanece pendente pela indisponibilidade de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 4b) — Correção Estrutural do Mosaico Desktop e Refinamentos
- **Causa identificada do overflow em desktop (observado em `1559×975`):** os itens internos do CSS Grid (`#accommodation-mosaic` e o sub-grid 2×2 da direita) estavam sem `min-w-0` / `min-h-0` e com `<ResponsiveImage>` em fluxo normal portando atributos intrínsecos `width={1080} height={1440}` (3:4). Pelo comportamento padrão de `min-height: auto` no CSS Grid, as dimensões intrínsecas verticais das imagens empurravam a altura das linhas além do container fixo, causando invasão sobre a seção `#localizacao`.
- **Correções estruturais (`src/components/AccommodationSection.tsx`):**
  - Container do mosaico atualizado para `grid-cols-[minmax(0,2fr)_minmax(0,3fr)] grid-rows-[minmax(0,1fr)]` com altura responsiva `h-[clamp(450px,37vw,580px)]` (~450 px em `1024px`, ~576 px em `1559px`, máximo `580px` em telas amplas).
  - Sub-grid secundário com `grid-cols-[minmax(0,1fr)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_minmax(0,1fr)] min-w-0 min-h-0 h-full`.
  - Todas as células com `relative min-w-0 min-h-0 overflow-hidden` e todas as `<ResponsiveImage>` com `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover`, impedindo que a proporção intrínseca da imagem determine a altura das linhas.
  - Espaçamento da seção `#o-chale` calibrado para `pt-14 pb-14 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20` (respiro natural de 56 px no mobile e 80 px no desktop antes de `#localizacao`).
- **Enquadramento (`src/data/gallery.ts`):** `objectPosition` da fotografia principal (`hidromassagem`) ajustado de `50% 62%` para **`50% 78%`**, reduzindo o teto na composição e destacando a banheira, a abertura de vidro e a vista da natureza.
- **Copy da seção:** atualizada para *"Madeira, pedra e grandes painéis de vidro integram os ambientes à paisagem natural de Pirenópolis."* com `[text-wrap:pretty]` e `max-w-xl`.
- **Camadas e visualizador individual:** galeria completa elevada para `z-50` e visualizador individual para `z-[60]` (ambos acima do `Header` `z-40`), com fundo opaco `bg-[#111310]` no visualizador para eliminar transparência da página atrás da foto. Carrossel mobile preservado integralmente.
- **Validações:** `npm run lint` e `npm run build` passaram sem erros (`1.03s`). A medição de `getBoundingClientRect()` em navegador nas resoluções `1024×768` a `2560×1440` permanece pendente neste ambiente por ausência de Chrome com depuração remota.


---

## Fase 2 (Etapa 4c) — Crossfade Real e Decodificação no Visualizador Ampliado (`PhotoLightbox.tsx`)
- **Causa da troca brusca:** a fotografia anterior era desmontada imediatamente na troca de `key`, sem camada inferior persistente e sem `HTMLImageElement.decode()`, além de o preload usar apenas `window.innerWidth` sem considerar `devicePixelRatio` e `sizes`.
- **Solução (`src/components/PhotoLightbox.tsx`, integrado em `src/components/AccommodationSection.tsx`):**
  - **Crossfade em duas camadas:** durante a troca, a foto anterior (`previousIndex`) permanece estática como camada inferior (`opacity: 1`) enquanto a nova foto (`activeIndex`) dissolve sobre ela de `opacity: 0 → 1` em `400 ms` (`[0.4, 0, 0.2, 1]`), removendo a camada inferior somente ao concluir (`onAnimationComplete`).
  - **Abertura/fechamento exclusivos do modal:** fundo `#111310` e escala `0.975 → 1` (`320 ms` na abertura) / `1 → 0.985` (`250 ms` no fechamento) ocorrem apenas ao abrir/fechar o visualizador, sem repetir na navegação. Título atualiza em `200 ms` sincronizado com `activeIndex`.
  - **Preload e decodificação:** `resolveTargetLightboxSrc()` calcula a mesma variante (`1080w` ou `1800w`) considerando viewport (`96vw`/`85vw`) e `devicePixelRatio`, garantindo correspondência exata entre preload e `<img>`. `ensureDecoded()` usa `HTMLImageElement.decode()` antes de iniciar o crossfade e pré-carrega apenas as fotos imediatamente anterior e seguinte enquanto o modal está aberto, limpando o cache ao fechar.
  - **Navegação rápida e swipe mobile:** `requestIdRef` descarta carregamentos obsoletos priorizando a intenção mais recente; indicador discreto só aparece acima de `350 ms`. Gestos horizontais (`> 48 px`) ignoram multi-toque (preservando zoom nativo) e respeitam `prefers-reduced-motion`.
- **Validações:** `npm run lint` e `npm run build` passaram (`1.00s`). Testes visuais em navegador (trocas rápidas, conexão lenta, swipe e `prefers-reduced-motion`) permanecem pendentes pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 5) — Seção de Comodidades Reais e Modal Completo
- **Aprovação da etapa anterior:** galeria fotográfica e visualizador ampliado testados e aprovados em dispositivo móvel físico pelo responsável pelo projeto.
- **Informações reais confirmadas e atualizadas na modelagem (`src/data/amenities.ts`, `src/data/accommodation.ts`, `src/types/accommodation.ts`):**
  - Confirmados: cama queen size, enxoval, ar-condicionado (apenas função de refrigeração), Wi-Fi de alta velocidade, Smart TV com streaming, cooktop (identificador alterado de `cooktop-inducao` para `cooktop`), utensílios de cozinha, banheira de hidromassagem, deck de madeira, rede suspensa, espaço para fogueira (acesso pela escada do deck), vista para a natureza e estacionamento privativo.
  - Itens que estavam agrupados foram separados em entradas independentes (`cama-queen-size` e `enxoval`; `cooktop` e `utensilios-cozinha`; `deck-madeira`, `rede-suspensa` e `espaco-fogueira`).
  - Acessibilidade registrada em `ACCOMMODATION.accessibility` (`status: 'unavailable'`) e em `ACCESSIBILITY_INFO` (o chalé possui escadas e não dispõe de acesso integral sem degraus, inclusive para a fogueira), sem tratá-la como comodidade disponível.
  - `ExtraService` (`src/types/booking.ts`) expandido com `imageUrl`, `requiresScheduling`, `minimumNoticeHours` e `order`, mantendo `src/data/extras.ts` vazio e funcionalidades comerciais desativadas em `src/config/features.ts`.
- **Interface (`src/components/AmenitiesSection.tsx`, `src/components/AmenitiesModal.tsx`, `src/components/AmenityIcon.tsx`):**
  - Seção `#comodidades` inserida após `AccommodationSection` e antes de `LocationSection`, alinhada em `max-w-[1240px]` com divisória discreta e copy *“Conforto em cada detalhe”*.
  - Grid com 8 destaques ordenados (`Cama queen size`, `Hidromassagem`, `Ar-condicionado`, `Wi-Fi de alta velocidade`, `Cozinha com cooktop`, `Rede suspensa` com SVG padrão Lucide, `Área de fogueira`, `Estacionamento privativo`), `4×2` no desktop e `2×4` no mobile, sem cards nem badges.
  - Botão **Ver todas as comodidades** (`Plus`) abre `AmenitiesModal` (`role="dialog"`, `aria-modal="true"`, focus trap, `Escape`, bloqueio de scroll, restauração de foco, centralizado no desktop e tela cheia com safe-area no mobile) exibindo apenas categorias e itens confirmados + bloco informativo **Informações sobre o acesso** ao final.
  - Link **Comodidades** (`/#comodidades`) adicionado ao `Header.tsx` mantendo centralização do logotipo e breakpoints responsivos para 5 itens.
- **Documentação:** [PENDENCIAS_PROPRIETARIO.md](docs/comercial/PENDENCIAS_PROPRIETARIO.md) atualizado removendo itens já respondidos e mantendo pendências específicas (aquecimento da hidromassagem, itens do enxoval, eletrodomésticos, itens de banho, fornecimento de lenha, assinaturas de streaming, cobertura do estacionamento e serviços adicionais).
- **Validações:** `npm run lint` e `npm run build` passaram sem erros (`1.04s`). Inspeção visual em navegador (`360px` a `1920px`) permanece pendente neste ambiente pela indisponibilidade de Chrome com depuração remota.


---

## Fase 2 (Etapa 6) — Sistema de Consulta de Hospedagem (WhatsApp + Airbnb)
- **Dados comerciais confirmados (`src/config/site.ts`, `src/data/accommodation.ts`, `src/data/amenities.ts`):**
  - Acomodação exclusiva para casais: `2 adultos`, `1 quarto`, `1 cama queen size`, `1 banheiro`, `Espaço inteiro`.
  - WhatsApp oficial cadastrado: `+55 62 99260-0095` (`5562992600095`), preservando `https://wa.link/h1aq0t` apenas como fallback.
  - URL oficial do Airbnb cadastrada sem parâmetros de rastreamento: `https://www.airbnb.com.br/rooms/1838357965560157052`.
  - Registrado em `src/data/amenities.ts` o item planejado `varal-luzes-fogueira` com `status: 'pending'` até confirmação da instalação.
- **Ativação controlada (`src/config/features.ts`):**
  - `ENABLE_COMMERCIAL_INQUIRY = IS_LOCAL_DEV` ativa automaticamente em desenvolvimento (`vite dev`) o modo comercial, a consulta guiada de disponibilidade, o canal WhatsApp (`whatsappChannelEnabled`) e o canal Airbnb (`airbnbChannelEnabled`), mantendo desativados preços, cálculos automáticos, pagamentos, confirmações automáticas, campanhas, extras, avaliações e calendário externo.
  - Em build de produção (`vite build`), a flag permanece protegida como `'pre-launch'` até que todas as seções (Localização, FAQ, Rodapé) sejam atualizadas; para publicar a consulta comercial em produção, basta definir `ENABLE_COMMERCIAL_INQUIRY = true`.
- **Dependência adicionada:** `react-day-picker` (`^10.0.3`, com localização `ptBR` de `react-day-picker/locale`) para seleção acessível de intervalos de datas sem desvios UTC (`America/Sao_Paulo`).
- **Componentes criados e integrados (`BookingSection.tsx`, `BookingBar.tsx`, `BookingCalendar.tsx`, `BookingSummaryModal.tsx`):**
  - Barra `#reservas` posicionada após a Hero Section (sobreposição discreta `md:-mt-11` no desktop; compacta e sem cobrir CTAs no mobile), com Entrada, Saída, Hóspedes fixo (`2 adultos`), botão `Consultar disponibilidade` e link discreto `Ver no Airbnb`.
  - Calendário com 2 meses no desktop (popover ancorado) e tela cheia no mobile com safe-area, datas passadas bloqueadas, validação de 1+ noite, suporte a `blockedPeriods` futuros (iCal) e botões `Limpar datas` / `Aplicar datas`.
  - Modal de resumo *“Sua estadia no Chalé JK”* exibindo Entrada, Saída, Duração (singular/plural), `2 adultos`, opção `Editar datas`, botão principal `Consultar pelo WhatsApp` e secundário `Ver disponibilidade no Airbnb`, sem preços ou formulários pessoais.
  - Header e Hero atualizados para rolar suavemente até `#reservas` quando `availabilityInquiryEnabled` estiver ativo, mantendo o fallback geral de WhatsApp quando desativado.
- **Utilitários (`src/utils/whatsapp.ts`, `src/utils/airbnb.ts`, `src/utils/dates.ts`):**
  - Mensagem do WhatsApp padronizada para consulta a dois com `DD/MM/AAAA`, singular/plural e codificação única via `wa.me/5562992600095`.
  - `buildAirbnbUrl` gera link com `check_in=AAAA-MM-DD`, `check_out=AAAA-MM-DD` e `adults=2` via `URLSearchParams`.
- **Pendências registradas em [PENDENCIAS_PROPRIETARIO.md](docs/comercial/PENDENCIAS_PROPRIETARIO.md):** tarifas de semana/fim de semana/feriados, diferença de preços entre WhatsApp e Airbnb, controle de disponibilidade entre canais, taxas, horários de check-in/out, cancelamento, sinal, estadia mínima e instalação do varal de luzes na fogueira.
- **Validações:**
  - `npm run lint` e `npm run build` passaram (`1.30s`).
  - Testes unitários (`npx tsx`): **12/12 passaram** (incluindo 1 noite, múltiplas noites, virada de mês/ano, data passada, mesmo dia, saída anterior, mensagem do WhatsApp, URL do Airbnb e proteção das feature flags em produção).
  - **Limitação:** sem acesso a navegador Chrome com depuração remota neste ambiente, a validação visual nas resoluções `360px` a `1920px` e o teste real de abertura do link do Airbnb com parâmetros `check_in`/`check_out` no navegador permanecem pendentes de conferência manual no navegador local.


---

## Fase 2 (Etapa 6b) — Correção do Calendário Mobile (`createPortal`) e Mensagem WhatsApp UTF-8
- **Causa do fechamento oculto no calendário mobile:** `BookingSection` possui `relative z-20` (e ancestral `motion.div`), criando um contexto de empilhamento inferior ao `Header` (`z-40`). Assim, mesmo com `z-[58]`, o modal mobile do calendário e o modal de resumo ficavam abaixo do cabeçalho fixo.
- **Correções no calendário (`src/components/BookingCalendar.tsx`, `src/components/BookingSummaryModal.tsx`, `src/components/BookingSection.tsx`):**
  - Calendário mobile em tela cheia (`z-[70]`, `h-[100dvh]`) e `BookingSummaryModal` (`z-[75]`) renderizados diretamente em `document.body` via `createPortal` (`react-dom`), preservando o popover ancorado no desktop.
  - Cabeçalho fixo interno restaurado no mobile com título **Selecione suas datas**, botão **X** (`44×44px`, `aria-label="Fechar calendário"`, `safe-area-inset-top`) sempre clicável em qualquer estado, e resumo Entrada/Saída.
  - Área central rolável (`flex-1 min-h-0 overflow-y-auto`) com **2 meses consecutivos empilhados verticalmente** (`numberOfMonths={2}`) no mobile.
  - Rodapé fixo (`safe-area-inset-bottom`) com mensagens dinâmicas (`Selecione a data de entrada.`, `Selecione a data de saída.`, `30/12/2026 — 04/01/2027 · 5 noites`), botão **Aplicar datas** com `disabled` real até que o intervalo seja válido, e preservação de datas confirmadas (cancelar via `X`/`Escape` descarta rascunho; **Limpar datas** limpa o rascunho e exige confirmação explícita **Confirmar limpeza** para apagar datas já aplicadas).
  - Bloqueio de rolagem no `body` com restauração de `scrollY`, focus trap e restauração de foco para `returnFocusRef`.
- **Correção da mensagem WhatsApp (`src/utils/whatsapp.ts`):**
  - Removidos integralmente todos os emojis para evitar caracteres de substituição (`U+FFFD`), adotando texto UTF-8 simples com negrito nativo (`*Entrada:*`, `*Saída:*`, `*Duração:*`, `*Hóspedes:*`), singular/plural (`1 noite`, `5 noites`) e codificação única com `encodeURIComponent` para `5562992600095`.
- **Validações:** `npm run lint` e `npm run build` passaram (`1.32s`); testes unitários (`npx tsx`, **12/12**) validaram número oficial, acentuação, asteriscos, quebras de linha, ausência de `U+FFFD` e ausência de dupla codificação. A inspeção visual em navegador (`360×800` a `1559×975`) permanece pendente pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 6c) — Estado Controlado do Calendário, Faixa Contínua e Pré-visualização
- **Integração com Airbnb validada:** o preenchimento automático das datas (`check_in`, `check_out`) e hóspedes (`adults=2`) no anúncio oficial do Airbnb foi testado e aprovado pelo responsável pelo projeto e permanece integralmente preservado.
- **Causa da dessincronização no calendário (`useRange.js` do `react-day-picker` v10.0.3):** o `DayPicker` em `mode="range"` só opera como componente controlado quando `onSelect` é fornecido (`!onSelect` fazia o hook manter `internallySelected` paralelo ao `draftCheckIn`/`draftCheckOut`), além de `onDayClick` rodar junto e de classes genéricas de `hover` sobrescreverem o fundo de dias selecionados.
- **Correções (`src/components/BookingCalendar.tsx`, `src/index.css`):**
  - Substituído `onDayClick` por um único handler controlado via `onSelect` (`handleRangeSelect`), mantendo `draftCheckIn` e `draftCheckOut` como fonte única de verdade e aplicando modificadores controlados (`jkSelected`, `jkStartWithRange`, `jkMiddle`, `jkEnd`, `jkPreviewEnd`).
  - **Pré-visualização dinâmica (`hoveredDate`):** após selecionar a entrada e antes da saída, o hover sobre datas posteriores válidas destaca a faixa contínua e exibe a possível saída com contorno verde discreto (sem alterar `draftCheckOut`, sem habilitar `Aplicar datas` e sem marcar `aria-selected`). Limpa automaticamente ao sair do calendário, selecionar saída, reiniciar, limpar, trocar de mês ou fechar.
  - **Faixa contínua e estados (`.jk-calendar` em `src/index.css`):** separação entre célula `td` (`::before` contínuo do centro da entrada ao centro da saída, cobrindo 100% nos dias intermediários) e botão circular (`40×40px`), indicador inferior no dia atual sem conflito com seleção, e hover restrito a `@media (hover: hover) and (pointer: fine)` preservando fundo verde escuro e texto claro ao passar o mouse sobre datas selecionadas.
- **Validações:** `npm run lint` e `npm run build` passaram sem erros (`1.32s`). Os cenários interativos de mouse/toque no navegador (`30/12/2026 → 04/01/2027`, hover sobre entrada/saída, 1 noite, limpeza e movimento rápido) permanecem pendentes de conferência manual em `npm run dev` pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 7) — Arquitetura Reutilizável de Campanhas e Página Réveillon 2027
- **Modelagem e dados (`src/types/promotion.ts`, `src/data/promotions.ts`, `src/utils/promotions.ts`):**
  - Estrutura `PromotionCampaign` expandida com `theme` (`PromotionThemeCopy`), `moments` (`PromotionMoment[]`), `airbnbAvailable`, `minimumNights`, `depositPercentage`, `checkInTime`, `checkOutTime`, `specialRules` e `seo`.
  - Campanha `reveillon-2027` (`slug: 'reveillon-em-pirenopolis'`) mantida em `status: 'draft'`, `capacity: 2`, `airbnbAvailable: false`, sem datas ou preços inventados.
  - `resolveEffectivePromotionStatus()` aplica fuso `America/Sao_Paulo` (encerrando automaticamente campanhas cujo `checkOutDate` já chegou e respeitando janela `publishStartDate`/`publishEndDate` em `scheduled`).
- **Prévia local protegida (`.env.local`, `src/config/features.ts`, `vercel.json`):**
  - Adicionado `VITE_PREVIEW_PROMOTIONS=true` em `.env.local` (ignorado pelo Git). Em `features.ts`, `IS_PROMOTION_PREVIEW` exige `import.meta.env.DEV && VITE_PREVIEW_PROMOTIONS === 'true'`, garantindo bloqueio total de rascunhos em produção.
  - `vercel.json` restrito às rotas explícitas `/` e `/privacidade`, impedindo que rascunhos ou URLs inexistentes sejam servidos como páginas válidas na Vercel.
- **Componentes reutilizáveis:**
  - `PromotionAnnouncement.tsx` (faixa discreta de topo em verde noturno + dourado champagne, desaparecendo na rolagem e oculta na página da campanha).
  - `PromotionBanner.tsx` (banner horizontal 50/50 após `AmenitiesSection` com foto `deck-madeira` via `ResponsiveImage`).
  - `PromotionPage.tsx` (carregada sob demanda via `React.lazy`), `PromotionHero.tsx`, `PromotionPackage.tsx` (tratando `active`, `sold_out` e `ended`, sem `R$ 0,00` e sem presumir Airbnb) e `PromotionFaq.tsx`.
  - Seção *“Momentos para compartilhar”* usa fotos apenas para hidromassagem e deck, exibindo composição editorial com ícone `FlameKindling` para *Noites ao ar livre* sem foto falsa nem afirmação de lenha/varal instalados.
- **WhatsApp (`src/utils/whatsapp.ts`):** mensagens específicas de campanha sem emojis e com negrito nativo, diferenciando pacote sem datas confirmadas e pacote com datas confirmadas.
- **Documentação:** criado [GUIA_CAMPANHAS.md](docs/guias/GUIA_CAMPANHAS.md) e atualizados [PENDENCIAS_PROPRIETARIO.md](docs/comercial/PENDENCIAS_PROPRIETARIO.md) e [CONTEXTO_PROJETO.md](CONTEXTO_PROJETO.md).
- **Validações:** `npm run lint` e `npm run build` passaram (`1.35s`, chunk `PromotionPage-*.js` separado com `15.08 kB`); testes unitários (`npx tsx`, **10/10**) validaram todos os estados (`draft` em prévia vs produção, `scheduled`, `active`, `active` vencida, `sold_out`, `ended`) e geração de links WhatsApp/Airbnb. A inspeção visual em navegador (`npm run dev`) permanece pendente pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 8) — Migração Final da Comunicação para Hospedagem
- **Auditoria e limpeza de conteúdo legado:**
  - Removidos de `src/config/site.ts`, `index.html`, `metadata.json`, `src/App.tsx`, `src/data/faq.ts`, `src/components/InteractiveFaq.tsx`, `src/components/Footer.tsx` e `src/components/PrivacyPolicy.tsx` todas as referências públicas a obra em andamento, progresso de 90%, etapas da obra, inauguração, abertura futura de reservas e comodidades planejadas.
  - Preservada em `src/App.tsx` a compatibilidade de redirecionamento de âncoras legadas (`#por-dentro-do-projeto`, `#galeria-chale`, `#evolucao-da-obra` → `#o-chale`) e mantido o item planejado `varal-luzes-fogueira` como `pending` em `src/data/amenities.ts`.
- **Scrollspy do Header (`src/components/Header.tsx`, `src/App.tsx`):**
  - Recebe `currentPath` do `App.tsx`; fora da home (`/privacidade`, `/reveillon-em-pirenopolis`), nenhum item do menu fica destacado.
  - Na home, substituiu a leitura parcial de `IntersectionObserver` por um cálculo determinístico baseado em `getBoundingClientRect()` e na altura real do `#main-header` em `scroll`/`resize`, destacando corretamente **Início**, **O Chalé**, **Comodidades**, **Localização** e **Dúvidas**.
- **Comodidades (`src/components/AmenitiesSection.tsx`):** descrição atualizada para *“Da cama queen size à rede suspensa no deck, cada espaço convida você a desacelerar.”*, preservando o layout e os 8 destaques aprovados.
- **Localização e privacidade (`src/components/LocationSection.tsx`, `src/config/site.ts`, `src/utils/whatsapp.ts`):**
  - Seção `#localizacao` redesenhada em duas colunas editoriais alinhadas à esquerda: lista elegante *“Explore Pirenópolis”* (destinos públicos com ícone Lucide, tempo estimado e link de rota pública) à esquerda e bloco verde floresta *“Chalé JK Pirenópolis”* à direita.
  - **Privacidade real:** removidos os links privados diretos de Google Maps e Waze do código-fonte e do bundle público (`googleMapsUrl` e `wazeUrl` passam a `null` por padrão, lendo `VITE_EXACT_MAPS_URL`/`VITE_EXACT_WAZE_URL` apenas se habilitados). Quando `EFFECTIVE_FEATURES.showExactLocation === false`, exibe apenas localização geral em Pirenópolis e o CTA **Consultar localização pelo WhatsApp**.
- **FAQ, chamada final e Rodapé (`src/data/faq.ts`, `src/components/InteractiveFaq.tsx`, `src/components/Footer.tsx`):**
  - FAQ reescrito com 9 perguntas comerciais confirmadas (*“Antes da sua estadia”*), coerente com `EFFECTIVE_FEATURES.availabilityInquiryEnabled` e sem afirmar aquecimento na hidromassagem, assinaturas inclusas ou cobertura de estacionamento.
  - Chamada final *“Pronto para conhecer o Chalé JK?”* com CTA para `#reservas` e WhatsApp (adaptada quando o fluxo estiver desativado).
  - Rodapé reestruturado em 4 grupos (Identidade, Navegação, Reservas e Contato, Informações) com `© {ano} Chalé JK` e crédito `GDR Tech`.
- **Privacidade e metadados (`src/components/PrivacyPolicy.tsx`, `index.html`, `src/App.tsx`, `metadata.json`):**
  - Política de Privacidade atualizada para refletir factualmente a seleção local de datas/2 adultos, geração local da mensagem de WhatsApp, redirecionamento ao Airbnb com parâmetros na URL, Vercel Web Analytics, Speed Insights e Google Fonts, mantendo Joel Júnior como controlador.
  - Metadados públicos da home atualizados para `Chalé em Pirenópolis para Casal | Chalé JK` e nova descrição sem menções à obra ou abertura de reservas.
- **Validações:** `npm run lint` e `npm run build` passaram (`1.53s`), `grep` em `dist/` confirmou zero URLs privadas e zero copy legada de construção nos arquivos públicos, e `10/10` testes unitários passaram. A inspeção visual responsiva (`360px` a `1920px`) em navegador permanece pendente pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 8b) — Divulgação Autorizada da Localização (Google Maps e Waze)
- **Aprovação da Etapa 08:** concluída e aprovada visualmente pelo responsável pelo projeto em desktop e mobile.
- **Autorização de localização pública:** o responsável autorizou a divulgação pública da localização exata do Chalé JK pelos aplicativos de GPS (`showExactLocation: true` em `src/config/features.ts`, mantendo a flag configurável).
- **Links oficiais em `src/config/site.ts` (funcionando sem depender do `.env.local`, com override opcional via `VITE_EXACT_MAPS_URL` e `VITE_EXACT_WAZE_URL`):**
  - **Google Maps:** restaurado o link oficial `https://maps.app.goo.gl/BLtD1PRzBh3vPGpw7?g_st=iw`.
  - **Waze permanente:** confirmadas via redirecionamento do link oficial do Google Maps as coordenadas exatas do destino (`daddr=-15.8627080,-48.9770890`), gerando o link permanente `https://www.waze.com/ul?ll=-15.8627080,-48.9770890&navigate=yes` (substituindo o antigo link de compartilhamento `share_drive`).
- **Interface (`src/components/LocationSection.tsx`):** substituído o botão de WhatsApp no cartão de localização pelo bloco **COMO CHEGAR** com os botões **Google Maps** (`MapPin`, fundo creme, texto verde escuro) e **Waze** (`Navigation`, fundo transparente, borda clara discreta, texto creme), lado a lado em desktop/mobile `>= 360px` e `min-h-[44px]`.
- **Validações:** `npm run lint` e `npm run build` passaram (`1.39s`), com ambos os links confirmados no bundle de produção (`dist/assets/main-*.js`). A conferência visual final dos botões no navegador permanece pendente pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 9) — Auditoria Técnica, SEO, SSG e Otimização de Produção
- **Aprovações registradas do responsável:** o usuário testou e aprovou Google Maps, Waze, preenchimento automático do Airbnb, galeria em dispositivo móvel físico e a estrutura comercial em desktop e mobile.
- **Limpeza de vídeo legado:** `public/videos/drone.mp4` (`8,78 MB`) foi copiado com verificação SHA-256 para `../midias_antigas/videos/drone.mp4` e removido de `public/videos/`, reduzindo `dist/` de `19 MB` para **`9,7 MB`**.
- **Pré-renderização estática (SSG) e hidratação:** criados `src/entry-server.tsx` e `scripts/prerender.mjs` (executado em `npm run build`), atualizando `src/main.tsx` com `hydrateRoot`. `dist/index.html` passou a ser gerado com `58,4 kB` contendo `<h1>`, seções, comodidades, localização, FAQ e rodapé.
- **Otimização de JS e fontes:** `BookingCalendar`, `BookingSummaryModal`, `PhotoLightbox`, `AmenitiesModal`, `PrivacyPolicy` e `PromotionPage` passaram a carregar sob demanda (`React.lazy` + `Suspense`), reduzindo `main-*.js` de `565,83 kB` (`171,99 kB` gzip) para **`453,98 kB` (`141,05 kB` gzip)** e eliminando o warning de bundle >500 kB. Fontes Lora e Inter movidas de `@import` em CSS para `<link rel="preconnect">` + `<link rel="stylesheet">` com `display=swap` no `<head>`.
- **SEO, metadados e JSON-LD:** atualizados título (`Chalé em Pirenópolis com Hidromassagem para Casal | Chalé JK`), descrição, `theme-color`, `og:site_name`, `sitemap.xml` (`2026-12-19`) e JSON-LD (`WebSite`, `WebPage`, `LodgingBusiness`, `Accommodation` na home; `BreadcrumbList` em `/privacidade`).
- **Configuração de produção:** `VITE_ENABLE_COMMERCIAL_INQUIRY` adicionada em `src/config/features.ts` e documentada em `.env.example`, mantendo produção protegida quando ausente/false e campanhas `draft` bloqueadas.
- **Documentação:** criado [AUDITORIA_SEO_PERFORMANCE.md](docs/auditorias/AUDITORIA_SEO_PERFORMANCE.md).
- **Validações:** `npm run lint` e `npm run build` passaram; ambos os cenários de `VITE_ENABLE_COMMERCIAL_INQUIRY` validados no build. Lighthouse/Core Web Vitals em navegador permanecem pendentes pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 9b) — Responsividade Vertical da Primeira Dobra e Visibilidade no SSG
- **Causa do corte em notebooks/desktops menores:** a Hero usava `md:min-h-[84vh]` sem descontar faixa promocional (`40 px`), Header (`96 px`), extensão da barra de reservas abaixo da hero (`~68 px`) e margem de segurança, além de `min-h` prevalecer sobre `max-h` em telas altas. No SSG, `initial={{ opacity: 0 }}` na Hero e `BookingSection` também escondia `<h1>` e CTAs no HTML inicial.
- **Solução CSS pura e SSG (`src/index.css`, `src/App.tsx`, `src/components/HeroSection.tsx`, `src/components/BookingSection.tsx`):**
  - Variáveis `--promo-h`, `--header-h`, `--booking-tail-h` e `--hero-safety-mb` aplicadas no `#app-root` (`.jk-first-fold-vars`) com media queries por altura (`min-height: 1000px`, `max-height: 850px`, `max-height: 720px`).
  - Altura desktop da Hero via `clamp(400px, calc(100dvh - var(--promo-h) - var(--header-h) - var(--booking-tail-h) - var(--hero-safety-mb)), 860px)`, preservando o mobile (`min-h-[82svh]`) e aproveitando o espaço automaticamente quando faixa promocional ou barra de reservas não estão presentes.
  - Título desktop com `clamp(3rem, min(4.8vw, 7.6vh), 4.75rem)` e margem inferior `md:pb-[var(--hero-safety-mb,36px)]` em `BookingSection`.
  - Removido `opacity: 0` da primeira dobra (`HeroSection` e `BookingSection`) para visibilidade imediata no HTML pré-renderizado e zero salto após `hydrateRoot`.
- **Validações:** `npm run lint` e `npm run build` passaram (`1.28s` + SSG `58,3 kB`), incluindo teste do build comercial (`VITE_ENABLE_COMMERCIAL_INQUIRY=true`). Medições de `getBoundingClientRect()` em navegador (`1280×600` a `2560×1440`) e zoom `100%`/`110%`/`125%` permanecem pendentes pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 10) — Correções Críticas e Altas da Auditoria Pré-Deploy (`C1`, `C2`, `A1`, `A4`)
- **C1 — Conteúdo pré-renderizado sem `opacity:0` (`src/components/ProgressiveReveal.tsx` + seções abaixo da dobra):**
  - Substituídos os wrappers `motion` com `initial={{ opacity: 0 }}` em `AccommodationSection.tsx`, `AmenitiesSection.tsx`, `LocationSection.tsx`, `InteractiveFaq.tsx` e `Footer.tsx` pelo componente `ProgressiveReveal` (melhoria progressiva: `opacity: 1` no SSR e na hidratação inicial, animando via `IntersectionObserver` somente elementos abaixo da dobra após hidratar, respeitando `prefers-reduced-motion`).
  - As 20 ocorrências de `opacity:0` em `dist/index.html` foram reduzidas para **0**.
- **C2 — Página 404 personalizada (`public/404.html`, `public/logo.webp`):**
  - Criado `public/404.html` estático (sem JS, `noindex, follow`, caminhos absolutos `/logo.webp` e `/favicon.png`, identidade visual creme + verde floresta + Lora/Inter) com botão **Voltar ao início** (`/`) para retorno HTTP 404 real na Vercel sem redirect catch-all.
- **A1 — Política de Privacidade atualizada (`src/components/PrivacyPolicy.tsx`):**
  - Atualizada para cobrir explicitamente seleção local de datas/hóspedes, redirecionamento para **WhatsApp** e **Airbnb** com parâmetros de entrada, saída e 2 adultos, **Vercel Web Analytics**, **Vercel Speed Insights**, **Google Fonts**, **Instagram**, **Google Maps** e **Waze** (incluindo rotas para a propriedade e pontos turísticos), preservando **Joel Júnior** como responsável e **GDR Tech** apenas como autoria técnica.
- **A4 — Pré-renderização de `/privacidade` (`scripts/prerender.mjs`, `src/entry-server.tsx`, `src/App.tsx`):**
  - `App.tsx` recebe `ssrPrivacyNode` apenas no servidor (`entry-server.tsx`), mantendo `PrivacyPolicy` em chunk lazy separado no cliente (`5,21 kB`) enquanto `scripts/prerender.mjs` pré-renderiza `dist/index.html` (`57,5 kB`) e `dist/privacidade/index.html` (`17,8 kB`) sem marcadores `<!--app-html-->` pendentes.
- **Validações:** `npm run lint`, `npm run build` padrão e `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` passaram com **0** ocorrências de `opacity:0`, `dist/404.html` e `/privacidade` pré-renderizados. Testes interativos no navegador permanecem pendentes pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 10b) — SEO Local, Metadados da Home e Dados Estruturados JSON-LD (`A2`)
- **Metadados da homepage alinhados (`index.html`, `src/App.tsx`, `src/config/site.ts`, `metadata.json`):**
  - `title` / `og:title` / `twitter:title`: `Chalé em Pirenópolis para Casal com Hidromassagem | Chalé JK`
  - `description` / `og:description` / `twitter:description`: `Chalé romântico em Pirenópolis com hidromassagem, cama queen size e deck privativo em meio à natureza, a 5 minutos do Centro Histórico. Consulte as datas.`
  - `canonical`: `https://www.chalejkpiri.com.br/`
  - Metadados de `/privacidade` e campanhas preservados sem alteração.
- **Coordenadas centrais e consistência (`src/config/site.ts`):**
  - Adicionado `SITE_CONFIG.location.coordinates` (`latitude: -15.862708`, `longitude: -48.977089`), derivando `wazeUrl` da mesma constante e mantendo consistência com Google Maps.
- **Gerador centralizado de JSON-LD (`src/utils/structuredData.ts`, `src/entry-server.tsx`, `scripts/prerender.mjs`):**
  - `@graph` preservado com `@id`s estáveis (`#website`, `#webpage`, `#lodging`, `#accommodation`).
  - `LodgingBusiness` (`Chalé JK Pirenópolis`) enriquecido com `GeoCoordinates` (`-15.862708, -48.977089`), `PostalAddress` (`Pirenópolis`, `GO`, `BR`), `hasMap`, `telephone: "+5562992600095"`, `sameAs` (Instagram e Airbnb oficiais) e `13` `LocationFeatureSpecification` confirmadas (incluindo Smart TV com streaming, enxoval, utensílios de cozinha e vista para a natureza).
  - `Accommodation` atualizado com `accommodationCategory: "Espaço inteiro"`, `1` quarto, `1` banheiro, `2 adultos`, `1 cama Queen size` e `amenityFeature` confirmadas, sem inventar endereço de rua, CEP, preços, avaliações ou horários de check-in/out.
  - Propriedade `image` de `LodgingBusiness` e `Accommodation` injetada dinamicamente na pré-renderização com **7 fotografias reais** da acomodação (`hidromassagem`, `fachada`, `deck-madeira`, `sala`, `quarto`, `cozinha`, `banheiro`) usando as URLs com hash real de `dist/assets/` (`1080×1440` `.webp`).
- **Auditoria de `alt` e referências legadas:** todos os atributos `alt` em `src/data/gallery.ts`, `HeroSection.tsx`, `Logo.tsx`, `PhotoLightbox.tsx` e `public/404.html` estão naturais em português, fiéis ao conteúdo visual e sem repetição artificial de palavras-chave.
- **Validações:** `npm run lint`, `npm run build` e `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` passaram; script de validação confirmou JSON-LD válido, `@id`s íntegros, coordenadas exatas, todas as 7 imagens existentes em `dist/assets/`, `0` ocorrências de `opacity:0` em `dist/index.html` (`61,3 kB`) e `dist/privacidade/index.html` (`17,8 kB`), e `dist/404.html` com `noindex`. Validação externa no Rich Results Test / Schema Markup Validator e navegador ao vivo permanece pendente para após a publicação ou túnel público.


---

## Fase 2 (Etapa 10c) — Performance, Fontes Locais, Cache Vercel e Limpeza de Dependências
- **Fontes locais WOFF2 (`public/fonts/`, `src/index.css`, `index.html`, `privacidade/index.html`, `public/404.html`, `PrivacyPolicy.tsx`):**
  - Baixados os arquivos oficiais variáveis (`latin`, suporte completo ao pt-BR) `inter-v21-latin.woff2` (`47 KB`), `lora-v37-latin.woff2` (`37 KB`) e `lora-v37-latin-italic.woff2` (`40 KB`) com `font-display: swap` e `<link rel="preload" as="font" crossorigin>`, removendo todas as requisições externas ao Google Fonts.
- **Hero LCP (`src/entry-server.tsx`, `scripts/prerender.mjs`):**
  - Injetados exclusivamente em `dist/index.html` dois `<link rel="preload" as="image" fetchpriority="high">` com media queries mutuamente exclusivas (`(min-width: 768px)` → `/background.webp`; `(max-width: 767px)` → `imagesrcset` de `fachada-{600,1080,1800}.webp`), evitando downloads cruzados ou duplicados.
- **Limpeza de dependências (`package.json`, `package-lock.json`, `tsconfig.json`):**
  - Removidos 121 pacotes não utilizados (`@google/genai`, `express`, `dotenv`, `@types/express`, `bun-types`, `autoprefixer`, `esbuild` e `vite` duplicado em `dependencies`), ajustando `tsconfig.json` para `"types": ["node"]`.
- **Cache na Vercel (`vercel.json`):**
  - Configurado `Cache-Control: public, max-age=31536000, immutable` para `/assets/(.*)` e `/fonts/(.*)`, `max-age=86400, stale-while-revalidate=604800` para `/background.webp`, `/logo.webp` e `/favicon.png`, e `max-age=0, must-revalidate` para HTML, `sitemap.xml` e `robots.txt`.
- **Relatório e validações:** criado [RELATORIO_PERFORMANCE_2026.md](docs/auditorias/RELATORIO_PERFORMANCE_2026.md). `npm run lint`, `npm run build` e `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` (último build mantido em modo comercial) passaram com todas as verificações programáticas aprovadas; medições Lighthouse/CrUX em navegador permanecem pendentes pós-deploy.


---

## Fase 2 (Etapa 11) — Atualização Definitiva do Conteúdo Comercial (Dados Confirmados com o Proprietário)
- **Configurações e modelagem (`src/config/booking.ts`, `src/types/booking.ts`, `src/config/site.ts`, `src/data/accommodation.ts`):**
  - Registrada abertura comercial em `2026-12-26` (`BOOKING_CONFIG.openingDate`), sem alterar regras do calendário nesta etapa.
  - Registrados sinal de `30%` em até `24h`, taxa de limpeza inclusa (`cleaningFeeCents: 0`), meios de pagamento (`pix`, `cash`, `credit_card`, `debit_card`), ausência de caução (`noSecurityDeposit: true`) e dados contratuais internos (nome, CPF, e-mail, telefone — sem formulário no site).
  - Atualizados área total (`100 m²` / `85 m²` internos + deck `2,20 × 8,50 m`), atendimento 24h no WhatsApp, check-in `14:00`, check-out `11:00`, política de cancelamento/remarcação (7 dias / crédito 6 meses) e indisponibilidade para pets, crianças, bebês e visitas externas.
- **Comodidades (`src/data/amenities.ts`, `src/components/AmenityIcon.tsx`, `src/types/accommodation.ts`):**
  - Atualizados os 8 destaques da home (`Cama queen size`, `Hidromassagem aquecida`, `Ar-condicionado`, `Wi-Fi de 200 Mbps`, `Cozinha equipada`, `Rede suspensa`, `Fogueira com lenha inclusa`, `Estacionamento privativo`).
  - Modal organizado em 7 categorias (`Quarto e conforto`, `Banheiro e hidromassagem`, `Cozinha`, `Entretenimento e conectividade`, `Área externa`, `Acesso e estacionamento`, `Segurança e privacidade`) + bloco transparente de acessibilidade e privacidade.
- **Copy comercial e Localização (`HeroSection.tsx`, `AccommodationSection.tsx`, `AmenitiesSection.tsx`, `LocationSection.tsx`):**
  - Atualizados subtítulo da hero, descrição de *Conheça o Chalé JK*, descrição de *Comodidades* e resumo de acesso (`~300 m` de estrada de terra acessível a carros baixos, transporte por app e entregas locais, sem endereço textual nem nome de fazenda).
- **FAQ (`src/data/faq.ts`, `src/components/InteractiveFaq.tsx`):**
  - Reestruturado com 15 perguntas confirmadas (7 visíveis inicialmente + botão acessível *"Ver todas as dúvidas"* mantendo as 15 no HTML pré-renderizado, sem regra sobre fumo e sem itens não confirmados).
- **SEO JSON-LD (`src/utils/structuredData.ts`) e Documentação ([REGRAS_COMERCIAIS.md](docs/comercial/REGRAS_COMERCIAIS.md), [PENDENCIAS_PROPRIETARIO.md](docs/comercial/PENDENCIAS_PROPRIETARIO.md), [AUDITORIA_COMERCIAL_FINAL.md](docs/auditorias/AUDITORIA_COMERCIAL_FINAL.md)):**
  - JSON-LD atualizado com todas as comodidades confirmadas, `floorSize` (`100` m²), `checkinTime`, `checkoutTime` e `petsAllowed: false`.
  - Pendências futuras registradas: tarifas dinâmicas, simulador de valores, descontos comerciais, sincronização iCal (sem link privado no repositório), ativação do Réveillon e fotos definitivas.


---

## Fase 2 (Etapa 12) — Refinamento do Modal de Comodidades e Motor de Tarifas
- **Modal de Comodidades (`src/data/amenities.ts`):**
  - Eliminadas redundâncias entre `cama-queen-size` e `enxoval-cama`, e entre `cooktop` e `eletrodomesticos-cozinha`; removidas as notas *"Disponível a partir da abertura em 26/12/2026"* de `guarda-roupas` e `secador-cabelo`, adotando títulos curtos e descrições complementares.
- **Motor de Tarifas e Regras Comerciais (funções puras em TypeScript):**
  - Criados `src/types/pricing.ts`, `src/config/pricing.ts`, `src/config/holidays.ts`, `src/config/availability.ts`, `src/utils/bookingRules.ts` e `src/utils/pricing.ts`.
  - Implementadas tarifas por dia da semana em centavos (`R$ 649` seg–qua, `R$ 749` qui–sex, `R$ 799` sáb–dom), feriados (`R$ 899`/noite em toda a reserva sem desconto), Réveillon 2027 (`R$ 1.249`/noite no pacote de 3 noites a partir de `29/12/2026`, consulta manual para entradas anteriores atravessando a virada), desconto de `10%` para `3+` noites elegíveis, abertura em `26/12/2026`, bloqueio semiaberto `23/01/2027 → 24/01/2027` e cálculo de sinal (`30%`) + saldo garantindo `sinal + saldo = total`.
  - Cadastrados feriados oficiais nacionais e municipal de Pirenópolis (`07/10`) para 2026–2028; pontos facultativos (Carnaval e Corpus Christi) mantidos inativos para ativação comercial opcional.
- **Testes e Documentação (`tests/pricing.test.ts`, [GUIA_TARIFAS.md](docs/guias/GUIA_TARIFAS.md), [REGRAS_COMERCIAIS.md](docs/comercial/REGRAS_COMERCIAIS.md)):**
  - **19 testes automatizados** (`npx tsx --test tests/pricing.test.ts`) cobrindo todos os cenários obrigatórios (diárias, finais de semana, feriados, check-out em feriado, Réveillon com/sem noites adicionais, bloqueio `23/01`, arredondamento, ano bissexto `2028` e fuso `America/Sao_Paulo`): **19/19 aprovados**.
  - **Ajuste complementar (Etapa 12b):** confirmada definitivamente a estadia mínima de `2` noites para sexta, sábado e domingo (`[5, 6, 0]`, bloqueando domingo→segunda de 1 noite) e `1` noite de segunda a quinta; mantida a Opção A do Réveillon (10% apenas nas noites adicionais, sujeita à confirmação definitiva do proprietário); e padronizada toda referência pública da internet para **"Wi-Fi de alta velocidade"** (sem menção numérica de velocidade em HTML, destaques, modal ou JSON-LD).


---

## Fase 2 (Etapa 13 / Prompt 10.7) — Simulador de Valores e Orçamento Automático no WhatsApp
- **Integração única com `calculatePricingQuote()`:**
  - Removida a função obsoleta `calculateBookingEstimate` de `src/utils/currency.ts` (preservando `formatCurrencyBRL` e `isPromotionActive`), garantindo zero lógica financeira duplicada nos componentes React.
  - Adicionado `buildQuoteBreakdownLines()` em `src/utils/pricing.ts` para agrupar diárias iguais, diárias mistas, feriados, pacote de Réveillon, diárias adicionais e descontos de forma consistente entre interface e WhatsApp.
- **Calendário (`src/components/BookingCalendar.tsx`):**
  - Integrado a `OPENING_DATE` (`26/12/2026`), `getAllBlockedPeriods()` (intervalos semiabertos `[startDate, endDate)` mantendo `23/01/2027` livre para check-out quando a entrada for anterior) e `calculatePricingQuote()`.
  - Mensagens contextuais discretas em área com altura reservada (sem saltos de layout), permitindo selecionar períodos com `requiresManualConsultation` para encaminhamento manual.
- **Modal de Orçamento (`src/components/BookingSummaryModal.tsx`) e WhatsApp (`src/utils/whatsapp.ts`):**
  - Evoluído mantendo identidade visual creme/verde floresta, Lora/Inter, valores tabulares sem quebra de linha, linha de desconto discreta apenas quando aplicável, `Taxa de limpeza: Inclusa`, `Total estimado`, `Sinal de 30%`, `Restante no check-in`, condições de pagamento e disclaimer comparativo com Airbnb (sem enviar valores na URL do Airbnb).
  - Tratamento dedicado para `requiresManualConsultation` sem inventar `R$ 0,00`.
  - Mensagem do WhatsApp sem emojis e com UTF-8 limpo adaptada para orçamento calculado ou consulta manual.
- **Validações:** `npm run lint`, `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` e **29 testes automatizados** (`tests/pricing.test.ts` + `tests/bookingIntegration.test.ts`, incluindo todos os 10 cenários obrigatórios) passaram com **29/29 aprovados**. Testes visuais em navegador nas viewports `360×800` a `2560×1440` permanecem pendentes pela ausência de Chrome com depuração remota neste ambiente.


---

## Fase 2 (Etapa 14 / Prompt 10.7.1) — Finalização Comercial da Campanha de Réveillon 2027
- **Ativação condicional e fonte única (`src/config/features.ts`, `src/data/promotions.ts`, `src/types/promotion.ts`):**
  - `promotionsEnabled` vinculado a `ENABLE_COMMERCIAL_INQUIRY` (oculto em pré-lançamento, ativo no build comercial sem depender de `VITE_PREVIEW_PROMOTIONS`).
  - `reveillon-2027` (`status: 'active'`, `/reveillon-em-pirenopolis`) configurado com `flexibleDates` e valores derivados diretamente de `PRICING_CONFIG.reveillonPackage` (`R$ 3.747,00` pelas 3 noites, sinal `30%`, `2` adultos, entrada a partir de `29/12/2026`, noite obrigatória da virada `31/12/2026`).
  - Refinada a seção *Momentos para compartilhar* apenas com experiências confirmadas (hidromassagem aquecida, deck com rede suspensa, fogueira com varal de luzes e kit de lenha).
- **Calendário, Modal e WhatsApp em contexto de campanha (`BookingCalendar.tsx`, `BookingSummaryModal.tsx`, `PromotionPackage.tsx`, `whatsapp.ts`):**
  - `PromotionPackage` atualizado com 3 colunas (`Entrada`, `Estadia mínima`, `Hóspedes`), bloco financeiro real (`R$ 3.747,00`, sinal `R$ 1.124,10`, saldo `R$ 2.622,90`) e botões **Escolher datas** + **Consultar pelo WhatsApp**.
  - `BookingCalendar` reutilizado via `campaignMode` (exibe dez/2026 e jan/2027, restringe entradas elegíveis e exige inclusão da noite da virada + mínimo de 3 noites sem afetar o calendário da homepage).
  - `BookingSummaryModal` reutilizado com título *"Seu Réveillon no Chalé JK"* e mensagem WhatsApp específica (com ou sem datas selecionadas, sem emojis).
- **Encerramento automático, SEO e SSG (`promotions.ts`, `reveillon-em-pirenopolis/index.html`, `vite.config.ts`, `vercel.json`, `entry-server.tsx`, `prerender.mjs`):**
  - `resolveEffectivePromotionStatus()` encerra automaticamente após `31/12/2026` (`America/Sao_Paulo`) e marca `sold_out` se `mandatoryTurnNight` estiver bloqueada (preparado para futura integração iCal).
  - Pré-renderização e `dist/sitemap.xml` geram `/reveillon-em-pirenopolis` no build comercial e removem a rota/URL automaticamente no build de pré-lançamento.


---

## Fase 2 (Etapa 15 / Prompt 10.8) — Integração Automática do Calendário Airbnb via iCal
- **Camada Serverless e Parser (`api/availability.ts`, `server/airbnbCalendar.ts`, `server/calendarParser.ts`, `vite.config.ts`):**
  - Adicionada dependência `node-ical` (`+5` pacotes) para parsing RFC 5545 confiável (`VCALENDAR`/`VEVENT`, `VALUE=DATE`, `UTC`/`TZID` convertidos para `America/Sao_Paulo`, `STATUS:CANCELLED`, `TRANSP:TRANSPARENT`, eventos duplicados/consecutivos/sobrepostos e rejeição de HTML/respostas inválidas).
  - Endpoint `GET /api/availability` lê exclusivamente `process.env.AIRBNB_ICAL_URL` (sem prefixo `VITE_`, documentado em `.env.example` vazio), valida HTTPS + domínio oficial do Airbnb, limita redirecionamentos (`3`), timeout (`8 s`) e tamanho (`2 MB`), aplica cache compartilhado na Vercel Edge (`s-maxage=900`, `stale-while-revalidate=1800`) e retorna somente `{ status, updatedAt, lastAttemptAt, blockedPeriods: [{ startDate, endDate }] }`.
  - Middleware em `vite.config.ts` reutiliza o mesmo handler em `npm run dev` na porta `3000`.
- **Integração no Frontend (`src/services/availability.ts`, `src/hooks/useAvailability.ts`, `BookingCalendar.tsx`, `BookingSummaryModal.tsx`, `App.tsx`, `PromotionPage.tsx`, `PromotionPackage.tsx`):**
  - Store singleton com deduplicação de requisições e preservação de bloqueios anteriores (`stale`) e manuais (`23/01/2027 → 24/01/2027`) em falhas temporárias.
  - `BookingCalendar` e `BookingSummaryModal` integram bloqueios externos mantendo `startDate` livre para check-out válido, invalidando orçamentos caso uma revalidação em segundo plano detecte indisponibilidade e permitindo consulta manual pelo WhatsApp em caso de falha.
  - `hasEligibleFlexibleCombination()` em `src/utils/promotions.ts` verifica tanto a noite da virada quanto a existência de alguma combinação válida de 3 noites para o Réveillon, sem transformar falhas temporárias em `sold_out`.
- **Documentação e Testes:** criado [GUIA_SINCRONIZACAO_AIRBNB.md](docs/guias/GUIA_SINCRONIZACAO_AIRBNB.md) e [tests/icalAvailability.test.ts](tests/icalAvailability.test.ts) com fixtures sintéticas.
- **Estabilização e Refinamento (Etapa 15b / Prompt 10.8.1):**
  - Coordenador único em `src/services/availability.ts` com timer compartilhado de 15 min apenas em abas visíveis, listeners `visibilitychange` e `online`, checagem de expiração por `updatedAt`, backoff progressivo (`30s → 1m → 2m → 5m`) e `refresh` estabilizado com `useCallback` em `useAvailability.ts`.
  - `Cache-Control` ajustado para `public, max-age=0, s-maxage=900, stale-while-revalidate=60` em `server/airbnbCalendar.ts` para evitar acúmulo de staleness entre navegador e CDN.
  - Tratamento eficiente de bloqueios prolongados (> 1 ano) e meses totalmente indisponíveis (`isMonthFullyUnavailable`) com aviso amigável e link discreto de WhatsApp no `BookingCalendar.tsx`.
  - Testes complementares adicionados em `tests/availabilityStabilization.test.ts`.


---

## Fase 2 (Etapa 16) — Ajustes Finais Pré-Deploy (`P1.1`, `P2.1`, `P2.3`)
- **P1.1 — Pré-renderização promocional sem `opacity: 0`:**
  - `PromotionAnnouncement.tsx` e `PromotionHero.tsx` passam a renderizar visíveis imediatamente no HTML estático; `PromotionBanner.tsx`, `PromotionPackage.tsx` e `PromotionPage.tsx` migrados para `ProgressiveReveal`, zerando as ocorrências de `opacity: 0` em `dist/index.html` (`84,1 kB`), `dist/privacidade/index.html` (`17,8 kB`) e `dist/reveillon-em-pirenopolis/index.html` (`27,1 kB`).
- **P2.1 — Proteção de disponibilidade da campanha:**
  - `BookingCalendar` no modo de campanha aguarda `availabilityStatus !== 'loading'` antes de validar a seleção de datas do Réveillon; `PromotionPackage` fecha calendário/resumo caso a sincronização confirme indisponibilidade (`sold_out`/`ended`) e preserva consulta pelo WhatsApp em falhas de rede.
- **P2.3 — Consistência editorial (`src/data/accommodation.ts`):**
  - `ACCOMMODATION.shortDescription` atualizada para *"Chalé para casais em Pirenópolis, com hidromassagem aquecida, deck de madeira e uma vista privilegiada para a natureza."*
- **Documentação e validações:** criado [CHECKLIST_PUBLICACAO.md](docs/guias/CHECKLIST_PUBLICACAO.md) e atualizado [AUDITORIA_FINAL_DEPLOY.md](docs/auditorias/AUDITORIA_FINAL_DEPLOY.md). `npm run lint`, **51/51 testes**, `npm run build` (pré-lançamento) e `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` (comercial) aprovados sem vazamentos. Projeto pronto para o Preview Deployment da Vercel.
- **Correção P1.2 (ESM Serverless na Vercel — `20/12/2026`):** corrigido `ERR_MODULE_NOT_FOUND` em `GET /api/availability` no Preview da Vercel adicionando extensões `.js` explícitas nos imports relativos da cadeia server-side (`api/availability.ts`, `server/airbnbCalendar.ts`, `server/calendarParser.ts`), validado em compilação + execução direta em Node.js ESM puro (`HTTP 200`).
- **Refinamento visual da Hero de Réveillon 2027 (`/reveillon-em-pirenopolis` — `20/12/2026`):**
  - Substituída a antiga composição de duas colunas por hero full-bleed em `PromotionHero.tsx` utilizando a fotografia real `deck-madeira` (centralizada em `theme.heroImageSlug` de `src/data/promotions.ts`), com degradê horizontal em verde profundo no desktop e degradê vertical no mobile.
  - Link discreto *"Voltar para o Chalé JK"* integrado no topo da hero (removendo a faixa separada em `PromotionPage.tsx`).
  - Hierarquia comercial derivada exclusivamente de `campaign` (`RÉVEILLON 2027 · PIRENÓPOLIS, GO`, *"Uma virada de ano só de vocês."*, `3 noites · 2 adultos · A partir de 29/12`, `R$ 3.747,00` pelo pacote para o casal, CTAs **Conhecer o pacote** e **Consultar pelo WhatsApp**), ocultando oferta ativa quando `effectiveStatus` for `sold_out` ou `ended`, com `0` ocorrências de `opacity: 0` no SSR.

- Cama queen size. Omitir a menção à taxa de limpeza no site e no WhatsApp, mantendo preços e orientação de organização no check-out.

---

## Fase 3 — SEO Técnico, Dados Estruturados da Campanha de Réveillon (`21/12/2026`)
- **Auditoria Técnica ([AUDITORIA_SEO_TECNICA_2026-12-21.md](docs/auditorias/AUDITORIA_SEO_TECNICA_2026-12-21.md)):** diagnóstico completo em modo somente leitura cobrindo renderização, indexação, metadados, SEO semântico, JSON-LD, performance, SEO local e rastreamento de conversão.
- **JSON-LD da Página Promocional `/reveillon-em-pirenopolis` (`src/utils/structuredData.ts`, `reveillon-em-pirenopolis/index.html`, `src/entry-server.tsx`, `scripts/prerender.mjs`, `src/App.tsx`):**
  - Refatorado `structuredData.ts` para compartilhar a identidade da hospedagem (`#website`, `#lodging`, `#accommodation`) sem duplicação entre rotas.
  - Adicionado `buildPromotionStructuredData()` / `serializePromotionStructuredData()` gerando `@graph` com `WebSite`, `WebPage`, `BreadcrumbList` (`Início` > `Réveillon em Pirenópolis`), `LodgingBusiness`, `Accommodation` e `Offer` (somente quando `EFFECTIVE_FEATURES.promotionsEnabled` e `resolveEffectivePromotionStatus()` é `'active'`).
  - `Offer` deriva valores diretamente de `PRICING_CONFIG.reveillonPackage` e `PROMOTIONS` (`price: "3747.00"`, `priceCurrency: "BRL"`, `eligibleQuantity: 3` noites, `priceSpecification: "1249.00"` por noite), descrevendo regras flexíveis (entrada a partir de `29/12/2026` e noite obrigatória de `31/12/2026`) sem fixar período artificial nem declarar `availability` não verificada.
  - Integrado na pré-renderização (`scripts/prerender.mjs` + `reveillon-em-pirenopolis/index.html` via `<!--app-json-ld-->`) e na navegação client-side (`syncHeadStructuredData()` em `src/App.tsx`, atualizando um único `<script type="application/ld+json">` entre `/`, `/reveillon-em-pirenopolis` e `/privacidade`, incluindo reavaliação quando o iCal retornar `sold_out`).
  - Validado `npm run lint`, `VITE_ENABLE_COMMERCIAL_INQUIRY=false npm run build` (rota promocional omitida) e `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` (`dist/reveillon-em-pirenopolis/index.html` com `43,8 kB`, 1 script JSON-LD válido e sem regressões nas demais páginas).
- **SEO Semântico e Metadados da Home (Etapa SEO 03.3 — `21/12/2026`):**
  - Centralizado `homeTitle` em `SITE_CONFIG` (`src/config/site.ts`), alinhando `index.html`, `metadata.json`, `src/App.tsx` e `src/utils/structuredData.ts`:
    - `<title>` / `og:title` / `twitter:title`: `Chalé em Pirenópolis com Hidromassagem | Chalé JK`
    - `<meta name="description">` / `og:description` / `twitter:description`: `Chalé romântico em Pirenópolis para dois, com hidromassagem aquecida, vista panorâmica e deck privativo. A 5 minutos do Centro Histórico. Consulte as datas.`
  - Preservado o `H1` (`Seu refúgio a dois em Pirenópolis`) e atualizado o subtítulo em `HeroSection.tsx` para *"Uma cabana romântica para dois, com hidromassagem aquecida e vista para a natureza, a 5 minutos de carro do Centro Histórico."*
  - Preservado o `H2` (`Conheça o Chalé JK`) e atualizada a descrição introdutória em `AccommodationSection.tsx` para *"Um chalé privativo em Pirenópolis, pensado para casais que buscam tranquilidade e conexão com a natureza. A arquitetura em madeira, as amplas janelas de vidro e o deck com vista panorâmica tornam cada momento a dois ainda mais especial."*
  - Adicionado `aria-labelledby` em `#hero` e `#o-chale`; mantidas intactas as imagens de compartilhamento, a campanha de Réveillon e `/privacidade`.
- **Otimização Semântica das Comodidades (Etapa SEO 03.4 — `21/12/2026`):**
  - Atualizado exclusivamente o parágrafo introdutório de `src/components/AmenitiesSection.tsx` (mantendo o `H2` *"Conforto em cada detalhe"*, os 8 destaques, o grid, os ícones, o modal e os estilos intactos): *"Aproveitem a hidromassagem aquecida para dois, descansem na rede suspensa e desfrutem de noites junto à fogueira. O chalé conta ainda com cama queen size e cozinha equipada para preparar suas refeições."*
  - Validado `npm run lint`, `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` e presença do texto no HTML pré-renderizado de `dist/index.html`.
- **Otimização de Open Graph e Twitter Cards (Etapa SEO 03.5 — `21/12/2026`):**
  - Geradas duas imagens JPEG `1200×630` a partir das fotografias reais do projeto via `sharp` (sem textos/logotipos e sem modificar os originais):
    - `public/og/chale-jk.jpg` (`123,0 KB`), derivada de `public/background.webp`.
    - `public/og/reveillon-pirenopolis.jpg` (`177,1 KB`), derivada de `src/assets/images/accommodation/deck-madeira-1800.webp`.
  - Atualizadas todas as tags `og:image`, `og:image:secure_url`, `og:image:width`, `og:image:height`, `og:image:type`, `og:image:alt`, `twitter:card`, `twitter:image` e `twitter:image:alt` em `index.html`, `reveillon-em-pirenopolis/index.html` e `src/App.tsx` com URLs absolutas de `https://www.chalejkpiri.com.br`.
- **Atualização Visual com as 14 Fotografias Oficiais da Acomodação Finalizada (`27/12/2026`):**
  - `src/data/gallery.ts` reestruturado para as 14 fotografias oficiais em três resoluções (`-600.webp`, `-1080.webp`, `-1800.webp` — 42 arquivos WebP em `src/assets/images/accommodation/`, após remoção dos 15 arquivos temporários `cozinha`, `escada`, `vista-quarto`, `espaco-interno` e `deck-madeira`).
  - `MOSAIC_FEATURED_SLUGS` definido como `['hidromassagem', 'fachada-horizontal', 'quarto-horizontal', 'sala-horizontal', 'mesa-horizontal']` (principal 3:4 à esquerda + 4 horizontais 4:3 em 2×2 à direita), respeitando proporções de cada slot.
  - `HeroSection.tsx`: atualizado para a nova fachada ao entardecer (`public/background.webp` `1920×1440` no desktop; `fachada` 3:4 no mobile), `object-[50%_52%] md:object-[50%_46%]`, overlay suavizado para fotografia noturna/entardecer e `alt` descritivo atualizado.
  - `src/data/promotions.ts` e `PromotionHero.tsx`: `bannerImageSlug` atualizado para `fachada-horizontal`, `heroImageSlug` para `sala-horizontal`, `moments` usando `hidromassagem` e `fachada`, e overlay calibrado para o entardecer.
  - `PhotoLightbox.tsx`: dimensões intrínsecas calculadas dinamicamente pela proporção de cada item (`1800×2400` para verticais 3:4 e `1800×1350` para horizontais 4:3), preservando visualização integral sem distorção.
  - `src/utils/structuredData.ts`, `index.html`, `reveillon-em-pirenopolis/index.html` e `src/App.tsx`: IDs de fotos no JSON-LD e `og:image:alt` / `twitter:image:alt` atualizados para as novas fotografias.
  - Validações: `npm run lint` e `VITE_ENABLE_COMMERCIAL_INQUIRY=true npm run build` aprovados (`42` WebPs em `accommodation/`, `0` referências antigas em `dist/`); inspeção ao vivo via Chrome DevTools MCP pendente por ausência de `DevToolsActivePort` ativo no ambiente.
- **Refinamento Técnico — Hidratação, Contraste WCAG 2.2 AA e Sitemap (`27/12/2026`):**
  - **Hidratação (`src/App.tsx`):** `ssrPrivacyNode` e `ssrPromotionNode` foram envolvidos pelas mesmas fronteiras `<Suspense>` utilizadas no cliente (`React.lazy`), fazendo o `renderToString` emitir os delimitadores `<!--$-->...<!--/$-->` em `dist/privacidade/index.html` e `dist/reveillon-em-pirenopolis/index.html` e eliminando a divergência estrutural responsável pelo `Minified React error #418`.
  - **Contraste WCAG 2.2 AA:** ajustadas opacidades abaixo de `4,5:1` mantendo a paleta e o visual aprovados:
    - `Footer.tsx`: títulos `text-brand-cream/55` (`4,32:1`) e ícone `text-brand-cream/65` -> `text-brand-cream/75` (`6,55:1` sobre `#2A4128`).
    - `Header.tsx`: links desktop `text-brand-dark/70` (`4,37:1`) -> `text-brand-dark/80` (`5,76:1` sobre `#F7F5EF`).
    - `BookingBar.tsx`, `BookingCalendar.tsx`, `AccommodationSection.tsx`, `BookingSummaryModal.tsx`, `PromotionPackage.tsx` e `AmenitiesModal.tsx`: `text-brand-dark/55`, `/65` e `/70` -> `text-brand-dark/75` (`5,01:1` sobre `#F7F5EF`, `5,24:1` sobre `#FFFFFF`, `4,69:1` sobre `#ECE9DF`).
  - **Sitemap (`src/config/site.ts`, `src/utils/sitemap.ts`, `src/entry-server.tsx`, `scripts/prerender.mjs`, `public/sitemap.xml`):** criada a configuração centralizada `PAGE_LAST_MODIFIED` (`home: '2026-12-27'`, `reveillon-em-pirenopolis: '2026-12-27'`, `privacy: '2026-12-19'`) e `buildSitemapXml()`, omitindo `<lastmod>` quando a data for `null` ou ausente.
  - **Testes e build:** adicionados 3 testes em `tests/seoAndSitemap.test.ts`; `npm run lint`, **54/54 testes** (`node --import tsx --test tests/*.test.ts`) e `VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false npm run build` aprovados.
  - **Pendência:** validação ao vivo no navegador (console após hidratação nas rotas `/`, `/privacidade`, `/reveillon-em-pirenopolis`, axe-core e 7 viewports) aguarda ambiente com Google Chrome / `DevToolsActivePort` disponível.
- **Refinamento Técnico — Performance de Carregamento e JS Inicial (`27/12/2026`):**
  - **Otimização do Motion (`src/App.tsx`, `Header.tsx`, `AccommodationSection.tsx`, `InteractiveFaq.tsx`, `PromotionFaq.tsx`, `BookingCalendar.tsx`, `BookingSummaryModal.tsx`, `AmenitiesModal.tsx`, `PhotoLightbox.tsx`):** migração de `motion.*` para `<LazyMotion features={domAnimation} strict>` + `m.*`, eliminando o módulo `domMax` do bundle inicial via tree-shaking.
  - **Redução medida do JS principal (`VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false npm run build`):** `main-*.js` reduzido de `494,80 kB` (`153,08 kB` gzip) para `447,52 kB` (`139,36 kB` gzip) — economia de **47,28 kB brutos / 13,72 kB gzip (-8,96%)**, mantendo `0` requisições sequenciais adicionais e todos os chunks lazy intactos (`BookingCalendar` `92,24 kB`, `PromotionPage` `22,15 kB`, `BookingSummaryModal` `9,78 kB`, `PhotoLightbox` `7,21 kB`, `AmenitiesModal` `5,34 kB`, `PrivacyPolicy` `5,10 kB`).
  - **Carregamento progressivo no carrossel mobile (`AccommodationSection.tsx`):** os 14 slides mobile deixam de montar todas as 14 tags `<img>` simultaneamente na abertura; inicialmente apenas os slides `0` e `1` renderizam `<img>` (`loading="lazy"`), montando os slides adjacentes (`prev`/`next`) conforme a navegação e preservando `aspect-[3/4]` sem CLS.
  - **Validações:** `npm run lint` e **54/54 testes** (`node --import tsx --test tests/*.test.ts`) aprovados; medições de laboratório Lighthouse / CrUX ao vivo permanecem pendentes por ausência de `DevToolsActivePort` ativo neste ambiente. Atualizado também `docs/auditorias/RELATORIO_PERFORMANCE_2026.md`.
- **Refinamento Técnico — Confiabilidade da Disponibilidade Airbnb iCal (`27/12/2026`):**
  - **Cache reduzido de 15 min para 5 min (`server/airbnbCalendar.ts`, `src/services/availability.ts`):** `s-maxage=300, stale-while-revalidate=30` na Edge da Vercel e `AVAILABILITY_REFRESH_INTERVAL_MS = 5 * 60 * 1000` no cliente.
  - **Revalidação ao abrir o resumo (`BookingSummaryModal.tsx`, `useAvailability.ts`, `BookingSection.tsx`, `PromotionPackage.tsx`):** `SUMMARY_REVALIDATE_MAX_AGE_MS = 60_000` (1 min) revalida em segundo plano ao abrir o resumo, exibindo indicador discreto (`isRevalidatingAvailability`) sem travar a interface e bloqueando o envio do orçamento se o período passar a `BLOCKED_PERIOD`.
  - **Resiliência no cliente (`src/services/availability.ts`):** timeout de `10 s` via `AbortController`, guarda monotônica por `updatedAt` contra respostas fora de ordem e mensagem não técnica para `error`/`unconfigured` no resumo direcionando ao WhatsApp sem afirmar disponibilidade confirmada.
  - **Testes e documentação:** adicionados 2 novos testes em `tests/availabilityStabilization.test.ts` (**56/56 testes aprovados**), atualizados `docs/guias/GUIA_SINCRONIZACAO_AIRBNB.md` e `npm run lint` + `VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false npm run build` aprovados.
  - **Correção complementar (`27/12/2026`):**
    - `BookingSummaryModal.tsx`: botão principal do WhatsApp é substituído por `<button disabled aria-disabled="true">` com as mesmas dimensões e texto *"Verificando disponibilidade..."* enquanto `isRevalidatingAvailability` ou `availabilityStatus === 'loading'` estiver ativo; após concluir, libera consulta normal (ou bloqueia se `BLOCKED_PERIOD`).
    - `BookingCalendar.tsx` e `BookingSummaryModal.tsx`: estados `stale`, `error` e `unconfigured` exibem a mensagem amigável *"Precisamos confirmar a disponibilidade dessas datas com o anfitrião."* mantendo consulta manual via WhatsApp e os últimos bloqueios conhecidos.
    - `src/services/availability.ts`: estratégia conservadora impede que uma resposta `unconfigured` posterior a uma sincronização bem-sucedida apague bloqueios já carregados (preservando-os como `stale`).
    - Adicionado teste 9 em `tests/availabilityStabilization.test.ts` (**57/57 testes aprovados**).
- **Refinamento Técnico — SEO Local, Identidade Comercial e Metadados SPA (`27/12/2026`):**
  - **Desambiguação e identidade comercial (`src/utils/structuredData.ts`, `index.html`, `privacidade/index.html`, `reveillon-em-pirenopolis/index.html`):**
    - `WebSite` e `LodgingBusiness` unificados com `name: "Chalé JK Pirenópolis"`, `alternateName: ["Chalé JK", "Chalé JK Piri"]`, `logo` (`ImageObject` para `/logo.webp`), `currenciesAccepted: "BRL"`, `paymentAccepted: "Pix, Dinheiro, Cartão de Crédito"` e `knowsLanguage: "pt-BR"`, mantendo `@id`s consistentes (`#website`, `#lodging`, `#accommodation`, `#logo`) e sem avaliações fictícias.
    - `og:site_name` e `meta[name="author"]` padronizados para `Chalé JK Pirenópolis` nas 3 entradas HTML.
  - **Consistência na navegação SPA (`src/App.tsx`, `privacidade/index.html`):** adicionadas tags completas de `og:image`, `og:image:secure_url`, `og:image:alt` e `twitter:*` em `privacidade/index.html` e `ROUTE_META.privacidade`, impedindo que a imagem da campanha de Réveillon permaneça ao navegar para `/privacidade`.
  - **Estratégia pós-Réveillon:** após `31/12/2026` (`America/Sao_Paulo`), `resolveEffectivePromotionStatus()` encerra a oferta em runtime (`ended`) e remove `Offer` do JSON-LD; no próximo build/deploy (`scripts/prerender.mjs`), `/reveillon-em-pirenopolis` é removida automaticamente de `dist/` e de `dist/sitemap.xml`, mantendo o código da campanha reutilizável em `src/data/promotions.ts` para futuras temporadas.
  - **Validações:** adicionados 2 testes de regressão em `tests/seoAndSitemap.test.ts` (**59/59 testes aprovados**), `npm run lint` e `VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false npm run build` aprovados.
- **Integração do Google Analytics 4 e Consent Mode v2 (`27/12/2026`):**
  - **Módulos dedicados (`src/services/consent.ts`, `src/services/analytics.ts`):**
    - Implementado Google Consent Mode v2 em modo básico (`analytics_storage: 'denied'`, `ad_storage: 'denied'`, `ad_user_data: 'denied'`, `ad_personalization: 'denied'` por padrão; após aceite explícito libera apenas `analytics_storage`).
    - Carregamento via `gtag.js` (`VITE_GA_MEASUREMENT_ID=G-MPJTGYTBPQ`) restrito exclusivamente à produção no domínio oficial (`www.chalejkpiri.com.br` / `chalejkpiri.com.br`), bloqueado em `localhost`, `dev` e previews `*.vercel.app`, com proteção contra duplicação de `<script>` e `page_view`.
    - Persistência da preferência em `localStorage` (`chale_jk_cookie_consent`) por 180 dias; revogação desativa `ga-disable-*`, atualiza consentimento para `denied` e remove cookies `_ga*` acessíveis no domínio.
    - Sanitização estrita de URLs e parâmetros (`sanitizeAnalyticsUrl`, `sanitizeEventParams`) removendo dados pessoais, mensagens do WhatsApp e datas individuais de hospedagem, preservando UTMs legítimas.
  - **Interface e Privacidade (`src/components/CookieConsentBanner.tsx`, `src/components/Footer.tsx`, `src/components/PrivacyPolicy.tsx`, `src/App.tsx`, `.env.example`):**
    - Card discreto responsivo no canto inferior esquerdo (desktop `max-w-[400px]`; mobile com `safe-area-inset-bottom`), botões equivalentes **Aceitar** / **Recusar**, link para `/privacidade` e acesso permanente via **Preferências de cookies** no rodapé.
    - Política de Privacidade atualizada na seção 3 com informações sobre GA4, Consent Mode v2, `localStorage` por 180 dias, revogação e link para a Política de Privacidade do Google.
  - **Testes:** adicionados 5 testes automatizados em `tests/consentAndAnalytics.test.ts` (validando também o formato oficial `arguments` no `dataLayer` gerado por `ensureGtagStub` em `src/services/analytics.ts`).
- **Instrumentação de Eventos Personalizados GA4 (`27/12/2026`):**
  - `src/services/analytics.ts`: expandido com tipagem estrita (`AnalyticsEventParamsMap`), allowlist por evento (`ALLOWED_EVENT_PARAMS`) e validação de identificadores estáticos / `nights_count` sem exposição de dados pessoais ou datas individuais.
  - Eventos implementados nos componentes preservando links, mensagens e sem bloquear navegação: `whatsapp_inquiry_click`, `booking_start`, `booking_dates_selected`, `booking_summary_view`, `booking_whatsapp_click` (exclusivo do resumo válido, sem duplicar `whatsapp_inquiry_click`), `airbnb_channel_click`, `directions_click`, `gallery_open` e `faq_open`.
  - Documentação criada em `docs/ANALYTICS.md` e teste 6 adicionado em `tests/consentAndAnalytics.test.ts` (**65/65 testes aprovados**), incluindo `airbnb_channel_click` em `#promotion-airbnb-cta` (`PromotionPackage.tsx`) e reinício controlado de `booking_start` entre tentativas sem envio retroativo.
- **Integração das 9 Novas Fotografias Oficiais e Nova Hero Desktop (`27/12/2026`):**
  - **Recebimento e inventário (`src/assets/images/accommodation/`):** integrados os 9 novos conjuntos (`balcao-horizontal`, `balcao-vertical`, `cozinha-horizontal`, `cozinha-vertical`, `fachada-ampla-horizontal`, `mesa-jantar-horizontal`, `mesa-jantar-vertical`, `visao-fundo-horizontal`, `visao-fundo-vertical`) nas três resoluções (`-600`, `-1080`, `-1800`), totalizando **23 fotografias distintas (69 arquivos WebP)**.
  - **Hero Desktop e Preservação Mobile (`src/data/gallery.ts`, `src/components/HeroSection.tsx`, `src/entry-server.tsx`):** `HERO_BACKGROUND_URL` e `HERO_DESKTOP_SOURCES` atualizados para `fachada-ampla-horizontal` (`1800×1350`, `object-[50%_60%]`, `fetchPriority="high"`, `loading="eager"`), reutilizando o asset do build e removendo o antigo `public/background.webp`. `HERO_MOBILE_SOURCES` (`fachada` 3:4) e preloads mutuamente exclusivos preservados integralmente.
  - **Mosaico e Galeria Completa (`src/data/gallery.ts`, `src/utils/structuredData.ts`):** `MOSAIC_FEATURED_SLUGS` atualizado para `['hidromassagem', 'fachada-ampla-horizontal', 'quarto-horizontal', 'sala-horizontal', 'cozinha-horizontal']`; sequência de 23 fotos reorganizada alternando ambientes e proporções; contadores dinâmicos (`23 fotos`, `1 / 23`) e `gallery_open` preservados; JSON-LD atualizado com os novos IDs de fachada e cozinha.
  - **Validações:** adicionados 4 testes em `tests/galleryAndHero.test.ts` (**69/69 testes aprovados**), `npm run lint` e `VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false npm run build` aprovados. Pendência de receber fotos da cozinha, escada e fachada ampla concluída.
- **Refinamento de Motion Design e Legibilidade Mobile da Hero (`27/12/2026`):**
  - **Sistema centralizado (`src/config/motion.ts`, `src/index.css`):** curva editorial `cubic-bezier(0.22, 1, 0.36, 1)`, temporizações padronizadas e respeito integral a `prefers-reduced-motion` sem adicionar dependências.
  - **Sequência coordenada da Hero (`HeroSection.tsx`, `BookingSection.tsx`, `Header.tsx`):** zoom-out cinematográfico contínuo na foto de fundo (`1.045 → 1` em `2600 ms` no desktop; `1.025 → 1` em `2200 ms` no mobile, com `opacity: 1` desde o primeiro frame), identificação (`100 ms`), revelação mascarada das duas linhas do `H1` (`150 ms` / `250 ms`), subtítulo (`350 ms`), CTAs (`450 ms` / `530 ms`) e barra de reservas (`500 ms`), executados uma única vez por sessão via `shouldPlayInitialHeroSequence()`.
  - **Legibilidade exclusiva da Hero mobile (`HeroSection.tsx` `< 768 px`):** adicionado overlay vertical dedicado (`0%` `0.22` → `45%` `0.52` → `65%` `0.55` → `100%` `0.24`) + radial suave central, título `text-white` com sombra difusa (`0 2px 16px rgba(0,0,0,0.30)`), subtítulo `text-white/95` (`line-height: 1.58`, `[text-wrap:pretty]`) e botão secundário com contraste reforçado (`bg-black/40`, `border-brand-cream/65`), preservando integralmente o desktop.
  - **Scroll e Mosaico (`ProgressiveReveal.tsx`, `AccommodationSection.tsx`):** `ProgressiveReveal` refinado para `700 ms`, `18 px`, `threshold: 0.15`, `once: true` e `opacity: 1` no SSR; mosaico desktop com stagger de `80 ms` e `scale(1.025 → 1)` preservando o hover (`[@media(hover:hover)]`).
  - **Validações:** `npm run lint`, **69/69 testes** e `VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false npm run build` aprovados (`0` ocorrências de `opacity: 0` no HTML pré-renderizado); validação visual final em dispositivo real a cargo do proprietário.
  - **Refinamento da animação de entrada da Hero (`27/12/2026`):** removida a animação de entrada da Navbar (`Header.tsx`) e eliminadas todas as opacidades parciais iniciais (`0.22`–`0.35`) e a máscara com `overflow-hidden` do título; aplicada a curva única `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-editorial`) com `opacity: 0 → 1` e `animation-fill-mode: both` em cascata sobreposta: fotografia (`6000 ms`, `scale(1.055 → 1)` desktop / `scale(1.035 → 1)` mobile, `opacity: 1`), identificação (`150 ms` / `900 ms`, `8 px`), título como composição única (`300 ms` / `1200 ms`, `18 px`), descrição (`550 ms` / `1000 ms`, `12 px`), grupo único de botões (`750 ms` / `900 ms`, `12 px`) e barra de reservas (`900 ms` / `1000 ms`, `16 px`).
- **Curadoria Responsiva da Galeria de Fotografias (`27/12/2026`):**
  - **Catálogo e Classificação (`src/types/gallery.ts`, `src/data/gallery.ts`):** preservadas as **23 fotografias** (`69` WebPs) em `GALLERY_ITEMS`, com classificação por dimensões reais (`getGalleryItemOrientation`, `width >= height`), associação explícita entre equivalentes (`equivalentSlug`) e coleções derivadas sem duplicação de metadados/assets:
    - **Desktop (`>= 768 px`, `11` horizontais 4:3):** `fachada-ampla-horizontal`, `hidromassagem-horizontal`, `quarto-horizontal`, `sala-horizontal`, `cozinha-horizontal`, `visao-fundo-horizontal`, `mesa-jantar-horizontal`, `banheiro-horizontal`, `balcao-horizontal`, `fachada-horizontal`, `mesa-horizontal`.
    - **Mobile (`< 768 px`, `12` verticais 3:4):** `hidromassagem`, `fachada`, `quarto`, `sala`, `cozinha-vertical`, `visao-fundo-vertical`, `mesa-jantar-vertical`, `banheiro`, `balcao-vertical`, `sala-cortina`, `mesa-jantar`, `sala-mesa-vista`.
    - **Ambientes exclusivos:** nenhuma exceção necessária; todos os 9 ambientes possuem versão horizontal e vertical.
  - **Mosaico, Carrossel, Grade Completa e Lightbox (`AccommodationSection.tsx`, `PhotoLightbox.tsx`):**
    - Mosaico desktop (`>= 1024 px`) preservado integralmente; clique em `hidromassagem` (vertical) abre `hidromassagem-horizontal` na coleção desktop via `resolveGalleryIndexInCollection`.
    - Carrossel mobile, modal "Ver todas as fotos" (`aspect-[3/4] md:aspect-[4/3]`), `PhotoLightbox` e contadores dinâmicos (`1 / 11` / `11 fotos` no desktop e `1 / 12` / `12 fotos` no mobile) utilizam exclusivamente a coleção ativa sem renderizar a coleção inativa nem usar `window.innerWidth` na renderização inicial (preservando SSR/hidratação).
    - Redimensionamento ou rotação cruzando `768 px` preserva o ambiente visualizado via equivalente.
  - **Validações:** `npm run lint` (`0` erros), `node --import tsx --test tests/*.test.ts` (**71/71 testes aprovados**, incluindo novos testes em `tests/galleryAndHero.test.ts` com verificação das dimensões reais dos WebPs) e `VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false npm run build` aprovados.

## 27/12/2026 — Organização do repositório e das mídias

O [README](README.md) reúne os comandos e o índice dos documentos em `docs/`. Os registros anteriores descrevem o estado de cada etapa. O primeiro lote contém 14 das 39 fotos informadas e um vídeo. Aguardar as demais fotos e conferir duplicatas antes de alterar a galeria. O vídeo permanece fora do site. O diretório local de recebimento é `../midias_novas/entrada/`.
