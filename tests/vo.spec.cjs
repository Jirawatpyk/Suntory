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
  /* C4-01 is recorded but its file is asked for under a name that does not exist: its line fails (as a missing upload would); c4-trust's
     lines are taken off the list, so that screen has no recording; Chapter 1's files are real */
  await page.addInitScript(() => { let list; Object.defineProperty(window, 'COURSE_AUDIO', { get: () => list, set: v => { list = v.filter(id => !/^C4-0[45]$/.test(id)); } });
    const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
    Object.defineProperty(HTMLMediaElement.prototype, 'src', { configurable: true, get: d.get, set(v) { d.set.call(this, String(v).replace(/C4-01\.mp3$/, 'missing-C4-01.mp3')); } }); });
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

test('Chapters 3 and 4 play from their recordings: C3-08 at its own length, then C3-09 as it ends; C4-01, then Erica and the colleague @AU-11 @AU-16', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize(SIZES.desktop); await watchPlays(page);
  const errors = await openCourse(page, '');
  await page.click('#gate-go'); await goTo(page, 'c3-key');
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C3-08' && v.ok), null, { timeout: 10000 });
  const sub = () => page.evaluate(() => ((document.querySelector('.sf-subtitle:not([hidden])') || {}).textContent || '').trim());
  const t1 = Date.now(), one = await page.evaluate(() => window.__el.duration), s1 = await sub();
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C3-09' && v.ok), null, { timeout: 15000 });
  const gap = (Date.now() - t1) / 1000; await page.waitForTimeout(300); const s2 = await sub();
  expect(s1).toContain('An approval means'); expect(s2).toContain('Now, meet someone');   // each line's own subtitle
  expect(Math.abs(one - 5.49)).toBeLessThan(0.15);   // the element holds C3-08's own file (tools/vo.cjs: 5.49 s)
  expect(gap).toBeGreaterThan(4.9); expect(gap).toBeLessThan(7);   // C3-09 starts as C3-08 ends
  await goTo(page, 'c4-meet');
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C4-01' && v.ok), null, { timeout: 10000 });
  expect(Math.abs(await page.evaluate(() => window.__el.duration) - 9.30)).toBeLessThan(0.15);
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C4-03' && v.ok), null, { timeout: 25000 });
  expect(await page.evaluate(() => window.__vo.map(v => v.file).filter(f => /^C4-/.test(f)))).toEqual(['C4-01', 'C4-02', 'C4-03']);
  expect(await page.evaluate(() => ({ notice: document.querySelector('#notice').textContent.trim(), err: window.__vo.filter(v => v.err && !/AbortError/.test(v.err)).length }))).toEqual({ notice: '', err: 0 });
  expect(errors).toEqual([]);
});

test('Chapter 3\'s inbox feedback is not read into the live region while its recordings are heard, and is read out when muted; the principles still are @AU-30 @AU-11', async ({ browser }) => {
  test.setTimeout(90000);
  /* the first request already decided (Approve, the wrong call): 'decide' approves the second, which plays C3-04 then C3-06; 'return'
     opens the first again, which plays C3-05 alone, so its "Let’s look at that again." is read out */
  const run = async (mute, mode) => {
    const page = await browser.newPage({ viewport: SIZES.desktop }); await watchPlays(page);
    const errors = await openCourse(page, '');
    await page.click('#gate-go');
    if (mute) await page.locator('#hdr [data-act="mute"], .sf-hero__player [data-act="mute"]').first().click();
    await page.evaluate(() => { __course.state.data.a['c3-inbox'] = 'a--'; });
    await goTo(page, 'c3-inbox');
    if (mode === 'decide') { await page.locator('[data-choice="a"]:not([aria-disabled])').first().click({ timeout: 15000 }); await page.waitForFunction(() => window.__vo.some(v => v.file === 'C3-06'), null, { timeout: 15000 }); }
    else { await page.locator('.sf-mailrow[data-row="0"]').click({ timeout: 15000 }); await page.waitForFunction(() => window.__vo.some(v => v.file === 'C3-05'), null, { timeout: 15000 }); }
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => ({ live: document.getElementById('live').textContent, plays: window.__vo.map(v => v.file).filter(f => /^C3-/.test(f)) }));
    await page.close(); return { ...r, errors };
  };
  const on = await run(false, 'decide'), muted = await run(true, 'decide'), back = await run(false, 'return'), backMuted = await run(true, 'return');
  expect(on.plays).toEqual(['C3-04', 'C3-06']);   // the prefix and the feedback play from their recordings
  expect(on.live).not.toContain('Let’s look at that again'); expect(on.live).not.toContain('A senior colleague’s endorsement');
  expect(on.live).toContain('Principles: Keep incompatible duties separate');   // what is not spoken is still read out
  expect(muted.live).toContain('Let’s look at that again.'); expect(muted.live).toContain('A senior colleague’s endorsement'); expect(muted.live).toContain('Principles:');
  expect(back.plays).toEqual(['C3-05']);   // a return replays the feedback line only
  expect(back.live).toContain('Let’s look at that again.'); expect(back.live).not.toContain('Confirming goods received');   // the prefix is not played, so it is read out
  expect(back.live).toContain('Check the delivery.');   // C3-05 does not say its steps: they are read out after it
  expect(backMuted.live).toContain('Confirming goods received');
  expect([...on.errors, ...muted.errors, ...back.errors, ...backMuted.errors]).toEqual([]);
});

