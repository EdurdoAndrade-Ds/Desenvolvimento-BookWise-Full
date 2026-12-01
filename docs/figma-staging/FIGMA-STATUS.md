# FIGMA-STATUS — BookWise

Última atualização: 2026-12-01 · Branch: `claude-figma-transferencia` (base: `claude-figma-staging-unificado`, 94 telas com PNG)

## Resultado

- **Arquivo Figma:** https://www.figma.com/design/WafdVweIRn6yvlwsiB2nJd ("BookWise — UX e UI", equipe "Eduardo Andrade's team", plano student)
- **Páginas: 3, não 12.** O plano student não limita páginas, mas as conexões de protótipo do Figma só funcionam entre frames da mesma página, e o fluxo do BookWise cruza as seções 05 a 08. Para manter o protótipo clicável (64 ligações) e igual ao arquivo do E-Commerce, usei 3 páginas com seções numeradas de 01 a 12: `Capa, Pesquisa e Arquitetura` (01 a 03), `Design System` (04) e `Telas e Protótipos` (05 a 12). Se quiser as 12 páginas do modelo TripPlan, o protótipo precisaria ser desfeito.
- O ambiente da sessão liberou `mcp.figma.com` para o envio dos PNGs (ambiente "Portfólio UX (BookWise e E-Commerce)").

## Fase 1: fundação (nativa)

- Variáveis: `Marca` (14: brand 50 a 950 e cream 50 a 300), `Cores` (41 semânticas com os modos **Claro** e **Escuro**), `Espaçamento` (15) e `Raio` (7), valores de `tokens.json`. Os valores escuros dos selos usam a composição sobre slate-900 registrada em `tokens.json > contrast`. As semânticas `bg/*`, `text/*`, `border/*` e `alert/*` foram mapeadas a partir das classes `dark:` do `components.md` (a escolha do cinza de cada superfície é minha, ver divergências).
- Estilos de texto: DM Sans em 8 tamanhos (xs a 4xl) x 4 pesos (Regular, Medium, Semibold, Bold) e **Playfair Display só em 2xl, 3xl e 4xl** (usada só em `BookExperienceModal` e `BookstoreHero`). Estilos de sombra sm, base, lg, xl e 2xl.
- Componentes (um por linha do `components.md`, com as variantes reais): Button (7 tipos x 4 estados = 28), Input (4 estados x 2 formatos), Pill (6 tons), BookCard (card e shelf x disponível e esgotado), StatCard (3 tendências), ListItem, Message (erro, aviso, vazio, carregando), ThemeToggle, NavItem (leitor e admin x 3 estados), Sidebar (leitor, admin expandida e recolhida), Header (leitor e admin x desktop e mobile), Footer, Breadcrumb, CategoryChip (5 cores x ativo), FormChip, Pagination, Modal (formulário e confirmação), Toast, TableRow e BestsellerBanner. Nada foi desenhado para o que o app não tem (Stepper, carrinho, login, checkout em passos, Button.tsx).
- Fora dos componentes: os canvases 3D (`BookstoreShelf3D`, `BookViewer3D` etc.) ficam só como PNG; os ícones `lucide` são quadrados de espaço reservado; a capa do BookCard é um bloco de cor (a capa real é imagem ou gradiente).

## O que ficou nativo (Fase 2, 11 telas, com componentes e variáveis)

05-06, 05-08 (esgotado), 05-09, 05-11 (multa pendente e paga), 05-18, 05-26 (**tema escuro**, modo Escuro da coleção `Cores`), 06-07 (empréstimo bloqueado por multa), 07-02 (catálogo, vazio), 07-11 (vazio), 07-12 (erro) e 08-05 (mobile). O PNG segue dentro de cada frame como camada `PNG referência id`, travada e oculta. Textos vêm do HTML do pacote.

Divergências conhecidas nas nativas: a vitrine 3D da home (05-01 a 05-04, 07-02) é só a casca de texto na 07-02; os cards de livro não mostram capa; a barra lateral usa ícones de espaço reservado.

## O que ficou como referência (PNG travado)

77 telas das seções 05 a 08, mais 12 frames da seção 11 (6 pares: "Antes" de `05271e3` e "Depois" com o PNG da tela correspondente). Todos com nome `id nome (estado)`.

Seções só de texto: 09 (5 quadros de fluxo), 10 (4 quadros `[X]`, sem dado inventado) e 12 (4 quadros de handoff).

## Seções 01 a 03 (Capa, UX Research, Arquitetura)

Montadas com conteúdo real do repositório (`README.md`, `docs/ux/INVENTARIO.md`, `docs/ux/AUDITORIA.md`, `docs/ux/BookWise-UX.pptx`), sem inventar dado:

