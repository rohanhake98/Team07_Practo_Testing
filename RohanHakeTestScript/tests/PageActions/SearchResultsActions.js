const { expect } = require('@playwright/test');
const { SearchResultsPage } = require('../PageObjects/SearchResultsPage');

class SearchResultsActions {
  constructor(page) {
    this.resultsPage = new SearchResultsPage(page);
  }

  async verifyResultsHeader(location, specialization) {
    await expect(this.resultsPage.resultsSummary).toBeVisible();
    await expect(this.resultsPage.resultsHeader).toContainText(location);
    await expect(this.resultsPage.resultsHeader).toContainText(specialization);
  }

  async verifyExactHeader(expectedHeader) {
    await expect(this.resultsPage.resultsHeader).toHaveText(expectedHeader);
  }

  async verifyAtLeastOneDoctorCard() {
    await expect(this.resultsPage.doctorCards.first()).toBeVisible();
    const cardCount = await this.resultsPage.doctorCards.count();
    expect(cardCount).toBeGreaterThan(0);
  }

  async verifyDoctorCardDetails() {
    const cards = this.resultsPage.doctorCards;
    await expect(cards.first()).toBeVisible();

    const cardCount = await cards.count();
    for (let index = 0; index < cardCount; index += 1) {
      const card = cards.nth(index);
      await expect(
        card.locator(this.resultsPage.doctorNameSelector)
      ).toBeVisible();
      await expect(
        card.locator(this.resultsPage.doctorSpecializationSelector)
      ).toBeVisible();
      await expect(
        card.locator(this.resultsPage.doctorExperienceSelector)
      ).toBeVisible();
      await expect(
        card.locator(this.resultsPage.doctorLocationSelector)
      ).toBeVisible();
      await expect(
        card.locator(this.resultsPage.doctorFeeSelector)
      ).toBeVisible();
    }
  }

  async verifyDoctorCardMatches(specialization, location) {
    const matchingCard = this.resultsPage.doctorCards
      .filter({ hasText: specialization })
      .filter({ hasText: location })
      .first();
    await expect(matchingCard).toBeVisible();
  }
}

module.exports = { SearchResultsActions };
