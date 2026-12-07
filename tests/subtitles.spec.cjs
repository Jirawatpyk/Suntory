// Subtitles on a phone (board "Subtitles", approved 2 Dec 2026): short cues (P1, AU-08), left-aligned (P2, AU-01), and room under the content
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

for (const id of ['c6-case-1', 'c3-inbox']) {   // screens whose subtitle docks on a phone (Chapter 1's keeps its own place under the four since its redesign, CC-07)
  test(`390 px, ${id}: while the subtitle is docked, the end of the content can be scrolled out from under it @AU-01`, async ({ page }) => {
    const errors = await open(page, id);
    expect((await sub(page)).docked, 'the subtitle docks on this screen').toBe(true);
    expect(await page.evaluate(() => document.getElementById('main').classList.contains('has-docked')), 'the page keeps room for the docked bar').toBe(true);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(100);
    const r = await page.evaluate(() => { const s = document.querySelector('.sf-subtitle').getBoundingClientRect(), m = document.getElementById('main');
      const last = [...m.children].filter(e => !e.classList.contains('sf-subtitle') && getComputedStyle(e).position !== 'fixed' && e.getBoundingClientRect().height > 0).map(e => e.getBoundingClientRect().bottom);   // the screen's own blocks (a card's picture may run on past the card, clipped)
      return { contentEnd: Math.round(Math.max(...last)), barTop: Math.round(s.top), docked: document.querySelector('.sf-subtitle').classList.contains('is-docked'), room: m.classList.contains('has-docked') }; });
    // still docked: the room under the content lets its end come out from under the bar; back in its own place, nothing lies over the content.
    // Either way the room stays until the screen changes (option A, board "Chapter 1"), so the page never shifts under the learner.
    expect(r.room, 'the room stays').toBe(true);
    if (r.docked) expect(r.contentEnd).toBeLessThanOrEqual(r.barTop);
    expect(errors).toEqual([]);
  });
}

test('390 px, c6-case-1: the room for a docked subtitle stays when a line ends or the narration stops, and goes when Subtitles is turned off or the screen changes @AU-01', async ({ page }) => {
  const errors = await open(page, 'c6-case-1');
  const room = () => page.evaluate(() => document.getElementById('main').classList.contains('has-docked'));
  expect(await room(), 'docked, with room').toBe(true);
  await page.locator('footer [data-act="subs"]').click();
  expect(await room(), 'Subtitles off: no bar, no room').toBe(false);
  await page.locator('footer [data-act="subs"]').click();
  await page.evaluate(() => { __course.audio.replay(); __course.audio.toggle(); });   // a new line docks again; held, as a line lasts 30 ms here
  await page.waitForTimeout(150);
  await page.evaluate(() => __course.audio.stop());
  expect(await room(), 'the narration stopped: the room stays, nothing moves').toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--sf-dock-room')), 'the page keeps it for its scroll padding too').not.toBe('');
  await page.evaluate(() => { const i = __course.engine.current; __course.engine.go(i - 1); });
  expect(await page.evaluate(() => [document.getElementById('main').classList.contains('has-docked'), getComputedStyle(document.documentElement).getPropertyValue('--sf-dock-room')]), 'a new screen: the room goes').toEqual([false, '']);
  expect(errors).toEqual([]);
});

