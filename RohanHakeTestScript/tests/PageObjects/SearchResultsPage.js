const { BasePage } = require('../BaseLibrary/BasePage');

class SearchResultsPage extends BasePage {
  constructor(page) {
    super(page);
    this.resultsSummary = page.getByTestId('results-summary');
    this.resultsHeader = page
      .locator('h1, h2')
      .filter({ hasText: /available in/i });
    this.doctorCards = page.locator(
      '[data-qa-id="doctor_card"], div[class*="doctor-card"]'
    );
    this.doctorNameSelector = 'span[class*="name"]';
    this.doctorSpecializationSelector = 'span[class*="specialization"]';
    this.doctorExperienceSelector = 'span[class*="experience"]';
    this.doctorLocationSelector = 'span[class*="location"]';
    this.doctorFeeSelector = 'span[class*="fee"]';
  }
}

module.exports = { SearchResultsPage };
