// Monta o HTML autocontido de cada tela: CSS e fonte inline, sem script nem rede.

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function fontFaceCss({ family, weight, data, format = 'woff2', style = 'normal', range }) {
  const b64 = Buffer.from(data).toString('base64');
  return (
    `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:block;` +
    `src:url(data:font/${format};base64,${b64}) format('${format}');` +
    (range ? `unicode-range:${range};` : '') +
    '}'
  );
}

export function buildStandaloneHtml({ lang, title, htmlClass, css, bodyHtml, bodyClass }) {
  const cls = htmlClass ? ` class="${htmlClass}"` : '';
  const bcls = bodyClass ? ` class="${bodyClass}"` : '';
  const body = bodyHtml.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  return (
    `<!doctype html>\n<html lang="${lang}"${cls}>\n<head>\n<meta charset="utf-8">\n` +
    `<meta name="viewport" content="width=device-width, initial-scale=1">\n` +
    `<title>${escapeHtml(title)}</title>\n<style>${css}</style>\n</head>\n<body${bcls}>\n${body}\n</body>\n</html>\n`
  );
}

/** Falha se o HTML depende de qualquer recurso fora do próprio arquivo. */
export function assertSelfContained(html) {
  const problems = [];
  if (/@import/i.test(html)) problems.push('@import');
  for (const m of html.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) {
    if (!m[2].startsWith('data:') && !m[2].startsWith('#')) problems.push(`url(${m[2].slice(0, 60)})`);
  }
  for (const m of html.matchAll(/<(img|source|video|audio|iframe|script|link|embed|object)\b[^>]*>/gi)) {
    const attr = m[0].match(/\s(?:src|href|srcset|data)=("([^"]*)"|'([^']*)')/i);
    if (m[1].toLowerCase() === 'script' || m[1].toLowerCase() === 'link') problems.push(`<${m[1]}>`);
    else if (attr && !(attr[2] ?? attr[3]).startsWith('data:')) problems.push(`${m[1]} ${attr[2] ?? attr[3]}`);
  }
  if (problems.length) throw new Error(`recurso externo no HTML: ${problems.join(', ')}`);
}
