// Pictures loaded ahead (src/js/preload.js): nothing before the learner opens the course; after that every picture of the course, in the
// background; a screen whose pictures were fetched shows them at once, with no request of its own. Spec LMS-24.
'use strict';
const { test, expect } = require('@playwright/test');
const { openCourse, goTo } = require('./helpers.cjs');

const LATER = ['c5-hunt', 'c6-case-1', 'c8-concern'];   // screens far from the start, each drawing its pictures as <img>

test('nothing is fetched before the start gate; after it every picture of the course is, and later screens show theirs at once', { tag: '@LMS-24' }, async ({ page }) => {
  test.setTimeout(90000);
  const errors = await openCourse(page);
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => SF.preload.count())).toBe(0);   // the start gate: nothing loaded ahead yet
  await page.locator('#gate-go').click();
  await page.waitForFunction(() => SF.preload.left() === 0 && SF.preload.count() > 0, null, { timeout: 60000 });
  expect(await page.evaluate(() => SF.preload.count())).toBeGreaterThanOrEqual(150);   // the whole course (154 pictures on 8 Dec 2026)
  let checked = 0;
  for (const id of LATER) {
    const i = await page.evaluate(sid => COURSE.screens.findIndex(s => s.id === sid), id);
    await page.evaluate(n => { __course.state.data.m = Math.max(__course.state.data.m, n); }, i);
    /* read in the same task as the screen is drawn: a picture taken from the page's own list of loaded images is complete at once */
    const pics = await page.evaluate(n => { __course.engine.go(n); return [...document.querySelectorAll('#main img')].filter(im => /media\/img\//.test(im.src)).map(im => ({ src: im.src.split('/').pop(), now: im.complete && im.naturalWidth > 0 })); }, i);
    expect(pics.length, id).toBeGreaterThan(0);
    for (const p of pics) { expect(p.now, id + ' ' + p.src).toBe(true); checked++; }
  }
  expect(checked).toBeGreaterThanOrEqual(LATER.length);
  expect(errors).toEqual([]);
});
