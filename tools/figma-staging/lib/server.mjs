// Sobe o Vite do front com a API vazia (VITE_API_URL vazio): todo /api/v1 é interceptado pelo mock.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FRONTEND, PORT, APP_ORIGIN } from './env.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

async function isUp() {
  try {
    const r = await fetch(APP_ORIGIN, { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch {
    return false;
  }
}

export async function startFront() {
  if (await isUp()) throw new Error(`Porta ${PORT} já está em uso; feche o processo e rode de novo.`);
  const vite = path.join(FRONTEND, 'node_modules/.bin/vite');
  const child = spawn(vite, ['--config', path.join(HERE, '../vite.figma.config.mjs'), '--port', String(PORT), '--strictPort', '--host', 'localhost'], {
    cwd: FRONTEND,
    env: { ...process.env, VITE_API_URL: '', API_PROXY_TARGET: 'http://127.0.0.1:9' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', (d) => (log += d));
  child.stderr.on('data', (d) => (log += d));
  const t0 = Date.now();
  while (!(await isUp())) {
    if (child.exitCode !== null) throw new Error(`Vite encerrou:\n${log}`);
    if (Date.now() - t0 > 60_000) {
      child.kill();
      throw new Error(`Vite não subiu em 60 s:\n${log}`);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  return { stop: () => child.kill('SIGTERM') };
}
