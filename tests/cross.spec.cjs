// Rules that cut across every screen. Moved from test/cross.cjs: notices, what is read out, reduced motion, a dialog body that scrolls,
// sound before the start, pause and mute carried between screens, the phone keeping feedback in view, the running count, and the save
// retry timer. One test per page the older file opened. The save retry runs on Playwright's clock, so its 40 s pass at once.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const { courseUrl, newPage } = require('./helpers.cjs');

test.describe.configure({ timeout: 90000 });

/* a page as the older file opened it: 1280 × 720, reduced motion, errors kept (o.noAudioFiles: the recordings named in the test do not
   exist yet, so their load errors are not errors), o.init before the course loads, o.clock to put timers on Playwright's clock, and the
   start gate pressed unless o.gate is false */
async function open(browser, errors, q, o = {}) {
  const p = await newPage(browser, { reducedMotion: 'reduce', ...(o.ctx || {}) });
  p.on('pageerror', e => errors.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !(o.noAudioFiles && /media\/audio\//.test(((m.location() || {}).url || '') + ' ' + m.text()))) errors.push(m.text()); });   // WebKit names the missing file in the text, not the location
  if (o.init) await p.addInitScript(o.init, o.arg);
  if (o.clock) await p.clock.install();
  await p.goto(courseUrl(q)); if (o.gate !== false) await p.click('#gate-go'); return p;
}
const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); if (i < 0) throw new Error('no screen ' + id + ' (a chapter placeholder goes when its chapter is built: use another)'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
const idle = (p) => p.waitForFunction(() => !__course.audio.playing);
const notice = (p) => p.evaluate(() => { const n = document.querySelector('#notice [role]'); return n ? n.getAttribute('role') + ': ' + n.textContent.slice(0, 40) : ''; });

test('notices share one row and are ranked (not connected > save > sound > review mode); a warning stays on the next screen @SH-27 @SH-18', async ({ browser }) => {
  const errors = [], p = await open(browser, errors, 'fast=1');
  const rank = await p.evaluate(() => { const C = SF.chrome, seen = []; const at = () => document.querySelector('#notice').textContent.slice(0, 18);
    C.notice('review'); seen.push(at()); C.notice('sound'); seen.push(at()); C.notice('review'); seen.push(at()); C.notice('save'); seen.push(at()); C.notice('lms'); seen.push(at()); C.notice('save'); seen.push(at()); C.notice('review'); seen.push(at());
    return { seen, rows: document.querySelectorAll('#notice .sf-notice').length }; });
  assert.deepEqual(rank.seen.map(t => t.split(' ')[0] + ' ' + t.split(' ')[1]), ['You’re viewing', 'Sound didn’t', 'Sound didn’t', 'Your progress', 'This course', 'This course', 'This course']); assert.equal(rank.rows, 1);
  await p.evaluate(() => { SF.chrome.clearNotice(); }); await p.click('#home-go'); assert.equal(await notice(p), '');
  await p.evaluate(() => SF.chrome.notice('sound')); await p.waitForTimeout(450); const before = await p.evaluate(() => __course.engine.current); await p.click('[data-act="next"]'); assert.notEqual(await p.evaluate(() => __course.engine.current), before); assert.match(await notice(p), /^alert: Sound didn/);
  assert.deepEqual(errors, []); await p.close();
});

test('the only live region is the fixed one (and the notice row): subtitles are aria-live off, the reason under Next is its description, on five kinds of screen @SH-28 @SH-18', async ({ browser }) => {
  const errors = [], p = await open(browser, errors, 'fast=1'), live = [], ids = ['c8-concern', 'c3-inbox', 'c4-meet', 'c7-vote-1', 'a-q1'];
  for (const id of ids) { await go(p, id); await p.waitForTimeout(60);
    live.push(await p.evaluate(() => [...document.querySelectorAll('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]')].filter(e => e.id !== 'live' && !e.closest('#notice')).map(e => e.className || e.tagName))); }
  assert.equal(live.length, ids.length); assert.deepEqual(live.flat(), []);
  await go(p, 'c4-meet'); await p.waitForSelector('.sf-subtitle');
  assert.deepEqual(await p.evaluate(() => [document.querySelector('.sf-subtitle') && document.querySelector('.sf-subtitle').getAttribute('aria-live'), document.querySelector('#ftr-status').hasAttribute('aria-live'), document.querySelector('[data-act="next"]').getAttribute('aria-describedby')]), ['off', false, 'ftr-status']);
  assert.deepEqual(errors, []); await p.close();
});

test('with reduced motion the vote feedback appears without animation; without it, it slides up after the beat @SH-29 @SH-18 @VT-04', async ({ browser }) => {
  const errors = [];
  /* real timing (the fast mode has no motion at all, MO-02): the feedback arrives after the 0.9 s beat; its arrival is counted as it plays */
  const anim = async (motion) => { const p = await open(browser, errors, '', { ctx: { reducedMotion: motion } }); await go(p, 'c7-vote-2'); await idle(p);
    /* counted as each starts, not afterwards: on a loaded runner the slide can be over before a later look */
    await p.evaluate(() => { window.__up = 0; document.addEventListener('animationstart', e => { if (e.animationName === 't-vote-up' && e.target.closest('.t-vote__fb')) window.__up++; }); });
    await p.locator('[data-v="a"]').click(); await p.waitForSelector('.t-vote__fb .sf-feedback'); await p.waitForTimeout(300);
    const n = await p.evaluate(() => window.__up); await p.close(); return n; };
  assert.equal(await anim('reduce'), 0); assert.ok(await anim('no-preference') > 0);
  assert.deepEqual(errors, []);
});

test('Help on a phone: its scrolling body is a named Tab stop that scrolls with the keyboard; the Chapters list, which scrolls but holds links, is not @SH-30 @SH-18', async ({ browser }) => {
  const errors = [], p = await open(browser, errors, 'fast=1', { ctx: { viewport: { width: 390, height: 640 } } }); await go(p, 't-takeaways'); await p.click('[data-act="help"]');
  const r = await p.evaluate(() => { const b = document.querySelector('dialog[open] .sf-dialog__body'); return { scrolls: b.scrollHeight > b.clientHeight, tab: b.tabIndex, role: b.getAttribute('role'), named: b.getAttribute('aria-labelledby') }; });
  assert.deepEqual(r, { scrolls: true, tab: 0, role: 'group', named: 'dlg-help-t' });
  for (let k = 0; k < 3 && !/sf-dialog__body/.test(await p.evaluate(() => document.activeElement.className)); k++) await p.keyboard.press('Tab');   // on from the ✕ in the head, which has the focus when Help opens
  assert.match(await p.evaluate(() => document.activeElement.className), /sf-dialog__body/);
  await p.keyboard.press('PageDown');   // WebKit animates a keyboard scroll, frame by frame: on a loaded runner the first frame can come after any fixed wait, so the scroll itself is waited for (5 s at most)
  assert.ok(await p.waitForFunction(() => document.querySelector('dialog[open] .sf-dialog__body').scrollTop > 0, null, { polling: 50, timeout: 5000 }).then(() => true, () => false), 'the body does not scroll by keyboard'); await p.keyboard.press('Escape');
  await p.click('[data-act="chapters"]'); assert.deepEqual(await p.evaluate(() => { const b = document.querySelector('dialog[open] .sf-dialog__body'); return [b.scrollHeight > b.clientHeight, b.tabIndex]; }), [true, -1]);
  assert.deepEqual(errors, []); await p.close();
});

test('nothing plays before the start-gate button and a recorded line plays after it; a pause does not carry over to the next screen; after Mute and Unmute subtitles stay on (an earlier "off" is not restored) @AU-14 @AU-15 @SH-18', async ({ browser }) => {
  const errors = [], p = await open(browser, errors, '', { gate: false, noAudioFiles: true, init: () => { window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.call(this).catch(() => {}); };
    Object.defineProperty(window, 'COURSE_AUDIO', { get: () => ['C4-01', 'C4-02'], set: () => {} }); } });
  await p.waitForTimeout(500); assert.equal(await p.evaluate(() => [window.__plays, __course.audio.playing].join()), '0,false');
  await p.click('#gate-go'); await go(p, 'c4-meet'); await p.waitForFunction(() => window.__plays > 0);
  await p.click('[data-act="pause"]'); assert.equal(await p.evaluate(() => __course.audio.paused), true); await p.waitForTimeout(450); await p.click('[data-act="next"]', { timeout: 2000 }).catch(() => {});   // Next is still locked here: the click may not land, and the test goes on by go()
  await go(p, 'c4-trust'); assert.deepEqual(await p.evaluate(() => [__course.audio.playing, __course.audio.paused]), [true, false]);
  await p.evaluate(() => { const S = __course.state; if (S.subtitles) document.querySelector('[data-act="subs"]').click(); }); assert.equal(await p.evaluate(() => __course.state.subtitles), false);
  await p.click('[data-act="mute"]'); assert.equal(await p.evaluate(() => __course.state.subtitles), true); await p.click('[data-act="mute"]');
  assert.deepEqual(await p.evaluate(() => [__course.state.muted, __course.state.subtitles, document.querySelector('[data-act="subs"]').getAttribute('aria-pressed')]), [false, true, 'true']);
  assert.deepEqual(errors, []); await p.close();
});

test('390 px: after a check and a vote the feedback is in view above the footer; in the inbox focus is not sent to a request below the fold, Tab reaches it, and the request the learner opens comes into view under the header @LY-12 @SH-18', async ({ browser }) => {
  const errors = [], p = await open(browser, errors, 'fast=1', { ctx: { viewport: { width: 390, height: 700 } } });
  const inView = (sel) => p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].pop(), r = e.getBoundingClientRect(), f = document.querySelector('#ftr').getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect();
    return r.top >= h.bottom - 1 && r.top < f.top && r.height > 0; }, sel);
  await go(p, 'c3-inbox'); await idle(p); await p.locator('[data-choice="a"]:not([aria-disabled])').first().click(); await idle(p); await p.waitForTimeout(200);
  /* the next request is below the fold here: focus is not sent there (the page stays on the feedback); Tab reaches it */
  assert.notEqual(await p.evaluate(() => document.activeElement.getAttribute('data-row')), '1', 'focus was put on a request that is out of view');
  for (let k = 0; k < 8 && await p.evaluate(() => document.activeElement.getAttribute('data-row')) !== '1'; k++) await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-row')), '1', 'Tab does not reach the next request'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  /* on a phone the open request's row is not shown: the pane takes its place (IB-08), so it is the pane that comes into view under the header */
  const r = await p.evaluate(() => { const c = document.querySelector('.sf-mailpane').getBoundingClientRect(), m = document.querySelector('.sf-mail__subject').getBoundingClientRect(); return [c.top, m.bottom, document.querySelector('#ftr').getBoundingClientRect().top, document.querySelector('#hdr').getBoundingClientRect().bottom, document.activeElement.id, document.querySelector('[data-row="1"]').offsetHeight].map(v => typeof v === 'number' ? Math.round(v) : v); });
  assert.ok(r[0] >= r[3] - 1 && r[1] < r[2] && r[4] === 'ib-m' && r[5] <= 1, 'next request: ' + r.join());
  await go(p, 'a-q1'); await p.locator('.sf-option').nth(1).click(); await p.click('[data-act="next"]'); await p.waitForTimeout(150); assert.ok(await inView('.sf-feedback'), 'question feedback');
  await go(p, 'c7-vote-4'); await idle(p); await p.click('[data-v="n"]'); await p.waitForTimeout(150); assert.ok(await inView('.sf-feedback'), 'vote feedback');
  assert.deepEqual(errors, []); await p.close();
});

