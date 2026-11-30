import type { Page, Route } from '@playwright/test';

// Dados e rotas simulados para as capturas de tela. Nada aqui chama o back-end real.

const DAY = 86_400_000;
export const iso = (offsetDays: number) =>
  new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);

export const CATEGORIES = [
  { id: 1, name: 'Tecnologia', description: 'Programação e arquitetura' },
  { id: 2, name: 'Romance', description: 'Ficção literária' },
  { id: 3, name: 'Ficção científica', description: 'Futuros possíveis' },
  { id: 4, name: 'Clássicos', description: 'Literatura nacional e universal' },
  { id: 5, name: 'Negócios', description: 'Gestão e carreira' },
];
const cat = (...ids: number[]) =>
  CATEGORIES.filter((c) => ids.includes(c.id)).map(({ id, name }) => ({ id, name }));

type Fmt = 'PHYSICAL' | 'DIGITAL';
const book = (
  id: number,
  title: string,
  author: string,
  isbn: string,
  genre: string,
  year: number,
  format: Fmt,
  price: number,
  stock: number | undefined,
  categories: number[],
) => ({
  id,
  title,
  author,
  isbn,
  genre,
  publishedYear: year,
  format,
  price,
  stock,
  categories: cat(...categories),
  createdAt: `2026-0${(id % 9) + 1}-1${id % 9}T10:00:00`,
});

export const BOOKS = [
  book(
    1,
    'Código Limpo',
    'Robert C. Martin',
    '9788576082675',
    'Tecnologia',
    2009,
    'PHYSICAL',
    89.9,
    8,
    [1],
  ),
  book(
    2,
    'Domain-Driven Design',
    'Eric Evans',
    '9788550800653',
    'Tecnologia',
    2016,
    'PHYSICAL',
    139.0,
    2,
    [1],
  ),
  book(
    3,
    'Padrões de Projeto',
    'Erich Gamma',
    '9788573076103',
    'Tecnologia',
    2000,
    'PHYSICAL',
    119.9,
    0,
    [1],
  ),
  book(
    4,
    'Dom Casmurro',
    'Machado de Assis',
    '9788535911664',
    'Romance',
    1899,
    'PHYSICAL',
    39.9,
    12,
    [2, 4],
  ),
  book(
    5,
    'Memórias Póstumas de Brás Cubas',
    'Machado de Assis',
    '9788535910469',
    'Romance',
    1881,
    'DIGITAL',
    24.9,
    undefined,
    [2, 4],
  ),
  book(
    6,
    'Duna',
    'Frank Herbert',
    '9788576573135',
    'Ficção científica',
    1965,
    'PHYSICAL',
    99.9,
    1,
    [3],
  ),
  book(
    7,
    'Fundação',
    'Isaac Asimov',
    '9788576572008',
    'Ficção científica',
    1951,
    'PHYSICAL',
    64.9,
    5,
    [3],
  ),
  book(
    8,
    'O Alienista',
    'Machado de Assis',
    '9788572326971',
    'Clássicos',
    1882,
    'DIGITAL',
    19.9,
    undefined,
    [4],
  ),
  book(
    9,
    'Grande Sertão: Veredas',
    'João Guimarães Rosa',
    '9788525422115',
    'Clássicos',
    1956,
    'PHYSICAL',
    79.9,
    3,
    [4],
  ),
  book(
    10,
    'Hábitos Atômicos',
    'James Clear',
    '9788550807566',
    'Negócios',
    2019,
    'PHYSICAL',
    59.9,
    9,
    [5],
  ),
  book(
    11,
    'Refatoração',
    'Martin Fowler',
    '9788575228135',
    'Tecnologia',
    2019,
    'PHYSICAL',
    149.0,
    0,
    [1],
  ),
  book(
    12,
    'A Hora da Estrela',
    'Clarice Lispector',
    '9788532511010',
    'Romance',
    1977,
    'PHYSICAL',
    44.9,
    6,
    [2],
  ),
];

