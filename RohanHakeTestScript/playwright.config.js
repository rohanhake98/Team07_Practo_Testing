const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  timeout: 120000,

  workers: 1,

  use: {
    browserName: 'chromium',
    channel: 'chrome',
    headless: false,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },

  reporter: 'html',
});
