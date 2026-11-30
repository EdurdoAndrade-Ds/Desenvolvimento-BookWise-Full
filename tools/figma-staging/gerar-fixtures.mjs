#!/usr/bin/env node
/**
 * Deriva fixtures/*.json dos dados de frontend/e2e/mockApi.ts (os mesmos usados nos prints de docs/ux),
 * com o relógio fixado em FROZEN_NOW para que as datas relativas (iso(-4) etc.) sejam estáveis.
 * Uso: node tools/figma-staging/gerar-fixtures.mjs
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { FRONTEND, FROZEN_NOW, TOOLS_DIR } from './lib.mjs';

const req = createRequire(path.join(FRONTEND, 'package.json'));
const esbuild = req('esbuild');
let src = fs.readFileSync(path.join(FRONTEND, 'e2e/mockApi.ts'), 'utf8');
for (const n of ['LOANS', 'FINES', 'RESERVATIONS', 'SALES']) src = src.replace(`const ${n} = [`, `export const ${n} = [`);
src = src.replace('function coverSvg', 'export function coverSvg');
const { code } = esbuild.transformSync(src, { loader: 'ts', format: 'cjs' });

const RealDate = Date;
class Fixed extends RealDate {
  constructor(...a) { a.length ? super(...a) : super(FROZEN_NOW); }
  static now() { return FROZEN_NOW; }
}
globalThis.Date = Fixed;
const mod = { exports: {} };
new Function('module', 'exports', 'require', code)(mod, mod.exports, () => ({}));
globalThis.Date = RealDate;

const m = mod.exports;
const out = { categorias: m.CATEGORIES, livros: m.BOOKS, usuarios: m.USERS, emprestimos: m.LOANS, multas: m.FINES, reservas: m.RESERVATIONS, vendas: m.SALES };
const dir = path.join(TOOLS_DIR, 'fixtures');
fs.mkdirSync(dir, { recursive: true });
for (const [k, v] of Object.entries(out)) fs.writeFileSync(path.join(dir, `${k}.json`), JSON.stringify(v, null, 2) + '\n');
fs.writeFileSync(path.join(dir, 'clientes.json'), JSON.stringify({ MARINA: m.MARINA, CARLOS: m.CARLOS }, null, 2) + '\n');
console.log('fixtures geradas:', Object.entries(out).map(([k, v]) => `${k}(${v.length})`).join(' '));
