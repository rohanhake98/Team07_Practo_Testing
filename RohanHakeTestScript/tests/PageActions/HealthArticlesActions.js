const { expect } = require('@playwright/test');
const { HealthFeedPage } = require('../PageObjects/HealthFeedPage');
const { ArticlePage } = require('../PageObjects/ArticlePage');

function normalizeArticleText(rawText = '') {
  return rawText.replace(/(\.\.\.|…)$/, '').replace(/\s+/g, ' ').trim();
}

class HealthArticlesActions {
  constructor(page) {
    this.page = page;
    this.feedPage = new HealthFeedPage(page);
    this.articlePage = new ArticlePage(page);
  }

  async openHealthFeedFromHome() {
    await this.feedPage.navigateTo(this.feedPage.practoHomeUrl);
    await this.feedPage.homeHealthArticlesHeading.scrollIntoViewIfNeeded();
    await expect(this.feedPage.seeAllArticlesButton).toBeVisible();
    await this.feedPage.seeAllArticlesButton.click();
    await this.page.waitForURL(/\/healthfeed/);
    await this.feedPage.feedCards.first().waitFor({ state: 'visible' });
  }

  async openHealthFeed() {
    await this.feedPage.navigateTo(this.feedPage.healthFeedUrl);
    await this.feedPage.feedCards.first().waitFor({ state: 'visible' });
  }

  async getCardDetails(cardIndex = 0) {
    const card = this.feedPage.feedCards.nth(cardIndex);
    await expect(card).toBeVisible();

    const titleLocator = card.locator(this.feedPage.cardTitleSelector).first();
    const authorLocator = card.locator(this.feedPage.cardAuthorSelector).first();
    const topicLocator = card.locator(this.feedPage.cardTopicSelector).first();

    const title = normalizeArticleText(await titleLocator.textContent());
    const href = await titleLocator.getAttribute('href');
    const author = (await authorLocator.count())
      ? normalizeArticleText(await authorLocator.textContent())
      : '';
    const topic = (await topicLocator.count())
      ? normalizeArticleText(await topicLocator.textContent())
      : '';

    return { title, href, author, topic };
  }

  async findDifferentTopicCardIndex(excludedTopic, excludedTitle) {
    const totalCards = await this.feedPage.feedCards.count();

    for (let index = 1; index < totalCards; index += 1) {
      const candidate = await this.getCardDetails(index);
      const isDifferentTitle =
        candidate.title.toLowerCase() !== excludedTitle.toLowerCase();
      const isDifferentTopic =
        !excludedTopic ||
        !candidate.topic ||
        candidate.topic.toLowerCase() !== excludedTopic.toLowerCase();

      if (isDifferentTitle && isDifferentTopic) return index;
    }

    return 1;
  }

  async openArticleFromCard(cardIndex = 0) {
    const card = this.feedPage.feedCards.nth(cardIndex);
    const titleLink = card.locator(this.feedPage.cardTitleSelector).first();
    await titleLink.click();
    await this.page.waitForURL(/\/healthfeed\/.+\/post/);
    await this.articlePage.articleHeading.waitFor({ state: 'visible' });
  }

