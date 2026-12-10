const { expect } = require('@playwright/test');
const { PageHelper } = require('../CommonMethods/PageHelper.spec');
const { LabTestsPage } = require('../PageObjects/LabTestsPage.spec');

/**
 * Business actions for Practo Lab Tests catalog browsing and guest cart management.
 */
class LabCartActions {
  constructor(page) {
    this.page = page;
    this.helper = new PageHelper(page);
    this.labPage = new LabTestsPage(page);
  }

  async dismissSearchBackdropIfOpen() {
    const backdrop = this.page.locator('.c-search-suggestions-backdrop');
    if ((await backdrop.count()) > 0 && (await backdrop.isVisible())) {
      await backdrop.click({ force: true });
    }
  }

  async openLabTestsPage(labTestsUrl) {
    // Wait for Practo's initial cart hydration request (when triggered) so ADD TO CART clicks don't race with it.
    const initialCartSync = this.page
      .waitForResponse((resp) => resp.url().includes('/dxapi/order/') && resp.url().includes('/cart'), {
        timeout: 5000,
      })
      .catch(() => {});
    await this.page.goto(labTestsUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await this.page.waitForLoadState('load');
    await this.helper.waitForVisible(this.labPage.pageHeading, 20000);
    await this.helper.waitForVisible(this.labPage.topBookedHeading, 20000);
    await initialCartSync;
    await this.dismissSearchBackdropIfOpen();
  }

  async getTopBookedCardDetails(testTitle) {
    const card = this.labPage.getTopTestCardByTitle(testTitle);
    await this.helper.waitForVisible(card);

    const catalogTitle = await this.helper.getTrimmedText(card.locator('.c-toptest__title'));
    const priceText = await this.helper.getTrimmedText(card.locator('span.o-font-size--18'));
    const actionLabel = await this.helper.getTrimmedText(card.locator('.c-cart-button'));

    return {
      title: catalogTitle,
      price: this.helper.parseCurrency(priceText),
      actionLabel,
    };
  }

  async clickTopBookedAction(testTitle) {
    await this.dismissSearchBackdropIfOpen();
    const card = this.labPage.getTopTestCardByTitle(testTitle);
    const actionButton = card.locator('.c-cart-button');
    await this.helper.clickWhenVisible(actionButton);
  }

  /**
   * Adds a Top Booked test and waits until its button transitions from ADD TO CART to REMOVE.
   */
  async addTopBookedTest(testTitle) {
    const detailsBeforeAdd = await this.getTopBookedCardDetails(testTitle);
    if (detailsBeforeAdd.actionLabel.toUpperCase() === 'ADD TO CART') {
      await this.clickTopBookedAction(testTitle);
      const card = this.labPage.getTopTestCardByTitle(testTitle);
      await expect(card.locator('.c-cart-button')).toHaveText(/^\s*REMOVE\s*$/i, { timeout: 15000 });
      await this.ensureCartPopoverOpen();
      await this.helper.waitForVisible(this.labPage.getCartItemRowByTitle(testTitle), 15000);
      await this.helper.waitForVisible(this.labPage.cartTotalAmount, 15000);
    }
    return detailsBeforeAdd;
  }

  /**
   * Searches via the omni-search input, opens the first matching test detail page, and captures its title/price before adding to cart.
   */
  async searchAndAddTestFromDetailPage(searchQuery) {
    await this.helper.typeSequentially(this.labPage.testSearchInput, searchQuery);
    const firstSuggestion = this.labPage.searchSuggestionItems.first();
    await this.helper.clickWhenVisible(firstSuggestion);

    await this.helper.waitForVisible(this.labPage.detailPageHeading, 15000);
    await this.helper.waitForVisible(this.labPage.detailPagePrice, 15000);

    const detailTitle = await this.helper.getTrimmedText(this.labPage.detailPageHeading);
    const detailPriceText = await this.helper.getTrimmedText(this.labPage.detailPagePrice);
    const detailPrice = this.helper.parseCurrency(detailPriceText);

    await this.helper.clickWhenVisible(this.labPage.detailAddToCartButton, 15000);
    await this.helper.waitForVisible(this.labPage.cartItemRows.first(), 15000);
    // Detail-page cart renders a skeleton placeholder for Total until the cart pricing API resolves.
    await this.helper.waitForVisible(this.labPage.cartTotalAmount, 15000);

    return {
      title: detailTitle,
      price: detailPrice,
    };
  }

  async getGlobalCartBadgeCount() {
    const badgeCount = await this.labPage.globalCartBadgeCount.count();
    if (badgeCount === 0) return 0;

    const rawCount = await this.helper.getTrimmedText(this.labPage.globalCartBadgeCount);
    return Number.parseInt(rawCount, 10);
  }

  async ensureCartPopoverOpen() {
    const isAlreadyOpen = (await this.labPage.cartUpperHeader.count()) > 0 && (await this.labPage.cartUpperHeader.isVisible());
    if (isAlreadyOpen) return;

    await this.helper.clickWhenVisible(this.labPage.globalCartTrigger);
    await this.helper.waitForVisible(this.labPage.cartUpperHeader, 10000);
  }

  async getCartSnapshot() {
    await this.ensureCartPopoverOpen();
    await this.helper.waitForVisible(this.labPage.cartHeaderCountText);

    const headerCountText = await this.helper.getTrimmedText(this.labPage.cartHeaderCountText);
    const rowCount = await this.labPage.cartItemRows.count();
    if (rowCount > 0) {
      await this.helper.waitForVisible(this.labPage.cartTotalAmount, 15000);
    }

    const cartTests = [];
    for (let index = 0; index < rowCount; index += 1) {
      const row = this.labPage.cartItemRows.nth(index);
      const testTitle = await this.helper.getTrimmedText(row.locator('.c-testitem__title'));
      const testPriceText = await this.helper.getTrimmedText(row.locator('.c-testitem__secondary span'));
      cartTests.push({
        title: testTitle,
        price: this.helper.parseCurrency(testPriceText),
      });
    }

    const hasPickupRow = (await this.labPage.cartPickupCharge.count()) > 0;
    const pickupCharges = hasPickupRow
      ? this.helper.parseCurrency(await this.helper.getTrimmedText(this.labPage.cartPickupCharge))
      : 0;

    const hasTotalRow = (await this.labPage.cartTotalAmount.count()) > 0;
    const total = hasTotalRow
      ? this.helper.parseCurrency(await this.helper.getTrimmedText(this.labPage.cartTotalAmount))
      : 0;

    const isCheckoutDisabled = (await this.labPage.disabledCheckoutBlock.count()) > 0;
    const isCheckoutEnabled = !isCheckoutDisabled && (await this.labPage.proceedToCheckoutLink.count()) > 0;

    return {
      headerCountText,
      cartTests,
      pickupCharges,
      total,
      isCheckoutDisabled,
      isCheckoutEnabled,
    };
  }

  async removeCartItemByTitle(itemTitle) {
    await this.ensureCartPopoverOpen();
    const row = this.labPage.getCartItemRowByTitle(itemTitle);
    const removeIcon = row.locator('i.icon-ic_cross');
    const previousCount = await this.labPage.cartItemRows.count();

    await this.helper.clickWhenVisible(removeIcon);
    await this.page.waitForFunction(
      (expectedCount) => document.querySelectorAll('.c-testitem__wrap').length === expectedCount,
      previousCount - 1,
      { timeout: 10000 }
    );
  }

  async removeAllCartItems() {
    await this.ensureCartPopoverOpen();
    let remaining = await this.labPage.cartItemRows.count();
    while (remaining > 0) {
      const firstRemoveIcon = this.labPage.cartItemRows.first().locator('i.icon-ic_cross');
      await this.helper.clickWhenVisible(firstRemoveIcon);
      await this.page.waitForFunction(
        (expectedCount) => document.querySelectorAll('.c-testitem__wrap').length === expectedCount,
        remaining - 1,
        { timeout: 10000 }
      );
      remaining -= 1;
    }
  }
}

module.exports = { LabCartActions };