test('Chapters 5 to 8 and the closing play from their recordings, each at its own length with its own subtitle: C5-01, C8-06 (a talent), C9-04 @AU-11 @AU-16', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize(SIZES.desktop); await watchPlays(page);
  const errors = await openCourse(page, '');
  await page.click('#gate-go');
  const sub = () => page.evaluate(() => ((document.querySelector('.sf-subtitle:not([hidden])') || {}).textContent || '').trim());
  /* each line's element holds its own file (tools/vo.cjs lengths), its subtitle is its own, and it plays to its end */
  for (const [screen, id, len, words] of [['c5-scene-1', 'C5-01', 4.68, 'Kestrel'], ['c8-report', 'C8-06', 4.02, ''], ['z-closing', 'C9-04', 2.64, '']]) {   // the closing card's heading is its line: no subtitle there
    await goTo(page, screen);
    await page.waitForFunction(id => window.__vo.some(v => v.file === id && v.ok), id, { timeout: 10000 });
    expect(Math.abs(await page.evaluate(() => window.__el.duration) - len)).toBeLessThan(0.15);
    if (words) expect(await sub()).toContain(words);
    await page.waitForFunction(() => !__course.audio.playing, null, { timeout: 30000 });
  }
  expect(await page.evaluate(() => ({ notice: document.querySelector('#notice').textContent.trim(), err: window.__vo.filter(v => v.err && !/AbortError/.test(v.err)).length }))).toEqual({ notice: '', err: 0 });
  expect(errors).toEqual([]);
});

