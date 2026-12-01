#!/usr/bin/env node
// Gera docs/figma-staging/{TELAS.md,manifest.json,prototipo.json}.
import fs from 'node:fs';
import path from 'node:path';
import { OUT_DIR } from './lib/env.mjs';
import { buildManifest, buildTelasMd, buildPrototipo } from './lib/docs.mjs';

fs.mkdirSync(OUT_DIR, { recursive: true });
const w = (nome, txt) => fs.writeFileSync(path.join(OUT_DIR, nome), txt);
w('TELAS.md', buildTelasMd());
w('manifest.json', JSON.stringify(buildManifest(), null, 2) + '\n');
w('prototipo.json', JSON.stringify(buildPrototipo(), null, 2) + '\n');
console.log('TELAS.md, manifest.json e prototipo.json gerados em', OUT_DIR);
