# Kit do teste no Maze (BookWise)

Material para montar o estudo descrito em [`../TESTE_MAZE.md`](../TESTE_MAZE.md). Tudo sai do pacote [`../figma-staging`](../figma-staging); o código do app não foi alterado.

| Arquivo | Para que serve |
|---|---|
| `telas/` | 16 PNGs copiados de `figma-staging/png` (as telas das 4 missões e as de apoio) mais `05-11-pago.png`, a captura de Minhas multas depois do clique em "Pagar multa" (tela de sucesso da T3). |
| `hotspots.json` | Para cada tela, as áreas clicáveis: `rotulo`, `x`, `y`, `largura`, `altura` (pixels CSS do frame, a partir do topo da página) e `destino` (id da tela ou `null`). `destinoForaDoKit` avisa quando o app leva a uma tela que não entrou no kit. |
| `fluxos.json` | As 4 missões: tela inicial, cliques esperados em ordem e tela de sucesso. |
| `gerar-hotspots.js` | Mede os HTMLs com Playwright e gera `hotspots.json`. |
| `conferir-hotspots.js` | Desenha as caixas sobre os PNGs (verde = leva a outra tela, vermelho = sem destino). |
| `validar.js` | Confere destinos e caminhos de `fluxos.json`, clique a clique. |
| `conferencia/` | Imagens de conferência (05-01, 05-11, 05-14 e 06-01 com as caixas desenhadas). |

## Como rodar

Requisito: Node com `playwright` e o Chromium já instalados (não precisa rodar `playwright install` de novo).

```bash
node docs/teste-maze/gerar-hotspots.js
node docs/teste-maze/conferir-hotspots.js 05-01 05-14 06-01 05-11
node docs/teste-maze/validar.js
```

Se o Node não achar o `playwright`, aponte `NODE_PATH` para a pasta `node_modules` onde ele está instalado.

## Como usar no Figma e no Maze

1. Importe os PNGs de `telas/` no Figma, um frame por tela, no tamanho do frame (1440 de largura; o PNG tem escala 2, então divida por 2).
2. Para cada tela, crie um retângulo transparente por item de `hotspots.json` que tenha `destino` e ligue-o (Prototype, On click, Navigate to) ao frame do destino.
3. Publique o protótipo e cole o link no Maze, uma missão por tarefa, com a tela inicial e o caminho de `fluxos.json`.

Limites conhecidos:

- Itens desenhados em canvas (a estante 3D e a 2D) não existem no HTML. Só o livro Código Limpo foi mapeado, medido sobre o PNG (`origem: manual (canvas)`). Clicar em outro livro da estante conta como clique errado.
- As opções do seletor "Navegando como" (tela 06-01) também foram medidas sobre o PNG.
- Nos cartões do catálogo só "Domain-Driven Design" tem destino (05-05, o único frame de modal que existe). Os outros ficam com `destino: null`.
- O botão "Pagar multa" leva a `05-11-pago`, capturada com `node tools/figma-staging/capture-t3.mjs` (clique real, API simulada, mesmo tamanho de 05-11). Ela fica fora do `manifest.json`; o `validar.js` confere o tamanho dela contra o de 05-11.
