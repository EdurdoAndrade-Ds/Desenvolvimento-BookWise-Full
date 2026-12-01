# Componentes reais do BookWise (handoff para Figma)

Fonte da verdade: o código em `frontend/src`. Caminhos relativos a `frontend/src`; números de linha referem-se à definição do componente. Valores de cor e medidas estão em `docs/figma-staging/tokens.json` (gerado por `tools/figma-staging/tokens/extract-tokens.mjs`).

Convenções gerais (valem para todos os componentes):

- Tema escuro por classe `dark` no `<html>` (`darkMode: 'class'`); toda variante abaixo tem versão `dark:`.
- Foco: não há `focus:` por componente. O foco visível vem de `:focus-visible` global em `index.css` (outline 2px `#1a4bb0`, offset 2px; escuro `#a9c8ff`). Campos de texto adicionam `focus:border-brand-500 focus:ring-1 focus:ring-brand-500`.
- Alvo mínimo de toque 44x44 px (`min-h-[44px] min-w-[44px]` ou `h-11 w-11`) nos controles do leitor e nos botões de ícone.
- Ícones: `lucide-react`.

## 1. Botões (não existe componente `Button`)

Não há `Button.tsx`. Cada tela repete o mesmo padrão de classes em `<button>`/`<Link>`. No Figma, modele como um único componente com propriedades de variante.

| Variante | Classes Tailwind (padrão) | Onde está (exemplo) |
|---|---|---|
| Primário (admin e modais) | `rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60` | `components/BookFormModal.tsx:256`; `pages/BooksPage.tsx:105` (com `inline-flex items-center gap-2` + ícone) |
| Secundário (contorno) | `rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800` | `components/BookFormModal.tsx:249` ("Cancelar"); `pages/BooksPage.tsx:98` |
| Perigo (confirmação) | `rounded-lg px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700` | `feedback/FeedbackProvider.tsx:~95` (tom `danger`) |
| Sucesso (comprar/pagar) | `rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40` | `pages/customer/BookDetailPage.tsx:242`; `pages/customer/MyFinesPage.tsx:127` (`rounded-lg px-3 py-2`) |
| Busca (pílula com gradiente) | `rounded-full bg-gradient-to-r from-pink-700 via-orange-700 to-emerald-700 px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90` | `pages/customer/CatalogPage.tsx:117` |
| Destaque do banner | `inline-block rounded-full bg-orange-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-800` | `components/BestsellerBanner.tsx:13` |
| Tentar novamente (contorno) | `inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-current px-4 text-sm font-medium` | `components/CustomerPageParts.tsx:28` |
| Ícone (fechar, tema, sino) | `inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-1/p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800` | `components/BookFormModal.tsx:117`; `components/ThemeToggle.tsx:11`; `layout/Header.tsx:42` |
| Ação do modal do livro (escuro) | `rounded-md bg-[#2a211b] px-2 py-2.5 text-[0.8rem] font-semibold text-[#f6f3ec] hover:bg-[#3b2f26] disabled:cursor-not-allowed disabled:opacity-40` | `components/BookExperienceModal.tsx:~230` ("Comprar livro") |
| Ação secundária do modal do livro | `rounded-md border border-[#d5ccbd] px-2 py-2.5 text-[0.8rem] font-semibold text-[#1d1b18] hover:bg-[#ece7dd] disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-100` | `components/BookExperienceModal.tsx:~202` ("Emprestar agora"); "Reservar" usa o estilo de link `text-[#76593f] hover:underline` |

Estados que existem: padrão, hover (troca de fundo), desabilitado (`opacity-60` nos modais admin; `opacity-40` + `cursor-not-allowed` no leitor), carregando (o rótulo muda, p.ex. "Salvando...", "Aplicando...", "Processando...", com `disabled`). Foco: só o global. Não há estado "erro" no botão.

Como virar componente no Figma: `Button` com propriedades `Tipo = Primário | Secundário | Perigo | Sucesso | Destaque | Busca | Ícone`, `Estado = Padrão | Hover | Desabilitado | Carregando`, `Ícone = Nenhum | Esquerda`, `Tema = Claro | Escuro`; raio como propriedade (lg 8 / xl 12 / full).

## 2. Campos de formulário (Input, Select, Textarea)

