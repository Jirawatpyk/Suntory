// T07 Character choice, with the Chapter 1 screen (rules CC-01 to CC-07). Moved from test/character.cjs when the screen was rebuilt from the
// board "Chapter 1" (approved 2 Dec 2026). A line lasts 30 ms in fast mode: what happens during a line is recorded by wrapping SF.audio.play,
// and anything pressed and read is done in one step.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo } = require('./helpers.cjs');

const ID = 'c1-who', Q = 'One of these four people is committing fraud. Who do you think it is?';
async function start(page, size = SIZES.desktop) { await page.setViewportSize(size); const errors = await openCourse(page); await page.locator('#gate-go').click(); return errors; }
const idle = (page) => page.waitForFunction(() => !__course.audio.playing, null, { timeout: 60000 });
const nextOpen = (page) => page.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
const card = (k) => `.t-who__card[data-k="${k}"]`;

test('the four are introduced under a strip; the cards wait; the person introduced is outlined @CC-01 @CC-05', async ({ page }) => {
  const errors = await start(page);
  await page.evaluate(() => { window.__cur = []; const play = SF.audio.play; SF.audio.play = function (lines, o) { const on = o.onLine; o.onLine = function (l, i) { if (on) on(l, i);
    const q = document.querySelector('.t-who__q'); window.__cur.push(l.id + ':' + [...document.querySelectorAll('.t-who__card')].findIndex(c => c.classList.contains('is-current')) + ':' + q.classList.contains('sf-statement--strip')); }; return play.call(this, lines, o); }; });
  const opened = await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c1-who'); __course.state.data.m = i; __course.engine.go(i); SF.audio.toggle(); const c = document.querySelector('.t-who__card'); c.click(); window.__why = c.getAttribute('aria-describedby');
    const q = document.querySelector('.t-who__q'), h1 = document.querySelector('#main h1');
    return { saved: __course.state.data.a['c1-who'] || '', h1: h1.textContent, h1Seen: h1.getBoundingClientRect().width > 2, focus: document.activeElement === h1, strip: q.classList.contains('sf-statement--strip'), lead: q.querySelector('.sf-statement__lead').textContent,
      leadSeen: q.querySelector('.sf-statement__lead').getBoundingClientRect().width > 2, names: [...document.querySelectorAll('.sf-character__name')].map(e => e.textContent).join(), dis: c.getAttribute('aria-disabled'), status: document.getElementById('ftr-status').textContent,
      group: document.querySelector('.sf-characters').getAttribute('role') + ' ' + document.querySelector('.sf-characters').getAttribute('aria-labelledby'), kind: c.matches('button.sf-character'), why: window.__why }; });
  expect(opened).toEqual({ saved: '', h1: Q, h1Seen: false, focus: true, strip: true, lead: 'Meet four colleagues', leadSeen: true, names: 'Erica,Alex,Jamie,Ryan', dis: 'true', status: 'Listen, then choose.', group: 'group who-q', kind: true, why: 'ftr-status' });
  await page.evaluate((s) => document.querySelector(s).focus(), card(1)); await page.keyboard.press('Enter'); await page.keyboard.press('Space');
  expect(await page.evaluate(() => __course.state.data.a['c1-who'] || '')).toBe('');
  await page.evaluate(() => SF.audio.toggle()); await idle(page);
  expect(await page.evaluate(() => __cur)).toEqual(['C1-01:-1:true', 'C1-02:0:true', 'C1-03:1:true', 'C1-04:2:true', 'C1-05:3:true', 'C1-06:-1:true']);
  expect(errors).toEqual([]);
});

