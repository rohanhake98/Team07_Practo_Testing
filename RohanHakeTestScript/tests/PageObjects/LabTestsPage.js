const { BasePage } = require('../BaseLibrary/BasePage');

class LabTestsPage extends BasePage {
  constructor(page) {
    super(page);
    this.practoHomeUrl = 'https://www.practo.com/';
    this.labTestsUrl = 'https://www.practo.com/tests?city=bangalore';
    this.homeLabTestsLink = page
      .getByRole('link', { name: 'Lab Tests', exact: true })
      .first();
    this.cityInput = page.locator('#locationInput');
    this.cityDropdownTrigger = page.locator('.c-search__dropdown-icon');
    this.cityModalSearchInput = page.getByPlaceholder('Search for city');
    this.cityOptions = page.locator('.city-selector__city');
    this.healthConcernHeading = page.getByRole('heading', {
      name: 'Find Tests by Health Concern',
    });
    this.healthConcernCards = page.locator('a.c-landingpage-card');
    this.popularPackagesHeading = page.getByRole('heading', {
      name: 'Popular Health Checkup Packages',
    });
    this.popularPackageLinks = page.locator(
      '.c-package a[href*="/health-checkup-packages/"][href*="/p"]'
    );
    this.topBookedTestsHeading = page.getByRole('heading', {
      name: 'Top Booked Diagnostic Tests',
    });
    this.firstTopTestCard = page
      .locator('.c-cart-button')
      .first()
      .locator('xpath=../..');
    this.addToCartButtons = page.locator('.c-cart-button');
    this.globalCart = page.locator('.c-global-cart');
  }

  getCityOption(cityName) {
    return this.cityOptions
      .filter({ hasText: new RegExp(`^${cityName}$`, 'i') })
      .first();
  }

  getConcernCard(concernName) {
    return this.healthConcernCards
      .filter({ hasText: new RegExp(`^${concernName}$`, 'i') })
      .first();
  }
}

module.exports = { LabTestsPage };
