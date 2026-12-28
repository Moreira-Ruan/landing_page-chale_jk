# Chalé JK Pirenópolis

Site de hospedagem com consulta de disponibilidade, orçamento e pré-reserva via WhatsApp. O projeto usa React, TypeScript e Vite com pré-renderização. Consulte o [histórico do projeto](CONTEXTO_PROJETO.md) antes de fazer alterações.

## Execução local

Com Node.js 22.12+ e npm, execute `npm ci` e depois `npm run dev`. Abra [localhost na porta 3000](http://localhost:3000). O repositório também contém um lockfile do Bun. Os comandos abaixo usam npm.

Para configurar o ambiente, use [.env.example](.env.example) como referência. Preserve o arquivo local existente. A URL privada do calendário do Airbnb fica em `AIRBNB_ICAL_URL`, apenas no servidor. Variáveis com prefixo `VITE_` podem aparecer no navegador.

## Verificação

```sh
npm run lint
node --import tsx --test tests/*.test.ts
VITE_ENABLE_COMMERCIAL_INQUIRY=true VITE_PREVIEW_PROMOTIONS=false npm run build
npm run preview
```

O lint verifica tipos. O build gera as páginas em `dist/`. Use o servidor de desenvolvimento para testar a rota local de disponibilidade. O preview serve a saída estática.

## Estrutura

- `src/` contém componentes, dados, configurações e regras de cálculo.
- `api/` e `server/` atendem às consultas de disponibilidade.
- `public/` contém os arquivos públicos, inclusive as miniaturas de compartilhamento em `og/`.
- `scripts/` reúne a pré-renderização e o otimizador de fotos.
- `tests/` cobre preços, campanhas, reservas e calendário.
- `privacidade/` e `reveillon-em-pirenopolis/` são entradas do build.

## Imagens

A pasta local `../midias_novas/` fica fora do Git. Receba novos lotes em `entrada/`. Preserve os arquivos da câmera em `originais/heic/` e `originais/jpeg/`. Compare as fotos com a galeria existente antes de incorporar um lote. Vídeos e cópias anteriores ficam em `videos/` e `backups/`.

O comando `npm run images:optimize` usa por padrão `../midias_novas/originais_webp/`. O primeiro lote nessa pasta perdeu a orientação vertical durante a conversão. Para evitar fotos giradas e nomes incorretos, use fontes com orientação conferida e nomes finais em uma pasta separada. Passe essa pasta com `npm run images:optimize -- --source <pasta>`. O script escreve diretamente em `src/assets/images/accommodation/` e pode sobrescrever variantes de mesmo nome.

Confira as larguras de 600, 1080 e 1800 px e os registros em [gallery.ts](src/data/gallery.ts). Valide os recortes da capa e da galeria em celular e desktop.

## Documentação

### Operação e publicação

- [CHECKLIST PUBLICACAO](docs/guias/CHECKLIST_PUBLICACAO.md)
- [GUIA CAMPANHAS](docs/guias/GUIA_CAMPANHAS.md)
- [GUIA SINCRONIZACAO AIRBNB](docs/guias/GUIA_SINCRONIZACAO_AIRBNB.md)
- [GUIA TARIFAS](docs/guias/GUIA_TARIFAS.md)

### Comercial e proprietário

- [PENDENCIAS PROPRIETARIO](docs/comercial/PENDENCIAS_PROPRIETARIO.md)
- [QUESTIONARIO FINAL PROPRIETARIO](docs/comercial/QUESTIONARIO_FINAL_PROPRIETARIO.md)
- [REGRAS COMERCIAIS](docs/comercial/REGRAS_COMERCIAIS.md)

### Auditorias e relatórios

- [AUDITORIA COMERCIAL FINAL](docs/auditorias/AUDITORIA_COMERCIAL_FINAL.md)
- [AUDITORIA FINAL DEPLOY](docs/auditorias/AUDITORIA_FINAL_DEPLOY.md)
- [AUDITORIA PRE DEPLOY 2026](docs/auditorias/AUDITORIA_PRE_DEPLOY_2026.md)
- [AUDITORIA SEO PERFORMANCE](docs/auditorias/AUDITORIA_SEO_PERFORMANCE.md)
- [AUDITORIA SEO TECNICA 2026-12-21](docs/auditorias/AUDITORIA_SEO_TECNICA_2026-12-21.md)
- [RELATORIO PERFORMANCE 2026](docs/auditorias/RELATORIO_PERFORMANCE_2026.md)

### Histórico do modelo inicial

- [README AI STUDIO](docs/historico/README_AI_STUDIO.md)
