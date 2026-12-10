const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const labCartDataset = require('../../tests/Test-Data/labCartTests.json');

Given('the user is on the Practo Lab Tests page for Pune', async function () {
  await this.labCartActions.openLabTestsPage(labCartDataset.labTestsUrl);
});

Given('the guest cart initially has count {int}', async function (expectedCount) {
  const badgeCount = await this.labCartActions.getGlobalCartBadgeCount();
  expect(badgeCount).toBe(expectedCount);
});

When(
  'the user adds the static tests {string}, {string}, and {string} verifying cart count progresses to {int}',
  async function (firstTest, secondTest, thirdTest, finalExpectedCount) {
    const requestedTitles = [firstTest, secondTest, thirdTest];
    this.addedCatalogTests = [];

    for (let index = 0; index < requestedTitles.length; index += 1) {
      const testTitle = requestedTitles[index];
      const catalogCard = await this.labCartActions.addTopBookedTest(testTitle);
      this.addedCatalogTests.push(catalogCard);

      const badgeCount = await this.labCartActions.getGlobalCartBadgeCount();
      expect(badgeCount).toBe(index + 1);
    }

    expect(this.addedCatalogTests).toHaveLength(finalExpectedCount);
  }
);

Then(
  'the guest cart should list all {int} added tests with names and prices matching the catalog',
  async function (expectedCount) {
    this.cartSnapshot = await this.labCartActions.getCartSnapshot();
    expect(this.cartSnapshot.cartTests).toHaveLength(expectedCount);

    for (const catalogCard of this.addedCatalogTests) {
      const matchingCartTest = this.cartSnapshot.cartTests.find(
        (cartTest) => cartTest.title.toLowerCase() === catalogCard.title.toLowerCase()
      );
      expect(matchingCartTest).toBeDefined();
      expect(matchingCartTest.price).toBe(catalogCard.price);
    }
  }
);

Then('the guest cart subtotal should equal the sum of test prices plus pickup charges', async function () {
  const testsSubtotal = this.cartSnapshot.cartTests.reduce((sum, cartTest) => sum + cartTest.price, 0);
  const expectedTotal = testsSubtotal + this.cartSnapshot.pickupCharges;
  expect(this.cartSnapshot.total).toBe(expectedTotal);
});

When('the user removes {string} from the guest cart', async function (testTitle) {
  this.removedTestTitle = testTitle;
  await this.labCartActions.removeCartItemByTitle(testTitle);
  this.updatedCartSnapshot = await this.labCartActions.getCartSnapshot();
});

Then(
  '{string} and {string} should remain in the guest cart with an updated total',
  async function (firstRemaining, secondRemaining) {
    const remainingTitles = this.updatedCartSnapshot.cartTests.map((cartTest) => cartTest.title);
    expect(remainingTitles).not.toContain(this.removedTestTitle);
    expect(remainingTitles).toEqual(expect.arrayContaining([firstRemaining, secondRemaining]));

    const expectedRemainingSubtotal = this.updatedCartSnapshot.cartTests.reduce(
      (sum, cartTest) => sum + cartTest.price,
      0
    );
    expect(this.updatedCartSnapshot.total).toBe(
      expectedRemainingSubtotal + this.updatedCartSnapshot.pickupCharges
    );
  }
);

When('the user runs negative guest cart validations for:', async function (dataTable) {
  this.negativeValidationResults = [];
  const validationRows = dataTable.hashes();

  for (const validationRow of validationRows) {
    const catalogCard = await this.labCartActions.addTopBookedTest(validationRow.testName);
    const cardStateAfterAdd = await this.labCartActions.getTopBookedCardDetails(validationRow.testName);
    const cartAfterSingleAdd = await this.labCartActions.getCartSnapshot();

    await this.labCartActions.removeAllCartItems();
    const emptyCartSnapshot = await this.labCartActions.getCartSnapshot();

    this.negativeValidationResults.push({
      expectedButtonAfterAdd: validationRow.expectedButtonAfterAdd,
      expectedEmptyCartText: validationRow.expectedEmptyCartText,
      catalogCard,
      cardStateAfterAdd,
      cartAfterSingleAdd,
      emptyCartSnapshot,
    });
  }
});

Then('duplicate test addition is prevented with no duplicate charge', async function () {
  for (const check of this.negativeValidationResults) {
    expect(check.cardStateAfterAdd.actionLabel.toUpperCase()).toBe(
      check.expectedButtonAfterAdd.toUpperCase()
    );
    expect(check.cartAfterSingleAdd.cartTests).toHaveLength(1);
    expect(check.cartAfterSingleAdd.total).toBe(
      check.catalogCard.price + check.cartAfterSingleAdd.pickupCharges
    );
  }
});

Then('removing all items displays an empty cart with checkout unavailable', async function () {
  for (const check of this.negativeValidationResults) {
    expect(check.emptyCartSnapshot.cartTests).toHaveLength(0);
    expect(check.emptyCartSnapshot.headerCountText).toBe(check.expectedEmptyCartText);
    expect(check.emptyCartSnapshot.isCheckoutDisabled).toBe(true);
    expect(check.emptyCartSnapshot.isCheckoutEnabled).toBe(false);
  }
});

When('the user adds {string} from the JSON dataset to the guest cart', async function (testKey) {
  const testRecord = labCartDataset.staticTests.find((entry) => entry.testKey === testKey);
  if (!testRecord) {
    throw new Error(`No JSON test dataset entry found for testKey "${testKey}"`);
  }

  this.currentDatasetEntry = testRecord;
  this.catalogSnapshot = await this.labCartActions.addTopBookedTest(testRecord.catalogTitle);
  this.singleTestCartSnapshot = await this.labCartActions.getCartSnapshot();
});

Then(
  'the guest cart item price and total should match the catalog pricing for {string}',
  async function (testKey) {
    expect(this.currentDatasetEntry.testKey).toBe(testKey);
    expect(this.singleTestCartSnapshot.cartTests).toHaveLength(1);

    const cartTest = this.singleTestCartSnapshot.cartTests[0];
    expect(cartTest.price).toBe(this.catalogSnapshot.price);
    expect(this.singleTestCartSnapshot.total).toBe(
      cartTest.price + this.singleTestCartSnapshot.pickupCharges
    );
  }
);

Then(
  'the guest cart item name should match the catalog test title for {string}',
  async function (testKey) {
    expect(this.currentDatasetEntry.testKey).toBe(testKey);
    const cartTest = this.singleTestCartSnapshot.cartTests[0];
    expect(cartTest.title.toLowerCase()).toBe(this.catalogSnapshot.title.toLowerCase());
  }
);
