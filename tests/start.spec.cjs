// The first test in @playwright/test: the start gate on a first visit, at the three designed sizes.
// Rule IDs are tags (@SH-01); test/spec.cjs reads them with `playwright test --list`.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse } = require('./helpers.cjs');

if (Object.keys(SIZES).length !== 3) throw new Error('expected the three designed sizes, got ' + Object.keys(SIZES).join(', '));   // a loop must not make no tests

for (const [name, size] of Object.entries(SIZES)) {
  test(`first visit opens on the start gate and its button opens course home (${name})`, { tag: '@SH-01' }, async ({ page }) => {
    await page.setViewportSize(size);
    const errors = await openCourse(page);
    await expect(page.locator('#gate-t')).toHaveText('Before you start');   // course home's own heading is under the veil, hidden (SH-37)
    await page.locator('#gate-go').click();
    await expect(page.locator('#home-go')).toBeVisible();
    await expect(page.locator('#main h1')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}
