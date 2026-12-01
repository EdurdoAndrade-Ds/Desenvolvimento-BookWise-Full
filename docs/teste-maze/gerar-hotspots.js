// Gera docs/teste-maze/hotspots.json medindo os HTMLs de docs/figma-staging/html com Playwright.
// Uso: node docs/teste-maze/gerar-hotspots.js   (precisa de playwright instalado; veja README.md)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '..');
const HTML = path.join(RAIZ, 'figma-staging', 'html');
const TELAS = path.join(__dirname, 'telas');
const manifest = JSON.parse(fs.readFileSync(path.join(RAIZ, 'figma-staging', 'manifest.json'), 'utf8'));

const IDS = ['05-01', '05-04', '05-05', '05-06', '05-09', '05-10', '05-11', '05-12', '05-13', '05-14', '05-15', '05-16', '06-01', '06-02', '06-04', '06-07'];

// Destino de cada link do app (ver frontend/src/layout/navigation.ts e prototipo.json).
const ROTAS = { '/': '05-01', '/my-loans': '05-09', '/my-reservations': '05-10', '/my-purchases': '05-12', '/my-fines': '05-11', '/shelf-3d': '05-14', '/cover-studio': '05-16', '/my-account': '05-13' };

// Telas do prototipo.json que NAO entram no kit (destino real existe, mas o frame nao foi copiado).
const FORA = { 'ver todos': '05-02', 'Comprar': '06-05' };

// Regras por tela: rotulo (como aparece em `rotulo`) -> destino. Tudo que nao estiver aqui e null.
const REGRAS = {
  '05-01': { 'Navegando como': '06-01', 'Livro: Domain-Driven Design': '05-05' },
  '05-04': { 'Navegando como': '06-01' },
  '05-05': { 'Fechar experiência do livro': '05-01' },
  '05-06': { 'Voltar': '05-01', 'Emprestar': '06-04' },
  '05-11': { 'Pagar multa': '05-11-pago' }, // tela de sucesso da T3 (capture-t3.mjs)
  '05-14': { '2D': '05-15', 'Livro: Código Limpo (estante)': '05-06' },
  '05-15': { '3D': '05-14', 'Livro: Código Limpo (estante)': '05-06' },
  '06-01': { 'Opção: Marina Souza': '05-01', 'Opção: Carlos Pereira': '05-01', 'Opção: Beatriz Lima': '05-01' },
  '06-02': { 'Navegando como': '05-06' },
  '06-04': { 'Voltar': '05-01' },
};

// Elementos desenhados em canvas (nao existem no DOM): medidos a olho sobre o PNG e conferidos em conferencia/.
const MANUAIS = {
  '05-14': [{ rotulo: 'Livro: Código Limpo (estante)', tipo: 'canvas', x: 458, y: 576, largura: 39, altura: 173 }],
  '05-15': [{ rotulo: 'Livro: Código Limpo (estante)', tipo: 'canvas', x: 457, y: 557, largura: 39, altura: 185 }],
};

function rotuloDe(e) {
  const t = e.texto;
  if (e.tag === 'select') return 'Navegando como';
  if (e.tag === 'input' && e.aria) return 'Campo: ' + e.aria;
  if (e.tag === 'input') return 'Campo: ' + (e.name || 'controle');
  if (e.href && e.x < 100) return 'Menu lateral: ' + (e.href === '/my-account' ? 'Avatar (Minha conta)' : e.aria || t || e.href);
  if (e.tag === 'button' && e.livro) return 'Livro: ' + e.livro;
  if (e.href) return t || e.href;
  return e.aria || t || 'Botão';
}