test('when C1-06 ends the full question card arrives and the cards open; a return before choosing replays nothing @CC-02', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, ID); await idle(page);
  await page.waitForFunction(() => document.getElementById('live').textContent === 'Choose one person.');
  expect(await page.evaluate(() => { const q = document.querySelector('.t-who__q'); return { strip: q.classList.contains('sf-statement--strip'), h1Seen: document.querySelector('#main h1').getBoundingClientRect().width > 2, status: document.getElementById('ftr-status').textContent,
    open: [...document.querySelectorAll('.t-who__card')].every(c => !c.hasAttribute('aria-disabled') && !c.disabled && !c.hasAttribute('data-state')), sub: !!document.querySelector('.sf-subtitle:not([hidden])') }; }))
    .toEqual({ strip: false, h1Seen: true, status: 'Choose one person.', open: true, sub: false });
  expect(await nextOpen(page)).toBe(false);
  expect(await page.evaluate(() => { __course.engine.go(__course.engine.current); return [__course.state.data.a['c1-who'], __course.audio.playing, document.querySelector('.t-who__q').classList.contains('sf-statement--strip')].join(); })).toBe('i,false,false');
  expect(errors).toEqual([]);
});

test('one press chooses, by keyboard too; saved and final; "Your choice" is a quiet tag; nothing is marked wrong @CC-03 @CC-05', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, ID); await idle(page);
  await page.evaluate((s) => document.querySelector(s).focus(), card(1)); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  const after = await page.evaluate((s) => { document.querySelector('.t-who__card[data-k="0"]').click(); const c = document.querySelector(s), tag = c.querySelector('.t-who__you');
    return { saved: __course.state.data.a['c1-who'], pressed: c.getAttribute('aria-pressed'), sr: c.querySelector('.t-who__sr').textContent, tag: tag && tag.textContent, quiet: !!tag && tag.classList.contains('sf-badge--tag'), hid: c.querySelector('.t-who__tags').getAttribute('aria-hidden'),
      focus: document.activeElement.getAttribute('data-act'), worded: document.getElementById('main').classList.contains('sf-main--worded'), wrong: document.querySelectorAll('.t-who [data-state="incorrect"], .t-who .sf-mark--incorrect').length }; }, card(2));
  expect(after).toEqual({ saved: '2', pressed: 'true', sr: ', your choice', tag: 'Your choice', quiet: true, hid: 'true', focus: 'next', worded: true, wrong: 0 });
  expect(errors).toEqual([]);
});

test('the reveal: Erica gets the signal ring and "Her story is next", the others fade; at C1-09 all four come back and the research figure is added @CC-04', async ({ page }) => {
  const errors = await start(page);
  await page.evaluate(() => { window.__rev = []; const play = SF.audio.play; SF.audio.play = function (lines, o) { const on = o.onLine; o.onLine = function (l, i) { if (on) on(l, i);
    const st = [...document.querySelectorAll('.t-who__card')].map(c => c.getAttribute('data-state') || '-').join(','), pn = document.querySelector('.t-who__panel');
    if (pn && !window.__pn) window.__pn = pn; __rev.push([l.id, st, pn ? pn.querySelectorAll('.sf-feedback__body').length : 0, !!document.querySelector('.sf-feedback__fact'), pn === window.__pn].join(':')); }; return play.call(this, lines, o); }; });
  await goTo(page, ID); await idle(page); await page.locator(card(3)).click(); await idle(page);
  expect(await page.evaluate(() => __rev.filter(x => /^C1-0[789]/.test(x)))).toEqual(['C1-07:-,-,-,-:1:false:true', 'C1-08:revealed,faded,faded,faded:2:false:true', 'C1-09:revealed,-,-,-:3:true:true']);
  const lines = await page.evaluate(() => COURSE.built[1][0].vo.map(l => l.text)), cut = lines[0].indexOf('. ') + 1;
  const end = await page.evaluate(() => { const f = document.querySelector('.t-who__panel'), e = document.querySelector('.t-who__card[data-k="0"]'), fact = f.querySelector('.sf-feedback__fact');
    return { head: f.querySelector('.sf-feedback__head').textContent, body: [...f.querySelectorAll('.sf-feedback__body')].map(x => x.textContent), badge: e.querySelector('.t-who__it').textContent,
      sr: e.querySelector('.t-who__sr').textContent, fact: fact.textContent, cite: !!fact.querySelector('cite'), sub: !!document.querySelector('.sf-subtitle:not([hidden])') }; });
  expect(end).toMatchObject({ head: lines[0].slice(0, cut), body: [lines[0].slice(cut + 1), lines[1], lines[2]], badge: 'Her story is next', sr: ', it was Erica', cite: true, sub: false });
  expect(end.fact).toBe('Half ran 12 months or more before being found. Median loss: US$104,000. Source: ACFE, Occupational Fraud 2026: A Report to the Nations (2,402 cases in 143 countries and territories).');
  expect(await nextOpen(page)).toBe(true);
  // a return after choosing: open at once, everything shown, at the bridge
  await page.evaluate(() => __course.engine.go(__course.engine.current));
  expect(await nextOpen(page)).toBe(true);
  expect(await page.evaluate(() => [document.querySelectorAll('.t-who__panel .sf-feedback__body').length, document.querySelector('.t-who__card[data-k="3"]').getAttribute('aria-pressed'), [...document.querySelectorAll('.t-who__card')].map(c => c.getAttribute('data-state') || '-').join(), !!document.querySelector('.sf-feedback__fact')].join('|'))).toBe('3|true|revealed,-,-,-|true');
  expect(errors).toEqual([]);
});

