import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coverSvg, coverPath, isbnFromCoverUrl } from '../lib/covers.mjs';
import { installApiMock, loadFixtures } from '../lib/api-mock.mjs';

const fixtures = loadFixtures();
const APP = 'http://localhost:5199';

test('coverSvg é determinístico e traz título e autor', () => {
  const b = fixtures.books[0];
  const a = coverSvg(b);
  assert.equal(a, coverSvg(b));
  assert.match(a, /^<svg /);
  assert.match(a, /Código/);
  assert.match(a, /Robert C\. Martin/);
});

test('toda fixture de livro aponta para capa local', () => {
  for (const b of fixtures.books) assert.equal(b.coverUrl, coverPath(b.isbn));
});

async function call(url) {
  const page = { async route(_p, h) { page.h = h; } };
  const blocked = (await installApiMock(page, fixtures, {}, { appOrigin: APP })).blocked;
  const r = {};
  await page.h({ request: () => ({ url: () => url, method: () => 'GET' }), fulfill: async (x) => Object.assign(r, { kind: 'fulfill', ...x }), abort: async () => Object.assign(r, { kind: 'abort' }), continue: async () => Object.assign(r, { kind: 'continue' }) });
  return { r, blocked };
}

test('mock serve a capa local e a URL pública do OpenLibrary sem sair da máquina', async () => {
  const isbn = fixtures.books[0].isbn;
  for (const u of [`${APP}/covers/${isbn}.svg`, `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`]) {
    const { r, blocked } = await call(u);
    assert.equal(r.kind, 'fulfill');
    assert.equal(r.contentType, 'image/svg+xml');
    assert.match(r.body, /<svg /);
    assert.equal(blocked.length, 0);
  }
});

test('isbnFromCoverUrl ignora outros caminhos', () => {
  assert.equal(isbnFromCoverUrl(new URL('http://x/api/v1/books')), null);
});
