const { BasePage } = require('../BaseLibrary/BasePage');

class PackageDetailsPage extends BasePage {
  constructor(page) {
    super(page);
    this.concernPageHeading = page.locator('h1:visible').first();
    this.concernPackageLinks = page.locator(
      'a[href*="/health-checkup-packages/"][href*="/p"]'
    );
    this.packageTitle = page.locator('h1:visible').first();
    this.packageCurrentPrice = page.locator('.c-package__price-current').first();
    this.includedTestsSummary = page
      .locator('text=/Includes\\s+\\d+\\s+tests?/i')
      .first();
    this.bookNowLink = page
      .getByRole('link', { name: 'Book Now', exact: true })
      .first();
    this.packageLoadError = page
      .locator('[role="alert"], h1')
      .filter({ hasText: /unable to load|failed|error/i })
      .first();
    this.recoveryLink = page
      .getByRole('link', { name: /back to lab tests|back to tests/i })
      .first();
  }
}

module.exports = { PackageDetailsPage };
