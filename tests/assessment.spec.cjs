// The Final Assessment: the opening (assessintro.js, AI-01 to AI-02), the ten questions (question.js, QU-01 to QU-13) and the result with its
// review (result.js, RS-01 to RS-10), drawn to the board "After Chapter 8" (approved 6 Dec 2026). Moved here from test/question.cjs and
// test/result.cjs with the rebuild (7 Dec 2026); their checks are kept, on the new look.
'use strict';
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { SIZES, openCourse, goTo, settle } = require('./helpers.cjs');

test.describe.configure({ timeout: 180000 });
const ok = n => test.info().annotations.push({ type: 'check', description: n });

async function open(page, size = SIZES.desktop, query = 'fast=1') {
  await page.setViewportSize(size);
  const errors = await openCourse(page, query);
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  return errors;
}
const foot = page => page.evaluate(() => { const n = document.querySelector('[data-act="next"]'); return { label: n.textContent.trim(), locked: n.hasAttribute('aria-disabled'), status: document.getElementById('ftr-status').textContent }; });
const saved = (page, id) => page.evaluate(id => __course.state.data.a[id], id);
const scroll = page => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const sideways = page => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
const check = async (page, i) => { await page.locator('.t-opt').nth(i).click(); await page.click('[data-act="next"]'); };
/* the result with the given answers already saved (one letter per question, '-' for none), as if the last question had just been checked */
const withAnswers = (page, letters) => page.evaluate(letters => { const d = __course.state.data, Q = SF.assessment.questions(), r = COURSE.screens.findIndex(s => s.id === 'a-result');
  Q.forEach((q, i) => { if (letters[i] === '-') delete d.a[q.id]; else d.a[q.id] = letters[i]; }); d.m = Math.max(d.m, r); __course.engine.go(r); }, letters);
const card = page => page.evaluate(() => ({ h1: document.querySelector('#main h1').firstChild.textContent, said: document.querySelector('#main h1').textContent + ' / ' + document.getElementById(document.querySelector('#main h1').getAttribute('aria-describedby')).textContent,
  score: document.querySelector('.sf-result__score strong').textContent, line: document.querySelector('.sf-result__score span').textContent, note: (document.querySelector('.t-result__note') || {}).textContent || '',
  buttons: [...document.querySelectorAll('.sf-result__actions button')].map(x => x.textContent.trim()).join(' | '), footer: document.getElementById('ftr').hidden, focus: document.activeElement.tagName }));
const st = page => page.evaluate(() => { const d = __course.state.data; return { s: d.s.join(), res: d.a['a-result'], next: d.m > COURSE.screens.findIndex(s => s.id === 'a-result') }; });
/* the review (CaseReview): the case shown, the footer's buttons as seen, focus, and the live region */
const rvState = page => page.evaluate(() => ({ title: document.querySelector('#hdr strong').textContent, eyebrow: document.querySelector('#hdr .sf-eyebrow').textContent,
  ftr: [...document.querySelectorAll('#ftr button')].filter(b => getComputedStyle(b).display !== 'none').map(b => b.textContent.trim()).join(' | '),
  focus: document.activeElement.id || document.activeElement.getAttribute('data-to') || document.activeElement.getAttribute('data-act') || document.activeElement.tagName,
  current: (document.querySelector('[data-act="to"][aria-current="step"]') || {}).getAttribute ? document.querySelector('[data-act="to"][aria-current="step"]').getAttribute('data-to') : null }));
const live = page => page.waitForFunction(() => document.getElementById('live').textContent).then(() => page.evaluate(() => document.getElementById('live').textContent));
/* the longest any running animation on the screen still has to go, from now, in ms (a held or endless one counts as Infinity) */
const longest = page => page.evaluate(() => Math.max(0, ...document.getAnimations().map(a => { const t = a.effect.getComputedTiming(); return t.endTime === Infinity ? Infinity : t.endTime - (a.currentTime || 0); })));

