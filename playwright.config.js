// Testes do IT Hub (#regra-1 em AGENTS.md). Rodar: npx playwright test
const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', browserName: 'chromium' },
  webServer: { command: 'node tests/server.js', url: 'http://localhost:4173/index.html', reuseExistingServer: true },
});
