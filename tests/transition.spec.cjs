// Page transition (SH-33, board "Page transition", approved 2 Dec 2026): the new screen's own blocks fade in, quick within a section and slow
// where a section begins; nothing waits for it. These tests open the course without ?fast=1, which turns the transition off.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo } = require('./helpers.cjs');

const REAL = '';   // no fast mode: real timing, so the transition runs
test.use({ reducedMotion: 'no-preference' });   // the suite reduces motion by default (playwright.config.cjs); here it must run

async function start(page, size = SIZES.desktop) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, REAL);
  await page.locator('#gate-go').click();
  return errors;
}
// What the screen is doing at the moment it opened: pressed and read in one step.
const OPENED = () => {
  const m = document.getElementById('main'), kids = [...m.children];
  const anims = kids.flatMap(c => c.getAnimations().map(a => ({ still: c.classList.contains('sf-enter--still'), sub: c.classList.contains('sf-subtitle'), name: a.animationName, ms: a.effect.getTiming().duration })));
  const h = m.querySelector('h1, h2');
  return { cls: [...m.classList].filter(c => /enter/.test(c)), anims, focused: !!h && document.activeElement === h, playing: __course.audio.playing,
    bars: document.getElementById('hdr').getAnimations({ subtree: true }).length + document.getElementById('ftr').getAnimations({ subtree: true }).length, at: __course.engine.current };
};
async function press(page, act) {
  return page.evaluate(([a, fn]) => { document.querySelector(`#ftr [data-act="${a}"]`).click(); return (0, eval)('(' + fn + ')')(); }, [act, OPENED.toString()]);
}
async function open(page, fn) { return page.evaluate(([f, read]) => { (0, eval)('(' + f + ')')(); return (0, eval)('(' + read + ')')(); }, [fn.toString(), OPENED.toString()]); }

test('Next within a chapter: the blocks fade in quickly from above; focus, narration and the bars do not wait @SH-33', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, 'c4-intro');
  await page.waitForTimeout(700);   // the double-press guard after a screen opens (600 ms)
  const r = await press(page, 'next');
  expect(r.at).toBe(await page.evaluate(() => COURSE.screens.findIndex(s => s.id === 'c4-meet')));
  expect(r.cls).toEqual(['sf-main--enter']);
  expect(r.anims.length, 'the blocks are fading').toBeGreaterThan(0);
  expect(r.anims.every(a => a.ms === 240), 'quick: 240 ms').toBe(true);
  expect(r.anims.filter(a => !a.still).every(a => a.name === 'sf-fade-in'), 'from above, the Style guide’s entrance').toBe(true);
  expect(r.anims.filter(a => a.still).every(a => a.name === 'sf-fade'), 'a block that holds the subtitle only fades').toBe(true);
  expect(r.anims.some(a => a.sub), 'the subtitle does not fade').toBe(false);
  expect(r).toMatchObject({ focused: true, playing: true, bars: 0 });
  expect(errors).toEqual([]);
});

test('a new section opens slowly: a chapter, Back into another chapter, course home @SH-33', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page, REAL);
  // the gate's press reveals course home under its veil (SH-37): it does not open, so it does not fade in
  const gate = await open(page, () => document.getElementById('gate-go').click());
  expect(gate.cls).toEqual([]);
  await page.waitForFunction(() => !document.querySelector('.t-veil'));
  // course home opened from a screen fades in slowly: pressed and read in one step, as press() does, since the class goes when the 400 ms fade ends (a separate read could come after it on a loaded runner)
  const home = await open(page, () => __course.engine.home());
  expect(home.cls).toEqual(['sf-main--enter-slow']);
  await goTo(page, 'c3-key');
  await page.waitForTimeout(700);
  await page.evaluate(() => __course.audio.stop());
  await page.evaluate(() => { const i = __course.engine.current; __course.state.data.m = Math.max(__course.state.data.m, i + 1); });
  await page.evaluate(() => { document.querySelector('#ftr [data-act="next"]').removeAttribute('aria-disabled'); });
  const chapter = await press(page, 'next');
  expect(chapter.at).toBe(await page.evaluate(() => COURSE.screens.findIndex(s => s.id === 'c4-intro')));
  await page.waitForTimeout(700);
  const back = await press(page, 'back');
  const home2 = await open(page, () => __course.engine.home());
  for (const [what, r] of [['chapter', chapter], ['back', back], ['home', home2]]) {
    expect(r.cls, what).toEqual(['sf-main--enter-slow']);
    expect(r.anims.length, what).toBeGreaterThan(0);
    expect(r.anims.every(a => a.ms === 400 && a.name === 'sf-fade'), `${what}: slow, opacity only`).toBe(true);
    expect(r.focused, what).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('the fade ends with its class: a block that arrives later is not faded by it @SH-33', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, 'c4-meet');
  // the class goes when the first block's fade ends (0.4 s) or after 1 s at most (engine.js enter()): wait for that, not a fixed 600 ms,
  // which a loaded CI runner could outlast (main, 7 Dec 2026). A class that never goes still fails here.
  await page.waitForFunction(() => !/enter/.test(document.getElementById('main').className), null, { timeout: 3000 });
  const r = await page.evaluate(() => { const m = document.getElementById('main'); const d = document.createElement('div'); d.textContent = 'later'; m.appendChild(d);
    return { cls: [...m.classList].filter(c => /enter/.test(c)), still: m.querySelectorAll('.sf-enter--still').length, anims: d.getAnimations().length }; });
  expect(r).toEqual({ cls: [], still: 0, anims: 0 });
  expect(errors).toEqual([]);
});

