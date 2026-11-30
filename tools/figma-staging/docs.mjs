/** Gera TELAS.md, manifest.json e prototipo.json a partir de screens.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { DOCS_DIR, VIEWPORTS, fileBase } from './lib.mjs';
import { LIGACOES, PROJETO, SCREENS, SECOES, TESTE_USUARIO } from './screens.mjs';

const vpLabel = (v) => `${VIEWPORTS[v].width}x${VIEWPORTS[v].height}`;
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

export function buildManifest() {
  return SCREENS.map((s) => ({
    id: s.id,
    secao: SECOES[s.secao],
    nome: s.nome,
    viewport: vpLabel(s.viewport),
    png: `png/${fileBase(s)}.png`,
    html: `html/${fileBase(s)}.html`,
    rota: s.rota,
    estado: s.estado,
    notas: [s.forcar, s.notas, s.clip ? 'PNG recortado na janela.' : null, s.fullPage === false ? 'PNG da janela (overlay), não da página inteira.' : null]
      .filter(Boolean)
      .join(' · '),
  }));
}

export function writeDocs(outDir = DOCS_DIR) {
  fs.mkdirSync(outDir, { recursive: true });
  const manifest = buildManifest();
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  fs.writeFileSync(
    path.join(outDir, 'prototipo.json'),
    JSON.stringify(
      LIGACOES.map((l) => ({ de: l.de, gatilho: l.gatilho, para: l.para })),
      null,
      2,
    ) + '\n',
  );

  const ids = new Set(SCREENS.map((s) => s.id));
  for (const l of LIGACOES) {
    if (!ids.has(l.de) || !ids.has(l.para)) throw new Error(`Ligação com id inexistente: ${l.de} -> ${l.para}`);
  }
  const nome = (id) => `${id} ${SCREENS.find((s) => s.id === id).nome}`;

  const linhas = SCREENS.map(
    (s) => `| ${s.id} | ${SECOES[s.secao]} | ${cell(s.estado)} | \`${s.rota}\` | ${vpLabel(s.viewport)} | ${cell(s.forcar)} |`,
  );
  const porSecao = Object.keys(SECOES).sort().sort()
    .map((k) => `- **${SECOES[k]}**: ${SCREENS.filter((s) => s.secao === k).length} telas`)
    .join('\n');

  const md = `# TELAS — ${PROJETO.titulo}

Gerado por \`node tools/figma-staging/capture.mjs --docs\` a partir de \`tools/figma-staging/screens.mjs\`.
Fonte: ${PROJETO.fonte}. Desktop 1440x900 e mobile 390x844 (PNG com deviceScaleFactor 2).
Os dados são fictícios (fixtures em \`tools/figma-staging/fixtures/\`); a API é simulada com \`page.route()\`.

Total: **${SCREENS.length} telas/estados**.

${porSecao}

## Telas capturadas

| id | seção do Figma | tela/estado | rota | viewport | como forçar o estado |
|---|---|---|---|---|---|
${linhas.join('\n')}

## 09 Protótipo (ligações entre telas)

A seção 09 não tem telas próprias: ela liga as telas acima. As ligações abaixo foram lidas do código
(\`Link\`, \`navigate\`, \`openCart\`, \`openAuth\`) e também estão em \`prototipo.json\`.

| de | gatilho | para |
|---|---|---|
${LIGACOES.map((l) => `| ${cell(nome(l.de))} | ${cell(l.gatilho)} | ${cell(nome(l.para))} |`).join('\n')}

## 10 Teste de usuário

${PROJETO.testeUsuario}

| tarefa | telas de apoio | taxa de conclusão | tempo (s) | erros | clareza (1–5) |
|---|---|---|---|---|---|
${TESTE_USUARIO.map((t) => `| ${cell(t.tarefa)} | ${t.telas.length ? t.telas.map(nome).join('; ') : '[X]'} | ${t.taxaConclusao} | ${t.tempo} | ${t.erros} | ${t.clareza} |`).join('\n')}

## 11 Antes vs. Depois

${PROJETO.antesDepois.situacao}

| Antes | Depois |
|---|---|
${SCREENS.filter((s) => s.par).map((s) => `| ${cell(nome(s.id))} | ${cell(nome(s.par))} |`).join('\n')}
`;
  fs.writeFileSync(path.join(outDir, 'TELAS.md'), md);
  return { manifest };
}
