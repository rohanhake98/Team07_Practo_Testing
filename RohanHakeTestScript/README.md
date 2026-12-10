# RohanHakeTestScript — Practo Find Doctors Automation

Playwright + Cucumber BDD + Page Object Model (POM) automation framework for Practo Find Doctors scenarios.

## Folder Structure

- `features/` — Gherkin feature files, Cucumber step definitions, and lifecycle hooks
- `tests/BaseLibrary/` — `BasePage` inheritance helpers and `BrowserManager` session setup/teardown
- `tests/CommonMethods/` — reusable Playwright input and dialog helpers
- `tests/PageObjects/` — centralized element locators (`HomePage`, `FindDoctorsPage`, `SearchResultsPage`)
- `tests/PageActions/` — business flows and web-first assertions (`FindDoctorsActions`, `SearchResultsActions`)
- `tests/TestData/` — externalized JSON datasets (`findDoctorsData.json`)
- `tests/Fixtures/` — Playwright route mock (`practoMock.js`) enabled by default for deterministic offline runs
- `tests/TestScripts/` — Playwright `.spec.js` test suites

## Setup

```powershell
cd RohanHakeTestScript
npm install
npx playwright install
```

## Run Commands

```powershell
# Run both Playwright (.spec.js) and Cucumber BDD suites
npm run test:all

# Playwright Test (TDD)
npm run test:tdd
npm run test:tdd:headed

# Cucumber BDD
npm run test:bdd
$env:HEADLESS="false"; npm run test:bdd

# Filter by tag
npx playwright test --grep "@static"
npx cucumber-js --tags "@bdd"
```

## Live Website Mode

Route mocking is enabled by default (`USE_MOCK !== "false"`). To run against live `practo.com` instead of the mock:

```powershell
$env:USE_MOCK="false"
npm run test:tdd:headed
```

> Note: Production `practo.com` applies Akamai bot protection in automated Chromium (`Challenge Validation` in headless mode and `Access Denied` on `/search/doctors`).
