// The recorded voice-over (AU-11, AU-16), in real time, not fast mode (fast mode times every line by its words and never asks for a file):
// a recorded line plays from its own file to its end at its real length, its subtitle moves through its cues, and nothing falls back to the
// word clock (AU-12). A browser that refused to play would show the "Sound didn't load" notice: this test fails then, instead of passing quietly.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo } = require('./helpers.cjs');

/* Records each play() of a voice file and whether it was allowed, before the course loads. A play cut short by the course's own next line
   or screen (AbortError) is not a refusal: audio.js treats it the same way. */
const watchPlays = page => page.addInitScript(() => {
  window.__vo = []; const P = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { const r = P.apply(this, arguments), rec = { file: /silence\.mp3/.test(this.src) ? 'silence' : (this.src.match(/\/(C\d-\d+)\.mp3/) || [])[1] || null, inPress: !!window.__inPress };
    if (rec.file) window.__el = this;
    if (rec.file) { window.__vo.push(rec); if (r && r.then) r.then(() => { rec.ok = true; }, e => { rec.err = String(e); }); } return r; };
});

test('the welcome plays from its recording after the start gate, through to its end @AU-11 @AU-26 @AU-14', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize(SIZES.desktop); await watchPlays(page);
  const errors = await openCourse(page, '');
  expect(await page.evaluate(() => window.__vo.length)).toBe(0);   // nothing before the press
  await page.evaluate(() => { const b = document.getElementById('gate-go'); b.addEventListener('click', () => { window.__inPress = true; }, { capture: true }); b.addEventListener('click', () => { window.__inPress = false; }); });
  await page.click('#gate-go');
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C0-01' && v.ok), null, { timeout: 10000 });
  // the voice's element was primed with silence inside the press, before the welcome's own play from a timer (AU-14: iOS allows sound only from a gesture)
  // (with motion off the welcome starts in the press too: the veil clears at once)
  expect(await page.evaluate(() => window.__vo.slice(0, 2).map((v, i) => v.file + (i === 0 && v.inPress ? ' in the press' : '')))).toEqual(['silence in the press', 'C0-01']);
  // and it really played (or was cut short by the welcome taking the element, with motion off): a refused primer would leave iOS refusing the voice
  expect(await page.evaluate(() => { const s = window.__vo[0]; return s.ok === true || /AbortError/.test(s.err || ''); })).toBe(true);
  const t0 = Date.now();
  await page.waitForFunction(() => !__course.audio.playing, null, { timeout: 30000 });
  const took = (Date.now() - t0) / 1000;
  expect(took).toBeGreaterThan(6);   // the recording is 9.5 s; the word clock would give about 10.7 s, so also check it was the file that played
  expect(await page.evaluate(() => ({ notice: document.querySelector('#notice').textContent.trim(), err: window.__vo.filter(v => v.err && !/AbortError/.test(v.err)).length }))).toEqual({ notice: '', err: 0 });
  expect(errors).toEqual([]);
});

test('Chapter 1 plays from its recordings: C1-01 at its own length, then C1-02 as it ends, each with its own subtitle @AU-11 @AU-16 @AU-01', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize(SIZES.desktop); await watchPlays(page);
  const errors = await openCourse(page, '');
  await page.click('#gate-go'); await goTo(page, 'c1-who');
  const sub = () => page.evaluate(() => ((document.querySelector('.sf-subtitle:not([hidden])') || {}).textContent || '').trim());
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C1-01' && v.ok), null, { timeout: 10000 });
  const t1 = Date.now(), one = await page.evaluate(() => window.__el.duration), s1 = await sub();
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C1-02' && v.ok), null, { timeout: 15000 });
  const gap = (Date.now() - t1) / 1000; await page.waitForTimeout(300); const s2 = await sub();
  expect(Math.abs(one - 5.83)).toBeLessThan(0.15);   // the element holds C1-01's own file (tools/vo.cjs: 5.83 s)
  expect(gap).toBeGreaterThan(5.3); expect(gap).toBeLessThan(7.5);   // C1-02 starts as C1-01 ends, not on the word clock
  expect(s1).toContain('Four colleagues'); expect(s2).toContain('Erica');
  expect(await page.evaluate(() => ({ notice: document.querySelector('#notice').textContent.trim(), err: window.__vo.filter(v => v.err && !/AbortError/.test(v.err)).length }))).toEqual({ notice: '', err: 0 });
  expect(errors).toEqual([]);
});

