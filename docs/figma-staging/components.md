# Componentes reutilizáveis — BookWise

Props e variantes lidas de `frontend/src/` (interfaces `*Props` e classes) e conferidas com `docs/ux/INVENTARIO.md` §2. Nada foi acrescentado.
Não existe página de design system no app; os estados aparecem nas telas das seções 05 a 08 (ids entre parênteses).
Tokens (cores nos dois temas, DM Sans, raios, sombras, contraste): `tokens.json`.

## Cartões e vitrines

| Componente | Arquivo | Props / variantes | Estados (telas) |
|---|---|---|---|
| **BookCard** | `components/BookCard.tsx` | `book`, `variant` = `card` (padrão: capa h-40, título, autor, selo Físico/Digital, preço ou "Preço sob consulta", "Disponível"/"Esgotado") · `shelf` (capa h-52 + título + autor); `onSelect` (vira `<button>` e abre o modal do livro; sem ele é `<Link to="/books/:id">`) | padrão (05-01), hover (07-24), esgotado, tema escuro (05-19) |
| **BookCover** | `components/BookCover.tsx` | `book` (`title`, `isbn`, `coverUrl`), `className`, `iconClassName`, `imageClassName`; tenta `coverUrl`, depois Open Library por ISBN, depois ícone `BookOpen` sobre gradiente | com capa, sem capa |
| **BookCarousel** | `components/BookCarousel.tsx` | `title`, `books`, `expanded`, `onToggleExpanded`, `onSelect?`; alterna carrossel e grade ("ver todos"/"ver menos"); setas 44px | Populares, Mais recentes (05-01) |
| **BestsellerBanner** | `components/BestsellerBanner.tsx` | `book?`, `onSelect?`; botão "Ver livro" (orange-700) | 05-01 |
| **BookstoreHero** | `components/BookstoreHero.tsx` | `books`, `onSelect?`; contém `BookstoreShelf3D` | 3D (05-01), sem WebGL (07-05), sem livros (07-04) |
| **CategoryFilterBar** | `components/CategoryFilterBar.tsx` | `categories`, `value`, `onChange`; chip com `aria-pressed` ("Todos" + categorias) | padrão, ativo (06-01) |
| **BookExperienceModal** | `components/BookExperienceModal.tsx` | `book`, `onClose`, `onCompleted?`; `role="dialog"`, Esc fecha, fallback 2D sem WebGL; ações Emprestar agora / Reservar / Comprar livro | 06-02 |
| **StatCard** | `components/StatCard.tsx` | `label`, `value`, `hint?`, `trend?`, `trendUp?` (padrão `true`), `icon`, `accent?` | 05-10 |

## Navegação e layout

| Componente | Arquivo | Descrição |
|---|---|---|
| **CustomerLayout / CustomerSidebar / CustomerHeader** | `layout/CustomerLayout.tsx`, `CustomerSidebar.tsx`, `CustomerHeader.tsx` | Portal do leitor: barra lateral só de ícones (`title`/`aria-label`), header com logo, "Minha conta", seletor "Navegando como…" (`CurrentCustomerContext`) e `ThemeToggle`; rodapé "Voltar ao catálogo" |
| **AppLayout / Sidebar / Header** | `layout/AppLayout.tsx`, `Sidebar.tsx`, `Header.tsx` | Back-office: menu recolhível (abre como gaveta no celular, "Abrir menu"), busca, tema, notificações, "Admin / Administrador" (08-10) |
| **Breadcrumb** | `components/Breadcrumb.tsx` | `current`; "Catálogo > …" (Estante 3D, Cover Studio) |
| **ThemeToggle / ThemeProvider** | `components/ThemeToggle.tsx`, `theme/ThemeProvider.tsx` | `system` · `light` · `dark` em `bookwise-theme`; classe `dark` no `<html>` |

## Estados de página (`components/CustomerPageParts.tsx`)

`CustomerPage` (título + conteúdo), `CustomerPrompt` ("Selecione um cliente…" — 07-10), `ErrorMessage` (`onRetry`, "Tentar novamente" — 07-12), `EmptyMessage` (07-13, 07-14), `ListSkeleton` (`role="status"`, `aria-label="Carregando"` — 07-11).

## Selos de status (`lib/loanStatus.ts`, `reservationStatus.ts`, `fineStatus.ts`, `saleStatus.ts`)

Formato pill: `rounded-full px-2.5 py-0.5 text-xs font-medium`, sempre com texto.

| Domínio | Valor → rótulo |
|---|---|
| Empréstimo | `ACTIVE` Ativo · `RETURNED` Devolvido · `LATE` Atrasado |
| Prazo (`loanDueInfo`) | "No prazo · N dias restantes" · "Vence em N dia(s)" / "Vence hoje" (≤ 3 dias) · "Atrasado há N dia(s)" |
| Reserva | `ACTIVE` Ativa · `FULFILLED` Atendida · `CANCELLED` Cancelada · `EXPIRED` Expirada |
| Multa | `PENDING` Pendente · `PAID` Paga |
| Venda | `PENDING` Pendente · `PAID` Paga · `CANCELLED` Cancelada |
| Formato do livro | Físico · Digital |

## Modais e feedback

| Componente | Arquivo | Props |
|---|---|---|
| **PriceAdjustmentModal** | `components/PriceAdjustmentModal.tsx` | `onClose`, `onApplied(result)`, `book?`; escopo `BOOK`/`CATEGORY`/`ALL`; erro inline do percentual (0,01–90), prévia, alerta âmbar de escopo global, "Detalhes técnicos" (06-12, 06-13, 07-23) |
| **BookFormModal** | `components/BookFormModal.tsx` | `onClose`, `onSaved`, `book?`; erros inline de título, autor e ISBN (06-11, 07-22) |
| **LoanFormModal** | `components/LoanFormModal.tsx` | `onClose`, `onCreated` (06-16) |
| **ReservationFormModal / SaleFormModal / UserFormModal / CategoryFormModal** | `components/*FormModal.tsx` | `onClose`, `onCreated`/`onSaved`, `user?`/`category?` |
| **FeedbackProvider** | `feedback/FeedbackProvider.tsx` | `confirm({ title, confirmLabel, tone: 'default' \| 'danger' })` (06-14, 06-15) e `notify(message, tone?)` (toast `role="status"`) |

## Gráficos e 3D

`graphics/BookstoreShelf3D` (`books`, `booksPerRow?`, `rows?`, `onSelect`), `BookViewer3D` (`book`, `coverOpen`, `onCoverClick`), `Bookshelf3D` (`layout`, `settings`, `selectedBookId`, `onSelect`), `Book3D`, `ShelfRaster` (`layout`, `dimension` = `1d` · `2d`, …), `HistogramChart` (`histogram`, `showChannels`). Sem WebGL, `lib/webgl.isWebGLAvailable` troca o canvas por texto.
