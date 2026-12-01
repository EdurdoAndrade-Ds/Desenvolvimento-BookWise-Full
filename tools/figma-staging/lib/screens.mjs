// Catálogo único de telas: dele saem as capturas, o TELAS.md, o manifest.json e o prototipo.json.
// Só entra aqui o que existe no front (frontend/src/App.tsx) e no docs/ux/INVENTARIO.md.
import { CLIENTE, aguardaTexto, catalogoPronto, abrirSeletorCliente, settle, waitCanvas } from './steps.mjs';

export const SECOES = {
  s05: '05 Catálogo e Telas principais',
  s06: '06 Fluxos (auth, checkout, confirmação, pedidos)',
  s07: '07 Estados e erros',
  s08: '08 Mobile',
  s09: '09 Protótipo',
  s10: '10 Teste de usuário',
  s11: '11 Antes vs. Depois',
  s12: '12 Protótipos e Handoff',
};

const { carlos: CARLOS, marina: MARINA } = CLIENTE;
const nunca = () => new Promise(() => {}); // resposta que nunca chega: congela o loading
const falha = (chave, status, message) => ({ fail: { [chave]: { status, message } } });

/**
 * Define uma captura. `esperar`: texto visível (ou função) que prova que o estado chegou;
 * `depois(page)`: ações extras (cliques, digitação) antes do print.
 */
function tela(id, secao, nome, estado, rota, como, o = {}) {
  const { esperar, depois, canvas, ...resto } = o;
  return {
    id,
    secao,
    nome,
    estado,
    rota,
    viewport: 'desktop',
    tema: 'light',
    fullPage: true,
    como,
    notas: '',
    ...resto,
    async prep(page) {
      if (typeof esperar === 'function') await esperar(page);
      else if (esperar) await aguardaTexto(page, esperar);
      if (canvas) await catalogoPronto(page);
      if (depois) await depois(page);
      await settle(page, 300);
    },
  };
}
const mobile = (s) => ({ ...s, viewport: 'mobile' });

