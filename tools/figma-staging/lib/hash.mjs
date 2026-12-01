// SHA-256 de todos os arquivos de uma pasta, para provar que duas rodadas são idênticas.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export function hashDir(dir) {
  const out = {};
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else out[path.relative(dir, full)] = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
    }
  };
  walk(dir);
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

/** Nomes de arquivos que diferem (conteúdo distinto ou presentes só de um lado). */
export function diffHashes(a, b) {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
}
