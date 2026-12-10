const { BasePage } = require('../BaseLibrary/BasePage');

class FindDoctorsPage extends BasePage {
  constructor(page) {
    super(page);
    this.locationInput = page.getByPlaceholder('Search location');
    this.locationFieldByLabel = page.getByLabel('Search location');
    this.locationSuggestions = page.locator(
      '.c-omni__wrapper--locality .c-omni-suggestion-item'
    );
    this.locationSuggestionTitles = page.locator(
      '.c-omni__wrapper--locality [data-qa-id="omni-suggestion-main"]'
    );
    this.specializationInput = page.getByPlaceholder(
      'Search doctors, clinics, hospitals, etc.'
    );
    this.specializationSuggestions = page.locator(
      '.c-omni__wrapper--keyword .c-omni-suggestion-item'
    );
    this.specializationSuggestionTitles = page.locator(
      '.c-omni__wrapper--keyword [data-qa-id="omni-suggestion-main"]'
    );
    this.searchButton = page.locator('#search-doctors-btn');
    this.noCityMatchBanner = page.getByText('No matching city found');
    this.validationError = page.locator(
      "xpath=//div[@id='c-omni-container']//div[@role='alert']"
    );
  }

  // Build exact-match filters dynamically so parameterized and DataTable tests share one locator strategy.
  getLocationOption(location) {
    return this.locationSuggestions.filter({
      has: this.page.locator('[data-qa-id="omni-suggestion-main"]', {
        hasText: new RegExp(`^${location}$`, 'i'),
      }),
    });
  }

  getSpecializationOption(specialization) {
    return this.specializationSuggestions.filter({
      has: this.page.locator('[data-qa-id="omni-suggestion-main"]', {
        hasText: new RegExp(`^${specialization}$`, 'i'),
      }),
    });
  }
}

module.exports = { FindDoctorsPage };
