import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
import { CARLOS, MARINA, mockApi, type Scenario } from './mockApi';

const OUT = path.resolve(process.cwd(), '../docs/ux/prints');

interface OpenOptions {
  customer?: number;
  theme?: 'light' | 'dark';
  scenario?: Scenario;
}

/** Instala a API simulada, fixa tema/cliente e abre a rota. */
async function open(page: Page, url: string, options: OpenOptions = {}) {
  const { customer, theme = 'light', scenario } = options;
  await mockApi(page, scenario);
  await page.addInitScript(
    ([themeValue, customerId]) => {
      localStorage.setItem('bookwise-theme', themeValue as string);
      if (customerId) localStorage.setItem('bookwise-current-customer-id', String(customerId));
    },
    [theme, customer ?? null],
  );
  await page.goto(url);
}

async function shot(page: Page, name: string, fullPage = true) {
  // Deixa transicoes e imagens terminarem antes de capturar.
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
}

/** Espera o canvas WebGL existir e ter tempo de desenhar os primeiros quadros. */
async function waitCanvas(page: Page) {
  await page.waitForSelector('canvas', { timeout: 20_000 });
  await page.waitForTimeout(4000);
}

const MOBILE = { width: 390, height: 844 };

// ---------------------------------------------------------------- Portal do leitor

test('01-catalogo', async ({ page }) => {
  await open(page, '/', { customer: CARLOS });
  await expect(page.getByRole('heading', { name: 'Populares', exact: true })).toBeVisible();
  await waitCanvas(page);
  await shot(page, '01-catalogo');
});

test('01-catalogo-mobile', async ({ page }) => {
  await page.setViewportSize(MOBILE);
  await open(page, '/', { customer: CARLOS });
  await expect(page.getByRole('heading', { name: 'Populares', exact: true })).toBeVisible();
  await waitCanvas(page);
  await shot(page, '01-catalogo-mobile');
});

test('01-catalogo-dark', async ({ page }) => {
  await open(page, '/', { customer: CARLOS, theme: 'dark' });
  await expect(page.getByRole('heading', { name: 'Populares', exact: true })).toBeVisible();
  await waitCanvas(page);
  await shot(page, '01-catalogo-dark');
});

test('02-catalogo-skeleton', async ({ page }) => {
  let release: () => void = () => undefined;
  const booksDelay = new Promise<void>((resolve) => (release = resolve));
  await open(page, '/', { customer: CARLOS, scenario: { booksDelay } });
  await expect(page.getByRole('status', { name: 'Carregando catálogo' })).toBeVisible();
  await shot(page, '02-catalogo-skeleton');
  release();
});

