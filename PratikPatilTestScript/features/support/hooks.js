const fs = require('fs');
const path = require('path');
const { Before, After, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { BrowserManager } = require('../../tests/BaseLibrary/BrowserManager.spec');
const { LabCartActions } = require('../../tests/PageActions/LabCartActions.spec');

setDefaultTimeout(60 * 1000);

Before(async function () {
  this.browserManager = new BrowserManager();
  this.page = await this.browserManager.launch();
  this.labCartActions = new LabCartActions(this.page);
});

After(async function (scenario) {
  if (scenario.result?.status === Status.FAILED && this.page) {
    const screenshotsDir = path.join(process.cwd(), 'test-results', 'screenshots');
    fs.mkdirSync(screenshotsDir, { recursive: true });
    const safeName = scenario.pickle.name.replace(/[^a-z0-9_-]+/gi, '_').toLowerCase();
    const screenshotPath = path.join(screenshotsDir, `${safeName}-${Date.now()}.png`);
    const screenshotBuffer = await this.page.screenshot({ path: screenshotPath, fullPage: true });
    await this.attach(screenshotBuffer, 'image/png');
  }

  await this.browserManager?.close();
});