| Item | Detalhe |
|---|---|
| Fonte | Constante de classes repetida em cada modal: `inputClass` em `components/BookFormModal.tsx:267`, `PriceAdjustmentModal.tsx:312`, `CategoryFormModal.tsx:138`, `ReservationFormModal.tsx:145`, `UserFormModal.tsx:113`; `fieldClass` em `LoanFormModal.tsx:191` e `SaleFormModal.tsx:~204`. Rótulo + mensagem de erro: `Field` em `BookFormModal.tsx:270` e `UserFormModal.tsx:116` (sem erro). Não há `Input.tsx`. |
| Props de `Field` (BookFormModal) | `label: string`, `children: ReactNode`, `required?: boolean`, `error?: string \| null` |
| Classes chave | `w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100` |
| Rótulo | `mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300`; obrigatório mostra ` *` (`aria-hidden`) |
| Erro inline | `mt-1 block text-xs font-medium text-red-700 dark:text-red-300` com `role="alert"`; o campo recebe `aria-invalid` e borda vermelha (PriceAdjustmentModal) |
| Busca do catálogo (variante pílula) | `w-full rounded-full border border-cream-200 bg-white py-3 pl-12 pr-4 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100`, ícone `Search` à esquerda (`pages/customer/CatalogPage.tsx:107`) |
| Busca do cabeçalho admin | `w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm ... dark:placeholder:text-slate-500` (`layout/Header.tsx:27`, visível a partir de `md`) |
| Estados | padrão, foco (borda brand-500 + anel), erro (texto vermelho; borda vermelha onde há `aria-invalid`), desabilitado (`CustomerHeader` select usa `disabled={loading}`), placeholder |

Como virar componente no Figma: `Input` com `Estado = Padrão | Foco | Erro | Desabilitado`, `Com rótulo`, `Obrigatório`, `Formato = Retângulo (lg) | Pílula (full)`, `Tema`; `Select` e `Textarea` herdam o mesmo estilo.

## 3. Selo de status (pill)

| Item | Detalhe |
|---|---|
| Fonte | Mapas de classes em `lib/loanStatus.ts` (`LOAN_STATUS_STYLES` l.9, `DUE_TONE_STYLES` l.61, `loanDueInfo` l.28), `lib/reservationStatus.ts`, `lib/fineStatus.ts`, `lib/saleStatus.ts`. Não é componente: a tela monta `<span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>`. Selo de formato do livro: `components/BookCard.tsx:50`. |
| Props (conceituais) | `status: LoanStatus \| ReservationStatus \| Fine['paymentStatus'] \| SaleStatus`; `tone: DueTone ('ok'\|'soon'\|'late'\|'done')` para o prazo |
| Classes base | `inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium` (o selo de prazo nas telas do leitor usa `font-semibold`; o selo de formato do BookCard usa `px-2 py-0.5`) |

| Domínio | Valor: rótulo, classes (claro / escuro) |
|---|---|
| Empréstimo | `ACTIVE`: Ativo, `bg-brand-100 text-brand-700` / `bg-brand-600/20 text-brand-300`. `RETURNED`: Devolvido, `bg-emerald-100 text-emerald-700` / `bg-emerald-500/20 text-emerald-300`. `LATE`: Atrasado, `bg-red-100 text-red-700` / `bg-red-500/20 text-red-300` |
| Prazo | `ok`: `bg-emerald-100 text-emerald-800`; `soon` (limite `DUE_SOON_DAYS = 3`): `bg-amber-100 text-amber-900`; `late`: `bg-red-100 text-red-800`; `done`: `bg-slate-200 text-slate-800` / `bg-slate-700 text-slate-200`. Rótulos: "No prazo · N dias restantes", "Vence hoje", "Vence em N dia(s)", "Atrasado há N dia(s)", "Devolvido" |
| Reserva | `ACTIVE` Ativa (brand) · `FULFILLED` Atendida (emerald) · `CANCELLED` Cancelada (`slate-200/800`) · `EXPIRED` Expirada (red) |
| Multa | `PENDING` Pendente (`amber-100 text-amber-800`) · `PAID` Paga (emerald) |
| Venda | `PENDING` Pendente (amber) · `PAID` Paga (emerald) · `CANCELLED` Cancelada (slate) |
| Formato do livro | Físico (`brand-100/700`) · Digital (`violet-100/700`, escuro `violet-500/20` + `violet-300`) |

