import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hashDir, diffHashes } from '../lib/hash.mjs';

function tmp(files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'hash-'));
  for (const [n, c] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(d, n)), { recursive: true });
    fs.writeFileSync(path.join(d, n), c);
  }
  return d;
}

test('hashDir: mesmo conteúdo, mesmo hash; ignora a ordem', () => {
  const a = hashDir(tmp({ 'png/a.png': '1', 'html/a.html': '2' }));
  const b = hashDir(tmp({ 'html/a.html': '2', 'png/a.png': '1' }));
  assert.deepEqual(a, b);
  assert.deepEqual(Object.keys(a), ['html/a.html', 'png/a.png']);
});

test('diffHashes aponta arquivos diferentes e ausentes', () => {
  const a = hashDir(tmp({ 'x.png': '1', 'y.png': '2', 'z.png': '3' }));
  const b = hashDir(tmp({ 'x.png': '1', 'y.png': 'DIFERENTE', 'w.png': '4' }));
  assert.deepEqual(diffHashes(a, b).sort(), ['w.png', 'y.png', 'z.png']);
  assert.deepEqual(diffHashes(a, a), []);
});
