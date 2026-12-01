// Telas "Antes": o front do commit 05271e3 roda em um worktree temporário, removido ao final.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT } from './env.mjs';

export const COMMIT_ANTES = '05271e3';

/** Cria o worktree, chama fn({ frontend }) e remove o worktree mesmo se fn falhar. */
// realpath: no macOS /var é symlink para /private/var e o Vite deixa de transformar os arquivos.
export async function withAntesWorktree(fn) {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'figma-antes-')));
  const wt = path.join(base, 'src');
  execFileSync('git', ['worktree', 'add', '--detach', wt, COMMIT_ANTES], { cwd: ROOT, stdio: 'ignore' });
  try {
    fs.symlinkSync(path.join(ROOT, 'frontend/node_modules'), path.join(wt, 'frontend/node_modules'), 'dir');
    return await fn({ frontend: path.join(wt, 'frontend') });
  } finally {
    try {
      execFileSync('git', ['worktree', 'remove', '--force', wt], { cwd: ROOT, stdio: 'ignore' });
    } finally {
      execFileSync('git', ['worktree', 'prune'], { cwd: ROOT, stdio: 'ignore' });
      fs.rmSync(base, { recursive: true, force: true });
    }
  }
}

/** Captura as telas "Antes" em outDir com o front antigo (processo filho: FRONTEND é lido na importação). */
export async function capturarAntes({ outDir, only = null }) {
  return withAntesWorktree(async ({ frontend }) => {
    const script = path.join(ROOT, 'tools/figma-staging/lib/antes-run.mjs');
    const args = [script, '--out', outDir, ...(only ? ['--only', only.join(',')] : [])];
    const saida = execFileSync(process.execPath, args, { env: { ...process.env, FIGMA_STAGING_FRONTEND: frontend }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
    return JSON.parse(saida.trim().split('\n').pop());
  });
}