Estados: estático (sem hover/foco/desabilitado). Todos têm texto, nenhum depende só de cor. Razões de contraste de cada par estão em `tokens.json > contrast`.

Como virar componente no Figma: `Pill` com `Domínio = Empréstimo | Prazo | Reserva | Multa | Venda | Formato` e `Tom = Brand | Sucesso | Aviso | Perigo | Neutro | Violeta`, mais `Tema`; ou uma única propriedade `Tom` com o texto como propriedade de texto.

## 4. Cartões

| Componente | Fonte | Props | Variantes e estados | Classes chave |
|---|---|---|---|---|
| `BookCard` | `components/BookCard.tsx:16` | `book: Book`; `variant?: 'card' \| 'shelf'` (padrão `card`); `onSelect?: (book: Book) => void` | `card` (capa `h-40`, título, autor, selo de formato, preço, "Disponível"/"Esgotado") e `shelf` (capa `h-52`, título, autor). Com `onSelect` vira `<button>`, sem ele `<Link to="/books/:id">`. Estados: padrão, hover (sobe 4 px, `shadow-lg`, capa com zoom), foco global, disponível/esgotado. Preço ausente: "Preço sob consulta" | card: `group block w-full overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900`; corpo `space-y-2 p-5`; shelf: capa `h-52 overflow-hidden rounded-2xl shadow-sm` |
| `BookCover` | `components/BookCover.tsx:30` | `book` (`title`, `isbn`, `coverUrl`), `className?`, `iconClassName?`, `imageClassName?` | Imagem `coverUrl` → `covers.openlibrary.org/b/isbn/{isbn}-L.jpg` → ícone `BookOpen` sobre gradiente | `bg-gradient-to-br from-brand-100 to-slate-100 dark:from-brand-950 dark:to-slate-800`; imagem `object-contain` |
| `StatCard` | `components/StatCard.tsx:13` | `label: string`, `value: string \| number`, `hint?: string`, `trend?: string`, `trendUp?: boolean` (padrão `true`), `icon: LucideIcon`, `accent?: string` (padrão `bg-brand-100 text-brand-700`) | Tendência para cima (emerald, "▲") ou para baixo (red, "▼"); com/sem dica. Estático | `rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900`; valor `text-3xl font-bold`; ícone em `h-11 w-11 rounded-lg` |
| Item de lista do leitor (cartão de "Meus ...") | `pages/customer/MyLoansPage.tsx:~72` (padrão repetido em `MyReservationsPage`, `MyPurchasesPage`, `MyFinesPage`) | Não é componente; recebe um registro (empréstimo, reserva, compra, multa) | Conteúdo: título (`font-semibold`), texto de apoio, data, selo de status à direita, selo de prazo. Estático (ações como "Pagar" aparecem como botão de sucesso dentro) | `rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900`; lista `space-y-3` |
| `BestsellerBanner` | `components/BestsellerBanner.tsx:11` | `book?: Book`; `onSelect?: (book: Book) => void` | Botão "Ver livro" como `<button>` (com `onSelect`) ou `<Link>`; com/sem capa | `overflow-hidden rounded-3xl bg-gradient-to-r from-cream-100 to-cream-200 p-6 shadow-sm sm:p-10 dark:from-slate-900 dark:to-slate-800` |
| `BookstoreHero` | `components/BookstoreHero.tsx:23` | `books: Book[]`; `onSelect?: (book: Book) => void` | Estante 3D; sem WebGL mostra texto "Este navegador não expõe um contexto WebGL..."; sem livros mostra "Nenhum livro no acervo para montar a estante." | `overflow-hidden rounded-3xl bg-cream-100 shadow-sm dark:bg-slate-900`; título `font-serif text-3xl sm:text-4xl`; rótulo `text-xs font-semibold uppercase tracking-[0.3em] text-brand-600` |
| `PlaceholderPage` | `components/PlaceholderPage.tsx:10` | `title`, `description`, `endpoint: string`, `icon: LucideIcon` | Estático | `rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900` |

