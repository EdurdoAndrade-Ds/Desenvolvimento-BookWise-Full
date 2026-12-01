// API simulada via page.route(): serve só fixtures, nunca chama back-end real e bloqueia
// qualquer host que não seja a origem do front.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { coverSvg, isbnFromCoverUrl } from './covers.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FIXTURES_DIR = path.resolve(HERE, '../fixtures');

export function loadFixtures(dir = FIXTURES_DIR) {
  const read = (name) => JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'));
  return {
    books: read('books'),
    categories: read('categories'),
    users: read('users'),
    loans: read('loans'),
    fines: read('fines'),
    reservations: read('reservations'),
    sales: read('sales'),
    reports: read('reports'),
  };
}

function paginate(all, url) {
  const size = Number(url.searchParams.get('size') ?? 20);
  const number = Number(url.searchParams.get('page') ?? 0);
  return {
    content: all.slice(number * size, number * size + size),
    meta: {
      page: number,
      size,
      totalElements: all.length,
      totalPages: Math.max(1, Math.ceil(all.length / size)),
    },
  };
}

/**
 * Instala o roteador. `scenario`:
 *  - empty: caminhos (ex.: '/sales') que devolvem lista vazia
 *  - fail: { 'GET /loans': { status, message } } força erro em "MÉTODO caminho"
 *  - delay: { 'GET /books': Promise } segura a resposta até a promessa resolver
 *  - paidFines: true faz o POST /fines/:id/pay valer: as listagens seguintes devolvem a multa como PAID
 */
export async function installApiMock(page, fixtures, scenario = {}, { appOrigin }) {
  const blocked = [];
  const paidFines = new Set();
  const appHost = new URL(appOrigin).host;

  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    // Capas: SVG local. A URL pública do OpenLibrary é respondida aqui e nunca sai da máquina.
    const isCover = url.host === appHost ? url.pathname.startsWith('/covers/') : url.hostname === 'covers.openlibrary.org';
    if (isCover) {
      const isbn = isbnFromCoverUrl(url);
      const book = fixtures.books.find((b) => b.isbn === isbn);
      return route.fulfill({
        status: 200,
        contentType: 'image/svg+xml',
        headers: { 'access-control-allow-origin': '*' },
        body: coverSvg(book ?? { isbn: isbn ?? '0000', title: 'Livro', author: '' }),
      });
    }
    if (url.host !== appHost) {
      blocked.push(req.url());
      return route.abort();
    }
    if (!url.pathname.startsWith('/api/v1')) return route.continue();

    const method = req.method();
    const p = url.pathname.replace('/api/v1', '');
    const key = `${method} ${p}`;
    const json = (body, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

    if (scenario.delay?.[key]) await scenario.delay[key];
    if (scenario.fail?.[key]) {
      const { status, message } = scenario.fail[key];
      return json({ message }, status);
    }

    const { books, categories, users, loans, fines, reservations, sales, reports } = fixtures;
    const list = (all) => json(paginate(scenario.empty?.includes(p) ? [] : all, url));
    const userId = url.searchParams.get('userId');
    const byUser = (all) => (userId ? all.filter((x) => x.userId === Number(userId)) : all);

    if (p === '/books' && method === 'GET') {
      const q = (url.searchParams.get('q') ?? '').toLowerCase();
      return list(
        books.filter((b) => !q || [b.title, b.author, b.isbn].some((v) => v.toLowerCase().includes(q))),
      );
    }
    const bookId = p.match(/^\/books\/(\d+)$/);
    if (bookId && method === 'GET') {
      const found = books.find((b) => b.id === Number(bookId[1]));
      return found ? json(found) : json({ message: 'Livro nao encontrado' }, 404);
    }
    if (bookId && method === 'PUT') return json(books.find((b) => b.id === Number(bookId[1])));
    if (bookId && method === 'DELETE') return route.fulfill({ status: 204 });
    if (p === '/books' && method === 'POST') return json(books[0], 201);
    if (p === '/books/price-adjustments' && method === 'POST') {
      return json({ type: 'DISCOUNT', percentage: 8, factor: 0.92, updatedBooks: 3 });
    }

    if (p === '/categories/all') return json(categories);
    if (p === '/categories' && method === 'GET') {
      return list(categories.map((c) => ({ ...c, parentId: null, parentName: null })));
    }
    if (p === '/users' && method === 'GET') return list(users);

    if (p === '/loans' && method === 'GET') return list(byUser(loans));
    if (p === '/loans' && method === 'POST') return json({ ...loans[4], id: 107 }, 201);
    if (/^\/loans\/\d+\/return$/.test(p)) return json({ ...loans[0], status: 'RETURNED' });

    if (p === '/fines' && method === 'GET') {
      const name = users.find((u) => u.id === Number(userId))?.name;
      const visiveis = userId ? fines.filter((f) => f.userName === name) : fines;
      return list(visiveis.map((f) => (paidFines.has(f.id) ? { ...f, paymentStatus: 'PAID', paymentDate: '2026-11-30' } : f)));
    }
    const finePay = p.match(/^\/fines\/(\d+)\/pay$/);
    if (finePay) {
      const fine = fines.find((f) => f.id === Number(finePay[1])) ?? fines[0];
      if (scenario.paidFines) paidFines.add(fine.id);
      return json({ ...fine, paymentStatus: 'PAID', paymentDate: '2026-11-30' });
    }

    if (p === '/reservations' && method === 'GET') return list(byUser(reservations));
    if (p === '/reservations' && method === 'POST') return json(reservations[0], 201);
    if (/^\/reservations\/\d+\/cancel$/.test(p)) return json({ ...reservations[0], status: 'CANCELLED' });

    if (p === '/sales' && method === 'GET') return list(byUser(sales));
    if (p === '/sales' && method === 'POST') return json(sales[3], 201);
    if (/^\/sales\/\d+\/cancel$/.test(p)) return json({ ...sales[0], status: 'CANCELLED' });

    if (p === '/reports/summary') return json(reports.summary);
    if (p === '/reports/top-books') return json(reports.topBooks);
    if (p === '/reports/loans-by-month') return json(reports.loansByMonth);
    if (p === '/reports/low-stock') return json(reports.lowStock);
    if (p === '/reports/top-borrowers') return json(reports.topBorrowers);

    return json({ message: `Rota simulada ausente: ${method} ${p}` }, 404);
  });

  return { blocked };
}
