// T11 Vote and the chapter summary, with the Chapter 7 screens (vote.js, summary.js; spec VT-01 to VT-12; board "Chapter 7", approved 5 Dec 2026).
// Moved from test/vote.cjs with the rebuild (.claude/rules/tests.md, step 2): its checks and rule IDs are kept, and the board's changes added.
'use strict';
const { test, expect } = require('@playwright/test');
const assert = require('assert');
const { SIZES, courseUrl, newPage, watch } = require('./helpers.cjs');

/* a page of its own (as the older file made them), past the start gate; errors collected */
async function open(browser, errors, o = {}) {
  const p = watch(await newPage(browser, { viewport: o.size || SIZES.desktop, reducedMotion: o.motion || 'reduce' }), errors);
  await p.goto(courseUrl(o.query === undefined ? 'fast=1' : o.query)); await p.click('#gate-go'); return p;
}
const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); if (i < 0) throw new Error('no screen ' + id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
const idle = p => p.waitForFunction(() => !__course.audio.playing);
const nextOpen = p => p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
const status = p => p.textContent('#ftr-status');
const state = p => p.evaluate(() => { const bs = [...document.querySelectorAll('.sf-vote__btn')], f = document.querySelector('.sf-feedback');
  return { btns: bs.map(x => [x.textContent.trim(), x.disabled, x.getAttribute('aria-pressed'), x.getAttribute('data-state') || '', x.getAttribute('aria-disabled') || ''].join('|')),
    head: f ? f.querySelector('.sf-feedback__head').textContent.trim() : null, body: f ? f.querySelector('.sf-feedback__body').textContent : null, principle: f ? f.querySelector('.sf-feedback__principle').textContent : null }; });
const steps = p => p.evaluate(() => [...document.querySelectorAll('.t-vote__step')].map(l => (l.className.replace('t-vote__step', '').trim() || '-') + (l.querySelector('svg') ? '+tick' : '')).join());

test('Chapter 7 data: five statements and the summary, lines C7-01 to C7-07; each feedback line opens with its expected answer; principles from the nine; the summary parts are the line, word for word @VT-09 @AU-10 @VT-08', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  const data = await p.evaluate(() => { const s = COURSE.built[7]; return { ids: s.map(x => x.id).join(), lines: [].concat(s[0].intro, s.slice(0, 5).map(x => x.vo), s[5].vo).map(l => l.id).join(), expected: s.slice(0, 5).map(x => x.expected).join(''),
    starts: s.slice(0, 5).every(x => (x.expected === 'a' ? /^Acceptable[.,] / : /^Not acceptable\. /).test(x.vo.text)), principles: s.slice(0, 5).every(x => SF.assessment.principles.includes(x.principle)),
    parts: s[5].parts.map(x => x.text).join(' ') === s[5].vo[0].text, links: s[5].parts.flatMap(x => x.links).sort().join() }; });
  expect(data).toEqual({ ids: 'c7-vote-1,c7-vote-2,c7-vote-3,c7-vote-4,c7-vote-5,c7-summary', lines: 'C7-01,C7-02,C7-03,C7-04,C7-05,C7-06,C7-07', expected: 'nnnan', starts: true, principles: true, parts: true, links: '1,2,3,4,5' });
  expect(errors).toEqual([]); await p.close();
});

