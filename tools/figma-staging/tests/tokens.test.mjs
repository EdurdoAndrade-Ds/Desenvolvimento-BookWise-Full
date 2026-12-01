import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { contrastRatio } from '../tokens/extract-tokens.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const extrator = path.join(raiz, 'tools/figma-staging/tokens/extract-tokens.mjs');
const saida = path.join(raiz, 'docs/figma-staging/tokens.json');

function rodar() {
  const r = spawnSync(process.execPath, [extrator], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return readFileSync(saida);
}

test('razão de contraste: preto sobre branco = 21', () => {
  assert.equal(contrastRatio('#000000', '#ffffff'), 21);
  assert.equal(contrastRatio('#ffffff', '#000000'), 21);
  assert.equal(contrastRatio('#fff', '#fff'), 1);
});

test('razão de contraste: brand-600 sobre branco ≈ 5.99', () => {
  assert.equal(contrastRatio('#1f5bd4', '#ffffff').toFixed(2), '5.99');
});

test('tokens.json: brand-600 = #1f5bd4', () => {
  rodar();
  const t = JSON.parse(readFileSync(saida, 'utf8'));
  assert.equal(t.colors.brand['600'], '#1f5bd4');
  assert.equal(t.darkMode, 'class');
});

test('tokens.json: fonte sans é DM Sans Variable (não Inter)', () => {
  const t = JSON.parse(rodar().toString('utf8'));
  assert.equal(t.typography.fontFamily.sans[0], 'DM Sans Variable');
  assert.ok(!JSON.stringify(t.typography.fontFamily).includes('Inter'));
});

test('contraste: pares com campos obrigatórios e passa coerente', () => {
  const t = JSON.parse(rodar().toString('utf8'));
  assert.ok(t.contrast.length > 10);
  for (const p of t.contrast) {
    for (const k of ['nome', 'tema', 'texto', 'fundo', 'razao', 'minimo', 'passa']) assert.ok(k in p, k);
    assert.equal(p.passa, p.razao >= p.minimo);
  }
});

test('determinismo: duas execuções geram bytes idênticos', () => {
  const a = rodar();
  const b = rodar();
  assert.ok(a.equals(b));
});
