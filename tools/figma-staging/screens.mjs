/**
 * Fonte única das telas do BookWise. TELAS.md, manifest.json e prototipo.json são gerados daqui
 * (node tools/figma-staging/capture.mjs --docs). Para adicionar uma tela, acrescente um objeto em SCREENS.
 *
 * Campos: id, secao, nome, viewport, rota, estado, forcar, notas,
 *   storage  -> localStorage semeado (tema e cliente atual; não há login)
 *   api      -> sobrescreve rotas da API simulada ('hang' | 'abort' | {status,json|text} | função)
 *   init     -> script extra executado antes do app (ex.: desligar WebGL)
 *   run      -> interação no navegador antes da foto
 *   fullPage -> true (padrão) página inteira; false só a janela (modais/overlays)
 *   clip     -> {x,y,width,height} recorte fixo da janela
 *   tema     -> 'claro' | 'escuro' (só informativo; o tema vai em storage)
 */
import { CARLOS, MARINA } from './mock-api.mjs';

export const SECOES = {
  '05': '05 Catálogo/Telas principais',
  '06': '06 Fluxos (auth, checkout/seleção, confirmação, pedidos)',
  '07': '07 Estados e erros',
  '08': '08 Mobile',
  '09': '09 Protótipo (ligações entre telas)',
  '10': '10 Teste de usuário',
  '11': '11 Antes vs. Depois',
  '12': '12 Protótipos/Handoff',
};

const D = 'desktop';
const M = 'mobile';
const cliente = (id, tema = 'light') => ({ 'bookwise-theme': tema, 'bookwise-current-customer-id': String(id) });
const ADM = (tema = 'light') => ({ 'bookwise-theme': tema });
const C = cliente(CARLOS); // Carlos: sem multas, pode emprestar
const MA = cliente(MARINA); // Marina: empréstimos no prazo/vencendo/atrasado e multa pendente
const CE = cliente(CARLOS, 'dark');
const MAE = cliente(MARINA, 'dark');

/* ------------------------------ Helpers de UI ---------------------------- */
const populares = (page) => page.getByRole('heading', { name: 'Populares', exact: true }).waitFor();
/** Canvas WebGL existe e já desenhou os primeiros quadros. */
const canvas = async (page) => {
  await page.waitForSelector('canvas', { timeout: 20_000 });
  await page.waitForTimeout(4000);
};
const catalogo = async (page) => {
  await populares(page);
  await canvas(page);
};
const texto = (t, opts) => (page) => page.getByText(t, opts).first().waitFor();
const pagina = (rota, t, opts) => ({ rota, run: texto(t, opts) });
const semWebgl = `(() => {
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...a) {
    if (/webgl/i.test(type)) return null;
    return orig.call(this, type, ...a);
  };
})();`;
const abrirModalLivro = async (page, nome) => {
  await populares(page);
  await page.getByRole('button', { name: nome }).first().click();
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(3000);
};
const reajuste = async (page) => {
  await page.getByRole('button', { name: 'Aplicar desconto' }).click();
  await page.getByRole('heading', { name: 'Ajustar preços' }).waitFor();
};
const focoTeclado = async (page, locator) => {
  await page.keyboard.press('Shift');
  await locator.focus();
};

const livros = (page) => page.getByText('Código Limpo').first().waitFor();
const lista = (t) => (page) => page.getByText(t).first().waitFor();
const vazioLoans = { 'GET /loans': { json: { content: [], meta: { page: 0, size: 100, totalElements: 0, totalPages: 1 } } } };
const erro500 = { status: 500, json: { message: 'Erro interno do servidor' } };