export const USERS = [
  { id: 1, name: 'Administrador BookWise', email: 'admin@bookwise.com', role: 'ADMIN' },
  { id: 2, name: 'Marina Souza', email: 'marina.souza@email.com', role: 'READER' },
  { id: 3, name: 'Carlos Pereira', email: 'carlos.pereira@email.com', role: 'READER' },
  { id: 4, name: 'Beatriz Lima', email: 'beatriz.lima@email.com', role: 'READER' },
  { id: 5, name: 'Rafael Gomes', email: 'rafael.gomes@email.com', role: 'LIBRARIAN' },
];

/** Marina: um emprestimo no prazo, um vencendo e um atrasado (com multa pendente). */
export const MARINA = 2;
/** Carlos: sem multas, pode emprestar. */
export const CARLOS = 3;

const item = (id: number) => {
  const b = BOOKS.find((x) => x.id === id)!;
  return { bookId: b.id, bookTitle: b.title, quantity: 1 };
};

const LOANS = [
  {
    id: 101,
    userId: MARINA,
    userName: 'Marina Souza',
    items: [item(4)],
    loanDate: iso(-4),
    dueDate: iso(10),
    returnDate: null,
    renewalCount: 0,
    status: 'ACTIVE',
  },
  {
    id: 102,
    userId: MARINA,
    userName: 'Marina Souza',
    items: [item(7)],
    loanDate: iso(-12),
    dueDate: iso(2),
    returnDate: null,
    renewalCount: 1,
    status: 'ACTIVE',
  },
  {
    id: 103,
    userId: MARINA,
    userName: 'Marina Souza',
    items: [item(1)],
    loanDate: iso(-24),
    dueDate: iso(-10),
    returnDate: null,
    renewalCount: 0,
    status: 'LATE',
  },
  {
    id: 104,
    userId: MARINA,
    userName: 'Marina Souza',
    items: [item(9)],
    loanDate: iso(-60),
    dueDate: iso(-46),
    returnDate: iso(-48),
    renewalCount: 0,
    status: 'RETURNED',
  },
  {
    id: 105,
    userId: CARLOS,
    userName: 'Carlos Pereira',
    items: [item(10)],
    loanDate: iso(-3),
    dueDate: iso(11),
    returnDate: null,
    renewalCount: 0,
    status: 'ACTIVE',
  },
  {
    id: 106,
    userId: 4,
    userName: 'Beatriz Lima',
    items: [item(6)],
    loanDate: iso(-15),
    dueDate: iso(-1),
    returnDate: null,
    renewalCount: 0,
    status: 'LATE',
  },
];

const FINES = [
  {
    id: 201,
    loanId: 103,
    userName: 'Marina Souza',
    value: 20,
    daysLate: 10,
    paymentStatus: 'PENDING',
    paymentDate: null,
  },
  {
    id: 202,
    loanId: 104,
    userName: 'Marina Souza',
    value: 4,
    daysLate: 2,
    paymentStatus: 'PAID',
    paymentDate: iso(-40),
  },
  {
    id: 203,
    loanId: 106,
    userName: 'Beatriz Lima',
    value: 2,
    daysLate: 1,
    paymentStatus: 'PENDING',
    paymentDate: null,
  },
];

const RESERVATIONS = [
  {
    id: 301,
    userId: MARINA,
    userName: 'Marina Souza',
    bookId: 3,
    bookTitle: 'Padrões de Projeto',
    reserveDate: iso(-2),
    expirationDate: iso(5),
    status: 'ACTIVE',
  },
  {
    id: 302,
    userId: MARINA,
    userName: 'Marina Souza',
    bookId: 6,
    bookTitle: 'Duna',
    reserveDate: iso(-20),
    expirationDate: iso(-13),
    status: 'EXPIRED',
  },
  {
    id: 303,
    userId: MARINA,
    userName: 'Marina Souza',
    bookId: 2,
    bookTitle: 'Domain-Driven Design',
    reserveDate: iso(-30),
    expirationDate: iso(-23),
    status: 'FULFILLED',
  },
  {
    id: 304,
    userId: 4,
    userName: 'Beatriz Lima',
    bookId: 11,
    bookTitle: 'Refatoração',
    reserveDate: iso(-1),
    expirationDate: iso(6),
    status: 'ACTIVE',
  },
];

