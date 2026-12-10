const { Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const {
  createBrowserSession,
  closeBrowserSession,
} = require('../../tests/BaseLibrary/BrowserManager');
const { attachPractoMock } = require('../../tests/Fixtures/practoMock');

// Live navigation and multi-row DataTable loops can exceed Cucumber's 5s default.
setDefaultTimeout(60 * 1000);

Before(async function (scenario) {
  const isLiveScenario = scenario.pickle.tags.some(
    (tag) =>
      tag.name === '@live' ||
      tag.name === '@healthArticles' ||
      tag.name === '@labTests'
  );
  const session = await createBrowserSession(
    isLiveScenario ? { channel: 'chrome', headless: false } : {}
  );
  this.browser = session.browser;
  this.context = session.context;
  this.page = session.page;

  if (!isLiveScenario) {
    await attachPractoMock(this.page);
  }
});

After(async function () {
  await closeBrowserSession(this.browser);
});