export const SCREENS = [
  /* ============================ 05 — Telas principais ===================== */
  { id: '05-01', secao: '05', nome: 'catalogo', viewport: D, rota: '/', estado: 'Catálogo do leitor: vitrine 3D, busca, filtros de categoria, Populares e Mais recentes', forcar: 'Cliente Carlos selecionado (localStorage); GET /books e /categories/all simulados', storage: C, run: catalogo, notas: 'A vitrine é WebGL (three.js) renderizada por software; o PNG tem a cena 3D, o HTML a guarda como imagem.' },
  { id: '05-02', secao: '05', nome: 'detalhe-livro-disponivel', viewport: D, rota: '/books/1', estado: 'Detalhe de "Código Limpo": capa, metadados, categorias e ações Reservar/Emprestar/Comprar', forcar: 'Cliente Carlos; GET /books/1', storage: C, run: texto('Código Limpo', { exact: true }) },
  { id: '05-03', secao: '05', nome: 'meus-emprestimos', viewport: D, rota: '/my-loans', estado: 'Meus empréstimos de Marina: no prazo, vencendo, atrasado e devolvido, com selos de prazo', forcar: 'Cliente Marina; GET /loans?userId=2', storage: MA, run: texto('Vence em 2 dia(s)') },
  { id: '05-04', secao: '05', nome: 'minhas-reservas', viewport: D, rota: '/my-reservations', estado: 'Minhas reservas: Ativa, Expirada e Atendida, com "Cancelar reserva"', forcar: 'Cliente Marina', storage: MA, run: texto('Padrões de Projeto') },
  { id: '05-05', secao: '05', nome: 'minhas-multas', viewport: D, rota: '/my-fines', estado: 'Minhas multas: aviso de total pendente, multa pendente com "Pagar multa" e multa paga', forcar: 'Cliente Marina', storage: MA, run: texto(/em multas pendentes/) },
  { id: '05-06', secao: '05', nome: 'minhas-compras', viewport: D, rota: '/my-purchases', estado: 'Minhas compras: Paga, Pendente e Cancelada', forcar: 'Cliente Marina', storage: MA, run: texto('Hábitos Atômicos') },
  { id: '05-07', secao: '05', nome: 'minha-conta', viewport: D, rota: '/my-account', estado: 'Minha conta: cliente selecionado e atalhos', forcar: 'Cliente Marina', storage: MA, run: texto('Minha conta', { exact: true }) },
  { id: '05-08', secao: '05', nome: 'estante-3d-modo-3d', viewport: D, rota: '/shelf-3d', estado: 'Estante 3D (modo 3D) com painel de pipeline de renderização', forcar: 'Cliente Carlos; aguarda o canvas WebGL', storage: C, run: canvas },
  { id: '05-09', secao: '05', nome: 'cover-studio', viewport: D, rota: '/cover-studio', estado: 'Cover Studio: capa, histograma e filtros de imagem', forcar: 'Cliente Carlos; aguarda o canvas', storage: C, run: async (page) => { await page.waitForSelector('canvas'); await page.waitForTimeout(2500); } },
  { id: '05-10', secao: '05', nome: 'adm-dashboard', viewport: D, rota: '/adm', estado: 'Back-office: indicadores, empréstimos por mês, alertas, estoque crítico e rankings', forcar: 'Abrir /adm (sem login); GET /reports/*', storage: ADM(), run: texto('Total de Livros') },
  { id: '05-11', secao: '05', nome: 'adm-livros', viewport: D, rota: '/adm/books', estado: 'Tabela de livros com busca, "Aplicar desconto" e "Novo livro"', forcar: 'Abrir /adm/books', storage: ADM(), run: livros },
  { id: '05-12', secao: '05', nome: 'adm-categorias', viewport: D, rota: '/adm/categories', estado: 'Tabela de categorias', forcar: 'Abrir /adm/categories', storage: ADM(), run: texto('Tecnologia') },
  { id: '05-13', secao: '05', nome: 'adm-emprestimos', viewport: D, rota: '/adm/loans', estado: 'Tabela de empréstimos com selos de status e "Devolver"', forcar: 'Abrir /adm/loans', storage: ADM(), run: texto('Marina Souza') },
  { id: '05-14', secao: '05', nome: 'adm-reservas', viewport: D, rota: '/adm/reservations', estado: 'Tabela de reservas', forcar: 'Abrir /adm/reservations', storage: ADM(), run: texto('Padrões de Projeto') },
  { id: '05-15', secao: '05', nome: 'adm-vendas', viewport: D, rota: '/adm/sales', estado: 'Tabela de vendas', forcar: 'Abrir /adm/sales', storage: ADM(), run: texto('Marina Souza') },
  { id: '05-16', secao: '05', nome: 'adm-multas', viewport: D, rota: '/adm/fines', estado: 'Tabela de multas com "Pagar"', forcar: 'Abrir /adm/fines', storage: ADM(), run: texto('Marina Souza') },
  { id: '05-17', secao: '05', nome: 'adm-usuarios', viewport: D, rota: '/adm/users', estado: 'Tabela de usuários e perfis', forcar: 'Abrir /adm/users', storage: ADM(), run: texto('Marina Souza') },
  { id: '05-18', secao: '05', nome: 'adm-configuracoes-aparencia', viewport: D, rota: '/adm/settings', estado: 'Configurações, aba "Aparência" (escolha de tema)', forcar: 'Abrir /adm/settings', storage: ADM(), run: texto('Escolha como o BookWise deve ser exibido.') },
  { id: '05-19', secao: '05', nome: 'catalogo-tema-escuro', viewport: D, rota: '/', estado: 'Catálogo no tema escuro', forcar: 'localStorage bookwise-theme=dark', tema: 'escuro', storage: CE, run: catalogo },
  { id: '05-20', secao: '05', nome: 'detalhe-livro-tema-escuro', viewport: D, rota: '/books/1', estado: 'Detalhe do livro no tema escuro', forcar: 'bookwise-theme=dark', tema: 'escuro', storage: CE, run: texto('Código Limpo', { exact: true }) },
  { id: '05-21', secao: '05', nome: 'meus-emprestimos-tema-escuro', viewport: D, rota: '/my-loans', estado: 'Meus empréstimos no tema escuro', forcar: 'bookwise-theme=dark; cliente Marina', tema: 'escuro', storage: MAE, run: texto('Vence em 2 dia(s)') },
  { id: '05-22', secao: '05', nome: 'adm-dashboard-tema-escuro', viewport: D, rota: '/adm', estado: 'Dashboard do back-office no tema escuro', forcar: 'bookwise-theme=dark', tema: 'escuro', storage: ADM('dark'), run: texto('Total de Livros') },
  { id: '05-23', secao: '05', nome: 'adm-livros-tema-escuro', viewport: D, rota: '/adm/books', estado: 'Tabela de livros no tema escuro', forcar: 'bookwise-theme=dark', tema: 'escuro', storage: ADM('dark'), run: livros },
  { id: '05-24', secao: '05', nome: 'adm-configuracoes-tema-escuro', viewport: D, rota: '/adm/settings', estado: 'Configurações no tema escuro', forcar: 'bookwise-theme=dark', tema: 'escuro', storage: ADM('dark'), run: texto('Escolha como o BookWise deve ser exibido.') },

  /* ============================ 06 — Fluxos =============================== */
  { id: '06-01', secao: '06', nome: 'catalogo-busca-e-filtro-ativos', viewport: D, rota: '/', estado: 'Busca "machado" + chip "Romance" ativo (aria-pressed)', forcar: 'Digitar no campo de busca e clicar no chip de categoria', storage: C, run: async (page) => {
      await populares(page);
      await page.getByLabel('Buscar por título, autor ou ISBN').fill('machado');
      await page.getByRole('button', { name: 'Romance' }).click();
      await page.waitForTimeout(1500);
      await canvas(page);
    } },
  { id: '06-02', secao: '06', nome: 'modal-experiencia-do-livro', viewport: D, rota: '/', estado: 'Modal "Exploração do livro" com o livro 3D (capa fechada) e painel de dados e ações', forcar: 'Clicar no card "Domain-Driven Design" e esperar 8 s a cena assentar', notas: 'A capa aberta (clique no canvas) anima continuamente e não gera captura idêntica entre rodadas; por isso não foi capturada.', fullPage: false, storage: C, run: async (page) => {
      await abrirModalLivro(page, /Domain-Driven Design/);
      await page.waitForTimeout(8000);
    } },
  { id: '06-03', secao: '06', nome: 'detalhe-emprestimo-sucesso', viewport: D, rota: '/books/1', estado: 'Faixa de sucesso "Empréstimo realizado com sucesso."', forcar: 'Clicar "Emprestar"', storage: C, run: async (page) => {
      await page.getByRole('button', { name: 'Emprestar' }).click();
      await page.getByText('Empréstimo realizado com sucesso.').waitFor();
    } },
  { id: '06-04', secao: '06', nome: 'detalhe-reserva-sucesso', viewport: D, rota: '/books/1', estado: 'Faixa de sucesso "Reserva realizada com sucesso."', forcar: 'Clicar "Reservar"', storage: C, run: async (page) => {
      await page.getByRole('button', { name: 'Reservar' }).click();
      await page.getByText('Reserva realizada com sucesso.').waitFor();
    } },
  { id: '06-05', secao: '06', nome: 'detalhe-compra-sucesso', viewport: D, rota: '/books/1', estado: 'Faixa de sucesso "Compra realizada com sucesso."', forcar: 'Clicar "Comprar"', storage: C, run: async (page) => {
      await page.getByRole('button', { name: 'Comprar' }).click();
      await page.getByText('Compra realizada com sucesso.').waitFor();
    } },
  { id: '06-06', secao: '06', nome: 'seletor-de-cliente', viewport: D, rota: '/', estado: 'Seletor "Navegando como…" do header com as opções visíveis', forcar: 'Opções exibidas com size=4 só na captura (a lista nativa não aparece em screenshot); PNG recortado no canto do header', notas: 'Não há login: o seletor troca o cliente atual.', clip: { x: 700, y: 0, width: 740, height: 260 }, fullPage: false, storage: C, run: async (page) => {
      await page.getByLabel('Navegando como').waitFor();
      await page.getByLabel('Navegando como').evaluate((el) => { el.size = 4; el.style.position = 'relative'; el.style.zIndex = '40'; el.style.borderRadius = '12px'; });
      await page.waitForTimeout(500);
    } },
  { id: '06-07', secao: '06', nome: 'estante-3d-modo-2d', viewport: D, rota: '/shelf-3d', estado: 'Estante em elevação 2D (Canvas 2D)', forcar: 'Clicar "2D" no seletor Dimensão', storage: C, run: async (page) => {
      await page.getByRole('button', { name: '2D', exact: true }).click();
      await page.waitForSelector('canvas');
      await page.waitForTimeout(1500);
    } },
  { id: '06-08', secao: '06', nome: 'estante-3d-modo-1d', viewport: D, rota: '/shelf-3d', estado: 'Estante como sinal de varredura (1D)', forcar: 'Clicar "1D" no seletor Dimensão', storage: C, run: async (page) => {
      await page.getByRole('button', { name: '1D', exact: true }).click();
      await page.waitForSelector('canvas');
      await page.waitForTimeout(1500);
    } },
  { id: '06-09', secao: '06', nome: 'minhas-reservas-cancelada', viewport: D, rota: '/my-reservations', estado: 'Reserva ativa cancelada: selo muda para "Cancelada"', forcar: 'Clicar "Cancelar reserva" (POST /reservations/301/cancel)', storage: MA, run: async (page) => {
      await page.getByText('Padrões de Projeto').first().waitFor();
      await page.getByRole('button', { name: 'Cancelar reserva' }).first().click();
      await page.getByText('Cancelada').first().waitFor();
    } },
  { id: '06-10', secao: '06', nome: 'minhas-multas-paga', viewport: D, rota: '/my-fines', estado: 'Após "Pagar multa": a multa passa para Paga', forcar: 'Clicar "Pagar multa" (POST /fines/201/pay)', storage: MA, run: async (page) => {
      await page.getByText(/em multas pendentes/).waitFor();
      await page.getByRole('button', { name: 'Pagar multa' }).first().click();
      await page.getByText('Paga').first().waitFor();
    } },
  { id: '06-11', secao: '06', nome: 'adm-novo-livro-modal', viewport: D, rota: '/adm/books', estado: 'Modal "Novo livro" vazio', forcar: 'Clicar "Novo livro"', fullPage: false, storage: ADM(), run: async (page) => {
      await livros(page);
      await page.getByRole('button', { name: 'Novo livro' }).click();
      await page.getByRole('heading', { name: 'Novo livro' }).waitFor();
    } },
  { id: '06-12', secao: '06', nome: 'adm-reajuste-com-filtro', viewport: D, rota: '/adm/books', estado: 'Modal "Ajustar preços" com escopo Categoria, trecho do título e prévia', forcar: 'Aplicar desconto → Aplicar em Categoria "Tecnologia" + trecho "o"', fullPage: false, storage: ADM(), run: async (page) => {
      await livros(page);
      await reajuste(page);
      await page.getByLabel('Aplicar em').selectOption('CATEGORY');
      await page.locator('form select').nth(2).selectOption({ label: 'Tecnologia' });
      await page.getByLabel('Trecho do título (opcional)').fill('o');
      await page.getByText(/Prévia: \d+ livro/).waitFor();
    } },
  { id: '06-13', secao: '06', nome: 'adm-reajuste-sem-filtro-alerta-global', viewport: D, rota: '/adm/books', estado: 'Modal de reajuste sem filtro: alerta âmbar "afeta TODO o acervo"', forcar: 'Aplicar desconto (escopo padrão: todo o acervo)', fullPage: false, storage: ADM(), run: async (page) => {
      await livros(page);
      await reajuste(page);
      await page.getByText(/sem filtro, o reajuste afeta TODO o acervo/).waitFor();
    } },
  { id: '06-14', secao: '06', nome: 'adm-confirmar-remocao-livro', viewport: D, rota: '/adm/books', estado: 'Diálogo de confirmação "Remover …?"', forcar: 'Clicar no ícone Remover da primeira linha', fullPage: false, storage: ADM(), run: async (page) => {
      await livros(page);
      await page.getByTitle('Remover').first().click();
      await page.getByRole('dialog').waitFor();
    } },
  { id: '06-15', secao: '06', nome: 'adm-confirmar-devolucao', viewport: D, rota: '/adm/loans', estado: 'Diálogo "O estoque dos itens físicos será restaurado."', forcar: 'Clicar "Devolver" em um empréstimo ativo', fullPage: false, storage: ADM(), run: async (page) => {
      await page.getByText('Marina Souza').first().waitFor();
      await page.getByTitle('Registrar devolução').first().click();
      await page.getByRole('dialog').waitFor();
    } },
  { id: '06-16', secao: '06', nome: 'adm-novo-emprestimo-modal', viewport: D, rota: '/adm/loans', estado: 'Modal "Novo empréstimo"', forcar: 'Clicar "Novo empréstimo"', fullPage: false, storage: ADM(), run: async (page) => {
      await page.getByText('Marina Souza').first().waitFor();
      await page.getByRole('button', { name: 'Novo empréstimo' }).click();
      await page.getByRole('heading', { name: 'Novo empréstimo' }).waitFor();
    } },

  /* ============================ 07 — Estados e erros ====================== */
  { id: '07-01', secao: '07', nome: 'catalogo-carregando', viewport: D, rota: '/', estado: 'Skeleton do catálogo', forcar: 'GET /books nunca responde ("hang")', storage: C, api: { 'GET /books': 'hang' }, run: (page) => page.getByRole('status', { name: 'Carregando catálogo' }).waitFor() },
  { id: '07-02', secao: '07', nome: 'catalogo-erro-api', viewport: D, rota: '/', estado: 'Erro da API com "Tentar novamente"', forcar: 'GET /books responde 500', storage: C, api: { 'GET /books': erro500 }, run: (page) => page.getByRole('button', { name: 'Tentar novamente' }).waitFor() },
  { id: '07-03', secao: '07', nome: 'catalogo-sem-resultados', viewport: D, rota: '/', estado: '"Nenhum livro encontrado." depois de buscar "zzzz"', forcar: 'Digitar zzzz na busca', storage: C, run: async (page) => {
      await page.getByLabel('Buscar por título, autor ou ISBN').fill('zzzz');
      await page.getByText('Nenhum livro encontrado.').waitFor();
    } },
  { id: '07-04', secao: '07', nome: 'catalogo-sem-livros', viewport: D, rota: '/', estado: 'Acervo vazio: "Nenhum livro encontrado." e vitrine "Nenhum livro no acervo para montar a estante."', forcar: 'GET /books devolve lista vazia', storage: C, api: { 'GET /books': { json: { content: [], meta: { page: 0, size: 8, totalElements: 0, totalPages: 1 } } } }, run: texto('Nenhum livro encontrado.') },
  { id: '07-05', secao: '07', nome: 'catalogo-webgl-indisponivel', viewport: D, rota: '/', estado: 'Vitrine sem WebGL: texto "Este navegador não expõe um contexto WebGL…"', forcar: 'Script de captura faz getContext("webgl") devolver null (estado real do app sem WebGL)', storage: C, init: semWebgl, run: async (page) => { await populares(page); await page.getByText(/não expõe um contexto WebGL/).first().waitFor(); } },
  { id: '07-06', secao: '07', nome: 'detalhe-esgotado', viewport: D, rota: '/books/3', estado: 'Livro esgotado: Emprestar/Comprar desabilitados com motivo; Reservar habilitado', forcar: 'GET /books/3 (estoque 0)', storage: C, run: texto('Esgotado') },
  { id: '07-07', secao: '07', nome: 'detalhe-bloqueio-por-multa', viewport: D, rota: '/books/1', estado: '"Emprestar bloqueado: você tem multa pendente." com link "Ver minhas multas"', forcar: 'Cliente Marina (multa pendente)', storage: MA, run: texto('Emprestar bloqueado: você tem multa pendente.') },
  { id: '07-08', secao: '07', nome: 'detalhe-livro-nao-encontrado', viewport: D, rota: '/books/999', estado: '404: "Livro não encontrado" com "Voltar ao catálogo"', forcar: 'GET /books/999 responde 404', storage: C, run: (page) => page.getByRole('heading', { name: 'Livro não encontrado' }).waitFor() },
  { id: '07-09', secao: '07', nome: 'detalhe-emprestimo-limite-atingido', viewport: D, rota: '/books/1', estado: 'Erro 409 traduzido: "Você atingiu o limite de empréstimos em aberto…"', forcar: 'POST /loans responde 409 com "maximo de emprestimos"', storage: C, api: { 'POST /loans': { status: 409, json: { message: 'Limite maximo de emprestimos em aberto atingido' } } }, run: async (page) => {
      await page.getByRole('button', { name: 'Emprestar' }).click();
      await page.getByText('Você atingiu o limite de empréstimos em aberto.').first().waitFor();
    } },
  { id: '07-10', secao: '07', nome: 'meus-emprestimos-sem-cliente', viewport: D, rota: '/my-loans', estado: '"Selecione um cliente no cabeçalho para visualizar seus dados."', forcar: 'Nenhum cliente em localStorage', storage: { 'bookwise-theme': 'light' }, run: texto(/Selecione um cliente no cabeçalho/) },
  { id: '07-11', secao: '07', nome: 'meus-emprestimos-carregando', viewport: D, rota: '/my-loans', estado: 'Skeleton da lista', forcar: 'GET /loans nunca responde', storage: MA, api: { 'GET /loans': 'hang' }, run: (page) => page.getByRole('status', { name: 'Carregando' }).waitFor() },
  { id: '07-12', secao: '07', nome: 'meus-emprestimos-erro', viewport: D, rota: '/my-loans', estado: '"Não foi possível carregar seus empréstimos." com "Tentar novamente"', forcar: 'GET /loans responde 500', storage: MA, api: { 'GET /loans': erro500 }, run: (page) => page.getByRole('button', { name: 'Tentar novamente' }).waitFor() },
  { id: '07-13', secao: '07', nome: 'meus-emprestimos-vazio', viewport: D, rota: '/my-loans', estado: '"Você ainda não possui empréstimos."', forcar: 'GET /loans devolve lista vazia', storage: C, api: vazioLoans, run: texto('Você ainda não possui empréstimos.') },
  { id: '07-14', secao: '07', nome: 'minhas-multas-vazio', viewport: D, rota: '/my-fines', estado: '"Você não possui multas."', forcar: 'Cliente Carlos (sem multas)', storage: C, run: texto('Você não possui multas.') },
  { id: '07-15', secao: '07', nome: 'estante-3d-instrucao-vazia', viewport: D, rota: '/shelf-3d', estado: 'Painel lateral sem livro selecionado: "Clique em um livro da estante…"', forcar: 'Abrir /shelf-3d sem clicar em nada', storage: C, run: async (page) => { await page.getByText('Clique em um livro da estante para ver os dados vindos da API.').waitFor(); await canvas(page); } },
  { id: '07-16', secao: '07', nome: 'estante-3d-sem-livros', viewport: D, rota: '/shelf-3d', estado: '"Nenhum livro no acervo para montar a estante."', forcar: 'GET /books devolve lista vazia', storage: C, api: { 'GET /books': { json: { content: [], meta: { page: 0, size: 60, totalElements: 0, totalPages: 1 } } } }, run: texto(/Nenhum livro no acervo/) },
  { id: '07-17', secao: '07', nome: 'adm-dashboard-carregando', viewport: D, rota: '/adm', estado: 'Skeleton do painel', forcar: 'GET /reports/summary nunca responde', storage: ADM(), api: { 'GET /reports/summary': 'hang' }, run: (page) => page.getByRole('status', { name: 'Carregando painel' }).waitFor() },
  { id: '07-18', secao: '07', nome: 'adm-dashboard-erro', viewport: D, rota: '/adm', estado: '"Não foi possível carregar o painel." com "Tentar novamente"', forcar: 'GET /reports/summary responde 500', storage: ADM(), api: { 'GET /reports/summary': erro500 }, run: (page) => page.getByRole('button', { name: 'Tentar novamente' }).waitFor() },
  { id: '07-19', secao: '07', nome: 'adm-livros-carregando', viewport: D, rota: '/adm/books', estado: 'Tabela com texto "Carregando..."', forcar: 'GET /books nunca responde', storage: ADM(), api: { 'GET /books': 'hang' }, run: texto('Carregando...') },
  { id: '07-20', secao: '07', nome: 'adm-livros-erro', viewport: D, rota: '/adm/books', estado: 'Erro de carga com "Tentar novamente"', forcar: 'GET /books responde 500', storage: ADM(), api: { 'GET /books': erro500 }, run: (page) => page.getByRole('button', { name: 'Tentar novamente' }).waitFor() },
  { id: '07-21', secao: '07', nome: 'adm-livros-vazio', viewport: D, rota: '/adm/books', estado: '"Nenhum livro encontrado."', forcar: 'GET /books devolve lista vazia', storage: ADM(), api: { 'GET /books': { json: { content: [], meta: { page: 0, size: 20, totalElements: 0, totalPages: 1 } } } }, run: texto('Nenhum livro encontrado.') },
  { id: '07-22', secao: '07', nome: 'adm-editar-livro-validacao', viewport: D, rota: '/adm/books', estado: 'Modal "Editar livro" com "Informe o título."', forcar: 'Editar o primeiro livro, apagar o título e Salvar', fullPage: false, storage: ADM(), run: async (page) => {
      await livros(page);
      await page.getByTitle('Editar').first().click();
      await page.getByLabel('Título').fill('');
      await page.getByRole('button', { name: 'Salvar' }).click();
      await page.getByText('Informe o título.').waitFor();
    } },
  { id: '07-23', secao: '07', nome: 'adm-reajuste-percentual-invalido', viewport: D, rota: '/adm/books', estado: 'Erro inline "Informe um percentual entre 0,01% e 90%."', forcar: 'Aplicar desconto e digitar 95', fullPage: false, storage: ADM(), run: async (page) => {
      await livros(page);
      await reajuste(page);
      await page.getByLabel('Percentual (%)').fill('95');
      await page.getByText('Informe um percentual entre 0,01% e 90%.').first().waitFor();
    } },
  { id: '07-24', secao: '07', nome: 'card-livro-hover', viewport: D, rota: '/', estado: 'Card de livro com hover (sobe 4px e ganha sombra)', forcar: 'Mouse parado sobre o primeiro card de "Mais recentes"', fullPage: false, storage: C, run: async (page) => {
      await populares(page);
      const card = page.getByRole('heading', { name: 'Mais recentes' });
      await card.scrollIntoViewIfNeeded();
      await page.locator('section', { has: card }).getByRole('button').nth(1).hover();
      await page.waitForTimeout(300);
    } },
  { id: '07-25', secao: '07', nome: 'botao-reservar-foco-teclado', viewport: D, rota: '/books/1', estado: 'Botão com anel de foco (navegação por teclado)', forcar: 'Foco por teclado em "Reservar"', fullPage: false, storage: C, run: async (page) => {
      await page.getByRole('button', { name: 'Reservar' }).waitFor();
      await focoTeclado(page, page.getByRole('button', { name: 'Reservar' }));
    } },

  /* ============================ 08 — Mobile (390x844) ===================== */
  { id: '08-01', secao: '08', nome: 'catalogo-mobile', viewport: M, rota: '/', estado: 'Catálogo no celular', forcar: 'Viewport 390x844; cliente Carlos', storage: C, run: catalogo },
  { id: '08-02', secao: '08', nome: 'catalogo-tema-escuro-mobile', viewport: M, rota: '/', estado: 'Catálogo no celular, tema escuro', forcar: 'bookwise-theme=dark', tema: 'escuro', storage: CE, run: catalogo },
  { id: '08-03', secao: '08', nome: 'catalogo-erro-mobile', viewport: M, rota: '/', estado: 'Erro da API no celular', forcar: 'GET /books responde 500', storage: C, api: { 'GET /books': erro500 }, run: (page) => page.getByRole('button', { name: 'Tentar novamente' }).waitFor() },
  { id: '08-04', secao: '08', nome: 'catalogo-sem-resultados-mobile', viewport: M, rota: '/', estado: 'Busca sem resultado no celular', forcar: 'Digitar zzzz', storage: C, run: async (page) => {
      await page.getByLabel('Buscar por título, autor ou ISBN').fill('zzzz');
      await page.getByText('Nenhum livro encontrado.').waitFor();
    } },
  { id: '08-05', secao: '08', nome: 'detalhe-livro-mobile', viewport: M, rota: '/books/1', estado: 'Detalhe do livro no celular', forcar: 'GET /books/1', storage: C, run: texto('Código Limpo', { exact: true }) },
  { id: '08-06', secao: '08', nome: 'detalhe-bloqueio-por-multa-mobile', viewport: M, rota: '/books/1', estado: 'Bloqueio por multa no celular', forcar: 'Cliente Marina', storage: MA, run: texto('Emprestar bloqueado: você tem multa pendente.') },
  { id: '08-07', secao: '08', nome: 'meus-emprestimos-mobile', viewport: M, rota: '/my-loans', estado: 'Meus empréstimos no celular', forcar: 'Cliente Marina', storage: MA, run: texto('Vence em 2 dia(s)') },
  { id: '08-08', secao: '08', nome: 'minhas-multas-mobile', viewport: M, rota: '/my-fines', estado: 'Minhas multas no celular', forcar: 'Cliente Marina', storage: MA, run: texto(/em multas pendentes/) },
  { id: '08-09', secao: '08', nome: 'adm-dashboard-mobile', viewport: M, rota: '/adm', estado: 'Dashboard do back-office no celular', forcar: 'Abrir /adm', storage: ADM(), run: texto('Total de Livros') },
  { id: '08-10', secao: '08', nome: 'adm-menu-aberto-mobile', viewport: M, rota: '/adm', estado: 'Menu lateral do back-office aberto no celular', forcar: 'Tocar em "Abrir menu"', fullPage: false, storage: ADM(), run: async (page) => {
      await page.getByText('Total de Livros').waitFor();
      await page.getByLabel('Abrir menu').click();
      await page.waitForTimeout(400);
    } },
  { id: '08-11', secao: '08', nome: 'adm-livros-mobile', viewport: M, rota: '/adm/books', estado: 'Tabela de livros no celular', forcar: 'Abrir /adm/books', storage: ADM(), run: livros },

  /* ============================ 11 — Antes vs. Depois ===================== */
  /* "Antes" = main em 05271e3 (definição de docs/ux/AUDITORIA.md), compilado em um worktree temporário e
     capturado com a mesma API simulada. "Depois" = as telas indicadas em `par`. */
  { id: '11-01', secao: '11', nome: 'antes-catalogo', viewport: D, rota: '/', antes: true, par: '05-01', estado: 'ANTES: catálogo em 05271e3', forcar: 'Checkout de 05271e3; cliente Carlos', storage: C, run: async (page) => { await page.getByText('Código Limpo').first().waitFor(); await page.waitForTimeout(5000); } },
  { id: '11-02', secao: '11', nome: 'antes-detalhe-livro', viewport: D, rota: '/books/1', antes: true, par: '05-02', estado: 'ANTES: detalhe do livro em 05271e3', forcar: 'Checkout de 05271e3; cliente Carlos', storage: C, run: texto('Código Limpo') },
  { id: '11-03', secao: '11', nome: 'antes-meus-emprestimos', viewport: D, rota: '/my-loans', antes: true, par: '05-03', estado: 'ANTES: meus empréstimos em 05271e3', forcar: 'Checkout de 05271e3; cliente Marina', storage: MA, run: (page) => page.getByText(/Dom Casmurro|Duna|Fundação|Código Limpo/).first().waitFor() },
  { id: '11-04', secao: '11', nome: 'antes-minhas-multas', viewport: D, rota: '/my-fines', antes: true, par: '05-05', estado: 'ANTES: minhas multas em 05271e3', forcar: 'Checkout de 05271e3; cliente Marina', storage: MA, run: (page) => page.getByText(/multa/i).first().waitFor() },
  { id: '11-05', secao: '11', nome: 'antes-adm-dashboard', viewport: D, rota: '/adm', antes: true, par: '05-10', estado: 'ANTES: dashboard em 05271e3', forcar: 'Checkout de 05271e3', storage: ADM(), run: texto('Total de Livros') },
  { id: '11-06', secao: '11', nome: 'antes-adm-livros-reajuste', viewport: D, rota: '/adm/books', antes: true, par: '06-13', estado: 'ANTES: modal de reajuste de preços em 05271e3', forcar: 'Checkout de 05271e3; Aplicar desconto', fullPage: false, storage: ADM(), run: async (page) => { await livros(page); await page.getByRole('button', { name: /desconto|reajust|Ajustar/i }).first().click(); await page.waitForTimeout(800); } },
];