/* the answers that send keyboard focus on to Next (ctx.focusNext): a question card (T12), a vote, the triangle, the four colleagues */
/* 'next': Next comes into view with the feedback; 'feedback': the triangle's feedback sits far over its answers, so the two cannot share the
   window: the feedback keeps its top in view, as after a click, and focus stays on Next (LY-12) */
const ANSWERS = [['c8-prevent', '.t-pq__btns [data-v="y"]', '.t-pq__fb', 'next'], ['c7-vote-1', '.sf-vote__btn[data-v="a"]', '#main .sf-feedback', 'next'], ['c2-ask', '.t-tri__opt[data-side="o"]', '#main .sf-feedback', 'feedback'], ['c1-who', '.t-wd__panel:nth-child(3)', '.t-wd__panel-fb', 'next']];
/* waits until the page has stopped moving (the feedback's arrival and its line's subtitle), then reads where Next and the feedback are */
async function settled(p, fb) {
  await p.evaluate(() => new Promise(done => { let last = -1, still = 0, n = 0; (function frame() { const y = Math.round(scrollY) + ',' + document.documentElement.scrollHeight; still = y === last ? still + 1 : 0; last = y; if (still > 20 || ++n > 400) done(); else requestAnimationFrame(frame); })(); }));
  return p.evaluate((fb) => { const a = document.activeElement, r = a.getBoundingClientRect(), f = document.querySelector(fb), q = f && f.getBoundingClientRect();
    return { next: a.getAttribute('data-act') === 'next', ring: a.matches(':focus-visible'), seen: Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height, fbTop: q ? q.top : null }; }, fb);
}
for (const [w, h] of [[640, 360], [844, 390]]) test(`${w}×${h}: an answer from the keyboard leaves its focus on Next in view; a click keeps the feedback's top in view @LY-12 @LY-17`, async ({ browser }) => {
  const errors = []; let n = 0;
  for (const [id, sel, fb, want] of ANSWERS) {   // a fresh page each: a screen opened straight from course home (the triangle's bridge then comes with a later show)
    const q = await open(browser, errors, 'fast=1', { ctx: { viewport: { width: w, height: h } } });
    await go(q, id); await q.waitForSelector(sel + ':not([disabled]):not([aria-disabled])'); await idle(q);
    await q.locator(sel).focus(); await q.keyboard.press('Enter'); await q.waitForSelector(fb);
    await q.waitForSelector('#ftr [data-act="next"]:not([disabled]):not([aria-disabled="true"])');   // the feedback's lines have ended, with whatever they bring into view
    const k = await settled(q, fb);
    assert.ok(k.next && k.ring, `${id}: focus is not on Next with its ring after Enter`);
    if (want === 'next') assert.ok(k.seen >= 0.5, `${id}: the focused Next is out of view after a keyboard answer (${Math.round(k.seen * 100)}% seen)`);
    else assert.ok(k.fbTop !== null && k.fbTop >= 0 && k.fbTop < h - 60, `${id}: the feedback's top is not in view after a keyboard answer (${k.fbTop})`);
    n++;
    await q.close();
  }
  const p = await open(browser, errors, 'fast=1', { ctx: { viewport: { width: w, height: h } } });
  /* a click shows no focus ring: the page keeps the tall feedback from its top, as before (c8-prevent's is the tallest) */
  await p.evaluate(() => { delete __course.state.data.a['c8-prevent']; }); await go(p, 'c8-prevent'); await p.waitForSelector('.t-pq__btns [data-v="y"]:not([disabled])'); await idle(p);   // answered once above: asked afresh
  await p.locator('.t-pq__btns [data-v="y"]').click(); await p.waitForSelector('.t-pq__fb');
  const c = await settled(p, '.t-pq__fb');
  assert.ok(!c.ring && c.fbTop !== null && c.fbTop >= 0 && c.fbTop < h / 2, `c8-prevent: after a click the feedback's top is not in view (${c.fbTop})`);
  assert.equal(n, ANSWERS.length); assert.deepEqual(errors, []); await p.close();
});

