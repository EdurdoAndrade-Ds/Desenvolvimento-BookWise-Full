import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installApiMock, loadFixtures } from '../lib/api-mock.mjs';

const fixtures = loadFixtures();

/** Página falsa: guarda o handler e permite disparar requisições simuladas. */
function fakePage() {
  const page = {
    handler: null,
    async route(_pattern, handler) {
      page.handler = handler;
    },
  };
  return page;
}

async function call(page, method, url) {
  const result = {};
  const route = {
    request: () => ({ url: () => url, method: () => method }),
    fulfill: async (r) => Object.assign(result, { kind: 'fulfill', ...r }),
    abort: async () => Object.assign(result, { kind: 'abort' }),
    continue: async () => Object.assign(result, { kind: 'continue' }),
  };
  await page.handler(route);
  if (result.body) result.json = JSON.parse(result.body);
  return result;
}

const APP = 'http://localhost:5199';

test('lista livros paginada a partir das fixtures', async () => {
  const page = fakePage();
  await installApiMock(page, fixtures, {}, { appOrigin: APP });
  const r = await call(page, 'GET', `${APP}/api/v1/books?page=0&size=8`);
  assert.equal(r.status, 200);
  assert.equal(r.json.content.length, 8);
  assert.equal(r.json.meta.totalElements, fixtures.books.length);
});

test('qualquer outro host é bloqueado e registrado', async () => {
  const page = fakePage();
  const mock = await installApiMock(page, fixtures, {}, { appOrigin: APP });
  const r = await call(page, 'GET', 'https://fonts.googleapis.com/css2?family=Playfair+Display');
  assert.equal(r.kind, 'abort');
  assert.deepEqual(mock.blocked, ['https://fonts.googleapis.com/css2?family=Playfair+Display']);
});

test('arquivos do próprio front passam direto', async () => {
  const page = fakePage();
  await installApiMock(page, fixtures, {}, { appOrigin: APP });
  const r = await call(page, 'GET', `${APP}/src/main.tsx`);
  assert.equal(r.kind, 'continue');
});

test('rota da API sem simulação responde 404 explícito', async () => {
  const page = fakePage();
  await installApiMock(page, fixtures, {}, { appOrigin: APP });
  const r = await call(page, 'GET', `${APP}/api/v1/nada`);
  assert.equal(r.status, 404);
  assert.match(r.json.message, /Rota simulada ausente/);
});

test('cenário: falha, vazio e filtro por userId', async () => {
  const page = fakePage();
  await installApiMock(
    page,
    fixtures,
    { fail: { 'GET /loans': { status: 500, message: 'Erro interno do servidor' } }, empty: ['/sales'] },
    { appOrigin: APP },
  );
  const bad = await call(page, 'GET', `${APP}/api/v1/loans?userId=2`);
  assert.equal(bad.status, 500);
  const empty = await call(page, 'GET', `${APP}/api/v1/sales?userId=2`);
  assert.equal(empty.json.content.length, 0);
  assert.equal(empty.json.meta.totalPages, 1);
  const res = await call(page, 'GET', `${APP}/api/v1/reservations?userId=2`);
  assert.ok(res.json.content.length > 0);
  assert.ok(res.json.content.every((x) => x.userId === 2));
});

test('livro inexistente devolve 404 com mensagem do back-end', async () => {
  const page = fakePage();
  await installApiMock(page, fixtures, {}, { appOrigin: APP });
  const r = await call(page, 'GET', `${APP}/api/v1/books/999`);
  assert.equal(r.status, 404);
});
