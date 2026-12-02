// Subtitles on a phone (board "Subtitles", approved 3 Dec 2026): short cues (P1, AU-08), left-aligned (P2, AU-01), and room under the content
// while a subtitle is docked (P3, AU-01). The narration is held with Pause in the same step that opens the screen, so the first cue is on screen.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse } = require('./helpers.cjs');

async function open(page, id) {
  await page.setViewportSize(SIZES.phone);
  const errors = await openCourse(page);
  await page.locator('#gate-go').click();
  await page.evaluate((sid) => { const i = COURSE.screens.findIndex(s => s.id === sid); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); if (__course.audio.playing) __course.audio.toggle(); }, id);
  await page.waitForTimeout(150);   // the docked place is set on the next frame
  return errors;
}
const sub = (page) => page.evaluate(() => { const s = document.querySelector('.sf-subtitle'); if (!s || s.hidden) return null; const r = s.getBoundingClientRect(), c = getComputedStyle(s);
  const lines = Math.round((r.height - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom)) / parseFloat(c.lineHeight));
  return { lines, align: c.textAlign, docked: s.classList.contains('is-docked'), text: s.textContent }; });

const LONG = ['c2-triangle', 'c7-vote-1'];   // their first lines are the longest on a no-scene screen
for (const id of LONG) {
  test(`390 px, ${id}: the first cue is at most 3 lines, left-aligned @AU-08 @AU-01`, async ({ page }) => {
    const errors = await open(page, id);
    const s = await sub(page);
    expect(s, 'a subtitle is on screen').not.toBeNull();
    expect(s.lines).toBeLessThanOrEqual(3);
    expect(s.align).toBe('left');
    expect(s.text.length).toBeLessThanOrEqual(90 + 'Narrator: '.length);
    expect(errors).toEqual([]);
  });
}

for (const id of ['c1-who', 'c3-inbox']) {
  test(`390 px, ${id}: while the subtitle is docked, the end of the content can be scrolled out from under it @AU-01`, async ({ page }) => {
    const errors = await open(page, id);
    expect((await sub(page)).docked, 'the subtitle docks on this screen').toBe(true);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(100);
    const r = await page.evaluate(() => { const s = document.querySelector('.sf-subtitle').getBoundingClientRect(), m = document.getElementById('main');
      const last = [...m.children].filter(e => !e.classList.contains('sf-subtitle') && e.getBoundingClientRect().height > 0).map(e => e.getBoundingClientRect().bottom);   // the screen's own blocks (a card's picture may run on past the card, clipped)
      return { contentEnd: Math.round(Math.max(...last)), barTop: Math.round(s.top), docked: document.querySelector('.sf-subtitle').classList.contains('is-docked'), room: m.classList.contains('has-docked') }; });
    // still docked: the room under the content lets its end come out from under the bar; back in its own place: nothing lies over the content and the room is gone
    if (r.docked) { expect(r.room).toBe(true); expect(r.contentEnd).toBeLessThanOrEqual(r.barTop); } else expect(r.room).toBe(false);
    expect(errors).toEqual([]);
  });
}