/* --------------------------------- Protótipo (seção 09) ------------------ */
/** Ligações reais, de docs/ux/INVENTARIO.md §7 e do código (Link, navigate, modais). */
export const LIGACOES = [
  { de: '05-01', gatilho: 'Clicar no card de um livro (abre a experiência do livro, sem mudar de rota)', para: '06-02' },
  { de: '06-02', gatilho: 'Fechar ou Esc', para: '05-01' },
  { de: '05-01', gatilho: 'Digitar na busca e/ou clicar no chip de categoria', para: '06-01' },
  { de: '05-01', gatilho: 'Busca sem resultado', para: '07-03' },
  { de: '05-01', gatilho: 'Trocar o cliente no seletor "Navegando como…"', para: '06-06' },
  { de: '05-01', gatilho: 'Sidebar: ícone Empréstimos', para: '05-03' },
  { de: '05-01', gatilho: 'Sidebar: ícone Reservas', para: '05-04' },
  { de: '05-01', gatilho: 'Sidebar: ícone Compras', para: '05-06' },
  { de: '05-01', gatilho: 'Sidebar: ícone Multas', para: '05-05' },
  { de: '05-01', gatilho: 'Sidebar: ícone Estante 3D', para: '05-08' },
  { de: '05-01', gatilho: 'Sidebar: ícone Cover Studio', para: '05-09' },
  { de: '05-01', gatilho: 'Avatar ou link "Minha conta"', para: '05-07' },
  { de: '05-07', gatilho: 'Link "Meus empréstimos"', para: '05-03' },
  { de: '05-07', gatilho: 'Link "Minhas reservas"', para: '05-04' },
  { de: '05-07', gatilho: 'Link "Minhas compras"', para: '05-06' },
  { de: '05-08', gatilho: 'Botão "2D" no seletor Dimensão', para: '06-07' },
  { de: '05-08', gatilho: 'Botão "1D" no seletor Dimensão', para: '06-08' },
  { de: '05-08', gatilho: 'Breadcrumb "Catálogo"', para: '05-01' },
  { de: '05-09', gatilho: 'Breadcrumb "Catálogo"', para: '05-01' },
  { de: '05-02', gatilho: 'Clicar "Emprestar"', para: '06-03' },
  { de: '05-02', gatilho: 'Clicar "Reservar"', para: '06-04' },
  { de: '05-02', gatilho: 'Clicar "Comprar"', para: '06-05' },
  { de: '05-02', gatilho: 'Emprestar com o limite de empréstimos atingido (409)', para: '07-09' },
  { de: '05-02', gatilho: 'Abrir um livro sem estoque', para: '07-06' },
  { de: '07-07', gatilho: 'Link "Ver minhas multas"', para: '05-05' },
  { de: '07-08', gatilho: 'Link "Voltar ao catálogo"', para: '05-01' },
  { de: '05-04', gatilho: 'Clicar "Cancelar reserva"', para: '06-09' },
  { de: '05-05', gatilho: 'Clicar "Pagar multa"', para: '06-10' },
  { de: '05-03', gatilho: 'GET /loans falha', para: '07-12' },
  { de: '05-10', gatilho: 'Sidebar do back-office: Livros', para: '05-11' },
  { de: '05-10', gatilho: 'Sidebar do back-office: Categorias', para: '05-12' },
  { de: '05-10', gatilho: 'Sidebar do back-office: Empréstimos', para: '05-13' },
  { de: '05-10', gatilho: 'Sidebar do back-office: Reservas', para: '05-14' },
  { de: '05-10', gatilho: 'Sidebar do back-office: Vendas', para: '05-15' },
  { de: '05-10', gatilho: 'Sidebar do back-office: Multas', para: '05-16' },
  { de: '05-10', gatilho: 'Sidebar do back-office: Usuários', para: '05-17' },
  { de: '05-10', gatilho: 'Sidebar do back-office: Configurações', para: '05-18' },
  { de: '05-11', gatilho: 'Clicar "Novo livro"', para: '06-11' },
  { de: '05-11', gatilho: 'Clicar "Aplicar desconto" ou o ícone "Ajustar preço"', para: '06-13' },
  { de: '06-13', gatilho: 'Escolher escopo Categoria/Livro e filtros', para: '06-12' },
  { de: '06-13', gatilho: 'Digitar percentual fora de 0,01–90', para: '07-23' },
  { de: '05-11', gatilho: 'Clicar no ícone Remover', para: '06-14' },
  { de: '05-11', gatilho: 'Clicar no ícone Editar e apagar o título', para: '07-22' },
  { de: '05-13', gatilho: 'Clicar "Devolver"', para: '06-15' },
  { de: '05-13', gatilho: 'Clicar "Novo empréstimo"', para: '06-16' },
  { de: '05-10', gatilho: 'Relatório falha (500)', para: '07-18' },
  { de: '05-18', gatilho: 'Escolher "Sempre o tema escuro"', para: '05-24' },
];

