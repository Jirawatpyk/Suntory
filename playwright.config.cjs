// @playwright/test setup for the course. The older suite (npm test → test/all.cjs) runs beside it until every file
// has moved (.claude/rules/tests.md). Usage: npm run test:pw   (Chromium) · npx playwright test --project=webkit
'use strict';
const { defineConfig, devices } = require('@playwright/test');

// The designed desktop size (tests set others themselves: tests/helpers.cjs SIZES), at a device pixel ratio of 1 in every engine, as
// the older suite measured (Playwright's Desktop Safari profile would make it 2). browser.newContext() inside a test takes these too.
const desktop = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 };

module.exports = defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,                   // CI runners have 2 cores, so Playwright's default (half of them) would run one test at a time
  forbidOnly: !!process.env.CI,
  retries: 0,                                                 // a flaky check is a bug to fix, not to retry
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...desktop } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], ...desktop } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], ...desktop } }
  ]
});
