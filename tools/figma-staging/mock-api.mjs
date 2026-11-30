/**
 * API simulada do BookWise. Mesmas rotas e dados de frontend/e2e/mockApi.ts
 * (derivados para fixtures/ por gerar-fixtures.mjs); sem tocar no back-end.
 * Caminhos sem o prefixo /api/v1. O estado mutável é recriado a cada tela.
 */
import fs from 'node:fs';
import path from 'node:path';
import { TOOLS_DIR } from './lib.mjs';

const fx = (n) => JSON.parse(fs.readFileSync(path.join(TOOLS_DIR, 'fixtures', n), 'utf8'));
export const CATEGORIAS = fx('categorias.json');
export const LIVROS = fx('livros.json');
export const USUARIOS = fx('usuarios.json');
export const { MARINA, CARLOS } = fx('clientes.json');
const EMPRESTIMOS = fx('emprestimos.json');
const MULTAS = fx('multas.json');
const RESERVAS = fx('reservas.json');
const VENDAS = fx('vendas.json');

export const newState = () => structuredClone({ livros: LIVROS, emprestimos: EMPRESTIMOS, multas: MULTAS, reservas: RESERVAS, vendas: VENDAS });

const pagina = (all, q) => {
  const size = Number(q.get('size') ?? 20);
  const number = Number(q.get('page') ?? 0);
  return {
    content: all.slice(number * size, number * size + size),
    meta: { page: number, size, totalElements: all.length, totalPages: Math.max(1, Math.ceil(all.length / size)) },
  };
};

/** Capas por ISBN: SVG local (a app tenta covers.openlibrary.org; capture.mjs responde com isto). */
export function coverSvg(isbn) {
  const book = LIVROS.find((b) => b.isbn === isbn);
  const hue = (Number(isbn.slice(-4)) * 37) % 360;
  const title = (book?.title ?? 'Livro').slice(0, 28);
  const author = book?.author ?? '';
  const lines = [];
  let line = '';
  for (const w of title.split(' ')) {
    if ((line + ' ' + w).trim().length > 13) {
      lines.push(line);
      line = w;
    } else line = (line + ' ' + w).trim();
  }
  lines.push(line);
  const esc = (t) => t.replace(/&/g, '&amp;');
  const text = lines.map((l, i) => `<text x="150" y="${150 + i * 34}" text-anchor="middle" font-family="Georgia,serif" font-size="28" fill="#fff">${esc(l)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,32%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360},60%,18%)"/></linearGradient></defs><rect width="300" height="450" fill="url(#g)"/><rect x="18" y="18" width="264" height="414" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>${text}<text x="150" y="400" text-anchor="middle" font-family="sans-serif" font-size="16" fill="rgba(255,255,255,.85)">${esc(author)}</text></svg>`;
}

export function defaultRoutes(st) {
  const byUser = (all, q) => (q.get('userId') ? all.filter((x) => x.userId === Number(q.get('userId'))) : all);
  return {
    'GET /books': ({ query }) => {
      const q = (query.get('q') ?? '').toLowerCase();
      const found = st.livros.filter((b) => !q || [b.title, b.author, b.isbn].some((v) => v.toLowerCase().includes(q)));
      return { json: pagina(found, query) };
    },
    'POST /books/price-adjustments': () => ({ json: { type: 'DISCOUNT', percentage: 8, factor: 0.92, updatedBooks: 3 } }),
    'GET /books/:id': ({ params }) => {
      const b = st.livros.find((x) => x.id === Number(params[0]));
      return b ? { json: b } : { status: 404, json: { message: 'Livro nao encontrado' } };
    },
    'PUT /books/:id': ({ params }) => ({ json: st.livros.find((x) => x.id === Number(params[0])) }),
    'POST /books': () => ({ status: 201, json: st.livros[0] }),
    'DELETE /books/:id': () => ({ status: 204 }),
    'GET /categories/all': () => ({ json: CATEGORIAS }),
    'GET /categories': ({ query }) => ({ json: pagina(CATEGORIAS.map((c) => ({ ...c, parentId: null, parentName: null })), query) }),
    'GET /users': ({ query }) => ({ json: pagina(USUARIOS, query) }),
    'GET /loans': ({ query }) => ({ json: pagina(byUser(st.emprestimos, query), query) }),
    'POST /loans': () => ({ status: 201, json: { ...st.emprestimos[4], id: 107 } }),
    'POST /loans/:id/return': ({ params }) => ({ json: Object.assign(st.emprestimos.find((l) => l.id === Number(params[0])), { status: 'RETURNED', returnDate: '2026-11-30' }) }),
    'GET /fines': ({ query }) => {
      const uid = query.get('userId');
      const nome = USUARIOS.find((u) => u.id === Number(uid))?.name;
      return { json: pagina(uid ? st.multas.filter((f) => f.userName === nome) : st.multas, query) };
    },
    'POST /fines/:id/pay': ({ params }) => ({ json: Object.assign(st.multas.find((f) => f.id === Number(params[0])), { paymentStatus: 'PAID', paymentDate: '2026-11-30' }) }),
    'GET /reservations': ({ query }) => ({ json: pagina(byUser(st.reservas, query), query) }),
    'POST /reservations': () => ({ status: 201, json: st.reservas[0] }),
    'POST /reservations/:id/cancel': ({ params }) => ({ json: Object.assign(st.reservas.find((r) => r.id === Number(params[0])), { status: 'CANCELLED' }) }),
    'GET /sales': ({ query }) => ({ json: pagina(byUser(st.vendas, query), query) }),
    'POST /sales': () => ({ status: 201, json: st.vendas[3] }),
    'POST /sales/:id/cancel': ({ params }) => ({ json: Object.assign(st.vendas.find((s) => s.id === Number(params[0])), { status: 'CANCELLED' }) }),
    'GET /reports/summary': () => ({
      json: { totalBooks: LIVROS.length, physicalStock: 46, lowStockBooks: 4, totalUsers: USUARIOS.length, activeLoans: 4, overdueLoans: 2, monthSalesTotal: 1284.7, pendingFines: 2, pendingFinesTotal: 22, activeReservations: 2 },
    }),
    'GET /reports/top-books': () => ({
      json: LIVROS.slice(0, 5).map((b, i) => ({ bookId: b.id, title: b.title, author: b.author, loanCount: 18 - i * 3, unitsLoaned: 18 - i * 3, openLoans: 3 - (i % 3) })),
    }),
    'GET /reports/loans-by-month': () => ({
      json: ['2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'].map((m, i) => ({ month: m, total: 12 + i * 3 + (i % 2) * 4, returned: 10 + i * 3, overdue: 1 + (i % 3) })),
    }),
    'GET /reports/low-stock': () => ({
      json: LIVROS.filter((b) => (b.stock ?? 99) <= 3).map((b) => ({ bookId: b.id, title: b.title, author: b.author, stock: b.stock, unitsOnLoan: 2, activeReservations: b.stock === 0 ? 1 : 0 })),
    }),
    'GET /reports/top-borrowers': () => ({ json: [] }),
  };
}
