# FIGMA_MAZE_STATUS: BookWise

Última atualização: 2026-12-01 · Branch: `claude-teste-maze` · Arquivo Figma: Teste Maze (chave `Mj0YfFg4T4dTewRi5LrQeI`), página `Teste Maze`.

## Pendência 1: T3 (Pagar multa): concluída

| Item | Estado |
|---|---|
| Frame `BW 05-11-pago` | Criado, 1440x900 (1x), preenchido com `telas/05-11-pago.png` (modo FILL). |
| Conferência por código | Frame 1440x900; imagem no Figma 2880x1800 = 2x do frame. O cabeçalho do PNG do kit também mede 2880x1800. `validar.js` confere o mesmo tamanho de `05-11`. |
| Áreas clicáveis | 13 retângulos transparentes copiados de `hotspots.json` (`05-11-pago`), 11 com destino e 2 sem (`Navegando como`, `Ativar tema escuro`), como no kit. |
| Pagar multa (`BW 05-11`) | ON_CLICK, NAVIGATE para `BW 05-11-pago`. |
| Fileira da T3 | `BW 05-13 Minha conta (início T3)` (x=0), `BW 05-11 Minhas multas` (x=1600), `BW 05-11-pago` (x=3200). |
| Ponto de partida `BW T3` | Na cópia de `05-13` da fileira da T3. Sucesso: `BW 05-11-pago`. Missão de 2 cliques: Menu lateral: Multas, depois Pagar multa. |
| Título da fileira | Trocado: não diz mais "PENDENTE". |

### Decisões

- **A T3 larga em `05-13`, não em `05-11`.** Segue `fluxos.json` e `TESTE_MAZE.md`. Uma missão de 1 clique mediria pouco; o participante precisa achar Multas e depois agir. A frase antiga do título ("05-11 é início e sucesso") só valia enquanto a tela de multa paga não existia.
- **Uma cópia de `05-13` na fileira da T3.** O Figma aceita um único ponto de partida por frame, e o `05-13` original já é o de `BW T4`. A cópia é idêntica (mesma imagem, mesmas 12 ligações). O original continua na fileira da T4.
- Nenhuma tela foi inventada: `05-11-pago` é a captura real do kit (`tools/figma-staging/capture-t3.mjs`).

### Limite conhecido

Se `05-13` mudar no kit, as duas cópias no Figma precisam ser atualizadas.

## Pontos de partida no arquivo (BookWise)

`BW T1` = 05-01, `BW T2` = 06-02, `BW T3` = 05-13 (cópia da fileira da T3), `BW T4` = 05-13 (original da fileira da T4).

## Validação

`node docs/teste-maze/validar.js`: telas=17 hotspots=292 com destino=188 missoes=4. OK.
