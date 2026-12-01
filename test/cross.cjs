/* Rules that cut across every screen: notices, what is read out, reduced motion, sound before the start, pause and mute carried between
   screens, the phone keeping feedback in view, the running count, and the save retry timer. Usage: node test/cross.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
const file = 'file://' + path.resolve(__dirname, '../src/index.html');
const ok = (n) => console.log('  ok  ' + n);
(async () => {
  const b = await chromium.launch(); const errors = [];
  const open = async (q, o = {}) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' }, o.ctx || {}));
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !(o.noAudioFiles && /media\/audio\//.test(((m.location() || {}).url || '') + ' ' + m.text()))) errors.push(m.text()); });   // WebKit names the missing file in the text, not the location   // noAudioFiles: the recordings named in the test do not exist yet
    if (o.init) await p.addInitScript(o.init, o.arg); await p.goto(file + q); if (o.gate !== false) await p.click('#gate-go'); return p;
  };
  const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); if (i < 0) throw new Error('no screen ' + id + ' (a chapter placeholder goes when its chapter is built: use another)'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
  const idle = (p) => p.waitForFunction(() => !__course.audio.playing);
  const notice = (p) => p.evaluate(() => { const n = document.querySelector('#notice [role]'); return n ? n.getAttribute('role') + ': ' + n.textContent.slice(0, 40) : ''; });

  // SH-27 notices: one row, ranked, welcome back clears on the next screen, a warning stays
  { const p = await open('?fast=1');
    const rank = await p.evaluate(() => { const C = SF.chrome, seen = []; const at = () => document.querySelector('#notice').textContent.slice(0, 18);
      C.notice('resume', 'x'); seen.push(at()); C.notice('review'); seen.push(at()); C.notice('resume', 'w'); seen.push(at()); C.notice('sound'); seen.push(at()); C.notice('resume', 'y'); seen.push(at()); C.notice('lms'); seen.push(at()); C.notice('save'); seen.push(at()); C.notice('sound'); seen.push(at()); C.notice('resume', 'z'); seen.push(at());
      return { seen, rows: document.querySelectorAll('#notice .sf-notice').length }; });
    assert.deepEqual(rank.seen.map(t => t.split(' ')[0] + ' ' + t.split(' ')[1]), ['Welcome back.', 'You’re viewing', 'You’re viewing', 'Sound didn’t', 'Sound didn’t', 'This course', 'This course', 'This course', 'This course']); assert.equal(rank.rows, 1);
    await p.evaluate(() => { SF.chrome.clearNotice(); SF.chrome.notice('resume', 'We’ve kept your place in Chapter 1.'); }); await p.click('#home-go'); assert.equal(await notice(p), '');
    await p.evaluate(() => SF.chrome.notice('sound')); await p.waitForTimeout(450); const before = await p.evaluate(() => __course.engine.current); await p.click('[data-act="next"]'); assert.notEqual(await p.evaluate(() => __course.engine.current), before); assert.match(await notice(p), /^alert: Sound didn/);
    ok('[SH-27] notices share one row and are ranked (not connected > sound > review mode > welcome back; save over sound and welcome back is LMS-06); welcome back clears on the next screen, a warning stays'); await p.context().close(); }

  // SH-28 one fixed live region; subtitles and the reason under Next are not announced
  { const p = await open('?fast=1'); const live = [];
    for (const id of ['c5-stub', 'c3-inbox', 'c4-meet', 'c7-vote-1', 'a-q1']) { await go(p, id); await p.waitForTimeout(60);
      live.push(await p.evaluate(() => [...document.querySelectorAll('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"]')].filter(e => e.id !== 'live' && !e.closest('#notice')).map(e => e.className || e.tagName))); }
    assert.deepEqual(live.flat(), []);
    await go(p, 'c4-meet'); await p.waitForSelector('.sf-subtitle');
    assert.deepEqual(await p.evaluate(() => [document.querySelector('.sf-subtitle') && document.querySelector('.sf-subtitle').getAttribute('aria-live'), document.querySelector('#ftr-status').hasAttribute('aria-live'), document.querySelector('[data-act="next"]').getAttribute('aria-describedby')]), ['off', false, 'ftr-status']);
    ok('[SH-28] the only live region is the fixed one (and the notice row): subtitles are aria-live off, the reason under Next is its description, on five kinds of screen'); await p.context().close(); }

  // SH-29 reduced motion: nothing moves; without it, the same feedback fades in (so the check can fail)
  { const anim = async (motion) => { const p = await open('?fast=1', { ctx: { reducedMotion: motion } }); await go(p, 'c7-vote-2'); await idle(p);
      await p.click('[data-v="a"]'); const n = await p.evaluate(() => document.getAnimations().filter(a => a.animationName === 'sf-fade-in' && a.effect && a.effect.target && a.effect.target.closest('.t-vote__fb')).length); await p.context().close(); return n; };
    assert.equal(await anim('reduce'), 0); assert.ok(await anim('no-preference') > 0);
    ok('[SH-29] with reduced motion the vote feedback appears without animation; without it, it fades in'); }

  // SH-30 a dialog body that scrolls is a Tab stop, also with a control in it (Help on a phone)
  { const p = await open('?fast=1', { ctx: { viewport: { width: 390, height: 640 } } }); await go(p, 'c5-stub'); await p.click('[data-act="help"]');
    const r = await p.evaluate(() => { const b = document.querySelector('dialog[open] .sf-dialog__body'); return { scrolls: b.scrollHeight > b.clientHeight, tab: b.tabIndex, role: b.getAttribute('role'), named: b.getAttribute('aria-labelledby') }; });
    assert.deepEqual(r, { scrolls: true, tab: 0, role: 'group', named: 'dlg-help-t' });
    for (let k = 0; k < 3 && !/sf-dialog__body/.test(await p.evaluate(() => document.activeElement.className)); k++) await p.keyboard.press('Tab');   // on from the ✕ in the head, which has the focus when Help opens
    assert.match(await p.evaluate(() => document.activeElement.className), /sf-dialog__body/);
    await p.keyboard.press('PageDown'); await p.waitForTimeout(100); assert.ok(await p.evaluate(() => document.querySelector('dialog[open] .sf-dialog__body').scrollTop > 0), 'the body does not scroll by keyboard'); await p.keyboard.press('Escape');
    await p.click('[data-act="chapters"]'); assert.deepEqual(await p.evaluate(() => { const b = document.querySelector('dialog[open] .sf-dialog__body'); return [b.scrollHeight > b.clientHeight, b.tabIndex]; }), [true, -1]);
    ok('[SH-30] Help on a phone: its scrolling body is a named Tab stop that scrolls with the keyboard; the Chapters list, which scrolls but holds links, is not'); await p.context().close(); }

  // AU-14 no sound before the start-gate button; AU-15 pause is not carried over, unmute leaves subtitles on
  { const p = await open('', { gate: false, noAudioFiles: true, init: () => { window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.call(this).catch(() => {}); };
      Object.defineProperty(window, 'COURSE_AUDIO', { get: () => ['C4-01', 'C4-02'], set: () => {} }); } });
    await p.waitForTimeout(500); assert.equal(await p.evaluate(() => [window.__plays, __course.audio.playing].join()), '0,false');
    await p.click('#gate-go'); await go(p, 'c4-meet'); await p.waitForFunction(() => window.__plays > 0);
    ok('[AU-14] nothing plays before the start-gate button; a recorded line plays after it');
    await p.click('[data-act="pause"]'); assert.equal(await p.evaluate(() => __course.audio.paused), true); await p.waitForTimeout(450); await p.click('[data-act="next"]').catch(() => {});
    await go(p, 'c4-trust'); assert.deepEqual(await p.evaluate(() => [__course.audio.playing, __course.audio.paused]), [true, false]);
    await p.evaluate(() => { const S = __course.state; if (S.subtitles) document.querySelector('[data-act="subs"]').click(); }); assert.equal(await p.evaluate(() => __course.state.subtitles), false);
    await p.click('[data-act="mute"]'); assert.equal(await p.evaluate(() => __course.state.subtitles), true); await p.click('[data-act="mute"]');
    assert.deepEqual(await p.evaluate(() => [__course.state.muted, __course.state.subtitles, document.querySelector('[data-act="subs"]').getAttribute('aria-pressed')]), [false, true, 'true']);
    ok('[AU-15] a pause does not carry over to the next screen; after Mute and Unmute subtitles stay on (an earlier "off" is not restored)'); await p.context().close(); }

  // LY-12 on a phone the feedback (question, vote) and the next request (inbox) come into view above the footer
  { const p = await open('?fast=1', { ctx: { viewport: { width: 390, height: 700 } } }); const inView = (sel) => p.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].pop(), r = e.getBoundingClientRect(), f = document.querySelector('#ftr').getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect();
      return r.top >= h.bottom - 1 && r.top < f.top && r.height > 0; }, sel);
    await go(p, 'c3-inbox'); await idle(p); await p.locator('[data-choice="a"]:not([aria-disabled])').first().click(); await idle(p); await p.waitForTimeout(200);
    { /* the next request is below the fold here: focus is not sent there (the page stays on the feedback); Tab reaches it */
      assert.notEqual(await p.evaluate(() => document.activeElement.getAttribute('data-row')), '1', 'focus was put on a request that is out of view');
      for (let k = 0; k < 8 && await p.evaluate(() => document.activeElement.getAttribute('data-row')) !== '1'; k++) await p.keyboard.press('Tab');
      assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-row')), '1', 'Tab does not reach the next request'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const c = document.querySelector('[data-row="1"]').getBoundingClientRect(), m = document.querySelector('.sf-mail__subject').getBoundingClientRect(); return [c.top, m.bottom, document.querySelector('#ftr').getBoundingClientRect().top, document.querySelector('#hdr').getBoundingClientRect().bottom, document.activeElement.id].map(v => typeof v === 'number' ? Math.round(v) : v); });
      assert.ok(r[0] >= r[3] - 1 && r[1] < r[2] && r[4] === 'ib-m', 'next request: ' + r.join()); }
        await go(p, 'a-q1'); await p.locator('.sf-option').nth(1).click(); await p.click('[data-act="next"]'); await p.waitForTimeout(150); assert.ok(await inView('.sf-feedback'), 'question feedback');
    await go(p, 'c7-vote-4'); await idle(p); await p.click('[data-v="n"]'); await p.waitForTimeout(150); assert.ok(await inView('.sf-feedback'), 'vote feedback');
