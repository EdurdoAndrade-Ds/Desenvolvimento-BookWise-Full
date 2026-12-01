// Valida hotspots.json e fluxos.json. Uso: node docs/teste-maze/validar.js  (sai com codigo 1 se algo falhar)
const fs = require('fs');
const path = require('path');
const h = JSON.parse(fs.readFileSync(path.join(__dirname, 'hotspots.json'), 'utf8')).telas;
const f = JSON.parse(fs.readFileSync(path.join(__dirname, 'fluxos.json'), 'utf8')).missoes;
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'figma-staging', 'manifest.json'), 'utf8')).telas;
const erros = [];
let nHot = 0, nDest = 0;
for (const [id, t] of Object.entries(h)) {
  // Telas com `origem` (ex.: 05-11-pago) sao capturas proprias do kit: nao estao no manifest nem tem HTML.
  const propria = Boolean(t.origem);
  const m = manifest.find((x) => x.id === id);
  if (!m && !propria) erros.push(`${id}: fora do manifest`);
  if (!fs.existsSync(path.join(__dirname, t.png))) erros.push(`${id}: PNG copiado nao existe`);
  else if (propria) {
    const b = fs.readFileSync(path.join(__dirname, t.png)); // cabecalho PNG: largura/altura em pixels (dpr 2)
    const base = h[t.mesmoTamanhoDe || '05-11'];
    if (b.readUInt32BE(16) / 2 !== base.largura || b.readUInt32BE(20) / 2 !== base.altura) erros.push(`${id}: tamanho diferente de ${t.mesmoTamanhoDe || '05-11'}`);
  }
  if (!propria && !fs.existsSync(path.join(__dirname, '..', 'figma-staging', 'html', id + '.html'))) erros.push(`${id}: HTML nao existe`);
  for (const x of t.hotspots) {
    nHot++;
    if (x.x < 0 || x.y < 0 || x.x + x.largura > t.largura + 200 || x.y + x.altura > t.altura) erros.push(`${id}: "${x.rotulo}" fora do quadro`);
    if (x.destino) { nDest++; if (!h[x.destino]) erros.push(`${id}: "${x.rotulo}" leva a ${x.destino}, que nao esta no kit`); }
  }
}
for (const m of f) {
  let atual = m.telaInicial;
  m.cliques.forEach((c, i) => {
    if (c.tela !== atual) erros.push(`${m.id} clique ${i + 1}: esperado estar em ${atual}, mas o clique diz ${c.tela}`);
    const hs = (h[c.tela] || { hotspots: [] }).hotspots.filter((x) => x.rotulo === c.rotulo);
    if (hs.length === 0) erros.push(`${m.id} clique ${i + 1}: hotspot "${c.rotulo}" nao existe em ${c.tela}`);
    else if (!hs.some((x) => x.destino === c.destino)) erros.push(`${m.id} clique ${i + 1}: "${c.rotulo}" nao leva a ${c.destino}`);
    atual = c.destino;
  });
  if (atual !== m.telaSucesso) erros.push(`${m.id}: termina em ${atual}, esperado ${m.telaSucesso}`);
}
console.log(`telas=${Object.keys(h).length} hotspots=${nHot} com destino=${nDest} missoes=${f.length}`);
if (erros.length) { console.error('FALHAS:\n' + erros.join('\n')); process.exit(1); }
console.log('OK: todos os destinos existem e todos os caminhos sao percorriveis clique a clique.');
