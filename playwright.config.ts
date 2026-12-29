import { defineConfig } from '@playwright/test';
const baseURL = 'http://127.0.0.1:4189';
export default defineConfig({
  use: {
    baseURL,
    channel: process.env.CI ? 'chromium' : 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4189 --strictPort',
    url: baseURL,
  },
  testDir: 'tests',
});