test('no transition under reduced motion @SH-33', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await start(page);
  await goTo(page, 'c4-intro');
  await page.waitForTimeout(700);
  const r = await press(page, 'next');
  expect(r.anims).toEqual([]);
  expect(r.focused).toBe(true);
  expect(errors).toEqual([]);
});

test('no transition in the tests’ fast mode @SH-33', async ({ page }) => {
  await page.setViewportSize(SIZES.desktop);
  const errors = await openCourse(page);   // ?fast=1
  await page.locator('#gate-go').click();
  await goTo(page, 'c4-intro');
  const r = await press(page, 'next');
  expect(r.cls).toEqual([]);
  expect(r.anims).toEqual([]);
  expect(errors).toEqual([]);
});

test('a double press of Next during the fade moves one screen @SH-33', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, 'c4-intro');
  await page.waitForTimeout(700);
  const at = await page.evaluate(() => { const n = () => document.querySelector('#ftr [data-act="next"]'); n().click(); n().click(); return __course.engine.current; });
  expect(at).toBe(await page.evaluate(() => COURSE.screens.findIndex(s => s.id === 'c4-meet')));
  expect(errors).toEqual([]);
});

for (const id of ['c6-case-1', 'c3-inbox']) {   // screens whose subtitle docks on a phone (Chapter 1's keeps its own place under the four since its redesign, CC-07)
  test(`390 px, ${id}: a docked subtitle stays where it is while the screen fades in @SH-33 @AU-01`, async ({ page }) => {
    const errors = await start(page, SIZES.phone);
    const prev = await page.evaluate(sid => COURSE.screens[COURSE.screens.findIndex(s => s.id === sid) - 1].id, id);
    await goTo(page, prev);
    await page.evaluate(sid => { __course.state.data.m = Math.max(__course.state.data.m, COURSE.screens.findIndex(s => s.id === sid)); }, id);
    await page.waitForTimeout(700);
    await page.evaluate(() => { document.querySelector('#ftr [data-act="next"]').removeAttribute('aria-disabled'); document.querySelector('#ftr [data-act="next"]').click(); });
    const top = () => page.evaluate(() => { const s = document.querySelector('.sf-subtitle'); return s && !s.hidden ? { docked: s.classList.contains('is-docked'), top: Math.round(s.getBoundingClientRect().top) } : null; });
    await page.waitForTimeout(80);
    const during = await top();
    await page.waitForTimeout(500);
    const after = await top();
    expect(during && during.docked, 'the subtitle is docked while the screen fades in').toBe(true);
    if (after.docked) expect(Math.abs(during.top - after.top), 'the bar does not move with the fade').toBeLessThanOrEqual(1);
    const still = await page.evaluate(() => [...document.getElementById('main').children].filter(c => c.matches('.sf-scene-area, [data-subtitles]') || c.querySelector('.sf-scene-area, [data-subtitles]')).length);
    expect(still, 'a block holds the subtitle’s place').toBeGreaterThanOrEqual(id === 'c3-inbox' ? 1 : 0);
    expect(errors).toEqual([]);
  });
}
