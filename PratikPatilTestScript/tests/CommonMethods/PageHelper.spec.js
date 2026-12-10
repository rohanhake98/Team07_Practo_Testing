/**
 * Shared Playwright interaction and parsing helpers for Lab Tests pages.
 */
class PageHelper {
  constructor(page) {
    this.page = page;
  }

  async waitForVisible(locator, timeoutMs = 15000) {
    await locator.waitFor({ state: 'visible', timeout: timeoutMs });
  }

  async clickWhenVisible(locator, timeoutMs = 15000) {
    await this.waitForVisible(locator, timeoutMs);
    await locator.click();
  }

  async typeSequentially(locator, text, delayMs = 40) {
    await this.waitForVisible(locator);
    await locator.click();
    await locator.fill('');
    await locator.pressSequentially(text, { delay: delayMs });
  }

  async getTrimmedText(locator) {
    await this.waitForVisible(locator);
    return (await locator.innerText()).trim();
  }

  /**
   * Extracts numeric rupees from formatted text such as "₹420" or "₹ 1300.00".
   */
  parseCurrency(priceText) {
    const match = String(priceText).replace(/,/g, '').match(/\d+(?:\.\d+)?/);
    if (!match) {
      throw new Error(`Unable to parse currency amount from "${priceText}"`);
    }
    return Number.parseFloat(match[0]);
  }
}

module.exports = { PageHelper };
