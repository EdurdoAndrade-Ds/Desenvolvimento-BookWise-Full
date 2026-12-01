// Desenha as caixas de hotspots.json sobre os PNGs (verde = leva a outra tela, vermelho = sem destino)
// e salva em docs/teste-maze/conferencia/. Uso: node docs/teste-maze/conferir-hotspots.js 05-01 05-14 06-01
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const dados = JSON.parse(fs.readFileSync(path.join(__dirname, 'hotspots.json'), 'utf8'));
(async () => {
  const browser = await chromium.launch();
  for (const id of process.argv.slice(2)) {
    const t = dados.telas[id];
    const page = await browser.newPage({ viewport: { width: t.largura, height: t.altura }, deviceScaleFactor: 2 });
    const caixas = t.hotspots.map((h) => `<div style="position:absolute;left:${h.x}px;top:${h.y}px;width:${h.largura}px;height:${h.altura}px;border:2px solid ${h.destino ? '#0a0' : '#e00'};background:${h.destino ? 'rgba(0,170,0,.15)' : 'rgba(230,0,0,.10)'};box-sizing:border-box"></div>`).join('');
    await page.setContent(`<body style="margin:0"><div style="position:relative;width:${t.largura}px;height:${t.altura}px"><img src="data:image/png;base64,${fs.readFileSync(path.join(__dirname, t.png)).toString('base64')}" style="width:${t.largura}px;height:${t.altura}px;display:block">${caixas}</div></body>`);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(__dirname, 'conferencia', id + '-hotspots.png'), fullPage: true });
    await page.close();
  }
  await browser.close();
})();
