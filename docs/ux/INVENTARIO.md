# Inventário de UX do BookWise (fonte para o Figma)

Gerado a partir do código em `frontend/` (branch `docs/ux-prints-inventario`). O código é a fonte da verdade; onde a interface não tem um estado, isto está dito. Prints: [`prints/`](prints/). Auditoria: [`AUDITORIA.md`](AUDITORIA.md).

Sem autenticação: o "cliente atual" é o `<select>` "Navegando como…" do header (`CurrentCustomerContext`, guardado em `localStorage` na chave `bookwise-current-customer-id`; lista = usuários com `role = READER`). O back-office (`/adm`) é aberto e não depende desse seletor.

## 1. Rotas e telas

Layout do leitor: `CustomerLayout` = `CustomerSidebar` (ícones) + `CustomerHeader` (logo, "Minha conta", seletor de cliente, `ThemeToggle`) + conteúdo `max-w-6xl` + rodapé ("Voltar ao catálogo").
Layout do back-office: `AppLayout` = `Sidebar` (recolhível, menu móvel) + `Header` (título da seção, busca, tema, notificações, "Admin / Administrador") + conteúdo.

| Rota | Tela | Componentes | Print |
|---|---|---|---|
| `/` | Catálogo | `BookstoreHero` → `BookstoreShelf3D`, busca (form), `CategoryFilterBar`, `BookCarousel` ×2 (Populares, Mais recentes) → `BookCard`, `BestsellerBanner`, paginação, `BookExperienceModal` → `BookViewer3D` | 01–04, 09, 26 |
| `/books/:id` | Detalhe do livro | `BookCover`, chips de categoria, avisos, 3 botões de ação | 05–08, 10 |
| `/my-loans` | Meus empréstimos | `CustomerPage`, selos de status e de prazo, `ListSkeleton`, `ErrorMessage` | 11 |
| `/my-reservations` | Minhas reservas | idem, botão "Cancelar reserva" | 12 |
| `/my-fines` | Minhas multas | idem, aviso de total pendente, "Pagar multa" | 13 |
| `/my-purchases` | Minhas compras | idem | 14 |
| `/my-account` | Minha conta | cartão com nome/e-mail, 3 links | — |
| `/shelf-3d` | Estante 3D | `Breadcrumb`, seletor 1D/2D/3D, `Bookshelf3D` ou `ShelfRaster`, painel de pipeline, painel do livro | 15–17 |
| `/cover-studio` | Cover Studio | `Breadcrumb`, `HistogramChart`, filtros, upload | 18 |
| `/adm` | Dashboard | `StatCard` ×4, gráfico de barras mensal, alertas, tabela de estoque crítico, tabelas, skeleton e erro com retry | 19 |
| `/adm/books` | Livros | tabela, `BookFormModal`, `PriceAdjustmentModal`, confirmação | 20–24 |
| `/adm/categories` | Categorias | tabela, `CategoryFormModal` | — |
| `/adm/loans` | Empréstimos | tabela, `LoanFormModal`, confirmação "Devolver" | 25 |
| `/adm/reservations` | Reservas | tabela, `ReservationFormModal` | — |
| `/adm/sales` | Vendas | tabela, `SaleFormModal` | — |
| `/adm/fines` | Multas | tabela, "Pagar" | — |
| `/adm/users` | Usuários | tabela, `UserFormModal` | — |
| `/adm/settings` | Configurações | abas "Aparência" (tema) e "Banco de dados" (`DatabaseSchemaTab`) | — |

Navegação duplicada: a barra lateral (só ícones) é a única navegação; o rótulo "Bookstore" foi removido. Ainda existem dois caminhos para "Minha conta" (avatar na barra lateral e link no header), mantidos porque o link do header some abaixo de 640 px.

Estados do print 27 (seletor de cliente): a lista nativa do `<select>` não aparece em captura; o print exibe as opções com `size=4` aplicado só na captura.

## 2. Componentes

### BookCard (`components/BookCard.tsx`)
Props: `book: Book`, `variant?: 'card' | 'shelf'` (padrão `card`), `onSelect?: (book) => void`.
- `card`: capa `h-40`, título (1 linha), autor, selo de formato (Físico brand / Digital violet), preço (`formatCurrency`, ou "Preço sob consulta"), texto "Disponível" / "Esgotado". Borda `cream-200`, raio `2xl`, `shadow-sm`, hover sobe 4px + `shadow-lg`.
- `shelf`: só capa `h-52` + título + autor (usada no carrossel, 144–160px de largura).
- Estados: padrão, hover, foco (outline global). Com `onSelect` vira `<button>` (abre a experiência do livro); sem ele, `<Link to="/books/:id">`. 

### BookCover
Props: `book` (`title`, `isbn`, `coverUrl`), `className`, `iconClassName`, `imageClassName`. Tenta `coverUrl`, depois `covers.openlibrary.org/b/isbn/{isbn}-L.jpg`, depois ícone `BookOpen` sobre gradiente `brand-100 → slate-100` (escuro: `brand-950 → slate-800`).

### Selos de status (`lib/*Status.ts`, formato de `pill`: `rounded-full px-2.5 py-0.5 text-xs font-medium`)
| Domínio | Valor → rótulo → cor |
|---|---|
| Empréstimo | `ACTIVE` Ativo (brand) · `RETURNED` Devolvido (emerald) · `LATE` Atrasado (red) |
| Prazo (novo, `loanDueInfo`) | no prazo "No prazo · N dias restantes" (emerald) · "Vence em N dia(s)" / "Vence hoje" (amber, ≤3 dias) · "Atrasado há N dia(s)" (red) · devolvido (slate) |
| Reserva | `ACTIVE` Ativa (brand) · `FULFILLED` Atendida (emerald) · `CANCELLED` Cancelada (slate) · `EXPIRED` Expirada (red) |
| Multa | `PENDING` Pendente (amber) · `PAID` Paga (emerald) |
| Venda | `PENDING` Pendente (amber) · `PAID` Paga (emerald) · `CANCELLED` Cancelada (slate) |
| Formato (admin) | Físico (brand) · Digital (violet) |
| Perfil de usuário | Leitor · Bibliotecário · Administrador |
Todo selo tem texto; nenhum depende só de cor. Claro: fundo `*-100` + texto `*-700/800`. Escuro: fundo `*-500/20` + texto `*-300`.

