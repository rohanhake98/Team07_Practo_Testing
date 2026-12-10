/**
 * Page Object for Practo Lab Tests catalog, search, and guest cart.
 * Grouped simply by locator type: getByRole, getByPlaceholder, getByText, CSS, and XPath.
 */
class LabTestsPage {
  constructor(page) {
    this.page = page;

    // 1. getByRole
    this.pageHeading = page.getByRole('heading', { name: 'Book Lab Tests Online' });
    this.proceedToCheckoutLink = page.getByRole('link', { name: 'Proceed to Checkout' });

    // 2. getByPlaceholder
    this.locationSearchInput = page.getByPlaceholder('Select any city or locality');
    this.testSearchInput = page.getByPlaceholder('Search for tests, packages & profiles');

    // 3. getByText
    this.topBookedHeading = page.getByText('Top Booked Diagnostic Tests', { exact: true });
    this.yourCartTitle = page.getByText('Your Cart', { exact: true });
    this.detailAddToCartButton = page.locator('.c-qc__button-wrapper').getByText('Add to Cart', { exact: true });

    // 4. CSS Selectors
    this.searchSuggestionItems = page.locator('.c-suggestion--omni');
    this.topTestCards = page.locator('.c-top-test-card');
    this.detailPageHeading = page.locator('.dg-six h1');
    this.detailPagePrice = page.locator('.dg-six .o-font-size--22.u-font-bold.o-f-color--primary');
    this.globalCartTrigger = page.locator('.c-global-cart');
    this.globalCartBadgeCount = page.locator('.c-global-cart__badge-count');
    this.cartPopover = page.locator('.c-searchbar__cart-popover');
    this.cartUpperHeader = page.locator('.c-shopping-cart__upper-wrapper');
    this.cartItemRows = page.locator('.c-testitem__wrap');
    this.cartPickupCharge = page.locator('.c-hsitem__secondary span');
    this.cartTotalAmount = page.locator('.c-totalpriceitem__secondary span');

    // 5. XPath Locators
    this.cartHeaderCountText = page.locator(
      "//div[contains(@class,'c-shopping-cart__upper-wrapper')]//span[contains(@class,'o-font-size--12')]"
    );
    this.disabledCheckoutBlock = page.locator(
      "//a[not(@href)]/div[contains(@class,'u-title-disabled') and normalize-space()='Proceed to Checkout']"
    );
  }

  // Dynamic XPath by test name
  getTopTestCardByTitle(testTitle) {
    return this.page
      .locator(`//div[contains(@class,'c-top-test-card') and .//div[normalize-space()='${testTitle}']]`)
      .first();
  }

  getCartItemRowByTitle(itemTitle) {
    return this.page
      .locator(`//div[contains(@class,'c-testitem__wrap') and .//div[normalize-space()='${itemTitle}']]`)
      .first();
  }
}

module.exports = { LabTestsPage };
