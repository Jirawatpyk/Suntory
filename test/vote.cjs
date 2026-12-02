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
    starts: s.slice(0, 5).every(x => (x.expected === 'a' ? /^Acceptable[.,] / : /^Not acceptable\. /).test(x.vo.text)), principles: s.slice(0, 5).every(x => SF.assessment.principles.includes(x.principle)) }; });
  assert.deepEqual(data, { ids: 'c7-vote-1,c7-vote-2,c7-vote-3,c7-vote-4,c7-vote-5,c7-summary', lines: 'C7-01,C7-02,C7-03,C7-04,C7-05,C7-06,C7-07', expected: 'nnnan', starts: true, principles: true });
  ok('[VT-09 AU-10] Chapter 7 data: 5 statements + summary, lines C7-01 to C7-07, each feedback line opens with its expected answer, principles are from the nine');

  // statement 1, the instant it opens: the Narrator gives the instruction, the buttons wait
  const first = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c7-vote-1'); __course.state.data.m = i; __course.engine.go(i); const g = document.querySelector('.sf-vote'), btn = document.querySelector('[data-v="a"]'); btn.click();
    return { hidden: g.hidden, shown: getComputedStyle(g).display, box: btn.getBoundingClientRect().width, saved: __course.state.data.a['c7-vote-1'] || '', h1: document.querySelector('#main h1').textContent, eyebrow: document.querySelector('.t-vote .sf-eyebrow').textContent, status: document.getElementById('ftr-status').textContent, focus: document.activeElement.id,
      sub: (() => { const e = document.querySelector('.t-vote > .sf-subtitle'); return !!e && !e.hidden && e.textContent.includes('Everyday choices can protect the company'); })(),
      held: __course.audio.toggle() }; });   // Pause holds the instruction in the same step, so a 30 ms line cannot end before Tab is pressed (a loaded runner was past it)
  assert.deepEqual(first, { hidden: true, shown: 'none', box: 0, saved: '', h1: 'Statement 1 of 5: Your teammate is on leave and asks you to log in as them to approve an urgent order.', eyebrow: 'Statement 1 of 5', status: 'Listen, then vote.', focus: 'vt-t', sub: true, held: true });
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => !!document.activeElement.closest('.sf-vote')), false);
  await p.evaluate(() => __course.audio.toggle());   // the instruction carries on
  ok('[VT-01 AU-01] statement 1 opens with the instruction: the votes are not on the screen, cannot be pressed or reached with Tab, focus is on the statement, the instruction has its subtitle on the frame');
  await idle(p);
  assert.equal(await status(p), 'Choose Acceptable or Not acceptable.'); assert.equal(await nextOpen(p), false);
  assert.deepEqual(await p.evaluate(() => { const g = document.querySelector('.sf-vote'); return [g.hidden, g.classList.contains('is-arriving')]; }), [false, true]);
  await p.waitForFunction(() => document.getElementById('live').textContent === 'Choose Acceptable or Not acceptable.'); assert.equal(await p.locator('.sf-subtitle').count() ? await p.locator('.sf-subtitle').isVisible() : false, false);
  assert.equal(await p.evaluate(() => { __course.engine.go(__course.engine.current); const b = document.querySelector('[data-v="a"]'); return [__course.state.data.a['c7-vote-1'], b.getAttribute('aria-disabled'), __course.audio.playing].join(); }), 'i,,false');
  ok('[VT-01 VT-02] the instruction is heard once: voting is announced as open, its subtitle is cleared, and coming back before voting does not replay it');
  assert.deepEqual((await state(p)).btns, ['Acceptable|false|false||', 'Not acceptable|false|false||']);
  assert.deepEqual(await p.evaluate(() => { const g = document.querySelector('.sf-vote'); return [g.hidden, g.classList.contains('is-arriving'), g.querySelectorAll('svg').length, g.getBoundingClientRect().height > 40]; }), [false, false, 0, true]);   // on a return they are simply there
  ok('[VT-02 SH-04] after the instruction: both votes have arrived and are open, with no tick or cross, Next locked with the reason');
  assert.deepEqual(await p.evaluate(() => { const sc = COURSE.built[7].slice(0, 5), t = document.querySelector('.t-vote'), img = t.querySelector('.t-vote__pic img'), steps = [...t.querySelectorAll('.sf-steps > span')].map(l => l.className || '-').join();
    return { pics: new Set(sc.map(x => x.pic)).size, icons: sc.every(x => !!SF.ICONS[x.icon]) && new Set(sc.map(x => x.icon)).size, src: img.getAttribute('src').split('?')[0] === sc[0].pic, loaded: img.naturalWidth > 0, alt: img.getAttribute('alt'), hid: [t.querySelector('.t-vote__pic'), t.querySelector('.sf-statement__icon'), t.querySelector('.sf-steps')].every(e => e.getAttribute('aria-hidden') === 'true'), steps }; }),
    { pics: 5, icons: 5, src: true, loaded: true, alt: '', hid: true, steps: 'is-current,-,-,-,-' });
  ok('[VT-10] each statement has its own picture and icon, the picture loads, the steps mark statement 1 of 5, and all three are hidden from screen readers');

  // a wrong vote
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });   // in fast mode the line ends before the live region is filled, so record what is sent to it
  await p.evaluate(() => { document.querySelector('[data-v="a"]').click(); document.querySelector('[data-v="n"]').click(); document.querySelector('.sf-feedback').__same = true; document.querySelector('.sf-vote__btn[data-state] svg').__same = true;
    window.__after = { playing: __course.audio.playing, status: document.getElementById('ftr-status').textContent, at: __course.state.data.m === COURSE.screens.findIndex(x => x.id === 'c7-vote-1') }; });   // the second click must not change the vote; what follows the vote is read in the same step (in fast mode the line is over within a moment)
  let s = await state(p);
  assert.deepEqual(s.btns, ['Acceptable, your vote, not the expected answerYour vote|true|true|incorrect|', 'Not acceptable, the expected answer|true|false||']);
  assert.equal(s.head, 'Not quite.'); assert.equal(s.body, await p.evaluate(() => COURSE.built[7][0].vo.text)); assert.equal(s.principle, 'Principle: Protect access and company assets');
  assert.equal(await p.evaluate(() => __course.state.data.a['c7-vote-1']), 'a');
  assert.equal(await p.evaluate(() => __said[0]), 'Not quite. ' + await p.evaluate(() => COURSE.built[7][0].vo.text) + ' Principle: Protect access and company assets.');
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-act')), 'next'); assert.equal(await p.evaluate(() => document.querySelector('.sf-vote__btn[data-state] svg') !== null), true);
  /* the sign on a vote button is the Mark: a solid disc with a white tick or cross, 24 px, hidden from screen readers; no bare sign beside it */
  { const mk = await p.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(b => { const m = b.querySelector('.sf-mark'); if (!m) return 'none'; const c = getComputedStyle(m), r = m.getBoundingClientRect();
      return [m.className.split('--')[1], Math.round(r.width) + 'x' + Math.round(r.height), c.borderRadius !== '0px', c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== getComputedStyle(b).backgroundColor, c.color === 'rgb(255, 255, 255)', m.getAttribute('aria-hidden'), b.querySelectorAll('svg').length, b.querySelector('.sf-visually-hidden') ? 'words' : 'no words'].join(' '); }));
    /* in button order: Acceptable (the learner's wrong vote) has the cross, Not acceptable (the expected answer) the tick */
    assert.deepEqual(mk, ['incorrect 24x24 true true true true 1 words', 'correct 24x24 true true true true 1 words'], JSON.stringify(mk));
    /* "Your vote" is on the learner's button only, hidden from screen readers, and the label beside it stays on one line */
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(x => { const y = x.querySelector('.sf-vote__you'), l = x.querySelector('span:not(.sf-mark):not(.sf-badge)'); return (y ? y.textContent + '|' + y.getAttribute('aria-hidden') + '|' + (y.getBoundingClientRect().right <= x.getBoundingClientRect().right) : 'none') + '|' + (l.getBoundingClientRect().height < 30); })), ['Your vote|true|true|true', 'none|true']);
    /* a right vote: one Mark only, the tick, on the learner's vote; the other button has no sign at all */
    const q = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await q.goto(p.url().split('#')[0]); await q.click('#gate-go');
    await q.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c7-vote-1'); __course.state.data.m = i; __course.engine.go(i); }); await q.waitForFunction(() => !__course.audio.playing);
    await q.click('[data-v="n"]'); await q.waitForTimeout(150);
    assert.deepEqual(await q.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(x => [...x.querySelectorAll('.sf-mark')].map(m => m.className.split('--')[1]).join('+') + '/' + x.querySelectorAll('svg').length)), ['/0', 'correct/1']);
    for (const [w, h] of [[1280, 720], [1024, 700], [768, 1024], [640, 360], [390, 664], [320, 568]]) { await q.setViewportSize({ width: w, height: h }); await q.waitForTimeout(120);
      assert.deepEqual(await q.evaluate(() => { const x = document.querySelector('.sf-vote__btn[data-state]'), y = x.querySelector('.sf-vote__you').getBoundingClientRect(), r = x.getBoundingClientRect(), l = x.querySelector('span:not(.sf-mark):not(.sf-badge)').getBoundingClientRect(); return [y.right <= r.right - 4 && y.left >= l.right - 1, l.height < 30, document.documentElement.scrollWidth <= innerWidth]; }), [true, true, true], w + '×' + h + ': "Your vote" does not fit beside "Not acceptable"'); }
    await q.context().close(); ok('[CT-05] after a vote each marked button carries the Mark: a 24 px solid disc with a white sign, hidden from screen readers, one sign only, with its meaning in hidden words; the learner’s vote alone carries "Your vote", hidden from screen readers, beside a one-line label from 320 to 1280 px'); }
  assert.deepEqual(await p.evaluate(() => { const v = document.querySelector('.sf-vote').getBoundingClientRect(), f = document.querySelector('.sf-feedback').getBoundingClientRect(), sub = document.querySelector('.sf-subtitle'); return [__after.playing, f.top >= v.bottom, Math.round(f.left) === Math.round(v.left), !sub || sub.hidden]; }), [true, true, true, true]);
  ok('[VT-03 VT-04] wrong vote: marked "not the expected answer", cannot be changed, feedback is the VO line with its principle under the votes, read out once with no subtitle bar, focus moves to Next');
  assert.deepEqual(await p.evaluate(() => [__after.playing && __after.at, __after.status]), [true, 'Listen to the feedback, then continue.']);
  await idle(p); assert.equal(await nextOpen(p), true); ok('[VT-05] Next opens when the Narrator has finished the feedback');
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.sf-feedback').__same === true, document.querySelector('.sf-vote__btn[data-state] svg').__same === true]), [true, true]); ok('[VT-04] when the Narrator finishes, the feedback panel and the marked button are not drawn again (no flicker)');
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0);
  { const r = await p.evaluate(() => { document.querySelector('[data-act="replay"]').click(); return { playing: __course.audio.playing, saved: __course.state.data.a['c7-vote-1'], same: document.querySelector('.sf-feedback').__same === true, next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), sub: (() => { const e = document.querySelector('.sf-subtitle'); return !e || e.hidden; })() }; });
    assert.equal(r.playing, true); assert.equal(r.saved, 'a'); assert.equal(r.same, true); assert.equal(r.next, true); assert.equal(r.sub, true);
    assert.deepEqual((await state(p)).btns, ['Acceptable, your vote, not the expected answerYour vote|true|true|incorrect|', 'Not acceptable, the expected answer|true|false||']); await idle(p);
    ok('[AU-05 VT-04] Replay after a vote plays the feedback again with no subtitle bar and leaves the vote, the panel and Next as they are'); }

  // statement 2: no instruction, a right vote by keyboard
  await p.waitForTimeout(650); await p.click('[data-act="next"]');
  assert.equal(await p.evaluate(() => COURSE.screens[__course.engine.current].id), 'c7-vote-2'); assert.equal(await status(p), 'Choose Acceptable or Not acceptable.'); assert.equal(await p.evaluate(() => __course.audio.playing), false);
  await p.focus('[data-v="n"]'); await p.keyboard.press('Enter'); s = await state(p);
  assert.deepEqual(s.btns, ['Acceptable|true|false||', 'Not acceptable, your vote, the expected answerYour vote|true|true|correct|']); assert.equal(s.head, 'That’s right.'); await idle(p); assert.equal(await nextOpen(p), true);
  ok('[VT-06 VT-03] statement 2: no instruction, votes by keyboard, right vote marked "the expected answer"');

  // back to statement 1: the vote and feedback are still there, Next is open at once
  await p.click('[data-act="back"]'); s = await state(p);
  assert.equal(s.btns[0], 'Acceptable, your vote, not the expected answerYour vote|true|true|incorrect|'); assert.equal(s.head, 'Not quite.'); assert.equal(await nextOpen(p), true); assert.equal(await p.evaluate(() => __said.filter(t => t.startsWith('Not quite.')).length), 1);
  assert.equal(await p.evaluate(() => __course.audio.hasLines), true); ok('[VT-05] revisit: vote and feedback kept, Next open at once, the line can be replayed, nothing announced twice');
  await idle(p);

  // left during the feedback (vote saved, screen not finished): the feedback plays again before Next opens
  // read everything in the same step as opening the screen: in fast mode the feedback lasts 30 ms, less than a round trip on a loaded runner
  { const r = await p.evaluate(() => { const i = COURSE.screens.findIndex(x => x.id === 'c7-vote-4'); __course.state.data.a['c7-vote-4'] = 'a'; __course.state.data.m = i; __course.engine.go(i);
      return { head: document.querySelector('.sf-feedback__head').textContent.trim(), btn: document.querySelector('.sf-vote__btn').textContent.trim() + '|' + document.querySelector('.sf-vote__btn').getAttribute('data-state'), playing: __course.audio.playing, next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled') }; });
    assert.deepEqual(r, { head: 'That’s right.', btn: 'Acceptable, your vote, the expected answerYour vote|correct', playing: true, next: false }); }
  await idle(p); assert.equal(await nextOpen(p), true);
  ok('[VT-05] statement 4 (Acceptable is expected): a vote saved before the feedback ended is shown, and Next waits for the feedback again');

  // unexpected saved data counts as no vote
  await p.evaluate(() => { const i = COURSE.screens.findIndex(x => x.id === 'c7-vote-5'); __course.state.data.a['c7-vote-5'] = 'x'; __course.state.data.m = i; __course.engine.go(i); });
  assert.deepEqual((await state(p)).btns, ['Acceptable|false|false||', 'Not acceptable|false|false||']); assert.equal((await state(p)).head, null); ok('[VT-07] unexpected saved data counts as no vote');
  await p.click('[data-v="n"]'); await idle(p); await p.waitForTimeout(650);

  // the summary, opened and read in one step: its lines last 30 ms each, so a loaded runner could be past them between a click and a read
  const sm = await p.evaluate(() => { document.querySelector('[data-act="next"]').click(); const c = document.querySelector('.t-vote--summary .sf-statement'), l = document.querySelector('.sf-recap'), sub = document.querySelector('.sf-subtitle');
    return { id: COURSE.screens[__course.engine.current].id, h1: document.querySelector('#main h1').textContent, text: c.querySelector('.sf-statement__text').textContent + ' ' + c.querySelector('.sf-statement__rest').textContent === COURSE.built[7][5].vo[0].text, head: c.querySelector('.sf-statement__text').textContent,
      next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), focus: document.activeElement.id, list: l.hidden && getComputedStyle(l).display === 'none', playing: __course.audio.playing, sub: !sub || sub.hidden }; });
  assert.deepEqual(sm, { id: 'c7-summary', h1: 'Chapter 7 in short', text: true, head: 'Fraud prevention starts with everyday decisions.', next: false, focus: 'sm-t', list: true, playing: true, sub: true });
  await idle(p); assert.equal(await nextOpen(p), true); assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0);
  const rc = await p.evaluate(() => { const l = document.querySelector('.sf-recap'), sc = COURSE.built[7].slice(0, 5), li = [...l.children];
    return { shown: !l.hidden && l.classList.contains('is-arriving'), n: li.length, text: li.every((x, i) => x.querySelector('.sf-recap__text').textContent === sc[i].statement), answers: li.map(x => x.querySelector('.sf-recap__answer').textContent.trim()).join('|'),
      pics: li.every((x, i) => { const im = x.querySelector('.sf-recap__pic img'); return im.getAttribute('src').split('?')[0] === sc[i].pic && im.naturalWidth > 0 && x.querySelector('.sf-recap__pic').getAttribute('aria-hidden') === 'true'; }), count: /\d+ (of|out of) \d+|score|correct/i.test(document.querySelector('#main').textContent),
      fits: li.every(x => { const r = x.getBoundingClientRect(), m = document.querySelector('.t-vote').getBoundingClientRect(); return r.top >= m.top && r.bottom <= m.bottom; }) }; });
  assert.deepEqual(rc, { shown: true, n: 5, text: true, answers: 'Not acceptable|Not acceptable|Not acceptable|Acceptable|Not acceptable', pics: true, count: false, fits: true });
  await p.waitForTimeout(650); await p.click('[data-act="next"]'); assert.equal(await p.evaluate(() => __course.engine.chapterState(7)), 'done');
  await p.click('[data-act="back"]'); assert.deepEqual(await p.evaluate(() => [COURSE.screens[__course.engine.current].id, document.querySelector('.sf-recap').hidden, !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')]), ['c7-summary', false, true]); await idle(p);
  ok('[VT-08 AU-01] summary: C7-07 in full with its first sentence as the heading and no subtitle bar; the five statements with their answers arrive when the Narrator has finished and are there at once on a return; nothing is counted; then Chapter 7 is done');
  await p.close();

  { const q = await page({ width: 390, height: 664 }); const fs = []; for (const id of ['c7-vote-3', 'c7-vote-4']) { await go(q, id); await idle(q); fs.push(await q.evaluate(() => getComputedStyle(document.getElementById('vt-t')).fontSize)); } assert.deepEqual(fs, ['18px', '16px'], 'on a phone the long statement is not smaller than the others: ' + fs);
    assert.ok(await q.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].pop().getBoundingClientRect().bottom <= document.getElementById('ftr').getBoundingClientRect().top), 'statement 4: a vote is under the footer at 390×664'); await q.close(); }
  // sizes: nothing scrolls after the longest feedback on a short window; on a phone the two votes stack and no label wraps
  for (const hh of [720, 620]) { p = await page({ width: 1280, height: hh }); await go(p, 'c7-vote-4'); await idle(p); await p.click('[data-v="a"]'); assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0, 'statement 4 scrolls at 1280×' + hh); if (hh === 720) { assert.deepEqual(await p.evaluate(() => { const t = document.getElementById('vt-t'); return [t.classList.contains('is-long'), getComputedStyle(t).fontSize]; }), [true, '22px']); await p.close(); } }
  assert.equal(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0);
  assert.equal(await p.evaluate(() => { const f = document.querySelector('.sf-feedback').getBoundingClientRect(), t = document.querySelector('.t-vote').getBoundingClientRect(), pc = document.querySelector('.t-vote__pic').getBoundingClientRect(); return f.bottom <= t.bottom && f.right <= pc.left; }), true);
  await go(p, 'c7-summary'); await idle(p); assert.equal(await p.evaluate(() => { const m = document.querySelector('.t-vote').getBoundingClientRect(); return document.documentElement.scrollHeight - innerHeight === 0 && [...document.querySelectorAll('.sf-recap li, .sf-statement')].every(x => { const r = x.getBoundingClientRect(); return r.top >= m.top && r.bottom <= m.bottom; }); }), true);
  assert.deepEqual(await p.evaluate(() => COURSE.built[7].slice(0, 5).map(x => x.statement.length > 120)), [false, false, false, true, false]); ok('[VT-02 LY-01] statement 4 (more than 120 characters) takes the smaller heading and does not scroll at 1280 × 720; 1280 × 620: the longest feedback stays inside the frame and clear of the picture, and the summary with its list fits, without scrolling'); await p.close();
  p = await page({ width: 390, height: 780 }); await go(p, 'c7-vote-1'); await idle(p);
  const ph = await p.evaluate(() => { const [a, n] = [...document.querySelectorAll('.sf-vote__btn')].map(x => x.getBoundingClientRect()); return { stacked: n.top >= a.bottom, oneLine: a.height < 60 && n.height < 60, side: document.documentElement.scrollWidth <= innerWidth }; });
  assert.deepEqual(ph, { stacked: true, oneLine: true, side: true });
  assert.deepEqual(await p.evaluate(() => { const pc = document.querySelector('.t-vote__pic').getBoundingClientRect(), c = document.querySelector('.sf-statement').getBoundingClientRect(); return [pc.height > 100 && pc.height < 160, c.top < pc.bottom && c.top > pc.top, pc.width > 340]; }), [true, true, true]);
  await p.click('[data-v="a"]'); await p.waitForFunction(() => { const f = document.querySelector('.sf-feedback').getBoundingClientRect(), ft = document.querySelector('.sf-footer').getBoundingClientRect(); return f.top >= 0 && f.bottom <= ft.top; }, null, { timeout: 3000 });   // the page scrolls the panel into view
  ok('[LY-03] 390 px: the votes stack with one-line labels, no sideways scroll, the feedback is in view above the footer'); await p.close();

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All vote tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