test('390 px, c5-hunt: a control reached with Tab is not left under the docked subtitle @AU-01', async ({ page }) => {
  const errors = await open(page, 'c5-hunt');
  expect((await sub(page)).docked, 'the subtitle docks on this screen').toBe(true);
  const cards = await page.locator('#main button').count();
  expect(cards, 'the controls on the screen').toBeGreaterThanOrEqual(4);
  await page.locator('#main h1').focus();
  /* Each control reached in the screen is either above the docked bar, or the bar has gone back to its own place (Firefox does that for
     the hunt's first markers): neither leaves it under the bar. */
  let reached = 0, docked = 0;
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));   // the course checks the place a frame after the browser's own scroll
    const r = await page.evaluate(() => { const a = document.activeElement, s = document.querySelector('.sf-subtitle');
      if (!a || !document.getElementById('main').contains(a)) return null;
      return { docked: s.classList.contains('is-docked'), bottom: Math.round(a.getBoundingClientRect().bottom), barTop: Math.round(s.getBoundingClientRect().top), name: a.textContent.trim().slice(0, 30) }; });
    if (!r) continue;
    reached++;
    if (!r.docked) continue;
    docked++;
    expect(r.bottom, `${r.name} ends above the bar`).toBeLessThanOrEqual(r.barTop);
  }
  expect(reached, 'controls reached in the screen').toBeGreaterThanOrEqual(4);
  expect(docked, 'controls checked while docked').toBeGreaterThanOrEqual(1);
  expect(errors).toEqual([]);
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });
  /* c4-meet on a phone: the bar under the picture goes from three lines to two at its second line; the items under it move with it */
  async function walk(page, reduce) {
    await page.setViewportSize(SIZES.phone); await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const errors = await openCourse(page, ''); await page.locator('#gate-go').click(); await page.locator('#home-t').waitFor();
    await page.evaluate(() => { __course.audio.play = function (lines, o) { window.__n = { lines, o }; }; });   // the lines are stepped here
    await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = i; __course.engine.go(i); });
    await page.waitForFunction(() => window.__n);
    const say = i => page.evaluate(i => { const l = __n.lines[i]; __n.o.onLine(l, i); SF.chrome.subtitle({ id: l.id, speaker: l.speaker, text: SF.audio.cues(l.text, 90)[0].text }); }, i);
    await say(0); await page.waitForTimeout(500);
    return { errors, say };
  }
  const under = page => page.evaluate(() => { const s = document.querySelector('#main .sf-subtitle'), b = s.getBoundingClientRect().bottom;
    const e = [...document.querySelectorAll('#main .t-scene > *, #main .t-meet > *')].find(x => x !== s && x.getClientRects().length && x.getBoundingClientRect().top >= b - 1);
    return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; });
  test('390 px, c4-meet: a new line of another height eases the bar from its old height to its own, what is under it moving with it; the end is the one motion off gives; Pause ends it at once @AU-01 @AU-03', async ({ page, browser }) => {
    const { errors, say } = await walk(page, false);
    const before = await under(page); expect(before).not.toBeNull();
    await say(1);
    const held = await page.evaluate(() => new Promise(r => requestAnimationFrame(() => { const a = document.querySelector('#main .sf-subtitle').getAnimations().find(x => x.id === 'sf-sub-room'); if (!a) { r(null); return; } a.pause(); a.currentTime = 0; r(true); })));
    expect(held).toBe(true);
    expect(Math.abs(await under(page) - before)).toBeLessThanOrEqual(2);   // nothing jumps
    await page.evaluate(() => SF.motion.hold(true));   // Pause: the bar is never held part way
    expect(await page.evaluate(() => document.querySelector('#main .sf-subtitle').getAnimations().filter(x => x.id === 'sf-sub-room').length)).toBe(0);
    await page.evaluate(() => SF.motion.hold(false));
    const end = await under(page); expect(Math.abs(end - before)).toBeGreaterThan(10);
    const other = await browser.newContext(), off = await other.newPage();   // the same lines with motion off, in a context of its own
    const w = await walk(off, true); await w.say(1);
    expect(await off.evaluate(() => new Promise(r => requestAnimationFrame(() => r(document.querySelector('#main .sf-subtitle').getAnimations().length))))).toBe(0);   // no easing with reduced motion
    await off.waitForTimeout(300);
    expect(await under(off)).toBe(end);
    await other.close();
    expect(errors).toEqual([]);
  });
  test('390 px, c6-case-1: when the lines end, a docked bar fades out over the footer and in again in its own place; with reduced motion it goes at once @AU-01', async ({ page, browser }) => {
    const run = async (pg, reduce) => {
      await pg.setViewportSize(SIZES.phone); await pg.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' });
      const errors = await openCourse(pg, ''); await pg.locator('#gate-go').click(); await pg.locator('#home-t').waitFor();
      await pg.evaluate(() => { __course.audio.play = function (lines, o) { window.__n = { lines, o }; }; });
      await pg.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c6-case-1'); __course.state.data.m = i; __course.engine.go(i); });
      await pg.waitForFunction(() => window.__n);
      await pg.evaluate(() => { const l = __n.lines[0]; SF.chrome.subtitle({ id: l.id, speaker: l.speaker, text: SF.audio.cues(l.text, 90)[0].text }); });
      await pg.waitForFunction(() => document.querySelector('#main .sf-subtitle.is-docked'));
      const now = await pg.evaluate(() => { SF.chrome.rest(); const b = document.querySelector('#main .sf-subtitle'); return { docked: b.classList.contains('is-docked'), fading: b.getAnimations().some(a => a.id === 'sf-sub-rest') }; });
      return { errors, now };
    };
    const { errors, now } = await run(page, false);
    expect(now).toEqual({ docked: true, fading: true });   // still over the footer, fading out
    await page.waitForFunction(() => { const b = document.querySelector('#main .sf-subtitle'); return !b.classList.contains('is-docked') && !b.getAnimations().length && getComputedStyle(b).opacity === '1'; }, null, { timeout: 2000 });
    const other = await browser.newContext(), off = await other.newPage();
    expect((await run(off, true)).now).toEqual({ docked: false, fading: false });   // at once
    await other.close();
    expect(errors).toEqual([]);
  });
});