### PriceAdjustmentModal (`components/PriceAdjustmentModal.tsx`)
Props: `onClose`, `onApplied(result)`, `book?` (quando abre pela linha da tabela, escopo "Um livro" pré-selecionado).
Campos: Operação (Desconto | Aumento), Percentual (%) `number step 0.01 min 0.01 max 90`, Aplicar em (Um livro | Uma categoria | Todo o acervo), Livro/Categoria (conforme o escopo), Trecho do título (opcional).
Estados: padrão (percentual `8`, escopo "Todo o acervo" quando não há livro), erro inline do percentual (borda vermelha + texto, `aria-invalid`), prévia (N livros e até 3 com preço atual → novo), alerta âmbar de escopo global (`role="alert"`, ícone `AlertTriangle`), enviando ("Aplicando..."), erro da API (faixa vermelha no topo). Botão primário: "Aplicar" ou "Aplicar em todo o acervo" quando global. Desabilitado só enquanto envia.

### Modais de formulário (`fixed inset-0 bg-black/40`, cartão `max-w-lg rounded-xl bg-white shadow-xl`, cabeçalho com título e `X`, rodapé "Cancelar" + primário)
| Modal | Props | Campos |
|---|---|---|
| `BookFormModal` | `onClose`, `onSaved`, `book?` | Título*, Autor*, ISBN*, Formato, Gênero, Ano de publicação, URL da capa, Preço (R$), Estoque, Categorias (chips). `*` com erro inline após enviar vazio |
| `LoanFormModal` | `onClose`, `onCreated` | Usuário, Data prevista (opcional), Livros (lista com "Adicionar livro") |
| `ReservationFormModal` | `onClose`, `onCreated` | Usuário, Livro, Data de expiração (opcional) |
| `SaleFormModal` | `onClose`, `onCreated` | Cliente, Forma de pagamento, Livros, Total |
| `UserFormModal` | `onClose`, `onSaved`, `user?` | Nome, E-mail, Perfil |
| `CategoryFormModal` | `onClose`, `onSaved`, `category?` | Nome, Descrição, Categoria pai (opcional) |
Estados comuns: padrão, salvando (rótulo "Salvando..."/"Aplicando..." + `disabled`), erro (faixa `bg-red-50`). `FeedbackProvider`: `confirm({title, confirmLabel, tone: 'default'|'danger'})` e `notify(message, tone)` (toast `role="status"` no canto inferior direito; tom `error` em vermelho).

### StatCard
Props: `label`, `value`, `hint?`, `trend?`, `trendUp?` (padrão `true`), `icon`, `accent?` (padrão `bg-brand-100 text-brand-700`). Cartão `rounded-xl border shadow-sm p-5`, valor `text-3xl font-bold`, ícone em quadrado 44px.

### Outros
`BookCarousel` (`title`, `books`, `expanded`, `onToggleExpanded`, `onSelect?`; alterna carrossel e grade; setas 44px) · `BestsellerBanner` (`book?`, `onSelect?`) · `BookstoreHero` (`books`, `onSelect?`) · `CategoryFilterBar` (`categories`, `value`, `onChange`; chip `aria-pressed`) · `BookExperienceModal` (`book`, `onClose`, `onCompleted?`; `role="dialog"`, Esc fecha; fallback 2D sem WebGL) · `Breadcrumb` (`current`) · `CustomerPageParts` (`CustomerPage`, `CustomerPrompt`, `ErrorMessage` com `onRetry`, `EmptyMessage`, `ListSkeleton`) · `ThemeToggle` (claro/escuro; `ThemeProvider` guarda `system | light | dark` em `bookwise-theme`).

### Componentes 3D / canvas
| Componente | Props | Observações |
|---|---|---|
| `BookstoreShelf3D` | `books`, `booksPerRow?`, `rows?`, `onSelect` | Vitrine do catálogo; 11 por prateleira, 2 prateleiras, máx. 18 livros |
| `BookViewer3D` | `book`, `coverOpen`, `onCoverClick` | Arrastar gira, scroll aproxima, clique na capa abre |
| `Bookshelf3D` | `layout`, `settings`, `selectedBookId`, `onSelect` | `settings`: luz 0–4 (1,6), rugosidade 0–1 (0,45), metalicidade 0–1 (0,15), sombras, ortográfica, wireframe |
| `Book3D` | `entry`, `selected`, `settings`, `onSelect` | Paralelepípedo texturizado |
| `ShelfRaster` | `layout`, `dimension: '1d' \| '2d'`, `selectedBookId`, `onSelect` | Canvas 2D |
| `HistogramChart` | `histogram`, `showChannels` | Canvas 2D (Cover Studio) |
Sem WebGL: `lib/webgl.isWebGLAvailable` troca o canvas por texto ("Este navegador não expõe um contexto WebGL…").

## 3. Tokens realmente usados

