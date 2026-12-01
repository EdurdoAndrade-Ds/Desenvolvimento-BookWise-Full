#!/usr/bin/env node
// Captura a tela "Minhas multas" DEPOIS do clique real em "Pagar multa" (missão T3 do teste no Maze).
// Reusa o motor de figma-staging: mesmo viewport, DPR 2, relógio fixo e API simulada (POST /fines/201/pay).
// Uso: node tools/figma-staging/capture-t3.mjs [--out docs/teste-maze/telas/05-11-pago.png]
import path from 'node:path';
import { APP_ORIGIN, ROOT } from './lib/env.mjs';
import { loadPlaywright } from './lib/env.mjs';
import { startFront } from './lib/server.mjs';
import { loadFixtures } from './lib/api-mock.mjs';
import { newScreenPage } from './lib/capture-core.mjs';
import { CLIENTE, aguardaTexto, settle } from './lib/steps.mjs';
import { GL_ARGS } from './lib/run-capture.mjs';

const i = process.argv.indexOf('--out');
const out = path.resolve(ROOT, i > -1 ? process.argv[i + 1] : 'docs/teste-maze/telas/05-11-pago.png');

const { chromium } = loadPlaywright();
const server = await startFront();
const browser = await chromium.launch({ args: GL_ARGS });
try {
  const { context, page, mock } = await newScreenPage(browser, loadFixtures(), {
    viewport: 'desktop', tema: 'light', cliente: CLIENTE.marina, cenario: { paidFines: true },
  });
  const pagou = page.waitForResponse((r) => r.request().method() === 'POST' && /\/api\/v1\/fines\/201\/pay$/.test(r.url()));
  await page.goto(APP_ORIGIN + '/my-fines');
  await aguardaTexto(page, 'em multas pendentes');
  await settle(page, 300);
  await page.getByRole('button', { name: 'Pagar multa', exact: true }).click();
  await pagou;
  await page.getByText('em multas pendentes').waitFor({ state: 'detached', timeout: 60_000 });
  await settle(page, 600);
  await page.screenshot({ path: out, fullPage: true, timeout: 120_000 });
  console.log(`ok ${out}\nhosts bloqueados: ${mock.blocked.join(', ') || 'nenhum'}`);
  await context.close();
} finally {
  await browser.close();
  server.stop();
}