const botao = (page, nome) => page.getByRole('button', { name: nome, exact: true });
const abrirLivroNoCatalogo = async (page, titulo) => {
  await page.getByRole('button', { name: new RegExp(titulo) }).first().click({ timeout: 60_000 });
  await page.getByRole('dialog').waitFor({ timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.clock.runFor(3000);
};
const confirmar = async (page, rotulo) => {
  await page.getByRole('dialog').getByRole('button', { name: rotulo, exact: true }).click();
};

const catalogo = (o = {}) => ({ cliente: CARLOS, canvas: true, ...o });
const base = '/';

const RAW = [
  // ---------------------------------------------------------------- 05
  tela('05-01', SECOES.s05, 'Catálogo', 'padrão', base, 'Abrir / com cliente Carlos Pereira (localStorage bookwise-current-customer-id=3).', catalogo()),
  tela('05-02', SECOES.s05, 'Catálogo', 'grade "ver todos" com livros esgotados', base, 'Em / clicar em "ver todos" em Populares: a grade usa BookCard completo (Disponível / Esgotado). Estoque 0 em Padrões de Projeto e Refatoração (fixtures/books.json).', catalogo({ depois: async (p) => { await p.getByRole('button', { name: 'ver todos' }).first().click(); await p.getByText('Esgotado').first().waitFor(); }, notas: 'O card não tem estado "últimas unidades": só Disponível ou Esgotado. Estoque baixo aparece no detalhe (05-07) e no admin (05-17, 05-18).' })),
  tela('05-03', SECOES.s05, 'Catálogo', 'tema escuro', base, 'Abrir / com localStorage bookwise-theme=dark.', catalogo({ tema: 'dark' })),
  tela('05-04', SECOES.s05, 'Catálogo', 'filtros ativos (busca + categoria)', base, 'Em / digitar "machado" na busca e ativar o chip Romance (debounce de 400 ms, avançado no relógio simulado).', catalogo({ depois: async (p) => { await p.getByLabel('Buscar por título, autor ou ISBN').fill('machado'); await p.getByRole('button', { name: 'Romance' }).click(); await settle(p, 1500); } })),
  tela('05-05', SECOES.s05, 'Modal da experiência do livro', 'padrão (3D, fechado)', base, 'Em / clicar no card "Domain-Driven Design" do carrossel Populares: abre BookExperienceModal.', catalogo({ fullPage: false, depois: (p) => abrirLivroNoCatalogo(p, 'Domain-Driven Design'), notas: 'Cena WebGL por software (SwiftShader); a capa 3D não é aberta.' })),
  tela('05-06', SECOES.s05, 'Detalhe do livro', 'disponível (estoque 8)', '/books/1', 'Abrir /books/1 com cliente Carlos.', { cliente: CARLOS, esperar: 'Código Limpo' }),
  tela('05-07', SECOES.s05, 'Detalhe do livro', 'últimas unidades (estoque 2)', '/books/2', 'Abrir /books/2 (estoque 2 em fixtures/books.json): o texto mostra "2 disponível(is)".', { cliente: CARLOS, esperar: '2 disponível', notas: 'Não há selo nem aviso de "últimas unidades" no código; só a contagem.' }),
  tela('05-08', SECOES.s05, 'Detalhe do livro', 'esgotado (estoque 0)', '/books/3', 'Abrir /books/3 (estoque 0): Emprestar e Comprar desabilitados, Reservar ativo.', { cliente: CARLOS, esperar: 'Esgotado' }),
  tela('05-09', SECOES.s05, 'Meus empréstimos', 'selos de status e de prazo', '/my-loans', 'Abrir /my-loans com cliente Marina Souza.', { cliente: MARINA, esperar: 'Vence em 2 dia' }),
  tela('05-10', SECOES.s05, 'Minhas reservas', 'lista com status', '/my-reservations', 'Abrir /my-reservations com cliente Marina.', { cliente: MARINA, esperar: 'Padrões de Projeto' }),
  tela('05-11', SECOES.s05, 'Minhas multas', 'multa pendente e paga', '/my-fines', 'Abrir /my-fines com cliente Marina.', { cliente: MARINA, esperar: 'em multas pendentes' }),
  tela('05-12', SECOES.s05, 'Minhas compras', 'lista com status', '/my-purchases', 'Abrir /my-purchases com cliente Marina (compras Paga, Pendente e Cancelada).', { cliente: MARINA, esperar: 'Hábitos Atômicos' }),
  tela('05-13', SECOES.s05, 'Minha conta', 'padrão', '/my-account', 'Abrir /my-account com cliente Marina.', { cliente: MARINA, esperar: (p) => p.getByRole('heading', { name: 'Minha conta' }).waitFor({ timeout: 60_000 }) }),
  tela('05-14', SECOES.s05, 'Estante 3D', 'modo 3D', '/shelf-3d', 'Abrir /shelf-3d (modo 3D é o padrão).', { cliente: CARLOS, esperar: 'Pipeline de renderização', depois: (p) => waitCanvas(p) }),
  tela('05-15', SECOES.s05, 'Estante 3D', 'modo 2D', '/shelf-3d', 'Em /shelf-3d clicar em "2D".', { cliente: CARLOS, esperar: 'Pipeline de renderização', depois: async (p) => { await botao(p, '2D').click(); await p.waitForSelector('canvas'); await settle(p, 1500); } }),
  tela('05-16', SECOES.s05, 'Cover Studio', 'padrão', '/cover-studio', 'Abrir /cover-studio.', { cliente: CARLOS, esperar: 'Cover Studio', depois: async (p) => { await p.waitForSelector('canvas'); await settle(p, 2500); } }),
  tela('05-17', SECOES.s05, 'Admin: Dashboard', 'padrão (estoque crítico e alertas)', '/adm', 'Abrir /adm (back-office, sem login).', { esperar: 'Estoque crítico' }),
  tela('05-18', SECOES.s05, 'Admin: Livros', 'lista', '/adm/books', 'Abrir /adm/books.', { esperar: 'Código Limpo' }),
  tela('05-19', SECOES.s05, 'Admin: Categorias', 'lista', '/adm/categories', 'Abrir /adm/categories.', { esperar: 'Tecnologia' }),
  tela('05-20', SECOES.s05, 'Admin: Empréstimos', 'lista', '/adm/loans', 'Abrir /adm/loans.', { esperar: 'Marina Souza' }),
  tela('05-21', SECOES.s05, 'Admin: Reservas', 'lista', '/adm/reservations', 'Abrir /adm/reservations.', { esperar: 'Marina Souza' }),
  tela('05-22', SECOES.s05, 'Admin: Vendas', 'lista', '/adm/sales', 'Abrir /adm/sales.', { esperar: 'Marina Souza' }),
  tela('05-23', SECOES.s05, 'Admin: Multas', 'lista', '/adm/fines', 'Abrir /adm/fines.', { esperar: 'Marina Souza' }),
  tela('05-24', SECOES.s05, 'Admin: Usuários', 'lista', '/adm/users', 'Abrir /adm/users.', { esperar: 'admin@bookwise.com' }),
  tela('05-25', SECOES.s05, 'Admin: Configurações', 'aba Aparência', '/adm/settings', 'Abrir /adm/settings (aba Aparência é a inicial).', { esperar: 'Escolha como o BookWise deve ser exibido.' }),
  tela('05-26', SECOES.s05, 'Admin: Livros', 'tema escuro', '/adm/books', 'Abrir /adm/books com bookwise-theme=dark.', { tema: 'dark', esperar: 'Código Limpo' }),

  // ---------------------------------------------------------------- 06
  tela('06-01', SECOES.s06, 'Identificação do cliente (no lugar de login)', 'seletor "Navegando como" aberto', base, 'Em / abrir o seletor do header (size=4 só na captura). Não existe login: o cliente atual é só este <select>.', catalogo({ fullPage: false, clip: { x: 700, y: 0, width: 740, height: 260 }, depois: abrirSeletorCliente })),
  tela('06-02', SECOES.s06, 'Detalhe do livro', 'sem cliente selecionado (ações desabilitadas)', '/books/1', 'Abrir /books/1 sem a chave bookwise-current-customer-id no localStorage.', { esperar: 'Selecione um cliente no cabeçalho para continuar.' }),
  tela('06-03', SECOES.s06, 'Reserva', 'sucesso: "Reserva realizada com sucesso."', '/books/3', 'Em /books/3 clicar em Reservar (POST /reservations simulado devolve 201).', { cliente: CARLOS, esperar: 'Esgotado', depois: async (p) => { await botao(p, 'Reservar').click(); await aguardaTexto(p, 'Reserva realizada com sucesso.'); } }),
  tela('06-04', SECOES.s06, 'Empréstimo', 'sucesso: "Empréstimo realizado com sucesso."', '/books/1', 'Em /books/1 clicar em Emprestar (POST /loans devolve 201).', { cliente: CARLOS, esperar: 'Código Limpo', depois: async (p) => { await botao(p, 'Emprestar').click(); await aguardaTexto(p, 'Empréstimo realizado com sucesso.'); } }),
  tela('06-05', SECOES.s06, 'Compra (checkout em 1 clique)', 'confirmação: "Compra realizada com sucesso."', '/books/1', 'Em /books/1 clicar em Comprar (POST /sales devolve 201). Não há carrinho nem passos: a compra é uma única ação.', { cliente: CARLOS, esperar: 'Código Limpo', depois: async (p) => { await botao(p, 'Comprar').click(); await aguardaTexto(p, 'Compra realizada com sucesso.'); }, notas: 'Forma de pagamento fixa "Portal" no código; não há tela de pagamento.' }),
  tela('06-06', SECOES.s06, 'Compra', 'falha na compra: estoque insuficiente (409)', '/books/2', 'Em /books/2 clicar em Comprar com POST /sales respondendo 409 "Estoque insuficiente".', { cliente: CARLOS, cenario: falha('POST /sales', 409, 'Estoque insuficiente para o livro 2'), esperar: 'disponível', depois: async (p) => { await botao(p, 'Comprar').click(); await aguardaTexto(p, 'Não há estoque suficiente para concluir esta ação.'); }, notas: 'É a única falha de compra tratada no código (não há falha de pagamento).' }),
  tela('06-07', SECOES.s06, 'Empréstimo', 'bloqueado por multa pendente', '/books/1', 'Abrir /books/1 com cliente Marina (multa pendente em fixtures/fines.json).', { cliente: MARINA, esperar: 'Emprestar bloqueado: você tem multa pendente.' }),
  tela('06-08', SECOES.s06, 'Empréstimo', 'falha: limite de empréstimos em aberto (409)', '/books/1', 'Em /books/1 clicar em Emprestar com POST /loans respondendo 409 "maximo de emprestimos".', { cliente: CARLOS, cenario: falha('POST /loans', 409, 'Usuario atingiu o maximo de emprestimos em aberto'), esperar: 'Código Limpo', depois: async (p) => { await botao(p, 'Emprestar').click(); await aguardaTexto(p, 'Você atingiu o limite de empréstimos em aberto.'); } }),
  tela('06-09', SECOES.s06, 'Admin: Nova venda', 'modal padrão', '/adm/sales', 'Em /adm/sales clicar em "Nova venda".', { esperar: 'Marina Souza', fullPage: false, depois: async (p) => { await botao(p, 'Nova venda').click(); await aguardaTexto(p, 'Forma de pagamento'); } }),
  tela('06-10', SECOES.s06, 'Admin: Nova venda', 'erro de validação: "Selecione o usuário."', '/adm/sales', 'No modal "Nova venda" clicar em "Registrar venda" sem escolher o cliente.', { esperar: 'Marina Souza', fullPage: false, depois: async (p) => { await botao(p, 'Nova venda').click(); await botao(p, 'Registrar venda').click(); await aguardaTexto(p, 'Selecione o usuário.'); } }),
  tela('06-11', SECOES.s06, 'Admin: Vendas', 'modal de confirmação para cancelar venda', '/adm/sales', 'Em /adm/sales clicar no ícone "Cancelar venda" da primeira linha.', { esperar: 'Marina Souza', fullPage: false, depois: async (p) => { await p.getByTitle('Cancelar venda').first().click(); await p.getByRole('dialog').waitFor(); } }),
  tela('06-12', SECOES.s06, 'Admin: Vendas', 'toast de sucesso após cancelar', '/adm/sales', 'Confirmar o cancelamento da venda (POST /sales/{id}/cancel devolve 200).', { esperar: 'Marina Souza', fullPage: false, depois: async (p) => { await p.getByTitle('Cancelar venda').first().click(); await confirmar(p, 'Cancelar venda'); await p.getByRole('status').first().waitFor(); } }),
  tela('06-13', SECOES.s06, 'Admin: Vendas', 'toast de erro ao cancelar (409)', '/adm/sales', 'Confirmar o cancelamento com POST /sales/{id}/cancel respondendo 409 "Venda ja cancelada".', { cenario: { fail: { 'POST /sales/401/cancel': { status: 409, message: 'Venda ja cancelada' } } }, esperar: 'Marina Souza', fullPage: false, depois: async (p) => { await p.getByTitle('Cancelar venda').first().click(); await confirmar(p, 'Cancelar venda'); await p.getByRole('status').first().waitFor(); } }),
  tela('06-14', SECOES.s06, 'Admin: Empréstimos', 'confirmação de devolução', '/adm/loans', 'Em /adm/loans clicar em "Registrar devolução" da primeira linha ativa.', { esperar: 'Marina Souza', fullPage: false, depois: async (p) => { await p.getByTitle('Registrar devolução').first().click(); await p.getByRole('dialog').waitFor(); } }),
  tela('06-15', SECOES.s06, 'Admin: Reservas', 'confirmação de cancelamento de reserva', '/adm/reservations', 'Em /adm/reservations clicar em "Cancelar reserva" da primeira linha.', { esperar: 'Marina Souza', fullPage: false, depois: async (p) => { await p.getByTitle('Cancelar reserva').first().click(); await p.getByRole('dialog').waitFor(); } }),
  tela('06-16', SECOES.s06, 'Admin: Multas', 'confirmação de pagamento', '/adm/fines', 'Em /adm/fines clicar em "Registrar pagamento" da primeira multa pendente.', { esperar: 'Marina Souza', fullPage: false, depois: async (p) => { await p.getByTitle('Registrar pagamento').first().click(); await p.getByRole('dialog').waitFor(); } }),
  tela('06-17', SECOES.s06, 'Admin: Novo usuário (cadastro)', 'modal padrão', '/adm/users', 'Em /adm/users clicar em "Novo usuário". É o único cadastro do front; não há cadastro público.', { esperar: 'admin@bookwise.com', fullPage: false, depois: async (p) => { await botao(p, 'Novo usuário').click(); await aguardaTexto(p, 'Perfil'); } }),
  tela('06-18', SECOES.s06, 'Admin: Novo usuário (cadastro)', 'erro da API (409 e-mail em uso)', '/adm/users', 'No modal preencher nome e e-mail e salvar com POST /users respondendo 409 "Email ja cadastrado".', { cenario: falha('POST /users', 409, 'Email ja cadastrado'), esperar: 'admin@bookwise.com', fullPage: false, depois: async (p) => { await botao(p, 'Novo usuário').click(); await p.getByLabel('Nome').fill('Ana Teste'); await p.getByLabel('Email').fill('admin@bookwise.com'); await botao(p, 'Salvar').click(); await aguardaTexto(p, 'Email ja cadastrado'); } }),
  tela('06-19', SECOES.s06, 'Admin: Livros', 'confirmação de remoção (perigo)', '/adm/books', 'Em /adm/books clicar em "Remover" da primeira linha.', { esperar: 'Código Limpo', fullPage: false, depois: async (p) => { await p.getByTitle('Remover').first().click(); await p.getByRole('dialog').waitFor(); } }),
  tela('06-20', SECOES.s06, 'Admin: Editar livro', 'erro de validação: "Informe o título."', '/adm/books', 'Editar o primeiro livro, apagar o título e clicar em Salvar.', { esperar: 'Código Limpo', fullPage: false, depois: async (p) => { await p.getByTitle('Editar').first().click(); await p.getByLabel('Título').fill(''); await botao(p, 'Salvar').click(); await aguardaTexto(p, 'Informe o título.'); } }),
  tela('06-21', SECOES.s06, 'Admin: Reajuste de preços', 'padrão com alerta de escopo global', '/adm/books', 'Em /adm/books clicar em "Aplicar desconto" (sem livro nem categoria).', { esperar: 'Código Limpo', fullPage: false, depois: async (p) => { await botao(p, 'Aplicar desconto').click(); await aguardaTexto(p, 'sem filtro, o reajuste afeta TODO o acervo'); } }),
  tela('06-22', SECOES.s06, 'Admin: Reajuste de preços', 'erro: percentual fora da faixa', '/adm/books', 'No modal de reajuste digitar 95 em "Percentual (%)".', { esperar: 'Código Limpo', fullPage: false, depois: async (p) => { await botao(p, 'Aplicar desconto').click(); await p.getByLabel('Percentual (%)').fill('95'); await aguardaTexto(p, 'Informe um percentual entre 0,01% e 90%.'); } }),
  tela('06-23', SECOES.s06, 'Admin: Reajuste de preços', 'com filtro de categoria e prévia', '/adm/books', 'No modal escolher Aplicar em = Uma categoria, categoria Tecnologia e trecho "o".', { esperar: 'Código Limpo', fullPage: false, depois: async (p) => { await botao(p, 'Aplicar desconto').click(); await p.getByLabel('Aplicar em').selectOption('CATEGORY'); await p.locator('form select').nth(2).selectOption({ label: 'Tecnologia' }); await p.getByLabel('Trecho do título (opcional)').fill('o'); await aguardaTexto(p, 'Prévia:'); } }),

  // ---------------------------------------------------------------- 07
  tela('07-01', SECOES.s07, 'Catálogo', 'carregando (skeleton)', base, 'GET /books nunca responde: o skeleton "Carregando catálogo" permanece.', { cliente: CARLOS, cenario: () => ({ delay: { 'GET /books': nunca() } }), esperar: (p) => p.getByRole('status', { name: 'Carregando catálogo' }).waitFor() }),
  tela('07-02', SECOES.s07, 'Catálogo', 'vazio: busca sem resultado', base, 'Em / buscar "zzzz".', catalogo({ depois: async (p) => { await p.getByLabel('Buscar por título, autor ou ISBN').fill('zzzz'); await settle(p, 1000); await aguardaTexto(p, 'Nenhum livro encontrado.'); } })),
  tela('07-03', SECOES.s07, 'Catálogo', 'vazio: acervo sem livros', base, 'GET /books devolve lista vazia.', { cliente: CARLOS, cenario: { empty: ['/books'] }, esperar: 'Nenhum livro encontrado.' }),
  tela('07-04', SECOES.s07, 'Catálogo', 'erro da API com "Tentar novamente"', base, 'GET /books responde 500 "Erro interno do servidor".', { cliente: CARLOS, cenario: falha('GET /books', 500, 'Erro interno do servidor'), esperar: 'Tentar novamente' }),
  tela('07-05', SECOES.s07, 'Catálogo', 'sem WebGL (fallback textual da vitrine)', base, 'WebGL desativado no navegador (getContext("webgl") devolve null).', { cliente: CARLOS, semWebgl: true, esperar: 'Este navegador não expõe um contexto WebGL' }),
  tela('07-06', SECOES.s07, 'Detalhe do livro', 'não encontrado (404)', '/books/999', 'Abrir /books/999.', { cliente: CARLOS, esperar: 'Livro não encontrado' }),
  tela('07-07', SECOES.s07, 'Detalhe do livro', 'carregando', '/books/1', 'GET /books/1 nunca responde: texto "Carregando livro...".', { cliente: CARLOS, cenario: () => ({ delay: { 'GET /books/1': nunca() } }), esperar: 'Carregando livro...' }),
  tela('07-08', SECOES.s07, 'Detalhe do livro', 'erro ao carregar', '/books/1', 'GET /books/1 responde 500.', { cliente: CARLOS, cenario: falha('GET /books/1', 500, 'Erro interno do servidor'), esperar: 'Erro interno do servidor' }),
  tela('07-09', SECOES.s07, 'Meus empréstimos', 'sem cliente selecionado', '/my-loans', 'Abrir /my-loans sem cliente no localStorage.', { esperar: 'Selecione um cliente no cabeçalho para visualizar seus dados.' }),
  tela('07-10', SECOES.s07, 'Meus empréstimos', 'carregando (skeleton)', '/my-loans', 'GET /loans nunca responde.', { cliente: MARINA, cenario: () => ({ delay: { 'GET /loans': nunca() } }), esperar: (p) => p.getByRole('status', { name: 'Carregando' }).first().waitFor() }),
  tela('07-11', SECOES.s07, 'Meus empréstimos', 'vazio', '/my-loans', 'GET /loans devolve lista vazia.', { cliente: MARINA, cenario: { empty: ['/loans'] }, esperar: 'Você ainda não possui empréstimos.' }),
  tela('07-12', SECOES.s07, 'Meus empréstimos', 'erro com "Tentar novamente"', '/my-loans', 'GET /loans responde 500.', { cliente: MARINA, cenario: falha('GET /loans', 500, 'Erro interno do servidor'), esperar: 'Tentar novamente' }),
  tela('07-13', SECOES.s07, 'Minhas reservas', 'vazio', '/my-reservations', 'GET /reservations devolve lista vazia.', { cliente: MARINA, cenario: { empty: ['/reservations'] }, esperar: 'Você ainda não possui reservas.' }),
  tela('07-14', SECOES.s07, 'Minhas reservas', 'erro ao cancelar reserva (409)', '/my-reservations', 'Clicar em "Cancelar reserva" com POST /reservations/{id}/cancel respondendo 409.', { cliente: MARINA, cenario: falha('POST /reservations/301/cancel', 409, 'Reserva ja cancelada'), esperar: 'Padrões de Projeto', depois: async (p) => { await botao(p, 'Cancelar reserva').first().click(); await settle(p, 500); } }),
  tela('07-15', SECOES.s07, 'Minhas multas', 'vazio', '/my-fines', 'GET /fines devolve lista vazia.', { cliente: MARINA, cenario: { empty: ['/fines'] }, esperar: 'Você não possui multas.' }),
  tela('07-16', SECOES.s07, 'Minhas multas', 'erro com "Tentar novamente"', '/my-fines', 'GET /fines responde 500.', { cliente: MARINA, cenario: falha('GET /fines', 500, 'Erro interno do servidor'), esperar: 'Tentar novamente' }),
  tela('07-17', SECOES.s07, 'Minhas compras', 'vazio', '/my-purchases', 'GET /sales devolve lista vazia.', { cliente: MARINA, cenario: { empty: ['/sales'] }, esperar: 'Você ainda não possui compras.' }),
  tela('07-18', SECOES.s07, 'Minhas compras', 'erro com "Tentar novamente"', '/my-purchases', 'GET /sales responde 500.', { cliente: MARINA, cenario: falha('GET /sales', 500, 'Erro interno do servidor'), esperar: 'Tentar novamente' }),
  tela('07-19', SECOES.s07, 'Estante 3D', 'vazio: sem livros', '/shelf-3d', 'GET /books devolve lista vazia.', { cliente: CARLOS, cenario: { empty: ['/books'] }, esperar: 'Nenhum livro no acervo' }),
  tela('07-20', SECOES.s07, 'Estante 3D', 'erro ao carregar o acervo', '/shelf-3d', 'GET /books responde 500.', { cliente: CARLOS, cenario: falha('GET /books', 500, 'Erro interno do servidor'), esperar: 'Tentar novamente' }),
  tela('07-21', SECOES.s07, 'Admin: Dashboard', 'carregando (skeleton)', '/adm', 'GET /reports/summary nunca responde.', { cenario: () => ({ delay: { 'GET /reports/summary': nunca() } }), esperar: (p) => p.getByRole('status', { name: 'Carregando painel' }).waitFor() }),
  tela('07-22', SECOES.s07, 'Admin: Dashboard', 'erro com "Tentar novamente"', '/adm', 'GET /reports/summary responde 500.', { cenario: falha('GET /reports/summary', 500, 'Erro interno do servidor'), esperar: 'Não foi possível carregar o painel.' }),
  tela('07-23', SECOES.s07, 'Admin: Livros', 'carregando', '/adm/books', 'GET /books nunca responde: texto "Carregando...".', { cenario: () => ({ delay: { 'GET /books': nunca() } }), esperar: 'Carregando...' }),
  tela('07-24', SECOES.s07, 'Admin: Livros', 'vazio', '/adm/books', 'GET /books devolve lista vazia.', { cenario: { empty: ['/books'] }, esperar: 'Nenhum livro encontrado.' }),
  tela('07-25', SECOES.s07, 'Admin: Livros', 'erro com "Tentar novamente"', '/adm/books', 'GET /books responde 500.', { cenario: falha('GET /books', 500, 'Erro interno do servidor'), esperar: 'Tentar novamente' }),
  tela('07-26', SECOES.s07, 'Admin: Empréstimos', 'vazio', '/adm/loans', 'GET /loans devolve lista vazia.', { cenario: { empty: ['/loans'] }, esperar: 'Nenhum empréstimo registrado.' }),
  tela('07-27', SECOES.s07, 'Admin: Empréstimos', 'erro com "Tentar novamente"', '/adm/loans', 'GET /loans responde 500.', { cenario: falha('GET /loans', 500, 'Erro interno do servidor'), esperar: 'Tentar novamente' }),

  // ---------------------------------------------------------------- 08
  mobile(tela('08-01', SECOES.s08, 'Catálogo', 'padrão', base, 'Abrir / em 390x844 com cliente Carlos.', catalogo())),
  mobile(tela('08-02', SECOES.s08, 'Catálogo', 'tema escuro', base, 'Abrir / em 390x844 com bookwise-theme=dark.', catalogo({ tema: 'dark' }))),
  mobile(tela('08-03', SECOES.s08, 'Detalhe do livro', 'disponível', '/books/1', 'Abrir /books/1 em 390x844.', { cliente: CARLOS, esperar: 'Código Limpo' })),
  mobile(tela('08-04', SECOES.s08, 'Detalhe do livro', 'esgotado', '/books/3', 'Abrir /books/3 em 390x844.', { cliente: CARLOS, esperar: 'Esgotado' })),
  mobile(tela('08-05', SECOES.s08, 'Meus empréstimos', 'selos de status e de prazo', '/my-loans', 'Abrir /my-loans em 390x844 com cliente Marina.', { cliente: MARINA, esperar: 'Vence em 2 dia' })),
  mobile(tela('08-06', SECOES.s08, 'Minhas reservas', 'lista com status', '/my-reservations', 'Abrir /my-reservations em 390x844.', { cliente: MARINA, esperar: 'Padrões de Projeto' })),
  mobile(tela('08-07', SECOES.s08, 'Minhas multas', 'multa pendente e paga', '/my-fines', 'Abrir /my-fines em 390x844.', { cliente: MARINA, esperar: 'em multas pendentes' })),
  mobile(tela('08-08', SECOES.s08, 'Minhas compras', 'lista com status', '/my-purchases', 'Abrir /my-purchases em 390x844.', { cliente: MARINA, esperar: 'Hábitos Atômicos' })),
  mobile(tela('08-09', SECOES.s08, 'Minha conta', 'padrão', '/my-account', 'Abrir /my-account em 390x844.', { cliente: MARINA, esperar: (p) => p.getByRole('heading', { name: 'Minha conta' }).waitFor({ timeout: 60_000 }) })),
  mobile(tela('08-10', SECOES.s08, 'Catálogo', 'erro da API com "Tentar novamente"', base, 'GET /books responde 500 em 390x844.', { cliente: CARLOS, cenario: falha('GET /books', 500, 'Erro interno do servidor'), esperar: 'Tentar novamente' })),
  mobile(tela('08-11', SECOES.s08, 'Admin: Dashboard', 'padrão', '/adm', 'Abrir /adm em 390x844 (menu vira botão "Abrir menu").', { esperar: 'Estoque crítico' })),
  mobile(tela('08-12', SECOES.s08, 'Admin: Livros', 'lista', '/adm/books', 'Abrir /adm/books em 390x844.', { esperar: 'Código Limpo' })),

  // ---------------------------------------------------------------- 09 (referências, sem captura própria)
  ...[
    ['09-01', 'Fluxo: explorar e emprestar', 'Ligações em prototipo.json, fluxo "explorar-e-emprestar": 05-01 → 05-05 → 06-04, e 05-01 → 05-06 → 06-04.'],
    ['09-02', 'Fluxo: comprar', 'Ligações em prototipo.json, fluxo "comprar": 05-01 → 05-06 → 06-05 → 05-12; falha em 06-06.'],
    ['09-03', 'Fluxo: reservar e acompanhar', 'Ligações em prototipo.json, fluxo "reservar": 05-08 → 06-03 → 05-10.'],
    ['09-04', 'Fluxo: multa bloqueia empréstimo', 'Ligações em prototipo.json, fluxo "multa": 06-07 → 05-11.'],
    ['09-05', 'Fluxo: back-office', 'Ligações em prototipo.json, fluxo "backoffice": 05-17 → 05-18 … 05-25 e modais da seção 06.'],
  ].map(([id, nome, notas]) => ({ id, secao: SECOES.s09, nome, estado: 'referência (reaproveita as telas 05–08)', rota: '—', viewport: '—', como: 'Montar no Figma ligando os frames existentes; sem captura própria.', notas })),

  // ---------------------------------------------------------------- 10 (somente [X])
  ...['10-01', '10-02', '10-03', '10-04'].map((id) => ({
    id, secao: SECOES.s10, nome: '[X]', estado: '[X]', rota: '[X]', viewport: '[X]', como: '[X]', notas: '[X]',
  })),

  // ---------------------------------------------------------------- 11 (Antes: commit 05271e3; Depois: tela atual)
  // `herda`: rota, cliente, viewport e cenário vêm da tela "Depois"; `esperar`/`depois` são do código antigo.
  ...[
    ['11-01', 'Texto "Disponível"/"Esgotado" do card', '05-02', 'INVENTARIO §4: 3,77:1 e 3,76:1 (falha) → 5,48:1 e 6,47:1.', 'Código Limpo', async (p) => { await waitCanvas(p); }],
    ['11-02', 'Selo "Cancelada"', '05-12', 'INVENTARIO §4: 3,86:1 → 11,87:1.', 'Hábitos Atômicos'],
    ['11-03', 'Selo "Pendente" (multa e venda)', '05-11', 'INVENTARIO §4: 4,51:1 → 6,37:1.', 'Pagamento pendente'],
    ['11-04', 'Botão Comprar (emerald)', '05-06', 'INVENTARIO §4: emerald-600 3,77:1 → emerald-700 5,48:1.', 'Código Limpo'],
    ['11-05', 'Alerta de reajuste global', '06-21', 'INVENTARIO §3 e §4: texto âmbar sobre amber-50 passa a amber-900 (8,75:1).', 'Código Limpo', async (p) => { await botao(p, 'Aplicar desconto').click(); await settle(p, 800); }],
    ['11-06', 'Selos de prazo do empréstimo', '05-09', 'INVENTARIO §2: selo novo "No prazo / Vence em / Atrasado há".', /Dom Casmurro|Duna|Fundação|Código Limpo/],
  ].map(([id, nome, depois, ref, esperar, acao]) => ({
    id, secao: SECOES.s11, nome, estado: `antes (código de 05271e3); depois = ${depois}`, antes: true, herda: depois, esperar, acao,
    como: `Checkout de 05271e3 num worktree temporário, mesma rota, cliente e API simulada da tela ${depois}.`,
    notas: `${ref}${id === '11-01' ? ' No código antigo a home só tinha a vitrine 3D (sem grade de cards com Disponível/Esgotado); o "Antes" é essa home.' : ''} Par: "Antes" = 05271e3; "Depois" = ${depois}.`,
  })),

  // ---------------------------------------------------------------- 12 (handoff)
  ...[
    ['12-01', 'Tokens', 'tokens.json', 'Cores, tipografia, espaçamento, raios, sombras e contraste.'],
    ['12-02', 'Componentes', 'components.md', 'Componentes reais com props, variantes e arquivo-fonte.'],
    ['12-03', 'Ligações do protótipo', 'prototipo.json', 'Ligações de → gatilho → para extraídas do código.'],
    ['12-04', 'Índice das telas', 'manifest.json', 'Uma entrada por tela, com PNG e HTML.'],
  ].map(([id, nome, arq, notas]) => ({
    id, secao: SECOES.s12, nome, estado: 'documento de handoff', rota: '—', viewport: '—',
    como: `Arquivo docs/figma-staging/${arq}.`, notas,
  })),
];

/** Telas "Antes" herdam rota/cliente/viewport/cenário do "Depois" e ganham prep próprio. */
export const SCREENS = RAW.map((s) => {
  if (!s.herda) return s;
  const d = RAW.find((x) => x.id === s.herda);
  const { esperar, acao, herda, ...resto } = s;
  return {
    ...d,
    ...resto,
    tema: d.tema,
    async prep(page) {
      if (esperar instanceof RegExp) await page.getByText(esperar).first().waitFor({ timeout: 60_000 });
      else await aguardaTexto(page, esperar);
      if (acao) await acao(page);
      await settle(page, 300);
    },
  };
});

/** O que foi pedido e o front não tem. Vai para TELAS.md, manifest e PR. */
export const NAO_CAPTURAVEL = [
  { item: 'Drawer do carrinho (vazio e com itens)', motivo: 'Não existe carrinho no front: "Comprar" cria a venda direto (BookDetailPage). Não há rota, estado nem componente.' },
  { item: 'Modal de login', motivo: 'Não há autenticação (INVENTARIO linha 5). A identificação é o seletor "Navegando como" (captura 06-01).' },
  { item: 'Modal de cadastro público', motivo: 'Não há cadastro de cliente. O único cadastro é o modal de usuário do back-office (capturas 06-17 e 06-18).' },
  { item: 'Erros reais de login e cadastro', motivo: 'Sem login. Do cadastro de usuário existe só o erro da API exibido no modal (06-18); campos vazios não têm validação própria.' },
  { item: 'Stepper (componente de passos)', motivo: 'Não existe componente de passos no código (ver "Não existe no front" em components.md).' },
  { item: 'Checkout em 2 passos', motivo: 'Não existe checkout em passos nem Stepper: a compra é uma ação (06-05).' },
  { item: 'Falha de pagamento', motivo: 'Não há pagamento (forma fixa "Portal"). A única falha de compra é o 409 de estoque (06-06).' },
  { item: 'Meus pedidos com modal de cancelar', motivo: 'Minhas compras (05-12) não tem cancelamento; "Cancelar reserva" em Minhas reservas é direto, sem modal. O modal de cancelar existe só no admin (06-11, 06-15).' },
  { item: 'Sessão expirada', motivo: 'Sem sessão nem token: http.ts não trata 401. Não há tela nem estado para forçar.' },
  { item: 'Estado "últimas unidades" no catálogo', motivo: 'O card só distingue Disponível e Esgotado. A contagem baixa aparece no detalhe (05-07) e no admin.' },
];

export const capturaveis = ({ antes = false } = {}) =>
  SCREENS.filter((s) => typeof s.prep === 'function' && Boolean(s.antes) === antes);
