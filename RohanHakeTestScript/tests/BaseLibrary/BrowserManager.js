const { chromium } = require('@playwright/test');

async function createBrowserSession(options = {}) {
  const headless = options.headless ?? process.env.HEADLESS !== 'false';
  const launchOptions = { headless };
  if (options.channel) {
    launchOptions.channel = options.channel;
  }

  const browser = await chromium.launch(launchOptions);
  const context = await browser.newContext();
  const page = await context.newPage();

  return { browser, context, page };
}

async function closeBrowserSession(browser) {
  // Guard against teardown errors if a scenario failed before browser creation.
  await browser?.close();
}

module.exports = {
  createBrowserSession,
  closeBrowserSession,
};