const SALES = [
  {
    id: 401,
    userId: MARINA,
    userName: 'Marina Souza',
    items: [{ ...item(10), unitPrice: 59.9 }],
    paymentMethod: 'Portal',
    saleDate: iso(-8),
    totalPrice: 59.9,
    status: 'PAID',
  },
  {
    id: 402,
    userId: MARINA,
    userName: 'Marina Souza',
    items: [
      { ...item(5), unitPrice: 24.9 },
      { ...item(8), unitPrice: 19.9 },
    ],
    paymentMethod: 'Portal',
    saleDate: iso(-1),
    totalPrice: 44.8,
    status: 'PENDING',
  },
  {
    id: 403,
    userId: MARINA,
    userName: 'Marina Souza',
    items: [{ ...item(12), unitPrice: 44.9 }],
    paymentMethod: 'Portal',
    saleDate: iso(-35),
    totalPrice: 44.9,
    status: 'CANCELLED',
  },
  {
    id: 404,
    userId: CARLOS,
    userName: 'Carlos Pereira',
    items: [{ ...item(4), unitPrice: 39.9 }],
    paymentMethod: 'Portal',
    saleDate: iso(-5),
    totalPrice: 39.9,
    status: 'PAID',
  },
];

const page_ = <T>(all: T[], url: URL) => {
  const size = Number(url.searchParams.get('size') ?? 20);
  const number = Number(url.searchParams.get('page') ?? 0);
  const content = all.slice(number * size, number * size + size);
  return {
    content,
    meta: {
      page: number,
      size,
      totalElements: all.length,
      totalPages: Math.max(1, Math.ceil(all.length / size)),
    },
  };
};

export interface Scenario {
  /** Atraso (ms) aplicado a GET /books; usado para capturar o skeleton. */
  booksDelay?: Promise<void>;
  /** Responde 500 em GET /books (estado de erro da API). */
  booksError?: boolean;
  /** Lista vazia de livros. */
  noBooks?: boolean;
  /** Resposta do POST /loans (padrao: 201). */
  loanConflict?: string;
}

const json = (route: Route, body: unknown, status = 200) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

function coverSvg(isbn: string): string {
  const book = BOOKS.find((b) => b.isbn === isbn);
  const hue = (Number(isbn.slice(-4)) * 37) % 360;
  const title = (book?.title ?? 'Livro').slice(0, 28);
  const author = book?.author ?? '';
  const words = title.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 13) {
      lines.push(line);
      line = w;
    } else line = (line + ' ' + w).trim();
  }
  lines.push(line);
  const text = lines
    .map(
      (l, i) =>
        `<text x="150" y="${150 + i * 34}" text-anchor="middle" font-family="Georgia,serif" font-size="28" fill="#fff">${l.replace(/&/g, '&amp;')}</text>`,
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,32%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360},60%,18%)"/></linearGradient></defs><rect width="300" height="450" fill="url(#g)"/><rect x="18" y="18" width="264" height="414" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>${text}<text x="150" y="400" text-anchor="middle" font-family="sans-serif" font-size="16" fill="rgba(255,255,255,.85)">${author.replace(/&/g, '&amp;')}</text></svg>`;
}