for (const id of ['c3-bridge', 'c8-notice', 'c6-case-1']) {
  test(`390 px, ${id}, motion on, real timing: a docked subtitle sits above the footer, also after the footer has eased to make room for its status line @LY-04 @LY-16`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.setViewportSize(SIZES.phone);
    const errors = await openCourse(page, ''); await page.locator('#gate-go').click();
    await page.evaluate((sid) => { const i = COURSE.screens.findIndex(s => s.id === sid); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
    await page.waitForTimeout(900);   // the line has started, the status line has come and the footer has eased
    const r = await page.evaluate(() => { const b = document.querySelector('.sf-subtitle.is-docked'), f = document.getElementById('ftr'); return b ? Math.round(b.getBoundingClientRect().bottom - f.getBoundingClientRect().top) : null; });
    expect(r, 'the subtitle docks on this screen at 390 px').not.toBeNull();
    expect(r).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

for (const [from, to] of [['c3-intro', 'c3-bridge'], ['c6-intro', 'c6-case-1'], ['a-q3', 'a-q4']]) {
  test(`390 px, motion on: arriving on ${to}, the footer does not dip and a docked subtitle never sits under it, frame by frame @LY-16 @LY-04`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.setViewportSize(SIZES.phone);
    const errors = await openCourse(page, ''); await page.locator('#gate-go').click();
    await page.evaluate((sid) => { const i = COURSE.screens.findIndex(s => s.id === sid); __course.state.data.m = COURSE.screens.length; __course.engine.go(i); }, from);
    await page.waitForTimeout(600);
    const r = await page.evaluate((sid) => new Promise(res => { const f = document.getElementById('ftr'), tops = [], gaps = [];
      __course.engine.go(COURSE.screens.findIndex(s => s.id === sid));
      let n = 0; (function g() { if (!f.hidden) tops.push(f.getBoundingClientRect().top); const b = document.querySelector('.sf-subtitle.is-docked'); if (b && !f.hidden) gaps.push(f.getBoundingClientRect().top - b.getBoundingClientRect().bottom);
        if (++n < 45) requestAnimationFrame(g); else res({ spread: Math.max(...tops) - Math.min(...tops), minGap: gaps.length ? Math.min(...gaps) : null }); })(); }), to);
    expect(r.spread).toBeLessThan(1);   // the footer keeps its height through the screen change
    if (r.minGap !== null) expect(r.minGap).toBeGreaterThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
