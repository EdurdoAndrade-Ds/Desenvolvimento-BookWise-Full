#!/usr/bin/env node
/**
 * Extrai os tokens de frontend/tailwind.config.js (resolveConfig) e de frontend/src/index.css e calcula
 * o contraste de pares texto/fundo usados no código (classes citadas em docs/ux/INVENTARIO.md §3–4).
 * Saída: docs/figma-staging/tokens.json. Uso: node tools/figma-staging/tokens.mjs
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DOCS_DIR, FRONTEND } from './lib.mjs';

const req = createRequire(path.join(FRONTEND, 'package.json'));
const resolveConfig = req('tailwindcss/resolveConfig');
const cfg = (await import(pathToFileURL(path.join(FRONTEND, 'tailwind.config.js')).href)).default;
const theme = resolveConfig(cfg).theme;

const brand = cfg.theme.extend.colors.brand;
const cream = cfg.theme.extend.colors.cream;
const P = theme.colors;
const C = {
  white: '#ffffff',
  'brand-50': brand[50], 'brand-100': brand[100], 'brand-300': brand[300], 'brand-400': brand[400], 'brand-500': brand[500],
  'brand-600': brand[600], 'brand-700': brand[700], 'brand-800': brand[800], 'brand-900': brand[900], 'brand-950': brand[950],
  'cream-50': cream[50], 'cream-100': cream[100], 'cream-200': cream[200], 'cream-300': cream[300],
  'slate-50': P.slate[50], 'slate-100': P.slate[100], 'slate-200': P.slate[200], 'slate-300': P.slate[300], 'slate-400': P.slate[400],
  'slate-500': P.slate[500], 'slate-600': P.slate[600], 'slate-800': P.slate[800], 'slate-900': P.slate[900], 'slate-950': P.slate[950],
  'emerald-700': P.emerald[700], 'emerald-800': P.emerald[800],
  'amber-50': P.amber[50], 'amber-900': P.amber[900], 'amber-100': P.amber[100],
  'red-50': P.red[50], 'red-700': P.red[700], 'red-300': P.red[300],
  'orange-700': P.orange[700], 'pink-700': P.pink[700],
  'body-claro': '#f6f7fb', 'body-escuro': '#0b1220', 'texto-claro': '#1f2937', 'texto-escuro': '#e2e8f0',
  'modal-livro-fundo': '#f6f3ec', 'modal-livro-texto': '#1d1b18', 'modal-livro-rotulo': '#6f6a62', 'modal-livro-destaque': '#76593f', 'modal-livro-botao': '#2a211b',
  'foco-claro': '#1a4bb0', 'foco-escuro': '#a9c8ff',
};
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
};
const hex = (n) => C[n].toLowerCase();

/** [tema, texto, fundo, uso, onde, mínimo] */
const PARES = [
  ['claro', 'texto-claro', 'body-claro', 'Texto base', 'index.css (body)', 4.5],
  ['escuro', 'texto-escuro', 'body-escuro', 'Texto base', 'index.css (body)', 4.5],
  ['claro', 'slate-800', 'white', 'Títulos em cartões', 'páginas', 4.5],
  ['escuro', 'slate-100', 'slate-900', 'Títulos em cartões', 'páginas', 4.5],
  ['claro', 'slate-600', 'white', 'Texto secundário', 'páginas', 4.5],
  ['escuro', 'slate-400', 'slate-900', 'Texto secundário', 'páginas', 4.5],
  ['claro', 'slate-500', 'white', 'Texto de apoio', 'páginas', 4.5],
  ['claro', 'white', 'brand-600', 'Botão primário', 'botões', 4.5],
  ['claro', 'white', 'brand-700', 'Botão primário (hover)', 'botões', 4.5],
  ['claro', 'brand-600', 'white', 'Link', 'Voltar ao catálogo', 4.5],
  ['escuro', 'brand-400', 'slate-900', 'Link', 'Voltar ao catálogo', 4.5],
  ['claro', 'white', 'emerald-700', 'Botão Comprar/Pagar', 'BookDetailPage, MyFinesPage', 4.5],
  ['claro', 'white', 'orange-700', 'Botão "Ver livro"', 'BestsellerBanner', 4.5],
  ['claro', 'white', 'pink-700', 'Botão "Buscar"', 'CatalogPage', 4.5],
  ['claro', 'red-700', 'red-50', 'Erro', 'ErrorMessage', 4.5],
  ['escuro', 'red-300', 'slate-950', 'Erro (aproximação sobre o fundo escuro, sem composição do /30)', 'ErrorMessage', 4.5],
  ['claro', 'amber-900', 'amber-50', 'Alerta âmbar', 'PriceAdjustmentModal', 4.5],
  ['escuro', 'amber-100', 'slate-950', 'Alerta âmbar (aproximação sobre o fundo escuro)', 'PriceAdjustmentModal', 4.5],
  ['claro', 'modal-livro-rotulo', 'modal-livro-fundo', 'Rótulo no modal do livro', 'BookExperienceModal', 4.5],
  ['claro', 'modal-livro-destaque', 'modal-livro-fundo', 'Destaque no modal do livro', 'BookExperienceModal', 4.5],
  ['claro', 'foco-claro', 'white', 'Anel de foco (elemento gráfico)', 'index.css :focus-visible', 3],
  ['escuro', 'foco-escuro', 'slate-900', 'Anel de foco (elemento gráfico)', 'index.css :focus-visible', 3],
].map(([tema, t, f, uso, onde, min]) => {
  const r = ratio(hex(t), hex(f));
  return { tema, texto: `${t} ${hex(t)}`, fundo: `${f} ${hex(f)}`, uso, onde, razao: r, minimo: min, passa: r >= min };
});

