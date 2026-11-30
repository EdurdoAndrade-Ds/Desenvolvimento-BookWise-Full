# Auditoria de UX do BookWise contra a especificação

Base: `frontend/` na branch `docs/ux-prints-inventario`. Estado "antes" = `main` em 05271e3; "depois" = esta branch.
Legenda: **ok** · **parcial** · **ausente**. Prints em [`prints/`](prints/).

| # | Item | Antes | Depois | Arquivo(s) | Observação |
|---|---|---|---|---|---|
| 1a | Catálogo: busca por título, autor, ISBN | ok | ok | `pages/customer/CatalogPage.tsx` | `GET /books?q=` |
| 1b | Catálogo: filtro por categoria | ok | ok | `components/CategoryFilterBar.tsx` | Filtra no cliente só a página carregada (8 livros) |
| 1c | Catálogo: filtros de formato e disponibilidade | ausente | ausente | — | Precisa de parâmetros novos no back-end (`GET /books` só aceita `q`, `page`, `size`) |
| 1d | Card: capa, título, autor, preço, selo de disponibilidade | parcial | parcial | `components/BookCard.tsx` | Falta **formato** no card; disponibilidade é texto "Disponível/Esgotado" |
| 1e | Catálogo: carregando, vazio, erro com retry | parcial | ok | `CatalogPage.tsx` | Skeleton incluído |
| 2a | Detalhe: ISBN, gênero, ano, formato, estoque, ações | ok | ok | `pages/customer/BookDetailPage.tsx` | |
| 2b | Detalhe: categorias | ausente | ausente | `BookDetailPage.tsx` | O dado vem da API; só aparece o gênero |
| 2c | Estoque 0: ações desabilitadas com motivo escrito | parcial | ok | `BookDetailPage.tsx` | Aviso âmbar; Reservar segue habilitado |
| 2d | 404 amigável | ok | ok | `BookDetailPage.tsx` | "Livro não encontrado" + voltar |
| 2e | 409 do back-end vira mensagem clara | parcial | ok | `lib/apiMessages.ts` | Antes todo 409 virava "sem estoque" |
| 3 | Minhas atividades (empréstimos, reservas, compras) | parcial | ok | `pages/customer/My*Page.tsx` | Prazo em destaque; skeleton; retry |
| 4a | Multas: selo + linha com valor e próximo passo | parcial | ok | `MyFinesPage.tsx` | "R$ 2,00 por dia × N dias" + "pague para liberar" |
| 4b | Bloqueio por multa visível antes de emprestar (detalhe) | ausente | ok | `BookDetailPage.tsx` | |
| 4c | Idem no modal "experiência do livro" do catálogo | ausente | ausente | `components/BookExperienceModal.tsx` | Só traduz o 409 após a tentativa |
| 5 | /shelf-3d: 1D/2D/3D, vazio com instrução, caminho de volta | parcial | ok | `Shelf3DPage.tsx` | Breadcrumb incluído |
| 6 | /cover-studio: controles e caminho de volta | parcial | ok | `CoverStudioPage.tsx` | Breadcrumb incluído |
| 7a | Dashboard: indicadores, top livros, série mensal | ok | ok | `pages/DashboardPage.tsx` | |
| 7b | Dashboard: estoque crítico | parcial | parcial | `DashboardPage.tsx` | Só a contagem; a lista (`/reports/low-stock`) existe no serviço mas não é exibida |
| 7c | Dashboard: carregando/erro | ausente | ausente | `DashboardPage.tsx` | Erros são engolidos (`catch → null`) |
| 8 | Livros: editar, ajustar preço, validação inline | parcial | ok | `BooksPage.tsx`, `BookFormModal.tsx` | Validação só de título, autor, ISBN |
| 9a | Reajuste: tipo e percentual 0,01–90 com erro inline | parcial | ok | `PriceAdjustmentModal.tsx` | |
| 9b | Reajuste: filtros livro, categoria e trecho do título | parcial | ok | `PriceAdjustmentModal.tsx` | "Trecho do título" estava ausente |
| 9c | Reajuste: prévia do escopo | ausente | ok | `PriceAdjustmentModal.tsx` | Calculada com os 200 primeiros livros |
| 9d | Reajuste: alerta âmbar de escopo global | ausente | ok | `PriceAdjustmentModal.tsx` | |
| 10 | Empréstimos, reservas, vendas, multas, usuários, categorias | ok | ok | `pages/*.tsx` | Carregando é texto "Carregando...", sem skeleton |
| E1 | Foco visível | parcial | ok | `index.css` | `:focus-visible` global |
| E2 | Contraste 4,5:1 / 3:1 nos dois temas | parcial | ok | vários | Ver [`INVENTARIO.md`](INVENTARIO.md#4-contraste-medido) |
| E3 | Alvos de toque de 44px | parcial | ok | vários | Botões de ícone, paginação, nav, seletor |
| E4 | Selos de status com cor + texto | ok | ok | `lib/*Status.ts` | |
| E5 | Textos curtos e diretos | parcial | parcial | — | Catálogo mistura inglês ("find book", "search", "view all", "Popular", "Latest", "2023 year 50 most popular bestseller", "Subscribe") |

## Pendências (mudança grande, de back-end ou de decisão de produto)

1. Filtros de formato e disponibilidade no catálogo (1c) e filtro de categoria que valha para todas as páginas: exigem parâmetros no `GET /api/v1/books`.
2. Exibir formato no card e categorias no detalhe (1d, 2b): mudança pequena, ficou fora por tocar no desenho do card.
3. Bloqueio por multa no modal da experiência do livro (4c).
4. Dashboard: lista de estoque crítico e estados de carregando/erro (7b, 7c).
5. Copy em inglês do catálogo e botão "Subscribe" que leva a `/my-account` sem assinatura no back-end (E5). Decidir se a vitrine fica ou sai.
6. Fontes e paleta diferentes do protótipo (ver inventário): decisão de design, não correção.
7. Skeleton nas telas do back-office.
8. Não há autenticação: o "cliente atual" é o seletor do header (mantido).