### Cores (Tailwind; `frontend/tailwind.config.js`, `darkMode: 'class'`)
| Token | Claro | Escuro |
|---|---|---|
| `brand-50/100/300/400/500/600/700/800/900/950` | `#eef5ff #d9e8ff #a9c8ff #5b8ff5 #2f6fed #1f5bd4 #1a4bb0 #153b8c #112f6e #0b1d44` | — |
| `cream-50/100/200/300` | `#fbf9f5 #f6f1e8 #ece4d6 #ded2be` | — |
| Fundo da página | `body #f6f7fb`; leitor `cream-50` (`#fbf9f5`) | `body #0b1220`; leitor `slate-950` (`#020617`) |
| Texto base | `#1f2937`; títulos `slate-800` (`#1e293b`) | `#e2e8f0`; títulos `slate-100` (`#f1f5f9`) |
| Superfície/cartão | `white`, borda `slate-200` (`#e2e8f0`) / `cream-200` | `slate-900` (`#0f172a`), borda `slate-800` (`#1e293b`) |
| Texto secundário | `slate-600` (`#475569`) e `slate-500` (`#64748b`) | `slate-400` (`#94a3b8`) |
| Primária (botão) | `brand-600` `#1f5bd4`, hover `brand-700` `#1a4bb0` | idem |
| Link / destaque | `brand-600/700` | `brand-300/400` |
| Sucesso (botão Comprar/Pagar) | `emerald-700` `#047857`, hover `emerald-800` `#065f46` | idem |
| Aviso | `amber-50/500/900` (`#fffbeb #f59e0b #78350f`) | `amber-950/40`, borda `amber-400`, texto `amber-100` |
| Perigo / erro | `red-50`, `red-700` `#b91c1c` | `red-950/30`, texto `red-300` |
| Vitrine/banner | `orange-700` `#c2410c` (botão "Ver livro"); busca com gradiente `pink-700 → orange-700 → emerald-700` | idem |
| Modal do livro (hex) | fundo `#f6f3ec`, texto `#1d1b18`, rótulo `#6f6a62`, destaque `#76593f`, botão `#2a211b` | cartão `slate-900` |
| Foco | outline `#1a4bb0` 2px, offset 2px | `#a9c8ff` |
Cena 3D: fundo do modal `#2c1a10 → #12100f`; madeira da estante `#8b5a2b`.

### Tipografia
- `sans` = "DM Sans", carregada de fato e auto-hospedada (`@fontsource-variable/dm-sans`, importada em `main.tsx`; família "DM Sans Variable", pesos 100–1000), aplicada ao `body` e a `font-sans`. `serif` = "Playfair Display", ainda via Google Fonts em `index.html` (pesos 500/600/700).
- `font-serif` só na vitrine (`h1` do hero) e no modal do livro. `font-mono` (mono padrão do Tailwind) só na coluna ISBN do admin e nos preços da prévia do reajuste.
- Escala usada: `text-xs` 12 · `text-sm` 14 · `text-base` 16 · `text-lg` 18 · `text-xl` 20 · `text-2xl` 24 · `text-3xl` 30 · `text-4xl` 36; pesos 400/500/600/700/800; rótulos em caixa-alta com `tracking-wide` / `tracking-[0.18em]` / `tracking-[0.3em]`.

### Espaçamento
Escala padrão do Tailwind (4px). Mais usados: `gap-2/3/4`, `p-4/5/6`, `px-4 py-2` (botões), `px-6 py-4/5` (modais), `space-y-3/4/5/6`, `space-y-10` (catálogo). Conteúdo do leitor `max-w-6xl` com `px-4 sm:px-6 lg:px-10`. Alvo mínimo de toque `44×44px`.

### Raios e sombras
Raios: `rounded` 4px · `rounded-md` 6 · `rounded-lg` 8 (inputs, botões) · `rounded-xl` 12 (cartões, modais) · `rounded-2xl` 16 (cards de livro) · `rounded-3xl` 24 (hero, detalhe, modal do livro) · `rounded-full` (pills, busca, avatar).
Sombras: `shadow-sm` (cartões) · `shadow-lg` (hover do card, toast, modal do livro `shadow-2xl`) · `shadow-xl` (modais de formulário).

### Divergências da paleta prevista no protótipo
| Previsto | No código |
|---|---|
| Primária `#1E3A8A` | `brand-600 #1f5bd4` nos botões (o mais próximo é `brand-800 #153b8c`, só em gradientes) |
| Hover `#1E40AF` | `brand-700 #1a4bb0` |
| Destaque `#B45309` | Sem token de destaque; `amber-700 #b45309` aparecia só no texto de aviso e agora o alerta usa `amber-900` sobre `amber-50`. Botão de destaque da vitrine é `orange-700 #c2410c` |
| Fundo `#F8FAFC` | `#f6f7fb` (body) e `cream-50 #fbf9f5` (leitor) |
| Texto `#0F172A` | `#1f2937` (body), `slate-800 #1e293b` (títulos) |
| Sucesso `#15803D` | `emerald-700 #047857` (verde-azulado, não `green-700`) |
| Alerta `#B45309` | `amber-100/800` nos selos; alerta em `amber-50/900` |
| Perigo `#B91C1C` | `red-700 #b91c1c` — **igual** |
| Fonte Inter | DM Sans (carregada e aplicada ao body); Inter não é usada |
| JetBrains Mono em ISBN, preços e percentuais | Só o ISBN do admin usa `font-mono` (mono do sistema); preços e percentuais usam a fonte sans |
| Tema escuro | Existe (classe `dark`), com `slate-900/950` e `brand-300/400` |

## 4. Contraste medido

WCAG 2.2 AA: texto ≥ 4,5:1; elementos gráficos ≥ 3:1. Razões calculadas com a luminância relativa WCAG; fundos translúcidos (`/20`) compostos sobre o cartão `slate-900`. As tabelas mostram o estado antes e depois das correções desta branch.