- **01 Capa:** capa (nome, descrição do README, selos, stack, prévia com o PNG do catálogo 05-01) e índice das 12 seções. "Grupo: [X]".
- **02 UX Research:** diagnóstico da auditoria (5 → 24 de 26 itens ok, 13 → 0 falhas de contraste, 32 prints, 11 → 19 testes) com certezas (regras de negócio), o que foi corrigido e pendências; perfis de uso (leitor e administrador, só o que o código mostra); jornadas de `prototipo.json`. **Problem Statement, personas com nome, entrevistas e teste de usuário não existem no pacote e ficam `[X]`.**
- **03 Arquitetura:** sitemap com as 9 rotas do leitor e as 9 do back-office (INVENTARIO §1) e fluxos de navegação e de erro (INVENTARIO §7 e §6).

Chamadas: 5 (criação das seções, upload da prévia, conferência visual e 2 de ajuste do sitemap). Total do BookWise: 22.

## Protótipo (Fase 4)

64 ligações do `prototipo.json` (ON_CLICK, NAVIGATE), 0 pendentes (todos os destinos têm frame). Cada ligação é um retângulo tracejado "Gatilho → destino: texto" empilhado no canto superior esquerdo do frame de origem, porque o pacote não traz coordenadas dos botões. **Mover cada retângulo para cima do botão certo.** Ponto de partida: 05-01.

## Conferência (Fase 5)

- Estrutura: 88 frames de tela com PNG, 100 camadas de referência com imagem (88 telas + 12 da seção 11), 0 fora da seção, 0 nome fora do padrão, 0 preenchimentos soltos nas nativas.
- Corrigido: frames internos dos componentes com fundo branco padrão (35, apareciam no tema escuro); selos e rodapé do 08-05 no mobile.
- Contraste: 81 pares de `tokens.json > contrast`: os 74 pares com duas cores legíveis batem com os valores do pacote e nenhum falha o mínimo (`passa: true` em todos); 7 linhas têm o par em formato que o parser não separa (corpo, foco e rótulos do modal do livro) e ficam só com o valor do pacote. Mais 52 pares texto/fundo das variáveis `Cores` criadas (Claro e Escuro): todos acima de 4,5:1.
- Prints conferidos: 05-09, 05-26, 05-06, seção 08 inteira, 08-05.

## Chamadas ao MCP do Figma (contagem manual da sessão)

| Fase | Chamadas |
|---|---|
| Arquivo e sessão (`create_new_file`, `create_session`) | 2 |
| Fase 1 fundação (1 variáveis/estilos + 2 componentes) | 3 |
| Fase 2 telas nativas | 2 |
| Fase 3 demais telas (1 criação + 2 `upload_assets`) | 3 |
| Fase 4 protótipo | 1 |
| Fase 5 conferência e ajustes | 6 |
| Seções 01 a 03 | 5 |
| Total | 22 |

(Mais 10 chamadas de pré-voo e tentativas bloqueadas no arquivo do E-Commerce, contadas lá.)

## Inventário do pacote

94 PNGs: seção 05 = 26, 06 = 23, 07 = 27, 08 = 12, 11 = 6. Seções 09 (5), 10 (4) e 12 (4) são referências sem imagem. Aviso do `README.md`: `frontend/src/context/` tem `CurrentCustomerContext.tsx` e `currentCustomerContext.ts` (só diferem na caixa); não mexi no código do app.

## Observação sobre o processo

As skills `superpowers:*` não existem neste ambiente. O plano foi feito direto, sem subagentes, porque as chamadas ao Figma gastam o mesmo limite da conta.

## Segunda tentativa (2026-12-01, após verificação do status educacional)

- `whoami`: continua só com "Eduardo Andrade's team" (Starter) e "Projeto Integrador" (estudante, assento View). Nenhuma equipe EDU Pro apareceu.
- `use_figma` de leitura no arquivo `TTU1J84wNgt60UcMCaavuC`: mesmo erro de limite do plano Starter. Parei sem nova tentativa.
- Chamadas desta tentativa: 2 (`whoami` ok, `use_figma` bloqueado). Total acumulado: 6. Fases 1 a 5 continuam em 0.
- Para destravar: criar a equipe EDU Pro, mover (ou duplicar) o arquivo do E-Commerce para ela e criar o BookWise nela, passando o `planKey` da nova equipe. A chave do arquivo muda se ele for duplicado.

## Terceira tentativa (2026-12-01, após o upgrade)

- `whoami`: "Eduardo Andrade's team" agora aparece com `tier: student` (mesma chave `team::1348733087192806897`, o arquivo continua nela).
- `use_figma` de leitura: ainda devolveu o erro de limite "on the Starter plan". Provável atraso de propagação do plano no servidor do MCP, ou limite da conta ainda dentro da janela. Parei sem nova tentativa.
- Chamadas desta tentativa: 2 (`whoami` ok, `use_figma` bloqueado). Total acumulado: 8. Fases 1 a 5 continuam em 0.
