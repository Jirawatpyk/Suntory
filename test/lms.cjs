/* Tests the course against a fake LMS that records every SCORM call, for SCORM 1.2 and 2004.
   Usage: node test/lms.cjs  (needs Playwright) */
const { chromium } = require('playwright'); const path = require('path'); const assert = require('assert');
const url = 'file://' + path.resolve(__dirname, '../src/index.html') + '?fast=1';
const ok = (n) => console.log('  ok  ' + n);
function fakeLMS(o) {
  const version = o.version, store = o.store, failCommits = o.fail;
  window.COURSE_CFG = { version: version, passMark: 0.8 };
  window.__calls = []; window.__store = store; window.__fail = failCommits;
  const g = (k) => { __calls.push('get ' + k); return __store[k] == null ? '' : String(__store[k]); };
  const s = (k, v) => { __calls.push('set ' + k + '=' + v); __store[k] = String(v); return 'true'; };
  const c = () => { __calls.push('commit'); if (window.__fail > 0) { window.__fail--; return 'false'; } return 'true'; };
  const i = () => { __calls.push('init'); return 'true'; }, t = () => { __calls.push('terminate'); return 'true'; }, z = () => '0', e = () => '';
  if (version === '1.2') window.API = { LMSInitialize: i, LMSFinish: t, LMSGetValue: g, LMSSetValue: s, LMSCommit: c, LMSGetLastError: z, LMSGetErrorString: e, LMSGetDiagnostic: e };
  else window.API_1484_11 = { Initialize: i, Terminate: t, GetValue: g, SetValue: s, Commit: c, GetLastError: z, GetErrorString: e, GetDiagnostic: e };
}
(async () => {
  const b = await chromium.launch(); const errors = [];
  for (const ver of ['1.2', '2004']) {
    console.log('SCORM ' + ver);
    const K = ver === '1.2'
      ? { status: 'cmi.core.lesson_status', exit: 'cmi.core.exit', time: 'cmi.core.session_time', loc: 'cmi.core.lesson_location', raw: 'cmi.core.score.raw' }
      : { status: 'cmi.completion_status', exit: 'cmi.exit', time: 'cmi.session_time', loc: 'cmi.location', raw: 'cmi.score.raw' };
    const open = async (store, fail = 0) => { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); await p.addInitScript(fakeLMS, { version: ver, store: store, fail: fail }); await p.goto(url); return p; };
    const next = async (p) => { await p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled')); await p.click('[data-act="next"]'); };

    let p = await open({ [ver === '1.2' ? 'cmi.core.student_name' : 'cmi.learner_name']: 'Tan, Mei Ling' });
    assert.equal(await p.evaluate(() => __course.scorm.isMock), false); ok('finds the LMS API, no mock');
    let st = await p.evaluate(() => __store); assert.equal(st[K.status], 'incomplete'); ok('status is incomplete on first launch');
    await p.click('#gate-go'); await p.click('#home-go'); await next(p); await next(p);   // now on the chapter 2 intro
    st = await p.evaluate(() => __store);
    const saved = JSON.parse(st['cmi.suspend_data']); assert.equal(saved.c, 'c2-intro'); assert.equal(saved.m, 'c2-stub'); ok('suspend_data stores screen ids: ' + st['cmi.suspend_data']);
    if (ver === '2004') { assert.ok(Number(st['cmi.progress_measure']) > 0 && Number(st['cmi.progress_measure']) < 1); ok('progress_measure ' + st['cmi.progress_measure']); }
    assert.equal(st[K.raw], undefined); ok('no score before the assessment');
    // leave from the Chapters menu
    await p.click('[data-act="chapters"]'); await p.click('[data-leave]');
    assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Stay'); ok('Leave dialog: focus on the safe action');
    await p.click('dialog [data-go]');
    st = await p.evaluate(() => __store); const calls = await p.evaluate(() => __calls);
    assert.equal(st[K.exit], 'suspend'); assert.ok(st[K.time]); assert.equal(calls[calls.length - 1], 'terminate'); assert.equal(calls.filter(c => c === 'terminate').length, 1);
    if (ver === '2004') assert.equal(st['adl.nav.request'], 'suspendAll');
    assert.equal(st[K.status], 'incomplete'); ok('Leave: exit=suspend, session time ' + st[K.time] + ', one terminate, still incomplete');
    assert.ok((await p.textContent('#main')).includes('Your progress is saved.')); await p.close();

    // relaunch with what the LMS kept
    p = await open(st); assert.ok((await p.textContent('#gate-go')).startsWith('Resume')); await p.click('#gate-go');
    assert.ok((await p.textContent('#main')).includes('Why Good People Commit Fraud')); ok('relaunch resumes on the same screen');
    // a re-upload removed the screen the learner was on: fall back safely, never crash
    await p.close(); const moved = Object.assign({}, st, { 'cmi.suspend_data': JSON.stringify({ v: 1, m: 'gone-screen', c: 'gone-screen', a: { 'gone-screen': 'x' }, k: 0, s: [0, 0, 0], p: 1, f: 0 }) });
    p = await open(moved); await p.click('#gate-go'); assert.equal(await p.evaluate(() => __course.engine.current), 0); assert.deepEqual(await p.evaluate(() => __course.state.data.a), {}); ok('unknown screen id falls back to the start');
    await p.close();

    // result and completion
    p = await open({}); await p.click('#gate-go');
    await p.evaluate(() => __course.scorm.setResult(70, false)); st = await p.evaluate(() => __store);
    assert.equal(st[K.raw], '70'); if (ver === '1.2') assert.equal(st[K.status], 'failed'); else { assert.equal(st['cmi.success_status'], 'failed'); assert.equal(st[K.status], 'incomplete'); assert.equal(st['cmi.score.scaled'], '0.70'); }
    ok('fail: score 70 recorded, not completed');
    await p.evaluate(() => __course.scorm.setResult(90, true)); st = await p.evaluate(() => __store);
    assert.equal(st[K.raw], '90'); if (ver === '1.2') assert.equal(st[K.status], 'passed'); else { assert.equal(st[K.status], 'completed'); assert.equal(st['cmi.success_status'], 'passed'); } ok('pass after a fail: score 90, and the pass and completion reach the LMS at once');
    await p.evaluate(() => __course.scorm.setResult(40, false)); st = await p.evaluate(() => __store); assert.equal(st[K.raw], '90'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed'); ok('a later fail changes nothing in the LMS');
    await p.evaluate(() => { __course.scorm.complete(); __course.scorm.finish(true, true); }); st = await p.evaluate(() => __store);
    if (ver === '1.2') { assert.equal(st[K.status], 'passed'); assert.equal(st[K.exit], ''); } else { assert.equal(st[K.status], 'completed'); assert.equal(st['cmi.success_status'], 'passed'); assert.equal(st[K.exit], 'normal'); assert.equal(st['adl.nav.request'], 'exitAll'); }
    ok('Finish: ' + (ver === '1.2' ? 'passed' : 'completed + passed, exitAll')); await p.close();

    // the assessment through the screens: fail, look again, retake, pass
    p = await open({}); await p.click('#gate-go');
    const answer = async (right) => { for (let q = 0; q < 2; q++) { const k = await p.evaluate(() => 'ABCD'.indexOf(COURSE.screens[__course.engine.current].correct)); await p.locator('.sf-option').nth(right || q ? k : (k + 1) % 4).click(); await p.click('[data-act="next"]'); await p.click('[data-act="next"]'); } };
    const raws = () => p.evaluate((k) => __calls.filter(c => c.indexOf('set ' + k + '=') === 0).map(c => c.split('=')[1]).join(), K.raw);
    await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'a-q1'); __course.state.data.m = i; __course.engine.go(i); });
    await answer(false); st = await p.evaluate(() => __store);
    assert.ok((await p.locator('#main h1').textContent()).startsWith('Not this time.')); assert.equal(st[K.raw], '50');
    if (ver === '1.2') assert.equal(st[K.status], 'failed'); else { assert.equal(st['cmi.success_status'], 'failed'); assert.equal(st[K.status], 'incomplete'); assert.equal(st['cmi.score.scaled'], '0.50'); }
    assert.equal(JSON.parse(st['cmi.suspend_data']).s.join(), '50,1,0'); ok('1 of 2 on the screens: score 50 and failed reach the LMS, not completed');
    await p.click('[data-do="review"]'); await p.click('[data-do="result"]'); await p.evaluate(() => __course.engine.go(__course.engine.current));
    assert.equal(await raws(), '50'); assert.equal(await p.evaluate(() => __course.state.data.s[1]), 1); ok('looking at the result again sends nothing and counts no new attempt');
    await p.click('[data-do="retake"]'); st = await p.evaluate(() => __store);
    assert.equal(JSON.parse(st['cmi.suspend_data']).m, 'a-q1'); assert.deepEqual(JSON.parse(st['cmi.suspend_data']).a, {}); ok('Retake: answers cleared and progress back at question 1, saved to the LMS');
    await answer(true); st = await p.evaluate(() => __store);
    assert.equal(await p.locator('#main h1').textContent(), 'You passed.'); assert.equal(await raws(), '50,100'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed');
    if (ver === '2004') { assert.equal(st['cmi.success_status'], 'passed'); assert.equal(st['cmi.score.scaled'], '1.00'); }
    assert.equal(JSON.parse(st['cmi.suspend_data']).s.join(), '100,2,1'); assert.equal(JSON.parse(st['cmi.suspend_data']).m, 'z-stub'); ok('2 of 2 after the retake: score 100, passed and completed reach the LMS at the result; the next screen is open');
    await p.evaluate(() => { const d = __course.state.data, r = COURSE.screens.findIndex(s => s.id === 'a-result'); d.a['a-q1'] = 'A'; delete d.a['a-result']; __course.engine.go(r); }); st = await p.evaluate(() => __store);
    assert.equal(await raws(), '50,100'); assert.equal(st[K.raw], '100'); if (ver === '2004') assert.equal(st['cmi.success_status'], 'passed'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed'); ok('a recorded pass is never lowered in the LMS');
    await p.evaluate(() => __course.engine.leave()); st = await p.evaluate(() => __store);
    assert.equal(st[K.exit], 'suspend'); assert.equal(st[K.status], ver === '1.2' ? 'passed' : 'completed'); if (ver === '2004') assert.equal(st['adl.nav.request'], 'suspendAll'); ok('leaving after a pass, before the closing screen: still passed, exit=suspend so the learner comes back to the same place');
    await p.close();

    // the LMS refuses to save: warn, then recover
    p = await open({}, 3); await p.click('#gate-go');
    assert.ok((await p.textContent('#notice')).includes('couldn’t be saved')); ok('failed save shows the warning');
    await p.evaluate(() => { window.__fail = 0; __course.state.save(); }); assert.ok(await p.locator('#notice').isHidden()); ok('warning clears when saving works again');
    // start over
    await p.click('#home-go'); await next(p); await p.evaluate(() => __course.engine.home());
    await p.click('#home-reset'); await p.click('dialog [data-go]');
    assert.equal(await p.evaluate(() => __course.state.data.m), 0); assert.ok((await p.textContent('#home-go')).startsWith('Start course')); ok('Start over clears progress after confirming');
    await p.close();
  }
  assert.deepEqual(errors, []); ok('no console errors');
  await b.close(); console.log('All LMS tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