### Antes (`main`)
| Elemento | Tema | Razão | Mínimo | Resultado |
|---|---|---|---|---|
| Selo ACTIVE (empréstimo/reserva) | claro | 6.33:1 | 4.5:1 | ok |
| Selo ACTIVE (empréstimo/reserva) | escuro | 8.89:1 | 4.5:1 | ok |
| Selo RETURNED/PAID/FULFILLED | claro | 4.84:1 | 4.5:1 | ok |
| Selo RETURNED/PAID/FULFILLED | escuro | 8.45:1 | 4.5:1 | ok |
| Selo LATE/EXPIRED | claro | 5.30:1 | 4.5:1 | ok |
| Selo LATE/EXPIRED | escuro | 7.68:1 | 4.5:1 | ok |
| Selo PENDING (multa/venda) | claro | 4.51:1 | 4.5:1 | ok |
| Selo PENDING (multa/venda) | escuro | 8.67:1 | 4.5:1 | ok |
| Selo CANCELLED | claro | 3.86:1 | 4.5:1 | FALHA |
| Selo CANCELLED | escuro | 4.04:1 | 4.5:1 | FALHA |
| Selo formato Digital | claro | 5.98:1 | 4.5:1 | ok |
| Selo formato Digital | escuro | 7.69:1 | 4.5:1 | ok |
| Chip categoria | claro | 6.92:1 | 4.5:1 | ok |
| Chip categoria | escuro | 6.97:1 | 4.5:1 | ok |
| Disponível (texto verde) | claro | 3.77:1 | 4.5:1 | FALHA |
| Disponível (texto verde) | escuro | 4.74:1 | 4.5:1 | ok |
| Esgotado (texto vermelho) | claro | 3.76:1 | 4.5:1 | FALHA |
| Esgotado (texto vermelho) | escuro | 4.74:1 | 4.5:1 | ok |
| Aviso âmbar (texto) | claro | 5.02:1 | 4.5:1 | ok |
| Aviso âmbar (texto) | escuro | 10.69:1 | 4.5:1 | ok |
| Texto secundário slate-500 | claro | 4.76:1 | 4.5:1 | ok |
| Texto secundário slate-500 | escuro | 3.75:1 | 4.5:1 | FALHA |
| Texto de apoio slate-400 (vazio/Carregando) | claro | 2.56:1 | 4.5:1 | FALHA |
| Texto de apoio slate-400 (vazio/Carregando) | escuro | 6.96:1 | 4.5:1 | ok |
| Rótulo #9b9488 no modal | claro | 2.71:1 | 4.5:1 | FALHA |
| Texto #8a6b4f no modal | claro | 4.41:1 | 4.5:1 | FALHA |
| Texto #6f6a62 no modal | claro | 4.84:1 | 4.5:1 | ok |
| Link brand-600 (Voltar ao catálogo) | claro | 5.99:1 | 4.5:1 | ok |
| Link brand-400 em slate-900 | escuro | 5.69:1 | 4.5:1 | ok |
| Botão branco em brand-600 | claro | 5.99:1 | 4.5:1 | ok |
| Botão branco em emerald-600 | claro | 3.77:1 | 4.5:1 | FALHA |
| Botão branco em emerald-500 (Subscribe) | claro | 2.54:1 | 4.5:1 | FALHA |
| Botão branco em orange-500 (view out) | claro | 2.80:1 | 4.5:1 | FALHA |
| Botão branco em pink-500 (search) | claro | 3.53:1 | 4.5:1 | FALHA |
| Placeholder/ícone slate-400 em branco | claro | 2.56:1 | 3:1 | FALHA |
| Ícone carrossel slate-600 em branco | claro | 7.58:1 | 3:1 | ok |
| Texto vermelho erro (red-700 em red-50) | claro | 5.91:1 | 4.5:1 | ok |
| Texto vermelho erro dark (red-300 em red-950/30) | escuro | 10.30:1 | 4.5:1 | ok |
| Link Voltar slate-500 em cream-50 | claro | 4.53:1 | 4.5:1 | ok |

### Depois (esta branch) — tudo passa
| Elemento | Tema | Razão | Mínimo | Resultado |
|---|---|---|---|---|
| Selo ACTIVE (empréstimo/reserva) | claro | 6.33:1 | 4.5:1 | ok |
| Selo ACTIVE (empréstimo/reserva) | escuro | 8.89:1 | 4.5:1 | ok |
| Selo RETURNED/PAID/FULFILLED | claro | 4.84:1 | 4.5:1 | ok |
| Selo RETURNED/PAID/FULFILLED | escuro | 8.45:1 | 4.5:1 | ok |
| Selo LATE/EXPIRED | claro | 5.30:1 | 4.5:1 | ok |
| Selo LATE/EXPIRED | escuro | 7.68:1 | 4.5:1 | ok |
| Selo PENDING (multa/venda) | claro | 6.37:1 | 4.5:1 | ok |
| Selo PENDING (multa/venda) | escuro | 8.67:1 | 4.5:1 | ok |
| Selo CANCELLED | claro | 11.87:1 | 4.5:1 | ok |
| Selo CANCELLED | escuro | 8.40:1 | 4.5:1 | ok |
| Selo formato Digital | claro | 5.98:1 | 4.5:1 | ok |
| Selo formato Digital | escuro | 7.69:1 | 4.5:1 | ok |
| Selo prazo: no prazo | claro | 6.78:1 | 4.5:1 | ok |
| Selo prazo: no prazo | escuro | 8.45:1 | 4.5:1 | ok |
| Selo prazo: vence em breve | claro | 8.15:1 | 4.5:1 | ok |
| Selo prazo: vence em breve | escuro | 8.67:1 | 4.5:1 | ok |
| Selo prazo: atrasado | claro | 6.80:1 | 4.5:1 | ok |
| Selo prazo: atrasado | escuro | 7.68:1 | 4.5:1 | ok |
| Disponível (texto verde) | claro | 5.48:1 | 4.5:1 | ok |
| Disponível (texto verde) | escuro | 9.29:1 | 4.5:1 | ok |
| Esgotado (texto vermelho) | claro | 6.47:1 | 4.5:1 | ok |
| Esgotado (texto vermelho) | escuro | 6.45:1 | 4.5:1 | ok |
| Texto secundário (slate-600 / slate-400) | claro | 7.58:1 | 4.5:1 | ok |
| Texto secundário (slate-600 / slate-400) | escuro | 6.96:1 | 4.5:1 | ok |
| Texto de apoio (slate-500 / slate-400) | claro | 4.76:1 | 4.5:1 | ok |
| Texto de apoio (slate-500 / slate-400) | escuro | 6.96:1 | 4.5:1 | ok |
| Rótulo modal do livro #6f6a62 | claro | 4.84:1 | 4.5:1 | ok |
| Texto modal do livro #76593f | claro | 5.79:1 | 4.5:1 | ok |
| Botão branco em emerald-700 | claro | 5.48:1 | 4.5:1 | ok |
| Botão branco em orange-700 (view out) | claro | 5.18:1 | 4.5:1 | ok |
| Botão branco em pink-700 (search) | claro | 6.04:1 | 4.5:1 | ok |
| Alerta âmbar (amber-900 em amber-50) | claro | 8.75:1 | 4.5:1 | ok |
| Alerta âmbar escuro (amber-100 em amber-950/40) | escuro | 15.40:1 | 4.5:1 | ok |
| Foco: outline #1a4bb0 em branco | claro | 7.84:1 | 3:1 | ok |
| Foco: outline #a9c8ff em slate-900 | escuro | 10.54:1 | 3:1 | ok |

