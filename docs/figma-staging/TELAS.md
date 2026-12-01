# TELAS: rotas e estados para o Figma

Gerado de `tools/figma-staging/lib/screens.mjs` (`node tools/figma-staging/gen-docs.mjs`). Cada linha é um frame. Viewports: desktop 1440x900, mobile 390x844 (PNG com deviceScaleFactor 2). Dados 100% simulados (`tools/figma-staging/fixtures/`), relógio fixo em 30/11/2026 12:00 (Brasília).

## 05 Catálogo e Telas principais

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 05-01 | 05 Catálogo e Telas principais | Catálogo: padrão | `/` | 1440x900 | Abrir / com cliente Carlos Pereira (localStorage bookwise-current-customer-id=3). |
| 05-02 | 05 Catálogo e Telas principais | Catálogo: grade "ver todos" com livros esgotados | `/` | 1440x900 | Em / clicar em "ver todos" em Populares: a grade usa BookCard completo (Disponível / Esgotado). Estoque 0 em Padrões de Projeto e Refatoração (fixtures/books.json). |
| 05-03 | 05 Catálogo e Telas principais | Catálogo: tema escuro | `/` | 1440x900 | Abrir / com localStorage bookwise-theme=dark. |
| 05-04 | 05 Catálogo e Telas principais | Catálogo: filtros ativos (busca + categoria) | `/` | 1440x900 | Em / digitar "machado" na busca e ativar o chip Romance (debounce de 400 ms, avançado no relógio simulado). |
| 05-05 | 05 Catálogo e Telas principais | Modal da experiência do livro: padrão (3D, fechado) | `/` | 1440x900 | Em / clicar no card "Domain-Driven Design" do carrossel Populares: abre BookExperienceModal. |
| 05-06 | 05 Catálogo e Telas principais | Detalhe do livro: disponível (estoque 8) | `/books/1` | 1440x900 | Abrir /books/1 com cliente Carlos. |
| 05-07 | 05 Catálogo e Telas principais | Detalhe do livro: últimas unidades (estoque 2) | `/books/2` | 1440x900 | Abrir /books/2 (estoque 2 em fixtures/books.json): o texto mostra "2 disponível(is)". |
| 05-08 | 05 Catálogo e Telas principais | Detalhe do livro: esgotado (estoque 0) | `/books/3` | 1440x900 | Abrir /books/3 (estoque 0): Emprestar e Comprar desabilitados, Reservar ativo. |
| 05-09 | 05 Catálogo e Telas principais | Meus empréstimos: selos de status e de prazo | `/my-loans` | 1440x900 | Abrir /my-loans com cliente Marina Souza. |
| 05-10 | 05 Catálogo e Telas principais | Minhas reservas: lista com status | `/my-reservations` | 1440x900 | Abrir /my-reservations com cliente Marina. |
| 05-11 | 05 Catálogo e Telas principais | Minhas multas: multa pendente e paga | `/my-fines` | 1440x900 | Abrir /my-fines com cliente Marina. |
| 05-12 | 05 Catálogo e Telas principais | Minhas compras: lista com status | `/my-purchases` | 1440x900 | Abrir /my-purchases com cliente Marina (compras Paga, Pendente e Cancelada). |
| 05-13 | 05 Catálogo e Telas principais | Minha conta: padrão | `/my-account` | 1440x900 | Abrir /my-account com cliente Marina. |
| 05-14 | 05 Catálogo e Telas principais | Estante 3D: modo 3D | `/shelf-3d` | 1440x900 | Abrir /shelf-3d (modo 3D é o padrão). |
| 05-15 | 05 Catálogo e Telas principais | Estante 3D: modo 2D | `/shelf-3d` | 1440x900 | Em /shelf-3d clicar em "2D". |
| 05-16 | 05 Catálogo e Telas principais | Cover Studio: padrão | `/cover-studio` | 1440x900 | Abrir /cover-studio. |
| 05-17 | 05 Catálogo e Telas principais | Admin: Dashboard: padrão (estoque crítico e alertas) | `/adm` | 1440x900 | Abrir /adm (back-office, sem login). |
| 05-18 | 05 Catálogo e Telas principais | Admin: Livros: lista | `/adm/books` | 1440x900 | Abrir /adm/books. |
| 05-19 | 05 Catálogo e Telas principais | Admin: Categorias: lista | `/adm/categories` | 1440x900 | Abrir /adm/categories. |
| 05-20 | 05 Catálogo e Telas principais | Admin: Empréstimos: lista | `/adm/loans` | 1440x900 | Abrir /adm/loans. |
| 05-21 | 05 Catálogo e Telas principais | Admin: Reservas: lista | `/adm/reservations` | 1440x900 | Abrir /adm/reservations. |
| 05-22 | 05 Catálogo e Telas principais | Admin: Vendas: lista | `/adm/sales` | 1440x900 | Abrir /adm/sales. |
| 05-23 | 05 Catálogo e Telas principais | Admin: Multas: lista | `/adm/fines` | 1440x900 | Abrir /adm/fines. |
| 05-24 | 05 Catálogo e Telas principais | Admin: Usuários: lista | `/adm/users` | 1440x900 | Abrir /adm/users. |
| 05-25 | 05 Catálogo e Telas principais | Admin: Configurações: aba Aparência | `/adm/settings` | 1440x900 | Abrir /adm/settings (aba Aparência é a inicial). |
| 05-26 | 05 Catálogo e Telas principais | Admin: Livros: tema escuro | `/adm/books` | 1440x900 | Abrir /adm/books com bookwise-theme=dark. |

