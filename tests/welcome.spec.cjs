// The welcome (C0-01) on course home: its words are the hero's line, it plays once on the first visit, then waits for Play (AU-26).
// Board "Course home, first visit" (approved 2 Dec 2026).
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo } = require('./helpers.cjs');

const LINE = 'Welcome to Fraud Prevention. In this course, you’ll follow four colleagues through their working days – and see how fraud can hide in plain sight.';

test('first visit: the welcome plays once, its words are the hero line, no subtitle bar, the hero player follows it @AU-26 @AU-14 @SH-17', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page);
  expect(await page.evaluate(() => __course.audio.playing)).toBe(false);   // nothing before the start gate
  const first = await page.evaluate(() => (document.getElementById('gate-go').click(), {   // pressed and read in one step: a line lasts 30 ms in this mode
    playing: __course.audio.playing, heard: __course.state.data.w,
    line: document.querySelector('.sf-hero__content p').textContent,
    bar: (() => { const s = document.querySelector('.sf-subtitle'); return !!s && !s.hidden; })(),
    worded: document.getElementById('main').classList.contains('sf-main--worded'),
    player: [...document.querySelectorAll('.sf-hero__player [data-act]')].map(b => b.getAttribute('data-act')).join(),
    pause: document.querySelector('.sf-hero__player [data-act="pause"]').getAttribute('aria-label')
  }));
  expect(first).toEqual({ playing: true, heard: 1, line: LINE, bar: false, worded: true, player: 'replay,pause,mute', pause: 'Pause narration' });
  // Pause and Play, pressed and read in one step
  expect(await page.evaluate(() => { const b = () => document.querySelector('.sf-hero__player [data-act="pause"]'); __course.audio.replay(); b().click(); const held = [b().getAttribute('aria-label'), __course.audio.paused]; b().click(); return [held, [b().getAttribute('aria-label'), __course.audio.paused]]; }))
    .toEqual([['Play narration', true], ['Pause narration', false]]);
  await page.locator('.sf-hero__player [data-act="mute"]').click();
  expect(await page.evaluate(() => [SF.state.muted, document.querySelector('.sf-hero__player [data-act="mute"]').getAttribute('aria-pressed')])).toEqual([true, 'true']);
  await page.locator('.sf-hero__player [data-act="mute"]').click();
  await page.waitForFunction(() => !__course.audio.playing);
  await expect(page.locator('.sf-hero__player [data-act="pause"]')).toHaveAttribute('aria-label', 'Play narration');   // after the line, Play runs it again (AU-06)
  expect(errors).toEqual([]);
});

test('a later visit is quiet, and Play or Replay starts the welcome @AU-26', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page);
  await page.locator('#gate-go').click();
  await page.waitForFunction(() => !__course.audio.playing);
  await goTo(page, 'c1-intro');
  await page.evaluate(() => __course.engine.home());
  const later = await page.evaluate(() => ({ playing: __course.audio.playing, replay: document.querySelector('.sf-hero__player [data-act="replay"]').getAttribute('aria-disabled'), pause: document.querySelector('.sf-hero__player [data-act="pause"]').getAttribute('aria-label') }));
  expect(later).toEqual({ playing: false, replay: null, pause: 'Play narration' });
  expect(await page.evaluate(() => (document.querySelector('.sf-hero__player [data-act="pause"]').click(), __course.audio.playing))).toBe(true);
  await page.waitForFunction(() => !__course.audio.playing);
  expect(await page.evaluate(() => (document.querySelector('.sf-hero__player [data-act="replay"]').click(), __course.audio.playing))).toBe(true);
  expect(errors).toEqual([]);
});

test('a save from before the welcome existed loads, and the welcome is not played to a learner who has started @AU-26', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page);
  await page.locator('#gate-go').click();
  await goTo(page, 'c2-intro');
  await page.evaluate(() => { delete __course.state.data.w; __course.engine.home(); });
  expect(await page.evaluate(() => __course.audio.playing)).toBe(false);
  expect(errors).toEqual([]);
});

const FIT = [[1280, 720], [1024, 700], [1000, 700], [768, 1024]];
if (FIT.length !== 4) throw new Error('expected four sizes');
for (const [w, h] of FIT) {
  test(`course home with the welcome player fits ${w} × ${h} with no scroll, first visit and in progress @LY-08 @LY-01`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const errors = await openCourse(page);
    await page.locator('#gate-go').click();
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0);
    await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => /^a-/.test(s.id)); __course.engine.home(); });
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('Start over begins the course afresh, so course home plays the welcome once more @AU-26 @SH-16', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page);
  await page.locator('#gate-go').click();
  await goTo(page, 'c2-intro');
  await page.evaluate(() => __course.engine.home());
  await page.locator('#home-reset').click();
  const r = await page.evaluate(() => (document.querySelector('#dlg-reset [data-go]').click(), { playing: __course.audio.playing, heard: __course.state.data.w, m: __course.state.data.m }));   // confirmed and read in one step: a line lasts 30 ms here
  expect(r).toEqual({ playing: true, heard: 1, m: 0 });
  expect(errors).toEqual([]);
});