## 5. Textos da interface por tela (copy exata)

Idioma: pt-BR, exceto as marcas em inglês do catálogo, listadas como estão.

### Estrutura do leitor
- Sidebar: sem texto de marca (a marca "BookWise" está só no header); ícones com `title`/`aria-label`: Catálogo, Empréstimos, Reservas, Compras, Multas, Estante 3D, Cover Studio; avatar com iniciais (`title` "Minha conta").
- Header: "BookWise" (logo), "Minha conta", rótulo oculto "Navegando como", opção "Navegando como...", tema: "Ativar tema escuro" / "Ativar tema claro".
- Rodapé: "BookWise · Sua biblioteca, sempre com você." · "Voltar ao catálogo".

### Catálogo `/`
- Hero: "Bookstore" · "Escolha uma história" / "Entre nela" · "Passe o mouse pelas prateleiras, clique em um livro para trazê-lo ao centro, gire-o com o arraste e abra a capa para ver os dados do acervo." · "Arraste para girar · scroll para aproximar · clique na capa para abrir".
- Sem WebGL: "Este navegador não expõe um contexto WebGL, então a estante 3D não pode ser renderizada." · Sem livros: "Nenhum livro no acervo para montar a estante."
- Busca: placeholder "Buscar livro", `aria-label` "Buscar por título, autor ou ISBN", botão "Buscar". Filtros: chip "Todos" + nomes das categorias.
- Seções: "Populares", "Mais recentes", "ver todos" / "ver menos", setas "Voltar em {título}" / "Avançar em {título}". Banner: "Os títulos mais procurados do acervo" · "Uma seleção dos títulos mais procurados do acervo BookWise, reunidos para você descobrir sua próxima leitura." · "Ver livro". Palavras ainda em inglês: o rótulo "Bookstore" do hero.
- Card: selo "Físico" / "Digital"; preço ou "Preço sob consulta"; "Disponível" / "Esgotado".
- Estados: skeleton (`aria-label` "Carregando catálogo"); vazio "Nenhum livro encontrado."; erro (mensagem da API ou "Não foi possível carregar o catálogo.") + "Tentar novamente"; paginação "{n} livro(s) · página {p} de {t}", "Anterior", "Próxima".
- Modal da experiência: "Exploração do livro", `aria-label` "Experiência 3D de {título}", "Fechar experiência do livro", "Sobre o livro", ISBN, Formato, Publicação, "Empréstimo" / "Grátis" / "14 dias · {n} no acervo", "Emprestar agora", "Reservar", "Compra" / preço / "físico|digital", "Comprar livro", "Processando...", "Disponível para empréstimo e compra" / "Disponível para compra; empréstimo bloqueado por multa" / "Sem exemplares disponíveis", aviso "Empréstimo bloqueado: você tem multa pendente." + "Ver minhas multas", "Este navegador não expõe WebGL, então mostramos a capa em 2D.".

### Detalhe `/books/:id`
- "Voltar"; gênero (ou "Acervo BookWise"); título; autor; "ISBN: {isbn} · {ano ou "Ano não informado"} · Físico|Digital"; preço ou "Preço sob consulta"; "{n} disponível(is)" / "Esgotado".
- Ações: "Reservar", "Emprestar", "Comprar"; "Processando..." durante a ação.
- Avisos de ação desabilitada: "Selecione um cliente no cabeçalho para continuar." · "Emprestar e Comprar indisponíveis: sem exemplares em estoque. Você ainda pode reservar." · "Emprestar bloqueado: você tem multa pendente." + link "Ver minhas multas".
- Sucesso: "Reserva realizada com sucesso." · "Empréstimo realizado com sucesso." · "Compra realizada com sucesso."
- Erros: "Você tem multa pendente e não pode pegar novos empréstimos. Pague em Minhas multas." · "Não há estoque suficiente para concluir esta ação." · "Você atingiu o limite de empréstimos em aberto. Devolva um livro para continuar." · "Não foi possível concluir a ação." · outros 409: mensagem da API.
- 404: "Livro não encontrado" · "Voltar ao catálogo". Carregando: "Carregando livro...". Falha: "Não foi possível carregar o livro." / "Livro indisponível."

