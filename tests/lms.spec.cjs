// The course against a fake LMS that records every SCORM call, for SCORM 1.2 and 2004. Moved from test/lms.cjs.
// Each test starts from a fresh page; the steps inside one test follow on from each other, as a learner's visits do.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const path = require('path');
const { courseUrl, newPage, watch } = require('./helpers.cjs');

const url = courseUrl();
test.use({ reducedMotion: 'no-preference' });
test.describe.configure({ timeout: 120000 });   // a test walks a learner through many screens; Firefox and WebKit take two to three times Chromium's time   // as the older suite ran it: the learner's own motion setting, not reduced
const ok = n => test.info().annotations.push({ type: 'check', description: n });

function fakeLMS(o) {
  const version = o.version, store = o.store, failCommits = o.fail;
  window.COURSE_CFG = Object.assign({ version: version, passMark: 0.8 }, o.cfg || {});
  window.__calls = []; window.__store = store; window.__fail = failCommits;
  const g = (k) => { __calls.push('get ' + k); return __store[k] == null ? '' : String(__store[k]); };
  const s = (k, v) => { __calls.push('set ' + k + '=' + v); if (window.__refuse === k) return 'false'; __store[k] = String(v); return 'true'; };
  const c = () => { __calls.push('commit'); if (window.__fail > 0) { window.__fail--; return 'false'; } return 'true'; };
  const i = () => { __calls.push('init'); return store.__init === 'false' ? 'false' : 'true'; }, t = () => { __calls.push('terminate'); return 'true'; }, z = () => '0', e = () => '';
  if (version === '1.2') window.API = { LMSInitialize: i, LMSFinish: t, LMSGetValue: g, LMSSetValue: s, LMSCommit: c, LMSGetLastError: z, LMSGetErrorString: e, LMSGetDiagnostic: e };
  else window.API_1484_11 = { Initialize: i, Terminate: t, GetValue: g, SetValue: s, Commit: c, GetLastError: z, GetErrorString: e, GetDiagnostic: e };
}

