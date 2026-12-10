const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const labCartDataset = require('../../tests/Test-Data/labCartTests.json');

Given('user is on Practo Lab Tests page for Pune', async function () {
  await this.labCartActions.openLabTestsPage(labCartDataset.labTestsUrl);
});

Given('guest cart badge count is {int}', async function (expectedCount) {
  const badgeCount = await this.labCartActions.getGlobalCartBadgeCount();
  expect(badgeCount).toBe(expectedCount);
});

When('user adds {string}, {string}, and {string} to cart', async function (firstTest, secondTest, thirdTest) {
  const requestedTitles = [firstTest, secondTest, thirdTest];
  this.addedCatalogTests = [];
  this.badgeProgression = [];

  for (const testTitle of requestedTitles) {
    const catalogCard = await this.labCartActions.addTopBookedTest(testTitle);
    this.addedCatalogTests.push(catalogCard);
    this.badgeProgression.push(await this.labCartActions.getGlobalCartBadgeCount());
  }
});

Then('cart badge count updates from {int} to {int}', async function (startCount, endCount) {
  const expectedCounts = [];
  for (let count = startCount; count <= endCount; count += 1) {
    expectedCounts.push(count);
  }
  expect(this.badgeProgression).toEqual(expectedCounts);
});

Then('cart shows all {int} tests with catalog names and prices', async function (expectedCount) {
  this.cartSnapshot = await this.labCartActions.getCartSnapshot();
  expect(this.cartSnapshot.cartTests).toHaveLength(expectedCount);

  for (const catalogCard of this.addedCatalogTests) {
    const matchingCartTest = this.cartSnapshot.cartTests.find(
      (cartTest) => cartTest.title.toLowerCase() === catalogCard.title.toLowerCase()
    );
    expect(matchingCartTest).toBeDefined();
    expect(matchingCartTest.price).toBe(catalogCard.price);
  }
});

Then('cart total equals sum of test prices plus pickup charges', async function () {
  const testsSubtotal = this.cartSnapshot.cartTests.reduce((sum, cartTest) => sum + cartTest.price, 0);
  expect(this.cartSnapshot.total).toBe(testsSubtotal + this.cartSnapshot.pickupCharges);
});

When('user removes {string} from cart', async function (testTitle) {
  this.removedTestTitle = testTitle;
  await this.labCartActions.removeCartItemByTitle(testTitle);
  this.updatedCartSnapshot = await this.labCartActions.getCartSnapshot();
});

Then(
  '{string} and {string} remain in cart with updated total',
  async function (firstRemaining, secondRemaining) {
    const remainingTitles = this.updatedCartSnapshot.cartTests.map((cartTest) => cartTest.title);
    expect(remainingTitles).not.toContain(this.removedTestTitle);
    expect(remainingTitles).toEqual(expect.arrayContaining([firstRemaining, secondRemaining]));

    const remainingSubtotal = this.updatedCartSnapshot.cartTests.reduce(
      (sum, cartTest) => sum + cartTest.price,
      0
    );
    expect(this.updatedCartSnapshot.total).toBe(
      remainingSubtotal + this.updatedCartSnapshot.pickupCharges
    );
  }
);

When('user adds test to guest cart:', async function (dataTable) {
  this.negativeCheckRows = [];
  const rows = dataTable.hashes();

  for (const row of rows) {
    const catalogCard = await this.labCartActions.addTopBookedTest(row.testName);
    const cardStateAfterAdd = await this.labCartActions.getTopBookedCardDetails(row.testName);
    const cartAfterSingleAdd = await this.labCartActions.getCartSnapshot();

    this.negativeCheckRows.push({
      expectedButton: row.expectedButton,
      emptyCartText: row.emptyCartText,
      catalogCard,
      cardStateAfterAdd,
      cartAfterSingleAdd,
    });
  }
});

Then('add button changes to {string} with no duplicate charge', async function (expectedButton) {
  for (const check of this.negativeCheckRows) {
    expect(check.cardStateAfterAdd.actionLabel.toUpperCase()).toBe(expectedButton.toUpperCase());
    expect(check.cartAfterSingleAdd.cartTests).toHaveLength(1);
    expect(check.cartAfterSingleAdd.total).toBe(
      check.catalogCard.price + check.cartAfterSingleAdd.pickupCharges
    );
  }
});

When('user removes all tests from guest cart', async function () {
  await this.labCartActions.removeAllCartItems();
  this.emptyCartSnapshot = await this.labCartActions.getCartSnapshot();
});

Then('cart displays empty count', async function () {
  expect(this.emptyCartSnapshot.cartTests).toHaveLength(0);
  expect(this.emptyCartSnapshot.headerCountText).toBe(this.negativeCheckRows[0].emptyCartText);
});

Then('checkout button remains disabled', async function () {
  expect(this.emptyCartSnapshot.isCheckoutDisabled).toBe(true);
  expect(this.emptyCartSnapshot.isCheckoutEnabled).toBe(false);
});

When('user adds lab test {string} to guest cart', async function (testKey) {
  const testRecord = labCartDataset.staticTests.find((entry) => entry.testKey === testKey);
  if (!testRecord) {
    throw new Error(`No test dataset entry found for testKey "${testKey}"`);
  }

  this.currentTestRecord = testRecord;
  this.catalogSnapshot = await this.labCartActions.addTopBookedTest(testRecord.catalogTitle);
  this.singleTestCartSnapshot = await this.labCartActions.getCartSnapshot();
});

Then('cart price and total match catalog for {string}', async function (testKey) {
  expect(this.currentTestRecord.testKey).toBe(testKey);
  expect(this.singleTestCartSnapshot.cartTests).toHaveLength(1);

  const cartTest = this.singleTestCartSnapshot.cartTests[0];
  expect(cartTest.price).toBe(this.catalogSnapshot.price);
  expect(this.singleTestCartSnapshot.total).toBe(
    cartTest.price + this.singleTestCartSnapshot.pickupCharges
  );
});

Then('cart name matches catalog title for {string}', async function (testKey) {
  expect(this.currentTestRecord.testKey).toBe(testKey);
  const cartTest = this.singleTestCartSnapshot.cartTests[0];
  expect(cartTest.title.toLowerCase()).toBe(this.catalogSnapshot.title.toLowerCase());
});