### Telas "Meus"
- Prompt sem cliente: "Selecione um cliente no cabeçalho para visualizar seus dados." (empréstimos) / "...suas reservas." / "...suas multas." / "...suas compras." / "...sua conta." (Minha conta).
- **Meus empréstimos**: "Meus empréstimos"; "Empréstimo em {data}"; "Devolver até {data}" ou "Devolvido em {data}"; selos "Ativo/Devolvido/Atrasado" + "No prazo · N dias restantes" / "Vence em N dia(s)" / "Vence hoje" / "Atrasado há N dia(s)"; vazio "Você ainda não possui empréstimos."; erro "Não foi possível carregar seus empréstimos."
- **Minhas reservas**: "Minhas reservas"; "Reservado em {data}"; "Cancelar reserva"; vazio "Você ainda não possui reservas."; erros "Não foi possível carregar suas reservas." / "Não foi possível cancelar a reserva."
- **Minhas multas**: "Minhas multas"; aviso "{R$} em multas pendentes. Novos empréstimos ficam bloqueados até o pagamento. Pague abaixo para liberar."; por multa "{R$/dia} por dia × {N} dia(s) em atraso · pague para liberar novos empréstimos" (ou "paga em {data}"); "Pagar multa"; vazio "Você não possui multas."; erros "Não foi possível carregar suas multas." / "Não foi possível registrar o pagamento."
- **Minhas compras**: "Minhas compras"; título dos livros, data, total, selo; vazio "Você ainda não possui compras."; erro "Não foi possível carregar suas compras."
- Erros e retry comuns: alerta vermelho + "Tentar novamente"; skeleton `aria-label` "Carregando".
- **Minha conta**: "Minha conta"; "Cliente selecionado para esta sessão local. Quando a autenticação estiver disponível, esta informação virá da sua conta."; links "Meus empréstimos", "Minhas reservas", "Minhas compras".

### Estante 3D `/shelf-3d`
"Catálogo > Estante 3D"; "ESTANTE 3D"; "O acervo em 1D, 2D e 3D"; "O mesmo layout derivado do catálogo é desenhado em três dimensões de representação: sinal de varredura, elevação rasterizada em Canvas 2D e cena WebGL com malhas, iluminação e seleção por raycasting. Clique em um livro em qualquer uma delas."; "Dimensão" 1D / 2D / 3D com dicas ("O acervo como sinal de varredura: a cor amostrada c(x) e a altura h(x) de cada lombada em uma única linha." · "Elevação frontal rasterizada em Canvas 2D: transformação janela → viewport, sem WebGL." · "Cena WebGL: malhas, iluminação, materiais e seleção por raycasting."); "Pipeline de renderização": Intensidade da luz, Rugosidade do material, Metalicidade do material, Mapa de sombras, Projeção ortográfica, Malha (wireframe), "Restaurar padrões"; vazio do painel: "Clique em um livro da estante para ver os dados vindos da API."; painel do livro: ISBN, Formato, Estoque, Preço, Prateleira, "Malha (l × a × p)", "Abrir detalhe do livro"; estados: "Rasterizando...", "Montando a cena...", "Nenhum livro no acervo para desenhar.", "Nenhum livro no acervo para montar a estante.", "Não foi possível carregar o acervo." + "Tentar novamente".

### Cover Studio `/cover-studio`
"Catálogo > Cover Studio"; "Cover Studio"; "Processamento de imagem da capa"; "Carregar imagem"; lista de filtros: Original, Escala de cinza, Negativo, Brilho e contraste, Desfoque médio (3×3), Desfoque gaussiano (3×3), Nitidez, Relevo, Laplaciano, Sobel, Equalização de histograma (cada um com dica técnica). Demais rótulos dos controles estão em `pages/customer/CoverStudioPage.tsx`.