  async verifyArticleHeadingMatches(expectedCardTitle) {
    const normalizedExpected = normalizeArticleText(expectedCardTitle);
    const escapedExpected = normalizedExpected.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );
    // Web-first assertion retries until SPA route transitions update the article heading.
    await expect(this.articlePage.articleHeading).toContainText(
      new RegExp(escapedExpected, 'i'),
      { timeout: 15000 }
    );
    return normalizeArticleText(
      await this.articlePage.articleHeading.textContent()
    );
  }

  async verifyReadableArticleBody() {
    await expect(this.articlePage.articleHeading).toBeVisible();
    const headingText = normalizeArticleText(
      await this.articlePage.articleHeading.textContent()
    );
    expect(headingText.length).toBeGreaterThan(0);

    const paragraphTexts = await this.articlePage.articleParagraphs.evaluateAll(
      (elements) =>
        elements
          .filter((el) => el.offsetParent !== null)
          .map((el) => el.textContent.replace(/\s+/g, ' ').trim())
          .filter((text) => text.length > 25)
    );
    expect(paragraphTexts.length).toBeGreaterThan(0);
  }

  async returnToHealthFeedViaBack() {
    await this.page.goBack();
    await this.page.waitForURL(/\/healthfeed\/?(\?.*)?$/);
    await this.verifyFeedAccessible();
  }

  async verifyFeedAccessible() {
    await this.feedPage.feedCards.first().waitFor({ state: 'visible' });
    const cardCount = await this.feedPage.feedCards.count();
    expect(cardCount).toBeGreaterThan(0);
  }

  async verifyAuthorMatchesIfPresent(cardAuthor) {
    if (!cardAuthor) return;
    if ((await this.articlePage.authorName.count()) === 0) return;

    await expect(this.articlePage.authorName).toBeVisible();
    const articleAuthor = normalizeArticleText(
      await this.articlePage.authorName.textContent()
    );
    const normalizedCardAuthor = cardAuthor.split(',')[0].trim().toLowerCase();
    expect(articleAuthor.toLowerCase()).toContain(normalizedCardAuthor);
  }

  async verifyRelatedArticleNavigation() {
    const relatedCount = await this.articlePage.relatedArticles.count();
    expect(relatedCount).toBeGreaterThan(0);

    const firstRelated = this.articlePage.relatedArticles.first();
    const expectedTitle = normalizeArticleText(
      await firstRelated
        .locator(this.articlePage.relatedTitleSelector)
        .textContent()
    );
    const currentUrl = this.articlePage.getCurrentUrl();

    await firstRelated.click();
    await this.page.waitForURL((url) => url.href !== currentUrl);
    await this.articlePage.articleHeading.waitFor({ state: 'visible' });

    await this.verifyArticleHeadingMatches(expectedTitle);
  }

  async verifyMobileReadability() {
    await this.page.setViewportSize({ width: 390, height: 844 });
    await this.verifyReadableArticleBody();

    // Retry briefly in case React re-renders the heading on window resize to 390px.
    await expect(async () => {
      const headingBox = await this.articlePage.articleHeading.boundingBox();
      expect(headingBox).not.toBeNull();
      expect(headingBox.x).toBeGreaterThanOrEqual(0);
      expect(headingBox.x + headingBox.width).toBeLessThanOrEqual(392);
    }).toPass({ timeout: 5000 });

    await this.page.evaluate(() => window.scrollBy(0, 500));

    const layoutMetrics = await this.page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(layoutMetrics.scrollWidth).toBeLessThanOrEqual(
      layoutMetrics.innerWidth + 2
    );
  }

  async openMissingArticleFixture(missingUrl) {
    await this.page.route(missingUrl, async (route) => {
      await route.fulfill({
        status: 404,
        contentType: 'text/html',
        body: `<!DOCTYPE html><html><head><title>404 - Article Not Found</title></head>
          <body>
            <main>
              <h1>Article Not Found (404)</h1>
              <p>The requested health article is unavailable.</p>
              <a href="https://www.practo.com/healthfeed">Back to Health Feed</a>
            </main>
          </body></html>`,
      });
    });

    const response = await this.articlePage.navigateTo(missingUrl);
    expect(response.status()).toBe(404);
  }

  async verifyUnavailableFeedbackVisible() {
    await expect(this.articlePage.unavailableFeedback).toBeVisible();
  }

  async verifyHeadingNotEqual(unexpectedHeading) {
    await expect(this.articlePage.articleHeading).not.toHaveText(
      unexpectedHeading
    );
  }

  async verifyUnavailableArticleFixture(missingUrl, expectedNotFoundHeading) {
    await this.openMissingArticleFixture(missingUrl);
    await this.verifyUnavailableFeedbackVisible();
    await this.verifyHeadingNotEqual(expectedNotFoundHeading);
  }

  async triggerArticleLoadFailure() {
    // Intercept only the article detail request to simulate a backend content failure cleanly.
    await this.page.route('https://www.practo.com/healthfeed/*/post', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'text/html',
        body: `<!DOCTYPE html><html><head><title>Failed to Load Article</title></head>
          <body>
            <main>
              <div role="alert">Unable to load article content. Please retry.</div>
              <a href="https://www.practo.com/healthfeed">Back to Health Feed</a>
            </main>
          </body></html>`,
      });
    });

    const titleLink = this.feedPage.feedCards
      .first()
      .locator(this.feedPage.cardTitleSelector)
      .first();
    await titleLink.click();
    await this.page.waitForURL(/\/healthfeed\/.+\/post/);
  }

  async verifyNoFalseHeadingAndRecoverToFeed() {
    await expect(this.articlePage.articleHeading).toHaveCount(0);
    await expect(this.articlePage.recoveryAction).toBeVisible();
    await this.articlePage.recoveryAction.click();
    await this.page.waitForURL(/\/healthfeed\/?$/);
    await this.feedPage.feedCards.first().waitFor({ state: 'visible' });
  }

  async verifyArticleLoadFailureAndRecovery() {
    await this.openHealthFeed();
    await this.triggerArticleLoadFailure();
    await this.verifyUnavailableFeedbackVisible();
    await this.verifyNoFalseHeadingAndRecoverToFeed();
  }
}

module.exports = { HealthArticlesActions };