/** Instala as rotas simuladas. Chame antes de page.goto. */
export async function mockApi(page: Page, scenario: Scenario = {}) {
  // Capas publicas por ISBN: respondemos com SVG local (sem rede externa).
  await page.route('https://covers.openlibrary.org/**', (route) => {
    const isbn =
      route
        .request()
        .url()
        .match(/isbn\/(\d+)/)?.[1] ?? '';
    return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: coverSvg(isbn) });
  });
  // Fontes do Google: sem rede, usa as fontes de fallback do sistema.
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());

  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace('/api/v1', '');
    const method = req.method();

    if (path === '/books' && method === 'GET') {
      if (scenario.booksDelay) await scenario.booksDelay;
      if (scenario.booksError) return json(route, { message: 'Erro interno do servidor' }, 500);
      if (scenario.noBooks) return json(route, page_([], url));
      const q = (url.searchParams.get('q') ?? '').toLowerCase();
      const found = BOOKS.filter(
        (b) => !q || [b.title, b.author, b.isbn].some((v) => v.toLowerCase().includes(q)),
      );
      return json(route, page_(found, url));
    }
    const bookId = path.match(/^\/books\/(\d+)$/);
    if (bookId && method === 'GET') {
      const found = BOOKS.find((b) => b.id === Number(bookId[1]));
      return found ? json(route, found) : json(route, { message: 'Livro nao encontrado' }, 404);
    }
    if (path === '/books/price-adjustments' && method === 'POST') {
      return json(route, { type: 'DISCOUNT', percentage: 8, factor: 0.92, updatedBooks: 3 });
    }
    if (bookId && method === 'PUT')
      return json(
        route,
        BOOKS.find((b) => b.id === Number(bookId[1])),
      );

    if (path === '/categories/all') return json(route, CATEGORIES);
    if (path === '/categories')
      return json(
        route,
        page_(
          CATEGORIES.map((c) => ({ ...c, parentId: null, parentName: null })),
          url,
        ),
      );
    if (path === '/users') return json(route, page_(USERS, url));

    const userId = url.searchParams.get('userId');
    const byUser = <T extends { userId?: number }>(all: T[]) =>
      userId ? all.filter((x) => x.userId === Number(userId)) : all;
    if (path === '/loans' && method === 'GET') return json(route, page_(byUser(LOANS), url));
    if (path === '/loans' && method === 'POST') {
      if (scenario.loanConflict) return json(route, { message: scenario.loanConflict }, 409);
      return json(route, { ...LOANS[4], id: 107 }, 201);
    }
    if (path === '/fines') {
      const all = userId
        ? FINES.filter((f) => f.userName === USERS.find((u) => u.id === Number(userId))?.name)
        : FINES;
      return json(route, page_(all, url));
    }
    if (path === '/reservations' && method === 'GET')
      return json(route, page_(byUser(RESERVATIONS), url));
    if (path === '/reservations' && method === 'POST') return json(route, RESERVATIONS[0], 201);
    if (path === '/sales' && method === 'GET') return json(route, page_(byUser(SALES), url));
    if (path === '/sales' && method === 'POST') return json(route, SALES[3], 201);

    if (path === '/reports/summary') {
      return json(route, {
        totalBooks: BOOKS.length,
        physicalStock: 46,
        lowStockBooks: 4,
        totalUsers: USERS.length,
        activeLoans: 4,
        overdueLoans: 2,
        monthSalesTotal: 1284.7,
        pendingFines: 2,
        pendingFinesTotal: 22,
        activeReservations: 2,
      });
    }
    if (path === '/reports/top-books') {
      return json(
        route,
        BOOKS.slice(0, 5).map((b, i) => ({
          bookId: b.id,
          title: b.title,
          author: b.author,
          loanCount: 18 - i * 3,
          unitsLoaned: 18 - i * 3,
          openLoans: 3 - (i % 3),
        })),
      );
    }
    if (path === '/reports/loans-by-month') {
      const months = ['2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
      return json(
        route,
        months.map((m, i) => ({
          month: m,
          total: 12 + i * 3 + (i % 2) * 4,
          returned: 10 + i * 3,
          overdue: 1 + (i % 3),
        })),
      );
    }
    if (path === '/reports/low-stock') {
      return json(
        route,
        BOOKS.filter((b) => (b.stock ?? 99) <= 3).map((b) => ({
          bookId: b.id,
          title: b.title,
          author: b.author,
          stock: b.stock,
          unitsOnLoan: 2,
          activeReservations: b.stock === 0 ? 1 : 0,
        })),
      );
    }
    if (path === '/reports/top-borrowers') return json(route, []);

    return json(route, { message: `Rota simulada ausente: ${method} ${path}` }, 404);
  });
}
