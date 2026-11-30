# Auditoria de UX do BookWise contra a especificação

Base: `frontend/` na branch `docs/ux-prints-inventario`. Estado "antes" = `main` em 05271e3; "depois" = esta branch.
Legenda: **ok** · **parcial** · **ausente**. Prints em [`prints/`](prints/).

| # | Item | Antes | Depois | Arquivo(s) | Observação |
|---|---|---|---|---|---|
| 1a | Catálogo: busca por título, autor, ISBN | ok | ok | `pages/customer/CatalogPage.tsx` | `GET /books?q=` |
| 1b | Catálogo: filtro por categoria | ok | ok | `components/CategoryFilterBar.tsx` | Filtra no cliente só a página carregada (8 livros) |
| 1c | Catálogo: filtros de formato e disponibilidade | ausente | ausente | — | Precisa de parâmetros novos no back-end (`GET /books` só aceita `q`, `page`, `size`) |
| 1d | Card: capa, título, autor, formato, preço, selo de disponibilidade | parcial | ok | `components/BookCard.tsx` | Selo de formato (Físico/Digital) incluído; disponibilidade é texto "Disponível/Esgotado" |
| 1e | Catálogo: carregando, vazio, erro com retry | parcial | ok | `CatalogPage.tsx` | Skeleton incluído |
| 2a | Detalhe: ISBN, gênero, ano, formato, estoque, ações | ok | ok | `pages/customer/BookDetailPage.tsx` | |
| 2b | Detalhe: categorias | ausente | ok | `BookDetailPage.tsx` | Chips de categoria abaixo dos metadados |
| 2c | Estoque 0: ações desabilitadas com motivo escrito | parcial | ok | `BookDetailPage.tsx` | Aviso âmbar; Reservar segue habilitado |
| 2d | 404 amigável | ok | ok | `BookDetailPage.tsx` | "Livro não encontrado" + voltar |
| 2e | 409 do back-end vira mensagem clara | parcial | ok | `lib/apiMessages.ts` | Antes todo 409 virava "sem estoque" |
| 3 | Minhas atividades (empréstimos, reservas, compras) | parcial | ok | `pages/customer/My*Page.tsx` | Prazo em destaque; skeleton; retry |
| 4a | Multas: selo + linha com valor e próximo passo | parcial | ok | `MyFinesPage.tsx` | "R$ 2,00 por dia × N dias" + "pague para liberar" |
| 4b | Bloqueio por multa visível antes de emprestar (detalhe) | ausente | ok | `BookDetailPage.tsx` | |
| 4c | Idem no modal "experiência do livro" do catálogo | ausente | ok | `components/BookExperienceModal.tsx` | Emprestar desabilitado com motivo e link para Minhas multas |
| 5 | /shelf-3d: 1D/2D/3D, vazio com instrução, caminho de volta | parcial | ok | `Shelf3DPage.tsx` | Breadcrumb incluído |
| 6 | /cover-studio: controles e caminho de volta | parcial | ok | `CoverStudioPage.tsx` | Breadcrumb incluído |
| 7a | Dashboard: indicadores, top livros, série mensal | ok | ok | `pages/DashboardPage.tsx` | |
| 7b | Dashboard: estoque crítico | parcial | ok | `DashboardPage.tsx` | Tabela com `/reports/low-stock` |
| 7c | Dashboard: carregando/erro | ausente | ok | `DashboardPage.tsx` | Skeleton e "Tentar novamente"; uma falha em qualquer relatório mostra o erro do painel inteiro |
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
| E5 | Textos curtos e diretos | parcial | ok | `CatalogPage.tsx`, `BookCarousel.tsx`, `BestsellerBanner.tsx` | Vitrine em português; sobra o rótulo "Bookstore" do hero. SQL do reajuste em "Detalhes técnicos"; "dado real da API" removido |
| E6 | Fonte DM Sans carregada | parcial | ok | `main.tsx`, `tailwind.config.js`, `index.css` | Antes declarada e não aplicada; agora auto-hospedada |
| E7 | Navegação do leitor sem duplicação | parcial | parcial | `CustomerSidebar.tsx` | "Bookstore" e "Subscribe" removidos; avatar e link "Minha conta" seguem duplicados (mobile) |

## Pendências (mudança grande, de back-end ou de decisão de produto)

1. Filtros de formato e disponibilidade no catálogo (1c) e filtro de categoria que valha para todas as páginas: exigem parâmetros no `GET /api/v1/books`.
2. Paleta diferente do protótipo e fonte DM Sans no lugar de Inter (ver inventário): decisão de design, não correção.
3. Rótulo "Bookstore" do hero ainda em inglês; avatar e link "Minha conta" duplicados no desktop (E7).
4. Skeleton nas telas do back-office (as listas usam o texto "Carregando...").
5. Não há autenticação: o "cliente atual" é o seletor do header (mantido).
