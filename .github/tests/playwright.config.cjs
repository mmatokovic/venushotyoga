const { defineConfig, devices } = require('@playwright/test');
const { resolve } = require("node:path");

module.exports = defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.cjs',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4180',
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    cwd: resolve(__dirname, "../.."),
    command: 'python3 .github/scripts/serve.py 4180',
    url: 'http://127.0.0.1:4180',
    reuseExistingServer: false,
  },
});