Como virar componente no Figma: `BookCard` com `Variante = Card | Shelf`, `Disponibilidade = Disponível | Esgotado`, `Formato = Físico | Digital`, `Preço = Com | Sob consulta`, `Estado = Padrão | Hover`, `Tema`. `StatCard` com `Tendência = Nenhuma | Alta | Baixa`, `Dica = Com | Sem`, `Tema`. Cartão de lista como `ListItem` com `Selo de prazo = Com | Sem`.

## 5. Mensagens de estado (Alert, Erro, Vazio, Carregando)

Todos em `components/CustomerPageParts.tsx`.

| Componente | Linha | Props | Estados | Classes chave |
|---|---|---|---|---|
| `CustomerPage` | 5 | `title: string`, `children: ReactNode` | Estrutura da tela: `h1` + conteúdo | `space-y-5`; título `text-2xl font-bold text-slate-800 dark:text-slate-100` |
| `CustomerPrompt` | 14 | `message: string` | Texto de orientação | `text-sm text-slate-600 dark:text-slate-300` |
| `ErrorMessage` | 18 | `message: string`, `onRetry?: () => void` | Sem/com botão "Tentar novamente" (`role="alert"`) | `flex flex-col items-start gap-3 rounded-xl bg-red-50 p-4 text-red-700 dark:bg-red-950/30 dark:text-red-300` |
| `EmptyMessage` | 39 | `message: string`, `children?: ReactNode` | Vazio, com ação opcional | `rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-600 dark:border-slate-700 dark:text-slate-300` |
| `ListSkeleton` | 49 | `rows?: number` (padrão 3) | Carregando (`role="status"`, `aria-label="Carregando"`) | linhas `h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800`; `space-y-3` |

Faixa de erro nos modais admin (não é componente, repetida em `BookFormModal.tsx:125`, `PriceAdjustmentModal.tsx:125`, etc.): `rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300`.
Alerta âmbar de escopo global: `PriceAdjustmentModal.tsx:258`, `flex items-start gap-3 rounded-lg border border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-100`, `role="alert"`, ícone `AlertTriangle`.
Não existe componente `Alert` genérico.

Como virar componente no Figma: `Message` com `Tipo = Erro | Aviso | Vazio | Carregando`, `Ação = Com | Sem`, `Tema`.

## 6. Navegação

| Componente | Fonte | Props | Variantes e estados | Classes chave |
|---|---|---|---|---|
| `CustomerHeader` (cabeçalho do leitor) | `layout/CustomerHeader.tsx:6` | Nenhuma (lê `useCurrentCustomer`) | Marca "Book**Wise**" (`font-extrabold` + `font-light`), link "Minha conta" (oculto abaixo de `sm`), select "Navegando como...", `ThemeToggle`. Estados: select desabilitado enquanto carrega; hover do link | `bg-cream-50 dark:bg-slate-950`; contêiner `mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-10`; select `min-h-[44px] rounded-full border border-cream-200 bg-white px-3 py-2 text-sm` |
| `CustomerSidebar` | `layout/CustomerSidebar.tsx:35` | Nenhuma | Faixa horizontal no mobile, coluna `lg:w-24` no desktop. Itens: Catálogo, Empréstimos, Reservas, Compras, Multas, Estante 3D, Cover Studio (só ícone, com `title`/`aria-label`). Avatar com iniciais (ou ícone). Estados do item: padrão, hover, ativo | aside `border-cream-200 bg-cream-100 dark:border-slate-800 dark:bg-slate-900`; item `h-11 w-11 rounded-2xl`; ativo `bg-white text-brand-600 shadow-sm dark:bg-slate-800 dark:text-brand-400`; inativo `text-slate-500 hover:bg-white hover:text-slate-800`; avatar `h-11 w-11 rounded-full bg-brand-600 text-sm font-semibold text-white` |
| `CustomerLayout` (rodapé) | `layout/CustomerLayout.tsx:6` | Nenhuma | Rodapé "BookWise · Sua biblioteca, sempre com você." + link "Voltar ao catálogo" | `border-t border-cream-200 bg-white py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900` |
| `Header` (admin) | `layout/Header.tsx:9` | `title: string`, `onOpenSidebar: () => void` | Botão menu (só abaixo de `lg`), título, busca (a partir de `md`), `ThemeToggle`, sino com ponto vermelho, avatar "AD" + "Admin / Administrador" (a partir de `sm`) | `border-b border-slate-200 bg-white px-4 py-4 sm:px-8 dark:border-slate-800 dark:bg-slate-900`; avatar `h-9 w-9 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-600 dark:text-white` |
| `Sidebar` (admin) | `layout/Sidebar.tsx:11` | `collapsed: boolean`, `onToggleCollapse: () => void`, `onNavigate?: () => void` | Expandida `w-64` / recolhida `w-20` (só ícones, `title`). Itens de `layout/navigation.ts`: Dashboard, Livros, Categorias, Empréstimos, Reservas, Vendas, Multas, Usuários; secundário: Configurações. Estados do item: padrão, hover, ativo. Overlay mobile em `AppLayout.tsx:34` (`bg-black/50`) | aside `border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950`; item `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium`; ativo `bg-brand-600 text-white`; inativo `text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800` |
| `Breadcrumb` | `components/Breadcrumb.tsx:5` | `current: string` | "Catálogo" (link) › página atual (`aria-current="page"`) | `nav aria-label="Caminho"`; link `min-h-[44px] font-medium text-brand-700 hover:underline dark:text-brand-300`; atual `font-semibold text-slate-800` |
| `ThemeToggle` | `components/ThemeToggle.tsx:4` | Nenhuma (usa `useTheme`) | Ícone `Moon` (tema claro ativo) ou `Sun` (escuro); `aria-label` "Ativar tema escuro/claro". `ThemeProvider` guarda `system \| light \| dark` em `bookwise-theme` | `min-h-[44px] min-w-[44px] rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800` |