test('the revealed card uses the Style guide signal; a faded card uses the faded opacity @CC-04', async ({ page }) => {
  const errors = await start(page);
  await page.evaluate(() => { const play = SF.audio.play; SF.audio.play = function (lines, o) { const on = o.onLine; o.onLine = function (l, i) { if (on) on(l, i); if (l.id === 'C1-08') { SF.audio.toggle(); } }; return play.call(this, lines, o); }; });
  await goTo(page, ID); await idle(page); await page.locator(card(1)).click();
  await page.waitForFunction(() => document.querySelector('.t-who__card[data-k="0"]').getAttribute('data-state') === 'revealed');
  await page.waitForTimeout(400);   // the border colour's own transition
  const look = await page.evaluate(() => { const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), probe = document.createElement('i'); probe.style.color = css('--sf-signal'); document.body.appendChild(probe); const signal = getComputedStyle(probe).color; probe.remove();
    const e = document.querySelector('.t-who__card[data-k="0"]'), j = document.querySelector('.t-who__card[data-k="2"]');
    return { ring: getComputedStyle(e).borderTopColor === signal, faded: getComputedStyle(j.querySelector('.t-who__pic')).opacity === css('--sf-opacity-faded'), words: getComputedStyle(j).opacity === '1' && getComputedStyle(j.querySelector('.t-who__role')).opacity === '1',
      tagsUnderFace: [...document.querySelectorAll('.t-who__tags .sf-badge')].every(b => { const r = b.getBoundingClientRect(), pic = b.closest('.t-who__card').querySelector('.t-who__pic').getBoundingClientRect(); return r.top >= pic.top + pic.height * 0.55 && r.bottom <= pic.bottom; }) }; });
  expect(look, 'the picture fades, the words keep their contrast; the tags sit on the foot of the picture, below the face').toEqual({ ring: true, faded: true, words: true, tagsUnderFace: true });
  expect(errors).toEqual([]);
});

test('a choice made while the introductions are replayed leaves no card outlined but the chosen one; the pictures are hidden from screen readers @CC-03 @CC-05', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, ID); await idle(page);
  expect(await page.evaluate(() => [...document.querySelectorAll('.t-who__pic')].every(e => e.getAttribute('aria-hidden') === 'true'))).toBe(true);
  await page.evaluate(() => { __course.audio.play(COURSE.built[1][0].intro, { onLine: function () {} }); });   // stand-in for Replay: lines play while the cards are open
  await page.evaluate((s) => { document.querySelector('.t-who__card[data-k="1"]').classList.add('is-current'); document.querySelector(s).focus(); }, card(3)); await page.keyboard.press('Space');
  expect(await page.evaluate(() => [__course.state.data.a['c1-who'], document.querySelectorAll('.t-who__card.is-current').length].join())).toBe('3,0');
  expect(errors).toEqual([]);
});

