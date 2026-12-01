// Percorre o catálogo de telas e grava png/ e html/ em outDir.
import fs from 'node:fs';
import path from 'node:path';
import { APP_ORIGIN, loadPlaywright } from './env.mjs';
import { startFront } from './server.mjs';
import { loadFixtures } from './api-mock.mjs';
import { capturaveis } from './screens.mjs';
import { newScreenPage, saveScreen } from './capture-core.mjs';

// WebGL por software (SwiftShader) + flags que tiram a variação de rasterização entre rodadas.
export const GL_ARGS = [
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--use-gl=angle',
  '--disable-gpu-rasterization',
  '--disable-partial-raster',
  '--disable-lcd-text',
  '--disable-skia-runtime-opts',
  '--font-render-hinting=none',
  '--force-color-profile=srgb',
  '--num-raster-threads=1',
];

export async function runCapture({ outDir, only = null, antes = false, log = console.log }) {
  const { chromium } = loadPlaywright();
  const fixtures = loadFixtures();
  const server = await startFront();
  const browser = await chromium.launch({ args: GL_ARGS });
  const feitas = [];
  const falhas = [];
  const bloqueados = new Set();
  try {
    for (const screen of capturaveis({ antes })) {
      if (only && !only.includes(screen.id)) continue;
      const cenario = typeof screen.cenario === 'function' ? screen.cenario() : screen.cenario;
      const { context, page, mock } = await newScreenPage(browser, fixtures, { ...screen, cenario });
      const erros = [];
      page.on('pageerror', (e) => erros.push(e.message));
      try {
        await page.goto(APP_ORIGIN + screen.rota);
        await screen.prep(page);
        if (erros.length) throw new Error(`erro de página: ${erros[0]}`);
        await saveScreen(page, {
          pngPath: path.join(outDir, 'png', `${screen.id}.png`),
          htmlPath: path.join(outDir, 'html', `${screen.id}.html`),
          title: `${screen.nome} — ${screen.estado}`,
          fullPage: screen.fullPage,
          clip: screen.clip,
        });
        feitas.push(screen.id);
        log(`ok   ${screen.id} ${screen.nome} (${screen.estado})`);
      } catch (e) {
        if (process.env.FIGMA_STAGING_DEBUG) console.error('erros de página:', erros.join(' | '), '| url:', page.url());
        if (process.env.FIGMA_STAGING_DEBUG) await page.screenshot({ path: path.join(process.env.FIGMA_STAGING_DEBUG, `${screen.id}.png`) }).catch(() => {});
        falhas.push({ id: screen.id, erro: String(e.message).split('\n')[0] });
        log(`FALHA ${screen.id}: ${String(e.message).split('\n')[0]}`);
      } finally {
        mock.blocked.forEach((u) => bloqueados.add(new URL(u).host));
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.stop();
  }
  fs.mkdirSync(outDir, { recursive: true });
  return { feitas, falhas, hostsBloqueados: [...bloqueados].sort() };
}