test('03-catalogo-filtros-ativos', async ({ page }) => {
  await open(page, '/', { customer: CARLOS });
  await expect(page.getByRole('heading', { name: 'Populares', exact: true })).toBeVisible();
  await page.getByLabel('Buscar por título, autor ou ISBN').fill('machado');
  await page.getByRole('button', { name: 'Romance' }).click();
  await expect(page.getByRole('button', { name: 'Romance' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.waitForTimeout(1500); // debounce da busca (400 ms) + resposta
  await waitCanvas(page);
  await shot(page, '03-catalogo-filtros-ativos');
});

test('04-catalogo-vazio-busca', async ({ page }) => {
  await open(page, '/', { customer: CARLOS });
  await page.getByLabel('Buscar por título, autor ou ISBN').fill('zzzz');
  await expect(page.getByText('Nenhum livro encontrado.')).toBeVisible();
  await shot(page, '04-catalogo-vazio-busca');
});

test('05-detalhe-disponivel', async ({ page }) => {
  await open(page, '/books/1', { customer: CARLOS });
  await expect(page.getByRole('heading', { name: 'Código Limpo' })).toBeVisible();
  await shot(page, '05-detalhe-disponivel');
});

test('05-detalhe-disponivel-mobile', async ({ page }) => {
  await page.setViewportSize(MOBILE);
  await open(page, '/books/1', { customer: CARLOS });
  await expect(page.getByRole('heading', { name: 'Código Limpo' })).toBeVisible();
  await shot(page, '05-detalhe-disponivel-mobile');
});

test('06-detalhe-esgotado', async ({ page }) => {
  await open(page, '/books/3', { customer: CARLOS });
  await expect(page.getByText('Esgotado')).toBeVisible();
  await shot(page, '06-detalhe-esgotado');
});

test('07-detalhe-bloqueio-multa', async ({ page }) => {
  await open(page, '/books/1', { customer: MARINA });
  await expect(page.getByText('Emprestar bloqueado: você tem multa pendente.')).toBeVisible();
  await shot(page, '07-detalhe-bloqueio-multa');
});

test('08-detalhe-404', async ({ page }) => {
  await open(page, '/books/999', { customer: CARLOS });
  await expect(page.getByRole('heading', { name: 'Livro não encontrado' })).toBeVisible();
  await shot(page, '08-detalhe-404');
});

test('09-reservar-modal', async ({ page }) => {
  await open(page, '/', { customer: CARLOS });
  await expect(page.getByRole('heading', { name: 'Populares', exact: true })).toBeVisible();
  // O card da vitrine abre a "experiencia do livro" (modal com Emprestar/Reservar/Comprar).
  await page
    .getByRole('button', { name: /Domain-Driven Design/ })
    .first()
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(3000);
  // A capa 3D abre o painel de dados ao ser clicada.
  await dialog.locator('canvas').click({ position: { x: 560, y: 360 } });
  await page.waitForTimeout(1500);
  await shot(page, '09-reservar-modal', false);
});

test('10-emprestimo-sucesso', async ({ page }) => {
  await open(page, '/books/1', { customer: CARLOS });
  await page.getByRole('button', { name: 'Emprestar' }).click();
  await expect(page.getByText('Empréstimo realizado com sucesso.')).toBeVisible();
  await shot(page, '10-emprestimo-sucesso');
});

test('11-meus-emprestimos', async ({ page }) => {
  await open(page, '/my-loans', { customer: MARINA });
  await expect(page.getByText('Vence em 2 dia(s)')).toBeVisible();
  await shot(page, '11-meus-emprestimos');
});

test('11-meus-emprestimos-mobile', async ({ page }) => {
  await page.setViewportSize(MOBILE);
  await open(page, '/my-loans', { customer: MARINA });
  await expect(page.getByText('Vence em 2 dia(s)')).toBeVisible();
  await shot(page, '11-meus-emprestimos-mobile');
});

test('12-minhas-reservas', async ({ page }) => {
  await open(page, '/my-reservations', { customer: MARINA });
  await expect(page.getByText('Padrões de Projeto')).toBeVisible();
  await shot(page, '12-minhas-reservas');
});

test('13-minhas-multas', async ({ page }) => {
  await open(page, '/my-fines', { customer: MARINA });
  await expect(page.getByText(/em multas pendentes/)).toBeVisible();
  await shot(page, '13-minhas-multas');
});

test('14-minhas-compras', async ({ page }) => {
  await open(page, '/my-purchases', { customer: MARINA });
  await expect(page.getByText('Hábitos Atômicos')).toBeVisible();
  await shot(page, '14-minhas-compras');
});

test('15-shelf-3d-modo-3d', async ({ page }) => {
  await open(page, '/shelf-3d', { customer: CARLOS });
  await waitCanvas(page);
  await shot(page, '15-shelf-3d-modo-3d');
});

test('16-shelf-3d-modo-2d', async ({ page }) => {
  await open(page, '/shelf-3d', { customer: CARLOS });
  await page.getByRole('button', { name: '2D', exact: true }).click();
  await page.waitForSelector('canvas');
  await page.waitForTimeout(1500);
  await shot(page, '16-shelf-3d-modo-2d');
});

test('17-shelf-3d-vazio', async ({ page }) => {
  // Nada selecionado: o painel lateral mostra a instrucao de clique.
  await open(page, '/shelf-3d', { customer: CARLOS });
  await expect(
    page.getByText('Clique em um livro da estante para ver os dados vindos da API.'),
  ).toBeVisible();
  await waitCanvas(page);
  await shot(page, '17-shelf-3d-vazio');
});

test('18-cover-studio', async ({ page }) => {
  await open(page, '/cover-studio', { customer: CARLOS });
  await page.waitForSelector('canvas');
  await page.waitForTimeout(2500);
  await shot(page, '18-cover-studio');
});

test('26-erro-api-tentar-novamente', async ({ page }) => {
  await open(page, '/', { customer: CARLOS, scenario: { booksError: true } });
  await expect(page.getByRole('button', { name: 'Tentar novamente' })).toBeVisible();
  await shot(page, '26-erro-api-tentar-novamente');
});

test('27-seletor-de-cliente', async ({ page }) => {
  await open(page, '/', { customer: CARLOS });
  await expect(page.getByLabel('Navegando como')).toBeVisible();
  // A lista nativa do <select> nao aparece em capturas: exibimos as opcoes como listbox.
  await page.getByLabel('Navegando como').evaluate((el) => {
    (el as HTMLSelectElement).size = 4;
    el.style.position = 'relative';
    el.style.zIndex = '40';
    el.style.borderRadius = '12px';
  });
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(OUT, '27-seletor-de-cliente.png'),
    clip: { x: 700, y: 0, width: 740, height: 260 },
  });
});

// ---------------------------------------------------------------- Back-office

test('19-adm-dashboard', async ({ page }) => {
  await open(page, '/adm');
  await expect(page.getByText('Total de Livros')).toBeVisible();
  await shot(page, '19-adm-dashboard');
});

test('20-adm-livros', async ({ page }) => {
  await open(page, '/adm/books');
  await expect(page.getByText('Código Limpo')).toBeVisible();
  await shot(page, '20-adm-livros');
});

test('20-adm-livros-dark', async ({ page }) => {
  await open(page, '/adm/books', { theme: 'dark' });
  await expect(page.getByText('Código Limpo')).toBeVisible();
  await shot(page, '20-adm-livros-dark');
});

test('21-adm-editar-livro-erro', async ({ page }) => {
  await open(page, '/adm/books');
  await page.getByTitle('Editar').first().click();
  await page.getByLabel('Título').fill('');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByText('Informe o título.')).toBeVisible();
  await shot(page, '21-adm-editar-livro-erro', false);
});

