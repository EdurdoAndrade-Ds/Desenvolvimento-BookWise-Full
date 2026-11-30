import { defineConfig } from '@playwright/test';

// Captura de telas para a documentacao de UX (npm run prints).
// A API e simulada com page.route em e2e/mockApi.ts: nada sobe nem altera o back-end.
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.prints.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'off',
    launchOptions: {
      // WebGL por software: a estante 3D renderiza em maquinas sem GPU.
      args: [
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
        '--use-gl=angle',
      ],
    },
  },
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
