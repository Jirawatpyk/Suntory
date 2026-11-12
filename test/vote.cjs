/* T11 Vote and the chapter summary, with the Chapter 7 screens. Usage: node test/vote.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1');
  const b = await chromium.launch(); const errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const page = async (vp) => { const c = await b.newContext({ viewport: vp }); const p = await c.newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base); await p.click('#gate-go'); return p; };
  const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
  const idle = p => p.waitForFunction(() => !__course.audio.playing);
  const nextOpen = p => p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
  const status = p => p.textContent('#ftr-status');
  const state = p => p.evaluate(() => { const bs = [...document.querySelectorAll('.sf-vote__btn')], f = document.querySelector('.sf-feedback');
    return { btns: bs.map(x => [x.textContent.trim(), x.disabled, x.getAttribute('aria-pressed'), x.getAttribute('data-state') || '', x.getAttribute('aria-disabled') || ''].join('|')),
      head: f ? f.querySelector('.sf-feedback__head').textContent.trim() : null, body: f ? f.querySelector('.sf-feedback__body').textContent : null, principle: f ? f.querySelector('.sf-feedback__principle').textContent : null }; });

  // the data: five statements and a summary, lines C7-01 to C7-07
  let p = await page({ width: 1280, height: 720 });
  const data = await p.evaluate(() => { const s = COURSE.built[7]; return { ids: s.map(x => x.id).join(), lines: [].concat(s[0].intro, s.slice(0, 5).map(x => x.vo), s[5].vo).map(l => l.id).join(), expected: s.slice(0, 5).map(x => x.expected).join(''),
    starts: s.slice(0, 5).every(x => x.vo.text.startsWith(x.expected === 'a' ? 'Acceptable.' : 'Not acceptable.')), principles: s.slice(0, 5).every(x => SF.assessment.principles.includes(x.principle)) }; });
  assert.deepEqual(data, { ids: 'c7-vote-1,c7-vote-2,c7-vote-3,c7-vote-4,c7-vote-5,c7-summary', lines: 'C7-01,C7-02,C7-03,C7-04,C7-05,C7-06,C7-07', expected: 'nnnan', starts: true, principles: true });
  ok('[VT-09 AU-10] Chapter 7 data: 5 statements + summary, lines C7-01 to C7-07, each feedback line opens with its expected answer, principles are from the nine');

  // statement 1, the instant it opens: the Narrator gives the instruction, the buttons wait
  const first = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c7-vote-1'); __course.state.data.m = i; __course.engine.go(i); const btn = document.querySelector('[data-v="a"]'); const dis = btn.getAttribute('aria-disabled'); btn.click(); const c = getComputedStyle(btn), nx = getComputedStyle(document.querySelector('[data-act="next"]'));
    return { look: [c.backgroundColor === nx.backgroundColor, c.color === nx.color, c.cursor].join(), dis, saved: __course.state.data.a['c7-vote-1'] || '', h1: document.querySelector('#main h1').textContent, eyebrow: document.querySelector('.t-vote .sf-eyebrow').textContent, status: document.getElementById('ftr-status').textContent, focus: document.activeElement.id, icons: document.querySelectorAll('.sf-vote__btn svg').length }; });
  assert.deepEqual(first, { look: 'true,true,not-allowed', dis: 'true', saved: '', h1: 'Statement 1 of 5: Your teammate is on leave and asks you to log in as them to approve an urgent order.', eyebrow: 'Statement 1 of 5', status: 'Listen, then vote.', focus: 'vt-t', icons: 0 });
  ok('[VT-01] statement 1 opens with the instruction: buttons wait, a click does nothing, focus is on the statement, no tick or cross on the buttons; they look like the locked Next');
  await idle(p);
  assert.equal(await status(p), 'Choose Acceptable or Not acceptable.'); assert.equal(await nextOpen(p), false);
  await p.waitForFunction(() => document.getElementById('live').textContent === 'Choose Acceptable or Not acceptable.'); assert.equal(await p.locator('.sf-subtitle').count() ? await p.locator('.sf-subtitle').isVisible() : false, false);
  assert.equal(await p.evaluate(() => { __course.engine.go(__course.engine.current); const b = document.querySelector('[data-v="a"]'); return [__course.state.data.a['c7-vote-1'], b.getAttribute('aria-disabled'), __course.audio.playing].join(); }), 'i,,false');
  ok('[VT-01 VT-02] the instruction is heard once: voting is announced as open, its subtitle is cleared, and coming back before voting does not replay it');
  assert.deepEqual((await state(p)).btns, ['Acceptable|false|false||', 'Not acceptable|false|false||']); ok('[VT-02 SH-04] after the instruction: both buttons open, Next locked with the reason');

  // a wrong vote
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });   // in fast mode the line ends before the live region is filled, so record what is sent to it
  await p.evaluate(() => { document.querySelector('[data-v="a"]').click(); document.querySelector('[data-v="n"]').click(); document.querySelector('.sf-feedback').__same = true; document.querySelector('.sf-vote__btn[data-state] svg').__same = true; });   // the second click must not change the vote
  let s = await state(p);
  assert.deepEqual(s.btns, ['Acceptable, your vote, not the expected answer|true|true|incorrect|', 'Not acceptable, the expected answer|true|false||']);
  assert.equal(s.head, 'Not quite.'); assert.equal(s.body, await p.evaluate(() => COURSE.built[7][0].vo.text)); assert.equal(s.principle, 'Principle: Protect access and company assets');
  assert.equal(await p.evaluate(() => __course.state.data.a['c7-vote-1']), 'a');
  assert.equal(await p.evaluate(() => __said[0]), 'Not quite. ' + await p.evaluate(() => COURSE.built[7][0].vo.text) + ' Principle: Protect access and company assets.');
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-act')), 'next'); assert.equal(await p.evaluate(() => document.querySelector('.sf-vote__btn[data-state] svg') !== null), true);
  ok('[VT-03 VT-04] wrong vote: marked "not the expected answer", cannot be changed, feedback is the VO line with its principle, read out once, focus moves to Next');
  assert.equal(await p.evaluate(() => __course.audio.playing && __course.state.data.m === COURSE.screens.findIndex(x => x.id === 'c7-vote-1')), true); assert.equal(await status(p), 'Listen to the feedback, then continue.');
  await idle(p); assert.equal(await nextOpen(p), true); ok('[VT-05] Next opens when the Narrator has finished the feedback');
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.sf-feedback').__same === true, document.querySelector('.sf-vote__btn[data-state] svg').__same === true]), [true, true]); ok('[VT-04] when the Narrator finishes, the feedback panel and the marked button are not drawn again (no flicker)');
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0);
  { const r = await p.evaluate(() => { document.querySelector('[data-act="replay"]').click(); return { playing: __course.audio.playing, saved: __course.state.data.a['c7-vote-1'], same: document.querySelector('.sf-feedback').__same === true, next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), sub: (document.querySelector('.sf-subtitle') || {}).textContent || '' }; });
    assert.equal(r.playing, true); assert.equal(r.saved, 'a'); assert.equal(r.same, true); assert.equal(r.next, true); assert.ok(r.sub.includes('Not acceptable'), r.sub);
    assert.deepEqual((await state(p)).btns, ['Acceptable, your vote, not the expected answer|true|true|incorrect|', 'Not acceptable, the expected answer|true|false||']); await idle(p);
    ok('[AU-05] Replay after a vote plays the feedback again and leaves the vote, the panel and Next as they are'); }

  // statement 2: no instruction, a right vote by keyboard
  await p.waitForTimeout(650); await p.click('[data-act="next"]');
  assert.equal(await p.evaluate(() => COURSE.screens[__course.engine.current].id), 'c7-vote-2'); assert.equal(await status(p), 'Choose Acceptable or Not acceptable.'); assert.equal(await p.evaluate(() => __course.audio.playing), false);
  await p.focus('[data-v="n"]'); await p.keyboard.press('Enter'); s = await state(p);
  assert.deepEqual(s.btns, ['Acceptable|true|false||', 'Not acceptable, your vote, the expected answer|true|true|correct|']); assert.equal(s.head, 'That’s right.'); await idle(p); assert.equal(await nextOpen(p), true);
  ok('[VT-06 VT-03] statement 2: no instruction, votes by keyboard, right vote marked "the expected answer"');

  // back to statement 1: the vote and feedback are still there, Next is open at once
  await p.click('[data-act="back"]'); s = await state(p);
  assert.equal(s.btns[0], 'Acceptable, your vote, not the expected answer|true|true|incorrect|'); assert.equal(s.head, 'Not quite.'); assert.equal(await nextOpen(p), true); assert.equal(await p.evaluate(() => __said.filter(t => t.startsWith('Not quite.')).length), 1);
  assert.equal(await p.evaluate(() => __course.audio.hasLines), true); ok('[VT-05] revisit: vote and feedback kept, Next open at once, the line can be replayed, nothing announced twice');
  await idle(p);

  // left during the feedback (vote saved, screen not finished): the feedback plays again before Next opens
  await p.evaluate(() => { const i = COURSE.screens.findIndex(x => x.id === 'c7-vote-4'); __course.state.data.a['c7-vote-4'] = 'a'; __course.state.data.m = i; __course.engine.go(i); });
  s = await state(p); assert.equal(s.head, 'That’s right.'); assert.equal(s.btns[0], 'Acceptable, your vote, the expected answer|true|true|correct|'); assert.equal(await nextOpen(p), false); await idle(p); assert.equal(await nextOpen(p), true);
  ok('[VT-05] statement 4 (Acceptable is expected): a vote saved before the feedback ended is shown, and Next waits for the feedback again');

  // unexpected saved data counts as no vote
  await p.evaluate(() => { const i = COURSE.screens.findIndex(x => x.id === 'c7-vote-5'); __course.state.data.a['c7-vote-5'] = 'x'; __course.state.data.m = i; __course.engine.go(i); });
  assert.deepEqual((await state(p)).btns, ['Acceptable|false|false||', 'Not acceptable|false|false||']); assert.equal((await state(p)).head, null); ok('[VT-07] unexpected saved data counts as no vote');
  await p.click('[data-v="n"]'); await idle(p); await p.waitForTimeout(650); await p.click('[data-act="next"]');

  // the summary
  const sm = await p.evaluate(() => ({ id: COURSE.screens[__course.engine.current].id, h1: document.querySelector('#main h1').textContent, text: document.querySelector('.sf-lesson__text').textContent === COURSE.built[7][5].vo[0].text, cls: document.querySelector('.t-summary').className.includes('sf-lesson--summary'), next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), focus: document.activeElement.id }));
  assert.deepEqual(sm, { id: 'c7-summary', h1: 'Chapter 7 in short', text: true, cls: true, next: false, focus: 'sm-t' });
  await idle(p); assert.equal(await nextOpen(p), true); assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0);
  await p.waitForTimeout(650); await p.click('[data-act="next"]'); assert.equal(await p.evaluate(() => __course.engine.chapterState(7)), 'done');
  ok('[VT-08] summary: C7-07 in full as a summary card, Next after the Narrator, then Chapter 7 is done');
  await p.close();

  // sizes: nothing scrolls after the longest feedback on a short window; on a phone the two votes stack and no label wraps
  p = await page({ width: 1280, height: 620 }); await go(p, 'c7-vote-1'); await idle(p); await p.click('[data-v="a"]');
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0);
  assert.equal(await p.evaluate(() => { const f = document.querySelector('.sf-feedback').getBoundingClientRect(), t = document.querySelector('.sf-subtitle').getBoundingClientRect(); return t.top >= f.bottom; }), true); ok('[LY-01] 1280 × 620: longest feedback and the subtitle fit without scrolling or overlap'); await p.close();
  p = await page({ width: 390, height: 780 }); await go(p, 'c7-vote-1'); await idle(p);
  const ph = await p.evaluate(() => { const [a, n] = [...document.querySelectorAll('.sf-vote__btn')].map(x => x.getBoundingClientRect()); return { stacked: n.top >= a.bottom, oneLine: a.height < 60 && n.height < 60, side: document.documentElement.scrollWidth <= innerWidth }; });
  assert.deepEqual(ph, { stacked: true, oneLine: true, side: true });
  await p.click('[data-v="a"]'); assert.equal(await p.evaluate(() => { const f = document.querySelector('.sf-feedback').getBoundingClientRect(), ft = document.querySelector('.sf-footer').getBoundingClientRect(); return f.top >= 0 && f.bottom <= ft.top; }), true);
  ok('[LY-03] 390 px: the votes stack with one-line labels, no sideways scroll, the feedback is in view above the footer'); await p.close();

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All vote tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
