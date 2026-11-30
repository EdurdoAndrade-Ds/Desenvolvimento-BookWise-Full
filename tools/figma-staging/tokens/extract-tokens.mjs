#!/usr/bin/env node
// Extrai os design tokens reais do front (tailwind.config.js, index.css e classes usadas nos .ts/.tsx)
// e grava docs/figma-staging/tokens.json (determinístico: sem timestamp, chaves ordenadas).
import { readFileSync, readdirSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const FRONT = path.join(RAIZ, 'frontend');
const SAIDA = path.join(RAIZ, 'docs/figma-staging/tokens.json');

// ---------------------------------------------------------------- contraste WCAG

function hexParaRgb(hex) {
  let h = hex.replace('#', '').toLowerCase();
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function rgbParaHex(rgb) {
  return '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

export function luminanciaRelativa(hex) {
  const [r, g, b] = hexParaRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste WCAG entre duas cores hex (1 a 21). */
export function contrastRatio(a, b) {
  const la = luminanciaRelativa(a);
  const lb = luminanciaRelativa(b);
  const [claro, escuro] = la >= lb ? [la, lb] : [lb, la];
  return (claro + 0.05) / (escuro + 0.05);
}

/** Compõe `frente` com opacidade `alfa` (0..1) sobre `base` (como o navegador, em sRGB). */
export function comporSobre(frente, alfa, base) {
  const f = hexParaRgb(frente);
  const b = hexParaRgb(base);
  return rgbParaHex(f.map((v, i) => alfa * v + (1 - alfa) * b[i]));
}

// ---------------------------------------------------------------- utilitários

function arquivos(dir, acc = []) {
  for (const nome of readdirSync(dir).sort()) {
    const p = path.join(dir, nome);
    if (statSync(p).isDirectory()) arquivos(p, acc);
    else if (/\.(ts|tsx)$/.test(nome) && !/\.test\.(ts|tsx)$/.test(nome)) acc.push(p);
  }
  return acc;
}

function ordenar(valor) {
  if (Array.isArray(valor)) return valor.map(ordenar);
  if (valor && typeof valor === 'object') {
    const chaves = Object.keys(valor);
    const todasNumericas = chaves.every((k) => /^\d+(\.\d+)?$/.test(k));
    chaves.sort(todasNumericas ? (a, b) => Number(a) - Number(b) : undefined);
    return Object.fromEntries(chaves.map((k) => [k, ordenar(valor[k])]));
  }
  return valor;
}

const PREFIXO = String.raw`(?<![\w\-/\[])`;
const FAMILIAS = [
  'slate', 'gray', 'zinc', 'neutral', 'stone', 'red', 'orange', 'amber', 'yellow', 'lime', 'green',
  'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose',
];
const UTIL_COR = '(?:bg|text|border|ring|ring-offset|from|to|via|divide|outline|fill|stroke|placeholder|accent|caret|decoration|shadow)(?:-[trblxy])?';
const REGEX_COR = new RegExp(
  `${PREFIXO}${UTIL_COR}-(?:(${FAMILIAS.join('|')})-(\\d{2,3})|(white|black))(?:/(\\d+))?(?![\\w])`,
  'g',
);

function varrer(textos) {
  const usoCor = new Map(); // "slate-800" | "white" -> contagem
  const tamanhos = new Set();
  const pesos = new Set();
  const trackings = new Set();
  const espacos = new Set();
  const raios = new Set();
  const sombras = new Set();
  const familiasFonte = new Set();
  const hexLivres = new Set();
  for (const t of textos) {
    for (const m of t.matchAll(REGEX_COR)) {
      const nome = m[3] ?? `${m[1]}-${m[2]}`;
      usoCor.set(nome, (usoCor.get(nome) ?? 0) + 1);
    }
    for (const m of t.matchAll(new RegExp(`${PREFIXO}text-(xs|sm|base|lg|xl|[2-9]xl)(?![\\w-])`, 'g'))) tamanhos.add(m[1]);
    for (const m of t.matchAll(new RegExp(`${PREFIXO}font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)(?![\\w-])`, 'g'))) pesos.add(m[1]);
    for (const m of t.matchAll(new RegExp(`${PREFIXO}font-(mono|serif|sans)(?![\\w-])`, 'g'))) familiasFonte.add(m[1]);
    for (const m of t.matchAll(new RegExp(`${PREFIXO}tracking-(tighter|tight|normal|wide|wider|widest|\\[[^\\]]+\\])`, 'g'))) trackings.add(m[1]);
    for (const m of t.matchAll(new RegExp(`${PREFIXO}-?(?:p[xytblrse]?|m[xytblrse]?|gap(?:-[xy])?|space-[xy])-(\\d+(?:\\.\\d+)?)(?![\\w.-])`, 'g'))) espacos.add(m[1]);
    for (const m of t.matchAll(new RegExp(`${PREFIXO}rounded(?:-(?:[trblse]{1,2}))?(?:-(none|sm|md|lg|xl|2xl|3xl|full))?(?![\\w-])`, 'g'))) raios.add(m[1] ?? 'DEFAULT');
    for (const m of t.matchAll(new RegExp(`${PREFIXO}shadow(?:-(sm|md|lg|xl|2xl|inner|none))?(?![\\w-])`, 'g'))) sombras.add(m[1] ?? 'DEFAULT');
    for (const m of t.matchAll(/#[0-9a-fA-F]{6}\b/g)) hexLivres.add(m[0].toLowerCase());
  }
  return { usoCor, tamanhos, pesos, trackings, espacos, raios, sombras, familiasFonte, hexLivres };
}

const rel = (p) => path.relative(RAIZ, p).split(path.sep).join('/');

// ---------------------------------------------------------------- pares de contraste

function parsearEstilo(classes) {
  const claro = { bg: null, text: null };
  const escuro = { bg: null, text: null, alfa: 1 };
  for (const tok of classes.split(/\s+/).filter(Boolean)) {
    const dark = tok.startsWith('dark:');
    const t = dark ? tok.slice(5) : tok;
    const m = t.match(/^(bg|text)-([a-z]+-\d+|white|black)(?:\/(\d+))?$/);
    if (!m) continue;
    const alvo = dark ? escuro : claro;
    alvo[m[1]] = m[2];
    if (dark && m[1] === 'bg' && m[3]) alvo.alfa = Number(m[3]) / 100;
  }
  return { claro, escuro };
}

const DOMINIOS = {
  LOAN_STATUS_STYLES: 'empréstimo',
  DUE_TONE_STYLES: 'prazo do empréstimo',
  RESERVATION_STATUS_STYLES: 'reserva',
  FINE_STATUS_STYLES: 'multa',
  SALE_STATUS_STYLES: 'venda',
};

/** Lê os registros `XXX_STYLES` de lib/*Status.ts e devolve [{dominio, chave, classes}]. */
function lerEstilosStatus() {
  const dir = path.join(FRONT, 'src/lib');
  const saida = [];
  for (const nome of readdirSync(dir).sort()) {
    if (!/Status\.ts$/.test(nome)) continue;
    const src = readFileSync(path.join(dir, nome), 'utf8');
    const reg = /export const (\w+_STYLES)[^=]*=\s*\{([\s\S]*?)\n\};/g;
    for (const m of src.matchAll(reg)) {
      for (const e of m[2].matchAll(/(\w+):\s*'([^']+)'/g)) {
        saida.push({ arquivo: `frontend/src/lib/${nome}`, registro: m[1], chave: e[1], classes: e[2] });
      }
    }
  }
  return saida;
}

function montarContraste(resolverCor, usados, hexFoco) {
  const pares = [];
  const faltando = [];
  const hex = (nome) => (nome.startsWith('#') ? nome : resolverCor(nome));

  function add({ nome, tema, texto, fundo, base, alfa = 1, minimo = 4.5, origem }) {
    for (const n of [texto, fundo, base].filter(Boolean)) {
      if (!n.startsWith('#') && n !== 'white' && n !== 'black' && !usados.has(n) && !resolverCor.config(n)) faltando.push(n);
    }
    const fundoHex = alfa < 1 ? comporSobre(hex(fundo), alfa, hex(base)) : hex(fundo);
    const textoHex = hex(texto);
    const razao = Math.round(contrastRatio(textoHex, fundoHex) * 100) / 100;
    pares.push({
      nome,
      tema,
      texto: `${texto} ${textoHex}`,
      fundo: alfa < 1 ? `${fundo}/${Math.round(alfa * 100)} sobre ${base} ${fundoHex}` : `${fundo} ${fundoHex}`,
      razao,
      minimo,
      passa: razao >= minimo,
      origem,
    });
  }

  // 1) Selos de status: lê as classes reais de lib/*Status.ts.
  for (const e of lerEstilosStatus()) {
    const { claro, escuro } = parsearEstilo(e.classes);
    const dominio = DOMINIOS[e.registro] ?? e.registro;
    const nome = `Selo ${dominio} ${e.chave}`;
    add({ nome, tema: 'claro', texto: claro.text, fundo: claro.bg, origem: e.arquivo });
    add({ nome, tema: 'escuro', texto: escuro.text, fundo: escuro.bg, base: 'slate-900', alfa: escuro.alfa, origem: e.arquivo });
  }

  // 2) Selo de formato do BookCard (classes literais no componente).
  const bookCard = readFileSync(path.join(FRONT, 'src/components/BookCard.tsx'), 'utf8');
  for (const [rotulo, classes] of [
    ['Físico', "bg-brand-100 text-brand-700 dark:bg-brand-600/20 dark:text-brand-300"],
    ['Digital', "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"],
  ]) {
    if (!bookCard.includes(classes)) throw new Error(`BookCard.tsx não contém mais as classes do selo ${rotulo}`);
    const { claro, escuro } = parsearEstilo(classes);
    const nome = `Selo formato ${rotulo}`;
    add({ nome, tema: 'claro', texto: claro.text, fundo: claro.bg, origem: 'frontend/src/components/BookCard.tsx' });
    add({ nome, tema: 'escuro', texto: escuro.text, fundo: escuro.bg, base: 'slate-900', alfa: escuro.alfa, origem: 'frontend/src/components/BookCard.tsx' });
  }

  // 3) Pares globais de index.css.
  const [claroBody, escuroBody] = hexFoco.body;
  add({ nome: 'Texto base do body', tema: 'claro', texto: claroBody.texto, fundo: claroBody.fundo, origem: 'frontend/src/index.css' });
  add({ nome: 'Texto base do body', tema: 'escuro', texto: escuroBody.texto, fundo: escuroBody.fundo, origem: 'frontend/src/index.css' });
  add({ nome: 'Foco (outline)', tema: 'claro', texto: hexFoco.claro, fundo: 'white', minimo: 3, origem: 'frontend/src/index.css' });
  add({ nome: 'Foco (outline)', tema: 'escuro', texto: hexFoco.escuro, fundo: 'slate-900', minimo: 3, origem: 'frontend/src/index.css' });

  // 4) Texto, links e botões (classes literais nos componentes; ver docs/figma-staging/components.md).
  const C = 'frontend/src/components';
  const L = 'frontend/src/layout';
  const T = (nome, claro, escuro, origem, minimo) => {
    // claro/escuro: [texto, fundo, base?, alfa?]
    if (claro && escuro && claro[0] === escuro[0] && claro[1] === escuro[1] && !escuro[2]) {
      add({ nome, tema: 'ambos', texto: claro[0], fundo: claro[1], minimo, origem });
      return;
    }
    if (claro) add({ nome, tema: 'claro', texto: claro[0], fundo: claro[1], minimo, origem });
    if (escuro) add({ nome, tema: 'escuro', texto: escuro[0], fundo: escuro[1], base: escuro[2], alfa: escuro[3], minimo, origem });
  };
  T('Título (slate-800 / slate-100) no cartão', ['slate-800', 'white'], ['slate-100', 'slate-900'], `${C}/StatCard.tsx`);
  T('Texto secundário (slate-600 / slate-400) no cartão', ['slate-600', 'white'], ['slate-400', 'slate-900'], `${L}/Header.tsx`);
  T('Texto de apoio (slate-500 / slate-400) no cartão', ['slate-500', 'white'], ['slate-400', 'slate-900'], `${C}/StatCard.tsx`);
  T('Texto secundário no fundo do leitor (slate-600 / slate-300)', ['slate-600', 'cream-50'], ['slate-300', 'slate-950'], `${C}/CustomerPageParts.tsx`);
  T('Link brand-600 / brand-400 (rodapé)', ['brand-600', 'white'], ['brand-400', 'slate-900'], `${L}/CustomerLayout.tsx`);
  T('Preço brand-700 / brand-400 (BookCard)', ['brand-700', 'white'], ['brand-400', 'slate-900'], `${C}/BookCard.tsx`);
  T('Breadcrumb brand-700 / brand-300', ['brand-700', 'cream-50'], ['brand-300', 'slate-950'], `${C}/Breadcrumb.tsx`);
  T('Disponível (emerald)', ['emerald-700', 'white'], ['emerald-400', 'slate-900'], `${C}/BookCard.tsx`);
  T('Esgotado (red)', ['red-700', 'white'], ['red-400', 'slate-900'], `${C}/BookCard.tsx`);
  T('Botão primário: branco em brand-600', ['white', 'brand-600'], ['white', 'brand-600'], `${C}/BookFormModal.tsx`);
  T('Botão primário hover: branco em brand-700', ['white', 'brand-700'], ['white', 'brand-700'], `${C}/BookFormModal.tsx`);
  T('Item ativo da Sidebar: branco em brand-600', ['white', 'brand-600'], ['white', 'brand-600'], `${L}/Sidebar.tsx`);
  T('Botão "Ver livro" (banner): branco em orange-700', ['white', 'orange-700'], ['white', 'orange-700'], `${C}/BestsellerBanner.tsx`);
  T('Botão perigo (confirm) e toast de erro: branco em red-600', ['white', 'red-600'], ['white', 'red-600'], 'frontend/src/feedback/FeedbackProvider.tsx');
  T('Toast info: branco em slate-800 (claro) / slate-700 (escuro)', ['white', 'slate-800'], ['white', 'slate-700'], 'frontend/src/feedback/FeedbackProvider.tsx');
  T('Erro inline (ErrorMessage): red-700 em red-50 / red-300 em red-950/30', ['red-700', 'red-50'], ['red-300', 'red-950', 'slate-950', 0.3], `${C}/CustomerPageParts.tsx`);
  T('Faixa de erro dos modais: red-700 em red-50 / red-300 em red-950', ['red-700', 'red-50'], ['red-300', 'red-950'], `${C}/BookFormModal.tsx`);
  T('Alerta âmbar (PriceAdjustmentModal)', ['amber-900', 'amber-50'], ['amber-100', 'amber-950', 'slate-900', 0.4], `${C}/PriceAdjustmentModal.tsx`);
  T('Ícone inativo do CustomerSidebar (elemento gráfico)', ['slate-500', 'cream-100'], ['slate-400', 'slate-900'], `${L}/CustomerSidebar.tsx`, 3);
  T('Ícone ativo do CustomerSidebar (elemento gráfico)', ['brand-600', 'white'], ['brand-400', 'slate-800'], `${L}/CustomerSidebar.tsx`, 3);
  T('Botão de busca (gradiente): branco em pink-700', ['white', 'pink-700'], ['white', 'pink-700'], 'frontend/src/pages/customer/CatalogPage.tsx');
  T('Botão de sucesso: branco em emerald-700', ['white', 'emerald-700'], ['white', 'emerald-700'], 'frontend/src/pages/customer/BookDetailPage.tsx');

  // 5) Hex livres do BookExperienceModal.
  const modal = readFileSync(path.join(FRONT, 'src/components/BookExperienceModal.tsx'), 'utf8');
  for (const h of ['#f6f3ec', '#6f6a62', '#76593f', '#1d1b18']) {
    if (!modal.includes(h)) throw new Error(`BookExperienceModal.tsx não contém mais ${h}`);
  }
  const O = `${C}/BookExperienceModal.tsx`;
  add({ nome: 'Modal do livro: rótulo #6f6a62', tema: 'claro', texto: '#6f6a62', fundo: '#f6f3ec', origem: O });
  add({ nome: 'Modal do livro: destaque #76593f', tema: 'claro', texto: '#76593f', fundo: '#f6f3ec', origem: O });
  add({ nome: 'Modal do livro: título #1d1b18', tema: 'claro', texto: '#1d1b18', fundo: '#f6f3ec', origem: O });
  add({ nome: 'Modal do livro: rótulo slate-400 no escuro', tema: 'escuro', texto: 'slate-400', fundo: 'slate-900', origem: O });

  if (faltando.length) throw new Error(`Tokens de contraste que não existem no código: ${[...new Set(faltando)].join(', ')}`);
  return pares;
}

// ---------------------------------------------------------------- principal

export async function construirTokens() {
  const config = (await import(pathToFileURL(path.join(FRONT, 'tailwind.config.js')).href)).default;
  const req = createRequire(path.join(FRONT, 'package.json'));
  const resolveConfig = req('tailwindcss/resolveConfig');
  const tema = resolveConfig({ ...config, content: [] }).theme;

  const css = readFileSync(path.join(FRONT, 'src/index.css'), 'utf8');
  const fontes = arquivos(path.join(FRONT, 'src'));
  const uso = varrer(fontes.map((f) => readFileSync(f, 'utf8')));

  // Cores: brand/cream do config; paleta default só do que foi usado.
  const corDe = (nome) => {
    if (nome === 'white') return '#ffffff';
    if (nome === 'black') return '#000000';
    const [fam, tom] = nome.split('-');
    return String(tema.colors[fam][tom]).toLowerCase();
  };
  const noConfig = (nome) => {
    const [fam, tom] = nome.split('-');
    return Boolean(config.theme.extend.colors[fam]?.[tom]);
  };
  const resolver = Object.assign(corDe, { config: noConfig });

  const cores = { brand: {}, cream: {}, tailwind: {}, outros: {} };
  for (const fam of ['brand', 'cream']) {
    for (const [tom, hex] of Object.entries(config.theme.extend.colors[fam])) cores[fam][tom] = hex.toLowerCase();
  }
  const usados = new Set(uso.usoCor.keys());
  for (const nome of [...usados].sort()) {
    if (nome === 'white' || nome === 'black') {
      cores.outros[nome] = corDe(nome);
      continue;
    }
    const [fam, tom] = nome.split('-');
    if (fam === 'brand' || fam === 'cream') continue;
    (cores.tailwind[fam] ??= {})[tom] = corDe(nome);
  }
  cores.hexLivresNoCodigo = [...uso.hexLivres].sort();

  // Tipografia.
  const limpa = (f) => f.map((s) => s.replace(/^"|"$/g, ''));
  const familias = {};
  for (const k of ['sans', 'serif']) familias[k] = limpa(config.theme.extend.fontFamily[k]);
  if (uso.familiasFonte.has('mono')) familias.mono = limpa(tema.fontFamily.mono);
  const escala = {};
  for (const k of [...uso.tamanhos]) {
    const [tam, extra] = tema.fontSize[k];
    escala[k] = { tamanho: tam, tamanhoPx: parseFloat(tam) * 16, alturaLinha: extra.lineHeight };
  }
  const pesos = {};
  for (const k of [...uso.pesos]) pesos[k] = Number(tema.fontWeight[k]);
  const tracking = {};
  for (const k of [...uso.trackings]) tracking[k] = k.startsWith('[') ? k.slice(1, -1) : tema.letterSpacing[k];

  const familiaBody = css.match(/body\s*\{[^}]*font-family:\s*([^;]+);/)[1].split(',').map((s) => s.trim().replace(/^'|'$/g, ''));

  // Espaçamento, raios, sombras.
  const espacamento = {};
  for (const k of [...uso.espacos]) {
    const v = tema.spacing[k];
    espacamento[k] = { rem: v, px: parseFloat(v) * 16 };
  }
  const raios = {};
  for (const k of [...uso.raios]) {
    const v = tema.borderRadius[k];
    raios[k === 'DEFAULT' ? 'rounded' : `rounded-${k}`] = { valor: v, px: v.endsWith('rem') ? parseFloat(v) * 16 : null };
  }
  const sombras = {};
  for (const k of [...uso.sombras]) sombras[k === 'DEFAULT' ? 'shadow' : `shadow-${k}`] = tema.boxShadow[k];

  // Pares globais lidos do index.css.
  const bodyClaro = css.match(/body\s*\{[^}]*background-color:\s*(#[0-9a-f]{6});[^}]*color:\s*(#[0-9a-f]{6});/i);
  const bodyEscuro = css.match(/\.dark body\s*\{[^}]*background-color:\s*(#[0-9a-f]{6});[^}]*color:\s*(#[0-9a-f]{6});/i);
  const focoClaro = css.match(/:focus-visible\s*\{[^}]*outline:\s*2px solid (#[0-9a-f]{6})/i)[1];
  const focoEscuro = css.match(/\.dark :focus-visible\s*\{[^}]*outline-color:\s*(#[0-9a-f]{6})/i)[1];
  const globais = {
    body: [
      { texto: bodyClaro[2].toLowerCase(), fundo: bodyClaro[1].toLowerCase() },
      { texto: bodyEscuro[2].toLowerCase(), fundo: bodyEscuro[1].toLowerCase() },
    ],
    claro: focoClaro.toLowerCase(),
    escuro: focoEscuro.toLowerCase(),
  };

  const contraste = montarContraste(resolver, usados, globais);

  return ordenar({
    meta: {
      fonte: [
        'frontend/tailwind.config.js',
        'frontend/src/index.css',
        'frontend/src/**/*.{ts,tsx} (varredura de classes)',
        'frontend/node_modules/tailwindcss (resolveConfig: valores default do Tailwind 3)',
        'frontend/src/lib/*Status.ts (pares de contraste dos selos)',
      ],
      tailwind: JSON.parse(readFileSync(path.join(FRONT, 'node_modules/tailwindcss/package.json'), 'utf8')).version,
      observacoes: [
        'colors.tailwind lista apenas as cores da paleta default realmente usadas em classes do front.',
        'spacing considera classes p*, m*, gap* e space-*; larguras/alturas (w-, h-) não entram.',
        'contrast: fundo translúcido (ex.: /20) é composto sobre o fundo indicado em "sobre", em sRGB.',
      ],
    },
    darkMode: config.darkMode,
    colors: cores,
    typography: {
      fontFamily: familias,
      bodyFontFamilyCss: familiaBody,
      fontSize: escala,
      fontWeight: pesos,
      letterSpacing: tracking,
    },
    spacing: espacamento,
    radii: raios,
    shadows: sombras,
    contrast: contraste,
  });
}

async function main() {
  const tokens = await construirTokens();
  mkdirSync(path.dirname(SAIDA), { recursive: true });
  writeFileSync(SAIDA, JSON.stringify(tokens, null, 2) + '\n', 'utf8');
  console.log(`Gerado ${rel(SAIDA)} (${tokens.contrast.length} pares de contraste)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
