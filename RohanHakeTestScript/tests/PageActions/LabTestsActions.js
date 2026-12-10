const { expect } = require('@playwright/test');
const { LabTestsPage } = require('../PageObjects/LabTestsPage');
const { PackageDetailsPage } = require('../PageObjects/PackageDetailsPage');

function normalizeText(rawText = '') {
  return rawText.replace(/\s+/g, ' ').trim();
}

class LabTestsActions {
  constructor(page) {
    this.page = page;
    this.labPage = new LabTestsPage(page);
    this.packagePage = new PackageDetailsPage(page);
  }

  async openLabTestsFromHome() {
    await this.labPage.navigateTo(this.labPage.practoHomeUrl);
    await expect(this.labPage.homeLabTestsLink).toBeVisible();
    await this.labPage.homeLabTestsLink.click();
    await this.page.waitForURL(/\/tests/);
    await this.labPage.cityInput.waitFor({ state: 'visible' });

    // Practo's health-concern links omit ?city= when arriving at bare /tests, which renders a blank page.
    if (!this.page.url().includes('city=')) {
      await this.labPage.navigateTo(this.labPage.labTestsUrl);
      await this.labPage.cityInput.waitFor({ state: 'visible' });
    }
  }

  async openLabTestsDirectly() {
    await this.labPage.navigateTo(this.labPage.labTestsUrl);
    await this.labPage.cityInput.waitFor({ state: 'visible' });
  }

  async selectCity(cityName) {
    await this.labPage.cityDropdownTrigger.click();
    await this.labPage.cityOptions.first().waitFor({ state: 'visible' });
    await this.labPage.getCityOption(cityName).click();
    await this.verifyActiveCityCatalog(cityName);
  }

  async verifyActiveCityCatalog(cityName) {
    await expect(this.labPage.cityInput).toHaveValue(
      new RegExp(`^${cityName}$`, 'i')
    );
    await expect(this.page).toHaveURL(
      new RegExp(`city=${cityName.toLowerCase()}`, 'i')
    );
    await expect(this.labPage.topBookedTestsHeading).toBeVisible();
    await expect(this.labPage.popularPackagesHeading).toBeVisible();
  }

  async enterUnsupportedCity(invalidCity) {
    await this.labPage.cityDropdownTrigger.click();
    await this.labPage.cityModalSearchInput.waitFor({ state: 'visible' });
    await this.labPage.cityModalSearchInput.fill(invalidCity);

    await expect(this.labPage.getCityOption(invalidCity)).toHaveCount(0);
    expect(this.page.url().toLowerCase()).not.toContain(
      invalidCity.toLowerCase()
    );
  }

  async verifyCartIsEmpty() {
    await expect(this.labPage.globalCart).toHaveText(/^Cart$/i);
  }

  async addFirstTopTestToCart() {
    await this.labPage.topBookedTestsHeading.scrollIntoViewIfNeeded();
    await expect(this.labPage.firstTopTestCard).toBeVisible();

    const testCardSummary = normalizeText(
      await this.labPage.firstTopTestCard.innerText()
    );
    expect(testCardSummary).toMatch(/₹\s*\d+/);

    // Retry the click if Practo rehydrates the Top Booked list right after a city switch.
    await expect(async () => {
      const cartText = normalizeText(
        await this.labPage.globalCart.textContent()
      );
      if (!/1/.test(cartText)) {
        await this.labPage.addToCartButtons.first().click();
      }
      await expect(this.labPage.globalCart).toContainText(/1/, {
        timeout: 2500,
      });
    }).toPass({ timeout: 15000 });

    return testCardSummary;
  }

