# TELAS — BookWise

Gerado por `node tools/figma-staging/capture.mjs --docs` a partir de `tools/figma-staging/screens.mjs`.
Fonte: frontend/ (React + Vite + Tailwind); docs/ux/INVENTARIO.md; docs/ux/AUDITORIA.md. Desktop 1440x900 e mobile 390x844 (PNG com deviceScaleFactor 2).
Os dados são fictícios (fixtures em `tools/figma-staging/fixtures/`); a API é simulada com `page.route()`.

Total: **82 telas/estados**.

- **05 Catálogo/Telas principais**: 24 telas
- **06 Fluxos (auth, checkout/seleção, confirmação, pedidos)**: 16 telas
- **07 Estados e erros**: 25 telas
- **08 Mobile**: 11 telas
- **09 Protótipo (ligações entre telas)**: 0 telas
- **10 Teste de usuário**: 0 telas
- **11 Antes vs. Depois**: 6 telas
- **12 Protótipos/Handoff**: 0 telas

## Telas capturadas

| id | seção do Figma | tela/estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
| 05-01 | 05 Catálogo/Telas principais | Catálogo do leitor: vitrine 3D, busca, filtros de categoria, Populares e Mais recentes | `/` | 1440x900 | Cliente Carlos selecionado (localStorage); GET /books e /categories/all simulados |
| 05-02 | 05 Catálogo/Telas principais | Detalhe de "Código Limpo": capa, metadados, categorias e ações Reservar/Emprestar/Comprar | `/books/1` | 1440x900 | Cliente Carlos; GET /books/1 |
| 05-03 | 05 Catálogo/Telas principais | Meus empréstimos de Marina: no prazo, vencendo, atrasado e devolvido, com selos de prazo | `/my-loans` | 1440x900 | Cliente Marina; GET /loans?userId=2 |
| 05-04 | 05 Catálogo/Telas principais | Minhas reservas: Ativa, Expirada e Atendida, com "Cancelar reserva" | `/my-reservations` | 1440x900 | Cliente Marina |
| 05-05 | 05 Catálogo/Telas principais | Minhas multas: aviso de total pendente, multa pendente com "Pagar multa" e multa paga | `/my-fines` | 1440x900 | Cliente Marina |
| 05-06 | 05 Catálogo/Telas principais | Minhas compras: Paga, Pendente e Cancelada | `/my-purchases` | 1440x900 | Cliente Marina |
| 05-07 | 05 Catálogo/Telas principais | Minha conta: cliente selecionado e atalhos | `/my-account` | 1440x900 | Cliente Marina |
| 05-08 | 05 Catálogo/Telas principais | Estante 3D (modo 3D) com painel de pipeline de renderização | `/shelf-3d` | 1440x900 | Cliente Carlos; aguarda o canvas WebGL |
| 05-09 | 05 Catálogo/Telas principais | Cover Studio: capa, histograma e filtros de imagem | `/cover-studio` | 1440x900 | Cliente Carlos; aguarda o canvas |
| 05-10 | 05 Catálogo/Telas principais | Back-office: indicadores, empréstimos por mês, alertas, estoque crítico e rankings | `/adm` | 1440x900 | Abrir /adm (sem login); GET /reports/* |
| 05-11 | 05 Catálogo/Telas principais | Tabela de livros com busca, "Aplicar desconto" e "Novo livro" | `/adm/books` | 1440x900 | Abrir /adm/books |
| 05-12 | 05 Catálogo/Telas principais | Tabela de categorias | `/adm/categories` | 1440x900 | Abrir /adm/categories |
| 05-13 | 05 Catálogo/Telas principais | Tabela de empréstimos com selos de status e "Devolver" | `/adm/loans` | 1440x900 | Abrir /adm/loans |
| 05-14 | 05 Catálogo/Telas principais | Tabela de reservas | `/adm/reservations` | 1440x900 | Abrir /adm/reservations |
| 05-15 | 05 Catálogo/Telas principais | Tabela de vendas | `/adm/sales` | 1440x900 | Abrir /adm/sales |
| 05-16 | 05 Catálogo/Telas principais | Tabela de multas com "Pagar" | `/adm/fines` | 1440x900 | Abrir /adm/fines |
| 05-17 | 05 Catálogo/Telas principais | Tabela de usuários e perfis | `/adm/users` | 1440x900 | Abrir /adm/users |
| 05-18 | 05 Catálogo/Telas principais | Configurações, aba "Aparência" (escolha de tema) | `/adm/settings` | 1440x900 | Abrir /adm/settings |
| 05-19 | 05 Catálogo/Telas principais | Catálogo no tema escuro | `/` | 1440x900 | localStorage bookwise-theme=dark |
| 05-20 | 05 Catálogo/Telas principais | Detalhe do livro no tema escuro | `/books/1` | 1440x900 | bookwise-theme=dark |
| 05-21 | 05 Catálogo/Telas principais | Meus empréstimos no tema escuro | `/my-loans` | 1440x900 | bookwise-theme=dark; cliente Marina |
| 05-22 | 05 Catálogo/Telas principais | Dashboard do back-office no tema escuro | `/adm` | 1440x900 | bookwise-theme=dark |
| 05-23 | 05 Catálogo/Telas principais | Tabela de livros no tema escuro | `/adm/books` | 1440x900 | bookwise-theme=dark |
| 05-24 | 05 Catálogo/Telas principais | Configurações no tema escuro | `/adm/settings` | 1440x900 | bookwise-theme=dark |
| 06-01 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Busca "machado" + chip "Romance" ativo (aria-pressed) | `/` | 1440x900 | Digitar no campo de busca e clicar no chip de categoria |
| 06-02 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Modal "Exploração do livro" com o livro 3D (capa fechada) e painel de dados e ações | `/` | 1440x900 | Clicar no card "Domain-Driven Design" e esperar 8 s a cena assentar |
| 06-03 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Faixa de sucesso "Empréstimo realizado com sucesso." | `/books/1` | 1440x900 | Clicar "Emprestar" |
| 06-04 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Faixa de sucesso "Reserva realizada com sucesso." | `/books/1` | 1440x900 | Clicar "Reservar" |
| 06-05 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Faixa de sucesso "Compra realizada com sucesso." | `/books/1` | 1440x900 | Clicar "Comprar" |
| 06-06 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Seletor "Navegando como…" do header com as opções visíveis | `/` | 1440x900 | Opções exibidas com size=4 só na captura (a lista nativa não aparece em screenshot); PNG recortado no canto do header |
| 06-07 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Estante em elevação 2D (Canvas 2D) | `/shelf-3d` | 1440x900 | Clicar "2D" no seletor Dimensão |
| 06-08 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Estante como sinal de varredura (1D) | `/shelf-3d` | 1440x900 | Clicar "1D" no seletor Dimensão |
| 06-09 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Reserva ativa cancelada: selo muda para "Cancelada" | `/my-reservations` | 1440x900 | Clicar "Cancelar reserva" (POST /reservations/301/cancel) |
| 06-10 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Após "Pagar multa": a multa passa para Paga | `/my-fines` | 1440x900 | Clicar "Pagar multa" (POST /fines/201/pay) |
| 06-11 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Modal "Novo livro" vazio | `/adm/books` | 1440x900 | Clicar "Novo livro" |
| 06-12 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Modal "Ajustar preços" com escopo Categoria, trecho do título e prévia | `/adm/books` | 1440x900 | Aplicar desconto → Aplicar em Categoria "Tecnologia" + trecho "o" |
| 06-13 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Modal de reajuste sem filtro: alerta âmbar "afeta TODO o acervo" | `/adm/books` | 1440x900 | Aplicar desconto (escopo padrão: todo o acervo) |
| 06-14 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Diálogo de confirmação "Remover …?" | `/adm/books` | 1440x900 | Clicar no ícone Remover da primeira linha |
| 06-15 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Diálogo "O estoque dos itens físicos será restaurado." | `/adm/loans` | 1440x900 | Clicar "Devolver" em um empréstimo ativo |
| 06-16 | 06 Fluxos (auth, checkout/seleção, confirmação, pedidos) | Modal "Novo empréstimo" | `/adm/loans` | 1440x900 | Clicar "Novo empréstimo" |
| 07-01 | 07 Estados e erros | Skeleton do catálogo | `/` | 1440x900 | GET /books nunca responde ("hang") |
| 07-02 | 07 Estados e erros | Erro da API com "Tentar novamente" | `/` | 1440x900 | GET /books responde 500 |
| 07-03 | 07 Estados e erros | "Nenhum livro encontrado." depois de buscar "zzzz" | `/` | 1440x900 | Digitar zzzz na busca |
| 07-04 | 07 Estados e erros | Acervo vazio: "Nenhum livro encontrado." e vitrine "Nenhum livro no acervo para montar a estante." | `/` | 1440x900 | GET /books devolve lista vazia |
| 07-05 | 07 Estados e erros | Vitrine sem WebGL: texto "Este navegador não expõe um contexto WebGL…" | `/` | 1440x900 | Script de captura faz getContext("webgl") devolver null (estado real do app sem WebGL) |
| 07-06 | 07 Estados e erros | Livro esgotado: Emprestar/Comprar desabilitados com motivo; Reservar habilitado | `/books/3` | 1440x900 | GET /books/3 (estoque 0) |
| 07-07 | 07 Estados e erros | "Emprestar bloqueado: você tem multa pendente." com link "Ver minhas multas" | `/books/1` | 1440x900 | Cliente Marina (multa pendente) |
| 07-08 | 07 Estados e erros | 404: "Livro não encontrado" com "Voltar ao catálogo" | `/books/999` | 1440x900 | GET /books/999 responde 404 |
| 07-09 | 07 Estados e erros | Erro 409 traduzido: "Você atingiu o limite de empréstimos em aberto…" | `/books/1` | 1440x900 | POST /loans responde 409 com "maximo de emprestimos" |
| 07-10 | 07 Estados e erros | "Selecione um cliente no cabeçalho para visualizar seus dados." | `/my-loans` | 1440x900 | Nenhum cliente em localStorage |
| 07-11 | 07 Estados e erros | Skeleton da lista | `/my-loans` | 1440x900 | GET /loans nunca responde |
| 07-12 | 07 Estados e erros | "Não foi possível carregar seus empréstimos." com "Tentar novamente" | `/my-loans` | 1440x900 | GET /loans responde 500 |
| 07-13 | 07 Estados e erros | "Você ainda não possui empréstimos." | `/my-loans` | 1440x900 | GET /loans devolve lista vazia |
| 07-14 | 07 Estados e erros | "Você não possui multas." | `/my-fines` | 1440x900 | Cliente Carlos (sem multas) |
| 07-15 | 07 Estados e erros | Painel lateral sem livro selecionado: "Clique em um livro da estante…" | `/shelf-3d` | 1440x900 | Abrir /shelf-3d sem clicar em nada |
| 07-16 | 07 Estados e erros | "Nenhum livro no acervo para montar a estante." | `/shelf-3d` | 1440x900 | GET /books devolve lista vazia |
| 07-17 | 07 Estados e erros | Skeleton do painel | `/adm` | 1440x900 | GET /reports/summary nunca responde |
| 07-18 | 07 Estados e erros | "Não foi possível carregar o painel." com "Tentar novamente" | `/adm` | 1440x900 | GET /reports/summary responde 500 |
| 07-19 | 07 Estados e erros | Tabela com texto "Carregando..." | `/adm/books` | 1440x900 | GET /books nunca responde |
| 07-20 | 07 Estados e erros | Erro de carga com "Tentar novamente" | `/adm/books` | 1440x900 | GET /books responde 500 |
| 07-21 | 07 Estados e erros | "Nenhum livro encontrado." | `/adm/books` | 1440x900 | GET /books devolve lista vazia |
| 07-22 | 07 Estados e erros | Modal "Editar livro" com "Informe o título." | `/adm/books` | 1440x900 | Editar o primeiro livro, apagar o título e Salvar |
| 07-23 | 07 Estados e erros | Erro inline "Informe um percentual entre 0,01% e 90%." | `/adm/books` | 1440x900 | Aplicar desconto e digitar 95 |
| 07-24 | 07 Estados e erros | Card de livro com hover (sobe 4px e ganha sombra) | `/` | 1440x900 | Mouse parado sobre o primeiro card de "Mais recentes" |
| 07-25 | 07 Estados e erros | Botão com anel de foco (navegação por teclado) | `/books/1` | 1440x900 | Foco por teclado em "Reservar" |
| 08-01 | 08 Mobile | Catálogo no celular | `/` | 390x844 | Viewport 390x844; cliente Carlos |
| 08-02 | 08 Mobile | Catálogo no celular, tema escuro | `/` | 390x844 | bookwise-theme=dark |
| 08-03 | 08 Mobile | Erro da API no celular | `/` | 390x844 | GET /books responde 500 |
| 08-04 | 08 Mobile | Busca sem resultado no celular | `/` | 390x844 | Digitar zzzz |
| 08-05 | 08 Mobile | Detalhe do livro no celular | `/books/1` | 390x844 | GET /books/1 |
| 08-06 | 08 Mobile | Bloqueio por multa no celular | `/books/1` | 390x844 | Cliente Marina |
| 08-07 | 08 Mobile | Meus empréstimos no celular | `/my-loans` | 390x844 | Cliente Marina |
| 08-08 | 08 Mobile | Minhas multas no celular | `/my-fines` | 390x844 | Cliente Marina |
| 08-09 | 08 Mobile | Dashboard do back-office no celular | `/adm` | 390x844 | Abrir /adm |
| 08-10 | 08 Mobile | Menu lateral do back-office aberto no celular | `/adm` | 390x844 | Tocar em "Abrir menu" |
| 08-11 | 08 Mobile | Tabela de livros no celular | `/adm/books` | 390x844 | Abrir /adm/books |
| 11-01 | 11 Antes vs. Depois | ANTES: catálogo em 05271e3 | `/` | 1440x900 | Checkout de 05271e3; cliente Carlos |
| 11-02 | 11 Antes vs. Depois | ANTES: detalhe do livro em 05271e3 | `/books/1` | 1440x900 | Checkout de 05271e3; cliente Carlos |
| 11-03 | 11 Antes vs. Depois | ANTES: meus empréstimos em 05271e3 | `/my-loans` | 1440x900 | Checkout de 05271e3; cliente Marina |
| 11-04 | 11 Antes vs. Depois | ANTES: minhas multas em 05271e3 | `/my-fines` | 1440x900 | Checkout de 05271e3; cliente Marina |
| 11-05 | 11 Antes vs. Depois | ANTES: dashboard em 05271e3 | `/adm` | 1440x900 | Checkout de 05271e3 |
| 11-06 | 11 Antes vs. Depois | ANTES: modal de reajuste de preços em 05271e3 | `/adm/books` | 1440x900 | Checkout de 05271e3; Aplicar desconto |

## 09 Protótipo (ligações entre telas)

A seção 09 não tem telas próprias: ela liga as telas acima. As ligações abaixo foram lidas do código
(`Link`, `navigate`, `openCart`, `openAuth`) e também estão em `prototipo.json`.

| de | gatilho | para |
|---|---|---|
| 05-01 catalogo | Clicar no card de um livro (abre a experiência do livro, sem mudar de rota) | 06-02 modal-experiencia-do-livro |
| 06-02 modal-experiencia-do-livro | Fechar ou Esc | 05-01 catalogo |
| 05-01 catalogo | Digitar na busca e/ou clicar no chip de categoria | 06-01 catalogo-busca-e-filtro-ativos |
| 05-01 catalogo | Busca sem resultado | 07-03 catalogo-sem-resultados |
| 05-01 catalogo | Trocar o cliente no seletor "Navegando como…" | 06-06 seletor-de-cliente |
| 05-01 catalogo | Sidebar: ícone Empréstimos | 05-03 meus-emprestimos |
| 05-01 catalogo | Sidebar: ícone Reservas | 05-04 minhas-reservas |
| 05-01 catalogo | Sidebar: ícone Compras | 05-06 minhas-compras |
| 05-01 catalogo | Sidebar: ícone Multas | 05-05 minhas-multas |
| 05-01 catalogo | Sidebar: ícone Estante 3D | 05-08 estante-3d-modo-3d |
| 05-01 catalogo | Sidebar: ícone Cover Studio | 05-09 cover-studio |
| 05-01 catalogo | Avatar ou link "Minha conta" | 05-07 minha-conta |
| 05-07 minha-conta | Link "Meus empréstimos" | 05-03 meus-emprestimos |
| 05-07 minha-conta | Link "Minhas reservas" | 05-04 minhas-reservas |
| 05-07 minha-conta | Link "Minhas compras" | 05-06 minhas-compras |
| 05-08 estante-3d-modo-3d | Botão "2D" no seletor Dimensão | 06-07 estante-3d-modo-2d |
| 05-08 estante-3d-modo-3d | Botão "1D" no seletor Dimensão | 06-08 estante-3d-modo-1d |
| 05-08 estante-3d-modo-3d | Breadcrumb "Catálogo" | 05-01 catalogo |
| 05-09 cover-studio | Breadcrumb "Catálogo" | 05-01 catalogo |
| 05-02 detalhe-livro-disponivel | Clicar "Emprestar" | 06-03 detalhe-emprestimo-sucesso |
| 05-02 detalhe-livro-disponivel | Clicar "Reservar" | 06-04 detalhe-reserva-sucesso |
| 05-02 detalhe-livro-disponivel | Clicar "Comprar" | 06-05 detalhe-compra-sucesso |
| 05-02 detalhe-livro-disponivel | Emprestar com o limite de empréstimos atingido (409) | 07-09 detalhe-emprestimo-limite-atingido |
| 05-02 detalhe-livro-disponivel | Abrir um livro sem estoque | 07-06 detalhe-esgotado |
| 07-07 detalhe-bloqueio-por-multa | Link "Ver minhas multas" | 05-05 minhas-multas |
| 07-08 detalhe-livro-nao-encontrado | Link "Voltar ao catálogo" | 05-01 catalogo |
| 05-04 minhas-reservas | Clicar "Cancelar reserva" | 06-09 minhas-reservas-cancelada |
| 05-05 minhas-multas | Clicar "Pagar multa" | 06-10 minhas-multas-paga |
| 05-03 meus-emprestimos | GET /loans falha | 07-12 meus-emprestimos-erro |
| 05-10 adm-dashboard | Sidebar do back-office: Livros | 05-11 adm-livros |
| 05-10 adm-dashboard | Sidebar do back-office: Categorias | 05-12 adm-categorias |
| 05-10 adm-dashboard | Sidebar do back-office: Empréstimos | 05-13 adm-emprestimos |
| 05-10 adm-dashboard | Sidebar do back-office: Reservas | 05-14 adm-reservas |
| 05-10 adm-dashboard | Sidebar do back-office: Vendas | 05-15 adm-vendas |
| 05-10 adm-dashboard | Sidebar do back-office: Multas | 05-16 adm-multas |
| 05-10 adm-dashboard | Sidebar do back-office: Usuários | 05-17 adm-usuarios |
| 05-10 adm-dashboard | Sidebar do back-office: Configurações | 05-18 adm-configuracoes-aparencia |
| 05-11 adm-livros | Clicar "Novo livro" | 06-11 adm-novo-livro-modal |
| 05-11 adm-livros | Clicar "Aplicar desconto" ou o ícone "Ajustar preço" | 06-13 adm-reajuste-sem-filtro-alerta-global |
| 06-13 adm-reajuste-sem-filtro-alerta-global | Escolher escopo Categoria/Livro e filtros | 06-12 adm-reajuste-com-filtro |
| 06-13 adm-reajuste-sem-filtro-alerta-global | Digitar percentual fora de 0,01–90 | 07-23 adm-reajuste-percentual-invalido |
| 05-11 adm-livros | Clicar no ícone Remover | 06-14 adm-confirmar-remocao-livro |
| 05-11 adm-livros | Clicar no ícone Editar e apagar o título | 07-22 adm-editar-livro-validacao |
| 05-13 adm-emprestimos | Clicar "Devolver" | 06-15 adm-confirmar-devolucao |
| 05-13 adm-emprestimos | Clicar "Novo empréstimo" | 06-16 adm-novo-emprestimo-modal |
| 05-10 adm-dashboard | Relatório falha (500) | 07-18 adm-dashboard-erro |
| 05-18 adm-configuracoes-aparencia | Escolher "Sempre o tema escuro" | 05-24 adm-configuracoes-tema-escuro |

## 10 Teste de usuário

O repositório não tem roteiro nem resultados de teste de usuário (nenhum documento em docs/ trata do assunto). A seção 10 fica reservada: tarefas e métricas permanecem **[X]** até existirem.

| tarefa | telas de apoio | taxa de conclusão | tempo (s) | erros | clareza (1–5) |
|---|---|---|---|---|---|
| [X] | [X] | [X] | [X] | [X] | [X] |

## 11 Antes vs. Depois

O "Antes" é a `main` em 05271e3 (definição de `docs/ux/AUDITORIA.md`), compilada em um worktree temporário e capturada com a mesma API simulada. O "Depois" é a versão atual. Cada par aponta a tela "Depois" correspondente das seções 05 a 07. A lista completa de mudanças e as razões de contraste antes/depois estão em `docs/ux/AUDITORIA.md` e `docs/ux/INVENTARIO.md`.

| Antes | Depois |
|---|---|
| 11-01 antes-catalogo | 05-01 catalogo |
| 11-02 antes-detalhe-livro | 05-02 detalhe-livro-disponivel |
| 11-03 antes-meus-emprestimos | 05-03 meus-emprestimos |
| 11-04 antes-minhas-multas | 05-05 minhas-multas |
| 11-05 antes-adm-dashboard | 05-10 adm-dashboard |
| 11-06 antes-adm-livros-reajuste | 06-13 adm-reajuste-sem-filtro-alerta-global |
