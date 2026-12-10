const { test, expect } = require('@playwright/test');
const {
  HealthArticlesActions,
} = require('../PageActions/HealthArticlesActions');

test.describe('TS_Articles_03 - Practo Health Articles (Live)', () => {
  test('@smoke @live TC_Articles_02 - Open article from Practo homepage Health Articles section', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeedFromHome();
    const firstCard = await articles.getCardDetails(0);
    await articles.openArticleFromCard(0);
    await articles.verifyArticleHeadingMatches(firstCard.title);
  });

  test('@positive @live TC_Articles_03_01 - Open first public article from Health Feed', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeed();
    const firstCard = await articles.getCardDetails(0);
    await articles.openArticleFromCard(0);
    await articles.verifyArticleHeadingMatches(firstCard.title);
  });

  test('@positive @live TC_Articles_03_02 - Return to feed and open article from another topic', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeed();
    const firstCard = await articles.getCardDetails(0);
    await articles.openArticleFromCard(0);
    const firstHeading = await articles.verifyArticleHeadingMatches(
      firstCard.title
    );

    await articles.returnToHealthFeedViaBack();
    const secondIndex = await articles.findDifferentTopicCardIndex(
      firstCard.topic,
      firstCard.title
    );
    const secondCard = await articles.getCardDetails(secondIndex);

    await articles.openArticleFromCard(secondIndex);
    const secondHeading = await articles.verifyArticleHeadingMatches(
      secondCard.title
    );
    expect(secondHeading).not.toBe(firstHeading);
  });

  test('@positive @live TC_Articles_03_03 - Compare card title and normalized full article heading', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeed();
    const selectedCard = await articles.getCardDetails(0);
    await articles.openArticleFromCard(0);
    await articles.verifyArticleHeadingMatches(selectedCard.title);
  });

  test('@positive @live TC_Articles_03_04 - Verify opened article contains readable non-empty body', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeed();
    await articles.openArticleFromCard(0);
    await articles.verifyReadableArticleBody();
  });

  test('@live TC_Articles_03_05 - Return to public article list via browser Back', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeed();
    await articles.openArticleFromCard(0);
    await articles.returnToHealthFeedViaBack();
  });

  test('@live TC_Articles_03_06 - Verify displayed author consistency between card and article', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeed();
    const selectedCard = await articles.getCardDetails(0);
    await articles.openArticleFromCard(0);
    await articles.verifyAuthorMatchesIfPresent(selectedCard.author);
  });

  test('@live TC_Articles_03_07 - Verify related article navigation and heading match', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeed();
    await articles.openArticleFromCard(0);
    await articles.verifyRelatedArticleNavigation();
  });

  test('@live @mobile TC_Articles_03_08 - Verify article readability on 390x844 mobile viewport', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.openHealthFeed();
    await articles.openArticleFromCard(0);
    await articles.verifyMobileReadability();
  });

  test('@negative @mock TC_Articles_03_09 - Handle missing article destination without showing unrelated content', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.verifyUnavailableArticleFixture(
      'https://www.practo.com/healthfeed/non-existent-article-404/post',
      'Quick Home Remedies for Toothache'
    );
  });

  test('@negative @mock TC_Articles_03_10 - Handle article body loading failure and return to feed', async ({
    page,
  }) => {
    const articles = new HealthArticlesActions(page);

    await articles.verifyArticleLoadFailureAndRecovery();
  });
});