const tokens = {
  $descricao: 'Tokens extraídos de frontend/tailwind.config.js e frontend/src/index.css. Formato: grupo > nome > valor. Tema escuro por classe `dark` (darkMode: "class").',
  cores: {
    brand: Object.fromEntries(Object.entries(brand).map(([k, v]) => [k, v.toLowerCase()])),
    cream: Object.fromEntries(Object.entries(cream).map(([k, v]) => [k, v.toLowerCase()])),
  },
  coresTailwindUsadas: {
    $nota: 'Valores da paleta padrão do Tailwind citados em docs/ux/INVENTARIO.md §3.',
    ...Object.fromEntries(Object.entries(C).filter(([k]) => /^(slate|emerald|amber|red|orange|pink)-/.test(k)).map(([k, v]) => [k, v.toLowerCase()])),
  },
  superficies: {
    claro: { body: C['body-claro'], leitor: hex('cream-50'), cartao: '#ffffff', borda: hex('slate-200'), bordaLeitor: hex('cream-200'), texto: C['texto-claro'], titulo: hex('slate-800') },
    escuro: { body: C['body-escuro'], leitor: hex('slate-950'), cartao: hex('slate-900'), borda: hex('slate-800'), texto: C['texto-escuro'], titulo: hex('slate-100') },
  },
  tipografia: {
    familia: {
      sans: theme.fontFamily.sans.join(', '),
      serif: theme.fontFamily.serif.join(', '),
      mono: 'mono padrão do Tailwind (só ISBN do admin e prévia do reajuste)',
    },
    arquivos: { sans: '@fontsource-variable/dm-sans (auto-hospedada, pesos 100–1000)', serif: 'Playfair Display via Google Fonts (index.html), pesos 500/600/700' },
    escala: { xs: '12px', sm: '14px', base: '16px', lg: '18px', xl: '20px', '2xl': '24px', '3xl': '30px', '4xl': '36px' },
    pesos: [400, 500, 600, 700, 800],
  },
  espacamento: { $nota: 'Escala padrão do Tailwind (4px).', base: '4px', maisUsados: ['gap-2/3/4', 'p-4/5/6', 'px-4 py-2 (botões)', 'px-6 py-4/5 (modais)', 'space-y-3/4/5/6/10'], larguraLeitor: 'max-w-6xl (1152px) com px-4 sm:px-6 lg:px-10', alvoMinimoToque: '44x44px' },
  raios: { DEFAULT: '4px', md: '6px', lg: '8px (inputs, botões)', xl: '12px (cartões, modais)', '2xl': '16px (cards de livro)', '3xl': '24px (hero, detalhe, modal do livro)', full: '9999px (pills, busca, avatar)' },
  sombras: { sm: theme.boxShadow.sm, lg: theme.boxShadow.lg, xl: theme.boxShadow.xl, '2xl': theme.boxShadow['2xl'] },
  foco: { claro: '2px solid #1a4bb0, offset 2px', escuro: '2px solid #a9c8ff, offset 2px', seletor: ':focus-visible' },
  breakpoints: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
  contraste: { $metodo: 'Razão WCAG 2.x. Mínimo 4,5:1 para texto e 3:1 para elementos gráficos. Pares escuros sobre fundo translúcido foram aproximados pelo fundo sólido indicado.', pares: PARES },
};
fs.mkdirSync(DOCS_DIR, { recursive: true });
fs.writeFileSync(path.join(DOCS_DIR, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n');
console.log(`tokens.json gerado: ${PARES.length} pares de contraste.`);
PARES.filter((p) => !p.passa).forEach((p) => console.log(`  abaixo do mínimo → ${p.tema}: ${p.texto} sobre ${p.fundo}: ${p.razao} (${p.uso})`));