for (const ver of ['1.2', '2004']) {
  const K = ver === '1.2'
    ? { status: 'cmi.core.lesson_status', exit: 'cmi.core.exit', time: 'cmi.core.session_time', loc: 'cmi.core.lesson_location', raw: 'cmi.core.score.raw' }
    : { status: 'cmi.completion_status', exit: 'cmi.exit', time: 'cmi.session_time', loc: 'cmi.location', raw: 'cmi.score.raw' };
  const entry = ver === '1.2' ? 'cmi.core.entry' : 'cmi.entry';
  test.describe(`SCORM ${ver}`, () => {
  /* each test opens its pages with open(); errors from all of them are checked at its end */
  let errors;
  test.beforeEach(() => { errors = []; });
  test.afterEach(() => { assert.deepEqual(errors, []); });
  const opener = browser => async (store, fail = 0, cfg) => { const p = watch(await newPage(browser), errors); await p.addInitScript(fakeLMS, { version: ver, store: store, fail: fail, cfg: cfg }); await p.goto(url); return p; };
  const next = async (p) => { await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await p.click('[data-act="next"]'); };
  /* a learner's first visit, up to the Chapter 2 intro and out through Leave: what the LMS holds then */
  const firstVisit = async (open) => {
    const p = await open({ [ver === '1.2' ? 'cmi.core.student_name' : 'cmi.learner_name']: 'Tan, Mei Ling' });
    await p.click('#gate-go'); await p.click('#home-go'); await next(p); await p.waitForSelector('.t-wd__panel:not([aria-disabled])', { timeout: 60000 }); await p.locator('.t-wd__panel').first().click(); await next(p);   // the Chapter 1 choice, then the chapter 2 intro
    return p;
  };

    test('first launch, saving by screen id, Leave, and coming back', { tag: ['@LMS-01', '@LMS-02', '@LMS-03', '@LMS-05', '@LMS-07', '@LMS-13', '@SH-15', '@SH-07', '@SH-08', '@SH-18', ...(ver === '2004' ? ['@LMS-04'] : [])] }, async ({ browser }) => {
      const open = opener(browser);
      let p = await open({ [ver === '1.2' ? 'cmi.core.student_name' : 'cmi.learner_name']: 'Tan, Mei Ling' });
      assert.equal(await p.evaluate(() => __course.scorm.isMock), false); ok('[LMS-01] finds the LMS API, no mock');
      let st = await p.evaluate(() => __store); assert.equal(st[K.status], 'incomplete'); ok('[LMS-02] status is incomplete on first launch');
      await p.close(); p = await firstVisit(open);
      st = await p.evaluate(() => __store);
      const saved = JSON.parse(st['cmi.suspend_data']); assert.equal(saved.c, 'c2-intro'); assert.equal(saved.m, 'c2-triangle'); ok('[LMS-03 LMS-05] suspend_data stores screen ids: ' + st['cmi.suspend_data']);
      assert.equal(st[K.loc], 'c2-intro'); ok('[LMS-05] the location is the screen id: ' + K.loc + ' = ' + st[K.loc]);
      if (ver === '2004') { assert.ok(Number(st['cmi.progress_measure']) > 0 && Number(st['cmi.progress_measure']) < 1); ok('[LMS-04] progress_measure ' + st['cmi.progress_measure']); }
      assert.equal(st[K.raw], undefined); ok('[LMS-07] no score before the assessment');
      // leave from the Chapters menu
      await p.click('[data-act="chapters"]'); await p.click('[data-leave]');
      assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Stay'); ok('[SH-15] Leave dialog: focus on the safe action');
      await p.click('dialog [data-go]');
      st = await p.evaluate(() => __store); const calls = await p.evaluate(() => __calls);
      assert.equal(st[K.exit], 'suspend'); assert.ok(st[K.time]); assert.equal(calls[calls.length - 1], 'terminate'); assert.equal(calls.filter(c => c === 'terminate').length, 1);
      if (ver === '2004') assert.equal(st['adl.nav.request'], 'suspendAll');
      assert.equal(st[K.status], 'incomplete'); ok('[LMS-13 SH-15] Leave: exit=suspend, session time ' + st[K.time] + ', one terminate, still incomplete');
      assert.ok((await p.textContent('#main')).includes('Your progress is saved.')); await p.close();

      // relaunch with what the LMS kept
      p = await open(st); assert.ok((await p.textContent('#gate-go')).startsWith('Resume')); await p.click('#gate-go');
      assert.ok((await p.textContent('#main')).includes('Why Good People Commit Fraud')); ok('[LMS-05 SH-07] relaunch resumes on the same screen');
      // a re-upload removed the screen the learner was on: fall back safely, never crash
      await p.close(); const moved = Object.assign({}, st, { 'cmi.suspend_data': JSON.stringify({ v: 1, m: 'gone-screen', c: 'gone-screen', a: { 'gone-screen': 'x' }, k: 0, s: [0, 0, 0], p: 1, f: 0 }) });
      p = await open(moved); await p.click('#gate-go'); assert.equal(await p.evaluate(() => __course.engine.current), 0); assert.deepEqual(await p.evaluate(() => __course.state.data.a), {}); ok('[SH-08] unknown screen id falls back to the start');
      await p.close();
      // progress saved on z-stub, the one end placeholder before 1 Dec 2026, resumes on the closing screen that replaced it, not at the start
      const old = Object.assign({}, st, { 'cmi.suspend_data': JSON.stringify({ v: 1, m: 'z-stub', c: 'z-stub', a: {}, k: 0, s: [100, 1, 1], p: 1, f: 0 }) });
      p = await open(old); await p.click('#gate-go');
      assert.equal(await p.evaluate(() => COURSE.screens[__course.engine.current].id), 'z-closing'); assert.equal(await p.evaluate(() => __course.engine.chapterState('takeaways')), 'done');
      ok('[SH-08] progress saved on the old end placeholder z-stub resumes on z-closing, with the takeaways before it open'); await p.close();
    });

    test('the result, Finish, and reopening after Finish', { tag: ['@LMS-08', '@LMS-09', '@LMS-10', '@LMS-14', '@LMS-18', '@LMS-02', '@SH-18', '@FN-03', '@FN-05'] }, async ({ browser }) => {
      const open = opener(browser);
      let p = await open({}); await p.click('#gate-go');
      await p.evaluate(() => __course.scorm.setResult(70, false)); let st = await p.evaluate(() => __store);
      assert.equal(st[K.raw], '70'); if (ver === '1.2') assert.equal(st[K.status], 'failed'); else { assert.equal(st['cmi.success_status'], 'failed'); assert.equal(st[K.status], 'incomplete'); assert.equal(st['cmi.score.scaled'], '0.70'); }
      ok('[LMS-08] fail: score 70 recorded, not completed');
      await p.evaluate(() => __course.scorm.setResult(90, true)); st = await p.evaluate(() => __store);
      assert.equal(st[K.raw], '90'); if (ver === '1.2') assert.equal(st[K.status], 'passed'); else { assert.equal(st[K.status], 'completed'); assert.equal(st['cmi.success_status'], 'passed'); } ok('[LMS-09] pass after a fail: score 90, and the pass and completion reach the LMS at once');
      await p.evaluate(() => __course.scorm.setResult(40, false)); st = await p.evaluate(() => __store); assert.equal(st[K.raw], '90'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed'); ok('[LMS-10] a later fail changes nothing in the LMS');
      // the learner reaches the closing screen and presses Finish (FN-03): the real button, not the adapter's call
      await p.evaluate(() => { const d = __course.state.data, z = COURSE.screens.findIndex(s => s.id === 'z-closing'); d.s = [90, 1, 1]; d.m = z; __course.engine.go(z); });
      await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
      const n0 = await p.evaluate(() => __calls.length); await p.click('[data-act="next"]'); await p.waitForSelector('.t-byeb');
      const sentByFinish = await p.evaluate(n => __calls.slice(n).filter(c => /score|status=|success/.test(c)).length, n0); assert.equal(sentByFinish, 0); st = await p.evaluate(() => __store);
      assert.equal(JSON.parse(st['cmi.suspend_data']).f, 1); assert.equal(JSON.parse(st['cmi.suspend_data']).c, ''); if (ver === '2004') assert.equal(Number(st['cmi.progress_measure']), 1);
      ok('[FN-03] Finish on the closing screen marks the course finished (progress 1) and its place course home');
      assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed'); if (ver === '2004') { assert.equal(st['cmi.success_status'], 'passed'); assert.equal(st['adl.nav.request'], 'exitAll'); }
      assert.equal(st[K.exit], 'suspend'); assert.equal(await p.evaluate(() => __calls.filter(c => c === 'terminate').length), 1);
      ok('[LMS-14 LMS-18] Finish sends no result and suspends the attempt: the record stays ' + (ver === '1.2' ? 'passed' : 'completed + passed') + ', exit=suspend' + (ver === '2004' ? ', exitAll so the LMS rolls the result up' : '')); await p.close();
      // reopened after Finish: the LMS resumes the same attempt, so nothing is written over the pass
      const kept = Object.assign({}, st, { [entry]: 'resume' }); delete kept['adl.nav.request'];
      p = await open(kept); const after = await p.evaluate(() => ({ st: Object.assign({}, __store), sets: __calls.filter(c => /status=|success|score/.test(c)) }));
      assert.deepEqual(after.sets, []); assert.equal(after.st[K.status], ver === '1.2' ? 'passed' : 'completed');
      ok('[LMS-18 LMS-02] reopened as the same attempt: launch writes no status or score over the pass; still ' + (ver === '1.2' ? 'passed' : 'completed and passed'));
      assert.equal((await p.textContent('#gate-go')).trim(), 'Resume course'); await p.click('#gate-go'); await p.waitForSelector('#home-t');
      assert.ok((await p.textContent('#main')).includes('Course complete')); ok('[FN-05] reopened after Finish: "Resume course" opens course home, complete'); await p.close();
      // the switch for an LMS that needs Finish to end the attempt
      p = await open({}, 0, { finishEndsAttempt: true });
      await p.evaluate(() => { __course.scorm.setResult(90, true); __course.scorm.finish(true, true); }); st = await p.evaluate(() => __store);
      if (ver === '1.2') assert.equal(st[K.exit], ''); else { assert.equal(st[K.exit], 'normal'); assert.equal(st['adl.nav.request'], 'exitAll'); }
      ok('[LMS-14] with finishEndsAttempt: Finish ends the attempt (' + (ver === '1.2' ? 'exit empty' : 'exit normal, exitAll') + ')'); await p.close();
      p = await open({}, 0, { finishEndsAttempt: true }); await p.evaluate(() => __course.scorm.finish(true, true)); st = await p.evaluate(() => __store); assert.equal(st[K.exit], 'suspend'); await p.close();
      ok('[LMS-14] Finish on a course that is not complete still suspends, also with the switch');
    });

    test('browse and review mode record nothing', { tag: ['@LMS-23', '@SH-18'] }, async ({ browser }) => {
      const open = opener(browser);
      for (const mode of ['browse', 'review']) {
        const p = await open({ [ver === '1.2' ? 'cmi.core.lesson_mode' : 'cmi.mode']: mode }); await p.click('#gate-go');
        // course home says it in its hero, not in the notice row (the row made the main button fall below a 1280 × 720 window); a warning that comes and goes leaves no row
        assert.deepEqual(await p.evaluate(() => ({ row: !document.getElementById('notice').hidden, line: (document.querySelector('.sf-hero .t-review-line') || {}).textContent })), { row: false, line: 'Review visit · nothing is recorded' });
        await p.evaluate(() => { SF.chrome.notice('sound'); SF.chrome.clearNotice('sound'); }); await p.waitForTimeout(50);
        assert.equal(await p.evaluate(() => document.getElementById('notice').hidden), true);
        await p.evaluate(() => { const d = __course.state.data, r = COURSE.screens.findIndex(s => s.id === 'a-result'); COURSE.screens.filter(s => s.template === 'question').forEach(q => { d.a[q.id] = q.correct; }); d.m = r; __course.engine.go(r); });
        assert.equal(await p.locator('#main h1').textContent(), 'You passed.');
        // the learner has gone on: the review notice has left (information, the Style guide's Notice) and a warning that comes and goes does not bring it back
        assert.equal(await p.evaluate(() => document.getElementById('notice').hidden), true);
        await p.evaluate(() => { SF.chrome.notice('sound'); SF.chrome.clearNotice('sound'); }); await p.waitForTimeout(50);
        assert.equal(await p.evaluate(() => document.getElementById('notice').hidden), true);
        await p.evaluate(() => __course.engine.leave());
        const sets = await p.evaluate(() => __calls.filter(c => c.startsWith('set ') || c === 'commit'));
        assert.deepEqual(sets, ver === '2004' ? ['set adl.nav.request=exitAll'] : []); assert.equal(await p.evaluate(() => __calls.filter(c => c === 'terminate').length), 1); assert.ok(await p.locator('#notice .sf-notice--warning').count() === 0);
        assert.equal(await p.textContent('#main h1'), 'You’ve left the review.'); assert.equal(await p.evaluate(() => document.getElementById('notice').hidden), true);
        assert.ok((await p.textContent('#main')).includes('Nothing from this visit is recorded, so your record stays as it was.'));   // the goodbye screen says it itself
        await p.close();
        // a return to a screen: the notice row says it there (role status); a warning in its place, then gone: back quietly (no role, so it is not
        // read a second time); the learner goes on: it leaves, and a warning held across the change brings nothing back once it goes
        const base = await open({}); await base.click('#gate-go');
        await base.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c2-triangle'); __course.state.data.m = i + 1; __course.engine.go(i); __course.state.save(); });
        const kept = await base.evaluate(() => __store); await base.close();
        const q = await open(Object.assign({}, kept, { [entry]: 'resume', [ver === '1.2' ? 'cmi.core.lesson_mode' : 'cmi.mode']: mode })); await q.click('#gate-go');
        await q.waitForFunction(() => document.querySelector('#notice [role]'));
        assert.deepEqual(await q.evaluate(() => ({ at: COURSE.screens[__course.engine.current].id, role: document.querySelector('#notice [role]').getAttribute('role'), text: document.getElementById('notice').textContent.slice(0, 40), line: !!document.querySelector('.t-review-line') })),
          { at: 'c2-triangle', role: 'status', text: 'You’re viewing this course in review mod', line: false });
        await q.evaluate(() => SF.chrome.notice('sound')); assert.equal(await q.getAttribute('#notice [role]', 'role'), 'alert');
        await q.evaluate(() => SF.chrome.clearNotice('sound')); await q.waitForFunction(() => !document.getElementById('notice').hidden);
        assert.deepEqual(await q.evaluate(() => ({ text: document.getElementById('notice').textContent.slice(0, 40), live: document.querySelectorAll('#notice [role], #notice [aria-live]').length })),
          { text: 'You’re viewing this course in review mod', live: 0 });
        await q.evaluate(() => { SF.chrome.notice('sound'); __course.engine.go(__course.engine.current + 1); SF.chrome.clearNotice('sound'); }); await q.waitForTimeout(50);
        assert.equal(await q.evaluate(() => document.getElementById('notice').hidden), true);
        await q.close();
        // Leave from the first screen: no row on the goodbye screen, which says it itself
        const r = await open({ [ver === '1.2' ? 'cmi.core.lesson_mode' : 'cmi.mode']: mode }); await r.click('#gate-go'); await r.evaluate(() => __course.engine.leave());
        assert.equal(await r.textContent('#main h1'), 'You’ve left the review.'); assert.equal(await r.evaluate(() => document.getElementById('notice').hidden), true); assert.ok((await r.textContent('#main')).includes('Nothing from this visit is recorded, so your record stays as it was.'));
        await r.close();
      }
      ok('[LMS-23] browse and review mode: a notice says nothing is recorded; passing, saving and leaving send no SetValue and no Commit (2004: only exitAll, so the LMS closes the course), one Terminate, no save warning, and no screen says progress is saved');
    });

    test('the assessment through the screens: fail, look again, retake, pass', { tag: ['@LMS-08', '@SH-24', '@LMS-11', '@LMS-12', '@LMS-09', '@LMS-10', '@LMS-13', '@SH-18'] }, async ({ browser }) => {
      const p = await opener(browser)({}); await p.click('#gate-go');
      const N = await p.evaluate(() => COURSE.questions.length); assert.equal(N, 10);   /* a fail here is the first three wrong: 7 of 10 */
      const answer = async (right) => { for (let q = 0; q < N; q++) { const k = await p.evaluate(() => 'ABCD'.indexOf(COURSE.screens[__course.engine.current].correct)); await p.locator('.t-opt').nth(right || q >= 3 ? k : (k + 1) % 4).click(); await p.click('[data-act="next"]'); await p.click('[data-act="next"]'); } };
      const raws = () => p.evaluate((k) => __calls.filter(c => c.indexOf('set ' + k + '=') === 0).map(c => c.split('=')[1]).join(), K.raw);
      await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'a-q1'); __course.state.data.m = i; __course.engine.go(i); });
      await answer(false); let st = await p.evaluate(() => __store);
      assert.ok((await p.locator('#main h1').textContent()).startsWith('Not this time.')); assert.equal(st[K.raw], '70');
      if (ver === '1.2') assert.equal(st[K.status], 'failed'); else { assert.equal(st['cmi.success_status'], 'failed'); assert.equal(st[K.status], 'incomplete'); assert.equal(st['cmi.score.scaled'], '0.70'); }
      assert.equal(JSON.parse(st['cmi.suspend_data']).s.join(), '70,1,0'); ok('[LMS-08] 7 of 10 on the screens: score 70 and failed reach the LMS, not completed');
      { const hd = () => p.evaluate(() => [document.querySelectorAll('#hdr [data-act="chapters"]').length, document.querySelectorAll('#hdr [data-act="leave"]').length].join());
        const onResult = await hd(); await p.click('[data-do="review"]'); const onReview = await hd();
        await p.click('#hdr [data-act="chapters"]'); const inMenu = await p.locator('#dlg-chapters button:has-text("Leave course")').count(); await p.keyboard.press('Escape');
        await p.click('#ftr [data-act="lead"]'); assert.deepEqual([onResult, onReview, inMenu], ['1,0', '1,0', 1]); ok('[SH-24] the result and the review have the Chapters menu, with Leave course in it'); }
      await p.click('[data-do="review"]'); await p.click('#ftr [data-act="lead"]'); await p.evaluate(() => __course.engine.go(__course.engine.current));
      assert.equal(await raws(), '70'); assert.equal(await p.evaluate(() => __course.state.data.s[1]), 1); ok('[LMS-11] looking at the result again sends nothing and counts no new attempt');
      await p.click('[data-do="retake"]'); st = await p.evaluate(() => __store);
      assert.equal(JSON.parse(st['cmi.suspend_data']).m, 'a-q1'); assert.deepEqual(JSON.parse(st['cmi.suspend_data']).a, {}); ok('[LMS-12] Retake: answers cleared and progress back at question 1, saved to the LMS');
      await answer(true); st = await p.evaluate(() => __store);
      assert.equal(await p.locator('#main h1').textContent(), 'You passed.'); assert.equal(await raws(), '70,100'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed');
      if (ver === '2004') { assert.equal(st['cmi.success_status'], 'passed'); assert.equal(st['cmi.score.scaled'], '1.00'); }
      assert.equal(JSON.parse(st['cmi.suspend_data']).s.join(), '100,2,1'); assert.equal(JSON.parse(st['cmi.suspend_data']).m, await p.evaluate(() => COURSE.screens[COURSE.screens.findIndex(s => s.id === 'a-result') + 1].id)); ok('[LMS-09] 10 of 10 after the retake: score 100, passed and completed reach the LMS at the result; the next screen is open');
      await p.evaluate(() => { const d = __course.state.data, r = COURSE.screens.findIndex(s => s.id === 'a-result'); d.a['a-q1'] = 'A'; delete d.a['a-result']; __course.engine.go(r); }); st = await p.evaluate(() => __store);
      assert.equal(await raws(), '70,100'); assert.equal(st[K.raw], '100'); if (ver === '2004') assert.equal(st['cmi.success_status'], 'passed'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed'); ok('[LMS-10] a recorded pass is never lowered in the LMS');
      await p.evaluate(() => { const d = __course.state.data, r = COURSE.screens.findIndex(s => s.id === 'a-result'); d.a['a-q1'] = COURSE.screens.find(s => s.id === 'a-q1').correct; delete d.a['a-result']; __course.engine.go(r); });
      assert.equal(await raws(), '70,100'); assert.equal(await p.evaluate(() => __course.state.data.s.join()), '100,2,1'); ok('[LMS-10] scoring a passed assessment again (answer key changed, score no higher) sends nothing and counts no attempt');
      await p.evaluate(() => __course.engine.leave()); st = await p.evaluate(() => __store);
      assert.equal(st[K.exit], 'suspend'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed'); if (ver === '2004') assert.equal(st['adl.nav.request'], 'exitAll'); ok('[LMS-13] leaving after a pass, before the closing screen: still passed, exit=suspend so the learner comes back to the same place');
      await p.close();
    });

    test('closing the window keeps the place; saved progress wins over cmi.entry', { tag: ['@LMS-13', '@LMS-05', '@SH-18'] }, async ({ browser }) => {
      const open = opener(browser);
      let p = await open({}); await p.click('#gate-go'); await p.click('#home-go'); await next(p);
      await p.evaluate(() => window.dispatchEvent(new Event('pagehide'))); const st = await p.evaluate(() => __store);
      assert.equal(st[K.exit], 'suspend'); assert.match(st[K.time], ver === '1.2' ? /^\d{4}:[0-5]\d:[0-5]\d\.\d\d$/ : /^PT\d+H\d+M\d+(\.\d{1,2})?S$/); assert.equal(st['adl.nav.request'], undefined);
      await p.evaluate(() => { window.dispatchEvent(new Event('beforeunload')); window.dispatchEvent(new Event('pagehide')); __course.state.save(); }); assert.equal(await p.evaluate(() => __calls.filter(c => c === 'terminate').length), 1); assert.equal(await p.evaluate(() => __calls[__calls.length - 1]), 'terminate'); assert.equal(JSON.parse(st['cmi.suspend_data']).c, 'c1-who');
      ok('[LMS-13] closing the window: exit=suspend, session time in the standard format, no suspendAll, the session ended once and nothing is sent after it, the screen kept'); await p.close();
      // the LMS says this is a first entry but holds progress: the progress wins
      p = await open({ [entry]: 'ab-initio', 'cmi.suspend_data': st['cmi.suspend_data'] }); await p.click('#gate-go');
      assert.equal(await p.evaluate(() => COURSE.screens[__course.engine.current].id), 'c1-who'); ok('[LMS-05] progress is read from suspend_data whatever cmi.entry says'); await p.close();
    });

    test('Initialize refused: the course runs and says nothing will be recorded', { tag: ['@LMS-21', '@SH-18'] }, async ({ browser }) => {
      // the LMS is there but will not start the session (already open in another tab): the learner is told
      const p = await opener(browser)({ __init: 'false' }); assert.ok((await p.textContent('#notice')).includes('isn’t connected to the learning platform')); await p.click('#gate-go'); assert.ok((await p.textContent('#notice')).includes('won’t be recorded'));
      ok('[LMS-21] Initialize refused: the course runs and the warning that nothing will be recorded stays');
      await p.close();
      // refused, and every commit fails too: the saves still go out, but no save warning is raised, so nothing retries every 10 s
      const q = await opener(browser)({ __init: 'false' }, 1e6); await q.click('#gate-go');
      await q.evaluate(() => { const r = COURSE.screens.findIndex(s => s.id === 'a-result'), d = __course.state.data; COURSE.screens.filter(s => s.template === 'question').forEach(x => { d.a[x.id] = x.correct; }); d.m = r; __course.engine.go(1); __course.engine.go(r); });
      assert.equal(await q.locator('#main h1').textContent(), 'You passed.');
      const commits = () => q.evaluate(() => __calls.filter(c => c === 'commit').length), n = await commits();
      assert.ok(n > 0, 'the saves still go out');
      await q.waitForTimeout(10600); assert.equal(await commits(), n, 'a save was retried');
      assert.ok((await q.textContent('#notice')).includes('won’t be recorded'));
      ok('[LMS-21] a refused session still sends, but a failed save raises no warning and is not retried every 10 s'); await q.close();
      // and no screen says progress is saved: the gate, Help, the Leave dialog and the goodbye screen say nothing is recorded (LMS-19)
      const w = await opener(browser)({ __init: 'false' });
      const gate = await w.textContent('#main'); assert.ok(!/progress is saved/i.test(gate) && /nothing from this visit is recorded/i.test(gate), gate);
      await w.click('#gate-go'); await w.locator('#home-t').waitFor();
      const help = await w.evaluate(() => { SF.chrome.openHelp ? SF.chrome.openHelp() : document.querySelector('[data-act="help"]').click(); return document.getElementById('dlg-help').textContent; });
      assert.ok(!/progress is saved/i.test(help) && /nothing from this visit is recorded/i.test(help), help);
      await w.evaluate(() => document.getElementById('dlg-help').close());
      const leave = await w.evaluate(() => { document.querySelector('[data-act="leave"]').click(); return document.getElementById('dlg-leave').textContent; });
      assert.ok(!/progress is saved|saves your place/i.test(leave) && /nothing (from it )?is recorded/i.test(leave), leave);
      await w.evaluate(() => { document.getElementById('dlg-leave').close(); __course.engine.leave(); });
      const bye = await w.textContent('#main h1'); assert.ok(!/progress is saved/i.test(bye), bye);
      ok('[LMS-21 LMS-19] a refused session: the gate, Help, the Leave dialog and the goodbye screen say nothing is recorded, none that progress is saved'); await w.close();
    });

    test('a completion the LMS holds when the saved progress is lost: a fail counts no attempt and is not a failed save', { tag: ['@LMS-10', '@SH-18'] }, async ({ browser }) => {
      const done = ver === '1.2' ? { 'cmi.core.lesson_status': 'passed', [K.raw]: '90' } : { 'cmi.completion_status': 'completed', 'cmi.success_status': 'passed', [K.raw]: '90' };
      const p = await opener(browser)(done); await p.click('#gate-go');
      await p.evaluate(() => { const r = COURSE.screens.findIndex(s => s.id === 'a-result'), d = __course.state.data; COURSE.screens.filter(s => s.template === 'question').forEach(q => { d.a[q.id] = q.correct === 'A' ? 'B' : 'A'; }); d.m = r; __course.engine.go(r); });
      assert.ok((await p.locator('#main h1').textContent()).startsWith('Not this time.'));
      const st = await p.evaluate(() => __store), sent = await p.evaluate(() => __calls.filter(c => /status=|success|score/.test(c)));
      assert.deepEqual(sent, []); assert.equal(st[K.raw], '90');
      assert.equal(await p.evaluate(() => __course.state.data.s.join()), '0,0,0');
      assert.equal(await p.evaluate(() => __course.state.data.a['a-result']), '0');   // handled: opening the result again does not try to send it again
      assert.equal(await p.locator('#notice .sf-notice--warning').count(), 0);
      ok('[LMS-10] the LMS holds a completion and the saved progress is lost: a fail sends no score or status, counts no attempt, is marked as handled, and raises no save warning');
      // a pass no higher than the held 90 (8 of 10): nothing sent, no attempt counted, but the course knows it is passed
      await p.evaluate(() => { const r = COURSE.screens.findIndex(s => s.id === 'a-result'), d = __course.state.data, Q = COURSE.screens.filter(s => s.template === 'question'); Q.forEach((x, k) => { d.a[x.id] = k < 8 ? x.correct : (x.correct === 'A' ? 'B' : 'A'); }); delete d.a['a-result']; __course.engine.go(r); });
      assert.equal(await p.locator('#main h1').textContent(), 'You passed.');
      assert.deepEqual(await p.evaluate(() => __calls.filter(c => /^set .*(status|success|score)/.test(c))), []); assert.equal(await p.evaluate((k) => __store[k], K.raw), '90');
      assert.equal(await p.evaluate(() => __course.state.data.s.join()), '80,0,1');
      ok('[LMS-10] a pass no higher than the held score: nothing sent, no attempt counted, and the course records it as passed'); await p.close();
    });

    test('the LMS refuses the score: sent again when the result is opened again', { tag: ['@LMS-22', '@SH-18'] }, async ({ browser }) => {
      const p = await opener(browser)({}); await p.click('#gate-go'); await p.evaluate((k) => { window.__refuse = k; const d = __course.state.data, r = COURSE.screens.findIndex(s => s.id === 'a-result'); COURSE.screens.filter(s => s.template === 'question').forEach(q => { d.a[q.id] = q.correct; }); d.m = r; __course.engine.go(r); }, K.raw);
      let st = await p.evaluate(() => __store); assert.equal(st[K.raw], undefined); assert.equal(await p.evaluate(() => __course.state.data.a['a-result']), undefined); assert.equal(await p.evaluate(() => __course.state.data.s.join()), '0,0,0');
      await p.evaluate(() => { window.__refuse = null; __course.engine.go(__course.engine.current); }); st = await p.evaluate(() => __store);
      assert.equal(st[K.raw], '100'); assert.equal(await p.evaluate(() => __course.state.data.s.join()), '100,1,1'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed');
      ok('[LMS-22] the LMS refuses the score: the attempt is not marked as sent; opening the result again sends it once'); await p.close();
    });

    test('saved progress that cannot be read: the course opens, plays and saves', { tag: ['@SH-22', '@SH-18'] }, async ({ browser }) => {
      const open = opener(browser);
      for (const bad of ['{{{not json', '{"v":1,"m":"c2-stub","c":"c2-intro","a":null,"s":5,"p":"x"}', '{"v":1,"m":7,"c":{},"a":{"c3-inbox":{"x":1},"nope":"a"},"k":"z"}', '[1,2,3]', '{"v":2,"m":"c2-stub"}']) {
        const p = await open({ 'cmi.suspend_data': bad }); await p.click('#gate-go');
        const r = await p.evaluate(() => { const d = __course.state.data; __course.state.save(); return { a: d.a && typeof d.a === 'object' && !Array.isArray(d.a) && Object.keys(d.a).length, s: Array.isArray(d.s) && d.s.length, p: typeof d.p, m: typeof d.m, h1: document.querySelectorAll('#main h1').length, notice: document.querySelector('#notice').textContent }; });
        assert.deepEqual(r, { a: 0, s: 3, p: 'number', m: 'number', h1: 1, notice: r.notice }, bad); assert.ok(!/saved|error/i.test(r.notice) || /Welcome back/.test(r.notice), r.notice);
        if (await p.locator('#home-go').count()) await p.click('#home-go'); await next(p); await p.close();
      }
      ok('[SH-22] saved progress that cannot be read (5 broken forms): the course opens, plays and saves');
    });

    test('the LMS refuses to save: warn, then recover; Start over', { tag: ['@LMS-06', '@SH-16', '@LMS-20', '@SH-18'] }, async ({ browser }) => {
      const p = await opener(browser)({}, 3); await p.click('#gate-go');
      assert.ok((await p.textContent('#notice')).includes('couldn’t be saved')); ok('[LMS-06] failed save shows the warning');
      await p.evaluate(() => { window.__fail = 0; __course.state.save(); }); assert.ok(await p.locator('#notice').isHidden()); ok('[LMS-06] warning clears when saving works again');
      await p.evaluate(() => { window.__refuse = 'cmi.suspend_data'; __course.state.save(); }); assert.ok((await p.textContent('#notice')).includes('couldn’t be saved')); ok('[LMS-06] the LMS refuses the progress data: the warning shows although the commit succeeded');
      await p.evaluate(() => { SF.chrome.notice('review'); SF.chrome.notice('sound'); }); assert.ok((await p.textContent('#notice')).includes('couldn’t be saved')); assert.equal(await p.locator('#notice [role]').count(), 1); ok('[LMS-06] no other notice replaces the save warning');
      await p.evaluate(() => { window.__refuse = null; __course.state.save(); }); assert.ok(await p.locator('#notice').isHidden()); ok('[LMS-06] the warning clears when the LMS accepts the data again');
      // start over
      await p.click('#home-go'); await next(p); await p.evaluate(() => __course.engine.home());
      await p.click('#home-reset'); await p.click('dialog [data-go]');
      assert.equal(await p.evaluate(() => __course.state.data.m), 0); assert.ok((await p.textContent('#home-go')).startsWith('Start course')); ok('[SH-16] Start over clears progress after confirming');
      await p.evaluate(() => { const d = __course.state.data; d.s = [50, 1, 0]; d.m = 3; d.a['c3-inbox'] = 'a'; __course.scorm.setResult(50, false); __course.engine.home(); window.__calls.length = 0; });
      await p.click('#home-reset'); await p.click('dialog [data-go]'); const st = await p.evaluate(() => __store);
      assert.deepEqual(await p.evaluate(() => ({ m: __course.state.data.m, a: Object.keys(__course.state.data.a).length, s: __course.state.data.s.join(), sent: __calls.filter(c => /score|status=|success/.test(c)).length })), { m: 0, a: 0, s: '50,1,0', sent: 0 });
      assert.equal(st[K.raw], '50'); assert.equal(JSON.parse(st['cmi.suspend_data']).s.join(), '50,1,0'); assert.equal(JSON.parse(st['cmi.suspend_data']).m, 'c1-intro');
      ok('[LMS-20] Start over after a fail: place and answers cleared and saved, no result sent, attempts and best score kept');
      await p.close();
    });
  });
}

// opened inside another page with no LMS API: the learner is told nothing will be recorded
test('framed with no LMS API: a warning that nothing will be recorded; none in the web preview or on its own', { tag: ['@LMS-19', '@SH-18'] }, async ({ browser }) => {
  const errors = [];
  const frameUrl = 'file://' + path.resolve(__dirname, '../test/fixtures/frame.html');
  const inFrame = async (init) => { const p = await newPage(browser, { viewport: { width: 1300, height: 760 }, reducedMotion: 'no-preference' }); p.on('pageerror', e => errors.push(String(e))); if (init) await p.addInitScript(init); await p.goto(frameUrl); const f = p.frames()[1]; await f.waitForSelector('#gate-go'); return [p, f]; };
  let [p, f] = await inFrame();
  assert.equal(await f.evaluate(() => __course.scorm.isMock), true); assert.ok((await f.textContent('#notice')).includes('isn’t connected to the learning platform')); assert.equal(await f.getAttribute('#notice [role]', 'role'), 'alert');
  await f.click('#gate-go'); await f.click('#home-go'); await f.evaluate(() => { SF.chrome.notice('review'); SF.chrome.notice('save'); SF.chrome.clearNotice('save'); SF.chrome.clearNotice('review'); });
  assert.ok((await f.textContent('#notice')).includes('won’t be recorded')); assert.equal(await f.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0);
  ok('[LMS-19] framed with no LMS API: the course runs, and a warning that nothing will be recorded stays on every screen');
  assert.equal(await f.evaluate(() => __course.scorm.unrecorded), true);
  const leave = await f.evaluate(() => { __course.engine.home(); document.querySelector('[data-act="leave"]').click(); return document.getElementById('dlg-leave').textContent; });
  assert.ok(!/progress is saved/i.test(leave) && /Nothing from it is recorded/.test(leave), leave);
  ok('[LMS-19] framed with no LMS API: the Leave dialog says nothing is recorded, not that progress is saved'); await p.close();
  [p, f] = await inFrame(() => { window.COURSE_PREVIEW = true; }); assert.ok(await f.locator('#notice').isHidden()); await p.close();
  p = await newPage(browser, { reducedMotion: 'no-preference' }); await p.goto(url); assert.ok(await p.locator('#notice').isHidden()); await p.close();
  ok('[LMS-19] no warning in the web preview, or when the course is opened on its own');
  assert.deepEqual(errors, []);
});
