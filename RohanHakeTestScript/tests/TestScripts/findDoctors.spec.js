const { test, expect } = require('@playwright/test');
const { FindDoctorsActions } = require('../PageActions/FindDoctorsActions');
const { SearchResultsActions } = require('../PageActions/SearchResultsActions');
const { attachPractoMock } = require('../Fixtures/practoMock');
const findDoctorsData = require('../TestData/findDoctorsData.json');

test.describe('Find Doctors on Practo', () => {
  test.beforeEach(async ({ page }) => {
    await attachPractoMock(page);
  });

  test('@static @positive TC_FindDoc_03 - Static search for Dentist in Pune', async ({
    page,
  }) => {
    const { location, specialization } = findDoctorsData.staticSearch;
    const findDoctors = new FindDoctorsActions(page);
    const searchResults = new SearchResultsActions(page);

    await findDoctors.openFindDoctors();
    await findDoctors.selectLocation(location);
    await findDoctors.searchSpecialization(specialization);

    await searchResults.verifyResultsHeader(location, specialization);
    await searchResults.verifyDoctorCardDetails();
  });

  for (const { location, specialization } of findDoctorsData.parameterizedSearches) {
    test(`@parameterized TC_DS01_02 - Search ${specialization} in ${location}`, async ({
      page,
    }) => {
      const findDoctors = new FindDoctorsActions(page);
      const searchResults = new SearchResultsActions(page);

      await findDoctors.openFindDoctors();
      await findDoctors.selectLocation(location);
      await findDoctors.searchSpecialization(specialization);

      await searchResults.verifyResultsHeader(location, specialization);
      await searchResults.verifyAtLeastOneDoctorCard();
    });
  }

  test('@positive TC_DoctorSearch_01_01 - Positive search for Dentist in Pune returns relevant results', async ({
    page,
  }) => {
    const { location, specialization, expectedHeader } =
      findDoctorsData.positiveSearch;
    const findDoctors = new FindDoctorsActions(page);
    const searchResults = new SearchResultsActions(page);

    await findDoctors.openFindDoctors();
    await findDoctors.clearAndEnterLocation(location);
    await findDoctors.selectLocationFromSuggestions(location);
    await findDoctors.enterSpecialization(specialization);
    await findDoctors.selectSpecializationFromSuggestions(specialization);

    await searchResults.verifyExactHeader(expectedHeader);
    await searchResults.verifyDoctorCardMatches(specialization, location);
  });

  test('@negative TC_DoctorSearch_01_04 - Invalid city spelling Bengaluru does not suggest Bangalore', async ({
    page,
  }) => {
    const { input, excludedSuggestion } = findDoctorsData.negativeCity;
    const findDoctors = new FindDoctorsActions(page);

    await findDoctors.openFindDoctors();
    await findDoctors.enterLocationExpectingNoMatch(input);

    const suggestions = await findDoctors.getLocationSuggestions();
    const hasExcludedSuggestion = suggestions.some((city) =>
      city.includes(excludedSuggestion)
    );
    expect(hasExcludedSuggestion).toBe(false);

    await findDoctors.verifyNoValidCityMatch(input);
  });

  test('@negative TC_DoctorSearch_01_05 - Search with empty specialization shows validation error', async ({
    page,
  }) => {
    const { location } = findDoctorsData.negativeEmptySpecialization;
    const findDoctors = new FindDoctorsActions(page);

    await findDoctors.openFindDoctors();
    await findDoctors.selectLocation(location);
    await findDoctors.clearSpecialization();

    const dialogMessage = await findDoctors.clickSearchCapturingDialog();
    await findDoctors.verifyValidationAlertOrInlineError(dialogMessage);
  });

  test('@bdd @datatable TC_FindDoc_02 - Doctor search using multiple datasets', async ({
    page,
  }) => {
    const findDoctors = new FindDoctorsActions(page);
    const searchResults = new SearchResultsActions(page);

    for (const { location, specialization } of findDoctorsData.bddDatasets) {
      await test.step(`Search ${specialization} in ${location}`, async () => {
        await findDoctors.openFindDoctors();
        await findDoctors.selectLocation(location);
        await findDoctors.searchSpecialization(specialization);
        await searchResults.verifyResultsHeader(location, specialization);
        await searchResults.verifyAtLeastOneDoctorCard();
        await searchResults.verifyDoctorCardMatches(specialization, location);
      });
    }
  });
});
