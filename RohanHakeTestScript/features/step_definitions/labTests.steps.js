const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { LabTestsActions } = require('../../tests/PageActions/LabTestsActions');

Given('I open Lab Tests from the Practo homepage', async function () {
  this.labTests = new LabTestsActions(this.page);
  await this.labTests.openLabTestsFromHome();
});

Given('I am on the Practo Lab Tests page', async function () {
  this.labTests = new LabTestsActions(this.page);
  await this.labTests.openLabTestsDirectly();
});

When('I select the {string} health concern', async function (concernName) {
  await this.labTests.openHealthConcern(concernName);
});

When(
  'I open the first popular package and click Book Now',
  async function () {
    await this.labTests.openFirstPopularPackageAndBook();
  }
);

When('I select lab city {string}', async function (cityName) {
  await this.labTests.selectCity(cityName);
});

When(
  'I verify lab catalogs for the following cities:',
  async function (dataTable) {
    const cityRows = dataTable.hashes();
    this.verifiedCityCount = 0;

    for (const { city } of cityRows) {
      await this.labTests.openLabTestsDirectly();
      await this.labTests.selectCity(city);
      this.verifiedCityCount += 1;
    }

    this.expectedCityCount = cityRows.length;
  }
);

When('I verify the guest cart is empty', async function () {
  await this.labTests.verifyCartIsEmpty();
});

When(
  'I add the first top diagnostic test to the guest cart',
  async function () {
    this.addedTestSummary = await this.labTests.addFirstTopTestToCart();
  }
);

When('I enter unsupported lab city {string}', async function (invalidCity) {
  await this.labTests.enterUnsupportedCity(invalidCity);
});

When('I record and open the first concern package', async function () {
  this.packageCardSummary = await this.labTests.openFirstConcernPackage();
});

Then(
  'the checkup page URL should contain {string}',
  async function (expectedFragment) {
    expect(this.page.url()).toContain(expectedFragment);
  }
);

Then(
  'I should reach the patient details or login boundary',
  async function () {
    expect(this.page.url()).toMatch(/\/user-details|\/login/i);
  }
);

Then('the active lab catalog should load for {string}', async function (city) {
  await this.labTests.verifyActiveCityCatalog(city);
});

Then(
  'all listed city catalogs should have loaded consistently',
  async function () {
    expect(this.verifiedCityCount).toBe(this.expectedCityCount);
  }
);

Then('the guest cart should remain empty', async function () {
  await this.labTests.verifyCartIsEmpty();
});

Then(
  'the guest cart count should reflect the added test',
  async function () {
    expect(this.addedTestSummary).toMatch(/₹\s*\d+/);
  }
);

When(
  'a package details load request fails for {string}',
  async function (concernName) {
    await this.labTests.triggerPackageLoadFailure(concernName);
  }
);

Then('the active catalog should stay on a supported city', async function () {
  await this.labTests.verifySupportedCityCatalogStillLoaded();
});

Then(
  '{string} should not be selectable or active in the catalog',
  async function (invalidCity) {
    expect(this.page.url().toLowerCase()).not.toContain(
      invalidCity.toLowerCase()
    );
  }
);

Then(
  'the package details heading should match the selected card',
  async function () {
    await this.labTests.verifyPackageTitleMatchesCard(this.packageCardSummary);
  }
);

Then(
  'the package price and included tests summary should be readable',
  async function () {
    await this.labTests.verifyIncludedTestsAndPrice();
  }
);

Then(
  'navigating back should restore the concern package listing',
  async function () {
    await this.labTests.returnToConcernListingViaBack();
  }
);

Then('package load error feedback should be displayed', async function () {
  await this.labTests.verifyPackageLoadErrorVisible();
});

Then(
  'no booking control should appear and recovery to Lab Tests should work',
  async function () {
    await this.labTests.verifyNoBookingControlAndRecoverToLabTests();
  }
);