### Back-office
- Menu: Dashboard, Livros, Categorias, Empréstimos, Reservas, Vendas, Multas, Usuários; "Configurações"; "Recolher menu"; header "Admin" / "Administrador"; `aria-label` "Abrir menu", "Notificações"; busca "Buscar...".
- **Dashboard**: cartões sem texto de apoio (removido "dado real da API"); erro "Não foi possível carregar o painel." + "Tentar novamente" (skeleton `aria-label` "Carregando painel"); tabela "Estoque crítico" (Livro, Estoque "N un."/"Esgotado", Em empréstimo, Reservas ativas; vazio "Nenhum livro com estoque crítico."); cartões "Total de Livros", "Empréstimos Ativos", "Vendas do Mês", "Usuários"; "Empréstimos por mês" (agregado no banco); alertas "Atenção" com "{n} livro(s) com estoque baixo" — "Físicos com 3 unidades ou menos." e "Vencidos e não devolvidos."; "Livros mais emprestados" (ranking no banco): Livro, Autor, Empréstimos, Unidades, Em aberto; "Empréstimos recentes": Usuário, Livros, Data, Status; vazio "Nenhum empréstimo registrado."; "Total a receber indisponível.".
- **Livros**: busca "Buscar por título, autor ou ISBN..."; botões "Aplicar desconto", "Novo livro"; colunas Capa, Título, Autor, Gênero, Ano, ISBN, Formato, Categorias, Preço, Estoque; ações (title) "Ajustar preço", "Editar", "Remover"; confirmar `Remover "{título}"?` / "Remover"; toasts `Livro "{título}" removido.`, "{Desconto|Aumento} de {p}% aplicado em {n} livro(s) (fator {f}).", "Erro ao remover o livro."; vazio "Nenhum livro encontrado."; erro "Não foi possível carregar os livros. O backend está rodando em http://localhost:8080?" + "Tentar novamente"; "Carregando...".
- **Modal de livro**: "Novo livro" / "Editar livro"; Título *, Autor *, ISBN *, Formato (Físico/Digital), Gênero ("Ex.: Tecnologia"), Ano de publicação ("Ex.: 2008"), URL da capa ("https://.../capa.jpg"), Preço (R$), Estoque, Categorias; erros inline "Informe o título." / "Informe o autor." / "Informe o ISBN."; "Cancelar", "Salvar", "Salvando..."; "Erro ao salvar o livro."
- **Modal de reajuste**: "Ajustar preços"; Operação (Desconto/Aumento); "Percentual (%)"; "Aplicar em" (Um livro / Uma categoria / Todo o acervo); "Livro", "Categoria", "Selecione..."; "Trecho do título (opcional)" ("Ex.: Java"); "Prévia: {n} livro(s) no escopo." (+ " (entre os 200 primeiros do acervo)"), "{preço} → {novo}", "e mais {n}..."; alerta "Atenção: sem filtro, o reajuste afeta TODO o acervo. Escolha um livro ou uma categoria se quiser limitar o alcance."; bloco recolhido "Detalhes técnicos" com "SQL executado no banco: UPDATE books SET price = ROUND(price * {fator}, 2)"; erros "Informe o percentual." / "Informe um percentual entre 0,01% e 90%." / "Selecione o livro." / "Selecione a categoria." / "Não foi possível carregar livros/categorias." / "Erro ao aplicar o ajuste de preço."; "Cancelar", "Aplicar", "Aplicar em todo o acervo", "Aplicando...".
- **Categorias**: "Nova categoria"; busca "Buscar categoria..."; colunas Nome, Descrição, Categoria pai ("raiz"); vazio "Nenhuma categoria encontrada."; modal "Nova categoria"/"Editar categoria" com Nome, Descrição, "Categoria pai (opcional)", "Nenhuma (categoria raiz)"; erros "Erro ao salvar a categoria.", "Erro ao remover a categoria.", "Não foi possível carregar as categorias."
- **Empréstimos**: "Novo empréstimo"; colunas Usuário, Livros, Empréstimo, Previsto, Devolução, Status; ação "Devolver" (title "Registrar devolução"), confirmação com "O estoque dos itens físicos será restaurado."; vazio "Nenhum empréstimo registrado."; erros "Não foi possível carregar os empréstimos. O backend está rodando em http://localhost:8080?" / "Erro ao registrar devolução."; modal: Usuário, "Data prevista (opcional)", Livros, "Adicionar livro", "Selecione um livro...", "(digital)"; "Selecione o usuário.", "Adicione ao menos um livro.", "Erro ao registrar o empréstimo."
- **Reservas**: "Nova reserva"; colunas Usuário, Livro, Reserva, Expira, Status; "Cancelar reserva" com "O estoque retido pela reserva será liberado."; vazio "Nenhuma reserva registrada."; modal: Usuário, Livro, "Data de expiração (opcional)", "Registrar"; erros "Selecione o usuário e o livro.", "Erro ao registrar a reserva.", "Erro ao cancelar a reserva."
- **Vendas**: "Nova venda"; colunas Cliente, Livros, Pagamento, Data, Total, Status; "Cancelar venda" com "O estoque dos itens físicos será restaurado."; vazio "Nenhuma venda registrada."; modal: Cliente, "Forma de pagamento" (Cartao Credito, Cartao Debito, …), Livros, Total, "Registrar venda"; erros "Erro ao registrar a venda.", "Erro ao cancelar a venda."
- **Multas**: colunas Empréstimo, Usuário, Dias em atraso, Valor, Pagamento, Status; "Pagar" (title "Registrar pagamento"); vazio "Nenhuma multa registrada."; erros "Erro ao registrar pagamento."
- **Usuários**: "Novo usuário"; busca "Buscar por nome ou email..."; colunas Usuário, Email, Perfil; "Remover"; vazio "Nenhum usuário encontrado."; erro "Erro ao remover o usuário."; modal com Leitor / Bibliotecário / Administrador; "Erro ao salvar o usuário."
- **Configurações**: abas "Aparência" e "Banco de dados"; "Escolha como o BookWise deve ser exibido."; "Sempre o tema claro", "Sempre o tema escuro", "Acompanha o sistema operacional".
- Paginação do admin: "{n} livro(s) · página {p} de {t}" (o substantivo muda por tela), "Anterior", "Próxima".

## 6. Regras de negócio refletidas na UI

Valores padrão do back-end (`application.yml`, `BusinessProperties`); o front não os lê, repete alguns como texto.

| Regra | Back-end | Na interface |
|---|---|---|
| Prazo de empréstimo | 14 dias (`loan.default-days`) | Modal do livro: "14 dias" (constante `LOAN_DAYS` no front); data prevista vem da API |
| Estoque | Livro físico baixa estoque ao emprestar/vender; digital não | Catálogo e detalhe: "Disponível"/"Esgotado"; admin mostra "—" para digital; Emprestar e Comprar desabilitados com estoque 0; Reservar continua habilitado |
| Reserva retém estoque | `reservation.hold-stock = true`; validade 7 dias | Cancelar reserva: "O estoque retido pela reserva será liberado." |
| Multa | R$ 2,00 por dia de atraso (`fine.per-day`); gerada na devolução ou pela rotina de apuração | "Minhas multas" mostra valor/dia × dias; preço/dia é calculado de `value / daysLate`, não lido da config |
| Bloqueio por multa | `block-when-fine-pending = true`: sem novo empréstimo nem renovação | Aviso no detalhe do livro e no modal do catálogo antes da ação, botão Emprestar desabilitado; aviso em "Minhas multas" |
| Limites | até 5 empréstimos em aberto e 5 itens por empréstimo (`409`) | Mensagem "Você atingiu o limite de empréstimos em aberto..." (só para o limite em aberto) |
| Renovação | até 2, +7 dias; não renova atrasado nem com multa | Sem botão de renovar no leitor nem no admin (`loansService.renew` existe e não é usado por nenhuma tela) |
| Prazo na UI | `LATE` vem do back-end | "Vence em breve" = faltam ≤ 3 dias (regra só do front, `DUE_SOON_DAYS`) |
| Reajuste de preço | `percentage` 0,01–90 (`400` fora da faixa), tipo `DISCOUNT`/`INCREASE`, filtros `bookId`, `categoryId`, `titleContains` combináveis; sem filtro = todo o acervo | Percentual com erro inline; alerta âmbar sem filtro; prévia no cliente |
| 409 | `BusinessException` (estoque, multa, limites, "já devolvido", "já paga", "já cancelada") e violação de integridade | Detalhe do livro traduz multa/estoque/limite; demais telas exibem a mensagem da API (sem acentos, como vem do back-end) |
| 404 | `NotFoundException` | Detalhe do livro: tela "Livro não encontrado"; demais telas mostram a mensagem de erro |
| 400 | Validação de campos (`campo: mensagem`) | Exibido como mensagem de erro do modal |