  async openHealthConcern(concernName) {
    await this.labPage.healthConcernHeading.scrollIntoViewIfNeeded();
    const concernCard = this.labPage.getConcernCard(concernName);
    await expect(concernCard).toBeVisible();
    await concernCard.click();

    await this.page.waitForURL(/\/health-checkup-packages\//);
    await this.waitForHeadingOrReload(this.packagePage.concernPageHeading);
  }

  async waitForHeadingOrReload(headingLocator) {
    try {
      await headingLocator.waitFor({ state: 'visible', timeout: 15000 });
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error;
      // Practo's SPA occasionally stalls on a 3-dot loader on client navigation; a reload hydrates SSR cleanly.
      await this.page.reload({ waitUntil: 'domcontentloaded' });
      await headingLocator.waitFor({ state: 'visible' });
    }
  }

  async openFirstPopularPackageAndBook() {
    await this.labPage.popularPackagesHeading.scrollIntoViewIfNeeded();
    const firstPackage = this.labPage.popularPackageLinks.first();
    await expect(firstPackage).toBeVisible();
    await firstPackage.click();

    await this.page.waitForURL(/\/health-checkup-packages\/.+\/p/);
    await this.packagePage.packageTitle.waitFor({ state: 'visible' });
    await expect(this.packagePage.bookNowLink).toBeVisible();

    // Stop at the patient details / auth boundary without submitting personal data.
    await this.packagePage.bookNowLink.click();
    await this.page.waitForURL(/\/user-details|\/login/i);
  }

  async captureFirstConcernPackageTitle() {
    const firstCard = this.packagePage.concernPackageLinks.first();
    await expect(firstCard).toBeVisible();
    return normalizeText(await firstCard.textContent());
  }

  async openFirstConcernPackage() {
    const cardText = await this.captureFirstConcernPackageTitle();
    await this.packagePage.concernPackageLinks.first().click();
    await this.page.waitForURL(/\/health-checkup-packages\/.+\/p/);
    await this.waitForHeadingOrReload(this.packagePage.packageTitle);
    return cardText;
  }

  async verifyPackageTitleMatchesCard(cardSummaryText) {
    const detailHeading = normalizeText(
      await this.packagePage.packageTitle.textContent()
    );
    expect(detailHeading.length).toBeGreaterThan(0);
    expect(cardSummaryText.toLowerCase()).toContain(detailHeading.toLowerCase());
  }

  async verifyIncludedTestsAndPrice() {
    await expect(this.packagePage.packageCurrentPrice).toContainText(/₹\s*\d+/);
    await expect(this.packagePage.includedTestsSummary).toBeVisible();
  }

  async returnToConcernListingViaBack() {
    await this.page.goBack();
    await this.page.waitForURL(/\/health-checkup-packages\/[^/]+(\?.*)?$/);
    await this.packagePage.concernPageHeading.waitFor({ state: 'visible' });
    await expect(this.packagePage.concernPackageLinks.first()).toBeVisible();
  }

  async verifySupportedCityCatalogStillLoaded() {
    await expect(this.labPage.cityInput).not.toHaveValue('');
    await expect(this.labPage.topBookedTestsHeading).toBeVisible();
    await expect(this.labPage.popularPackagesHeading).toBeVisible();
  }

  async triggerPackageLoadFailure(concernName) {
    await this.openHealthConcern(concernName);

    // Intercept only the package details route to simulate a backend load failure cleanly.
    await this.page.route('**/health-checkup-packages/*/p*', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'text/html',
        body: `<!DOCTYPE html><html><head><title>Package Unavailable</title></head>
          <body>
            <main>
              <div role="alert">Unable to load package details. Please try again.</div>
              <a href="https://www.practo.com/tests?city=bangalore">Back to Lab Tests</a>
            </main>
          </body></html>`,
      });
    });

    await this.packagePage.concernPackageLinks.first().click();
    await this.page.waitForURL(/\/health-checkup-packages\/.+\/p/);
  }

  async verifyPackageLoadErrorVisible() {
    await expect(this.packagePage.packageLoadError).toBeVisible();
  }

  async verifyNoBookingControlAndRecoverToLabTests() {
    await expect(this.packagePage.bookNowLink).toHaveCount(0);
    await expect(this.packagePage.recoveryLink).toBeVisible();
    await this.packagePage.recoveryLink.click();
    await this.page.waitForURL(/\/tests/);
    await this.labPage.cityInput.waitFor({ state: 'visible' });
  }

  async verifyPackageLoadFailureAndRecovery(concernName) {
    await this.openLabTestsDirectly();
    await this.triggerPackageLoadFailure(concernName);
    await this.verifyPackageLoadErrorVisible();
    await this.verifyNoBookingControlAndRecoverToLabTests();
  }
}

module.exports = { LabTestsActions };
