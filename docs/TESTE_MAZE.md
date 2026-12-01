# Teste de usabilidade no Maze (BookWise)

Estudo curto, com protótipo do Figma, para ver se uma pessoa comum acha e faz as tarefas principais do portal do leitor. Material de apoio (telas, áreas clicáveis, caminhos) em [`teste-maze/`](teste-maze/README.md). As telas vêm de [`figma-staging`](figma-staging/README.md): dados simulados, relógio fixo em 30/11/2026.

Nenhum resultado foi coletado ainda. Onde aparece `[X]`, falta dado real.

## O que o protótipo tem (e o que não tem)

O Maze deixa o participante clicar só nas áreas ligadas no Figma. O BookWise real não tem login, carrinho nem checkout em passos (`figma-staging/prototipo.json`). Quem está "navegando" é escolhido no seletor "Navegando como", no topo.

Por isso quatro tarefas propostas foram ajustadas ao que existe nas telas e no código:

| Tarefa | O que foi proposto | O que foi feito | Motivo |
|---|---|---|---|
| T1 | Achar Código Limpo pela busca ou pela categoria e abrir a página do livro | Achar Código Limpo pela Estante 3D e abrir a página dele | No catálogo, clicar num card abre uma janela da experiência do livro (`BookExperienceModal`), não a página `/books/1`. A página só abre pela Estante 3D ("Abrir detalhe do livro"). Também não há frame de busca ou categoria com Código Limpo (a busca capturada é "machado"). |
| T2 | Escolher o cliente Marina e pedir o livro emprestado | Escolher o cliente Carlos Pereira e pedir Código Limpo emprestado | A Marina tem multa pendente (R$ 20,00), então o app bloqueia o empréstimo (frame 06-07). O frame de sucesso (06-04) é do Carlos. O bloqueio da Marina fica como tela de apoio. |
| T3 | Abrir Minhas multas e pagar a multa pendente | Igual, começando na Minha conta da Marina | Existe. O frame de sucesso `05-11-pago` é a captura real de Minhas multas depois do clique em "Pagar multa" (multa de R$ 20,00 como "Paga", sem o aviso de pendência). |
| T4 | Abrir Meus empréstimos e dizer qual está atrasado | Igual, mais uma pergunta de múltipla escolha | Existe. A resposta é dada numa pergunta do Maze, porque nenhum empréstimo é clicável. |

Limites que afetam a leitura dos resultados:

- T1: no caminho feito a mão, o participante precisa clicar no livro certo dentro da estante desenhada (só Código Limpo está ligado). No app real há um passo a mais (selecionar o livro e depois "Abrir detalhe do livro"); o protótipo junta os dois, como o `prototipo.json` já faz.
- T3: a tela de sucesso é `05-11-pago` (`teste-maze/telas/05-11-pago.png`), gerada por `tools/figma-staging/capture-t3.mjs`: clique real em "Pagar multa" na tela da Marina, com a API simulada marcando a multa 201 como paga, no mesmo tamanho do frame 05-11 (1440x900, escala 2), sem editar imagem. Ela não faz parte do `manifest.json` do figma-staging (por isso não há HTML dela). No Figma, importe-a como um frame à parte.

## Estrutura do estudo no Maze

Blocos, nesta ordem:

1. Boas-vindas e contexto (texto).
2. Missão T1, depois escala de clareza.
3. Missão T2, depois escala de clareza.
4. Missão T3, depois escala de clareza.
5. Missão T4, pergunta de múltipla escolha, depois escala de clareza.
6. Pergunta aberta.
7. Agradecimento.

### Bloco 1: boas-vindas

> Olá! Você vai usar o BookWise, uma biblioteca na internet onde se pode ver livros, pegar emprestado, comprar e pagar multas. Vamos pedir 4 tarefas simples. Não é uma prova: queremos saber se o site está claro, e o teste é do site, não de você. Se não achar, pode dizer que não achou. Leva uns 5 minutos.

### Missões

Todas as missões usam o protótipo no tamanho de tela de computador (1440x900).

| Missão | Tela inicial | Texto exato da missão | Caminho esperado | Tela de sucesso |
|---|---|---|---|---|
| T1 | `05-01` Catálogo | Você quer ler o livro "Código Limpo". Encontre esse livro e abra a página dele. | `05-01` → `05-14` → `05-06` | `05-06` Detalhe do livro |
| T2 | `06-02` Detalhe do livro, sem cliente | Você está na página do livro "Código Limpo", mas ainda não disse quem é. Escolha o cliente "Carlos Pereira" no topo da página e peça o livro emprestado. | `06-02` → `05-06` → `06-04` | `06-04` Empréstimo realizado com sucesso |
| T3 | `05-13` Minha conta (Marina Souza) | Você é a Marina e esqueceu uma multa. Abra "Minhas multas" e pague a multa que está pendente. | `05-13` → `05-11` → `05-11-pago` (clique em "Pagar multa") | `05-11-pago` Minhas multas, multa paga |
| T4 | `05-13` Minha conta (Marina Souza) | Você é a Marina. Abra "Meus empréstimos" e veja qual livro está atrasado. | `05-13` → `05-09` | `05-09` Meus empréstimos, mais a resposta certa na pergunta abaixo |

