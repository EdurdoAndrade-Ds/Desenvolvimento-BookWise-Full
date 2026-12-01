// Config do Vite usada só pela captura. Não altera o vite.config.ts do app.
// Motivo do plugin: frontend/src/context tem CurrentCustomerContext.tsx e
// currentCustomerContext.ts (só a caixa difere). Em macOS/Windows (sistema de arquivos sem
// distinção de caixa) o import do Provider resolve para o arquivo errado e a app não monta.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const front =
  process.env.FIGMA_STAGING_FRONTEND ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend');
const require = createRequire(path.join(front, 'package.json'));
const react = require('@vitejs/plugin-react');

const EXTS = ['.tsx', '.ts', '.jsx', '.js'];

/** Resolve imports relativos exigindo a mesma caixa do nome do arquivo no disco. */
function caseExactResolve() {
  return {
    name: 'figma-staging:case-exact-resolve',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || !source.startsWith('.')) return null;
      const target = path.resolve(path.dirname(importer.split('?')[0]), source);
      const dir = path.dirname(target);
      const base = path.basename(target);
      let names;
      try {
        names = fs.readdirSync(dir);
      } catch {
        return null;
      }
      for (const ext of EXTS) {
        if (names.includes(base + ext)) return path.join(dir, base + ext);
      }
      return null;
    },
  };
}

export default {
  root: front,
  plugins: [caseExactResolve(), (react.default ?? react)()],
  server: { port: 5199, strictPort: true, host: 'localhost' },
  clearScreen: false,
};