ok('[LY-12] 390 px: after a check and a vote the feedback is in view above the footer; in the inbox focus is not sent to a request below the fold, Tab reaches it, and the request the learner opens comes into view under the header'); await p.context().close(); }

  // QU-07 the running count in the assessment footer
  { const p = await open('?fast=1'); await go(p, 'a-q1'); assert.equal(await p.textContent('#ftr-status'), 'Choose an answer.');
    const k = await p.evaluate(() => COURSE.screens.find(s => s.id === 'a-q1').correct); await p.locator('.sf-option[data-k="' + k + '"], .sf-option').nth('ABCD'.indexOf(k)).click(); await p.click('[data-act="next"]');
    assert.equal(await p.textContent('#ftr-status'), '1 correct so far'); ok('[QU-07] after a checked question the footer shows the running count ("1 correct so far")'); await p.context().close(); }

  // LMS-06 the save is tried again every 10 seconds without anything else happening, and the warning clears when it works
  { const fake = (o) => { window.COURSE_CFG = { version: '2004', passMark: 0.8 }; window.__fail = o.fail; window.__commits = 0; const st = {};
      window.API_1484_11 = { Initialize: () => 'true', Terminate: () => 'true', GetValue: (k) => st[k] || '', SetValue: (k, v) => { st[k] = String(v); return 'true'; },
        Commit: () => { window.__commits++; if (window.__fail > 0) { window.__fail--; return 'false'; } return 'true'; }, GetLastError: () => '0', GetErrorString: () => '', GetDiagnostic: () => '' }; };
    const p = await open('?fast=1', { gate: false, init: fake, arg: { fail: 3 } }); await p.click('#gate-go'); assert.match(await notice(p), /^alert: Your progress/);
    const left = () => p.evaluate(() => window.__fail); const f0 = await left();   // commits that will still fail
    await p.waitForTimeout(9300); assert.equal(await left(), f0, 'a retry came before 10 s');
    await p.waitForTimeout(1300); assert.equal(await left(), f0 - 1, 'no retry at 10 s'); assert.match(await notice(p), /^alert: Your progress/);
    await p.waitForTimeout(10000 * f0); assert.equal(await left(), 0); assert.equal(await notice(p), '');
    ok('[LMS-06] with nothing else happening the save is tried again every 10 seconds, and the warning clears once the LMS accepts it'); await p.context().close(); }

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All cross-cutting tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
