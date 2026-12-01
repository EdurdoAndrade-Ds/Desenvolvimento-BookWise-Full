// Núcleo da captura: contexto determinístico + PNG (DPR 2) + HTML autocontido.
import fs from 'node:fs';
import path from 'node:path';
import { APP_ORIGIN, FIXED_NOW, FONT_FILES, VIEWPORTS, fontsDir } from './env.mjs';
import { installApiMock } from './api-mock.mjs';
import { buildStandaloneHtml, fontFaceCss, assertSelfContained } from './inline-html.mjs';

/** Desliga animações e transições; vale para o PNG e vai junto no HTML. */
export const FREEZE_CSS =
  '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;caret-color:transparent!important}';

export function embeddedFontCss() {
  return FONT_FILES.map(({ file, range }) =>
    fontFaceCss({
      family: 'DM Sans Variable',
      weight: '100 1000',
      range,
      data: fs.readFileSync(path.join(fontsDir(), file)),
    }),
  ).join('\n');
}

/** Cria página isolada: relógio fixo, locale pt-BR, rede só via mock. */
export async function newScreenPage(browser, fixtures, screen) {
  const context = await browser.newContext({
    viewport: VIEWPORTS[screen.viewport],
    deviceScaleFactor: 2,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    colorScheme: 'light',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  await page.clock.install({ time: new Date(FIXED_NOW) });
  await page.clock.pauseAt(new Date(Date.parse(FIXED_NOW) + 1000));
  await page.addInitScript(
    ([theme, customer]) => {
      localStorage.setItem('bookwise-theme', theme);
      if (customer) localStorage.setItem('bookwise-current-customer-id', String(customer));
    },
    [screen.tema ?? 'light', screen.cliente ?? null],
  );
  await page.addInitScript(() => {
    const style = document.createElement('style');
    style.textContent =
      '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
  });
  if (screen.semWebgl) {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (/webgl/i.test(type)) return null;
        return orig.call(this, type, ...rest);
      };
    });
  }
  const mock = await installApiMock(page, fixtures, screen.cenario ?? {}, { appOrigin: APP_ORIGIN });
  return { context, page, mock };
}

/** Avança o relógio simulado (debounces, timers e quadros de animação). */
export const tick = (page, ms) => page.clock.runFor(ms);

/** Serializa a página atual como HTML autocontido. */
export async function serializePage(page, title) {
  // Imagens locais (capas SVG) viram data: para o HTML abrir sozinho.
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll('img[src]')) {
      const src = img.getAttribute('src');
      if (src.startsWith('data:')) continue;
      const r = await fetch(src);
      const buf = new Uint8Array(await r.arrayBuffer());
      let bin = '';
      for (const b of buf) bin += String.fromCharCode(b);
      img.setAttribute('src', `data:${r.headers.get('content-type') ?? 'image/svg+xml'};base64,${btoa(bin)}`);
    }
  });
  const data = await page.evaluate(() => {
    const css = [...document.styleSheets]
      .flatMap((sheet) => {
        try {
          return [...sheet.cssRules].filter((r) => r.constructor.name !== 'CSSFontFaceRule' && !(r instanceof CSSImportRule)).map((r) => r.cssText);
        } catch {
          return [];
        }
      })
      .join('\n');
    const root = document.documentElement.cloneNode(true);
    const liveCanvas = [...document.querySelectorAll('canvas')];
    [...root.querySelectorAll('canvas')].forEach((c, i) => {
      const img = document.createElement('img');
      try {
        img.src = liveCanvas[i].toDataURL('image/png');
      } catch {
        img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
      }
      img.setAttribute('style', c.getAttribute('style') ?? '');
      img.setAttribute('class', c.getAttribute('class') ?? '');
      img.width = liveCanvas[i].clientWidth;
      img.height = liveCanvas[i].clientHeight;
      img.style.width = `${liveCanvas[i].clientWidth}px`;
      img.style.height = `${liveCanvas[i].clientHeight}px`;
      c.replaceWith(img);
    });
    const live = [...document.querySelectorAll('input,textarea,select')];
    [...root.querySelectorAll('input,textarea,select')].forEach((el, i) => {
      const src = live[i];
      if (el.tagName === 'INPUT') {
        if (src.type === 'checkbox' || src.type === 'radio') {
          src.checked ? el.setAttribute('checked', '') : el.removeAttribute('checked');
        } else el.setAttribute('value', src.value);
      } else if (el.tagName === 'TEXTAREA') el.textContent = src.value;
      else [...el.options].forEach((o, j) => (src.options[j].selected ? o.setAttribute('selected', '') : o.removeAttribute('selected')));
    });
    root.querySelectorAll('script,link,noscript,style,iframe').forEach((n) => n.remove());
    root.querySelectorAll('[src]').forEach((n) => {
      const s = n.getAttribute('src');
      if (!s.startsWith('data:')) n.removeAttribute('src');
    });
    const body = root.querySelector('body');
    return {
      css,
      lang: document.documentElement.lang || 'pt-BR',
      htmlClass: document.documentElement.getAttribute('class') ?? '',
      bodyClass: document.body.getAttribute('class') ?? '',
      bodyHtml: body.innerHTML,
    };
  });
  const html = buildStandaloneHtml({
    lang: data.lang,
    title,
    htmlClass: data.htmlClass,
    bodyClass: data.bodyClass,
    css: `${embeddedFontCss()}\n${data.css}\n${FREEZE_CSS}`,
    bodyHtml: data.bodyHtml,
  });
  assertSelfContained(html);
  return html;
}

export async function saveScreen(page, { pngPath, htmlPath, title, fullPage, clip }) {
  fs.mkdirSync(path.dirname(pngPath), { recursive: true });
  fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
  await page.screenshot({ path: pngPath, fullPage, timeout: 120_000, ...(clip ? { clip } : {}) });
  fs.writeFileSync(htmlPath, await serializePage(page, title));
}