test('a recording that fails warns; the warning goes when a recording plays again, and stays while none does @AU-12 @SH-27', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize(SIZES.desktop); await watchPlays(page);
  /* C4-01 is listed as recorded but has no file: its line fails (as a missing upload would); Chapter 1's files are real */
  await page.addInitScript(() => { let list; Object.defineProperty(window, 'COURSE_AUDIO', { get: () => list, set: v => { list = v.concat('C4-01'); } }); });
  const errors = await openCourse(page, '');
  await page.click('#gate-go'); await goTo(page, 'c4-meet');
  const notice = () => page.evaluate(() => document.querySelector('#notice').textContent.trim());
  await page.waitForFunction(() => /Sound didn’t load/.test(document.querySelector('#notice').textContent), null, { timeout: 15000 });
  await goTo(page, 'c4-trust');   // no recording here: sound has not come back, so the warning stays
  await page.waitForTimeout(1000); expect(await notice()).toMatch(/^Sound didn’t load/);
  await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c1-who'); __course.state.data.m = i; __course.engine.go(i); });   // as a first visit: its recordings play
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C1-01' && v.ok), null, { timeout: 10000 });
  await expect.poll(notice, { timeout: 2000 }).toBe('');   // a recording plays: the cause is gone
  expect(await page.evaluate(() => __course.state.subtitles)).toBe(true);   // the subtitles it turned on stay on (the choice is kept)
  expect(await page.evaluate(() => SF.audio.heard(COURSE.screens.find(s => s.id === 'c1-who').vo[0]))).toBe(true);   // and its lines count as heard again (AU-30)
  expect(errors.filter(e => !/ERR_FILE_NOT_FOUND|C4-01/.test(e))).toEqual([]);   // the missing file's own load error is expected
});

test('Chapter 1\'s feedback is not read into the live region while its recording is heard, and is read out when muted @AU-30 @AU-11', async ({ browser }) => {
  test.setTimeout(60000);
  const run = async (mute) => {
    const page = await browser.newPage({ viewport: SIZES.desktop }); await watchPlays(page);
    const errors = await openCourse(page, '');
    await page.click('#gate-go');
    if (mute) await page.locator('#hdr [data-act="mute"], .sf-hero__player [data-act="mute"]').first().click();
    await page.evaluate(() => { __course.state.data.a['c1-who'] = 'i'; });   // the intro already heard: the four open for a choice at once
    await goTo(page, 'c1-who');
    await page.waitForFunction(() => !!document.querySelector('.t-wd__panel:not([aria-disabled])'), null, { timeout: 15000 });
    await page.locator('.t-wd__panel').first().click();
    await page.waitForFunction(() => window.__vo.some(v => v.file === 'C1-07'), null, { timeout: 10000 });
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => ({ live: document.getElementById('live').textContent, heard: SF.audio.heard(COURSE.screens.find(s => s.id === 'c1-who').vo[0]) }));
    await page.close(); return { ...r, errors };
  };
  const on = await run(false), muted = await run(true);
  expect(on.heard).toBe(true); expect(on.live).not.toContain('you can’t tell by looking');   // heard in the voice: not read over it
  expect(muted.heard).toBe(false); expect(muted.live).toContain('you can’t tell by looking');   // muted: the screen reader reads it
  expect([...on.errors, ...muted.errors]).toEqual([]);
});

test('Chapter 2\'s verdict is not read into the live region while its recording is heard, and is read out when muted; its fact still is @AU-30 @AU-11', async ({ browser }) => {
  test.setTimeout(60000);
  const run = async (mute) => {
    const page = await browser.newPage({ viewport: SIZES.desktop }); await watchPlays(page);
    const errors = await openCourse(page, '');
    await page.click('#gate-go');
    if (mute) await page.locator('#hdr [data-act="mute"], .sf-hero__player [data-act="mute"]').first().click();
    await page.evaluate(() => { __course.state.data.a['c2-ask'] = 'i'; });   // the question already heard: the answers open at once
    await goTo(page, 'c2-ask');
    await page.waitForFunction(() => [...document.querySelectorAll('.t-tri__opt')].some(b => !b.disabled), null, { timeout: 15000 });
    await page.locator('.t-tri__opt').first().click();
    await page.waitForTimeout(1200);
    const r = await page.evaluate(() => ({ live: document.getElementById('live').textContent, plays: window.__vo.map(v => v.file).filter(f => /^C2-/.test(f)) }));
    await page.close(); return { ...r, errors };
  };
  const on = await run(false), muted = await run(true);
  expect(on.plays[0]).toMatch(/^C2-0[78]$/);   // the verdict plays from its recording
  expect(on.live).not.toMatch(/That’s right\.|Not quite\./); expect(on.live).not.toContain('Strong internal controls');
  expect(on.live).toContain('Source:');   // what is not spoken (the fact) is still read out
  expect(muted.live).toMatch(/That’s right\.|Not quite\./); expect(muted.live).toContain('Strong internal controls');
  expect([...on.errors, ...muted.errors]).toEqual([]);
});
