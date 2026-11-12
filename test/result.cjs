/* T06 Result + review, with the sample assessment questions. Usage: node test/result.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1');
  const b = await chromium.launch(); const errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const page = async (vp) => { const c = await b.newContext({ viewport: vp, reducedMotion: 'reduce' }); const p = await c.newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base); await p.click('#gate-go'); return p; };
  /* open the result with the given answers already saved (one letter per question), as if the last question had just been checked */
  const withAnswers = (p, letters) => p.evaluate((letters) => { const d = __course.state.data, Q = SF.assessment.questions(), r = COURSE.screens.findIndex(s => s.id === 'a-result');
    Q.forEach((q, i) => { if (letters[i] === '-') delete d.a[q.id]; else d.a[q.id] = letters[i]; }); d.m = Math.max(d.m, r); __course.engine.go(r); }, letters);
  const card = p => p.evaluate(() => ({ h1: document.querySelector('#main h1').firstChild.textContent, said: document.querySelector('#main h1').textContent + ' / ' + document.getElementById(document.querySelector('#main h1').getAttribute('aria-describedby')).textContent, score: document.querySelector('.sf-result__score strong').textContent, line: document.querySelector('.sf-result__score span').textContent,
    note: (document.querySelector('.t-result__note') || {}).textContent || '', buttons: [...document.querySelectorAll('.sf-result__actions button')].map(x => x.textContent.trim()).join(' | '), footer: document.getElementById('ftr').hidden, focus: document.activeElement.tagName }));
  const st = p => p.evaluate(() => { const d = __course.state.data; return { s: d.s.join(), res: d.a['a-result'], next: d.m > COURSE.screens.findIndex(s => s.id === 'a-result') }; });

  let p = await page({ width: 1280, height: 720 });
  await withAnswers(p, 'BC');
  assert.deepEqual(await card(p), { h1: 'Not this time.', said: 'Not this time. You have not passed yet. / 50%1 of 2 correct · pass mark 80%', score: '50%', line: '1 of 2 correct · pass mark 80%', note: 'You can retake the assessment.', buttons: 'Review answers | Retake assessment', footer: true, focus: 'H1' });
  assert.deepEqual(await st(p), { s: '50,1,0', res: '50', next: false }); ok('[RS-02 RS-09 SH-17] 1 of 2: Not this time., 50%, Review answers and Retake; no footer; one attempt counted; the heading carries "not passed" and the score for screen readers');
  assert.equal(await p.evaluate(() => { const r = COURSE.screens.findIndex(s => s.id === 'a-result'); __course.engine.go(r + 1); return __course.engine.current === r; }), true);
  await p.evaluate(() => __course.engine.home()); assert.ok((await p.textContent('#home-go')).startsWith('Resume Final Assessment')); assert.equal(await p.locator('.sf-chapter--assessment.is-current').count(), 1); ok('[RS-02] not passed: the Final Takeaways stay locked; home offers Resume Final Assessment');
  await p.click('#home-go'); assert.equal((await card(p)).h1, 'Not this time.'); assert.equal((await st(p)).s, '50,1,0'); ok('[RS-01] coming back to the result counts no new attempt');

  // review answers
  await p.click('[data-do="review"]');
  const rv = await p.evaluate(() => { const d = [...document.querySelectorAll('.sf-review__item')]; return { h1: document.querySelector('#main h1').textContent, focus: document.activeElement.tagName, sum: document.querySelector('.t-review__sum').textContent,
    open: d.map(x => x.open).join(), nums: d.map(x => x.querySelector('.sf-review__num').textContent).join(' | '), names: d.map(x => x.querySelector('.sf-review__q').textContent).join(' | '), badges: d.map(x => x.querySelector('.sf-badge').textContent).join(),
    first: [...d[0].querySelectorAll('.sf-review__body > p')].map(x => x.textContent.slice(0, 40)), second: [...d[1].querySelectorAll('.sf-review__body > p b')].map(x => x.textContent).join(), heads: d.map(x => x.querySelector('.sf-feedback__head').textContent.trim()).join(), list: document.querySelector('.sf-review').tagName }; });
  assert.deepEqual(rv, { h1: 'Review your answers', focus: 'H1', sum: '1 of 2 correct. Open a question to see the answers and why.', open: 'true,false', nums: 'Question 1 · Procurement:  | Question 2 · IT: ',
    names: 'A purchase over your approval limit,  | A colleague asks to use your login, ', badges: 'Not quite,Correct', first: ['You need new packing equipment for the l', 'What should you do?', 'Your answer: Ask for the split, but keep', 'Correct answer: Decline, and send the fu'], second: 'What should you do?,Your answer:', heads: 'Not quite.,Correct.', list: 'OL' });
  ok('[RS-08] Review answers: both questions in order, the wrong one open with your answer, the correct answer and the feedback; the right one closed');
  await p.locator('.sf-review__item summary').nth(1).focus(); await p.keyboard.press('Enter'); assert.equal(await p.locator('.sf-review__item').nth(1).evaluate(d => d.open), true); ok('[RS-08] a question opens from the keyboard');
  assert.equal(await p.locator('#hdr strong').textContent(), 'Review your answers'); assert.equal(await p.locator('.sf-review__item').nth(1).locator('.sf-review__body > p').nth(1).textContent(), 'Colleague, 15:20: “Can I use your login for ten minutes? IT says my reset won’t come through until tomorrow.”');
  await p.click('[data-do="result"]'); assert.equal((await card(p)).focus, 'H1'); assert.equal(await p.locator('#hdr strong').textContent(), 'Your result'); assert.equal((await card(p)).h1, 'Not this time.'); assert.equal((await st(p)).s, '50,1,0'); ok('[RS-08] Back to your result: same result, focus on its heading; the header names each view');

  // retake, then pass
  await p.click('[data-do="retake"]');
  const re = await p.evaluate(() => ({ title: document.querySelector('#hdr strong').textContent, a: JSON.stringify(__course.state.data.a), first: __course.state.data.m === COURSE.screens.findIndex(s => s.id === 'a-q1'), btn: document.querySelector('[data-act="next"]').textContent.trim(), locked: document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), marked: document.querySelectorAll('.sf-option[data-state]').length }));
  assert.deepEqual(re, { title: 'Question 1 of 2', a: '{}', first: true, btn: 'Check answer', locked: true, marked: 0 });
  await p.evaluate(() => __course.engine.home()); assert.ok((await p.textContent('#home-go')).startsWith('Resume Final Assessment')); await p.click('#home-go'); assert.equal(await p.locator('#hdr strong').textContent(), 'Question 1 of 2'); ok('[RS-03] Retake: every answer cleared and progress back at question 1, so the assessment cannot be skipped from home');
  for (let q = 0; q < 2; q++) { await p.locator('.sf-option').nth(2).click(); await p.click('[data-act="next"]'); await p.click('[data-act="next"]'); }
  assert.deepEqual(await card(p), { h1: 'You passed.', said: 'You passed. / 100%2 of 2 correct · pass mark 80%', score: '100%', line: '2 of 2 correct · pass mark 80%', note: 'Continue to the final takeaways.', buttons: 'Review answers | Continue', footer: true, focus: 'H1' });
  assert.deepEqual(await st(p), { s: '100,2,1', res: '100', next: true }); ok('[RS-04] 2 of 2 after the retake: You passed., 100%, Continue; no Retake; second attempt counted; the next screen is open');
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0);
  await p.click('[data-do="continue"]'); assert.ok((await p.textContent('#main')).includes('Final Takeaways'));
  await p.click('[data-act="back"]'); assert.equal((await card(p)).h1, 'You passed.'); assert.equal((await st(p)).s, '100,2,1'); ok('[RS-04 RS-01] Continue goes on to the Final Takeaways; coming back shows the same result and counts nothing');
  await p.evaluate(() => __course.engine.home()); assert.equal(await p.locator('#home-reset').count(), 0); ok('[SH-16] after a pass, course home has no Start over (the recorded result must not be replaced)');
  // a recorded pass is final: if the saved answers no longer add up to a pass, the pass is shown and nothing is counted
  await withAnswers(p, 'BC'); const keptCard = await card(p);
  assert.deepEqual([keptCard.h1, keptCard.score, keptCard.line, keptCard.buttons], ['You passed.', '100%', 'your best score · pass mark 80%', 'Review answers | Continue']); assert.deepEqual(await st(p), { s: '100,2,1', res: '100', next: true }); ok('[RS-05] a recorded pass stands: answers that no longer pass do not lower it');
  await p.close();

  // not passed, but the saved progress says later screens were open (an older upload): they are closed again
  p = await page({ width: 1280, height: 720 });
  const pulled = await p.evaluate(() => { const d = __course.state.data, r = COURSE.screens.findIndex(s => s.id === 'a-result'); d.a['a-q1'] = 'B'; d.a['a-q2'] = 'C'; d.m = COURSE.screens.length; __course.engine.go(r); return [d.m === r, __course.engine.chapterState('Z')].join(); });
  assert.equal(pulled, 'true,locked'); ok('[RS-02] not passed: screens after the result are closed even if saved progress had them open');
  await p.close();

  // a question with no answer: no score; the learner is taken to it
  p = await page({ width: 1280, height: 720 }); await withAnswers(p, 'C-');
  await p.waitForFunction(() => document.querySelector('#hdr strong').textContent === 'Question 2 of 2');
  assert.deepEqual(await p.evaluate(() => ({ s: __course.state.data.s.join(), res: __course.state.data.a['a-result'], at: COURSE.screens[__course.state.data.m].id })), { s: '0,0,0', res: undefined, at: 'a-q2' }); ok('[RS-07] an unanswered question: nothing is scored and the learner is taken to that question');

  // the pass mark with ten questions: 8 of 10 passes, 7 of 10 does not
  const ten = await p.evaluate(() => { const r = COURSE.screens.findIndex(s => s.id === 'a-result'), q = COURSE.screens[r - 1]; const more = [];
    for (let i = 3; i <= 10; i++) more.push(Object.assign({}, q, { id: 'a-q' + i })); COURSE.screens.splice(r, 0, ...more); return SF.assessment.questions().length; });
  assert.equal(ten, 10);
  await withAnswers(p, 'CCCCCCCCAA'); assert.deepEqual([(await card(p)).h1, (await card(p)).score, (await card(p)).line], ['You passed.', '80%', '8 of 10 correct · pass mark 80%']);
  await p.evaluate(() => { delete __course.state.data.a['a-result']; __course.state.data.s = [0, 0, 0]; }); await withAnswers(p, 'CCCCCCCAAA'); assert.deepEqual([(await card(p)).h1, (await card(p)).score], ['Not this time.', '70%']); ok('[RS-06] ten questions: 8 correct (80%) passes, 7 correct (70%) does not');
  await p.click('[data-do="review"]'); assert.equal(await p.locator('.sf-review__item').count(), 10); assert.equal(await p.locator('[data-do="result"]').count(), 2); assert.equal(await p.locator('.sf-review__item[open]').count(), 3); ok('[RS-08] the review lists all ten, with the three wrong ones open, and Back to your result above and below the list');
  await p.close();

  // window sizes
  for (const vp of [{ width: 1366, height: 640 }, { width: 1024, height: 700 }, { width: 1920, height: 1080 }]) { p = await page(vp); await withAnswers(p, 'BC'); assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0, 'result scrolls at ' + vp.width); await p.close(); }
  ok('[LY-01] the result needs no scrolling at 1366 x 640, 1024 x 700 and 1920 x 1080');
  p = await page({ width: 390, height: 780 }); await withAnswers(p, 'BC');
  const ph = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return { wide: document.documentElement.scrollWidth <= innerWidth, primaryFirst: r('[data-do="retake"]').top < r('[data-do="review"]').top, full: Math.abs(r('[data-do="retake"]').width - r('[data-do="review"]').width) < 1, head: r('#hdr strong').top < 60 && Math.abs(r('#hdr [data-act="help"]').top - r('#hdr .sf-header__title').top) < 30 }; });
  assert.deepEqual(ph, { wide: true, primaryFirst: true, full: true, head: true });
  await p.click('[data-do="review"]'); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); ok('[LY-03] 390 px: Retake on top, both buttons full width, title and Help on one row; no sideways scroll on result or review');
  await p.close();

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All result tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
