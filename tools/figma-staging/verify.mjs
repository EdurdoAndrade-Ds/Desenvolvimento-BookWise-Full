#!/usr/bin/env node
// Roda a captura duas vezes e compara os hashes; só então grava em docs/figma-staging.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { OUT_DIR } from './lib/env.mjs';
import { runCapture } from './lib/run-capture.mjs';
import { capturarAntes } from './lib/antes.mjs';
import { hashDir, diffHashes } from './lib/hash.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'figma-staging-'));
const dirs = [path.join(base, 'rodada1'), path.join(base, 'rodada2')];
const resultados = [];
for (const [i, outDir] of dirs.entries()) {
  console.log(`\n== rodada ${i + 1} ==`);
  const atual = await runCapture({ outDir, log: () => {} });
  const antes = await capturarAntes({ outDir }); // front de 05271e3 em worktree temporário (removido ao fim)
  const r = { ...atual, feitas: [...atual.feitas, ...antes.feitas], falhas: [...atual.falhas, ...antes.falhas] };
  resultados.push(r);
  console.log(`${r.feitas.length} telas, ${r.falhas.length} falha(s)`);
  r.falhas.forEach((f) => console.log(` - ${f.id}: ${f.erro}`));
}
if (resultados.some((r) => r.falhas.length)) process.exit(1);

const [a, b] = dirs.map(hashDir);
const diff = diffHashes(a, b);
console.log(`\narquivos: ${Object.keys(a).length} (rodada 1) x ${Object.keys(b).length} (rodada 2)`);
if (diff.length) {
  console.error(`NÃO determinístico: ${diff.length} arquivo(s) diferem:\n${diff.map((d) => ` - ${d}`).join('\n')}`);
  process.exit(1);
}
console.log('OK: as duas rodadas geraram arquivos idênticos (SHA-256 igual em todos).');
for (const sub of ['png', 'html']) {
  fs.rmSync(path.join(OUT_DIR, sub), { recursive: true, force: true });
  fs.cpSync(path.join(dirs[0], sub), path.join(OUT_DIR, sub), { recursive: true });
}
fs.writeFileSync(path.join(OUT_DIR, 'hashes.json'), JSON.stringify(a, null, 2) + '\n');
console.log(`gravado em ${OUT_DIR} (hashes.json com o SHA-256 de cada arquivo)`);
console.log('hosts bloqueados:', resultados[0].hostsBloqueados.join(', ') || 'nenhum');