Cliques esperados, com o nome exato da área clicável (ver `teste-maze/fluxos.json`):

| Missão | Clique 1 | Clique 2 |
|---|---|---|
| T1 | `05-01`: Menu lateral: Estante 3D → `05-14` | `05-14`: Livro: Código Limpo (estante) → `05-06` |
| T2 | `06-02`: Navegando como → `05-06` | `05-06`: Emprestar → `06-04` |
| T3 | `05-13`: Menu lateral: Multas → `05-11` | `05-11`: Pagar multa → `05-11-pago` |
| T4 | `05-13`: Meus empréstimos → `05-09` | (sem segundo clique) |

Pergunta de múltipla escolha da T4 (logo depois de chegar em `05-09`):

> Qual livro está atrasado? Opções: Dom Casmurro; Fundação; Código Limpo; Grande Sertão: Veredas.

Resposta certa: Código Limpo (empréstimo de 06/11/2026, atrasado há 10 dias; selo "Atrasado" na tela). A ordem das opções deve ser embaralhada no Maze.

### Telas por missão (necessárias e de apoio)

As áreas clicáveis de todas estão em `teste-maze/hotspots.json`. As de apoio dão a chance de errar de forma realista.

| Missão | Necessárias | Apoio |
|---|---|---|
| T1 | `05-01`, `05-14`, `05-06` | `05-05` (janela do livro, ao clicar num card), `05-15` (estante em 2D), `05-04` (catálogo com busca) |
| T2 | `06-02`, `05-06`, `06-04` | `06-01` (lista de clientes aberta), `06-07` (empréstimo bloqueado por multa) |
| T3 | `05-13`, `05-11`, `05-11-pago` | `05-09`, `05-10`, `05-12` (menu lateral) |
| T4 | `05-13`, `05-09` | `05-10`, `05-12`, `05-11` (menu lateral) |

Também estão no kit `05-16` (Cover Studio), porque o menu lateral leva a ele. Total: 17 telas. As 16 originais têm `id`, PNG e HTML conferidos no `manifest.json`; a 17ª (`05-11-pago`) é captura própria do kit.

### Escala de clareza (depois de cada missão)

> Quão claro foi fazer essa tarefa? (1 = muito confuso, 5 = muito claro)

Escala de 1 a 5, uma pergunta por missão.

### Pergunta aberta (no fim)

> Teve algum momento em que você ficou em dúvida ou não soube onde clicar? Conte o que aconteceu, com suas palavras.

## Métricas

| Métrica | Como medir | T1 | T2 | T3 | T4 |
|---|---|---|---|---|---|
| Taxa de conclusão | % que chegou ao fim pelo caminho esperado (ou por outro caminho que chega à mesma tela, contado à parte) | [X] | [X] | [X] | [X] |
| Tempo até concluir | Mediana, em segundos, só de quem concluiu | [X] | [X] | [X] | [X] |
| Erros | % que saiu do caminho esperado e voltou ou desistiu | [X] | [X] | [X] | [X] |
| Cliques errados | Média de cliques fora das áreas ligadas, por participante | [X] | [X] | [X] | [X] |
| Clareza | Média da escala de 1 a 5 | [X] | [X] | [X] | [X] |

Pontos de atenção já esperados (hipóteses a confirmar, não resultados): em T1, clicar num card do catálogo (que abre uma janela e não a página); em T2, escolher a Marina e cair no bloqueio por multa.

## Registro por participante

Uma linha por pessoa. Não guarde nome ou e-mail: use só um código (P01, P02...).

| Participante | Data | T1 concluiu | T1 tempo (s) | T1 cliques errados | T1 clareza | T2 concluiu | T2 tempo (s) | T2 cliques errados | T2 clareza | T3 concluiu | T3 tempo (s) | T3 cliques errados | T3 clareza | T4 concluiu | T4 tempo (s) | T4 cliques errados | T4 clareza | Resposta aberta |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P01 | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] |
| P02 | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] |
| P03 | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] |
| P04 | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] |
| P05 | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] | [X] |

A seção 10 do Figma (Teste de usuário) fica com `[X]` até haver dados reais.
