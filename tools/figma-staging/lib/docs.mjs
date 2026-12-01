// Gera TELAS.md, manifest.json e prototipo.json a partir do catálogo de telas.
import { SCREENS, SECOES, NAO_CAPTURAVEL } from './screens.mjs';
import { VIEWPORTS } from './env.mjs';

const dim = (v) => (VIEWPORTS[v] ? `${VIEWPORTS[v].width}x${VIEWPORTS[v].height}` : v);
const capturada = (s) => typeof s.prep === 'function';
const cel = (t) => String(t).replace(/\|/g, '\\|').replace(/\n/g, ' ');

export function buildManifest() {
  const telas = SCREENS.map((s) => {
    if (s.secao === SECOES.s10) {
      return { id: s.id, secao: s.secao, nome: '[X]', viewport: '[X]', png: '[X]', html: '[X]', rota: '[X]', estado: '[X]', notas: '[X]' };
    }
    return {
      id: s.id,
      secao: s.secao,
      nome: s.nome,
      viewport: capturada(s) ? dim(s.viewport) : '—',
      png: capturada(s) ? `png/${s.id}.png` : null,
      html: capturada(s) ? `html/${s.id}.html` : null,
      rota: s.rota,
      estado: s.estado,
      notas: s.notas ?? '',
    };
  });
  return { versao: 1, relogioFixo: '2026-11-30T12:00:00-03:00', dpr: 2, telas, naoCapturavel: NAO_CAPTURAVEL };
}

export function buildTelasMd() {
  const linhas = [
    '# TELAS: rotas e estados para o Figma',
    '',
    'Gerado de `tools/figma-staging/lib/screens.mjs` (`node tools/figma-staging/gen-docs.mjs`). Cada linha é um frame. Viewports: desktop 1440x900, mobile 390x844 (PNG com deviceScaleFactor 2). Dados 100% simulados (`tools/figma-staging/fixtures/`), relógio fixo em 30/11/2026 12:00 (Brasília).',
    '',
  ];
  for (const secao of Object.values(SECOES)) {
    linhas.push(`## ${secao}`, '');
    linhas.push('| id | seção do Figma | tela e estado | rota | viewport | como forçar o estado |', '|---|---|---|---|---|---|');
    for (const s of SCREENS.filter((x) => x.secao === secao)) {
      linhas.push(`| ${s.id} | ${cel(secao)} | ${cel(`${s.nome}: ${s.estado}`)} | \`${cel(s.rota)}\` | ${dim(s.viewport)} | ${cel(s.como)} |`.replace('`—`', '—').replace('`[X]`', '[X]'));
    }
    linhas.push('');
  }
  linhas.push('## Não foi possível capturar', '', 'Pedido no briefing e inexistente no front (nada foi inventado):', '', '| item | por quê |', '|---|---|');
  for (const n of NAO_CAPTURAVEL) linhas.push(`| ${cel(n.item)} | ${cel(n.motivo)} |`);
  linhas.push('');
  return linhas.join('\n');
}

