const { test, expect } = require('@playwright/test');
const { HomePage } = require('../PageObjects/HomePage');
const { FindDoctorsPage } = require('../PageObjects/FindDoctorsPage');
const { attachPractoMock } = require('../Fixtures/practoMock');

test.beforeEach(async ({ page }) => {
  await attachPractoMock(page);
});

test('@smoke Verify Practo Find Doctors page loads in the browser', async ({
  page,
}) => {
  const homePage = new HomePage(page);
  const findDoctorsPage = new FindDoctorsPage(page);
  const navigationResponse = await homePage.navigateTo(homePage.findDoctorsUrl);

  expect(navigationResponse).not.toBeNull();
  expect(navigationResponse.ok()).toBeTruthy();
  expect(homePage.getCurrentUrl()).toContain('practo.com/doctors');
  await expect(page).toHaveTitle(/.+/);
  await expect(findDoctorsPage.locationInput).toBeVisible();
});
