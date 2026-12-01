#!/usr/bin/env node
// Uso: node tools/figma-staging/capture.mjs [--antes] [--only 05-01,05-02] [--out docs/figma-staging]
import path from 'node:path';
import { OUT_DIR, ROOT } from './lib/env.mjs';
import { runCapture } from './lib/run-capture.mjs';
import { capturarAntes } from './lib/antes.mjs';

const arg = (nome) => {
  const i = process.argv.indexOf(`--${nome}`);
  return i > -1 ? process.argv[i + 1] : null;
};
const outDir = arg('out') ? path.resolve(ROOT, arg('out')) : OUT_DIR;
const only = arg('only')?.split(',') ?? null;

const r = process.argv.includes('--antes')
  ? await capturarAntes({ outDir, only })
  : await runCapture({ outDir, only });
console.log(`\n${r.feitas.length} telas gravadas em ${outDir}`);
console.log(`hosts bloqueados (nenhum saiu da máquina): ${r.hostsBloqueados.join(', ') || 'nenhum'}`);
if (r.falhas.length) {
  console.error(`${r.falhas.length} falha(s):`);
  r.falhas.forEach((f) => console.error(` - ${f.id}: ${f.erro}`));
  process.exit(1);
}
