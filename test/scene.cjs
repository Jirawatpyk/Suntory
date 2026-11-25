/* T03 Story scene, with the Chapter 4 screens. Usage: node test/scene.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html');
  const b = await chromium.launch(); const errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const open = async (vp, query) => {
    const p = await b.newPage({ viewport: vp });
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base + query); await p.click('#gate-go');
    await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = i; __course.engine.go(i); });
    return p;
  };
  const nextOpen = p => p.waitForFunction(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));

  // layout with no notice: the footer sits at the bottom of the stage and the screen fills the space between
  let p = await open({ width: 1280, height: 720 }, '?fast=1');
  const lay = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const s = r('#stage'), h = r('#hdr'), m = r('#main'), f = r('#ftr');
    return { footer: Math.round(s.bottom - f.bottom), main: Math.round(m.top - h.bottom), fill: Math.round(f.top - m.bottom), scroll: document.documentElement.scrollHeight - innerHeight }; });
  assert.deepEqual(lay, { footer: 0, main: 0, fill: 0, scroll: 0 }, JSON.stringify(lay)); ok('[LY-01] 1280 x 720: header, scene and footer fit with no scrolling');
  const fit = await p.evaluate(() => { const s = document.querySelector('.sf-scene').getBoundingClientRect(); return { ratio: +(s.width / s.height).toFixed(2), inside: s.bottom <= document.querySelector('#ftr').getBoundingClientRect().top }; });
  assert.deepEqual(fit, { ratio: 2.22, inside: true }); ok('[LY-07] scene keeps its 1232 : 554 shape and stays above the footer');

  // words for screen readers; the moving picture is hidden from them
  assert.equal(await p.locator('#main h1').textContent(), 'Meet Erica');
  assert.equal(await p.locator('#main .sf-visually-hidden p').count(), 4); assert.equal(await p.getAttribute('.t-scene', 'aria-hidden'), 'true');
  assert.equal(await p.locator('.t-scene button, .t-scene a, .t-scene [tabindex]').count(), 0); ok('[SC-03] picture described and all 3 lines listed for screen readers; nothing focusable in the hidden scene');

  // lines are the VO script, word for word (spot check) and what shows is taken from the line
  const vo = await p.evaluate(() => COURSE.built[4].flatMap(s => s.vo.map(l => l.id + '|' + l.text)));
  assert.deepEqual(vo, [
    'C4-01|This is Erica. Fourteen years with the company. Reliable. Helpful. She hasn’t taken a proper holiday in years.',
    'C4-02|Leave it with me. I’ll sort it out.',
    'C4-03|If Erica approved it, it must be okay.',
    'C4-04|Trust is a good thing. But trust is never a control. An earlier approval – even Erica’s – never replaces your own checks.',
    'C4-05|Watch the requests and decisions that follow. Some may seem routine. Consider which checks are needed and whether anything deserves clarification.' ]); ok('[AU-10] Chapter 4 lines match VO script v1.2 (C4-01 to C4-05)');

  await nextOpen(p);
  assert.equal(await p.locator('.t-trait.is-on').count(), 3); assert.equal(await p.locator('.t-beat.is-on .sf-bubble').count(), 1);
  assert.equal((await p.locator('.t-beat.is-on .sf-bubble').textContent()), '“If Erica approved it, it must be okay.”'); ok('[SC-02] end of screen 1: 3 traits kept, only the last bubble shows');
  await p.click('[data-act="replay"]'); await p.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 3 && document.querySelectorAll('.t-beat.is-on .sf-bubble').length === 1 && !__course.audio.playing); ok('[AU-04] replay runs the scene again');
  await p.click('[data-act="next"]'); await nextOpen(p);
  assert.equal(await p.locator('.t-beat.is-on .sf-lesson__text').textContent(), 'Trust is never a control.'); ok('[SC-02] screen 2: lesson card stays to the end');
  await p.click('[data-act="next"]'); assert.ok((await p.textContent('#main')).includes('Red Flags')); ok('[SH-05] Next goes on to Chapter 5');
  await p.close();

  // real timing: things appear when their words are spoken, and pausing holds them
  p = await open({ width: 1280, height: 720 }, '');
  await p.waitForTimeout(400); assert.equal(await p.locator('.t-trait.is-on').count(), 0); ok('[SC-01] traits wait for their words');
  const btn = () => p.evaluate(() => { const b = document.querySelector('[data-act="pause"]'); return b.getAttribute('aria-label') + '|' + (b.querySelector('polygon') ? 'play' : 'pause') + '|' + b.hasAttribute('aria-pressed') + '|' + b.hasAttribute('aria-disabled'); });
  assert.equal(await btn(), 'Pause narration|pause|false|false');
  await p.click('[data-act="pause"]'); assert.equal(await btn(), 'Play narration|play|false|false');
  await p.waitForTimeout(2500); assert.equal(await p.locator('.t-trait.is-on').count(), 0); ok('[AU-03] pause holds the scene; the button turns into Play (icon and name, no pressed state)');
  await p.click('[data-act="pause"]'); assert.equal(await btn(), 'Pause narration|pause|false|false'); await p.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 1, null, { timeout: 4000 });
  await p.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 3, null, { timeout: 6000 }); ok('[SC-01] traits appear one by one');
  assert.equal(await p.locator('.t-beat.is-on .sf-bubble').count(), 0);
  await p.waitForFunction(() => document.querySelectorAll('.t-beat.is-on .sf-bubble').length === 1, null, { timeout: 8000 });
  assert.ok((await p.textContent('.sf-subtitle')).startsWith('Erica:')); ok('[SC-01] Erica’s bubble comes with her line and subtitle');
  // Replay while paused starts again and plays; after the last line the button offers Play, which starts the narration again
  await p.click('[data-act="pause"]'); await p.click('[data-act="replay"]');
  assert.equal(await btn(), 'Pause narration|pause|false|false'); assert.equal(await p.evaluate(() => __course.audio.playing && !__course.audio.paused), true);
  assert.ok((await p.textContent('.sf-subtitle')).startsWith('Narrator: This is Erica.')); assert.equal(await p.locator('.t-beat.is-on .sf-bubble').count(), 0); ok('[AU-04] Replay while paused starts the scene again from the first line, playing');
  await p.waitForFunction(() => document.querySelectorAll('.t-beat.is-on .sf-bubble').length === 1 && document.querySelector('.sf-subtitle').textContent.startsWith('Erica:'), null, { timeout: 15000 });
  // nothing on the scene covers Erica's face (top 30% of her picture)
  const clash = await p.evaluate(() => { const c = document.querySelector('.sf-scene__character').getBoundingClientRect(); const face = { l: c.left, r: c.right, t: c.top, b: c.top + c.height * .3 };
    return [...document.querySelectorAll('.t-beat.is-on')].filter(e => { const r = e.getBoundingClientRect(); return r.left < face.r && r.right > face.l && r.top < face.b && r.bottom > face.t; }).length; });
  assert.equal(clash, 0); ok('[LY-07] nothing covers Erica’s face');
  await p.close();

  // long lines become two-line subtitle cues
  p = await open({ width: 1280, height: 720 }, '?fast=1');
  { const state = () => p.evaluate(() => ['pause', 'replay'].map(a => { const b = document.querySelector('[data-act="' + a + '"]'); return (b.querySelector('polygon') ? 'play' : a) + ':' + b.getAttribute('aria-label') + ':' + b.hasAttribute('aria-disabled'); }).join(' '));
    await p.waitForFunction(() => !__course.audio.playing);
    assert.equal(await state(), 'play:Play narration:false replay:Replay narration:false');
    assert.equal(await p.evaluate(() => { document.querySelector('[data-act="pause"]').click(); return __course.audio.playing + ' ' + document.querySelector('[data-act="pause"]').getAttribute('aria-label'); }), 'true Pause narration');
    await p.waitForFunction(() => document.querySelectorAll('.t-trait.is-on').length === 3 && !__course.audio.playing); ok('[AU-06] after the last line the button reads Play, and Play runs the scene again');
    await p.evaluate(() => __course.engine.go(COURSE.screens.findIndex(s => s.id === 'c4-intro')));
    assert.equal(await state(), 'play:Play narration:true replay:Replay narration:true');
    await p.click('[data-act="pause"]', { force: true }); await p.click('[data-act="replay"]', { force: true }); assert.equal(await p.evaluate(() => __course.audio.playing), false); ok('[AU-07] a screen with no narration: Replay and Play are marked unavailable and do nothing');
    await p.evaluate(() => __course.engine.go(COURSE.screens.findIndex(s => s.id === 'c4-meet'))); assert.equal(await state(), 'pause:Pause narration:false replay:Replay narration:false'); await p.waitForFunction(() => !__course.audio.playing); }
  const long = 'The truth is, you can’t tell by looking. Any of them could be the one. Fraud at work is committed by people inside the organisation – often people everyone trusts. It rarely looks like a crime. It usually looks like business as usual.';
  const cues = await p.evaluate(t => __course.audio.cues(t), long);
  assert.equal(cues.length, 3); assert.equal(cues.map(c => c.text).join(' '), long); assert.ok(cues.every(c => c.text.length <= 140)); assert.equal(cues[2].end, 1); ok('[AU-08] a 42-word line (C1-07) splits into 3 cues at sentence ends, nothing lost');

  const odd = await p.evaluate(() => { const c = __course.audio.cues, j = r => r.map(x => x.text);
    const money = 'A new supplier asked us to pay the first invoice today and the amount on it was S$ 9,850.50 and nobody in the team had checked it against the order. Mr. Tan approved it anyway. Then it was paid.';
    const one = 'You only need a reasonable concern and investigations are handled professionally and in confidence by a trained team, one that reports to the audit committee and never to the manager of the person you are worried about whatever their seniority';
    const a = c(money), b = c(one);
    return { money: j(a).join(' ') === money && j(a).some(t => t.includes('S$ 9,850.50')) && j(a).some(t => t.includes('Mr. Tan')) && a[a.length - 1].end === 1,
             one: j(b).join(' ') === one && b.length > 1 && b.every(x => x.text.length <= 140) && /,$/.test(b[0].text), short: c('Short line.').length }; });
  assert.deepEqual(odd, { money: true, one: true, short: 1 }); ok('[AU-08] cues never break inside a number or after "Mr."; one long sentence breaks at a comma');

  // a notice (resume, sound problem) takes a row: the scene gets smaller, the page still does not scroll
  const withNotice = await p.evaluate(() => { SF.chrome.notice('resume', 'We’ve kept your place in Chapter 4.'); const r = e => document.querySelector(e).getBoundingClientRect();
    return { scroll: document.documentElement.scrollHeight - innerHeight, clear: r('.sf-scene').bottom <= r('#ftr').top, under: r('.sf-scene').top >= r('#notice .sf-notice').bottom }; });
  assert.deepEqual(withNotice, { scroll: 0, clear: true, under: true }); ok('[LY-05] with a notice showing, the scene still fits at 1280 x 720');

  // progress saved on a placeholder that has since become real screens stays in its chapter
  const kept = await p.evaluate(() => { const st = __course.state; st.load(JSON.stringify({ v: 1, m: 'c4-stub', c: 'c4-stub', a: {}, k: 0, s: [0, 0, 0], p: 1, f: 0 })); const id = COURSE.screens[st.data.c].id, m = COURSE.screens[st.data.m].id; st.reset(); return id + ' ' + m; });
  assert.equal(kept, 'c4-meet c4-meet'); ok('[SH-08] progress saved on the old Chapter 4 placeholder resumes at the first Chapter 4 scene');
  await p.close();

  // recorded sound (a 3 s test file served slowly): pausing or replaying while it loads must not lose the sound or cut the line short
  const http = require('http'), fs = require('fs'); const root = path.resolve(__dirname, '../src'), mp3 = fs.readFileSync(path.resolve(__dirname, 'fixtures/silence-3s.mp3'));
  const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
  const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]); const ext = f.split('.').pop();
    if (ext === 'mp3') return setTimeout(() => { r.writeHead(200, { 'Content-Type': types.mp3, 'Content-Length': mp3.length }); r.end(mp3); }, 800);
    fs.readFile(path.join(root, f === '/' ? 'index.html' : f), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(res => srv.listen(0, '127.0.0.1', res));
  const sound = async (act) => {
    const q = await b.newPage({ viewport: { width: 1280, height: 720 } }); q.on('pageerror', e => errors.push(String(e)));
    await q.addInitScript(() => { Object.defineProperty(window, 'COURSE_AUDIO', { get: () => ['C4-01'], set: () => {} }); });
    await q.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await q.click('#gate-go');
    const t0 = Date.now();
    await q.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = i; __course.engine.go(i); });
    await act(q);
    await q.waitForFunction(() => (document.querySelector('.sf-subtitle') || {}).textContent && document.querySelector('.sf-subtitle').textContent.startsWith('Erica:'), null, { timeout: 15000 });
    const took = Date.now() - t0, notice = await q.locator('#notice .sf-notice').count(); await q.close(); return { took, notice };
  };
  let r1 = await sound(async q => { await q.waitForTimeout(200); await q.click('[data-act="pause"]'); await q.waitForTimeout(300); await q.click('[data-act="pause"]'); });
  assert.ok(r1.took >= 3300 && r1.took < 6000 && r1.notice === 0, JSON.stringify(r1)); ok('[AU-09] pause and resume while the sound loads: the recording still plays to its end (' + r1.took + ' ms)');
  let r2 = await sound(async q => { await q.waitForTimeout(200); await q.click('[data-act="replay"]'); });
  assert.ok(r2.took >= 3300 && r2.took < 6000 && r2.notice === 0, JSON.stringify(r2)); ok('[AU-09] replay while the sound loads: the line lasts as long as the recording (' + r2.took + ' ms)');
  srv.close();

  // phone
  p = await open({ width: 390, height: 780 }, '?fast=1&m=1'); await nextOpen(p);
  const ph = await p.evaluate(() => { const r = e => document.querySelector(e).getBoundingClientRect(); const sc = r('.sf-scene'), sub = r('.sf-subtitle'), tr = r('.sf-traits');
    return { wide: document.documentElement.scrollWidth <= innerWidth, bubble: getComputedStyle(document.querySelector('.sf-bubble')).display, order: sc.bottom <= sub.top && sub.bottom <= tr.top }; });
  assert.deepEqual(ph, { wide: true, bubble: 'none', order: true }); ok('[SC-04 LY-03] 390 px: scene, then subtitle, then traits; bubbles hidden; no sideways scroll');
  await p.close();

  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All scene tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
