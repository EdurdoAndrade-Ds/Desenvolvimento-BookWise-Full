// Passos reutilizáveis das capturas. Com o relógio pausado, o tempo só anda via tick().
import { tick } from './capture-core.mjs';

const CARLOS = 3; // sem multas: pode emprestar
const MARINA = 2; // empréstimos no prazo, vencendo e atrasado + multa pendente
export const CLIENTE = { carlos: CARLOS, marina: MARINA };

/** Deixa respostas simuladas chegarem e avança o relógio (debounce, timers). */
export async function settle(page, ms = 800) {
  await page.waitForTimeout(250);
  await tick(page, ms);
  await page.waitForTimeout(250);
}

/** Espera o canvas WebGL existir e avança quadros de forma determinística. */
export async function waitCanvas(page) {
  await page.waitForSelector('canvas', { timeout: 20_000 });
  await page.waitForTimeout(1500);
  await tick(page, 3000);
}

export const h = { settle, waitCanvas, tick };

export async function catalogoPronto(page) {
  await page.getByRole('heading', { name: 'Populares', exact: true }).waitFor({ timeout: 20_000 });
  await waitCanvas(page);
}

export const aguardaTexto = (page, texto) =>
  page.getByText(texto, { exact: false }).first().waitFor({ timeout: 20_000 });

/** Abre o seletor "Navegando como" como lista (a lista nativa não aparece em captura). */
export async function abrirSeletorCliente(page) {
  await page.getByLabel('Navegando como').evaluate((el) => {
    el.size = 4;
    el.style.position = 'relative';
    el.style.zIndex = '40';
    el.style.borderRadius = '12px';
  });
  await settle(page, 200);
}