test.describe('with motion off', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the questions are Suntory’s, word for word, with DxT’s two edits; together they use all nine principles @QU-11', async ({ page }) => {
    const errors = await open(page);
    const theirs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'assessment-suntory.json'), 'utf8')).questions.slice(0, 10);
    const ours = await page.evaluate(() => COURSE.questions.map(q => ({ area: q.area, title: q.review, text: (q.scenario ? q.scenario + ' ' : '') + q.question, options: q.options, correct: q.correct, feedback: q.feedback, principle: q.principles.join('; ') })));
    const want = theirs.map(q => ({ area: q.area === 'P&C' ? 'People and Culture' : q.area, title: q.title, text: q.n === 2 ? q.text.replace(', but independent verification is still required.', '.') : q.text, options: q.options, correct: q.correct, feedback: q.feedback, principle: q.principle }));
    expect(theirs[1].text.includes(', but independent verification is still required.')).toBe(true);
    expect(ours).toEqual(want);
    expect(await page.evaluate(() => { const used = new Set(COURSE.questions.flatMap(q => q.principles)); return SF.assessment.principles.filter(n => !used.has(n)); })).toEqual([]);
    ok('[QU-11] the ten questions are Suntory’s questions 1 to 10, word for word, with DxT’s two edits only; together they use all nine Chapter 3 principles');
    expect(errors).toEqual([]);
  });

  test('the opening: the brief, the ten cases, Start the assessment @AI-01', async ({ page }) => {
    const errors = await open(page);
    const order = await page.evaluate(() => COURSE.screens.filter(s => s.chapter === 'assessment').map(s => s.id + ':' + s.template));
    expect(order.slice(0, 2)).toEqual(['a-intro:assessintro', 'a-q1:question']);
    await goTo(page, 'a-intro');
    const r = await page.evaluate(() => ({ h1: document.querySelector('#main h1').textContent, focus: document.activeElement.tagName, title: document.querySelector('#hdr strong').textContent,
      dots: document.querySelectorAll('.t-ai__dot').length, on: document.querySelectorAll('.t-ai__dot.is-on').length, pass: document.querySelector('.t-ai__pass p').textContent,
      rules: [...document.querySelectorAll('.t-ai__rules li')].map(l => l.textContent), icons: [...document.querySelectorAll('.t-ai__rules .t-ai__ic')].map(i => i.getAttribute('aria-hidden')).join(),
      list: document.querySelector('.t-ai__cases').tagName + ':' + document.querySelector('.t-ai__cases').getAttribute('aria-label'), cases: [...document.querySelectorAll('.t-ai__area')].map(a => a.textContent).join('|'),
      pics: [...document.querySelectorAll('.t-ai__pic')].every(p => p.getAttribute('aria-hidden') === 'true' && p.querySelectorAll('img').length === 2 && [...p.querySelectorAll('img')].every(i => i.getAttribute('alt') === '')),
      back: document.querySelectorAll('[data-act="back"]').length, playing: __course.audio.playing, areas: COURSE.questions.map(q => q.area).join('|') }));
    expect(r).toEqual({ h1: '10questions', focus: 'H1', title: 'Final Assessment', dots: 10, on: 8, pass: 'Pass mark: 80% (8 of 10 correct).',
      rules: ['Once you check an answer, it can’t be changed.', 'If you don’t pass, you can retake the assessment.'], icons: 'true,true', list: 'OL:10 questions', cases: r.areas,
      pics: true, back: 0, playing: false, areas: r.areas });
    expect(await foot(page)).toEqual({ label: 'Start the assessment', locked: false, status: '' });
    expect(await scroll(page)).toBe(0);
    await page.click('[data-act="next"]'); await expect(page.locator('#hdr strong')).toHaveText('Question 1 of 10');
    ok('[AI-01] the opening before question 1: "10 questions", eight of ten dots, the pass sentence, two rules, the ten cases as a list with their areas; Start the assessment open at once and going to question 1; no Back, no sound');
    expect(errors).toEqual([]);
  });

  test('a question: opens, choose, check (wrong, right), the last one, coming back @QU-01 @QU-02 @QU-03 @QU-04 @QU-05 @QU-12 @SH-05', async ({ page }) => {
    const errors = await open(page);
    const Q1 = await page.evaluate(() => COURSE.questions[0]), Q2 = await page.evaluate(() => COURSE.questions[1]);
    await goTo(page, 'a-q1');
    const o = await page.evaluate(() => ({ eyebrow: document.querySelector('#hdr .sf-eyebrow').textContent, title: document.querySelector('#hdr strong').textContent, role: document.querySelector('.t-rail').getAttribute('role'),
      now: document.querySelector('.t-rail').getAttribute('aria-valuenow'), max: document.querySelector('.t-rail').getAttribute('aria-valuemax'), text: document.querySelector('.t-rail').getAttribute('aria-valuetext'),
      stops: document.querySelectorAll('.t-rail__stop').length, icons: document.querySelectorAll('.t-rail__stop svg').length, current: [...document.querySelectorAll('.t-rail__stop')].findIndex(s => s.classList.contains('is-current')),
      radios: document.querySelectorAll('[role="radiogroup"] [role="radio"]').length, tab: [...document.querySelectorAll('.t-opt')].map(x => x.tabIndex).join(),
      named: document.querySelector('[role="radiogroup"]').getAttribute('aria-labelledby') === document.querySelector('#main h1').id, h1: document.querySelector('#main h1').textContent,
      back: document.querySelectorAll('[data-act="back"]').length, chapters: document.querySelectorAll('[data-act="chapters"]').length, playing: __course.audio.playing }));
    expect(o).toEqual({ eyebrow: 'Final Assessment', title: 'Question 1 of 10', role: 'progressbar', now: '0', max: '10', text: 'Question 1 of 10', stops: 10, icons: 10, current: 0,
      radios: 4, tab: '0,-1,-1,-1', named: true, h1: 'Question 1 of 10: ' + Q1.question, back: 0, chapters: 0, playing: false });
    expect(await foot(page)).toEqual({ label: 'Check answer', locked: true, status: 'Choose an answer.' });
    ok('[QU-01 QU-12] a question opens with its header and the AreaRail (a progressbar of ten area stops, the first current), four answers as a radio group, Check answer locked, no Back, no sound');
    await page.click('[data-act="next"]', { force: true }); expect(await saved(page, 'a-q1')).toBeUndefined(); expect(await page.locator('.t-opt[data-state]').count()).toBe(0);
    await page.locator('.t-opt').first().focus(); await page.keyboard.press('ArrowDown');
    expect(await page.evaluate(() => ({ checked: [...document.querySelectorAll('.t-opt')].map(o => o.getAttribute('aria-checked')).join(), tab: [...document.querySelectorAll('.t-opt')].map(o => o.tabIndex).join(), focus: document.activeElement.getAttribute('data-i') })))
      .toEqual({ checked: 'false,true,false,false', tab: '-1,0,-1,-1', focus: '1' });
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); expect(await page.evaluate(() => document.activeElement.getAttribute('data-i'))).toBe('3');
    expect(await foot(page)).toEqual({ label: 'Check answer', locked: false, status: '' }); expect(await saved(page, 'a-q1')).toBeUndefined();
    ok('[QU-02] Check answer does nothing until an answer is chosen; choosing does not submit; arrow keys move, select and wrap round');
    // a wrong answer, by keyboard
    await page.locator('.t-opt').nth(0).click(); await page.locator('[data-act="next"]').focus(); await page.keyboard.press('Enter');
    const wrong = await page.evaluate(() => { const o = [...document.querySelectorAll('.t-opt')]; return { states: o.map(x => x.getAttribute('data-state') || '-').join(), badges: o.map(x => (x.querySelector('.t-opt__badge') || {}).textContent || '-').join('|'), disabled: o.every(x => x.disabled),
      named: o.map(x => x.querySelector('.t-opt__key').textContent).join(''), head: document.querySelector('.t-verdict__head').textContent.trim(), body: document.querySelector('.t-verdict__body').textContent,
      pr: document.querySelector('.t-verdict__pr').textContent, focus: document.activeElement.getAttribute('data-act'), done: document.querySelector('.t-rail__stop.is-current').classList.contains('is-done'),
      right: document.querySelectorAll('.t-rail [class*="correct"], .t-rail [class*="wrong"], .t-rail .is-right, .t-rail .is-again').length, now: document.querySelector('.t-rail').getAttribute('aria-valuenow') }; });
    expect(Q1.correct).toBe('B');
    expect(wrong).toEqual({ states: 'incorrect,correct,-,-', badges: 'Your answer|Correct answer|-|-', disabled: true, named: 'ABCD', head: 'Not quite.', body: Q1.feedback, pr: 'Principle:Understand your responsibilities', focus: 'next', done: true, right: 0, now: '1' });
    expect(await saved(page, 'a-q1')).toBe('A'); expect(await foot(page)).toEqual({ label: 'Next question', locked: false, status: '0 correct so far' });
    await page.waitForFunction(t => document.getElementById('live').textContent === t, 'Not quite. ' + Q1.feedback + ' Principle: Understand your responsibilities. The correct answer is B: ' + Q1.options[1], { timeout: 2000 });
    expect(await scroll(page)).toBe(0);
    ok('[QU-03 QU-12] a wrong answer: both answers marked with an icon and a badge, each keeping its letter; the verdict "Not quite." with the feedback and the principle, read out with the correct answer; saved; focus stays on the button; the rail fills the stop, never right or wrong');
    // a right answer, two principles
    await page.click('[data-act="next"]'); await expect(page.locator('#hdr strong')).toHaveText('Question 2 of 10'); expect(Q2.correct).toBe('D');
    await check(page, 3);
    expect(await page.evaluate(() => ({ badge: document.querySelector('.t-opt[data-state="correct"] .t-opt__badge').textContent, marked: document.querySelectorAll('.t-opt[data-state]').length, head: document.querySelector('.t-verdict__head').textContent.trim(),
      score: SF.assessment.score(), done: document.querySelectorAll('.t-rail__stop.is-done').length, chips: [...document.querySelectorAll('.t-verdict__pr .t-chip')].length, pr: document.querySelector('.t-verdict__pr').textContent })))
      .toEqual({ badge: 'Your answer', marked: 1, head: 'That’s right.', score: { right: 1, answered: 2, total: 10 }, done: 2, chips: 2, pr: 'Principles:Verify important information;Exercise independent judgement' });
    await page.waitForFunction(t => document.getElementById('live').textContent === t, 'That’s right. ' + Q2.feedback + ' Principles: Verify important information; Exercise independent judgement.', { timeout: 2000 });
    expect(await foot(page)).toEqual({ label: 'Next question', locked: false, status: '1 correct so far' }); expect(await scroll(page)).toBe(0);
    ok('[QU-04] a right answer: "That’s right.", one of ten; two principles shown as two chips and read out as "Principles: …; …"; the button reads Next question');
    // the last question
    await page.evaluate(() => { const d = __course.state.data; COURSE.questions.slice(2, 9).forEach(q => { d.a[q.id] = q.correct; }); });
    await goTo(page, 'a-q10'); await check(page, await page.evaluate(() => 'ABCD'.indexOf(COURSE.questions[9].correct)));
    expect(await foot(page)).toEqual({ label: 'See your result', locked: false, status: '9 correct so far' }); expect(await scroll(page)).toBe(0);
    await page.click('[data-act="next"]'); await expect(page.locator('#main h1')).toContainText('You passed.');
    ok('[QU-04 SH-05] on the last question the button reads See your result, and goes to the result (9 of 10)');
    // leaving and coming back
    await page.evaluate(() => { __course.state.data.a = {}; __course.state.data.s = [0, 0, 0]; }); await goTo(page, 'a-q1'); await page.locator('.t-opt').nth(3).click();
    await page.reload(); await page.locator('#gate-go').click(); await page.waitForTimeout(100);
    if (await page.locator('#home-t').count()) await goTo(page, 'a-q1');
    expect(await saved(page, 'a-q1')).toBeUndefined(); expect(await page.locator('.t-opt[aria-checked="true"]').count()).toBe(0);
    await check(page, 1); await page.reload(); await page.locator('#gate-go').click(); await page.waitForTimeout(100);
    if (await page.locator('#home-t').count()) await goTo(page, 'a-q1');
    expect(await page.evaluate(() => ({ title: document.querySelector('#hdr strong').textContent, states: document.querySelectorAll('.t-opt[data-state]').length, disabled: [...document.querySelectorAll('.t-opt')].every(o => o.disabled), head: document.querySelector('.t-verdict__head').textContent.trim(), seen: document.querySelector('.t-sc').classList.contains('t-sc--seen') })))
      .toEqual({ title: 'Question 1 of 10', states: 1, disabled: true, head: 'That’s right.', seen: true });
    expect(await foot(page)).toEqual({ label: 'Next question', locked: false, status: '1 correct so far' });
    const odd = await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'a-q2'); const d = __course.state.data; d.m = i; d.a['a-q2'] = 'AB'; __course.engine.go(i); const one = document.querySelectorAll('.t-opt[data-state]').length; d.a['a-q2'] = 'Z'; __course.engine.go(i); return one + document.querySelectorAll('.t-opt[data-state]').length + ' ' + document.querySelector('[data-act="next"]').textContent.trim() + ' ' + SF.assessment.score().answered; });
    expect(odd).toBe('0 Check answer 1');
    ok('[QU-05] a choice never checked is not kept; a checked answer is kept, locked, with its verdict and Next open; saved data that is not an answer counts as not answered');
    expect(errors).toEqual([]);
  });

  test('the data check of every question @QU-06', async ({ page }) => {
    const errors = await open(page);
    await goTo(page, 'a-q2');
    const caught = await page.evaluate(() => { const seen = [], keep = console.error; console.error = m => seen.push(String(m)); const i = COURSE.screens.findIndex(s => s.id === 'a-q2'), q = COURSE.screens[i], old = { o: q.options, c: q.correct, pr: q.principles, p: q.pic };
      q.options = q.options.slice(0, 3); q.correct = 'E'; q.principles = ['Be careful']; __course.engine.go(i); q.options = old.o; q.correct = old.c; q.principles = old.pr;
      q.pic = null; __course.engine.go(i); q.pic = old.p; q.message = { text: 'x' }; __course.engine.go(i); delete q.message;
      const ai = COURSE.screens.findIndex(s => s.id === 'a-intro'), was = COURSE.screens[ai].pass; COURSE.screens[ai].pass = 'Pass mark: 70% (7 of 10 correct).'; __course.engine.go(ai); COURSE.screens[ai].pass = was;
      console.error = keep; __course.engine.go(i); return seen.join(' '); });
    expect(caught).toMatch(/needs 4 options/); expect(caught).toMatch(/correct must be A, B, C or D/); expect(caught).toMatch(/principle "Be careful" is not one of the nine/); expect(caught).toMatch(/needs pic/); expect(caught).toMatch(/"message" is no longer shown/); expect(caught).toMatch(/pass sentence does not say 80% \(8 of 10\)/);
    ok('[QU-06] a question with three answers, a bad answer key, an unknown principle, no picture or a retired field (message) is reported when it loads; so is an opening whose pass sentence does not match the pass mark');
    expect(errors).toEqual([]);
  });

  test('every question has its picture: two depths, decorative, one height, in view; nothing moves when checked @QU-08 @LY-01 @LY-03', async ({ page }) => {
    const errors = await open(page);
    for (const [w, h] of [[1280, 720], [1366, 640], [1024, 700]]) {
      await page.setViewportSize({ width: w, height: h });
      const heights = [];
      for (const id of await page.evaluate(() => COURSE.questions.map(q => q.id))) {
        await goTo(page, id); await page.waitForFunction(() => [...document.querySelectorAll('.t-sc__pic img')].every(i => i.complete && i.naturalWidth > 0));
        const shape = () => page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), pic = document.querySelector('.t-sc__pic');
          return { hidden: pic.querySelector('.t-sc__plate').getAttribute('aria-hidden'), alts: [...pic.querySelectorAll('img')].every(i => i.getAttribute('alt') === ''), layers: pic.querySelectorAll('.t-sc__far img, .t-sc__key > img').length >= 3,
            area: pic.querySelector('.t-sc__area').textContent, h: Math.round(r('.t-sc__pic').height), ask: Math.round(r('.t-sc__ask').top), q: Math.round(r('#main h1').top) }; });
        const a = await shape(); if (await page.evaluate(id => !!COURSE.screens.find(s => s.id === id).scenario, id)) heights.push(a.h);
        expect(a.hidden).toBe('true'); expect(a.alts).toBe(true); expect(a.layers).toBe(true); expect(a.area).toBe(await page.evaluate(id => COURSE.screens.find(s => s.id === id).area, id)); expect(a.h).toBeGreaterThanOrEqual(110);
        await check(page, 0); await page.waitForTimeout(80); const b = await shape();
        expect([b.h, b.ask, b.q]).toEqual([a.h, a.ask, a.q]); expect(await scroll(page)).toBe(0);
      }
      expect(heights.length).toBe(9); expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);   // the nine with a scenario (question 8 has none: its picture takes the room)
      await page.evaluate(() => { __course.state.data.a = {}; });
    }
    ok('[QU-08 LY-01] every question’s picture: far, key thing and glow, hidden from screen readers with no alt; its area on it; at least 110 px and one height from question to question; nothing moves and nothing scrolls when checked (1280 × 720, 1366 × 640, 1024 × 700)');
    await page.setViewportSize(SIZES.tablet);
    for (const id of await page.evaluate(() => COURSE.questions.map(q => q.id))) { await goTo(page, id); await check(page, 0); await page.waitForTimeout(400); expect(await scroll(page), id + ' scrolls on a tablet').toBe(0); }
    await page.evaluate(() => { __course.state.data.a = {}; });
    ok('[LY-01] 768 × 1024: all ten questions checked, with their verdicts, need no scroll');
    await page.setViewportSize(SIZES.phone); await goTo(page, 'a-q2');
    const ph = await page.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return { pic: Math.round(r('.t-sc__pic').height), order: r('#hdr strong').bottom <= r('.t-rail').top, help: Math.abs(r('#hdr [data-act="help"]').top - r('#hdr .sf-header__title').top) < 30 }; });
    expect(ph).toEqual({ pic: 136, order: true, help: true }); expect(await sideways(page)).toBe(false);
    await check(page, 0); await page.waitForTimeout(700);
    expect(await page.evaluate(() => { const v = document.querySelector('.t-verdict').getBoundingClientRect(), f = document.getElementById('ftr').getBoundingClientRect(); return v.bottom <= f.top + 1 && v.bottom > 0; })).toBe(true);
    expect(await sideways(page)).toBe(false);
    ok('[QU-08 LY-03] 390 px: the picture is a 136 px strip; the rail runs under the title, Help beside it; after checking, the verdict is brought into view above the footer; no sideways scroll');
    expect(errors).toEqual([]);
  });

  test('result, not passed: the score, Review answers, Retake; the review; Retake, then a pass @RS-01 @RS-02 @RS-03 @RS-04 @RS-05 @RS-08 @RS-09 @RS-10 @RS-12 @RS-13 @SH-16 @SH-17', async ({ page }) => {
    const errors = await open(page);
    const KEY = await page.evaluate(() => COURSE.questions.map(q => q.correct).join('')); expect(KEY).toBe('BDACBADCAD');
    const FAIL = 'AAB' + KEY.slice(3), Q = await page.evaluate(() => COURSE.questions);
    await withAnswers(page, FAIL);
    expect(await card(page)).toEqual({ h1: 'Not this time.', said: 'Not this time. You have not passed yet. / 70%7 of 10 correct · pass mark 80%', score: '70%', line: '7 of 10 correct · pass mark 80%', note: 'You can retake the assessment.', buttons: 'Review answers | Retake assessment', footer: true, focus: 'H1' });
    expect(await st(page)).toEqual({ s: '70,1,0', res: '70', next: false });
    ok('[RS-02 RS-09 SH-17] 7 of 10: "Not this time.", 70%, Review answers and Retake; no footer; one attempt counted; the heading carries "not passed" and the score for screen readers');
    const parts = await page.evaluate(() => ({ seal: document.querySelectorAll('.t-seal').length, dial: document.querySelector('.t-dial').getAttribute('aria-hidden'), n: document.querySelector('.t-dial__n').textContent,
      strip: [...document.querySelectorAll('.t-arow__i')].map(i => i.querySelector('.sf-visually-hidden').textContent).join(''), marks: document.querySelectorAll('.t-arow__mk svg').length,
      rows: [...document.querySelectorAll('.t-miss__row')].map(r => r.getAttribute('data-q') + ':' + r.querySelector('.t-miss__words').textContent + ':' + r.querySelectorAll('.t-chip').length).join('|') }));
    expect(parts).toEqual({ seal: 0, dial: 'true', n: '70%', strip: ': Not quite: Not quite: Not quite: Correct: Correct: Correct: Correct: Correct: Correct: Correct', marks: 10,
      rows: Q.slice(0, 3).map((q, i) => i + ':' + q.area + 'Question ' + (i + 1) + ':' + q.principles.length).join('|') });
    ok('[RS-10] not passed: the ring at 70% (hidden from screen readers), no seal; the strip of ten with "Correct" / "Not quite" for each; a row for each question answered wrong with its area, number and principles');
    expect(await page.evaluate(() => { const r = COURSE.screens.findIndex(s => s.id === 'a-result'); __course.engine.go(r + 1); return __course.engine.current === r; })).toBe(true);
    await page.evaluate(() => __course.engine.home()); expect(await page.textContent('#home-go')).toMatch(/^Retake assessment/); expect(await page.locator('.sf-chapter--assessment.is-current.is-again').count()).toBe(1);
    await page.click('.sf-chapter--assessment'); expect((await card(page)).h1).toBe('Not this time.'); expect((await st(page)).s).toBe('70,1,0');
    ok('[RS-02 RS-01 SH-36] not passed: the Final Takeaways stay locked, home offers Retake assessment; the assessment’s row brings back the result and counts no new attempt');
    // review answers, one case at a time (CaseReview, RS-08) and its rail (RS-12)
    await page.click('.sf-result__actions [data-do="review"]');
    expect(await rvState(page)).toEqual({ title: 'Question 1 of 10', eyebrow: 'Review your answers · 7 of 10 correct', ftr: 'Back to your result | Next question', focus: 'q-t', current: '0' });
    expect(await longest(page)).toBe(0); ok('[RS-13] reduced motion: the review shows its end at once');
    const c1 = await page.evaluate(() => ({ h1: document.querySelector('#main h1').textContent, list: document.querySelector('.t-opts').getAttribute('role'), cards: [...document.querySelectorAll('.t-opt')].map(o => (o.getAttribute('data-state') || '-') + ':' + o.textContent.trim()),
      verdict: document.querySelector('.t-verdict__head').textContent, chips: document.querySelectorAll('.t-verdict .t-chip').length, pic: !!document.querySelector('.t-sc__pic .t-sc__key'), scenario: document.querySelector('.t-sc__scenario').textContent,
      stops: [...document.querySelectorAll('[data-act="to"]')].map(b => b.textContent).join(' | ') }));
    expect(c1).toEqual({ h1: 'Question 1 of 10, ' + Q[0].area + ', Not quite: ' + Q[0].question, list: 'list',
      cards: ['incorrect:AA' + Q[0].options[0] + ' (your answer)Your answer', 'correct:BB' + Q[0].options[1] + ' (correct answer)Correct answer', '-:C' + Q[0].options[2], '-:D' + Q[0].options[3]],   // a marked card's letter twice: for screen readers and the staged reveal's
      verdict: 'Not quite.', chips: Q[0].principles.length, pic: true, scenario: Q[0].scenario,
      stops: Q.map((q, i) => 'Question ' + (i + 1) + ' · ' + q.area + ': ' + (i < 3 ? 'Not quite' : 'Correct')).join(' | ') });
    ok('[RS-08 RS-12] Review answers opens on the first missed case, drawn as answered: the picture, the scenario, the four answers (a list; the learner’s "Your answer", the right one "Correct answer", each named for screen readers), the verdict and its principles; "Review your answers · 7 of 10 correct", "Question 1 of 10"; the rail names each stop and marks the current one');
    await page.click('#ftr [data-act="next"]');
    expect(await rvState(page)).toEqual({ title: 'Question 2 of 10', eyebrow: 'Review your answers · 7 of 10 correct', ftr: 'Back to your result | Back | Next question', focus: 'next', current: '1' });
    expect(await live(page)).toBe('Question 2 of 10, ' + Q[1].area + ': Not quite');
    await page.click('#ftr [data-act="back"]'); expect((await rvState(page)).title).toBe('Question 1 of 10');
    await page.locator('[data-act="to"][data-to="4"]').focus(); await page.keyboard.press('Enter');
    expect(await rvState(page)).toMatchObject({ title: 'Question 5 of 10', focus: '4', current: '4' });
    expect(await page.evaluate(() => [document.querySelectorAll('.t-opt[data-state]').length, document.querySelector('.t-opt[data-state]').textContent.trim()])).toEqual([1, 'BB' + Q[4].options[1] + ' (your answer, correct)Your answer']);
    await page.locator('[data-act="to"][data-to="9"]').click();
    expect(await rvState(page)).toMatchObject({ title: 'Question 10 of 10', ftr: 'Back | Back to your result', current: '9' });
    expect(await page.locator('#main [data-do="result"]').count()).toBe(0);
    expect(await page.evaluate(() => { const c8 = COURSE.screens.findIndex(s => s.id === 'a-intro') - 1; __course.engine.go(c8); __course.engine.next(); return COURSE.screens[__course.engine.current].id; })).toBe('a-intro');
    await page.evaluate(() => __course.engine.go(COURSE.screens.findIndex(s => s.id === 'a-result'))); await page.click('.sf-result__actions [data-do="review"]'); await page.locator('[data-act="to"][data-to="9"]').click();
    ok('[RS-08 RS-12] Next and Back step through the ten in order, focus staying on the button and the case announced; a stop opens its case from the keyboard with focus kept on it; a right case marks one card "Your answer"; the last case has one Back to your result, the main button');
    await page.click('#ftr [data-act="next"]'); expect((await card(page)).focus).toBe('H1'); await expect(page.locator('#hdr strong')).toHaveText('Your result'); expect((await st(page)).s).toBe('70,1,0');
    expect(await page.evaluate(() => document.getElementById('ftr').hidden)).toBe(true);
    await page.click('.sf-result__actions [data-do="review"]'); await page.click('#ftr [data-act="lead"]'); expect((await card(page)).focus).toBe('H1');
    ok('[RS-08 SH-17] Back to your result (the main button on the last case, the footer’s text button on the others) returns to the same result with focus on its heading; the result has no footer again; nothing counted');
    // a missed question's row opens the review at that case
    await page.locator('.t-miss__row').nth(1).click();
    expect(await rvState(page)).toMatchObject({ title: 'Question 2 of 10', focus: 'q-t', current: '1' });
    await page.click('#ftr [data-act="lead"]');
    ok('[RS-08 RS-10] a missed question’s row opens Review answers at that case, focus on its question');
    // retake, then pass
    await page.click('[data-do="retake"]');
    expect(await page.evaluate(() => ({ title: document.querySelector('#hdr strong').textContent, a: JSON.stringify(__course.state.data.a), first: __course.state.data.m === COURSE.screens.findIndex(s => s.id === 'a-q1'), marked: document.querySelectorAll('.t-opt[data-state]').length })))
      .toEqual({ title: 'Question 1 of 10', a: '{}', first: true, marked: 0 });
    expect(await foot(page)).toEqual({ label: 'Check answer', locked: true, status: 'Choose an answer.' });
    await page.evaluate(() => __course.engine.home()); await page.click('#home-go'); await expect(page.locator('#hdr strong')).toHaveText('Question 1 of 10');
    ok('[RS-03] Retake: every answer cleared and progress back at question 1 (not the opening), so the assessment cannot be skipped from home');
    for (let q = 0; q < 10; q++) { await check(page, 'ABCD'.indexOf(KEY[q])); await page.click('[data-act="next"]'); }
    expect(await card(page)).toEqual({ h1: 'You passed.', said: 'You passed. / 100%10 of 10 correct · pass mark 80%', score: '100%', line: '10 of 10 correct · pass mark 80%', note: 'Continue to the final takeaways.', buttons: 'Review answers | Continue', footer: true, focus: 'H1' });
    expect(await st(page)).toEqual({ s: '100,2,1', res: '100', next: true }); expect(await scroll(page)).toBe(0);
    expect(await page.evaluate(() => ({ seal: document.querySelectorAll('.t-seal').length, rows: document.querySelectorAll('.t-miss__row').length }))).toEqual({ seal: 1, rows: 0 });
    ok('[RS-04 RS-10] 10 of 10 after the retake: "You passed.", 100%, the seal, Continue, no Retake, no missed rows; the second attempt counted; the next screen open');
    await page.click('[data-do="continue"]'); await expect(page.locator('#main')).toContainText('Final Takeaways');
    await page.click('[data-act="back"]'); expect((await card(page)).h1).toBe('You passed.'); expect((await st(page)).s).toBe('100,2,1');
    await page.evaluate(() => __course.engine.home()); expect(await page.locator('#home-reset').count()).toBe(0);
    ok('[RS-04 RS-01 SH-16] Continue goes on to the Final Takeaways; coming back shows the same result and counts nothing; course home then has no Start over');
    await withAnswers(page, FAIL); const kept = await card(page);
    expect([kept.h1, kept.score, kept.line, kept.buttons]).toEqual(['You passed.', '100%', 'your best score · pass mark 80%', 'Review answers | Continue']); expect(await st(page)).toEqual({ s: '100,2,1', res: '100', next: true });
    expect(await page.locator('.t-miss__row').count()).toBe(0);
    ok('[RS-05] a recorded pass stands: answers that no longer pass do not lower it, and no missed rows show under it');
    expect(errors).toEqual([]);
  });

  test('result: locked after, an unanswered question, the pass mark, window sizes @RS-02 @RS-06 @RS-07 @RS-08 @LY-01 @LY-03', async ({ page }) => {
    const errors = await open(page);
    const pulled = await page.evaluate(() => { const d = __course.state.data, r = COURSE.screens.findIndex(s => s.id === 'a-result'); COURSE.questions.forEach((q, i) => { d.a[q.id] = i < 3 ? 'ABCD'[('ABCD'.indexOf(q.correct) + 1) % 4] : q.correct; }); d.m = COURSE.screens.length; __course.engine.go(r); return [d.m === r, __course.engine.chapterState('takeaways'), __course.engine.chapterState('closing')].join(); });
    expect(pulled).toBe('true,locked,locked');
    ok('[RS-02] not passed: screens after the result are closed even if saved progress had them open');
    await page.evaluate(() => { const d = __course.state.data; d.a = {}; d.s = [0, 0, 0]; d.m = 0; });
    const KEY = await page.evaluate(() => COURSE.questions.map(q => q.correct).join(''));
    await withAnswers(page, KEY[0] + '-' + KEY.slice(2));
    await page.waitForFunction(() => document.querySelector('#hdr strong').textContent === 'Question 2 of 10');
    expect(await page.evaluate(() => ({ s: __course.state.data.s.join(), res: __course.state.data.a['a-result'], at: COURSE.screens[__course.state.data.m].id }))).toEqual({ s: '0,0,0', res: undefined, at: 'a-q2' });
    ok('[RS-07] an unanswered question: nothing is scored and the learner is taken to that question');
    await withAnswers(page, 'AA' + KEY.slice(2)); expect([(await card(page)).h1, (await card(page)).score, (await card(page)).line]).toEqual(['You passed.', '80%', '8 of 10 correct · pass mark 80%']);
    await page.evaluate(() => { delete __course.state.data.a['a-result']; __course.state.data.s = [0, 0, 0]; }); await withAnswers(page, 'AAB' + KEY.slice(3)); expect([(await card(page)).h1, (await card(page)).score]).toEqual(['Not this time.', '70%']);
    ok('[RS-06] ten questions: 8 correct (80%) passes, 7 correct (70%) does not');
    for (const size of [{ width: 1280, height: 720 }, { width: 1366, height: 640 }, { width: 1024, height: 700 }, { width: 1920, height: 1080 }, SIZES.tablet]) {
      await page.setViewportSize(size); await page.waitForTimeout(80); expect(await scroll(page), 'result scrolls at ' + size.width + ' × ' + size.height).toBe(0);
    }
    ok('[LY-01] the result, not passed with its rows, needs no scroll at 1280 × 720, 1366 × 640, 1024 × 700, 1920 × 1080 and 768 × 1024');
    await page.setViewportSize(SIZES.phone); await page.waitForTimeout(80);
    const ph = await page.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return { primaryFirst: r('[data-do="retake"]').top < r('.sf-result__actions [data-do="review"]').top, full: Math.abs(r('[data-do="retake"]').width - r('.sf-result__actions [data-do="review"]').width) < 1,
      names: [...document.querySelectorAll('.t-arow__name')].every(n => n.getBoundingClientRect().width <= 1) }; });
    expect(ph).toEqual({ primaryFirst: true, full: true, names: true }); expect(await sideways(page)).toBe(false);
    await page.click('.sf-result__actions [data-do="review"]'); expect(await sideways(page)).toBe(false);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-rvw__top')).display !== 'none' && getComputedStyle(document.querySelector('.sf-footer__lead')).display === 'none')).toBe(true);
    await page.click('#ftr [data-act="next"]'); expect(await sideways(page)).toBe(false);
    const beside = () => page.evaluate(() => { const b = document.querySelector('#ftr [data-act="back"]').getBoundingClientRect(), n = document.querySelector('#ftr [data-act="next"]').getBoundingClientRect(); return n.left - b.right < 20 && b.left > 40; });   // not at the footer's far left (16 px)
    expect(await beside()).toBe(true);   // Back beside Next question, as on the board
    await page.click('.t-rvw__top'); expect((await card(page)).h1).toBe('Not this time.');
    await page.click('.sf-result__actions [data-do="review"]'); await page.locator('[data-act="to"][data-to="9"]').click();
    expect(await beside()).toBe(true); expect(await page.locator('.t-rvw__top').count()).toBe(0);   // the last case: Back beside Back to your result, and no top button
    await page.click('#ftr [data-act="next"]'); expect((await card(page)).h1).toBe('Not this time.');
    ok('[LY-03 RS-08] 390 px: Retake on top, both buttons full width, the strip icons only (its names read out); no sideways scroll on the result or the review, also after Next; Back to your result at the top of the page, not in the footer');
    expect(errors).toEqual([]);
  });

  test('course home after an attempt not passed: the result leads; Retake, Review answers, Start over; the row’s score; a retake under way is in progress again @SH-36 @SH-12 @SH-16 @RS-03', async ({ page }) => {
    const errors = await open(page);
    const KEY = await page.evaluate(() => COURSE.questions.map(q => q.correct).join(''));
    await withAnswers(page, 'AAB' + KEY.slice(3));
    await page.evaluate(() => __course.engine.home());
    const hero = await page.evaluate(() => { const q = s => document.querySelector(s), r = id => document.getElementById(id).getBoundingClientRect();
      return { eyebrow: !!q('.sf-hero .sf-eyebrow'), cast: !!q('.sf-hero__cast'), player: !!q('.sf-hero__player'), h1: q('#home-t').textContent, card: q('.t-hres').textContent, h2: q('.t-hres h2').textContent,
        dial: q('.t-hres__dial').getAttribute('aria-hidden'), buttons: [...document.querySelectorAll('.sf-hero__actions button')].map(b => b.textContent.trim()), gaps: [Math.round(r('home-review').top - r('home-go').bottom), Math.round(r('home-reset').top - r('home-review').bottom)],
        row: q('.sf-chapter--assessment').textContent, clear: Math.round(q('.sf-hero__character').getBoundingClientRect().left - Math.max(r('home-go').right, r('home-review').right, r('home-reset').right)) }; });
    expect(hero).toEqual({ eyebrow: false, cast: false, player: false, h1: 'Fraud rarely looks like a crime.', card: '70%Final AssessmentNot this time. You have not passed yet.7 of 10 correct · pass mark 80%You can retake the assessment.',
      h2: 'Not this time. You have not passed yet.', dial: 'true', buttons: ['Retake assessment', 'Review answers', 'Start over'], gaps: [8, 8], row: 'Final Assessment · 10 questionsYou have not passed yet. 70%', clear: hero.clear });
    expect(hero.clear).toBeGreaterThanOrEqual(16);
    for (const size of [{ width: 1280, height: 720 }, { width: 1024, height: 700 }, SIZES.tablet]) { await page.setViewportSize(size); await page.evaluate(() => __course.engine.home()); await expect.poll(() => scroll(page), { message: 'home scrolls at ' + size.width, timeout: 2000 }).toBe(0); }   // drawn at each size (WebKit keeps the hero's height after a resize on course home, before this change too)
    await page.setViewportSize(SIZES.desktop);
    ok('[SH-36 SH-12 SH-16] after an attempt not passed course home leads with the result: no eyebrow, no faces, no player; the card with the score and the result’s words; Retake assessment, Review answers and Start over, 8 px apart and clear of Erica; the row shows "You have not passed yet. 70%"; no scroll at 1280 × 720, 1024 × 700 and 768 × 1024');
    await page.click('#home-review'); expect(await rvState(page)).toMatchObject({ title: 'Question 1 of 10', focus: 'q-t' });
    await page.evaluate(() => __course.engine.home());
    await page.setViewportSize(SIZES.phone); await page.waitForTimeout(80);
    expect(await page.evaluate(() => { const g = document.getElementById('home-go'), b = g.getBoundingClientRect(); return getComputedStyle(g).position === 'fixed' && b.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth; })).toBe(true);
    await page.setViewportSize(SIZES.desktop);
    ok('[SH-36] Review answers opens the review at the first missed case; on a phone Retake assessment is in the bar at the window’s foot, with no sideways scroll');
    await page.click('#home-go');
    expect(await page.evaluate(() => ({ at: COURSE.screens[__course.engine.current].id, a: Object.keys(__course.state.data.a).length, s: __course.state.data.s.join() }))).toEqual({ at: 'a-q1', a: 0, s: '70,1,0' });
    await page.evaluate(() => __course.engine.home());
    expect(await page.evaluate(() => [document.getElementById('home-go').textContent.trim(), !!document.querySelector('.t-hres'), document.querySelector('.sf-chapter--assessment').textContent])).toEqual(['Resume Final Assessment', false, 'Final Assessment · 10 questionsIn progress']);
    ok('[SH-36 RS-03] Retake from course home clears every answer and opens question 1; with a retake under way course home is in progress again (Resume Final Assessment, the row "In progress")');
    expect(errors).toEqual([]);
  });

  test('more than three missed: the rows are a compact grid, and the result still fits a desktop @RS-10 @LY-01', async ({ page }) => {
    const errors = await open(page);
    await withAnswers(page, 'AAAAAAAAAA');   // 3 right (questions 3, 6, 9), 7 wrong
    const r = await page.evaluate(() => ({ compact: document.querySelector('.t-miss').classList.contains('t-miss--compact'), rows: document.querySelectorAll('.t-miss__row').length, chips: document.querySelectorAll('.t-miss .t-chip').length,
      named: [...document.querySelectorAll('.t-miss__row')].map(b => b.textContent).join('|') }));
    expect(r).toEqual({ compact: true, rows: 7, chips: 0, named: r.named });
    expect(r.named.split('|')[0]).toBe('FinanceQuestion 1');
    for (const size of [{ width: 1280, height: 720 }, { width: 1366, height: 640 }, { width: 1024, height: 700 }, { width: 1280, height: 620 }, SIZES.tablet]) {
      await page.setViewportSize(size); await page.waitForTimeout(80); expect(await scroll(page), 'result scrolls at ' + size.width + ' × ' + size.height).toBe(0);
    }
    await page.evaluate(() => { const d = __course.state.data; delete d.a['a-result']; d.s = [0, 0, 0]; }); await withAnswers(page, await page.evaluate(() => COURSE.questions.map(q => 'ABCD'[('ABCD'.indexOf(q.correct) + 1) % 4]).join('')));   // every one wrong
    expect(await page.locator('.t-miss__row').count()).toBe(10);
    for (const size of [{ width: 1280, height: 720 }, { width: 1366, height: 640 }]) { await page.setViewportSize(size); await page.waitForTimeout(80); expect(await scroll(page), 'ten missed scroll at ' + size.width).toBe(0); }
    const q7 = +(await page.locator('.t-miss__row').nth(6).getAttribute('data-q')); await page.locator('.t-miss__row').nth(6).click();
    expect(await rvState(page)).toMatchObject({ title: 'Question ' + (q7 + 1) + ' of 10', focus: 'q-t' });
    ok('[RS-10 LY-01] 7 or 10 missed: compact rows of area and number (no chips), the result with no scroll at 1280 × 720, 1366 × 640, 1024 × 700, 1280 × 620 and 768 × 1024; a row still opens its question in the review');
    expect(errors).toEqual([]);
  });
});

