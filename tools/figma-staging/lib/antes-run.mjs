// Processo filho de antes.mjs: roda a captura "Antes" e imprime o resultado em JSON na última linha.
import { runCapture } from './run-capture.mjs';

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : null; };
const r = await runCapture({ outDir: arg('out'), only: arg('only')?.split(',') ?? null, antes: true, log: (l) => console.error(l) });
console.log(JSON.stringify(r));
