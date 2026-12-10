const { chromium, firefox, webkit } = require('@playwright/test');

const BROWSER_TYPES = { chromium, firefox, webkit };

/**
 * Manages Playwright browser, context, and page lifecycle for Cucumber scenarios.
 */
class BrowserManager {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
  }

  /**
   * Launches the configured browser and opens a clean guest context.
   */
  async launch(options = {}) {
    const browserName = (options.browserName || process.env.BROWSER || 'chromium').toLowerCase();
    const browserType = BROWSER_TYPES[browserName];
    if (!browserType) {
      throw new Error(`Unsupported browser "${browserName}". Expected one of: ${Object.keys(BROWSER_TYPES).join(', ')}`);
    }

    // Practo serves an Akamai challenge page to headless Chromium, so headed mode is default unless HEADLESS=true.
    const headless = options.headless ?? process.env.HEADLESS === 'true';

    this.browser = await browserType.launch({ headless });
    this.context = await this.browser.newContext({
      viewport: options.viewport ?? { width: 1440, height: 900 },
    });
    this.page = await this.context.newPage();
    return this.page;
  }

  /**
   * Closes the active browser instance cleanly.
   */
  async close() {
    await this.context?.close();
    await this.browser?.close();
    this.page = null;
    this.context = null;
    this.browser = null;
  }
}

module.exports = { BrowserManager };