test.describe('with motion on', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the opening deals in and rests by 3 s; a later visit is at rest @AI-02', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await goTo(page, 'a-intro'); await page.waitForTimeout(100);
    const first = await page.evaluate(() => ({ cases: [...document.querySelectorAll('.t-ai__case')].filter(c => c.getAnimations().length).length, dots: [...document.querySelectorAll('.t-ai__dot.is-on')].filter(c => c.getAnimations().length).length }));
    expect(first).toEqual({ cases: 10, dots: 8 });
    expect(await longest(page)).toBeLessThanOrEqual(3000);
    // the plan above ends by 3 s; that it has come to rest is waited for, not slept for (a busy CI runner can draw no frame for a second)
    // the screen's own motion; Next's blink in the footer (MO-22, lit once the opening is still, at 3 s) is the bar's, not the opening's
    expect(await settle(page, '#main')).toBe(true); expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && !(a.effect.target && a.effect.target.closest && a.effect.target.closest('#ftr'))).length)).toBe(0);
    await goTo(page, 'a-q1'); await goTo(page, 'a-intro'); await page.waitForTimeout(50);
    expect(await page.evaluate(() => ({ seen: document.querySelector('.t-ai').classList.contains('t-ai--seen'), running: [...document.querySelectorAll('.t-ai *')].filter(e => e.getAnimations().some(a => a instanceof CSSAnimation)).length }))).toEqual({ seen: true, running: 0 });
    ok('[AI-02] with motion on, the ten cases deal in and the eight dots light, all at rest by 3 s; a later visit shows it at rest');
    expect(errors).toEqual([]);
  });

  test('a question’s picture: push, the key thing, one glow, the three motions of their own; at rest by 4.5 s; checked or returned at rest @QU-13 @QU-03', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    for (const id of ['a-q1', 'a-q2', 'a-q9', 'a-q10']) {
      await goTo(page, id); await page.waitForTimeout(80);
      const r = await page.evaluate(() => { const on = s => [...document.querySelectorAll(s)].filter(e => e.getAnimations().some(a => a instanceof CSSAnimation)).length; return { plate: on('.t-sc__plate'), key: on('.t-sc__key'), glow: on('.t-sc__glow'), own: on('.t-sc__over > img'), pieces: document.querySelectorAll('.t-sc__over > img').length }; });
      const want = { 'a-q1': 0, 'a-q2': 1, 'a-q9': 1, 'a-q10': 9 }[id];
      expect(r, id).toEqual({ plate: 1, key: 1, glow: 1, own: want, pieces: want });
      expect(await longest(page), id).toBeLessThanOrEqual(4500);
    }
    ok('[QU-13] on arrival the picture pushes in, its key thing comes forward and glows once; questions 2, 9 and 10 add their own motion (one marked line, a see-through receipt, nine days); every motion at rest within 4.5 s');
    await goTo(page, 'a-q1'); expect(await settle(page, 'body', 15000), 'at rest (waited for, not slept for: a loaded WebKit can draw no frame for a second)').toBe(true);
    await check(page, 1); await page.waitForTimeout(50);
    expect(await page.evaluate(() => document.querySelector('.t-sc').classList.contains('is-checked'))).toBe(true);
    expect(await longest(page)).toBeLessThanOrEqual(1500);
    await page.waitForTimeout(1500);
    await goTo(page, 'a-q2'); await goTo(page, 'a-q1'); await page.waitForTimeout(50);
    expect(await page.evaluate(() => ({ seen: document.querySelector('.t-sc').classList.contains('t-sc--seen'), running: [...document.querySelectorAll('.t-sc *')].filter(e => e.getAnimations().some(a => a instanceof CSSAnimation)).length }))).toEqual({ seen: true, running: 0 });
    ok('[QU-13 QU-03] after Check answer the verdict’s room eases open within 1.5 s; a checked question, returned to, is at rest');
    expect(errors).toEqual([]);
  });

  test('the result: the ring draws and the number counts on the first look; a later visit shows it drawn @RS-10', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    const KEY = await page.evaluate(() => COURSE.questions.map(q => q.correct).join(''));
    await withAnswers(page, 'A' + KEY.slice(1)); await page.waitForTimeout(100);
    expect(await page.evaluate(() => ({ arc: document.querySelector('.t-dial__arc').getAnimations().length, seal: document.querySelector('.t-seal').getAnimations().length, seen: document.querySelector('.t-rs').classList.contains('t-rs--seen') }))).toEqual({ arc: 1, seal: 1, seen: false });
    expect(await longest(page)).toBeLessThanOrEqual(3400);
    expect(await settle(page, 'body', 15000), 'the first look has played').toBe(true);
    await expect(page.locator('.t-dial__n')).toHaveText(/^90%/, { timeout: 2000 });   // the count shows its figure a frame after its clock ends
    await page.click('.sf-result__actions [data-do="review"]'); await page.click('#ftr [data-act="lead"]'); await page.waitForTimeout(50);
    expect(await page.evaluate(() => ({ seen: document.querySelector('.t-rs').classList.contains('t-rs--seen'), running: [...document.querySelectorAll('.t-rs *')].filter(e => e.getAnimations().some(a => a instanceof CSSAnimation)).length }))).toEqual({ seen: true, running: 0 });
    ok('[RS-10] the first look plays (the ring draws, the number counts to 90%, the seal stamps; at rest by 3.4 s); back from the review it is drawn');
    expect(errors).toEqual([]);
  });

  test('a double click or a held Enter on Check answer does not skip the verdict @QU-04', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await goTo(page, 'a-q1'); await page.locator('.t-opt').nth(2).click(); await page.dblclick('[data-act="next"]');
    await expect(page.locator('#hdr strong')).toHaveText('Question 1 of 10'); expect(await page.locator('.t-verdict__head').count()).toBe(1);
    await page.waitForTimeout(700); await page.click('[data-act="next"]'); await expect(page.locator('#hdr strong')).toHaveText('Question 2 of 10');
    await page.locator('.t-opt').nth(2).click(); await page.locator('[data-act="next"]').focus(); await page.keyboard.down('Enter'); for (let i = 0; i < 5; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter');
    await expect(page.locator('#hdr strong')).toHaveText('Question 2 of 10'); expect(await page.locator('.t-verdict__head').count()).toBe(1);
    ok('[QU-04] at real speed, a double click and a held Enter on Check answer stay on the question with its verdict');
    expect(errors).toEqual([]);
  });
  test('the way back from Review answers shows the score drawn, not counting again; a missed row opens the review at its case @RS-10 @RS-08', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    const key = await page.evaluate(() => SF.assessment.questions().map(q => q.correct));
    const wrong = l => 'ABCD'[('ABCD'.indexOf(l) + 1) % 4];
    await withAnswers(page, key.map((l, i) => i < 7 ? wrong(l) : l).join(''));   // 3 of 10: seven missed, the compact grid
    expect(await settle(page, 'body', 15000), 'the first look plays out').toBe(true);
    await page.click('.t-rs__actions [data-do="review"]'); await page.locator('.t-sc--review').waitFor();
    const back = await page.evaluate(() => { document.querySelector('[data-act="lead"]').click(); return { countup: !!document.querySelector('.t-countup'), n: document.querySelector('.t-dial__n').textContent }; });
    expect(back).toEqual({ countup: false, n: '30%' });
    await page.waitForTimeout(600); expect(await page.evaluate(() => document.querySelector('.t-dial__n').textContent)).toBe('30%');
    /* the last missed row: the review opens at that case, at the top of the page */
    const y = await page.evaluate(() => { const rows = document.querySelectorAll('.t-miss__row'); rows[rows.length - 1].click(); return [scrollY, document.querySelector('#hdr strong').textContent]; });
    expect(y).toEqual([0, 'Question 7 of 10']);
    expect(errors).toEqual([]);
  });

  test('the review: a missed case’s first visit stages its reveal; a right case, a case seen again and a phone draw at once; at rest by 4.6 s; never wider than the page @RS-13', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    const key = await page.evaluate(() => SF.assessment.questions().map(q => q.correct));
    const wrong = l => 'ABCD'[('ABCD'.indexOf(l) + 1) % 4];
    await withAnswers(page, key.map((l, i) => i < 3 ? wrong(l) : l).join(''));
    expect(await settle(page, 'body', 15000), 'the first look plays out').toBe(true);
    /* opened: question 1, missed, its first visit: the learner's answer, then the right one, then the verdict */
    const t0 = await page.evaluate(() => { document.querySelector('.sf-result__actions [data-do="review"]').click(); return performance.now(); });
    const at = ms => page.waitForFunction(([t0, ms]) => performance.now() - t0 >= ms, [t0, ms]).then(() => page.evaluate(() => {
      const o = s => +getComputedStyle(document.querySelector(s)).opacity;
      return { drawn: document.querySelector('.t-sc--review').classList.contains('t-sc--drawn'), mine: o('.t-opt[data-state="incorrect"] .t-opt__badge'), good: o('.t-opt[data-state="correct"] .t-opt__badge'), verdict: o('.t-verdict') }; }));
    /* the order is read from the animations' own delays (sampling opacity at a moment is at the mercy of each engine's timing) */
    const order = await page.evaluate(() => { const d = s => Math.max(...document.querySelector(s).getAnimations().map(a => a.effect.getTiming().delay)); return [d('.t-opt[data-state="incorrect"] .t-opt__badge'), d('.t-opt[data-state="correct"] .t-opt__badge'), d('.t-verdict')]; });
    expect(order[0]).toBeLessThan(order[1]); expect(order[1]).toBeLessThan(order[2]);
    const early = await at(500);
    expect(early.drawn).toBe(false); expect(early.mine).toBeLessThan(0.5); expect(early.good).toBeLessThan(0.5); expect(early.verdict).toBeLessThan(0.5);
    expect(await longest(page)).toBeLessThanOrEqual(4600 - 500 + 200);
    /* at rest by 4.6 s is the plan's end above (its own clock); its end state is waited for, not read at 4.7 s on the wall clock */
    expect(await settle(page, 'body', 15000)).toBe(true); expect(await at(0)).toEqual({ drawn: false, mine: 1, good: 1, verdict: 1 });
    ok('[RS-13] a missed case’s first visit: the learner’s answer is marked before the right one, the verdict after both; the review at rest by 4.6 s');
    /* a case seen again, and a right one: drawn at once */
    await page.click('#ftr [data-act="next"]'); await page.waitForTimeout(450); await page.click('#ftr [data-act="back"]'); await page.waitForTimeout(450);   // a step holds 0.4 s against a double click
    const again = await page.evaluate(() => ({ drawn: document.querySelector('.t-sc--review').classList.contains('t-sc--drawn'), verdict: +getComputedStyle(document.querySelector('.t-verdict')).opacity }));
    await page.locator('[data-act="to"][data-to="4"]').click();
    const right = await page.evaluate(() => ({ drawn: document.querySelector('.t-sc--review').classList.contains('t-sc--drawn'), verdict: +getComputedStyle(document.querySelector('.t-verdict')).opacity, moving: document.querySelector('.t-sc__case').getAnimations().length > 0,
      letters: [...document.querySelectorAll('.t-opt__l')].filter(l => getComputedStyle(l).display !== 'none').length }));
    expect([again, right]).toEqual([{ drawn: true, verdict: 1 }, { drawn: true, verdict: 1, moving: true, letters: 0 }]);   // a drawn card shows its tick or cross, never the staged reveal's letter over it
    ok('[RS-13] a case seen again and a right case show their answers and verdict at once; only the case card moves');
    /* a phone, 320 px: drawn at once, and a case's slide never widens the page */
    await page.waitForTimeout(450); await page.setViewportSize({ width: 320, height: 568 }); await page.click('#ftr [data-act="next"]');
    for (let k = 0; k < 8; k++) { expect(await sideways(page), 'sideways at frame ' + k).toBe(false); await page.waitForTimeout(60); }
    expect(await page.evaluate(() => document.querySelector('.t-sc--review').classList.contains('t-sc--drawn'))).toBe(true);
    ok('[RS-13] 320 px: a case after Next is drawn at once and never makes the page scroll sideways while it slides in');
    await page.setViewportSize(SIZES.desktop); await page.waitForTimeout(450); await page.locator('[data-act="to"][data-to="9"]').click(); await page.waitForTimeout(450);
    await page.locator('#ftr [data-act="next"]').dblclick({ force: true });
    expect(await page.evaluate(() => ({ h1: document.querySelector('#main h1').firstChild.textContent, s: __course.state.data.s.join(), view: document.querySelector('.t-rs') ? 'result' : 'other' }))).toEqual({ h1: 'Not this time.', s: '70,1,0', view: 'result' });
    ok('[RS-08] a double click on the last case’s Back to your result returns once; the second press does nothing on the result under it');
    expect(errors).toEqual([]);
  });

  test('one column (768 × 1024): as the verdict opens, nothing above it steps in the first frame; its room and its gap ease together @QU-03', async ({ page }) => {
    const errors = await open(page, SIZES.tablet, ''); await goTo(page, 'a-q7'); expect(await settle(page, 'body', 15000), 'the arrival at rest').toBe(true);
    await page.locator('.t-opt').nth(1).click(); await page.waitForTimeout(300);
    const r = await page.evaluate(() => { const pic = document.querySelector('.t-sc__pic'), q = document.querySelector('.t-sc__q'), a = [pic.getBoundingClientRect().height, q.getBoundingClientRect().top];
      document.querySelector('#ftr [data-act="next"]').click(); document.getAnimations();
      return { pic: pic.getBoundingClientRect().height - a[0], q: q.getBoundingClientRect().top - a[1], margin: getComputedStyle(document.querySelector('.t-sc__verdict')).marginTop }; });
    expect(Math.abs(r.pic)).toBeLessThan(2); expect(Math.abs(r.q)).toBeLessThan(2); expect(parseFloat(r.margin)).toBeLessThan(0);   // the gap opens with the room, from -gap
    expect(errors).toEqual([]);
  });

  test('a phone: when the status line goes, the footer’s room eases and its buttons stay where they are @LY-16', async ({ page }) => {
    const errors = await open(page, SIZES.phone, ''); await goTo(page, 'a-q7'); expect(await settle(page, 'body', 15000), 'the arrival at rest').toBe(true);
    const r = await page.evaluate(() => new Promise(res => { const f = document.getElementById('ftr'), nx = () => document.querySelector('[data-act="next"]'), out = [];
      const read = () => [f.getBoundingClientRect().top, nx().getBoundingClientRect().top, f.getBoundingClientRect().height];
      out.push(read()); document.querySelectorAll('.t-opt')[1].click(); out.push(read()); let n = 0, eased = 0;
      (function g() { out.push(read()); f.getAnimations().forEach(a => { if (a.id === 'sf-ftr-room') eased = Math.max(eased, a.effect.getTiming().duration); }); if (++n < 25) requestAnimationFrame(g); else { let top = 0, next = 0; for (let i = 1; i < out.length; i++) { top = Math.max(top, Math.abs(out[i][0] - out[i - 1][0])); next = Math.max(next, Math.abs(out[i][1] - out[i - 1][1])); }
        res({ from: Math.round(out[0][2]), to: Math.round(out[out.length - 1][2]), top, next, eased }); } })(); }));
    expect(r.from - r.to).toBeGreaterThan(15);   // the status line went
    expect(r.next).toBeLessThan(1);   // the buttons stay where they are
    /* eased: the footer's own room animation runs (sf-dur-fast), rather than a measure of the largest step between two frames, which a loaded
       runner's dropped frames made 21.5 of the 23 px (WebKit in CI, twice on 8 Dec 2026) */
    expect(r.eased, 'the footer eases its room: ' + JSON.stringify(r)).toBeGreaterThanOrEqual(100);
    expect(errors).toEqual([]);
  });

});
