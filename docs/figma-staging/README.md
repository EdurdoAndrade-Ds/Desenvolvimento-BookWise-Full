# Pacote de telas para importar no Figma (BookWise)

Gerado a partir do front real (`frontend/`) e do inventário [`docs/ux/INVENTARIO.md`](../ux/INVENTARIO.md). Nada de API real: todas as respostas vêm de fixtures. O código do app não foi alterado.

## O que tem aqui

| Arquivo / pasta | Conteúdo |
|---|---|
| `TELAS.md` | Todas as telas e estados: id, seção do Figma, rota, viewport, como forçar o estado. Termina com "Não foi possível capturar". |
| `manifest.json` | Uma entrada por tela (`id`, `secao`, `nome`, `viewport`, `png`, `html`, `rota`, `estado`, `notas`). |
| `prototipo.json` | Ligações `de → gatilho → para` extraídas do código. |
| `tokens.json` | Cores, tipografia, espaçamento, raios, sombras e razão de contraste de cada par texto/fundo. |
| `components.md` | Componentes reais com props, variantes e arquivo-fonte. |
| `hashes.json` | SHA-256 de cada PNG e HTML, gravado pelo `verify.mjs` (prova das duas rodadas idênticas). |
| `png/` | Um PNG por tela, `deviceScaleFactor` 2 (desktop 1440x900, mobile 390x844). |
| `html/` | Um HTML autocontido por tela (CSS e fonte inline, sem script nem rede). |

As seções seguem os nomes do portfólio: 05 Catálogo e Telas principais, 06 Fluxos (auth, checkout, confirmação, pedidos), 07 Estados e erros, 08 Mobile, 09 Protótipo, 10 Teste de usuário, 11 Antes vs. Depois, 12 Protótipos e Handoff. A seção 10 está toda com `[X]`: não há dado de teste de usuário.

## Como rodar

Requisitos: Node 20+ (testado no 26), e o front com dependências instaladas.

```bash
cd frontend && npm ci && npx playwright install chromium && cd ..
node --test tools/figma-staging/tests/         # testes das ferramentas
node tools/figma-staging/capture.mjs            # PNG + HTML de todas as telas
node tools/figma-staging/gen-docs.mjs           # TELAS.md, manifest.json, prototipo.json
node tools/figma-staging/tokens/extract-tokens.mjs   # tokens.json
node tools/figma-staging/verify.mjs             # duas rodadas e comparação de hashes
```

Opções do `capture.mjs`: `--only 05-01,06-05` captura só essas telas; `--out <pasta>` muda a saída (padrão `docs/figma-staging`).

O script sobe o Vite sozinho na porta 5199 com `VITE_API_URL` vazio e uma config própria (`tools/figma-staging/vite.figma.config.mjs`), intercepta `/api/v1` com `page.route()` e bloqueia qualquer outro host. Relógio fixo em 30/11/2026 12:00 (Brasília), animações desligadas.

### Determinismo

`verify.mjs` roda a captura (telas atuais e as 6 "Antes") duas vezes em pastas temporárias e compara o SHA-256 de cada PNG e HTML. Só passa se todos forem idênticos.

### Aviso: nomes de arquivo só com diferença de caixa

`frontend/src/context/` tem `CurrentCustomerContext.tsx` e `currentCustomerContext.ts`. Em macOS e Windows o import do Provider resolve para o arquivo errado e o app não monta (`npm run dev` quebra). Não alterei o app; a config de captura resolve imports respeitando a caixa. Vale corrigir no código.

## Como adicionar uma tela

