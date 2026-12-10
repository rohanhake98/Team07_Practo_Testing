const { BasePage } = require('../BaseLibrary/BasePage');

class ArticlePage extends BasePage {
  constructor(page) {
    super(page);
    this.articleHeading = page.locator('h1:visible').first();
    this.authorName = page.locator('.author-card .author-name a').first();
    this.authorSpeciality = page.locator('.author-card .author-speciality').first();
    this.articleParagraphs = page.locator('p');
    this.relatedArticles = page.locator('.popular-posts-post');
    this.relatedTitleSelector = 'h4.media-heading';
    this.unavailableFeedback = page
      .locator('h1, h2, [role="alert"]')
      .filter({ hasText: /not found|unavailable|404|failed|unable to load/i })
      .first();
    this.recoveryAction = page
      .getByRole('link', { name: /back to health feed|health feed|retry/i })
      .first();
  }
}

module.exports = { ArticlePage };