Como virar componente no Figma: `Header` com `Contexto = Leitor | Admin`, `Largura = Mobile | Desktop`; `NavItem` com `Estado = Padrão | Hover | Ativo`, `Recolhido = Sim | Não`, `Contexto = Leitor (ícone) | Admin (ícone + rótulo)`; `Sidebar` com `Recolhida = Sim | Não`.

## 7. Filtro de categorias, carrossel e paginação

| Componente | Fonte | Props | Variantes e estados | Classes chave |
|---|---|---|---|---|
| `CategoryFilterBar` (chips) | `components/CategoryFilterBar.tsx:21` (chip em `:45`) | `categories: Category[]`, `value: string` (id ou `''` = Todos), `onChange: (value: string) => void`. Chip interno: `label`, `icon`, `accent`, `active`, `onClick` | Chip "Todos" + um por categoria; ícone em quadrado 48 px com cor rotativa (rose, amber, sky, emerald, violet). Estados: ativo (`aria-pressed`, anel), inativo (`opacity-80`), hover (`opacity-100`), foco global | contêiner `flex gap-6 overflow-x-auto pb-1`; chip `flex min-w-[4.5rem] flex-col items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300`; ícone `h-12 w-12 rounded-2xl`; ativo `ring-2 ring-slate-900/20 dark:ring-white/40` |
| Chip de categoria nos formulários | `components/BookFormModal.tsx:231` | Não é componente | Ativo `bg-brand-600 text-white`; inativo `bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700` | `rounded-full px-3 py-1 text-xs font-medium transition-colors` |
| `BookCarousel` | `components/BookCarousel.tsx:17` (seta em `:77`) | `title: string`, `books: Book[]`, `expanded: boolean`, `onToggleExpanded: () => void`, `onSelect?: (book: Book) => void` | Recolhido: faixa rolável com `BookCard shelf` (`w-36 sm:w-40`, `snap-x`) e setas voltar/avançar. Expandido ("ver menos"): grade `sm:grid-cols-2 lg:grid-cols-4` com `BookCard card`. Link de texto "ver todos"/"ver menos" | título `text-lg font-bold`; seta `h-11 w-11 rounded-full bg-white text-slate-600 shadow-sm hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300`; link `text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400` |
| Paginação (do catálogo) | `pages/customer/CatalogPage.tsx:172` | Não é componente; usa `meta.page`, `meta.totalPages`, `meta.totalElements` | Texto "N livro(s) · página X de Y" + botões "Anterior" / "Próxima". Só aparece com mais de 1 página. Estados: padrão, desabilitado (`disabled:opacity-40`) | botão `min-h-[44px] rounded-full border border-cream-200 bg-white px-4 py-2 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900`; texto `text-sm text-slate-500 dark:text-slate-400` |