test('22-reajuste-com-filtro', async ({ page }) => {
  await open(page, '/adm/books');
  await page.getByRole('button', { name: 'Aplicar desconto' }).click();
  await page.getByLabel('Aplicar em').selectOption('CATEGORY');
  await page.locator('form select').nth(2).selectOption({ label: 'Tecnologia' });
  await page.getByLabel('Trecho do título (opcional)').fill('o');
  await expect(page.getByText(/Prévia: \d+ livro/)).toBeVisible();
  await shot(page, '22-reajuste-com-filtro', false);
});

test('23-reajuste-sem-filtro-alerta-global', async ({ page }) => {
  await open(page, '/adm/books');
  await page.getByRole('button', { name: 'Aplicar desconto' }).click();
  await expect(page.getByText(/sem filtro, o reajuste afeta TODO o acervo/)).toBeVisible();
  await shot(page, '23-reajuste-sem-filtro-alerta-global', false);
});

test('24-reajuste-percentual-invalido', async ({ page }) => {
  await open(page, '/adm/books');
  await page.getByRole('button', { name: 'Aplicar desconto' }).click();
  await page.getByLabel('Percentual (%)').fill('95');
  await expect(page.getByText('Informe um percentual entre 0,01% e 90%.')).toBeVisible();
  await shot(page, '24-reajuste-percentual-invalido', false);
});

test('25-adm-emprestimos', async ({ page }) => {
  await open(page, '/adm/loans');
  await expect(page.getByText('Marina Souza').first()).toBeVisible();
  await shot(page, '25-adm-emprestimos');
});
