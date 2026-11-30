# Figma staging — BookWise

Pacote para levar as telas ao Figma depois (o Figma está limitado por chamadas agora). Tudo vem do front-end real em `frontend/` e de `docs/ux/INVENTARIO.md`; a API é **simulada** (nenhuma chamada real) e os dados são fictícios (os mesmos de `frontend/e2e/mockApi.ts`, derivados para `tools/figma-staging/fixtures/`).

| Arquivo | O que é |
|---|---|
| `TELAS.md` | Tabela id / seção do Figma / tela-estado / rota / viewport / como forçar o estado (+ seções 09, 10 e 11) |
| `png/` | Uma imagem por tela (deviceScaleFactor 2: 2880 px de largura no desktop, 780 px no mobile) |
| `html/` | DOM renderizado, autocontido (CSS, fonte DM Sans e capas em `data:`), abre offline |
| `tokens.json` | Cores (claro e escuro), tipografia, espaçamento, raios, sombras e contraste de cada par texto/fundo |
| `components.md` | Componentes, props/variantes e arquivo-fonte |
| `manifest.json` | `[{ id, secao, nome, viewport, png, html, rota, estado, notas }]` |
| `prototipo.json` | Ligações `{ de, gatilho, para }` (de `INVENTARIO.md` §7 e do código) |

## Como rodar

```bash
cd frontend && npm ci && cd ..            # uma vez
node tools/figma-staging/capture.mjs      # compila o front, sobe o preview, captura tudo e regenera os docs
node tools/figma-staging/capture.mjs --antes   # recaptura as telas "Antes" (seção 11)
node tools/figma-staging/tokens.mjs       # tokens.json
```

Outras opções: `--only=06-02,07-10` · `--sem-build` · `--docs` (só TELAS.md/manifest/prototipo) · `--determinismo` (captura duas vezes e compara hashes SHA-256) · `--verificar` (abre cada HTML offline e compara com o PNG). `gerar-fixtures.mjs` refaz `fixtures/*.json` a partir de `frontend/e2e/mockApi.ts` com o relógio fixo.

O front é compilado em `tools/figma-staging/.cache/` (ignorado pelo git) com `VITE_API_URL=` vazio, então o `.env.production` (URL do Render) **não** é usado: `page.route()` responde tudo em `/api/v1`, as capas do Open Library viram SVG local e qualquer outro host é bloqueado (a tela falha se tentar). Requisitos: Node 18+, Playwright com Chromium; o WebGL roda por software (swiftshader).

### Determinismo
Relógio fixo (30/11/2026 12:00 em Brasília), fuso `America/Sao_Paulo`, animações CSS desligadas, tema e cliente em `localStorage`, estado da API recriado a cada tela. Conferido: duas rodadas completas geram arquivos idênticos (hash) — 82 PNG + 82 HTML.

## Como adicionar uma tela
1. Dados novos: `tools/figma-staging/fixtures/*.json` ou `mock-api.mjs`.
2. Acrescente um objeto em `SCREENS` (`tools/figma-staging/screens.mjs`): `id`, `secao` (`05`…`12`), `nome` (sem acento, vira o nome do arquivo), `viewport` (`desktop` 1440x900 / `mobile` 390x844), `rota`, `estado`, `forcar` e, se precisar, `storage` (tema e cliente), `api` (`'hang'`, `'abort'` ou `{status, json}`), `init` (script antes do app), `run(page)`, `fullPage: false` (modais), `clip`.
3. Ligações do protótipo: `LIGACOES`. Depois `node tools/figma-staging/capture.mjs --only=<id>` e abra o PNG.

## Roteiro para importar no Figma
1. **Tokens → variáveis.** Coleção `cores` com dois modos (Claro/Escuro) a partir de `superficies` e `contraste.pares`; `brand` e `cream` como paleta; `raios`, `espacamento`, `sombras`; estilos de texto com DM Sans (fonte sans) e Playfair Display (serifa, só hero e modal do livro).
2. **`components.md` → componentes.** Um componente por linha, props como propriedades de variante; os ids entre parênteses apontam a tela de conferência.
3. **`manifest.json` → seções.** Crie as 8 seções com os nomes de `secao`; um frame por entrada (1440x900 ou 390x844), nomeado `id nome`. Telas de modal (`fullPage: false`) já estão no tamanho do frame.
4. **PNG como referência visual.** Coloque o PNG atrás do frame (travado, 50% de opacidade) para conferir a reconstrução. O HTML serve para medir e copiar textos.
5. **Protótipo (09).** Ligue os frames conforme `prototipo.json` (On click).
6. **Teste de usuário (10)** e **Antes vs. Depois (11)**: ver o fim de `TELAS.md`.

## Limitações conhecidas
- **3D (three.js)**: a vitrine, a estante 3D e o modal do livro são WebGL por software. As telas 3D estáveis foram capturadas e conferidas (idênticas entre rodadas). **Não** foi capturado o modal com a capa aberta (clique no canvas): a cena anima continuamente e não gera arquivos idênticos; ficou registrado em vez de forçado. No HTML, cada canvas vira uma imagem estática.
- **Fonte serifada**: "Playfair Display" vem do Google Fonts (`index.html`) e a captura roda sem rede, então o hero e o modal usam a serifa do sistema (Georgia/DejaVu Serif). **DM Sans** é auto-hospedada e vai embutida no HTML (apenas o subconjunto latino usado).
- **Seção 12 (Protótipos/Handoff)**: o BookWise não tem página de design system; o handoff é `tokens.json` + `components.md`.
- **Seção 10**: não há roteiro nem resultados de teste de usuário no repositório; tudo fica **[X]**.
- **Aba "Banco de dados" de /adm/settings** não foi capturada: depende de `GET /api/v1/schema`, cujo conteúdo teria de ser inventado.
- **Hover/foco**: só 07-24 (hover real do mouse) e 07-25 (foco por teclado). CSS `:hover` não vai para o HTML estático.
- **Diferenças HTML × PNG** (`--verificar`): em telas de modal e hover o HTML abre com o fundo no topo da página, enquanto o PNG mostra a rolagem real (2–15% de pixels). 05-09 difere em 2 px de altura.
- **Layout**: a barra lateral usa `h-screen`; em PNG de página inteira ela termina na altura da janela (comportamento real do layout, não erro de captura).
- **Seletor de cliente (06-06)**: a lista nativa do `<select>` não aparece em screenshot; a captura aplica `size=4` só para mostrar as opções (igual ao print 27 de `docs/ux`).
- **Seção 11**: o "Antes" é o commit `05271e3`, compilado num worktree temporário (removido ao final) com `node_modules` do front atual; o "Antes" usa a fonte do sistema, porque a DM Sans ainda não existia.