Como virar componente no Figma: `CategoryChip` com `Ativo = Sim | Não`, `Cor = Rose | Amber | Sky | Emerald | Violet`; `FormChip` com `Ativo`; `CarouselArrow` com `Direção`; `Pagination` com `Página = Primeira | Meio | Última`.

## 8. Modais, confirmação e toast

| Componente | Fonte | Props | Variantes e estados | Classes chave |
|---|---|---|---|---|
| `BookFormModal` | `components/BookFormModal.tsx:44` | `onClose: () => void`, `onSaved: () => void`, `book?: Book` (edita se informado) | Criar / editar. Estados: padrão, erro de campo (após enviar vazio), salvando ("Salvando..." + `disabled`), erro da API (faixa vermelha). Campos: Título*, Autor*, ISBN*, Formato, Gênero, Ano, URL da capa, Preço, Estoque, Categorias (chips) | Overlay `fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4`; cartão `w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-slate-900`; cabeçalho `border-b border-slate-100 px-6 py-4`; corpo `space-y-4 px-6 py-5`; rodapé `flex justify-end gap-3 pt-2` |
| `LoanFormModal` | `components/LoanFormModal.tsx:14` | `onClose`, `onCreated: () => void` | Campos: Usuário, Data prevista (opcional), Livros (lista com "Adicionar livro"). Mesmos estados e layout | idem |
| `ReservationFormModal` | `components/ReservationFormModal.tsx:14` | `onClose`, `onCreated` | Campos: Usuário, Livro, Data de expiração (opcional) | idem |
| `SaleFormModal` | `components/SaleFormModal.tsx:17` | `onClose`, `onCreated` | Campos: Cliente, Forma de pagamento (PIX, Cartao Credito, Cartao Debito, Dinheiro), Livros, Total | idem |
| `UserFormModal` | `components/UserFormModal.tsx:12` | `onClose`, `onCreated` (só cria; sem prop de edição) | Campos: Nome, E-mail, Perfil | idem |
| `CategoryFormModal` | `components/CategoryFormModal.tsx:13` | `onClose`, `onSaved`, `category?: Category \| null` | Criar / editar. Campos: Nome, Descrição, Categoria pai (opcional) | idem |
| `PriceAdjustmentModal` | `components/PriceAdjustmentModal.tsx:22` | `onClose`, `onApplied: (result: PriceAdjustmentResult) => void`, `book?: Book` | Operação (Desconto/Aumento), Percentual (0,01 a 90, erro inline), Aplicar em (Um livro / Uma categoria / Todo o acervo), Trecho do título. Prévia (N livros, até 3 com preço atual → novo), alerta âmbar quando o escopo é global (botão vira "Aplicar em todo o acervo"), detalhes técnicos (`<details>`), enviando ("Aplicando...") | idem; prévia `rounded-lg border border-slate-200 px-3 py-2 text-sm`; preços em `font-mono` |
| `BookExperienceModal` | `components/BookExperienceModal.tsx:33` | `book: Book`, `onClose: () => void`, `onCompleted?: () => void` | `role="dialog" aria-modal`, Esc fecha. Cena 3D (ou capa 2D sem WebGL); painel lateral abre ao clicar na capa (`aside` desliza; `aria-hidden` enquanto fechado). Ações: "Emprestar agora" (desabilitado sem estoque, com multa pendente ou ocupado), "Reservar", "Comprar livro"; rótulo "Processando..." durante a ação; faixa de erro | overlay `fixed inset-0 z-50 bg-slate-950/70 p-4 backdrop-blur-sm`; cena `h-[82vh] max-w-5xl rounded-3xl bg-gradient-to-b from-[#2c1a10] to-[#12100f] shadow-2xl`; painel `bg-[#f6f3ec] px-8 py-9 shadow-2xl dark:bg-slate-900` (`sm:w-[25rem]`); fechar `rounded-full bg-white/90 p-3 text-slate-700` |
| Confirmação (`confirm`) | `feedback/FeedbackProvider.tsx:21` (diálogo em ~l.57) | `confirm(options: { title: string; message?: string; confirmLabel?: string; tone?: 'default' \| 'danger' }) => Promise<boolean>` | `role="dialog" aria-modal`. Tom `default` (ícone `bg-brand-50 text-brand-600`, botão brand) ou `danger` (ícone `bg-red-50 text-red-600`, botão `bg-red-600`). Botões: "Cancelar" (secundário) + `confirmLabel` (padrão "Confirmar", com `autoFocus`) | overlay `fixed inset-0 z-[60] bg-black/40 p-4`; cartão `max-w-md rounded-xl bg-white shadow-xl dark:bg-slate-900`; título `text-base font-semibold`; mensagem `text-sm text-slate-500` |
| Toast (`notify`) | `feedback/FeedbackProvider.tsx` (~l.105) | `notify(message: string, tone?: 'info' \| 'error') => void` (some em 5 s) | Tom `info` (`bg-slate-800 text-white dark:bg-slate-700`) ou `error` (`bg-red-600 text-white`). `role="status"`, botão "Fechar aviso" 44 px. Empilha, canto inferior direito | contêiner `fixed bottom-4 right-4 z-[70] flex w-full max-w-sm flex-col gap-2`; toast `flex items-start gap-3 rounded-lg px-4 py-3 text-sm shadow-lg` |

