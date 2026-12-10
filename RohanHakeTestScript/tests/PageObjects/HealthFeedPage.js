const { BasePage } = require('../BaseLibrary/BasePage');

class HealthFeedPage extends BasePage {
  constructor(page) {
    super(page);
    this.practoHomeUrl = 'https://www.practo.com/';
    this.healthFeedUrl = 'https://www.practo.com/healthfeed';
    this.homeHealthArticlesHeading = page.getByRole('heading', {
      name: 'Read top articles from health experts',
    });
    this.seeAllArticlesButton = page.getByRole('button', {
      name: 'See all articles',
    });
    this.feedCards = page.locator('.fit-feed-post');
    this.cardTitleSelector = '.fit-feed-post-title a';
    this.cardAuthorSelector = '.fit-feed-post-author-name';
    this.cardTopicSelector = '.post-top-tags .interest-tag';
  }
}

module.exports = { HealthFeedPage };
