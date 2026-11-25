/* T05 Question, with Suntory's assessment questions 1 to 10. Usage: node test/question.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const fs = require('fs'); const assert = require('assert');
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

  let p = await page({ width: 1280, height: 720 });
  /* the questions are Suntory's, word for word (the fixture is its file); DxT's edits are the two named in assessment.js */
  { const theirs = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/assessment-suntory.json'), 'utf8')).questions.slice(0, 10);
    const ours = await p.evaluate(() => COURSE.questions.map(q => ({ area: q.area, title: q.review, text: (q.scenario ? q.scenario + ' ' : '') + q.question, options: q.options, correct: q.correct, feedback: q.feedback, principle: q.principles.join('; ') })));
    const want = theirs.map(q => ({ area: q.area === 'P&C' ? 'People and Culture' : q.area, title: q.title, text: q.n === 2 ? q.text.replace(', but independent verification is still required.', '.') : q.text, options: q.options, correct: q.correct, feedback: q.feedback, principle: q.principle }));
    assert.equal(theirs[1].text.includes(', but independent verification is still required.'), true); assert.deepEqual(ours, want);
    assert.deepEqual(await p.evaluate(() => { const used = new Set(COURSE.questions.flatMap(q => q.principles)); return SF.assessment.principles.filter(n => !used.has(n)); }), []);
    ok('[QU-11] the 10 questions are Suntory’s questions 1 to 10, word for word (area, title, situation, options, answer, feedback, principles), with DxT’s two edits only; together they use all nine Chapter 3 principles'); }
  const Q1 = await p.evaluate(() => COURSE.questions[0]); const Q2 = await p.evaluate(() => COURSE.questions[1]);
  await p.evaluate(jump('a-q1'));
  const open = await p.evaluate(() => ({ eyebrow: document.querySelector('#hdr .sf-eyebrow').textContent, title: document.querySelector('#hdr strong').textContent, now: document.querySelector('.sf-steps').getAttribute('aria-valuenow'), max: document.querySelector('.sf-steps').getAttribute('aria-valuemax'),
    radios: document.querySelectorAll('[role="radiogroup"] [role="radio"]').length, tab: [...document.querySelectorAll('.sf-option')].map(o => o.tabIndex).join(), named: document.querySelector('[role="radiogroup"]').getAttribute('aria-labelledby') === document.querySelector('#main h1').id,
    back: document.querySelectorAll('[data-act="back"]').length, chapters: document.querySelectorAll('[data-act="chapters"]').length, sample: document.querySelector('.t-q__tags').textContent.includes('Sample question'), playing: __course.audio.playing }));
  assert.deepEqual(open, { eyebrow: 'Final Assessment', title: 'Question 1 of 10', now: '0', max: '10', radios: 4, tab: '0,-1,-1,-1', named: true, back: 0, chapters: 0, sample: false, playing: false });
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
  await p.locator('.sf-option').nth(0).click(); await p.locator('[data-act="next"]').focus(); await p.keyboard.press('Enter');
  const wrong = await p.evaluate(() => { const o = [...document.querySelectorAll('.sf-option')]; return { states: o.map(x => x.getAttribute('data-state') || '-').join(), badges: o.map(x => (x.querySelector('.sf-badge') || {}).textContent || '-').join('|'), disabled: o.every(x => x.disabled),
    head: document.querySelector('.sf-feedback__head').textContent.trim(), body: document.querySelector('.sf-feedback__body').textContent, principle: document.querySelector('.sf-feedback__principle').textContent, focus: document.activeElement.getAttribute('data-act'), m: __course.state.data.m === __course.engine.current + 1 }; });
  assert.equal(Q1.correct, 'B'); assert.deepEqual(wrong, { states: 'incorrect,correct,-,-', badges: 'Your answer|Correct answer|-|-', disabled: true, head: 'Not quite.',
    body: Q1.feedback, principle: 'Principle: Understand your responsibilities', focus: 'next', m: true });
  assert.equal(await saved(p, 'a-q1'), 'A'); assert.deepEqual(await foot(p), { label: 'Next question', locked: false, status: '0 correct so far' });
  await p.waitForFunction((t) => document.getElementById('live').textContent === t, 'Not quite. ' + Q1.feedback + ' Principle: Understand your responsibilities. The correct answer is B: ' + Q1.options[1], { timeout: 2000 });
  ok('[QU-03] wrong answer: both options marked with icon and badge, feedback and principle shown, read out with the correct answer; saved; focus stays on the button');
  assert.equal(await noScroll(p), 0);

  // a right answer, on a question with two principles
  await p.click('[data-act="next"]'); assert.equal(await p.locator('#hdr strong').textContent(), 'Question 2 of 10'); assert.equal(Q2.correct, 'D');
  await p.locator('.sf-option').nth(3).click(); await p.click('[data-act="next"]');
  const right = await p.evaluate(() => ({ badge: document.querySelector('.sf-option[data-state="correct"] .sf-badge').textContent, marked: document.querySelectorAll('.sf-option[data-state]').length, head: document.querySelector('.sf-feedback__head').textContent.trim(), score: SF.assessment.score(), steps: document.querySelectorAll('.sf-steps .is-done').length }));
  assert.deepEqual(right, { badge: 'Your answer', marked: 1, head: 'Correct.', score: { right: 1, answered: 2, total: 10 }, steps: 1 });
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.sf-feedback__principle').textContent, [...document.querySelectorAll('.sf-feedback__principle span')].length]), ['Principles: Verify important information; Exercise independent judgement', 2]);
  await p.waitForFunction((t) => document.getElementById('live').textContent === t, 'Correct. ' + Q2.feedback + ' Principles: Verify important information; Exercise independent judgement.', { timeout: 2000 });
  assert.deepEqual(await foot(p), { label: 'Next question', locked: false, status: '1 correct so far' }); assert.equal(await noScroll(p), 0); ok('[QU-04] right answer: Correct., score 1 of 10; two principles are shown as two and read out as "Principles: …; …"');
  // the last question
  await p.evaluate(() => { const d = __course.state.data; COURSE.questions.slice(2, 9).forEach(q => { d.a[q.id] = q.correct; }); }); await p.evaluate(jump('a-q10'));
  await p.locator('.sf-option').nth(await p.evaluate(() => 'ABCD'.indexOf(COURSE.questions[9].correct))).click(); await p.click('[data-act="next"]');
  assert.deepEqual(await foot(p), { label: 'See your result', locked: false, status: '9 correct so far' }); assert.equal(await noScroll(p), 0); ok('[QU-04] on the last question the button reads See your result');
  await p.click('[data-act="next"]'); assert.ok((await p.textContent('#main')).includes('You passed.')); ok('[SH-05] then the result screen (9 of 10)');
  await p.close();

  // leaving and coming back
  p = await page({ width: 1280, height: 720 }); await p.evaluate(jump('a-q1')); await p.locator('.sf-option').nth(3).click();
  await p.reload(); await p.click('#gate-go');
  assert.equal(await saved(p, 'a-q1'), undefined); assert.equal(await p.locator('.sf-option[aria-checked="true"]').count(), 0); ok('[QU-05] a choice that was not checked is not kept');
  await p.locator('.sf-option').nth(1).click(); await p.click('[data-act="next"]'); await p.reload(); await p.click('#gate-go');
  const back = await p.evaluate(() => ({ title: document.querySelector('#hdr strong').textContent, states: document.querySelectorAll('.sf-option[data-state]').length, disabled: [...document.querySelectorAll('.sf-option')].every(o => o.disabled), head: document.querySelector('.sf-feedback__head').textContent.trim() }));
  assert.deepEqual(back, { title: 'Question 1 of 10', states: 1, disabled: true, head: 'Correct.' }); assert.deepEqual(await foot(p), { label: 'Next question', locked: false, status: '1 correct so far' }); ok('[QU-05] a checked answer is kept after leaving: locked, with its feedback, Next open');
  const odd = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'a-q2'); const d = __course.state.data; d.m = i; d.a['a-q2'] = 'AB'; __course.engine.go(i); const one = document.querySelectorAll('.sf-option[data-state]').length; d.a['a-q2'] = 'Z'; __course.engine.go(i); return one + document.querySelectorAll('.sf-option[data-state]').length + ' ' + document.querySelector('[data-act="next"]').textContent.trim() + ' ' + SF.assessment.score().answered; });
  assert.equal(odd, '0 Check answer 1'); ok('[QU-05] unexpected saved data counts as not answered');

  // the data check that runs for every question
  const caught = await p.evaluate(() => { const seen = [], keep = console.error; console.error = m => seen.push(String(m)); const i = COURSE.screens.findIndex(s => s.id === 'a-q2'), q = COURSE.screens[i], old = { o: q.options, c: q.correct, pr: q.principles };
    q.options = q.options.slice(0, 3); q.correct = 'E'; q.principles = ['Be careful']; __course.engine.go(i); q.options = old.o; q.correct = old.c; q.principles = old.pr; console.error = keep; __course.engine.go(i); return seen.join(' '); });
  assert.ok(/needs 4 options/.test(caught) && /correct must be A, B, C or D/.test(caught) && /principle "Be careful" is not one of the nine/.test(caught)); ok('[QU-06] a question with 3 options, a bad answer key or an unknown principle is reported');
  await p.close();

  // real speed: a double click, or Enter held down, on Check answer must not skip the feedback
  { const c = await b.newContext({ viewport: { width: 1280, height: 720 } }); p = await c.newPage(); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base.replace('?fast=1', '')); await p.click('#gate-go'); await p.evaluate(jump('a-q1'));
    await p.locator('.sf-option').nth(2).click(); await p.dblclick('[data-act="next"]');
    assert.equal(await p.locator('#hdr strong').textContent(), 'Question 1 of 10'); assert.equal(await p.locator('.sf-feedback__head').count(), 1);
    await p.waitForTimeout(700); await p.click('[data-act="next"]'); assert.equal(await p.locator('#hdr strong').textContent(), 'Question 2 of 10');
    await p.locator('.sf-option').nth(2).click(); await p.locator('[data-act="next"]').focus(); await p.keyboard.down('Enter'); for (let i = 0; i < 5; i++) await p.keyboard.down('Enter'); await p.keyboard.up('Enter');
    assert.equal(await p.locator('#hdr strong').textContent(), 'Question 2 of 10'); assert.equal(await p.locator('.sf-feedback__head').count(), 1); ok('[QU-04] double click and held Enter on Check answer stay on the question');
    await p.close(); }

  // other window sizes
  for (const vp of [{ width: 1280, height: 720 }, { width: 1280, height: 620 }, { width: 1366, height: 640 }, { width: 1024, height: 700 }, { width: 1024, height: 768 }]) {
    p = await page(vp);
    for (const id of await p.evaluate(() => COURSE.questions.map(q => q.id))) { await p.evaluate(jump(id)); await p.locator('.sf-option').nth(0).click(); await p.click('[data-act="next"]'); assert.equal(await noScroll(p), 0, id + ' scrolls at ' + vp.width + ' x ' + vp.height); }
    await p.close();
  }
  ok('[LY-01] no scrolling at 1280 x 720, 1280 x 620, 1366 x 640, 1024 x 700 and 1024 x 768 after checking, all 10 questions');
  p = await page({ width: 390, height: 780 }); await p.evaluate(jump('a-q2'));
  const ph0 = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return { wide: document.documentElement.scrollWidth <= innerWidth, order: r('#hdr strong').bottom <= r('.sf-steps').top, help: Math.abs(r('#hdr [data-act="help"]').top - r('#hdr .sf-header__title').top) < 30 }; });
  assert.deepEqual(ph0, { wide: true, order: true, help: true });
  await p.locator('.sf-option').nth(0).click(); await p.click('[data-act="next"]'); await p.waitForTimeout(150);
  const ph1 = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); return { wide: document.documentElement.scrollWidth <= innerWidth, seen: r('.t-q__fb').bottom <= r('#ftr').top + 1 && r('.t-q__fb').bottom > 0 }; });
  assert.deepEqual(ph1, { wide: true, seen: true }); ok('[LY-03] 390 px: title and Help above the steps; after checking, the feedback is scrolled into view above the footer; no sideways scroll');
  await p.close();

  // QU-08, QU-09 the picture in the scenario panel
  for (const [w, h] of [[1280, 720], [1280, 620], [1366, 640], [1024, 700]]) {
    p = await page({ width: w, height: h }); await p.evaluate(jump('a-q6')); await p.waitForFunction(() => { const i = document.querySelector('.sf-panel__pic img'); return i && i.complete && i.naturalWidth > 0; });
    const shape = () => p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), m = document.getElementById('main'), cs = getComputedStyle(m), f = r('.t-q__scenario'), pic = r('.sf-panel__pic'), card = r('.sf-panel__card'), tags = r('.t-q__tags'), ans = r('.t-q__answer');
      return { alt: document.querySelector('.sf-panel__pic img').getAttribute('alt'), full: Math.abs(f.height - (m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom))) <= 1, top: Math.abs(ans.top - f.top) <= 1, seen: Math.round(card.top - f.top) >= 96, tagsOnPic: tags.top >= pic.top && tags.bottom <= card.top, inCard: card.bottom <= f.bottom && r('#q-s').top >= card.top && r('#q-s').bottom <= card.bottom,
        cardFill: getComputedStyle(document.querySelector('.sf-panel__card')).backgroundColor !== getComputedStyle(document.querySelector('.t-q__scenario')).backgroundColor, y: Math.round(ans.top), scroll: document.documentElement.scrollHeight - innerHeight }; });
    const before = await shape(); await p.locator('.sf-option').nth(0).click(); await p.click('[data-act="next"]'); await p.waitForTimeout(150); const after = await shape();
    assert.deepEqual(before, { alt: '', full: true, top: true, seen: true, tagsOnPic: true, inCard: true, cardFill: true, y: before.y, scroll: 0 }, 'picture panel at ' + w + ' x ' + h + ': ' + JSON.stringify(before));
    assert.deepEqual(after, before, 'something moved when the answer was checked at ' + w + ' x ' + h); await p.close();
  }
  ok('[QU-08 LY-01] with a picture: the panel fills the height, tags on the picture, words in the white card, picture still in view, nothing moves or scrolls when checked (four window sizes)');
  p = await page({ width: 390, height: 780 }); await p.evaluate(jump('a-q4'));
  const strip = await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); return { pic: Math.round(r('.sf-panel__pic').height), over: r('.sf-panel__card').top < r('.sf-panel__pic').bottom, order: r('.sf-panel__card').bottom <= r('#q-t').top, wide: document.documentElement.scrollWidth <= innerWidth }; });
  assert.deepEqual(strip, { pic: 136, over: true, order: true, wide: true }); ok('[QU-08 LY-03] 390 px: the picture is a 136 px strip, the card overlaps it, the question follows');
  await p.close();
  p = await page({ width: 1280, height: 720 }); assert.equal(await p.evaluate(() => 'picture' in COURSE.questions[0]), false); await p.evaluate(jump('a-q1'));
  const plain = await p.evaluate(() => { const s = document.querySelector('.t-q__scenario'); return { pic: document.querySelectorAll('.sf-panel__pic, .sf-panel__card').length, cls: s.className, tags: s.firstElementChild.className, words: !!s.querySelector(':scope > #q-s'), scroll: document.documentElement.scrollHeight - innerHeight }; });
  assert.deepEqual(plain, { pic: 0, cls: 'sf-panel sf-panel--soft t-q__scenario', tags: 't-q__tags', words: true, scroll: 0 }); ok('[QU-09] with no picture the plain scenario panel is used');
  /* QU-10: a question with no scenario (one sentence) and no picture stands alone */
  await p.evaluate(jump('a-q8'));
  const solo = await p.evaluate(() => { const a = document.querySelector('.t-q__answer'), h = document.querySelector('#q-t'), r = a.getBoundingClientRect(), m = document.getElementById('main').getBoundingClientRect();
    return { scenario: COURSE.questions[7].scenario, panel: document.querySelectorAll('.t-q__scenario, .sf-panel__pic, #q-s').length, cls: document.querySelector('.t-q').classList.contains('t-q--solo'), tags: a.firstElementChild.textContent, described: h.hasAttribute('aria-describedby'),
      centred: Math.abs((r.left + r.right) / 2 - (m.left + m.right) / 2) <= 1, wide: Math.round(r.width), scroll: document.documentElement.scrollHeight - innerHeight }; });
  assert.deepEqual(solo, { scenario: undefined, panel: 0, cls: true, tags: 'People and Culture', described: false, centred: true, wide: 880, scroll: 0 });
  await p.locator('.sf-option').nth(0).click(); await p.click('[data-act="next"]'); assert.equal(await noScroll(p), 0);
  ok('[QU-10] a question with no scenario and no picture has no scenario panel: its business area sits above the question in one centred column of 880 px, the heading points at no scenario, and nothing scrolls after checking');
  await p.close();

  /* QU-08: a message from a colleague (no question of Suntory's has one, so one is added here) sits in the card over the picture; with no scenario the heading points at the message */
  { const p = await page({ width: 1280, height: 720 }); const msg = { avatar: 'C', from: 'Colleague', time: '15:20', text: 'Can you approve it today?' };
    const pic = await p.evaluate(() => COURSE.screens.find(s => s.template === 'question' && s.picture && s.scenario).id);
    await p.evaluate(([id, m]) => { COURSE.screens.find(s => s.id === id).message = m; }, [pic, msg]); await p.evaluate(jump(pic)); await p.waitForTimeout(200);
    assert.deepEqual(await p.evaluate(() => ({ inCard: !!document.querySelector('.sf-panel__card .sf-message__bubble'), text: document.querySelector('.sf-message__bubble').textContent, meta: document.querySelector('.sf-message__meta').textContent, by: document.getElementById('q-t').getAttribute('aria-describedby'), s: document.getElementById('q-s').tagName })),
      { inCard: true, text: 'Can you approve it today?', meta: 'Colleague · 15:20', by: 'q-s', s: 'P' });
    const bare = await p.evaluate(() => COURSE.screens.find(s => s.template === 'question' && !s.scenario).id);
    await p.evaluate(([id, m]) => { COURSE.screens.find(s => s.id === id).message = m; }, [bare, msg]); await p.evaluate(jump(bare)); await p.waitForTimeout(200);
    assert.deepEqual(await p.evaluate(() => ({ by: document.getElementById('q-t').getAttribute('aria-describedby'), s: document.getElementById('q-s').className, solo: !!document.querySelector('.t-q--solo') })), { by: 'q-s', s: 'sf-message', solo: false });
    ok('[QU-08] a message sits in the white card over the picture with its sender and time; a question with a message and no scenario points its heading at the message'); await p.close(); }
  /* two principles are separated for a screen reader */
  { const p = await page({ width: 1280, height: 720 }); const two = await p.evaluate(() => COURSE.screens.find(s => s.template === 'question' && s.principles.length === 2).id); await p.evaluate(jump(two)); await p.waitForTimeout(200);
    await p.locator('.sf-option').first().click(); await p.click('[data-act="next"]'); await p.waitForTimeout(200);
    assert.match(await p.evaluate(() => document.querySelector('.sf-feedback__principle').textContent), /^Principles: .+; .+$/); ok('[QU-06] two principles are read with a separator between them'); await p.close(); }
  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All question tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
