/* T07 Character choice, with the Chapter 1 screen. Usage: node test/character.cjs  (needs Playwright) */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1');
  const b = await chromium.launch(); const errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const page = async (vp, o) => { const c = await b.newContext(Object.assign({ viewport: vp }, o || {})); const p = await c.newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base); await p.click('#gate-go'); return p; };
  const go = (p, id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
  const idle = p => p.waitForFunction(() => !__course.audio.playing, null, { timeout: 60000 });
  const nextOpen = p => p.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
  const status = p => p.textContent('#ftr-status');
  const cards = p => p.evaluate(() => [...document.querySelectorAll('.t-who__card')].map(c => [c.querySelector('.t-who__name').textContent + c.querySelector('.t-who__role').textContent.replace(/\u00a0/g, ' '), c.disabled, c.getAttribute('aria-pressed'), c.getAttribute('aria-disabled') || '', c.classList.contains('is-revealed')].join('|')));

  let p = await page({ width: 1280, height: 720 });
  /* the line being spoken is recorded, with the outlined card at that moment */
  await p.evaluate(() => { window.__cur = []; const play = SF.audio.play; SF.audio.play = function (lines, o) { const on = o.onLine; o.onLine = function (l, i) { if (on) on(l, i); window.__cur.push(l.id + ':' + ([...document.querySelectorAll('.t-who__card')].findIndex(c => c.classList.contains('is-current')))); }; return play.call(this, lines, o); }; });
  const opened = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c1-who'); __course.state.data.m = i; __course.engine.go(i); SF.audio.toggle(); const c = document.querySelector('.t-who__card'); c.click();
    return { saved: __course.state.data.a['c1-who'] || '', h1: document.querySelector('#main h1').textContent, names: [...document.querySelectorAll('.t-who__name')].map(e => e.textContent).join(), dis: c.getAttribute('aria-disabled'), status: document.getElementById('ftr-status').textContent, group: document.querySelector('.t-who__cards').getAttribute('role') + ' ' + document.querySelector('.t-who__cards').getAttribute('aria-labelledby') }; });
  assert.deepEqual(opened, { saved: '', h1: 'One of these four people is committing fraud. Who do you think it is?', names: 'Erica,Alex,Jamie,Ryan', dis: 'true', status: 'Listen, then choose.', group: 'group who-q' });
  await p.evaluate(() => document.querySelector('.t-who__card[data-k="1"]').focus()); await p.keyboard.press('Enter'); await p.keyboard.press('Space');
  assert.equal(await p.evaluate(() => __course.state.data.a['c1-who'] || ''), '');
  await p.evaluate(() => SF.audio.toggle());   // paused from the start, so these keys always come while the introductions wait (Firefox in CI could reach their end first)
  await idle(p);
  assert.deepEqual(await p.evaluate(() => __cur), ['C1-01:-1', 'C1-02:0', 'C1-03:1', 'C1-04:2', 'C1-05:3', 'C1-06:-1']);
  ok('[CC-01 CC-05] the question and the four cards in order; during C1-01 to C1-06 the cards cannot be chosen (pointer, Enter or Space), Next says "Listen, then choose.", and the person being introduced is outlined');
  assert.equal(await status(p), 'Choose one person.'); assert.equal(await nextOpen(p), false);
  await p.waitForFunction(() => document.getElementById('live').textContent === 'Choose one person.');
  assert.deepEqual(await cards(p), ['Erica Senior Accounts Officer · Finance|false|false||false', 'Alex Key Account Manager · Sales|false|false||false', 'Jamie Procurement Executive · Procurement|false|false||false', 'Ryan Payroll Executive · People and Culture|false|false||false'].map(x => x.replace(/ /, '')));
  assert.equal(await p.evaluate(() => { __course.engine.go(__course.engine.current); return [__course.state.data.a['c1-who'], __course.audio.playing, document.querySelector('.t-who__card').getAttribute('aria-disabled')].join(); }), 'i,false,');
  ok('[CC-02] after C1-06 the cards open, "Choose one person." is announced; coming back before choosing replays nothing');

  // keyboard: Tab to the third card, Enter
  await p.evaluate(() => { window.__said = []; const say = SF.chrome.announce; SF.chrome.announce = function (t) { if (t) __said.push(t); return say.apply(this, arguments); }; });
  await p.evaluate(() => document.querySelector('.t-who__card[data-k="1"]').focus()); await p.keyboard.press('Tab'); await p.keyboard.press('Enter');
  const after = await p.evaluate(() => { document.querySelector('.t-who__card[data-k="0"]').click(); const c = document.querySelector('.t-who__card[data-k="2"]');
    return { saved: __course.state.data.a['c1-who'], pressed: c.getAttribute('aria-pressed'), sr: c.querySelector('.t-who__sr').textContent, badge: c.querySelector('.t-who__tags').textContent, hid: c.querySelector('.t-who__tags').getAttribute('aria-hidden'), focus: document.activeElement.getAttribute('data-act'), worded: document.getElementById('main').classList.contains('sf-main--worded'), wrong: document.querySelectorAll('.t-who [data-state="incorrect"], .t-who .sf-mark--incorrect').length }; });
  assert.deepEqual(after, { saved: '2', pressed: 'true', sr: ', your choice', badge: 'Your choice', hid: 'true', focus: 'next', worded: true, wrong: 0 });
  ok('[CC-03 CC-05] Tab and Enter choose; the choice is saved and cannot be changed; "Your choice" for the eye, ", your choice" for screen readers; focus on Next; nothing is marked wrong');
  await idle(p); await p.waitForTimeout(100);
  const lines = await p.evaluate(() => COURSE.built[1][0].vo.map(l => l.text));
  const fb = await p.evaluate(() => { const f = document.querySelector('.t-who__panel'), e = document.querySelector('.t-who__card[data-k="0"]');
    return { head: f.querySelector('.sf-feedback__head').textContent, body: [...f.querySelectorAll('.sf-feedback__body')].map(x => x.textContent), rev: e.classList.contains('is-revealed'), badge: e.querySelector('.t-who__tags').textContent.trim(), sr: e.querySelector('.t-who__sr').textContent, sub: !!document.querySelector('.sf-subtitle:not([hidden])') }; });
  const cut = lines[0].indexOf('. ') + 1;
  assert.deepEqual(fb, { head: lines[0].slice(0, cut), body: [lines[0].slice(cut + 1), lines[1], lines[2]], rev: true, badge: 'It was Erica', sr: ', it was Erica', sub: false });
  assert.ok(await nextOpen(p)); assert.deepEqual(await p.evaluate(() => __said), lines.concat('You can continue.'));
  ok('[CC-04] the panel holds C1-07, C1-08 and C1-09 word for word with no subtitle; Erica is revealed; each line is announced; Next opens at the end');
  // the reveal waits for C1-08
  { const q = await page({ width: 1280, height: 720 });
    await q.evaluate(() => { window.__rev = []; const play = SF.audio.play; SF.audio.play = function (lines, o) { const on = o.onLine; o.onLine = function (l, i) { if (on) on(l, i); const pn = document.querySelector('.t-who__panel'); if (pn && !window.__pn) window.__pn = pn; __rev.push(l.id + ':' + document.querySelector('.t-who__card[data-k="0"]').classList.contains('is-revealed') + ':' + document.querySelectorAll('.t-who__panel .sf-feedback__body').length + ':' + (pn === window.__pn)); }; return play.call(this, lines, o); }; });
    await go(q, 'c1-who'); await idle(q); await q.locator('.t-who__card').nth(3).click(); await idle(q);
    assert.deepEqual(await q.evaluate(() => __rev.filter(x => /^C1-0[789]/.test(x))), ['C1-07:false:1:true', 'C1-08:true:2:true', 'C1-09:true:3:true']);
    // a return after choosing: open at once, everything shown
    await q.evaluate(() => __course.engine.go(__course.engine.current));
    assert.ok(await nextOpen(q)); assert.equal(await q.evaluate(() => [document.querySelectorAll('.t-who__panel .sf-feedback__body').length, document.querySelector('.t-who__card[data-k="3"]').getAttribute('aria-pressed'), document.querySelector('.t-who__card[data-k="0"]').classList.contains('is-revealed')].join()), '3,true,true');
    await q.context().close(); }
  ok('[CC-04] Erica is revealed when C1-08 starts, not before; the panel is drawn once and each line is added to it (no redraw, no flicker); on a return after choosing Next is open at once and everything is shown');
  // Space chooses; the pictures are hidden from screen readers; a choice made while the intro is replayed leaves no outline behind
  { const q = await page({ width: 1280, height: 720 }); await go(q, 'c1-who'); await idle(q);
    assert.equal(await q.evaluate(() => [...document.querySelectorAll('.t-who__pic')].every(e => e.getAttribute('aria-hidden') === 'true')), true);
    await q.evaluate(() => { __course.audio.play(COURSE.built[1][0].intro, { onLine: function () {} }); });   // stand-in for Replay: lines play while the cards are open
    await q.evaluate(() => { document.querySelector('.t-who__card[data-k="1"]').classList.add('is-current'); document.querySelector('.t-who__card[data-k="3"]').focus(); }); await q.keyboard.press('Space');
    assert.equal(await q.evaluate(() => [__course.state.data.a['c1-who'], document.querySelectorAll('.t-who__card.is-current').length].join()), '3,0');
    await q.context().close(); }
  ok('[CC-05 CC-03] Space chooses; the pictures are hidden from screen readers; a choice made during a Replay of the introductions leaves no card outlined but the chosen one');
  await p.context().close();

  // sizes
  const sizes = [[1280, 720], [1280, 620], [1024, 700], [1024, 768], [768, 1024], [820, 1180], [390, 664]];
  for (const [w, h] of sizes) {
    const q = await page({ width: w, height: h }, { reducedMotion: 'reduce' }); await go(q, 'c1-who'); await idle(q);
    const m = () => q.evaluate(() => ({ scroll: document.documentElement.scrollHeight - innerHeight, side: document.documentElement.scrollWidth - innerWidth, out: [...document.querySelectorAll('.t-who__card *:not(img)')].some(e => { const r = e.getBoundingClientRect(), c = e.closest('.t-who__card').getBoundingClientRect(); return r.width && (r.right > c.right + 1 || r.left < c.left - 1); }) }));
    const before = await m(); assert.ok(before.scroll <= 0 && before.side <= 0 && !before.out, w + 'x' + h + ' before ' + JSON.stringify(before));
    await q.locator('.t-who__card').nth(0).click(); await idle(q); await q.waitForTimeout(100);
    const a = await m();
    assert.ok(a.scroll <= 0 && a.side <= 0 && !a.out, w + 'x' + h + ' after ' + JSON.stringify(a));
    if (w < 768) assert.deepEqual(await q.evaluate(() => [document.querySelector('.t-who__q').getBoundingClientRect().height <= 1, Math.round(document.querySelector('.t-who__pic').getBoundingClientRect().height), /It was Erica/.test(document.querySelector('.t-who__card[data-k="0"] .t-who__tags').textContent), [...document.querySelectorAll('.t-who__card')].every(c => { const r = c.getBoundingClientRect(); return r.top >= document.getElementById('hdr').getBoundingClientRect().bottom - 1; })]), [true, 40, true, true]);
    if (w >= 1024) assert.equal(await q.evaluate(() => { const p = [...document.querySelectorAll('.t-who__panel .sf-feedback__body')].map(e => e.getBoundingClientRect()); return p[1].left > p[0].right && Math.abs(p[1].top - p[0].top) < 2 && p[2].left === p[1].left; }), true);
    if (w < 768) { await q.evaluate(() => __course.engine.go(__course.engine.current)); assert.deepEqual(await q.evaluate(() => [document.activeElement.id, document.querySelector('.t-who__card[data-k="0"] .t-who__role').textContent.length > 5]), ['who-q', true]); }
    await q.context().close();
  }
  // a phone, choosing a person in the second row, with motion on: the chosen card and the last line of the panel are in view at the end
  { const q = await page({ width: 390, height: 664 }); await go(q, 'c1-who'); await idle(q); await q.locator('.t-who__card').nth(3).click(); await idle(q); await q.waitForTimeout(700);
    const v = await q.evaluate(() => { const c = document.querySelector('.t-who__card[data-k="3"]').getBoundingClientRect(), ps = document.querySelectorAll('.t-who__panel .sf-feedback__body'), f = ps[ps.length - 1].getBoundingClientRect(), ft = document.getElementById('ftr').getBoundingClientRect(), hd = document.getElementById('hdr').getBoundingClientRect();
      const p0 = document.querySelector('.t-who__panel').getBoundingClientRect(); return { panel: p0.top >= hd.bottom - 1, last: f.bottom <= ft.top + 1, n: ps.length }; });
    assert.deepEqual(v, { panel: true, last: true, n: 3 }); await q.context().close(); }
  { const q = await page({ width: 768, height: 1024 }); await go(q, 'c1-who'); await idle(q); await q.locator('.t-who__card').nth(0).click(); await idle(q); await q.waitForTimeout(700);
    assert.ok(await q.evaluate(() => document.documentElement.scrollHeight - innerHeight <= 0 && scrollY === 0)); await q.context().close(); }
  ok('[CC-06] no page scroll before or after the choice at 1280×720, 1280×620, 1024×700, 1024×768, 768×1024, 820×1180 and 390×664 (on the phone the question is out of sight but stays the heading that takes focus on a return, and the cards become chips with their words, all in view; from 1024 px the panel has two columns), and with motion on the whole panel, to its last line, is in view at the end; 768×1024 with motion on does not scroll; nothing sticks out');
  assert.deepEqual(errors, []); await b.close(); console.log('All character choice tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