Observação: os modais de formulário (`*FormModal`, `PriceAdjustmentModal`) não têm `role="dialog"`, não tratam Esc nem clique no overlay; fecham só pelo `X` e por "Cancelar". `BookExperienceModal` fecha por Esc, clique no overlay e botão `X`; a confirmação do `FeedbackProvider` tem `role="dialog" aria-modal`.

Como virar componente no Figma: `Modal` com `Conteúdo = Formulário | Confirmação | Experiência do livro`, `Estado = Padrão | Erro | Salvando`, `Tom = Padrão | Perigo`, `Tema`; `Toast` com `Tom = Info | Erro`.

## 9. Tabela de dados (admin)

Não é componente: padrão de `<table>` repetido nas páginas admin (`pages/BooksPage.tsx:135`).

| Item | Classes |
|---|---|
| Tabela | `w-full text-left text-sm` |
| Cabeçalho | `border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 dark:border-slate-800`; `th` `px-6 py-3 font-medium` |
| Linha (hover) | `hover:bg-slate-50 dark:hover:bg-slate-800/50` |
| Ações da linha | ícones `Pencil`, `Trash2`, `Percent` (botões de ícone) |

## 10. Componentes 3D e canvas

Em `components/graphics/` (não há equivalente direto no Figma; use uma moldura/placeholder): `BookstoreShelf3D`, `BookViewer3D`, `Bookshelf3D`, `Book3D`, `ShelfRaster`, `HistogramChart`. Sem WebGL o código troca o canvas por texto (`lib/webgl.ts`).

## Não existe no front

O prompt-alvo cita itens que **não existem no código** do BookWise. Não foram encontrados componentes, rotas nem textos para eles (a busca por "stepper", "drawer", "carrinho", "cart" e "login" só acha ícones `ShoppingCart` do menu Vendas e do botão "Comprar").

| Item citado | Situação |
|---|---|
| Stepper (etapas de fluxo) | Não existe no código |
| Drawer de carrinho | Não existe no código (não há carrinho; a compra é direta pelo botão "Comprar livro" / `SaleFormModal` no admin) |
| Modal de login | Não existe no código (não há autenticação na UI; o leitor escolhe o cliente no select "Navegando como...") |
| Navbar com carrinho | Não existe no código (`CustomerHeader` tem marca, "Minha conta", seletor de cliente e `ThemeToggle`; "Compras" na `CustomerSidebar` usa o ícone `ShoppingBag`, sem contador nem painel) |
| Componente `Button`, `Input`, `Card`, `Alert`, `Modal`, `Pill` genéricos | Não existem como arquivos: são padrões de classes repetidos (seções 1, 2, 3, 5 e 8). Só existem `StatCard`, `BookCard`, `ErrorMessage`, `EmptyMessage`, `ListSkeleton` e os `*FormModal` |
| Paginação como componente | Não existe; é bloco de JSX em `CatalogPage.tsx` |
| Fonte Inter / JetBrains Mono | Não usadas: sans é "DM Sans Variable"; `font-mono` é o mono do sistema, só em ISBN e preços da prévia do reajuste |
