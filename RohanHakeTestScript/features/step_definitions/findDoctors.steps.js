const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const {
  FindDoctorsActions,
} = require('../../tests/PageActions/FindDoctorsActions');
const {
  SearchResultsActions,
} = require('../../tests/PageActions/SearchResultsActions');

Given('I am on the Practo Find Doctors page', async function () {
  this.findDoctors = new FindDoctorsActions(this.page);
  this.searchResults = new SearchResultsActions(this.page);
  await this.findDoctors.openFindDoctors();
});

Given('I am on the Practo Find Doctors page as a guest', async function () {
  this.findDoctors = new FindDoctorsActions(this.page);
  this.searchResults = new SearchResultsActions(this.page);
  await this.findDoctors.openFindDoctors();
});

When('I select location as {string}', async function (location) {
  await this.findDoctors.selectLocation(location);
});

When('I search for specialization {string}', async function (specialization) {
  await this.findDoctors.searchSpecialization(specialization);
});

When('I clear the location and enter {string}', async function (location) {
  await this.findDoctors.clearAndEnterLocation(location);
});

When('I enter invalid location {string}', async function (location) {
  await this.findDoctors.enterLocationExpectingNoMatch(location);
});

When('I select {string} from the location suggestions', async function (location) {
  await this.findDoctors.selectLocationFromSuggestions(location);
});

When('I enter {string} in the specialization field', async function (specialization) {
  await this.findDoctors.enterSpecialization(specialization);
});

When(
  'I select {string} from the specialization suggestions',
  async function (specialization) {
    await this.findDoctors.selectSpecializationFromSuggestions(specialization);
  }
);

When('I leave the specialization field empty', async function () {
  await this.findDoctors.clearSpecialization();
});

When('I click the Search button', async function () {
  this.capturedDialogMessage =
    await this.findDoctors.clickSearchCapturingDialog();
});

When(
  'I perform doctor searches with the following datasets:',
  async function (dataTable) {
    // Use hashes() instead of rowsHash() because the first row defines column headers.
    const searchDatasets = dataTable.hashes();
    this.verifiedDatasets = [];

    for (const { location, specialization } of searchDatasets) {
      await this.findDoctors.openFindDoctors();
      await this.findDoctors.selectLocation(location);
      await this.findDoctors.searchSpecialization(specialization);
      await this.searchResults.verifyResultsHeader(location, specialization);
      await this.searchResults.verifyAtLeastOneDoctorCard();
      await this.searchResults.verifyDoctorCardMatches(specialization, location);
      this.verifiedDatasets.push({ location, specialization });
    }

    this.expectedDatasetCount = searchDatasets.length;
  }
);

Then('I should see dentist results for Pune', async function () {
  await this.searchResults.verifyResultsHeader('Pune', 'Dentist');
});

Then(
  'each doctor card shows name, specialization, experience, location and fee',
  async function () {
    await this.searchResults.verifyDoctorCardDetails();
  }
);

Then(
  'I should see results header containing {string} and {string}',
  async function (location, specialization) {
    await this.searchResults.verifyResultsHeader(location, specialization);
  }
);

Then('at least one doctor card is displayed', async function () {
  await this.searchResults.verifyAtLeastOneDoctorCard();
});

Then('the results header should show {string}', async function (expectedHeader) {
  await this.searchResults.verifyExactHeader(expectedHeader);
});

Then(
  'at least one doctor card should have specialization {string} and location {string}',
  async function (specialization, location) {
    await this.searchResults.verifyDoctorCardMatches(specialization, location);
  }
);

Then(
  'the location suggestions should NOT contain {string}',
  async function (excludedCity) {
    const suggestions = await this.findDoctors.getLocationSuggestions();
    const hasExcludedCity = suggestions.some((city) =>
      city.includes(excludedCity)
    );
    expect(hasExcludedCity).toBe(false);
  }
);

Then(
  'the application should show no valid city match for {string}',
  async function (cityQuery) {
    await this.findDoctors.verifyNoValidCityMatch(cityQuery);
  }
);

Then('an error message or validation alert should be displayed', async function () {
  await this.findDoctors.verifyValidationAlertOrInlineError(
    this.capturedDialogMessage
  );
});

Then('the browser should not navigate to search results', async function () {
  expect(this.page.url()).not.toContain('/search/doctors');
});

Then(
  'each search should return relevant doctor results for its location and specialization',
  async function () {
    expect(this.verifiedDatasets).toHaveLength(this.expectedDatasetCount);
  }
);
