import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCREENS, SECOES, NAO_CAPTURAVEL, capturaveis } from '../lib/screens.mjs';

const NOMES_SECAO = [
  '05 Catálogo e Telas principais',
  '06 Fluxos (auth, checkout, confirmação, pedidos)',
  '07 Estados e erros',
  '08 Mobile',
  '09 Protótipo',
  '10 Teste de usuário',
  '11 Antes vs. Depois',
  '12 Protótipos e Handoff',
];

test('as 8 seções têm exatamente os nomes pedidos', () => {
  assert.deepEqual(Object.values(SECOES), NOMES_SECAO);
});

test('ids únicos, seção válida, viewport 1440x900 ou 390x844', () => {
  const ids = SCREENS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of SCREENS) {
    assert.ok(NOMES_SECAO.includes(s.secao), `${s.id}: seção inválida`);
    assert.ok(['desktop', 'mobile', '[X]', '—'].includes(s.viewport), `${s.id}: viewport`);
    assert.ok(s.secao === SECOES.s10 || (s.como && s.como.length > 5), `${s.id}: falta "como forçar o estado"`);
  }
});

test('seção 08 é toda mobile e as capturas das outras seções são desktop', () => {
  for (const s of capturaveis()) {
    if (s.secao === SECOES.s08) assert.equal(s.viewport, 'mobile', s.id);
    else assert.equal(s.viewport, 'desktop', s.id);
  }
});

test('seção 10 inteira com [X], sem dado inventado', () => {
  const s10 = SCREENS.filter((s) => s.secao === SECOES.s10);
  assert.ok(s10.length >= 1);
  for (const s of s10) {
    for (const k of ['nome', 'estado', 'rota', 'viewport', 'como', 'notas']) {
      assert.equal(s[k], '[X]', `${s.id}.${k}`);
    }
    assert.equal(s.prep, undefined);
  }
});

test('cobertura mínima pedida: o que existe é capturado, o que não existe é justificado', () => {
  const texto = (s) => `${s.nome} ${s.estado}`.toLowerCase();
  const tem = (re) => capturaveis().some((s) => re.test(texto(s)));
  assert.ok(tem(/catálogo.*padrão/), 'catálogo');
  assert.ok(tem(/esgotado/), 'esgotado');
  assert.ok(tem(/últimas unidades/), 'últimas unidades');
  assert.ok(tem(/compra realizada/), 'confirmação de compra');
  assert.ok(tem(/falha.*compra|compra.*falha/), 'falha na compra');
  assert.ok(tem(/cancelar/), 'cancelar');
  assert.ok(tem(/carregando|skeleton/), 'loading');
  assert.ok(tem(/vazio/), 'vazio');
  assert.ok(tem(/erro/), 'erro');
  const ausentes = NAO_CAPTURAVEL.map((n) => n.item.toLowerCase()).join('|');
  for (const termo of ['carrinho', 'login', 'cadastro', 'checkout', 'sessão expirada', 'stepper']) {
    assert.ok(ausentes.includes(termo), `falta justificar "${termo}"`);
  }
  for (const n of NAO_CAPTURAVEL) assert.ok(n.motivo.length > 20, n.item);
});

test('toda captura tem rota e prep executável', () => {
  for (const s of capturaveis()) {
    assert.ok(s.rota.startsWith('/'), s.id);
    assert.equal(typeof s.prep, 'function', s.id);
  }
});

test('seção 11: as 6 entradas têm captura "Antes" e aparecem no manifest com PNG e HTML', async () => {
  const { capturaveis, SCREENS } = await import('../lib/screens.mjs');
  const { buildManifest } = await import('../lib/docs.mjs');
  assert.deepEqual(capturaveis({ antes: true }).map((s) => s.id), ['11-01', '11-02', '11-03', '11-04', '11-05', '11-06']);
  assert.ok(capturaveis().every((s) => !s.antes));
  const m = buildManifest().telas.filter((t) => t.id.startsWith('11-'));
  assert.equal(m.length, 6);
  for (const t of m) {
    assert.equal(t.png, `png/${t.id}.png`);
    assert.equal(t.html, `html/${t.id}.html`);
  }
  assert.ok(SCREENS.length > 80);
});