## 06 Fluxos (auth, checkout, confirmação, pedidos)

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 06-01 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Identificação do cliente (no lugar de login): seletor "Navegando como" aberto | `/` | 1440x900 | Em / abrir o seletor do header (size=4 só na captura). Não existe login: o cliente atual é só este <select>. |
| 06-02 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Detalhe do livro: sem cliente selecionado (ações desabilitadas) | `/books/1` | 1440x900 | Abrir /books/1 sem a chave bookwise-current-customer-id no localStorage. |
| 06-03 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Reserva: sucesso: "Reserva realizada com sucesso." | `/books/3` | 1440x900 | Em /books/3 clicar em Reservar (POST /reservations simulado devolve 201). |
| 06-04 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Empréstimo: sucesso: "Empréstimo realizado com sucesso." | `/books/1` | 1440x900 | Em /books/1 clicar em Emprestar (POST /loans devolve 201). |
| 06-05 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Compra (checkout em 1 clique): confirmação: "Compra realizada com sucesso." | `/books/1` | 1440x900 | Em /books/1 clicar em Comprar (POST /sales devolve 201). Não há carrinho nem passos: a compra é uma única ação. |
| 06-06 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Compra: falha na compra: estoque insuficiente (409) | `/books/2` | 1440x900 | Em /books/2 clicar em Comprar com POST /sales respondendo 409 "Estoque insuficiente". |
| 06-07 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Empréstimo: bloqueado por multa pendente | `/books/1` | 1440x900 | Abrir /books/1 com cliente Marina (multa pendente em fixtures/fines.json). |
| 06-08 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Empréstimo: falha: limite de empréstimos em aberto (409) | `/books/1` | 1440x900 | Em /books/1 clicar em Emprestar com POST /loans respondendo 409 "maximo de emprestimos". |
| 06-09 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Nova venda: modal padrão | `/adm/sales` | 1440x900 | Em /adm/sales clicar em "Nova venda". |
| 06-10 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Nova venda: erro de validação: "Selecione o usuário." | `/adm/sales` | 1440x900 | No modal "Nova venda" clicar em "Registrar venda" sem escolher o cliente. |
| 06-11 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Vendas: modal de confirmação para cancelar venda | `/adm/sales` | 1440x900 | Em /adm/sales clicar no ícone "Cancelar venda" da primeira linha. |
| 06-12 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Vendas: toast de sucesso após cancelar | `/adm/sales` | 1440x900 | Confirmar o cancelamento da venda (POST /sales/{id}/cancel devolve 200). |
| 06-13 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Vendas: toast de erro ao cancelar (409) | `/adm/sales` | 1440x900 | Confirmar o cancelamento com POST /sales/{id}/cancel respondendo 409 "Venda ja cancelada". |
| 06-14 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Empréstimos: confirmação de devolução | `/adm/loans` | 1440x900 | Em /adm/loans clicar em "Registrar devolução" da primeira linha ativa. |
| 06-15 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Reservas: confirmação de cancelamento de reserva | `/adm/reservations` | 1440x900 | Em /adm/reservations clicar em "Cancelar reserva" da primeira linha. |
| 06-16 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Multas: confirmação de pagamento | `/adm/fines` | 1440x900 | Em /adm/fines clicar em "Registrar pagamento" da primeira multa pendente. |
| 06-17 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Novo usuário (cadastro): modal padrão | `/adm/users` | 1440x900 | Em /adm/users clicar em "Novo usuário". É o único cadastro do front; não há cadastro público. |
| 06-18 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Novo usuário (cadastro): erro da API (409 e-mail em uso) | `/adm/users` | 1440x900 | No modal preencher nome e e-mail e salvar com POST /users respondendo 409 "Email ja cadastrado". |
| 06-19 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Livros: confirmação de remoção (perigo) | `/adm/books` | 1440x900 | Em /adm/books clicar em "Remover" da primeira linha. |
| 06-20 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Editar livro: erro de validação: "Informe o título." | `/adm/books` | 1440x900 | Editar o primeiro livro, apagar o título e clicar em Salvar. |
| 06-21 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Reajuste de preços: padrão com alerta de escopo global | `/adm/books` | 1440x900 | Em /adm/books clicar em "Aplicar desconto" (sem livro nem categoria). |
| 06-22 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Reajuste de preços: erro: percentual fora da faixa | `/adm/books` | 1440x900 | No modal de reajuste digitar 95 em "Percentual (%)". |
| 06-23 | 06 Fluxos (auth, checkout, confirmação, pedidos) | Admin: Reajuste de preços: com filtro de categoria e prévia | `/adm/books` | 1440x900 | No modal escolher Aplicar em = Uma categoria, categoria Tecnologia e trecho "o". |

