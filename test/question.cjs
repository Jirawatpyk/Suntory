/* T05 Question, with the sample assessment questions. Usage: node test/question.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1');
  const b = await chromium.launch(); const errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const page = async (vp) => { const c = await b.newContext({ viewport: vp, reducedMotion: 'reduce' }); const p = await c.newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base); await p.click('#gate-go'); return p; };
  const jump = id => `(() => { const i = COURSE.screens.findIndex(s => s.id === '${id}'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); })()`;
  const foot = p => p.evaluate(() => { const n = document.querySelector('[data-act="next"]'); return { label: n.textContent.trim(), locked: n.hasAttribute('aria-disabled'), status: document.getElementById('ftr-status').textContent }; });
  const saved = (p, id) => p.evaluate(id => __course.state.data.a[id], id);
  const noScroll = p => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);

  let p = await page({ width: 1280, height: 720 }); await p.evaluate(jump('a-q1'));
  const open = await p.evaluate(() => ({ eyebrow: document.querySelector('#hdr .sf-eyebrow').textContent, title: document.querySelector('#hdr strong').textContent, now: document.querySelector('.sf-steps').getAttribute('aria-valuenow'), max: document.querySelector('.sf-steps').getAttribute('aria-valuemax'),
    radios: document.querySelectorAll('[role="radiogroup"] [role="radio"]').length, tab: [...document.querySelectorAll('.sf-option')].map(o => o.tabIndex).join(), named: document.querySelector('[role="radiogroup"]').getAttribute('aria-labelledby') === document.querySelector('#main h1').id,
    back: document.querySelectorAll('[data-act="back"]').length, chapters: document.querySelectorAll('[data-act="chapters"]').length, sample: document.querySelector('.t-q__tags').textContent.includes('Sample question'), playing: __course.audio.playing }));
  assert.deepEqual(open, { eyebrow: 'Final Assessment', title: 'Question 1 of 2', now: '0', max: '2', radios: 4, tab: '0,-1,-1,-1', named: true, back: 0, chapters: 0, sample: true, playing: false });
  assert.deepEqual(await foot(p), { label: 'Check answer', locked: true, status: 'Choose an answer.' }); ok('[QU-01] question opens: header, steps, 4 radio options, Check answer locked, no Back, no sound');
  await p.click('[data-act="next"]', { force: true }); assert.equal(await saved(p, 'a-q1'), undefined); assert.equal(await p.locator('.sf-option[data-state]').count(), 0); ok('[QU-02] Check answer does nothing until an option is chosen');

  // keyboard: arrows move and select, focus follows, only the chosen option is in the tab order
  await p.locator('.sf-option').first().focus(); await p.keyboard.press('ArrowDown');
  const kb = await p.evaluate(() => ({ checked: [...document.querySelectorAll('.sf-option')].map(o => o.getAttribute('aria-checked')).join(), tab: [...document.querySelectorAll('.sf-option')].map(o => o.tabIndex).join(), focus: document.activeElement.getAttribute('data-i') }));
  assert.deepEqual(kb, { checked: 'false,true,false,false', tab: '-1,0,-1,-1', focus: '1' });
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-i')), '3'); ok('[QU-02] arrow keys move and select, and wrap round');
  assert.deepEqual(await foot(p), { label: 'Check answer', locked: false, status: '' });
  assert.equal(await saved(p, 'a-q1'), undefined); ok('[QU-02] choosing an option does not submit it');

  // a wrong answer
  await p.locator('.sf-option').nth(1).click(); await p.locator('[data-act="next"]').focus(); await p.keyboard.press('Enter');
  const wrong = await p.evaluate(() => { const o = [...document.querySelectorAll('.sf-option')]; return { states: o.map(x => x.getAttribute('data-state') || '-').join(), badges: o.map(x => (x.querySelector('.sf-badge') || {}).textContent || '-').join('|'), disabled: o.every(x => x.disabled),
    head: document.querySelector('.sf-feedback__head').textContent.trim(), body: document.querySelector('.sf-feedback__body').textContent, principle: document.querySelector('.sf-feedback__principle').textContent, focus: document.activeElement.getAttribute('data-act'), m: __course.state.data.m === __course.engine.current + 1 }; });
  assert.deepEqual(wrong, { states: '-,incorrect,correct,-', badges: '-|Your answer|Correct answer|-', disabled: true, head: 'Not quite.',
    body: 'Splitting the purchase, or sharing the approval, still bypasses the limit. Send the full amount through normal approval and raise any pressure through Speak Up.', principle: 'Principle: Follow controls and approval requirements', focus: 'next', m: true });
  assert.equal(await saved(p, 'a-q1'), 'B'); assert.deepEqual(await foot(p), { label: 'Next question', locked: false, status: '0 correct so far' });
  await p.waitForFunction(() => document.getElementById('live').textContent === 'Not quite. Splitting the purchase, or sharing the approval, still bypasses the limit. Send the full amount through normal approval and raise any pressure through Speak Up. Principle: Follow controls and approval requirements. The correct answer is C: Decline, and send the full S$\u00a012,000 through the normal approval route.', null, { timeout: 2000 });
  ok('[QU-03] wrong answer: both options marked with icon and badge, feedback and principle shown, read out with the correct answer; saved; focus stays on the button');
  assert.equal(await noScroll(p), 0);

  // a right answer on the last question
  await p.click('[data-act="next"]'); assert.equal(await p.locator('#hdr strong').textContent(), 'Question 2 of 2');
  await p.locator('.sf-option').nth(2).click(); await p.click('[data-act="next"]');
  const right = await p.evaluate(() => ({ badge: document.querySelector('.sf-option[data-state="correct"] .sf-badge').textContent, marked: document.querySelectorAll('.sf-option[data-state]').length, head: document.querySelector('.sf-feedback__head').textContent.trim(), score: SF.assessment.score(), steps: document.querySelectorAll('.sf-steps .is-done').length }));
  assert.deepEqual(right, { badge: 'Your answer', marked: 1, head: 'Correct.', score: { right: 1, answered: 2, total: 2 }, steps: 1 });
  assert.deepEqual(await foot(p), { label: 'See your result', locked: false, status: '1 correct so far' }); assert.equal(await noScroll(p), 0); ok('[QU-04] right answer on the last question: Correct., score 1 of 2, button reads See your result');
  await p.click('[data-act="next"]'); assert.ok((await p.textContent('#main')).includes('Not this time.')); ok('[SH-05] then the result screen');
  await p.close();

  // leaving and coming back
  p = await page({ width: 1280, height: 720 }); await p.evaluate(jump('a-q1')); await p.locator('.sf-option').nth(3).click();
  await p.reload(); await p.click('#gate-go');
  assert.equal(await saved(p, 'a-q1'), undefined); assert.equal(await p.locator('.sf-option[aria-checked="true"]').count(), 0); ok('[QU-05] a choice that was not checked is not kept');
  await p.locator('.sf-option').nth(2).click(); await p.click('[data-act="next"]'); await p.reload(); await p.click('#gate-go');
  const back = await p.evaluate(() => ({ title: document.querySelector('#hdr strong').textContent, states: document.querySelectorAll('.sf-option[data-state]').length, disabled: [...document.querySelectorAll('.sf-option')].every(o => o.disabled), head: document.querySelector('.sf-feedback__head').textContent.trim() }));
  assert.deepEqual(back, { title: 'Question 1 of 2', states: 1, disabled: true, head: 'Correct.' }); assert.deepEqual(await foot(p), { label: 'Next question', locked: false, status: '1 correct so far' }); ok('[QU-05] a checked answer is kept after leaving: locked, with its feedback, Next open');
  const odd = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'a-q2'); const d = __course.state.data; d.m = i; d.a['a-q2'] = 'AB'; __course.engine.go(i); const one = document.querySelectorAll('.sf-option[data-state]').length; d.a['a-q2'] = 'Z'; __course.engine.go(i); return one + document.querySelectorAll('.sf-option[data-state]').length + ' ' + document.querySelector('[data-act="next"]').textContent.trim() + ' ' + SF.assessment.score().answered; });
  assert.equal(odd, '0 Check answer 1'); ok('[QU-05] unexpected saved data counts as not answered');

  // the data check that runs for every question
  const caught = await p.evaluate(() => { const seen = [], keep = console.error; console.error = m => seen.push(String(m)); const i = COURSE.screens.findIndex(s => s.id === 'a-q2'), q = COURSE.screens[i], old = { o: q.options, c: q.correct, pr: q.principle };
    q.options = q.options.slice(0, 3); q.correct = 'E'; q.principle = 'Be careful'; __course.engine.go(i); q.options = old.o; q.correct = old.c; q.principle = old.pr; console.error = keep; __course.engine.go(i); return seen.join(' '); });
  assert.ok(/needs 4 options/.test(caught) && /correct must be A, B, C or D/.test(caught) && /principle is not one of the nine/.test(caught)); ok('[QU-06] a question with 3 options, a bad answer key or an unknown principle is reported');
  await p.close();

  // real speed: a double click, or Enter held down, on Check answer must not skip the feedback
  { const c = await b.newContext({ viewport: { width: 1280, height: 720 } }); p = await c.newPage(); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base.replace('?fast=1', '')); await p.click('#gate-go'); await p.evaluate(jump('a-q1'));
    await p.locator('.sf-option').nth(2).click(); await p.dblclick('[data-act="next"]');
    assert.equal(await p.locator('#hdr strong').textContent(), 'Question 1 of 2'); assert.equal(await p.locator('.sf-feedback__head').count(), 1);
    await p.waitForTimeout(700); await p.click('[data-act="next"]'); assert.equal(await p.locator('#hdr strong').textContent(), 'Question 2 of 2');
    await p.locator('.sf-option').nth(2).click(); await p.locator('[data-act="next"]').focus(); await p.keyboard.down('Enter'); for (let i = 0; i < 5; i++) await p.keyboard.down('Enter'); await p.keyboard.up('Enter');
    assert.equal(await p.locator('#hdr strong').textContent(), 'Question 2 of 2'); assert.equal(await p.locator('.sf-feedback__head').count(), 1); ok('[QU-04] double click and held Enter on Check answer stay on the question');
    await p.close(); }

  // other window sizes
  for (const vp of [{ width: 1366, height: 640 }, { width: 1024, height: 700 }]) {
    p = await page(vp);
    for (const id of ['a-q1', 'a-q2']) { await p.evaluate(jump(id)); await p.locator('.sf-option').nth(0).click(); await p.click('[data-act="next"]'); assert.equal(await noScroll(p), 0, id + ' scrolls at ' + vp.width + ' x ' + vp.height); }
    await p.close();
  }
  ok('[LY-01] no scrolling at 1366 x 640 and 1024 x 700 after checking, both questions');
  p = await page({ width: 390, height: 780 }); await p.evaluate(jump('a-q2'));
  const ph0 = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return { wide: document.documentElement.scrollWidth <= innerWidth, order: r('#hdr strong').bottom <= r('.sf-steps').top, help: Math.abs(r('#hdr [data-act="help"]').top - r('#hdr .sf-header__title').top) < 30 }; });
  assert.deepEqual(ph0, { wide: true, order: true, help: true });
  await p.locator('.sf-option').nth(0).click(); await p.click('[data-act="next"]'); await p.waitForTimeout(150);
  const ph1 = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return { wide: document.documentElement.scrollWidth <= innerWidth, seen: r('.t-q__fb').bottom <= r('#ftr').top + 1 && r('.t-q__fb').bottom > 0 }; });
  assert.deepEqual(ph1, { wide: true, seen: true }); ok('[LY-03] 390 px: title and Help above the steps; after checking, the feedback is scrolled into view above the footer; no sideways scroll');
  await p.close();

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All question tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