(async () => {
  const browser = await chromium.launch();
  const saida = { versao: 1, unidade: 'pixels CSS do frame; x,y a partir do topo esquerdo da página', telas: {} };
  for (const id of IDS) {
    const m = manifest.telas.find((t) => t.id === id);
    if (!m) throw new Error('id fora do manifest: ' + id);
    const png = path.join(TELAS, id + '.png');
    if (!fs.existsSync(png) || !fs.existsSync(path.join(HTML, id + '.html'))) throw new Error('arquivo faltando: ' + id);
    const buf = fs.readFileSync(png); // cabecalho do PNG: largura e altura em pixels (dpr 2)
    const [pw, ph] = [buf.readUInt32BE(16) / 2, buf.readUInt32BE(20) / 2];
    const [vw, vh] = m.viewport.split('x').map(Number);
    const page = await browser.newPage({ viewport: { width: vw, height: vh } });
    await page.goto('file://' + path.join(HTML, id + '.html'));
    await page.waitForTimeout(300);
    let lista = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('a,button,input,select,textarea').forEach((el) => {
        const r = el.getBoundingClientRect();
        const fixo = getComputedStyle(el).position === 'fixed';
        const txt = (el.innerText || '').trim().replace(/\s+/g, ' ');
        const b = el.tagName === 'BUTTON' && el.querySelector('h3,h2,p,span') && txt.includes(' ') ? el.querySelector('h3,h2,p')?.innerText?.trim() : '';
        out.push({
          tag: el.tagName.toLowerCase(), href: el.getAttribute('href'), aria: el.getAttribute('aria-label') || '', name: el.getAttribute('name') || el.type || '',
          texto: el.tagName === 'SELECT' ? '' : txt, livro: b || '', disabled: el.disabled || false,
          x: Math.round(r.x), y: Math.round(r.y + (fixo ? 0 : scrollY)), w: Math.round(r.width), h: Math.round(r.height),
        });
      });
      return out;
    });
    // 05-05 e um modal sobre a pagina: so o botao de fechar aparece no PNG.
    if (id === '05-05') lista = lista.filter((e) => e.aria === 'Fechar experiência do livro');
    // 06-01 e um recorte do canto do header (740x260 a partir de x=700); montado a mao abaixo.
    if (id === '06-01') lista = [];
    const hs = [];
    for (const e of lista) {
      if (e.w < 4 || e.h < 4) continue;
      if (e.x >= pw || e.y >= ph) continue; // fora do quadro (itens escondidos do carrossel)
      if (e.livro && e.x + e.w > 1304) continue; // card cortado pelo carrossel (area da pagina termina em x=1304)
      const aria = e.aria;
      const rotulo = rotuloDe({ ...e, aria, texto: e.texto });
      const rot = e.livro && e.tag === 'button' ? 'Livro: ' + e.livro : rotulo;
      const regras = REGRAS[id] || {};
      let destino = null;
      if (e.href && ROTAS[e.href] && !(e.href === '/shelf-3d' && id === '05-14' && e.x > 100)) destino = ROTAS[e.href];
      if (regras[rot] !== undefined) destino = regras[rot];
      const h = { rotulo: rot, tipo: e.tag === 'a' ? 'link' : e.tag === 'select' ? 'seletor' : e.tag === 'input' || e.tag === 'textarea' ? 'campo' : 'botão', x: e.x, y: e.y, largura: e.w, altura: e.h, destino };
      if (e.disabled) h.desabilitado = true;
      if (destino === null && FORA[rot]) h.destinoForaDoKit = FORA[rot];
      hs.push(h);
    }
    if (id === '06-01') {
      // select aberto (size=4): select em x=400 (recorte) e quatro opcoes de 19 px.
      hs.push({ rotulo: 'Navegando como', tipo: 'seletor', x: 400, y: 20, largura: 152, altura: 94, destino: null });
      ['Navegando como...', 'Marina Souza', 'Carlos Pereira', 'Beatriz Lima'].forEach((n, i) => {
        const rot = i === 0 ? 'Opção: Navegando como...' : 'Opção: ' + n;
        hs.push({ rotulo: rot, tipo: 'opção', x: 413, y: 28 + 19 * i, largura: 126, altura: 19, destino: (REGRAS['06-01'] || {})[rot] || null, origem: 'manual (opções do select não têm caixa no DOM)' });
      });
    }
    for (const mn of MANUAIS[id] || []) hs.push({ ...mn, destino: (REGRAS[id] || {})[mn.rotulo] || null, origem: 'manual (canvas)' });
    saida.telas[id] = { nome: m.nome, estado: m.estado, rota: m.rota, png: 'telas/' + id + '.png', largura: pw, altura: ph, hotspots: hs };
    await page.close();
  }
  await browser.close();
  // 05-11-pago: captura propria (capture-t3.mjs), mesma moldura de 05-11 sem o botao "Pagar multa".
  const base = saida.telas['05-11'];
  saida.telas['05-11-pago'] = { ...base, estado: 'depois de clicar em Pagar multa (todas pagas)', png: 'telas/05-11-pago.png', origem: 'captura real: clique em "Pagar multa" com a API simulada (tools/figma-staging/capture-t3.mjs); fora do manifest', hotspots: base.hotspots.filter((x) => x.rotulo !== 'Pagar multa') };
  fs.writeFileSync(path.join(__dirname, 'hotspots.json'), JSON.stringify(saida, null, 2) + '\n');
  console.log('hotspots.json gerado:', Object.entries(saida.telas).map(([k, v]) => k + '=' + v.hotspots.length).join(' '));
})();