test('a walk through the five statements and the summary: the instruction first, the votes, the marks and tags, the record, the feedback, Next, Replay, a return, the keyboard, saved data that is not a vote @VT-01 @AU-01 @VT-02 @SH-04 @VT-10 @VT-11 @VT-03 @VT-04 @CT-05 @VT-05 @AU-05 @VT-06 @VT-07 @SH-18', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  // statement 1, the instant it opens: the Narrator gives the instruction, the buttons wait
  const first = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c7-vote-1'); __course.state.data.m = i; __course.engine.go(i); const g = document.querySelector('.sf-vote'), btn = document.querySelector('[data-v="a"]'); btn.click();
    return { hidden: g.hidden, shown: getComputedStyle(g).display, box: btn.getBoundingClientRect().width, saved: __course.state.data.a['c7-vote-1'] || '', h1: document.querySelector('#main h1').textContent, eyebrow: document.querySelector('.t-vote .sf-eyebrow').textContent, status: document.getElementById('ftr-status').textContent, focus: document.activeElement.id,
      sub: (() => { const e = document.querySelector('.t-vote > .sf-subtitle'); if (!e || e.hidden || !e.textContent.includes('Everyday choices can protect the company')) return false; const r = e.getBoundingClientRect(), pc = document.querySelector('.t-vote__pic').getBoundingClientRect(); return r.left >= pc.left && r.right <= pc.right && r.bottom <= pc.bottom; })(),
      held: __course.audio.toggle() }; });   // Pause holds the instruction in the same step, so a 30 ms line cannot end before Tab is pressed
  expect(first).toEqual({ hidden: true, shown: 'none', box: 0, saved: '', h1: 'Statement 1 of 5: Your teammate is on leave and asks you to log in as them to approve an urgent order.', eyebrow: 'Statement 1 of 5', status: 'Listen, then vote.', focus: 'vt-t', sub: true, held: true });
  await p.keyboard.press('Tab'); expect(await p.evaluate(() => !!document.activeElement.closest('.sf-vote'))).toBe(false);
  await p.evaluate(() => __course.audio.toggle());   // the instruction carries on
  await idle(p);
  expect(await status(p)).toBe('Choose Acceptable or Not acceptable.'); expect(await nextOpen(p)).toBe(false);
  expect(await p.evaluate(() => { const g = document.querySelector('.sf-vote'); return [g.hidden, g.classList.contains('is-arriving')]; })).toEqual([false, true]);
  await p.waitForFunction(() => document.getElementById('live').textContent === 'Choose Acceptable or Not acceptable.');
  expect(await p.locator('.sf-subtitle').count() ? await p.locator('.sf-subtitle').isVisible() : false).toBe(false);
  expect(await p.evaluate(() => { __course.engine.go(__course.engine.current); const b = document.querySelector('[data-v="a"]'); return [__course.state.data.a['c7-vote-1'], b.getAttribute('aria-disabled'), __course.audio.playing].join(); })).toBe('i,,false');
  // VT-01 VT-02: the instruction is heard once; voting is announced, its subtitle cleared; a return before voting does not replay it
  expect((await state(p)).btns).toEqual(['Acceptable|false|false||', 'Not acceptable|false|false||']);
  expect(await p.evaluate(() => { const g = document.querySelector('.sf-vote'); return [g.hidden, g.classList.contains('is-arriving'), g.querySelectorAll('svg').length, g.getBoundingClientRect().height > 40]; })).toEqual([false, false, 0, true]);
  // VT-10: own picture and icon, decoration; VT-11: the record, statement 1 current, nothing voted yet
  expect(await p.evaluate(() => { const sc = COURSE.built[7].slice(0, 5), t = document.querySelector('.t-vote'), img = t.querySelector('.t-vote__pic .t-vote__far');
    return { pics: new Set(sc.map(x => x.pic)).size, icons: sc.every(x => !!SF.ICONS[x.icon]) && new Set(sc.map(x => x.icon)).size, src: img.getAttribute('src').split('?')[0] === sc[0].layers.far, loaded: img.naturalWidth > 0, alt: img.getAttribute('alt'),
      hid: [t.querySelector('.t-vote__pic'), t.querySelector('.sf-statement__icon'), t.querySelector('.t-vote__steps')].every(e => e.getAttribute('aria-hidden') === 'true') }; }))
    .toEqual({ pics: 5, icons: 5, src: true, loaded: true, alt: '', hid: true });
  expect(await steps(p)).toBe('is-current,-,-,-,-');

  // a wrong vote (the beat is 0 in the fast mode: the feedback follows at once)
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });   // in fast mode the line ends before the live region is filled: record what is sent to it
  await p.evaluate(() => { document.querySelector('[data-v="a"]').click(); document.querySelector('[data-v="n"]').click(); document.querySelector('.sf-feedback').__same = true; document.querySelector('.sf-vote__btn[data-state] svg').__same = true;
    window.__after = { playing: __course.audio.playing, status: document.getElementById('ftr-status').textContent, at: __course.state.data.m === COURSE.screens.findIndex(x => x.id === 'c7-vote-1') }; });   // the second click must not change the vote
  let s = await state(p);
  expect(s.btns).toEqual(['Acceptable, your vote, not the expected answerYour vote|true|true|incorrect|', 'Not acceptable, the expected answerExpected|true|false||']);
  expect(s.head).toBe('Not quite.'); expect(s.body).toBe(await p.evaluate(() => COURSE.built[7][0].vo.text)); expect(s.principle).toBe('Principle: Protect access and company assets');
  expect(await p.evaluate(() => __course.state.data.a['c7-vote-1'])).toBe('a');
  expect(await p.evaluate(() => __said[0])).toBe('Acceptable, your vote, not the expected answer.');   // what the press did, said first (SH-45)
  expect(await p.evaluate(() => __said[1])).toBe('Not quite. ' + await p.evaluate(() => COURSE.built[7][0].vo.text) + ' Principle: Protect access and company assets.');
  expect(await p.evaluate(() => document.activeElement.getAttribute('data-act'))).toBe('next');
  expect(await steps(p)).toBe('is-current is-off,-,-,-,-');   // VT-11: an open ring, no cross
  /* CT-05: the sign on a vote button is the Mark, 24 px, hidden from screen readers, its meaning in hidden words */
  const mk = await p.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(b => { const m = b.querySelector('.sf-mark'); if (!m) return 'none'; const c = getComputedStyle(m), r = m.getBoundingClientRect();
    return [m.className.split('--')[1], Math.round(r.width) + 'x' + Math.round(r.height), c.borderRadius !== '0px', c.color === 'rgb(255, 255, 255)', m.getAttribute('aria-hidden'), b.querySelectorAll('svg').length, b.querySelector('.sf-visually-hidden') ? 'words' : 'no words'].join(' '); }));
  expect(mk).toEqual(['incorrect 24x24 true true true 1 words', 'correct 24x24 true true true 1 words']);
  /* VT-03: "Your vote" on the learner's button, "Expected" on the other, both hidden from screen readers */
  expect(await p.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(x => { const y = x.querySelector('.sf-vote__you'); return y ? y.textContent + '|' + y.getAttribute('aria-hidden') : 'none'; }))).toEqual(['Your vote|true', 'Expected|true']);
  expect(await p.evaluate(() => { const v = document.querySelector('.sf-vote').getBoundingClientRect(), f = document.querySelector('.sf-feedback').getBoundingClientRect(), sub = document.querySelector('.sf-subtitle'); return [__after.playing, f.top >= v.bottom, Math.round(f.left) === Math.round(v.left), !sub || sub.hidden]; })).toEqual([true, true, true, true]);
  expect(await p.evaluate(() => [__after.playing && __after.at, __after.status])).toEqual([true, 'Listen to the feedback, then continue.']);
  expect(await p.evaluate(() => [document.querySelector('.t-vote').classList.contains('is-voted'), getComputedStyle(document.getElementById('vt-t')).fontSize])).toEqual([true, '18px']);   // VT-04: the statement steps down
  await idle(p); expect(await nextOpen(p)).toBe(true);   // VT-05
  expect(await p.evaluate(() => [document.querySelector('.sf-feedback').__same === true, document.querySelector('.sf-vote__btn[data-state] svg').__same === true])).toEqual([true, true]);   // VT-04: not drawn again
  expect(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0);
  { const r = await p.evaluate(() => { document.querySelector('[data-act="replay"]').click(); return { playing: __course.audio.playing, saved: __course.state.data.a['c7-vote-1'], same: document.querySelector('.sf-feedback').__same === true, next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'), sub: (() => { const e = document.querySelector('.sf-subtitle'); return !e || e.hidden; })() }; });
    expect(r).toEqual({ playing: true, saved: 'a', same: true, next: true, sub: true });   // AU-05 VT-04
    expect((await state(p)).btns[0]).toBe('Acceptable, your vote, not the expected answerYour vote|true|true|incorrect|'); await idle(p); }

  // statement 2: no instruction, a right vote by keyboard; the record shows statement 1's ring
  await p.waitForTimeout(650); await p.click('[data-act="next"]');
  expect(await p.evaluate(() => COURSE.screens[__course.engine.current].id)).toBe('c7-vote-2'); expect(await status(p)).toBe('Choose Acceptable or Not acceptable.'); expect(await p.evaluate(() => __course.audio.playing)).toBe(false);
  expect(await steps(p)).toBe('is-off,is-current,-,-,-');
  await p.focus('[data-v="n"]'); await p.keyboard.press('Enter'); s = await state(p);
  expect(s.btns).toEqual(['Acceptable|true|false||', 'Not acceptable, your vote, the expected answerYour vote|true|true|correct|']); expect(s.head).toBe('That’s right.');
  expect(await steps(p)).toBe('is-off,is-current is-ok+tick,-,-,-');   // VT-11: a tick where the vote matched
  expect(await p.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(b => [...b.querySelectorAll('.sf-mark')].map(m => m.className.split('--')[1]).join('+') + '/' + b.querySelectorAll('svg').length))).toEqual(['/0', 'correct/1']);   // a right vote: one Mark only
  await idle(p); expect(await nextOpen(p)).toBe(true);

  // back to statement 1: the vote and feedback are still there, Next is open at once, nothing announced twice
  await p.click('[data-act="back"]'); s = await state(p);
  expect(s.btns[0]).toBe('Acceptable, your vote, not the expected answerYour vote|true|true|incorrect|'); expect(s.head).toBe('Not quite.'); expect(await nextOpen(p)).toBe(true);
  expect(await p.evaluate(() => __said.filter(t => t.startsWith('Not quite.')).length)).toBe(1); expect(await p.evaluate(() => __course.audio.hasLines)).toBe(true);
  await idle(p);

  // left during the feedback (vote saved, screen not finished): the feedback plays again before Next opens; read in the opening step (30 ms lines)
  { const r = await p.evaluate(() => { const i = COURSE.screens.findIndex(x => x.id === 'c7-vote-4'); __course.state.data.a['c7-vote-4'] = 'a'; __course.state.data.m = i; __course.engine.go(i);
      return { head: document.querySelector('.sf-feedback__head').textContent.trim(), btn: document.querySelector('.sf-vote__btn').textContent.trim() + '|' + document.querySelector('.sf-vote__btn').getAttribute('data-state'), playing: __course.audio.playing, next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled') }; });
    expect(r).toEqual({ head: 'That’s right.', btn: 'Acceptable, your vote, the expected answerYour vote|correct', playing: true, next: false }); }
  await idle(p); expect(await nextOpen(p)).toBe(true);

  // unexpected saved data counts as no vote (VT-07)
  await p.evaluate(() => { const i = COURSE.screens.findIndex(x => x.id === 'c7-vote-5'); __course.state.data.a['c7-vote-5'] = 'x'; __course.state.data.m = i; __course.engine.go(i); });
  expect((await state(p)).btns).toEqual(['Acceptable|false|false||', 'Not acceptable|false|false||']); expect((await state(p)).head).toBe(null);
  expect(await steps(p)).toBe('is-off,is-ok+tick,-,is-ok+tick,is-current');   // statement 3 was never voted on: a plain step
  expect(errors).toEqual([]); await p.close();
});

test('the summary: C7-07 as its phrases, each arriving and lit while it is spoken, the linked statements with the learner’s marks (a tick, an open ring, or none), no subtitle bar; at once on a return; nothing counted; then the chapter is done @VT-08 @AU-01 @VT-11 @SH-18', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  await p.evaluate(() => Object.assign(__course.state.data.a, { 'c7-vote-1': 'a', 'c7-vote-2': 'n', 'c7-vote-4': 'a', 'c7-vote-5': 'n' }));   // 1 did not match, 2, 4 and 5 did, 3 not voted
  await p.evaluate(() => { const A = __course.audio; A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });   // the narration held: the hooks are called as it would
  await go(p, 'c7-summary');
  const seen = () => p.evaluate(() => [...document.querySelectorAll('.t-vote__part')].map(x => (getComputedStyle(x).visibility === 'visible' ? 'on' : 'off') + (x.classList.contains('is-said') ? '*' : '')).join());
  const r0 = await p.evaluate(() => ({ h1: document.querySelector('#main h1').textContent, focus: document.activeElement.id, next: !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'),
    words: [...document.querySelectorAll('.t-vote__phrase')].map(x => x.textContent).join(' ') === COURSE.built[7][5].vo[0].text, sub: (() => { const e = document.querySelector('.sf-subtitle'); return !e || e.hidden; })() }));
  expect(r0).toEqual({ h1: 'Chapter 7 in short', focus: 'sm-t', next: false, words: true, sub: true });
  expect(await seen(p)).toBe('off,off,off,off,off');
  await p.evaluate(() => __n.o.onLine(__n.lines[0], 0)); expect(await seen(p)).toBe('on*,off,off,off,off');
  const at = await p.evaluate(() => SF.words.startOf('record transactions accurately,', COURSE.built[7][5].vo[0].text));
  await p.evaluate(f => __n.o.onProgress(__n.lines[0], 0, f + 0.01), at); await p.waitForTimeout(100);
  expect(await seen(p)).toBe('on,on,on*,off,off');
  /* the chips: the statements the data links to each phrase, with the learner's marks */
  const chips = await p.evaluate(() => [...document.querySelectorAll('.t-vote__part')].map(x => [...x.querySelectorAll('.t-vote__chip')].map(c => c.querySelector('.t-vote__chip-name').firstChild.textContent + ':' + (c.querySelector('.sf-mark--correct') ? 'tick' : c.querySelector('.t-vote__off') ? 'ring' : 'none') + ':' + (c.querySelector(':scope > .sf-visually-hidden') ? c.querySelector(':scope > .sf-visually-hidden').textContent : '') + ':' + (c.querySelector('.t-vote__chip-pic img').naturalWidth > 0)).join('|')));
  expect(chips).toEqual(['', 'Statement 1:ring:, your vote did not match:true|Statement 3:none::true', 'Statement 2:tick:, your vote matched:true', 'Statement 5:tick:, your vote matched:true', 'Statement 4:tick:, your vote matched:true']);
  expect(await p.evaluate(() => [...document.querySelectorAll('.t-vote__chip-name')].every(x => { const n = +x.firstChild.textContent.replace(/\D/g, ''); const st = COURSE.built[7][n - 1].statement, voted = !!x.parentElement.querySelector('.sf-mark, .t-vote__off'); return x.querySelector('.sf-visually-hidden').textContent === ': ' + (voted ? st.replace(/\.$/, '') : st); }))).toBe(true);   // each chip names its statement for screen readers
  expect(await p.evaluate(() => /\d+ (of|out of) \d+|score|correct/i.test(document.querySelector('#main').textContent.replace(/your vote (did not match|matched)/g, '')))).toBe(false);   // nothing counted
  await p.evaluate(() => { __course.audio.play = __course.audio.__play; const cb = __n.o.onEnd; __n.o.onEnd = null; cb(); });   // the line ends
  expect(await seen(p)).toBe('on,on,on,on,on'); expect(await nextOpen(p)).toBe(true);
  expect(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0);
  await p.waitForTimeout(650); await p.click('[data-act="next"]'); expect(await p.evaluate(() => __course.engine.chapterState(7))).toBe('done');
  await p.click('[data-act="back"]');   // a return: everything at once, Next open
  expect(await p.evaluate(() => [COURSE.screens[__course.engine.current].id, [...document.querySelectorAll('.t-vote__part')].every(x => getComputedStyle(x).visibility === 'visible'), !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')])).toEqual(['c7-summary', true, true]);
  await idle(p); expect(errors).toEqual([]); await p.close();
});

test('the tags "Your vote" and "Expected": on a tablet and a desktop on the button’s top edge, inside the screen, the label on one line; on a phone inside the button; no sideways scroll, 320 to 1280 px @VT-03 @CT-05 @LY-03', async ({ browser }) => {
  const errors = [], p = await open(browser, errors);
  await go(p, 'c7-vote-4'); await idle(p); await p.click('[data-v="n"]'); await idle(p);   // a vote that does not match: both tags
  let n = 0;
  for (const [w, h] of [[1280, 720], [1280, 620], [1024, 700], [768, 1024], [640, 360], [390, 664], [320, 568]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150);
    const r = await p.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(x => { const y = x.querySelector('.sf-vote__you').getBoundingClientRect(), b = x.getBoundingClientRect(), l = x.querySelector('span:not(.sf-mark):not(.sf-badge)').getBoundingClientRect();
      return { edge: y.top < b.top && y.bottom > b.top, inside: y.top >= b.top && y.bottom <= b.bottom, right: y.right <= b.right - 4, onScreen: y.left >= 0 && y.right <= innerWidth, oneLine: l.height < 30, clear: !(y.left < l.right && y.right > l.left && y.top < l.bottom && y.bottom > l.top) }; }));
    const side = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    for (const t of r) { assert.ok(w >= 768 ? t.edge : t.inside, w + '×' + h + ' ' + JSON.stringify(t)); assert.ok(t.right && t.onScreen && t.oneLine && t.clear, w + '×' + h + ' ' + JSON.stringify(t)); n++; }
    assert.ok(side, w + '×' + h + ': sideways scroll'); }
  expect(n).toBe(14); expect(errors).toEqual([]); await p.close();
});

test('sizes: statement 4 takes the smaller heading; the longest feedback fits without scrolling at 1280 × 720, 1280 × 620 and 1024 × 700, beside the picture; on a phone the votes stack with one-line labels and the feedback comes into view @VT-02 @LY-01 @LY-03 @SH-18', async ({ browser }) => {
  test.setTimeout(120000);   // six pages of their own, each past the start gate: a loaded WebKit runner needs more than the default 30 s
  const errors = [];
  { const q = await open(browser, errors, { size: SIZES.phone }); const fs = []; for (const id of ['c7-vote-3', 'c7-vote-4']) { await go(q, id); await idle(q); fs.push(await q.evaluate(() => getComputedStyle(document.getElementById('vt-t')).fontSize)); }
    expect(fs).toEqual(['18px', '16px']);
    expect(await q.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].pop().getBoundingClientRect().bottom <= document.getElementById('ftr').getBoundingClientRect().top)).toBe(true); await q.close(); }
  for (const [w, h] of [[1280, 720], [1280, 620], [1024, 700]]) { const p = await open(browser, errors, { size: { width: w, height: h } }); await go(p, 'c7-vote-4'); await idle(p);
    if (h === 720) expect(await p.evaluate(() => { const t = document.getElementById('vt-t'); return [t.classList.contains('is-long'), getComputedStyle(t).fontSize]; })).toEqual([true, '22px']);
    await p.click('[data-v="a"]'); await idle(p);
    expect(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 'statement 4 scrolls at ' + w + '×' + h).toBe(0);
    expect(await p.evaluate(() => { const f = document.querySelector('.sf-feedback').getBoundingClientRect(), t = document.querySelector('.t-vote').getBoundingClientRect(), pc = document.querySelector('.t-vote__pic').getBoundingClientRect(); return f.bottom <= t.bottom + 1 && f.left >= pc.right; })).toBe(true);
    await go(p, 'c7-summary'); await idle(p); expect(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 'the summary scrolls at ' + w + '×' + h).toBe(0); await p.close(); }
  expect(await (async () => { const p = await open(browser, errors); const r = await p.evaluate(() => COURSE.built[7].slice(0, 5).map(x => x.statement.length > 120)); await p.close(); return r; })()).toEqual([false, false, false, true, false]);
  const p = await open(browser, errors, { size: { width: 390, height: 780 } }); await go(p, 'c7-vote-1'); await idle(p);
  expect(await p.evaluate(() => { const [a, n] = [...document.querySelectorAll('.sf-vote__btn')].map(x => x.getBoundingClientRect()); return { stacked: n.top >= a.bottom, oneLine: a.height < 60 && n.height < 60, side: document.documentElement.scrollWidth <= innerWidth }; })).toEqual({ stacked: true, oneLine: true, side: true });
  expect(await p.evaluate(() => { const pc = document.querySelector('.t-vote__pic').getBoundingClientRect(), c = document.querySelector('.sf-statement').getBoundingClientRect(); return [pc.height > 100 && pc.height < 170, c.top < pc.bottom && c.top > pc.top, pc.width > 340]; })).toEqual([true, true, true]);
  await p.click('[data-v="a"]'); await p.waitForFunction(() => { const f = document.querySelector('.sf-feedback'); if (!f) return false; const r = f.getBoundingClientRect(), ft = document.querySelector('.sf-footer').getBoundingClientRect(); return r.top >= 0 && r.bottom <= ft.top; }, null, { timeout: 3000 });
  expect(errors).toEqual([]); await p.close();
});

test.describe('with motion on, at real timing', () => {
  test('the beat: the vote is marked at once, the feedback and its line wait 0.9 s; nothing to replay meanwhile; Pause holds the beat; a screen left during it plays the feedback on return @VT-04 @AU-07 @SH-18', async ({ browser }) => {
    const errors = [], p = watch(await newPage(browser, { viewport: SIZES.desktop, reducedMotion: 'no-preference' }), errors);
    await p.clock.install();   // the beat on the page's own clock: a slow runner's timing does not decide the test (CI WebKit, --cpus=2)
    /* and the lines on the word clock: a recording plays in real time, which the page's held clock does not move, so whether a line had ended depended on the machine */
    await p.addInitScript(() => { Object.defineProperty(window, 'COURSE_AUDIO', { get: () => ['music-calm', 'music-tension'], set: () => {} }); });
    await p.goto(courseUrl('')); await p.click('#gate-go');
    await p.clock.pauseAt(await p.evaluate(() => Date.now() + 1000));   // and the clock held: installed, it still runs with real time, so a loaded runner's own seconds leaked into the beat
    const fb = () => p.evaluate(() => [!!document.querySelector('.t-vote__fb .sf-feedback'), __course.audio.playing]);
    // statement 1 first (a fresh learner): the same screen drawn again within the beat (a quick Back and Next): its feedback plays once, not twice
    await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });
    await go(p, 'c7-vote-1'); await p.clock.runFor(30000);
    expect(await p.evaluate(() => document.querySelector('[data-act="replay"]').getAttribute('aria-disabled'))).toBe(null);   // after the instruction it can be replayed
    await p.click('[data-v="n"]');
    expect(await p.evaluate(() => document.querySelector('[data-act="replay"]').getAttribute('aria-disabled'))).toBe('true');   // statement 1: the instruction is not there to replay during the beat
    await go(p, 'c7-vote-1'); await p.clock.runFor(1200);
    expect(await p.evaluate(() => __said.filter(t => t.startsWith('That’s right.')).length)).toBe(0);   // the return replays it quietly; the old beat stays silent
    await go(p, 'c7-vote-2'); await p.clock.runFor(1500);
    await p.click('[data-v="n"]');
    expect(await p.evaluate(() => ({ mark: !!document.querySelector('.sf-vote__btn[data-state] .sf-mark'), saved: __course.state.data.a['c7-vote-2'], replay: document.querySelector('[data-act="replay"]').getAttribute('aria-disabled') }))).toEqual({ mark: true, saved: 'n', replay: 'true' });
    expect(await fb()).toEqual([false, false]);
    await p.clock.runFor(800); expect(await fb()).toEqual([false, false]);
    await p.clock.runFor(200); expect(await fb()).toEqual([true, true]);
    // Pause during the beat: nothing starts until Play
    await go(p, 'c7-vote-3'); await p.clock.runFor(1500); await p.click('[data-v="n"]'); await p.evaluate(() => SF.motion.hold(true));
    await p.clock.runFor(1400); expect(await fb()).toEqual([false, false]);
    await p.evaluate(() => SF.motion.hold(false)); await p.clock.runFor(300); expect(await fb()).toEqual([true, true]);
    // left during the beat: the beat does not draw on another screen, and on return the feedback plays before Next opens
    await go(p, 'c7-vote-5'); await p.clock.runFor(1500); await p.click('[data-v="n"]'); await go(p, 'c7-vote-4'); await p.clock.runFor(1200);
    expect(await p.evaluate(() => !!document.querySelector('.t-vote__fb .sf-feedback'))).toBe(false);
    await go(p, 'c7-vote-5'); expect(await fb()).toEqual([true, true]);
    expect(errors).toEqual([]); await p.close();
  });

  test('c7-intro: a clip of the whole picture laid on the still once it has a frame, held on its last frame at its own 6 s, no push-in under it; or the still stays @MO-13 @MO-08', async ({ browser, browserName }) => {
    const errors = [], p = await open(browser, errors, { query: '', motion: 'no-preference' });
    await go(p, 'c7-intro');
    const sel = '.t-intro__pic > img';
    const plays = await p.evaluate(() => new Promise(done => { const v = document.querySelector('#main video.t-patch'); if (!v) return done(false); if (v.readyState >= 2) return done(true);
      v.addEventListener('loadeddata', () => done(true)); v.addEventListener('error', () => done(false)); setTimeout(() => done(v.readyState >= 2), 4000); }));
    if (!plays) {   // a browser that plays neither the WebM nor the MP4 (Playwright's WebKit on Windows): the still is all there is
      expect(browserName === 'webkit' && process.platform === 'win32', 'only Playwright’s WebKit on Windows may play no clip').toBe(true);
      expect(await p.locator(sel).evaluate(i => getComputedStyle(i).opacity)).toBe('1');
      test.skip(true, 'this browser plays no clip: the still stays'); return;
    }
    /* laid on once it has a frame on the screen; a clip with none within 1 s is removed and the still stays (MO-13): a loaded runner's WebKit can be that slow */
    const on = await p.waitForFunction(() => { const v = document.querySelector('#main video.t-patch'); return !v ? 'gone' : v.classList.contains('is-on') ? 'on' : null; }, null, { timeout: 4000 }).then(h => h.jsonValue());
    if (on === 'gone') {
      expect(browserName, 'only a loaded WebKit has been seen to give no frame within 1 s').toBe('webkit');
      expect(await p.locator(sel).evaluate(i => getComputedStyle(i).opacity)).toBe('1');
      await p.close(); test.skip(true, 'the clip had no frame within 1 s, so the still stays'); return;
    }
    const r = await p.evaluate((sel) => { const v = document.querySelector('#main video.t-patch'), img = document.querySelector(sel), a = v.getBoundingClientRect(), b = img.getBoundingClientRect(), pos = getComputedStyle(img).objectPosition.split(' ').map(x => parseFloat(x) / 100);
      const k = Math.max(b.width / img.naturalWidth, b.height / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k, left = b.left + (b.width - w) * pos[0], top = b.top + (b.height - h) * pos[1];
      return { fit: Math.max(Math.abs(a.left - left), Math.abs(a.top - top), Math.abs(a.width - w), Math.abs(a.height - h)), muted: v.muted, hidden: !!v.closest('[aria-hidden="true"]'), dur: v.duration, pushes: img.getAnimations().filter(x => x.animationName === 't-push').length, clipAnims: v.getAnimations().filter(x => x instanceof CSSAnimation).length }; }, sel);
    expect(r.fit).toBeLessThanOrEqual(1.5); expect(r.muted).toBe(true); expect(r.hidden).toBe(true);
    expect(r.pushes).toBe(0); expect(r.clipAnims).toBe(0);
    expect(r.dur).toBeGreaterThan(5.9); expect(r.dur).toBeLessThan(6.2);
    await p.evaluate(() => { const v = document.querySelector('#main video.t-patch'); v.currentTime = v.duration - 0.2; });
    /* it ends, or, where a loaded WebKit stalls after the seek, the clock stops it: 0.5 s past its length from the screen opening at the latest */
    await p.waitForFunction(() => { const v = document.querySelector('#main video.t-patch'); return v && (v.ended || v.paused); }, null, { timeout: 7000 });
    await p.waitForTimeout(600);
    const end = await p.evaluate(() => { const v = document.querySelector('#main video.t-patch'); return v && { near: v.duration - v.currentTime, seen: getComputedStyle(v).opacity }; });
    expect(end).not.toBeNull(); expect(end.near).toBeLessThan(0.3); expect(end.seen).toBe('1');
    expect(errors).toEqual([]); await p.close();
  });

  /* the picture's own motion, read from its animations' clocks (seeked, so a slow engine's frame rate does not decide it) */
  const depthNow = () => { const d = document.querySelector('.t-vote__depth'); if (!d) return null;
    const of = el => el.getAnimations().map(a => [a.animationName, Math.round(a.effect.getComputedTiming().endTime), a.playState]);
    return { depth: of(d), far: of(d.querySelector('.t-vote__far')), near: of(d.querySelector('.t-vote__near')), glow: of(d.querySelector('.t-vote__glow')), scale: getComputedStyle(d).scale };
  };
  const seekAll = (ms) => { document.querySelector('.t-vote__depth').getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = ms; });
    const d = document.querySelector('.t-vote__depth'), n = d.querySelector('.t-vote__near'), g = d.querySelector('.t-vote__glow');
    return { room: getComputedStyle(d).scale, near: getComputedStyle(n).scale, glow: +(+getComputedStyle(g).opacity).toFixed(2) }; };

  test('each statement is in two depths: the room, and the thing it is about at the picture\'s size; laid exactly on each other, hidden from screen readers, no clip @VT-12 @VT-10', async ({ browser }) => {
    const errors = [], p = await open(browser, errors, { query: '', motion: 'no-preference' });
    const ids = ['c7-vote-1', 'c7-vote-2', 'c7-vote-3', 'c7-vote-4', 'c7-vote-5'], seen = [];
    for (const id of ids) {
      await go(p, id);
      await p.waitForFunction(() => [...document.querySelectorAll('.t-vote__depth img')].every(i => i.complete && i.naturalWidth > 0));
      seen.push(await p.evaluate((id) => { const sc = COURSE.screens.find(s => s.id === id), d = document.querySelector('.t-vote__depth'), imgs = [...d.querySelectorAll('img')];
        /* the layout boxes (before their motion's transforms): the same box, the same crop */
        const same = imgs.every(i => { const cs = getComputedStyle(i); return i.offsetLeft === 0 && i.offsetTop === 0 && i.offsetWidth === d.offsetWidth && i.offsetHeight === d.offsetHeight && cs.objectPosition === getComputedStyle(imgs[0]).objectPosition && cs.objectFit === 'cover'; });
        return { id, kinds: imgs.map(i => i.className).join(), srcs: imgs.map(i => i.getAttribute('src').split('?')[0]).join() === [sc.layers.far, sc.layers.near, sc.layers.glow].join(), size: imgs.every(i => i.naturalWidth === 1728 && i.naturalHeight === 1152), same,
          origin: imgs.slice(1).every(i => i.style.transformOrigin.replace(/ 0px$/, '') === sc.layers.at), hidden: d.closest('[aria-hidden="true"]') !== null && imgs.every(i => i.alt === ''), video: document.querySelectorAll('#main video').length }; }, id));
    }
    expect(seen.length).toBe(5);
    for (const x of seen) expect(x, x.id).toEqual({ id: x.id, kinds: 't-vote__far,t-vote__near,t-vote__glow', srcs: true, size: true, same: true, origin: true, hidden: true, video: 0 });
    // the data check: a clip on a vote, or layers without their picture or place, stops the screen
    expect(await p.evaluate(() => { const t = SF.templates.vote, out = [], stop = m => out.push(m), base = COURSE.screens.find(s => s.id === 'c7-vote-2'), noop = () => {};
      t.check(Object.assign({}, base, { clip: { src: 'x', w: 1, h: 1 } }), stop, noop, noop);
      t.check(Object.assign({}, base, { layers: { far: 'a', near: 'b', at: '50% 50%' } }), stop, noop, noop);   // no glow
      t.check(Object.assign({}, base, { layers: Object.assign({}, base.layers, { at: 'bottom' }) }), stop, noop, noop);
      t.check(Object.assign({}, base, { layers: Object.assign({}, base.layers, { at: '185% 100%' }) }), stop, noop, noop);
      t.check(base, stop, noop, noop);
      return out.length; })).toBe(4);
    expect(errors).toEqual([]); await p.close();
  });

  test('the picture: the room pushes in to 103% by 4.5 s, the thing comes nearer from 97% and settles by 2.2 s, glows once from 2.3 to 3.7 s, then all is still at rest; a vote lets it finish; a screen voted before opens at rest @VT-12 @MO-01 @MO-16', async ({ browser }) => {
    const errors = [], p = await open(browser, errors, { query: '', motion: 'no-preference' });
    await go(p, 'c7-vote-4');
    const t = await p.evaluate(`(${depthNow})()`);
    expect(t.depth).toEqual([['t-push', 4500, 'running']]); expect(t.far).toEqual([]);
    expect(t.near).toEqual([['t-vote-near', 2200, 'running']]);
    expect(t.glow).toEqual([['t-vote-glow', 3700, 'running']]);
    expect(Math.max(...[].concat(t.depth, t.near, t.glow).map(a => a[1]))).toBeLessThanOrEqual(5000);   // MO-01: all still within 5 s
    // a vote while it moves: it goes on (nothing jumps)
    await p.waitForTimeout(1500); await p.click('[data-v="a"]');
    expect((await p.evaluate(`(${depthNow})()`)).near.filter(a => a[0] === 't-vote-near').length).toBe(1);   // (beside it now, the vote's colour easing, VT-04)
    // the moments, seeked: the start, the glow at its height, the rest
    expect(await p.evaluate(`(${seekAll})(200)`)).toEqual({ room: expect.any(String), near: '0.97', glow: 0 });
    const peak = await p.evaluate(`(${seekAll})(2930)`); expect(peak.near).toBe('1'); expect(peak.glow).toBeGreaterThan(0.9);
    expect(await p.evaluate(`(${seekAll})(4600)`)).toEqual({ room: '1.03', near: '1', glow: 0 });
    // voted before: at rest at once, the room at 103%, nothing moving
    await go(p, 'c7-vote-3'); await go(p, 'c7-vote-4');
    expect(await p.evaluate(`(${depthNow})()`)).toEqual({ depth: [], far: [], near: [], glow: [], scale: '1.03' });
    expect(errors).toEqual([]); await p.close();
  });

  test('Pause holds the picture with the instruction, and Replay plays it again @VT-12 @AU-03 @AU-04', async ({ browser }) => {
    const errors = [], p = await open(browser, errors, { query: '', motion: 'no-preference' });
    await go(p, 'c7-vote-1');
    await p.waitForFunction(() => SF.audio.playing);
    await p.click('#ftr [data-act="pause"]');
    const held = await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(document.querySelector('.t-vote__depth').getAnimations({ subtree: true }).map(a => a.playState))))));
    expect(held.length).toBe(3); expect(new Set(held)).toEqual(new Set(['paused']));
    await p.click('#ftr [data-act="pause"]');
    await p.waitForTimeout(2600);
    expect(await p.evaluate(() => document.querySelector('.t-vote__near').getAnimations()[0].currentTime)).toBeGreaterThan(2000);
    await p.click('#ftr [data-act="replay"]');
    expect(await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r(Math.round(document.querySelector('.t-vote__near').getAnimations()[0].currentTime)))))).toBeLessThan(600);
    expect(errors).toEqual([]); await p.close();
  });

  test('the votes that wait to arrive cannot be reached unseen @VT-02 @SH-18', async ({ browser }) => {
    const errors = [], p = await open(browser, errors, { query: '', motion: 'no-preference' });
    await go(p, 'c7-vote-3');
    /* the votes of statements 2 to 5 arrive at 1.2 s: until then they are hidden, not merely transparent, so Tab cannot land on them (WCAG 2.4.7) */
    expect(await p.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(b => getComputedStyle(b).visibility))).toEqual(['hidden', 'hidden']);
    await p.keyboard.press('Tab'); expect(await p.evaluate(() => !!document.activeElement.closest('.sf-vote'))).toBe(false);
    await p.waitForTimeout(2000); expect(await p.evaluate(() => [...document.querySelectorAll('.sf-vote__btn')].map(b => getComputedStyle(b).visibility))).toEqual(['visible', 'visible']);
    expect(errors).toEqual([]); await p.close();
  });

  /* Armed before the vote's click, this reads the vote at its own moments, in the page: a read one round trip later can come after a
     motion of 0.4 to 0.9 s has ended when the machine is busy (a full run did, 6 Dec 2026). Straight after the vote's own click handler
     (registered before this one): the picture's colour easing has begun. 0.6 s into the beat (a timer set in the same click, ahead of the
     feedback's 0.9 s one): the words have stepped down, no feedback yet. As the feedback arrives (in the same task, before a frame is drawn):
     its room's easing is held at its start, to be seeked (frames are too few in a headless Firefox or WebKit to follow it live). */
  const arm = () => {
    const root = document.querySelector('.t-vote'), fb = root.querySelector('.t-vote__fb'), w = window.__vote = {};
    const top = () => Math.round(root.querySelector('.sf-statement').getBoundingClientRect().top);   // the card's top
    document.addEventListener('click', () => {   // after the vote's own listener, which is on the document too (SH-41)
      w.voted = root.classList.contains('is-voted');
      w.eases = [...root.querySelectorAll('.t-vote__depth > img:not(.t-vote__glow)')].map(i => i.getAnimations().filter(a => a.transitionProperty === 'filter').length);
      setTimeout(() => { w.inBeat = !fb.querySelector('.sf-feedback'); w.before = top(); }, 600);
    }, { once: true });
    new MutationObserver((_, o) => {
      if (!fb.querySelector('.sf-feedback')) return; o.disconnect();
      const a = w.room = fb.getAnimations().find(x => x.transitionProperty === 'grid-template-rows') || null;
      if (a) { a.pause(); a.currentTime = 0; }
      w.start = top();
    }).observe(fb, { childList: true });
  };
  const picEases = () => [...document.querySelectorAll('.t-vote__depth > img:not(.t-vote__glow)')].map(i => i.getAnimations().filter(a => a.transitionProperty === 'filter').length);

  test('the vote eases into its after state: the picture loses its colour over 0.7 s; on a desktop the feedback\'s room opens over 0.55 s, so the card moves up with it instead of jumping; Pause holds it; a return is drawn at rest @VT-04 @VT-12 @MO-01 @AU-03', async ({ browser }) => {
    test.setTimeout(90000);
    const errors = [];
    for (const size of [SIZES.desktop, { width: 1024, height: 700 }]) {
      const p = await open(browser, errors, { query: '', motion: 'no-preference', size });
      for (const id of ['c7-vote-2', 'c7-vote-4']) {
        await go(p, id); await p.locator('.sf-vote__btn[data-v="a"]').waitFor({ state: 'visible' }); await p.waitForTimeout(1400);   // the votes have arrived (1.2 s)
        await p.evaluate(arm); await p.click('[data-v="a"]');
        await p.waitForFunction(() => window.__vote.start !== undefined, null, { timeout: 5000 });   // the feedback has arrived, its room held at its start
        const where = size.width + '×' + size.height + ' ' + id;
        const { voted, eases, inBeat, before, start, room } = await p.evaluate(() => ({ ...window.__vote, room: !!window.__vote.room }));
        expect([voted, inBeat], where + ': voted, and read in the beat before the feedback').toEqual([true, true]);
        expect(eases, 'the room and the thing ease to less colour').toEqual([1, 1]);
        /* the room's easing, held, is seeked: at its start the card has not moved (before, it leapt 79 px in that frame), early on it is
           between, and the end is the old end; then the row is open and the panel's shadow fades in, read in the same call as the finish */
        const half = room ? await p.evaluate(f => { const a = window.__vote.room; a.currentTime = f * a.effect.getComputedTiming().duration;
          return Math.round(document.querySelector('.t-vote .sf-statement').getBoundingClientRect().top); }, 0.08) : null;   // early: sf-ease-out has covered most of the way by half its time
        const { open, end, shadows } = await p.evaluate(async () => {
          const fb = document.querySelector('.t-vote__fb'), all = fb.getAnimations(); all.forEach(a => a.finish());
          await Promise.all(all.map(a => a.finished));   // the course's own wait for the room (vote.js opened()) was there first, so it has run
          return { open: fb.classList.contains('is-open'), end: Math.round(document.querySelector('.t-vote .sf-statement').getBoundingClientRect().top),
            shadows: fb.querySelector('.sf-feedback').getAnimations().filter(a => a.transitionProperty === 'box-shadow').length };
        });
        expect(open, where + ': the row is open once its room has opened').toBe(true);
        expect(Math.abs(start - before), where + ': the card has not moved as the feedback arrives').toBeLessThanOrEqual(2);
        expect(start - end, where + ': the card moves up as the room opens').toBeGreaterThan(40);
        expect(half < start - 5 && half > end + 5, where + ': early on it is between (' + [start, half, end].join(', ') + ')').toBe(true);
        expect(shadows, where + ': the panel’s shadow fades in once the row is open, not in one frame').toBe(1);
        expect(await p.evaluate(() => ({ scroll: scrollY, clip: getComputedStyle(document.querySelector('.t-vote__fbin')).overflow, fits: document.querySelector('.t-vote__fb .sf-feedback').getBoundingClientRect().bottom <= document.querySelector('.sf-footer').getBoundingClientRect().top })), where)
          .toEqual({ scroll: 0, clip: 'visible', fits: true });   // the end as before: nothing scrolled, the panel's shadow not cut
      }
      // a screen voted before is drawn in its after state: nothing eases
      await go(p, 'c7-vote-2'); expect(await p.evaluate(() => [document.querySelector('.t-vote__fb.is-open') !== null, (() => { const fb = document.querySelector('.t-vote__fb'); return fb.getAnimations().filter(a => a.transitionProperty).length; })(), [...document.querySelectorAll('.t-vote__depth > img')].flatMap(i => i.getAnimations()).length])).toEqual([true, 0, 0]);
      await p.close();
    }
    // Pause as the feedback arrives (held in the same task as it arrives, as arm() reads it): the room holds, not yet open, until Play
    const p = await open(browser, errors, { query: '', motion: 'no-preference' });
    await go(p, 'c7-vote-3'); await p.locator('.sf-vote__btn[data-v="n"]').waitFor({ state: 'visible' }); await p.waitForTimeout(1400);
    await p.evaluate(() => { const fb = document.querySelector('.t-vote__fb'); new MutationObserver((_, o) => { if (!fb.querySelector('.sf-feedback')) return; o.disconnect(); SF.motion.hold(true); }).observe(fb, { childList: true }); });
    await p.click('[data-v="n"]');
    await p.waitForFunction(() => SF.motion.held, null, { timeout: 5000 });
    await p.waitForTimeout(900);
    expect(await p.evaluate(() => { const fb = document.querySelector('.t-vote__fb'), a = fb.getAnimations().filter(x => x.transitionProperty === 'grid-template-rows'); return [a.map(x => x.playState).join(), fb.classList.contains('is-open')]; })).toEqual(['paused', false]);
    await p.evaluate(() => SF.motion.hold(false));
    await p.waitForFunction(() => document.querySelector('.t-vote__fb.is-open'), null, { timeout: 3000 });
    expect(errors).toEqual([]); await p.close();
  });

  test('with reduced motion the vote eases nothing: the colour, the room and the card are in their after state at once @VT-04 @MO-02', async ({ browser }) => {
    const errors = [], p = await open(browser, errors, { query: '', motion: 'reduce' });
    await go(p, 'c7-vote-2'); await p.locator('.sf-vote__btn[data-v="a"]').waitFor({ state: 'visible' }); await p.click('[data-v="a"]');
    expect(await p.evaluate(picEases)).toEqual([0, 0]);
    await p.waitForFunction(() => document.querySelector('.t-vote__fb .sf-feedback'), null, { timeout: 5000 });
    expect(await p.evaluate(() => [document.querySelector('.t-vote__fb.is-open') !== null, document.querySelector('.t-vote__fb').getAnimations().filter(a => a.transitionProperty).length])).toEqual([true, 0]);
    expect(errors).toEqual([]); await p.close();
  });

  test('with reduced motion the opening of Chapter 7 has no clip and the vote\'s picture does not move: the picture, still @VT-12 @MO-02', async ({ browser }) => {
    const errors = [], p = await open(browser, errors, { query: '', motion: 'reduce' });
    await go(p, 'c7-intro'); await p.waitForTimeout(600); expect(await p.locator('#main video').count()).toBe(0);
    await go(p, 'c7-vote-2'); await p.waitForTimeout(300);
    expect(await p.evaluate(() => { const d = document.querySelector('.t-vote__depth'); return { anims: d.getAnimations({ subtree: true }).length, scale: getComputedStyle(d).scale, glow: getComputedStyle(d.querySelector('.t-vote__glow')).opacity, video: document.querySelectorAll('#main video').length }; }))
      .toEqual({ anims: 0, scale: '1.03', glow: '0', video: 0 });   // at rest as with motion (MO-16)
    expect(errors).toEqual([]); await p.close();
  });
});