test('Chapter 7\'s vote feedback and Chapter 8\'s prevent feedback are not read into the live region while their recordings are heard, and are read out when muted; the verdict and principle still are @AU-30 @AU-11', async ({ browser }) => {
  test.setTimeout(120000);
  const run = async (mute, screen) => {
    const page = await browser.newPage({ viewport: SIZES.desktop }); await watchPlays(page);
    const errors = await openCourse(page, '');
    await page.click('#gate-go');
    if (mute) await page.locator('#hdr [data-act="mute"], .sf-hero__player [data-act="mute"]').first().click();
    await page.evaluate(s => { __course.state.data.a[s] = 'i'; }, screen);   // the instruction or question already heard: the answers open at once
    await goTo(page, screen);
    const want = screen === 'c7-vote-2' ? ['n', 'C7-03'] : ['y', 'C8-12'];
    await page.locator('.sf-vote__btn[data-v="' + want[0] + '"]:not([aria-disabled="true"])').click({ timeout: 15000 });
    /* the feedback line starts from its file, muted too (at no volume): its announcement was made just before it, as it began (vote.js
       feedback(), casefile.js feedback()); waiting for the play, not a fixed time, rides out the vote's beat on a slow runner (VT-04) */
    await page.waitForFunction(id => window.__vo.some(v => v.file === id), want[1], { timeout: 20000 });
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({ live: document.getElementById('live').textContent, plays: window.__vo.map(v => v.file).filter(f => /^C[78]-/.test(f)) }));
    await page.close(); return { ...r, errors };
  };
  const vote = await run(false, 'c7-vote-2'), voteMuted = await run(true, 'c7-vote-2'), prevent = await run(false, 'c8-prevent'), preventMuted = await run(true, 'c8-prevent');
  expect(vote.plays).toEqual(['C7-03']);   // the feedback plays from its recording
  expect(vote.live).toContain('That’s right.'); expect(vote.live).toContain('Principle:'); expect(vote.live).not.toContain('A family dinner recorded');   // C7-03's words are not read over it
  expect(voteMuted.live).toContain('That’s right.'); expect(voteMuted.live).toContain('Principle:'); expect(voteMuted.live).toContain('A family dinner recorded');
  expect(prevent.plays).toEqual(['C8-12']);
  expect(prevent.live).toContain('Looking back, it could have been.'); expect(prevent.live).not.toContain('Independent supplier approval');
  expect(preventMuted.live).toContain('Looking back, it could have been.'); expect(preventMuted.live).toContain('Independent supplier approval');
  expect([...vote.errors, ...voteMuted.errors, ...prevent.errors, ...preventMuted.errors]).toEqual([]);
});

test('a Chapter 8 cue lands on its recorded second, not its even share: "contact People and Culture" at 1.76 s into C8-04 @AU-16 @AU-11', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize(SIZES.desktop); await watchPlays(page);
  const errors = await openCourse(page, '');
  await page.click('#gate-go'); await goTo(page, 'c8-routes');
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C8-04' && v.ok), null, { timeout: 10000 });
  /* the even clock would put it at 0.38 of 6.27 s, about 2.4 s */
  const at = await page.waitForFunction(() => document.querySelectorAll('.t-route')[1].classList.contains('is-on') && window.__el.currentTime, null, { polling: 'raf', timeout: 15000 }).then(h => h.jsonValue());
  expect(at).toBeGreaterThan(1.6); expect(at).toBeLessThan(2.1);
  expect(errors).toEqual([]);
});

test('a phone\'s subtitle changes as its words are said, not at its even share: C6-01\'s second at 2.55 s @AU-16 @AU-11', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize(SIZES.phone); await watchPlays(page);
  const errors = await openCourse(page, '');
  await page.click('#gate-go'); await goTo(page, 'c6-bridge');
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C6-01' && v.ok), null, { timeout: 10000 });
  /* the recording's own position when the second cue shows: the even clock put it at 1.6 s, while the first sentence was still being said */
  const at = await page.waitForFunction(() => /Here are three more/.test((document.querySelector('.sf-subtitle:not([hidden])') || {}).textContent || '') && window.__el.currentTime, null, { polling: 'raf', timeout: 15000 }).then(h => h.jsonValue());
  expect(at).toBeGreaterThan(2.4); expect(at).toBeLessThan(3);
  expect(errors).toEqual([]);
});

test('a Chapter 3 cue lands on its recorded second, not its even share: the independent check arrives at 19.53 s into C3-01 @AU-16 @AU-11', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize(SIZES.desktop); await watchPlays(page);
  const errors = await openCourse(page, '');
  await page.click('#gate-go'); await goTo(page, 'c3-bridge');
  await page.waitForFunction(() => window.__vo.some(v => v.file === 'C3-01' && v.ok), null, { timeout: 10000 });
  /* read the recording's own position the moment the part turns on: the even clock would put it at 0.52 of 36.28 s, about 18.9 s */
  const at = await page.waitForFunction(() => document.querySelector('[data-duty="ind"]').classList.contains('is-on') && window.__el.currentTime, null, { polling: 'raf', timeout: 40000 }).then(h => h.jsonValue());
  expect(at).toBeGreaterThan(19.35); expect(at).toBeLessThan(19.9);
  expect(errors).toEqual([]);
});
