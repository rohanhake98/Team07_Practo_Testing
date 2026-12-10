const { expect } = require('@playwright/test');
const { HomePage } = require('../PageObjects/HomePage');
const { FindDoctorsPage } = require('../PageObjects/FindDoctorsPage');
const { clickAndCaptureDialog } = require('../CommonMethods/BrowserActions');

class FindDoctorsActions {
  constructor(page) {
    this.page = page;
    this.homePage = new HomePage(page);
    this.findDoctorsPage = new FindDoctorsPage(page);
  }

  async openFindDoctors() {
    // Skip re-navigation when Cucumber Given/When steps already sit on /doctors.
    if (this.homePage.getCurrentUrl().endsWith('/doctors')) return;

    if (!this.homePage.getCurrentUrl().includes('practo.com')) {
      await this.homePage.navigateTo(this.homePage.practoUrl);
    }

    await this.homePage.findDoctorsLink.click();
    await this.page.waitForURL(/\/doctors/);
    await this.page.waitForLoadState('domcontentloaded');
    await this.findDoctorsPage.locationInput.waitFor({ state: 'visible' });
  }

  async typeLocation(location) {
    const { locationInput } = this.findDoctorsPage;
    await locationInput.click();
    await locationInput.fill('');
    await locationInput.pressSequentially(location, { delay: 60 });
  }

  async clearAndEnterLocation(location) {
    await this.typeLocation(location);
    await expect(
      this.findDoctorsPage.locationSuggestionTitles.first()
    ).toContainText(new RegExp(location.slice(0, 3), 'i'));
  }

  async enterLocationExpectingNoMatch(location) {
    await this.typeLocation(location);
    await expect(
      this.findDoctorsPage.noCityMatchBanner
        .or(this.findDoctorsPage.locationSuggestionTitles.first())
        .first()
    ).toBeVisible();
  }

  async selectLocationFromSuggestions(location) {
    const matchingLocation = this.findDoctorsPage
      .getLocationOption(location)
      .first();
    await matchingLocation.click();
  }

  async selectLocation(location) {
    await this.clearAndEnterLocation(location);
    await this.selectLocationFromSuggestions(location);
  }

  async enterSpecialization(specialization) {
    const { specializationInput, specializationSuggestionTitles } =
      this.findDoctorsPage;
    await specializationInput.click();
    await specializationInput.fill('');
    await specializationInput.pressSequentially(specialization, { delay: 40 });
    await specializationSuggestionTitles.first().waitFor({ state: 'visible' });
  }

  async selectSpecializationFromSuggestions(specialization) {
    await this.findDoctorsPage
      .getSpecializationOption(specialization)
      .first()
      .click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async searchSpecialization(specialization) {
    await this.enterSpecialization(specialization);
    await this.selectSpecializationFromSuggestions(specialization);
  }

  async clearSpecialization() {
    await this.findDoctorsPage.specializationInput.fill('');
  }

  async clickSearchCapturingDialog() {
    return clickAndCaptureDialog(this.page, this.findDoctorsPage.searchButton);
  }

  async getLocationSuggestions() {
    return this.findDoctorsPage.locationSuggestionTitles.allTextContents();
  }

  async verifyNoValidCityMatch(cityQuery) {
    const suggestions = await this.getLocationSuggestions();
    const hasExactMatch = suggestions.some(
      (city) => city.trim().toLowerCase() === cityQuery.trim().toLowerCase()
    );
    expect(hasExactMatch).toBe(false);

    if (suggestions.length === 0) {
      await expect(this.findDoctorsPage.noCityMatchBanner).toBeVisible();
    }
  }

  async verifyValidationAlertOrInlineError(dialogMessage) {
    if (dialogMessage) {
      expect(dialogMessage.toLowerCase()).toContain('required');
      return;
    }

    await expect(this.findDoctorsPage.validationError.first()).toBeVisible();
  }
}

module.exports = { FindDoctorsActions };
