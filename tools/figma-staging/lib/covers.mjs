// Capas locais em SVG: determinísticas, geradas a partir do livro das fixtures. Nunca saem da máquina.
export const COVER_PREFIX = '/covers/';
export const coverPath = (isbn) => `${COVER_PREFIX}${isbn}.svg`;

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(title, max = 13) {
  const lines = [];
  let line = '';
  for (const w of title.split(' ')) {
    if (line && `${line} ${w}`.length > max) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  lines.push(line);
  return lines.slice(0, 5);
}

export function coverSvg(book) {
  const isbn = String(book?.isbn ?? '0000');
  const hue = (Number(isbn.slice(-4)) * 37) % 360;
  const lines = wrap(String(book?.title ?? 'Livro').slice(0, 40));
  const text = lines
    .map((l, i) => `<text x="150" y="${150 + i * 34}" text-anchor="middle" font-family="Georgia,serif" font-size="28" fill="#fff">${esc(l)}</text>`)
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,32%)"/>` +
    `<stop offset="1" stop-color="hsl(${(hue + 40) % 360},60%,18%)"/></linearGradient></defs>` +
    `<rect width="300" height="450" fill="url(#g)"/><rect x="18" y="18" width="264" height="414" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>` +
    `${text}<text x="150" y="400" text-anchor="middle" font-family="sans-serif" font-size="16" fill="rgba(255,255,255,.85)">${esc(book?.author ?? '')}</text></svg>`
  );
}

/** ISBN contido em /covers/<isbn>.svg ou /b/isbn/<isbn>-L.jpg; null se o caminho não é de capa. */
export function isbnFromCoverUrl(url) {
  return url.pathname.match(/^\/covers\/(\d+)\.svg$/)?.[1] ?? url.pathname.match(/\/isbn\/(\d+)/)?.[1] ?? null;
}