## 7. Navegação

```mermaid
flowchart LR
  CAT["/ Catálogo"] -- "clica no card" --> MOD["Modal: experiência do livro"]
  MOD -- "Emprestar / Reservar / Comprar" --> CAT
  MOD -- "Fechar / Esc" --> CAT
  CAT -- "sidebar" --> LOANS["/my-loans"]
  CAT -- "sidebar" --> RES["/my-reservations"]
  CAT -- "sidebar" --> PUR["/my-purchases"]
  CAT -- "sidebar" --> FINES["/my-fines"]
  CAT -- "sidebar" --> SHELF["/shelf-3d"]
  CAT -- "sidebar" --> COVER["/cover-studio"]
  CAT -- "avatar / Minha conta" --> ACC["/my-account"]
  SHELF -- "Abrir detalhe do livro" --> DET["/books/:id"]
  SHELF -- "Breadcrumb Catálogo" --> CAT
  COVER -- "Breadcrumb Catálogo" --> CAT
  DET -- "Voltar" --> PREV["página anterior"]
  DET -- "Ver minhas multas" --> FINES
  DET -- "404: Voltar ao catálogo" --> CAT
  ACC --> LOANS
  ACC --> RES
  ACC --> PUR
  ADM["/adm Dashboard"] --> ABOOKS["/adm/books"]
  ADM --> ACAT["/adm/categories"]
  ADM --> ALOANS["/adm/loans"]
  ADM --> ARES["/adm/reservations"]
  ADM --> ASALES["/adm/sales"]
  ADM --> AFINES["/adm/fines"]
  ADM --> AUSERS["/adm/users"]
  ADM --> ASET["/adm/settings"]
```

| Origem | Ação | Destino |
|---|---|---|
| Qualquer tela do leitor | Logo "BookWise" | `/` |
| Qualquer tela do leitor | Ícone da sidebar | rota do ícone |
| Qualquer tela do leitor | Avatar ou "Minha conta" | `/my-account` |
| Qualquer tela do leitor | Seletor "Navegando como" | mesma rota, dados do novo cliente |
| `/` | Clique no card, banner ou livro da estante | Modal da experiência (sem mudar de rota) |
| `/` | "ver todos" / "ver menos" | Alterna carrossel e grade |
| `/shelf-3d` | "Abrir detalhe do livro" | `/books/:id` |
| `/shelf-3d`, `/cover-studio` | Breadcrumb "Catálogo" | `/` |
| `/books/:id` | "Voltar" | `navigate(-1)` |
| `/books/:id` | "Ver minhas multas" (com multa pendente) | `/my-fines` |
| `/books/:id` (404) | "Voltar ao catálogo" | `/` |
| `/books/:id` | Reservar / Emprestar / Comprar | mesma rota, faixa de sucesso ou erro |
| `/my-account` | "Meus empréstimos" / "Minhas reservas" / "Minhas compras" | `/my-loans` / `/my-reservations` / `/my-purchases` |
| Rodapé do leitor | "Voltar ao catálogo" | `/` |
| `/adm/*` | Item do menu lateral | rota do item |
| `/adm/books` | "Novo livro", "Editar", "Aplicar desconto", "Ajustar preço" | Modais na mesma rota |
Não há link do leitor para `/adm` nem do back-office para o portal.

## 8. Endpoints chamados por tela

Base `/api/v1`. Todas as listas usam `page`, `size`.

| Tela | Chamadas |
|---|---|
| Header do leitor (todas) | `GET /users?page=0&size=100` (filtra `READER` no cliente) |
| `/` | `GET /books?page&size=8&q`, `GET /categories/all`; ao agir no modal: `POST /loans`, `POST /reservations`, `POST /sales` |
| `/books/:id` e modal do catálogo | `GET /books/{id}` (só a página), `GET /fines?userId&size=100`; `POST /reservations`, `POST /loans`, `POST /sales` |
| `/my-loans` | `GET /loans?userId&size=100` |
| `/my-reservations` | `GET /reservations?userId&size=100`; `POST /reservations/{id}/cancel` |
| `/my-fines` | `GET /fines?userId&size=100`; `POST /fines/{id}/pay` |
| `/my-purchases` | `GET /sales?userId&size=100` |
| `/shelf-3d`, `/cover-studio` | `GET /books?page=0&size=60` e `size=40` |
| `/adm` | `GET /reports/summary`, `/reports/loans-by-month`, `/reports/top-books`, `/reports/low-stock`, `GET /loans?size=5` |
| `/adm/books` | `GET /books?q`; `DELETE /books/{id}`; modal de livro: `GET /categories/all`, `POST /books`, `PUT /books/{id}`; reajuste: `GET /books?size=200`, `GET /categories/all`, `POST /books/price-adjustments` |
| `/adm/categories` | `GET /categories?q`, `GET /categories/all` (modal), `POST`, `PUT /categories/{id}`, `DELETE /categories/{id}` |
| `/adm/loans` | `GET /loans`; `POST /loans/{id}/return`; modal: `GET /users`, `GET /books`, `POST /loans` |
| `/adm/reservations` | `GET /reservations`; `POST /reservations/{id}/cancel`; modal: `GET /users`, `GET /books`, `POST /reservations` |
| `/adm/sales` | `GET /sales`; `POST /sales/{id}/cancel`; modal: `POST /sales` |
| `/adm/fines` | `GET /fines`; `POST /fines/{id}/pay` |
| `/adm/users` | `GET /users?q`, `POST /users`, `PUT /users/{id}`, `DELETE /users/{id}` |
| `/adm/settings` | `GET /schema` (aba Banco de dados, via `schemaService`) |
Serviços sem tela: `loansService.renew` (`POST /loans/{id}/renew`), `reservationsService.convertToLoan` (`POST /reservations/{id}/convert`), `reportsService.topBorrowers`, `getById` de vários recursos.
