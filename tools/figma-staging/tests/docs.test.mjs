import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCREENS, SECOES, NAO_CAPTURAVEL } from '../lib/screens.mjs';
import { buildManifest, buildTelasMd, LIGACOES, buildPrototipo } from '../lib/docs.mjs';

test('manifest: uma entrada por tela com os campos pedidos e na ordem', () => {
  const m = buildManifest();
  assert.equal(m.telas.length, SCREENS.length);
  const campos = ['id', 'secao', 'nome', 'viewport', 'png', 'html', 'rota', 'estado', 'notas'];
  for (const t of m.telas) assert.deepEqual(Object.keys(t), campos);
  const t = m.telas.find((x) => x.id === '05-01');
  assert.equal(t.png, 'png/05-01.png');
  assert.equal(t.html, 'html/05-01.html');
  assert.equal(t.viewport, '1440x900');
  assert.equal(m.telas.find((x) => x.id === '08-01').viewport, '390x844');
});

test('manifest: seção 10 toda [X] e entradas sem captura têm png/html nulos', () => {
  const m = buildManifest();
  for (const t of m.telas.filter((x) => x.secao === SECOES.s10)) {
    for (const k of Object.keys(t).filter((k) => k !== 'id' && k !== 'secao')) assert.equal(t[k], '[X]', `${t.id}.${k}`);
  }
  const ref = m.telas.find((x) => x.id === '09-01');
  assert.equal(ref.png, null);
  assert.equal(ref.html, null);
});

test('manifest lista os itens não capturáveis', () => {
  assert.equal(buildManifest().naoCapturavel.length, NAO_CAPTURAVEL.length);
});

test('TELAS.md: cabeçalho com as 6 colunas, todas as seções e ids', () => {
  const md = buildTelasMd();
  assert.match(md, /\| id \| seção do Figma \| tela e estado \| rota \| viewport \| como forçar o estado \|/);
  for (const nome of Object.values(SECOES)) assert.ok(md.includes(`## ${nome}`), nome);
  for (const s of SCREENS) assert.ok(md.includes(`| ${s.id} |`), s.id);
  assert.match(md, /1440x900/);
  assert.match(md, /390x844/);
  assert.match(md, /Não foi possível capturar/);
});

test('prototipo: ligações apontam para telas capturadas e têm gatilho', () => {
  const p = buildPrototipo();
  assert.ok(p.ligacoes.length >= 30);
  const ids = new Set(SCREENS.filter((s) => s.png !== null && typeof s.prep === 'function').map((s) => s.id));
  for (const l of p.ligacoes) {
    assert.deepEqual(Object.keys(l).slice(0, 3), ['de', 'gatilho', 'para']);
    assert.ok(ids.has(l.de) && ids.has(l.para), `${l.de} → ${l.para}`);
    assert.ok(l.gatilho.length > 3);
  }
  assert.equal(new Set(p.ligacoes.map((l) => `${l.de}|${l.gatilho}|${l.para}`)).size, p.ligacoes.length);
  assert.equal(LIGACOES.length, p.ligacoes.length);
});