test('on a desktop the subtitle sits in the slot of the concept and the vote, and the page does not scroll while the four are introduced @CC-07 @AU-01', async ({ page }) => {
  const errors = await start(page);
  const bar = async (id) => page.evaluate((sid) => { const i = COURSE.screens.findIndex(s => s.id === sid); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); if (__course.audio.playing) __course.audio.toggle();
    return null; }, id).then(() => page.waitForTimeout(150)).then(() => page.evaluate(() => { const s = document.querySelector('.sf-subtitle'); return { bottom: Math.round(s.getBoundingClientRect().bottom), scroll: document.documentElement.scrollHeight - innerHeight, strip: !!document.querySelector('.sf-statement--strip') }; }));
  const who = await bar(ID), concept = await bar('c2-triangle'), vote = await bar('c7-vote-1');
  expect(who.strip).toBe(true);
  expect(Math.abs(who.bottom - concept.bottom), 'the same slot as the concept').toBeLessThanOrEqual(1);
  expect(Math.abs(who.bottom - vote.bottom), 'the same slot as the vote').toBeLessThanOrEqual(1);
  expect(who.scroll).toBe(0);
  expect(errors).toEqual([]);
});

const FIT = [[1280, 720], [1280, 620], [1024, 700], [1024, 768], [768, 1024], [820, 1180]];
for (const [w, h] of FIT) {
  test(`${w} × ${h}: no page scroll before or after the choice, nothing sticks out; from 1024 px the panel has two columns @CC-06 @LY-01`, async ({ page }) => {
    const errors = await start(page, { width: w, height: h });
    await goTo(page, ID); await idle(page);
    const m = () => page.evaluate(() => ({ scroll: document.documentElement.scrollHeight - innerHeight, side: document.documentElement.scrollWidth - innerWidth, out: [...document.querySelectorAll('.t-who__card *:not(img)')].some(e => { const r = e.getBoundingClientRect(), c = e.closest('.t-who__card').getBoundingClientRect(); return r.width && (r.right > c.right + 1 || r.left < c.left - 1); }) }));
    expect(await m(), 'before').toEqual({ scroll: 0, side: 0, out: false });
    await page.locator(card(0)).click(); await idle(page); await page.waitForTimeout(100);
    expect(await m(), 'after, with the research figure').toEqual({ scroll: 0, side: 0, out: false });
    if (w >= 1024) expect(await page.evaluate(() => { const p = [...document.querySelectorAll('.t-who__panel .sf-feedback__body')].map(e => e.getBoundingClientRect()); return p[1].left > p[0].right && Math.abs(p[1].top - p[0].top) < 2 && p[2].left === p[1].left; })).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('390 × 664: the four fit before the choice; after it the cards are chips and the panel, to its research figure, is brought into view @CC-06', async ({ page }) => {
  const errors = await start(page, SIZES.phone);
  await goTo(page, ID); await idle(page);
  expect(await page.evaluate(() => { const ft = document.getElementById('ftr').getBoundingClientRect().top; return [...document.querySelectorAll('.t-who__card')].every(c => c.getBoundingClientRect().bottom <= ft + 1); }), 'the four cards above the footer').toBe(true);
  await page.locator(card(3)).click(); await idle(page); await page.waitForTimeout(700);
  const v = await page.evaluate(() => { const ft = document.getElementById('ftr').getBoundingClientRect(), hd = document.getElementById('hdr').getBoundingClientRect(), last = document.querySelector('.t-who__panel').lastElementChild.getBoundingClientRect();
    return { q: document.querySelector('.t-who__q').getBoundingClientRect().height <= 1, pic: Math.round(document.querySelector('.t-who__pic').getBoundingClientRect().height), badge: document.querySelector('.t-who__card[data-k="0"] .t-who__it').textContent, last: last.bottom <= ft.top + 1 && last.top >= hd.bottom - 1, side: document.documentElement.scrollWidth - innerWidth }; });
  expect(v).toEqual({ q: true, pic: 40, badge: 'Her story is next', last: true, side: 0 });
  await page.evaluate(() => __course.engine.go(__course.engine.current));
  expect(await page.evaluate(() => document.activeElement.id)).toBe('who-q');
  expect(errors).toEqual([]);
});