## 07 Estados e erros

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 07-01 | 07 Estados e erros | Catálogo: carregando (skeleton) | `/` | 1440x900 | GET /books nunca responde: o skeleton "Carregando catálogo" permanece. |
| 07-02 | 07 Estados e erros | Catálogo: vazio: busca sem resultado | `/` | 1440x900 | Em / buscar "zzzz". |
| 07-03 | 07 Estados e erros | Catálogo: vazio: acervo sem livros | `/` | 1440x900 | GET /books devolve lista vazia. |
| 07-04 | 07 Estados e erros | Catálogo: erro da API com "Tentar novamente" | `/` | 1440x900 | GET /books responde 500 "Erro interno do servidor". |
| 07-05 | 07 Estados e erros | Catálogo: sem WebGL (fallback textual da vitrine) | `/` | 1440x900 | WebGL desativado no navegador (getContext("webgl") devolve null). |
| 07-06 | 07 Estados e erros | Detalhe do livro: não encontrado (404) | `/books/999` | 1440x900 | Abrir /books/999. |
| 07-07 | 07 Estados e erros | Detalhe do livro: carregando | `/books/1` | 1440x900 | GET /books/1 nunca responde: texto "Carregando livro...". |
| 07-08 | 07 Estados e erros | Detalhe do livro: erro ao carregar | `/books/1` | 1440x900 | GET /books/1 responde 500. |
| 07-09 | 07 Estados e erros | Meus empréstimos: sem cliente selecionado | `/my-loans` | 1440x900 | Abrir /my-loans sem cliente no localStorage. |
| 07-10 | 07 Estados e erros | Meus empréstimos: carregando (skeleton) | `/my-loans` | 1440x900 | GET /loans nunca responde. |
| 07-11 | 07 Estados e erros | Meus empréstimos: vazio | `/my-loans` | 1440x900 | GET /loans devolve lista vazia. |
| 07-12 | 07 Estados e erros | Meus empréstimos: erro com "Tentar novamente" | `/my-loans` | 1440x900 | GET /loans responde 500. |
| 07-13 | 07 Estados e erros | Minhas reservas: vazio | `/my-reservations` | 1440x900 | GET /reservations devolve lista vazia. |
| 07-14 | 07 Estados e erros | Minhas reservas: erro ao cancelar reserva (409) | `/my-reservations` | 1440x900 | Clicar em "Cancelar reserva" com POST /reservations/{id}/cancel respondendo 409. |
| 07-15 | 07 Estados e erros | Minhas multas: vazio | `/my-fines` | 1440x900 | GET /fines devolve lista vazia. |
| 07-16 | 07 Estados e erros | Minhas multas: erro com "Tentar novamente" | `/my-fines` | 1440x900 | GET /fines responde 500. |
| 07-17 | 07 Estados e erros | Minhas compras: vazio | `/my-purchases` | 1440x900 | GET /sales devolve lista vazia. |
| 07-18 | 07 Estados e erros | Minhas compras: erro com "Tentar novamente" | `/my-purchases` | 1440x900 | GET /sales responde 500. |
| 07-19 | 07 Estados e erros | Estante 3D: vazio: sem livros | `/shelf-3d` | 1440x900 | GET /books devolve lista vazia. |
| 07-20 | 07 Estados e erros | Estante 3D: erro ao carregar o acervo | `/shelf-3d` | 1440x900 | GET /books responde 500. |
| 07-21 | 07 Estados e erros | Admin: Dashboard: carregando (skeleton) | `/adm` | 1440x900 | GET /reports/summary nunca responde. |
| 07-22 | 07 Estados e erros | Admin: Dashboard: erro com "Tentar novamente" | `/adm` | 1440x900 | GET /reports/summary responde 500. |
| 07-23 | 07 Estados e erros | Admin: Livros: carregando | `/adm/books` | 1440x900 | GET /books nunca responde: texto "Carregando...". |
| 07-24 | 07 Estados e erros | Admin: Livros: vazio | `/adm/books` | 1440x900 | GET /books devolve lista vazia. |
| 07-25 | 07 Estados e erros | Admin: Livros: erro com "Tentar novamente" | `/adm/books` | 1440x900 | GET /books responde 500. |
| 07-26 | 07 Estados e erros | Admin: Empréstimos: vazio | `/adm/loans` | 1440x900 | GET /loans devolve lista vazia. |
| 07-27 | 07 Estados e erros | Admin: Empréstimos: erro com "Tentar novamente" | `/adm/loans` | 1440x900 | GET /loans responde 500. |

