const { test, expect } = require('@playwright/test');
const { LabTestsActions } = require('../PageActions/LabTestsActions');
const labTestsData = require('../TestData/labTestsData.json');

test.describe('04_lab - Practo Lab Tests (Live)', () => {
  test('@static @positive @live TC_Lab_02 - Selecting Fever health concern opens its checkup page', async ({
    page,
  }) => {
    const { concernName, expectedPathFragment } = labTestsData.staticConcern;
    const labTests = new LabTestsActions(page);

    await labTests.openLabTestsFromHome();
    await labTests.openHealthConcern(concernName);

    expect(page.url()).toContain(expectedPathFragment);
  });

  test('@positive @live TC_Lab_03 - Book Now on popular package opens patient details boundary', async ({
    page,
  }) => {
    const labTests = new LabTestsActions(page);

    await labTests.openLabTestsFromHome();
    await labTests.openFirstPopularPackageAndBook();
  });

  for (const city of labTestsData.parameterizedCities) {
    test(`@parameterized @live TC_Lab_03_01 - Load ${city} lab catalog`, async ({
      page,
    }) => {
      const labTests = new LabTestsActions(page);

      await labTests.openLabTestsDirectly();
      await labTests.selectCity(city);
    });
  }

  test('@datadriven @live TC_Lab_03_04 - Data-driven supported cities load consistent catalogs', async ({
    browser,
  }) => {
    for (const city of labTestsData.dataDrivenCities) {
      await test.step(`Verify catalog in clean session for ${city}`, async () => {
        const context = await browser.newContext();
        const page = await context.newPage();
        const labTests = new LabTestsActions(page);

        await labTests.openLabTestsDirectly();
        await labTests.selectCity(city);
        await context.close();
      });
    }
  });

  test('@positive @live TC_Lab_03_05 - Switch city with empty cart keeps cart empty', async ({
    page,
  }) => {
    const { fromCity, emptyTargetCity } = labTestsData.citySwitchCart;
    const labTests = new LabTestsActions(page);

    await labTests.openLabTestsDirectly();
    await labTests.selectCity(fromCity);
    await labTests.verifyCartIsEmpty();

    await labTests.selectCity(emptyTargetCity);
    await labTests.verifyCartIsEmpty();
  });

  test('@positive @live TC_Lab_03_06 - Add diagnostic test to guest cart after switching city', async ({
    page,
  }) => {
    const { fromCity, addTestTargetCity } = labTestsData.citySwitchCart;
    const labTests = new LabTestsActions(page);

    await labTests.openLabTestsDirectly();
    await labTests.selectCity(fromCity);
    await labTests.selectCity(addTestTargetCity);
    await labTests.addFirstTopTestToCart();
  });

  test('@negative @live TC_Lab_03_09 - Reject unsupported city input XYZCity123', async ({
    page,
  }) => {
    const { input } = labTestsData.invalidCity;
    const labTests = new LabTestsActions(page);

    await labTests.openLabTestsDirectly();
    await labTests.enterUnsupportedCity(input);
  });

  test('@positive @live TC_Lab_04_04 - Open concern package details and verify matching heading', async ({
    page,
  }) => {
    const labTests = new LabTestsActions(page);

    await labTests.openLabTestsDirectly();
    await labTests.openHealthConcern('Fever');
    const cardSummary = await labTests.openFirstConcernPackage();
    await labTests.verifyPackageTitleMatchesCard(cardSummary);
  });

  test('@positive @live TC_Lab_04_06 - Verify included tests, price, and return to concern listing', async ({
    page,
  }) => {
    const labTests = new LabTestsActions(page);

    await labTests.openLabTestsDirectly();
    await labTests.openHealthConcern('Diabetes');
    await labTests.openFirstConcernPackage();
    await labTests.verifyIncludedTestsAndPrice();
    await labTests.returnToConcernListingViaBack();
  });

  test('@negative @mock TC_Lab_04_10 - Handle package details load failure and recover to catalog', async ({
    page,
  }) => {
    const labTests = new LabTestsActions(page);

    await labTests.verifyPackageLoadFailureAndRecovery('Fever');
  });
});
