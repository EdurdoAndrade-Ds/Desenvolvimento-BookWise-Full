// Caminhos e constantes compartilhados. O Playwright vem do node_modules do front.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '../../..');
/** FIGMA_STAGING_FRONTEND aponta para outro checkout do front (só nas capturas "Antes"). */
export const FRONTEND = process.env.FIGMA_STAGING_FRONTEND ?? path.join(ROOT, 'frontend');
export const OUT_DIR = path.join(ROOT, 'docs/figma-staging');
export const PORT = 5199;
export const APP_ORIGIN = `http://localhost:${PORT}`;

/** Relógio fixo: 30/11/2026 12:00 em Brasília. */
export const FIXED_NOW = '2026-11-30T15:00:00.000Z';

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

export const FONT_FILES = [
  {
    file: 'dm-sans-latin-wght-normal.woff2',
    range: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  },
  {
    file: 'dm-sans-latin-ext-wght-normal.woff2',
    range: 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
  },
];

export const fontsDir = () =>
  path.join(FRONTEND, 'node_modules/@fontsource-variable/dm-sans/files');

export function loadPlaywright() {
  const require = createRequire(path.join(FRONTEND, 'package.json'));
  return require('@playwright/test');
}