## 08 Mobile

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 08-01 | 08 Mobile | Catálogo: padrão | `/` | 390x844 | Abrir / em 390x844 com cliente Carlos. |
| 08-02 | 08 Mobile | Catálogo: tema escuro | `/` | 390x844 | Abrir / em 390x844 com bookwise-theme=dark. |
| 08-03 | 08 Mobile | Detalhe do livro: disponível | `/books/1` | 390x844 | Abrir /books/1 em 390x844. |
| 08-04 | 08 Mobile | Detalhe do livro: esgotado | `/books/3` | 390x844 | Abrir /books/3 em 390x844. |
| 08-05 | 08 Mobile | Meus empréstimos: selos de status e de prazo | `/my-loans` | 390x844 | Abrir /my-loans em 390x844 com cliente Marina. |
| 08-06 | 08 Mobile | Minhas reservas: lista com status | `/my-reservations` | 390x844 | Abrir /my-reservations em 390x844. |
| 08-07 | 08 Mobile | Minhas multas: multa pendente e paga | `/my-fines` | 390x844 | Abrir /my-fines em 390x844. |
| 08-08 | 08 Mobile | Minhas compras: lista com status | `/my-purchases` | 390x844 | Abrir /my-purchases em 390x844. |
| 08-09 | 08 Mobile | Minha conta: padrão | `/my-account` | 390x844 | Abrir /my-account em 390x844. |
| 08-10 | 08 Mobile | Catálogo: erro da API com "Tentar novamente" | `/` | 390x844 | GET /books responde 500 em 390x844. |
| 08-11 | 08 Mobile | Admin: Dashboard: padrão | `/adm` | 390x844 | Abrir /adm em 390x844 (menu vira botão "Abrir menu"). |
| 08-12 | 08 Mobile | Admin: Livros: lista | `/adm/books` | 390x844 | Abrir /adm/books em 390x844. |

## 09 Protótipo

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 09-01 | 09 Protótipo | Fluxo: explorar e emprestar: referência (reaproveita as telas 05–08) | — | — | Montar no Figma ligando os frames existentes; sem captura própria. |
| 09-02 | 09 Protótipo | Fluxo: comprar: referência (reaproveita as telas 05–08) | — | — | Montar no Figma ligando os frames existentes; sem captura própria. |
| 09-03 | 09 Protótipo | Fluxo: reservar e acompanhar: referência (reaproveita as telas 05–08) | — | — | Montar no Figma ligando os frames existentes; sem captura própria. |
| 09-04 | 09 Protótipo | Fluxo: multa bloqueia empréstimo: referência (reaproveita as telas 05–08) | — | — | Montar no Figma ligando os frames existentes; sem captura própria. |
| 09-05 | 09 Protótipo | Fluxo: back-office: referência (reaproveita as telas 05–08) | — | — | Montar no Figma ligando os frames existentes; sem captura própria. |