test('after a checked question the footer shows the running count ("1 correct so far") @QU-07 @SH-18', async ({ browser }) => {
  const errors = [], p = await open(browser, errors, 'fast=1'); await go(p, 'a-q1'); assert.equal(await p.textContent('#ftr-status'), 'Choose an answer.');
  const k = await p.evaluate(() => COURSE.screens.find(s => s.id === 'a-q1').correct); await p.locator('.sf-option[data-k="' + k + '"], .sf-option').nth('ABCD'.indexOf(k)).click(); await p.click('[data-act="next"]');
  assert.equal(await p.textContent('#ftr-status'), '1 correct so far');
  assert.deepEqual(errors, []); await p.close();
});

test('with nothing else happening the save is tried again every 10 seconds, and the warning clears once the LMS accepts it @LMS-06 @SH-18', async ({ browser }) => {
  const fake = (o) => { window.COURSE_CFG = { version: '2004', passMark: 0.8 }; window.__fail = o.fail; window.__commits = 0; const st = {};
    window.API_1484_11 = { Initialize: () => 'true', Terminate: () => 'true', GetValue: (k) => st[k] || '', SetValue: (k, v) => { st[k] = String(v); return 'true'; },
      Commit: () => { window.__commits++; if (window.__fail > 0) { window.__fail--; return 'false'; } return 'true'; }, GetLastError: () => '0', GetErrorString: () => '', GetDiagnostic: () => '' }; };
  /* the course's timers on Playwright's clock: time still flows, and runFor() moves it on at once (the older file waited 40 s) */
  const errors = [], p = await open(browser, errors, 'fast=1', { gate: false, init: fake, arg: { fail: 3 }, clock: true }); await p.click('#gate-go'); assert.match(await notice(p), /^alert: Your progress/);
  const left = () => p.evaluate(() => window.__fail); const f0 = await left();   // commits that will still fail
  assert.ok(f0 >= 1, 'no failing commit left to retry');
  await p.clock.runFor(9300); assert.equal(await left(), f0, 'a retry came before 10 s');
  await p.clock.runFor(1300); assert.equal(await left(), f0 - 1, 'no retry at 10 s'); assert.match(await notice(p), /^alert: Your progress/);
  await p.clock.runFor(10000 * f0); assert.equal(await left(), 0); assert.equal(await notice(p), '');
  assert.deepEqual(errors, []); await p.close();
});