/* --------------------------------- Teste de usuário (seção 10) ----------- */
/** Não existe roteiro/resultados de teste de usuário no repositório: tudo fica [X]. */
export const TESTE_USUARIO = [
  { tarefa: '[X]', telas: [], taxaConclusao: '[X]', tempo: '[X]', erros: '[X]', clareza: '[X]' },
];

/* --------------------------------- Metadados do projeto ------------------ */
export const PROJETO = {
  titulo: 'BookWise',
  fonte: 'frontend/ (React + Vite + Tailwind); docs/ux/INVENTARIO.md; docs/ux/AUDITORIA.md',
  testeUsuario:
    'O repositório não tem roteiro nem resultados de teste de usuário (nenhum documento em docs/ trata do assunto). ' +
    'A seção 10 fica reservada: tarefas e métricas permanecem **[X]** até existirem.',
  antesDepois: {
    situacao:
      'O "Antes" é a `main` em 05271e3 (definição de `docs/ux/AUDITORIA.md`), compilada em um worktree temporário e capturada com a mesma API simulada. O "Depois" é a versão atual. ' +
      'Cada par aponta a tela "Depois" correspondente das seções 05 a 07. A lista completa de mudanças e as razões de contraste antes/depois estão em `docs/ux/AUDITORIA.md` e `docs/ux/INVENTARIO.md`.',
    tabela: [],
  },
};