## 10 Teste de usuário

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 10-01 | 10 Teste de usuário | [X]: [X] | [X] | [X] | [X] |
| 10-02 | 10 Teste de usuário | [X]: [X] | [X] | [X] | [X] |
| 10-03 | 10 Teste de usuário | [X]: [X] | [X] | [X] | [X] |
| 10-04 | 10 Teste de usuário | [X]: [X] | [X] | [X] | [X] |

## 11 Antes vs. Depois

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 11-01 | 11 Antes vs. Depois | Texto "Disponível"/"Esgotado" do card: antes (código de 05271e3); depois = 05-02 | `/` | 1440x900 | Checkout de 05271e3 num worktree temporário, mesma rota, cliente e API simulada da tela 05-02. |
| 11-02 | 11 Antes vs. Depois | Selo "Cancelada": antes (código de 05271e3); depois = 05-12 | `/my-purchases` | 1440x900 | Checkout de 05271e3 num worktree temporário, mesma rota, cliente e API simulada da tela 05-12. |
| 11-03 | 11 Antes vs. Depois | Selo "Pendente" (multa e venda): antes (código de 05271e3); depois = 05-11 | `/my-fines` | 1440x900 | Checkout de 05271e3 num worktree temporário, mesma rota, cliente e API simulada da tela 05-11. |
| 11-04 | 11 Antes vs. Depois | Botão Comprar (emerald): antes (código de 05271e3); depois = 05-06 | `/books/1` | 1440x900 | Checkout de 05271e3 num worktree temporário, mesma rota, cliente e API simulada da tela 05-06. |
| 11-05 | 11 Antes vs. Depois | Alerta de reajuste global: antes (código de 05271e3); depois = 06-21 | `/adm/books` | 1440x900 | Checkout de 05271e3 num worktree temporário, mesma rota, cliente e API simulada da tela 06-21. |
| 11-06 | 11 Antes vs. Depois | Selos de prazo do empréstimo: antes (código de 05271e3); depois = 05-09 | `/my-loans` | 1440x900 | Checkout de 05271e3 num worktree temporário, mesma rota, cliente e API simulada da tela 05-09. |

## 12 Protótipos e Handoff

| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 12-01 | 12 Protótipos e Handoff | Tokens: documento de handoff | — | — | Arquivo docs/figma-staging/tokens.json. |
| 12-02 | 12 Protótipos e Handoff | Componentes: documento de handoff | — | — | Arquivo docs/figma-staging/components.md. |
| 12-03 | 12 Protótipos e Handoff | Ligações do protótipo: documento de handoff | — | — | Arquivo docs/figma-staging/prototipo.json. |
| 12-04 | 12 Protótipos e Handoff | Índice das telas: documento de handoff | — | — | Arquivo docs/figma-staging/manifest.json. |

## Não foi possível capturar

Pedido no briefing e inexistente no front (nada foi inventado):

| item | por quê |
|---|---|
| Drawer do carrinho (vazio e com itens) | Não existe carrinho no front: "Comprar" cria a venda direto (BookDetailPage). Não há rota, estado nem componente. |
| Modal de login | Não há autenticação (INVENTARIO linha 5). A identificação é o seletor "Navegando como" (captura 06-01). |
| Modal de cadastro público | Não há cadastro de cliente. O único cadastro é o modal de usuário do back-office (capturas 06-17 e 06-18). |
| Erros reais de login e cadastro | Sem login. Do cadastro de usuário existe só o erro da API exibido no modal (06-18); campos vazios não têm validação própria. |
| Stepper (componente de passos) | Não existe componente de passos no código (ver "Não existe no front" em components.md). |
| Checkout em 2 passos | Não existe checkout em passos nem Stepper: a compra é uma ação (06-05). |
| Falha de pagamento | Não há pagamento (forma fixa "Portal"). A única falha de compra é o 409 de estoque (06-06). |
| Meus pedidos com modal de cancelar | Minhas compras (05-12) não tem cancelamento; "Cancelar reserva" em Minhas reservas é direto, sem modal. O modal de cancelar existe só no admin (06-11, 06-15). |
| Sessão expirada | Sem sessão nem token: http.ts não trata 401. Não há tela nem estado para forçar. |
| Estado "últimas unidades" no catálogo | O card só distingue Disponível e Esgotado. A contagem baixa aparece no detalhe (05-07) e no admin. |
