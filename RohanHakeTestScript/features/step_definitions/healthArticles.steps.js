const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const {
  HealthArticlesActions,
} = require('../../tests/PageActions/HealthArticlesActions');

Given(
  'I open the Practo homepage and navigate to Health Articles',
  async function () {
    this.articles = new HealthArticlesActions(this.page);
    await this.articles.openHealthFeedFromHome();
  }
);

Given('I am on the Practo Health Feed page', async function () {
  this.articles = new HealthArticlesActions(this.page);
  await this.articles.openHealthFeed();
});

When('I record and open the first feed article', async function () {
  this.capturedCard = await this.articles.getCardDetails(0);
  await this.articles.openArticleFromCard(0);
});

When('I open the first feed article and return to the feed', async function () {
  this.firstCard = await this.articles.getCardDetails(0);
  await this.articles.openArticleFromCard(0);
  this.firstHeading = await this.articles.verifyArticleHeadingMatches(
    this.firstCard.title
  );
  await this.articles.returnToHealthFeedViaBack();
});

When('I open a different topic article from the feed', async function () {
  const secondIndex = await this.articles.findDifferentTopicCardIndex(
    this.firstCard.topic,
    this.firstCard.title
  );
  this.secondCard = await this.articles.getCardDetails(secondIndex);
  await this.articles.openArticleFromCard(secondIndex);
});

When('I navigate back to the Health Feed', async function () {
  await this.articles.returnToHealthFeedViaBack();
});

Then(
  'the opened article heading should match the recorded card title',
  async function () {
    await this.articles.verifyArticleHeadingMatches(this.capturedCard.title);
  }
);

Then(
  'the second article heading should differ from the first and match its card',
  async function () {
    const secondHeading = await this.articles.verifyArticleHeadingMatches(
      this.secondCard.title
    );
    expect(secondHeading).not.toBe(this.firstHeading);
  }
);

Then(
  'the article should display a heading and readable non-empty paragraphs',
  async function () {
    await this.articles.verifyReadableArticleBody();
  }
);

Then('the public article list should be accessible again', async function () {
  await this.articles.verifyFeedAccessible();
});

Then(
  'the article author should match the captured card author if available',
  async function () {
    await this.articles.verifyAuthorMatchesIfPresent(this.capturedCard.author);
  }
);

Then(
  'clicking a displayed related article should open the matching article',
  async function () {
    await this.articles.verifyRelatedArticleNavigation();
  }
);

Then(
  'the article should remain readable on a 390x844 mobile viewport without horizontal overflow',
  async function () {
    await this.articles.verifyMobileReadability();
  }
);

When('I open a missing fixture article returning 404', async function () {
  this.articles = new HealthArticlesActions(this.page);
  await this.articles.openMissingArticleFixture(
    'https://www.practo.com/healthfeed/non-existent-article-404/post'
  );
});

When('an article body load request fails', async function () {
  await this.articles.triggerArticleLoadFailure();
});

Then('unavailable article feedback should be displayed', async function () {
  await this.articles.verifyUnavailableFeedbackVisible();
});

Then('no unrelated article heading should be presented', async function () {
  await this.articles.verifyHeadingNotEqual('Quick Home Remedies for Toothache');
});

Then('article load failure feedback should be displayed', async function () {
  await this.articles.verifyUnavailableFeedbackVisible();
});

Then(
  'no false article heading should appear and returning to the feed should succeed',
  async function () {
    await this.articles.verifyNoFalseHeadingAndRecoverToFeed();
  }
);