/** Ligações reais do código (docs/ux/INVENTARIO.md §7 e os componentes citados). */
export const LIGACOES = [
  { de: '05-01', gatilho: 'Clique no card de livro, no banner ou na estante da vitrine (BookCard com onSelect)', para: '05-05', fonte: 'CatalogPage.tsx, BookExperienceModal' },
  { de: '05-05', gatilho: 'Emprestar agora, Reservar ou Comprar livro (a ação conclui e o modal fecha na mesma rota)', para: '05-01', fonte: 'BookExperienceModal' },
  { de: '05-05', gatilho: 'Fechar experiência do livro ou tecla Esc', para: '05-01', fonte: 'BookExperienceModal' },
  { de: '05-01', gatilho: 'Ícone Empréstimos da barra lateral', para: '05-09', fonte: 'CustomerSidebar, navigation.ts' },
  { de: '05-01', gatilho: 'Ícone Reservas da barra lateral', para: '05-10', fonte: 'CustomerSidebar, navigation.ts' },
  { de: '05-01', gatilho: 'Ícone Compras da barra lateral', para: '05-12', fonte: 'CustomerSidebar, navigation.ts' },
  { de: '05-01', gatilho: 'Ícone Multas da barra lateral', para: '05-11', fonte: 'CustomerSidebar, navigation.ts' },
  { de: '05-01', gatilho: 'Ícone Estante 3D da barra lateral', para: '05-14', fonte: 'CustomerSidebar, navigation.ts' },
  { de: '05-01', gatilho: 'Ícone Cover Studio da barra lateral', para: '05-16', fonte: 'CustomerSidebar, navigation.ts' },
  { de: '05-01', gatilho: 'Avatar da barra lateral ou link "Minha conta" do header', para: '05-13', fonte: 'CustomerHeader, CustomerSidebar' },
  { de: '05-01', gatilho: 'Seletor "Navegando como": trocar de cliente (mesma rota, dados do novo cliente)', para: '06-01', fonte: 'CustomerHeader, CurrentCustomerContext' },
  { de: '06-01', gatilho: 'Escolher um cliente na lista', para: '05-01', fonte: 'CurrentCustomerContext' },
  { de: '06-02', gatilho: 'Escolher um cliente no seletor do header (libera as ações)', para: '05-06', fonte: 'BookDetailPage, CurrentCustomerContext' },
  { de: '05-14', gatilho: 'Abrir detalhe do livro (painel do livro selecionado)', para: '05-06', fonte: 'Shelf3DPage' },
  { de: '05-14', gatilho: 'Clique em "2D" no seletor de dimensão', para: '05-15', fonte: 'Shelf3DPage' },
  { de: '05-15', gatilho: 'Breadcrumb "Catálogo"', para: '05-01', fonte: 'Breadcrumb' },
  { de: '05-14', gatilho: 'Breadcrumb "Catálogo"', para: '05-01', fonte: 'Breadcrumb' },
  { de: '05-16', gatilho: 'Breadcrumb "Catálogo"', para: '05-01', fonte: 'Breadcrumb' },
  { de: '05-06', gatilho: 'Voltar (navigate(-1); aqui, vindo do catálogo)', para: '05-01', fonte: 'BookDetailPage' },
  { de: '05-06', gatilho: 'Emprestar', para: '06-04', fonte: 'BookDetailPage.runAction' },
  { de: '05-06', gatilho: 'Comprar', para: '06-05', fonte: 'BookDetailPage.runAction' },
  { de: '05-07', gatilho: 'Comprar com a API respondendo 409 de estoque', para: '06-06', fonte: 'BookDetailPage, apiMessages.ts' },
  { de: '05-08', gatilho: 'Reservar (única ação liberada com estoque 0)', para: '06-03', fonte: 'BookDetailPage.runAction' },
  { de: '06-07', gatilho: 'Ver minhas multas (link do aviso de bloqueio)', para: '05-11', fonte: 'BookDetailPage' },
  { de: '06-05', gatilho: 'Sidebar: Compras', para: '05-12', fonte: 'CustomerSidebar' },
  { de: '06-03', gatilho: 'Sidebar: Reservas', para: '05-10', fonte: 'CustomerSidebar' },
  { de: '07-06', gatilho: 'Voltar ao catálogo', para: '05-01', fonte: 'BookDetailPage' },
  { de: '05-13', gatilho: 'Link "Meus empréstimos"', para: '05-09', fonte: 'MyAccountPage' },
  { de: '05-13', gatilho: 'Link "Minhas reservas"', para: '05-10', fonte: 'MyAccountPage' },
  { de: '05-13', gatilho: 'Link "Minhas compras"', para: '05-12', fonte: 'MyAccountPage' },
  { de: '05-13', gatilho: 'Rodapé "Voltar ao catálogo"', para: '05-01', fonte: 'CustomerLayout' },
  { de: '07-04', gatilho: 'Tentar novamente (API volta a responder)', para: '05-01', fonte: 'CatalogPage, ErrorMessage' },
  { de: '07-01', gatilho: 'Resposta de GET /books chega', para: '05-01', fonte: 'CatalogPage' },
  { de: '07-12', gatilho: 'Tentar novamente (API volta a responder)', para: '05-09', fonte: 'MyLoansPage, ErrorMessage' },
  { de: '07-16', gatilho: 'Tentar novamente (API volta a responder)', para: '05-11', fonte: 'MyFinesPage, ErrorMessage' },
  { de: '07-18', gatilho: 'Tentar novamente (API volta a responder)', para: '05-12', fonte: 'MyPurchasesPage, ErrorMessage' },
  { de: '07-20', gatilho: 'Tentar novamente (API volta a responder)', para: '05-14', fonte: 'Shelf3DPage' },
  { de: '07-22', gatilho: 'Tentar novamente (API volta a responder)', para: '05-17', fonte: 'DashboardPage' },
  { de: '07-25', gatilho: 'Tentar novamente (API volta a responder)', para: '05-18', fonte: 'BooksPage' },
  { de: '07-27', gatilho: 'Tentar novamente (API volta a responder)', para: '05-20', fonte: 'LoansPage' },
  { de: '05-17', gatilho: 'Menu lateral: Livros', para: '05-18', fonte: 'Sidebar' },
  { de: '05-17', gatilho: 'Menu lateral: Categorias', para: '05-19', fonte: 'Sidebar' },
  { de: '05-17', gatilho: 'Menu lateral: Empréstimos', para: '05-20', fonte: 'Sidebar' },
  { de: '05-17', gatilho: 'Menu lateral: Reservas', para: '05-21', fonte: 'Sidebar' },
  { de: '05-17', gatilho: 'Menu lateral: Vendas', para: '05-22', fonte: 'Sidebar' },
  { de: '05-17', gatilho: 'Menu lateral: Multas', para: '05-23', fonte: 'Sidebar' },
  { de: '05-17', gatilho: 'Menu lateral: Usuários', para: '05-24', fonte: 'Sidebar' },
  { de: '05-17', gatilho: 'Menu lateral: Configurações', para: '05-25', fonte: 'Sidebar' },
  { de: '05-18', gatilho: 'Remover (ícone da linha)', para: '06-19', fonte: 'BooksPage' },
  { de: '05-18', gatilho: 'Editar, apagar o título e Salvar', para: '06-20', fonte: 'BooksPage, BookFormModal' },
  { de: '05-18', gatilho: 'Aplicar desconto', para: '06-21', fonte: 'BooksPage, PriceAdjustmentModal' },
  { de: '06-21', gatilho: 'Digitar percentual acima de 90', para: '06-22', fonte: 'PriceAdjustmentModal' },
  { de: '06-21', gatilho: 'Escolher categoria e trecho do título', para: '06-23', fonte: 'PriceAdjustmentModal' },
  { de: '05-22', gatilho: 'Nova venda', para: '06-09', fonte: 'SalesPage, SaleFormModal' },
  { de: '06-09', gatilho: 'Registrar venda sem escolher o cliente', para: '06-10', fonte: 'SaleFormModal' },
  { de: '05-22', gatilho: 'Cancelar venda (ícone da linha)', para: '06-11', fonte: 'SalesPage' },
  { de: '06-11', gatilho: 'Confirmar "Cancelar venda" (API responde 200)', para: '06-12', fonte: 'SalesPage, FeedbackProvider' },
  { de: '06-11', gatilho: 'Confirmar "Cancelar venda" (API responde 409)', para: '06-13', fonte: 'SalesPage, FeedbackProvider' },
  { de: '05-20', gatilho: 'Registrar devolução (ícone da linha)', para: '06-14', fonte: 'LoansPage' },
  { de: '05-21', gatilho: 'Cancelar reserva (ícone da linha)', para: '06-15', fonte: 'ReservationsPage' },
  { de: '05-23', gatilho: 'Registrar pagamento (ícone da linha)', para: '06-16', fonte: 'FinesPage' },
  { de: '05-24', gatilho: 'Novo usuário', para: '06-17', fonte: 'UsersPage, UserFormModal' },
  { de: '06-17', gatilho: 'Salvar com e-mail já cadastrado (API responde 409)', para: '06-18', fonte: 'UserFormModal' },
  { de: '05-10', gatilho: 'Cancelar reserva com a API respondendo 409', para: '07-14', fonte: 'MyReservationsPage' },
];

export function buildPrototipo() {
  return {
    versao: 1,
    observacao: 'Ligações extraídas do código (docs/ux/INVENTARIO.md §7). Não existem login, carrinho nem checkout em passos.',
    ligacoes: LIGACOES,
  };
}