1. Se a tela precisa de dados novos, edite ou crie um JSON em `tools/figma-staging/fixtures/` e, se for um endpoint novo, trate-o em `tools/figma-staging/lib/api-mock.mjs` (com teste em `tests/api-mock.test.mjs`).
2. Acrescente uma entrada em `tools/figma-staging/lib/screens.mjs`, na seção certa: `tela(id, secao, nome, estado, rota, como, { cliente, tema, cenario, esperar, depois })`. `como` é o texto de "como forçar o estado" que vai para o `TELAS.md`; `cenario` força vazio, erro ou loading (`{ empty: ['/loans'] }`, `{ fail: { 'GET /books': { status: 500, message } } }`, `{ delay: { 'GET /books': promessa } }`); `esperar` é o texto que prova que o estado chegou; `depois` faz os cliques.
3. Se a tela leva a outra, acrescente a ligação em `LIGACOES` (`lib/docs.mjs`).
4. Rode `node --test tools/figma-staging/tests/`, depois `capture.mjs --only <id>`, `gen-docs.mjs` e `verify.mjs`.

## Roteiro de importação no Figma

1. **Tokens viram variáveis.** Use um plugin que importe JSON em variáveis (por exemplo Tokens Studio ou Variables Import) com `tokens.json`: crie coleções de cor (claro e escuro como modos), tipografia, espaçamento e raio. Sombras viram estilos de efeito. A razão de contraste de cada par está em `tokens.json` para conferência.
2. **Fonte.** O app usa DM Sans (variável), não Inter. Instale DM Sans no Figma antes de importar.
3. **`components.md` vira componentes.** Para cada componente, crie o componente-mestre com as variantes descritas (propriedades sugeridas na própria tabela). Componentes que o app não tem (Stepper, drawer de carrinho, modal de login) não devem ser desenhados a partir deste pacote.
4. **`manifest.json` vira seções.** Crie uma página ou seção por valor de `secao` e um frame por entrada, no tamanho de `viewport` e com o nome `id nome (estado)`. Entradas com `png: null` são referências (seções 09 e 12), sem frame de captura.
5. **PNG como referência visual.** Coloque `png/<id>.png` dentro do frame correspondente, bloqueado, e redesenhe por cima com os componentes e variáveis. O PNG está em 2x: escale para 50% para casar com o tamanho do frame.
6. **HTML.** Se preferir importar por plugin de HTML para Figma, use `html/<id>.html`: cada arquivo abre sozinho no navegador. Os canvases WebGL (vitrine e estante 3D) estão como imagem estática.
7. **Protótipo.** Use `prototipo.json` para criar as conexões entre frames: `de` é o frame de origem, `gatilho` descreve o clique e `para` o frame de destino.
8. **Seção 10.** Preencha com os dados reais do teste de usuário quando existirem; hoje está tudo `[X]`.

## Limitações conhecidas

- **Capas dos livros:** SVG local gerado por `tools/figma-staging/lib/covers.mjs` (cor e título por livro, determinístico). Cada livro das fixtures tem `coverUrl: /covers/<isbn>.svg`, servido pela API simulada; a URL pública do OpenLibrary também é respondida localmente. Nenhuma requisição sai da máquina. Nos HTMLs as capas estão embutidas como `data:`. São capas fictícias, não as reais.
- **Fonte serif:** o `h1` do hero usa Playfair Display, carregada do Google Fonts (bloqueado). A captura usa o fallback serif do sistema.
- **WebGL (vitrine e estante 3D):** desenhado por software (SwiftShader, flags em `lib/run-capture.mjs`), com o relógio simulado avançando os quadros. O `verify.mjs` garante igualdade na mesma máquina; em outra, a imagem pode variar de forma sutil. Cenas que continuam animando sozinhas (modal da capa 3D do livro, aberta pelo clique no canvas) não são capturadas e ficam registradas aqui em vez de forçadas.
- **Seção 11 (Antes):** o "Antes" é o front do commit `05271e3`, compilado em um worktree git temporário (`lib/antes.mjs`) com a mesma API simulada; o worktree é removido ao final, mesmo se a captura falhar. `node tools/figma-staging/capture.mjs --antes` captura só essas 6 telas. O código antigo não tinha vários elementos do "Depois" (grade de cards, selo de prazo), então o "Antes" mostra a tela equivalente daquela época, como é.
- **Estados de hover e foco** não são capturados.
- Itens pedidos que o front não tem estão em `TELAS.md`, seção "Não foi possível capturar".
