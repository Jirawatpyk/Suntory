// T07 Who do you think it is? Chapter 1, WorkdayPanels (board "Chapter 1 (redesign)", approved 5 Dec 2026; rules CC-01 to CC-07). These run in
// the fast mode, where motion is off (MO-02), so every state arrives at once. Where a test reads what happens during a line, the narration is
// held: SF.audio.play is replaced and its lines started by hand (as tests/motion.spec.cjs does), so a line's start, its progress and its end
// come when the test says.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo } = require('./helpers.cjs');

const ID = 'c1-who', Q = 'One of these four people is committing fraud. Who do you think it is?';
async function start(page, size = SIZES.desktop) { await page.setViewportSize(size); const errors = await openCourse(page); await page.locator('#gate-go').click(); return errors; }
const idle = (page) => page.waitForFunction(() => !__course.audio.playing, null, { timeout: 60000 });
const nextOpen = (page) => page.evaluate(() => !document.querySelector('[data-act="next"]').hasAttribute('aria-disabled'));
const panel = (k) => `.t-wd__panel[data-k="${k}"]`;

// the held narration: hold() keeps the lines and hooks of the next play; line(i) starts line i, prog(i, p) reports it p of the way through
// (0 to 1, by words), end() ends the lines
const hold = (page) => page.evaluate(() => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
const line = (page, i) => page.evaluate((i) => __n.o.onLine(__n.lines[i], i), i);
const prog = (page, i, p) => page.evaluate(([i, p]) => __n.o.onProgress(__n.lines[i], i, p), [i, p]);
const end = (page) => page.evaluate(() => { const cb = __n.o.onEnd; __n.o.onEnd = null; cb(); });

/* What the four show, as one string per panel: "w" for the wide one ("=" when the four are equal), the scrim's opacity (0 clear, .38 dimmed,
   .45 faded), and "b" if the badge is seen (an unseen badge is transparent, not hidden: its words are the button's name). */
const look = () => { const ps = [...document.querySelectorAll('.t-wd__panel')], ws = ps.map(c => c.getBoundingClientRect().width), min = Math.min(...ws);
  return ps.map((c, k) => (ws[k] > min * 1.5 ? 'w' : Math.max(...ws) - min < 2 ? '=' : '-') + ':' + getComputedStyle(c.querySelector('.t-wd__pic'), '::after').opacity + ':' +
    (getComputedStyle(c.querySelector('.t-wd__badge')).opacity === '1' ? 'b' : '')).join(' '); };
const states = () => [...document.querySelectorAll('.t-wd__panel')].map(c => c.classList.contains('is-revealed') ? 'revealed' : c.classList.contains('is-faded') ? 'faded' : '-').join();

test('the four are introduced under the strip; the panels wait; the person introduced has the wide panel, the others dimmed; a badge comes with its introduction @CC-01 @CC-05', async ({ page }) => {
  const errors = await start(page);
  await hold(page); await goTo(page, ID);
  const opened = await page.evaluate(() => {
    const c = document.querySelector('.t-wd__panel'); c.click();
    // the heading, with motion: its text once, hidden (what a screen reader reads), and the words; without: its text
    const h1 = document.querySelector('#main h1'), lead = document.querySelector('.t-wd__lead'), g = document.querySelector('.t-wd__panels');
    return { saved: __course.state.data.a['c1-who'] || '', h1: (h1.querySelector('.sf-visually-hidden') || h1).textContent, words: (h1.querySelector('.t-word') ? [...h1.querySelectorAll('.t-word')].map(w => w.textContent).join(' ') : h1.textContent).replace(/\s+/g, ' ').trim(), h1Seen: getComputedStyle(h1).opacity !== '0', focus: document.activeElement === h1,
      lead: lead.textContent, leadSeen: lead.getBoundingClientRect().width > 2, names: [...document.querySelectorAll('.t-wd__name')].map(e => e.textContent).join(),
      dis: c.getAttribute('aria-disabled'), why: c.getAttribute('aria-describedby'), status: document.getElementById('ftr-status').textContent, group: g.getAttribute('role') + ' ' + g.getAttribute('aria-labelledby'), kind: c.matches('button') };
  });
  expect(opened).toEqual({ saved: '', h1: Q, words: Q, h1Seen: false, focus: true, lead: 'Meet four colleagues', leadSeen: true, names: 'Erica,Alex,Jamie,Ryan', dis: 'true', why: 'ftr-status', status: 'Listen, then choose.', group: 'group who-q', kind: true });
  await page.evaluate((s) => document.querySelector(s).focus(), panel(1)); await page.keyboard.press('Enter'); await page.keyboard.press('Space');
  expect(await page.evaluate(() => __course.state.data.a['c1-who'] || ''), 'a key does not choose while the four are introduced').toBe('');
  // before anyone is introduced, every button already has its person's name and role (their badges unseen, not hidden: a11y review)
  for (const words of [['Erica', 'Senior Accounts Officer', 'Finance'], ['Alex', 'Key Account Manager', 'Sales'], ['Jamie', 'Procurement Executive', 'Procurement'], ['Ryan', 'Payroll Executive', 'People and Culture']])
    await expect(page.getByRole('button', { name: new RegExp('^' + words.join('\\s*,\\s*') + '$') }), words[0]).toHaveCount(1);   // the browser sets spaces round the commas (the card's lines are blocks)
  const seen = [];
  for (let i = 0; i < 6; i++) { await line(page, i); seen.push(await page.evaluate(look)); }
  expect(seen).toEqual([
    '=:0: =:0: =:0: =:0:',                // C1-01: no one yet, no badge
    'w:0:b -:0.38: -:0.38: -:0.38:',      // C1-02: Erica
    '-:0.38:b w:0:b -:0.38: -:0.38:',     // C1-03: Alex
    '-:0.38:b -:0.38:b w:0:b -:0.38:',    // C1-04: Jamie (the Narrator introduces her)
    '-:0.38:b -:0.38:b -:0.38:b w:0:b',   // C1-05: Ryan
    '=:0:b =:0:b =:0:b =:0:b'             // C1-06: the question, the four equal
  ]);
  expect(await page.evaluate(() => __course.state.data.a['c1-who'] || '')).toBe('');
  expect(errors).toEqual([]);
});

for (const [w, h] of [[390, 664], [768, 1024], [1280, 720]]) {
  test(`${w} × ${h}: the panels do not move when the question is asked; it kept its place while unseen @CC-01 @CC-02`, async ({ page }) => {
    const errors = await start(page, { width: w, height: h });
    await hold(page); await goTo(page, ID);
    const box = () => page.evaluate(() => { const r = document.querySelector('.t-wd__panel').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)].join(); });
    const before = await box();
    await end(page);
    expect(await box(), 'the first panel, before and after the question is asked').toBe(before);
    expect(errors).toEqual([]);
  });
}

test('when C1-06 ends the question comes into sight and the panels open, every badge with name and role; a return before choosing replays nothing @CC-02', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, ID); await idle(page);
  await page.waitForFunction(() => document.getElementById('live').textContent === 'Choose one person.');
  const ready = await page.evaluate(() => ({ h1Seen: document.querySelector('#main h1').getBoundingClientRect().width > 2, lead: getComputedStyle(document.querySelector('.t-wd__lead')).visibility === 'visible' ? 1 : 0, status: document.getElementById('ftr-status').textContent,
    open: [...document.querySelectorAll('.t-wd__panel')].every(c => !c.hasAttribute('aria-disabled') && !c.disabled), sub: !!document.querySelector('.sf-subtitle:not([hidden])'),
    roles: [...document.querySelectorAll('.t-wd__role')].every(r => r.getBoundingClientRect().width > 20) }));
  expect(ready).toEqual({ h1Seen: true, lead: 0, status: 'Choose one person.', open: true, sub: false, roles: true });
  expect(await page.evaluate(look)).toBe('=:0:b =:0:b =:0:b =:0:b');
  expect(await nextOpen(page)).toBe(false);
  expect(await page.evaluate(() => { __course.engine.go(__course.engine.current); return [__course.state.data.a['c1-who'], __course.audio.playing, document.querySelector('.t-wd').classList.contains('is-first'), document.activeElement.id].join(); })).toBe('i,false,false,who-q');
  expect(await page.evaluate(look)).toBe('=:0:b =:0:b =:0:b =:0:b');
  expect(errors).toEqual([]);
});

test('one press chooses, by keyboard too; saved and final; "Your choice" is a quiet tag; the other three are not dimmed or marked @CC-03 @CC-05', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, ID); await idle(page);
  await hold(page);   // the feedback's lines wait, so what follows the press is read before the reveal (a fast engine plays all three in 90 ms)
  await page.evaluate((s) => document.querySelector(s).focus(), panel(1)); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  const after = await page.evaluate((s) => {
    document.querySelector('.t-wd__panel[data-k="0"]').click();
    const c = document.querySelector(s), tag = c.querySelector('.t-wd__tags .sf-badge');
    return { saved: __course.state.data.a['c1-who'], pressed: [...document.querySelectorAll('.t-wd__panel')].map(p => p.getAttribute('aria-pressed')).join(), sr: c.querySelector('.t-wd__sr').textContent, tag: tag && tag.textContent,
      quiet: !!tag && tag.classList.contains('sf-badge--tag'), hid: c.querySelector('.t-wd__tags').getAttribute('aria-hidden'), ring: /inset/.test(getComputedStyle(c, '::after').boxShadow) && getComputedStyle(c, '::after').zIndex === '4', focus: document.activeElement.getAttribute('data-act'),
      worded: document.getElementById('main').classList.contains('sf-main--worded'), others: [...document.querySelectorAll('.t-wd__panel:not([aria-pressed="true"])')].map(p => getComputedStyle(p.querySelector('.t-wd__pic'), '::after').opacity + (p.querySelector('.t-wd__tags').textContent ? 'tag' : '')).join(),
      wrong: document.querySelectorAll('.t-wd [data-state="incorrect"], .t-wd .sf-mark--incorrect').length };
  }, panel(2));
  expect(after).toEqual({ saved: '2', pressed: 'false,false,true,false', sr: ', your choice', tag: 'Your choice', quiet: true, hid: 'true', ring: true, focus: 'next', worded: true, others: '0,0,0', wrong: 0 });
  expect(errors).toEqual([]);
});

test('the feedback: the lines in the panel word for word; the reveal lands on the name, Erica\'s ring and "Her story follows", the others fade; at C1-09 the four come back; the figure once it has been spoken @CC-04', async ({ page }) => {
  const errors = await start(page);
  await hold(page); await goTo(page, ID); await end(page);   // the introductions heard: the four open
  await page.locator(panel(3)).click();   // fast mode: no beat, the feedback starts at once
  const vo = await page.evaluate(() => __n.lines.map(l => l.text)), cut = vo[0].indexOf('. ') + 1;
  const REV = await page.evaluate(() => SF.words.startOf('Erica', __n.lines[1].text));
  expect(REV, 'the name is inside C1-08, not at its start').toBeGreaterThan(0.1);
  const read = () => page.evaluate(() => { const f = document.querySelector('.t-wd__panel-fb'); if (!window.__fb) window.__fb = f;
    return { bodies: [...f.querySelectorAll('.sf-feedback__body:not([hidden])')].map(x => x.textContent), same: f === window.__fb, fact: !!f.querySelector('.sf-feedback__fact'), sub: !!document.querySelector('.sf-subtitle:not([hidden])') }; });
  const first = await read();
  expect(first).toEqual({ bodies: [vo[0].slice(cut + 1)], same: true, fact: false, sub: false });
  expect(await page.evaluate(() => document.querySelector('.t-wd__panel-fb .sf-feedback__head').textContent)).toBe(vo[0].slice(0, cut));
  await line(page, 0);
  await line(page, 1);   // C1-08 starts: "In this story, it's Erica."
  expect(await page.evaluate(states), 'not at the line\'s start').toBe('-,-,-,-');
  await prog(page, 1, REV - 0.02);
  expect(await page.evaluate(states)).toBe('-,-,-,-');
  await prog(page, 1, REV);   // the name
  expect(await page.evaluate(states)).toBe('revealed,faded,faded,faded');
  expect(await page.evaluate(look)).toBe('w:0:b -:0.45:b -:0.45:b -:0.45:b');
  const rev = await page.evaluate(() => { const e = document.querySelector('.t-wd__panel[data-k="0"]'), r = document.querySelector('.t-wd__panel[data-k="3"]');
    return { badge: e.querySelector('.t-wd__it').textContent, sr: e.querySelector('.t-wd__sr').textContent, mine: r.querySelector('.t-wd__tags').textContent, mineSr: r.querySelector('.t-wd__sr').textContent }; });
  expect(rev).toEqual({ badge: 'Her story follows', sr: ', it was Erica', mine: 'Your choice', mineSr: ', your choice' });
  expect((await read()).bodies).toEqual([vo[0].slice(cut + 1), vo[1]]);
  await line(page, 2);   // C1-09: "They all look normal."
  expect(await page.evaluate(states)).toBe('revealed,-,-,-');
  expect(await page.evaluate(look)).toBe('=:0:b =:0:b =:0:b =:0:b');
  expect(await read()).toEqual({ bodies: [vo[0].slice(cut + 1), vo[1], vo[2]], same: true, fact: false, sub: false });
  expect(await nextOpen(page)).toBe(false);
  await end(page);
  const fact = await page.evaluate(() => { const f = document.querySelector('.t-wd__panel-fb .sf-feedback__fact'); return { text: f.textContent, cite: !!f.querySelector('cite') }; });
  expect(fact).toEqual({ text: 'Half ran 12 months or more before being found. Median loss: US$104,000. Source: ACFE, Occupational Fraud 2026: A Report to the Nations (2,402 cases in 143 countries and territories).', cite: true });
  expect(await nextOpen(page)).toBe(true);
  // a return after choosing: open at once, everything shown
  await page.evaluate(() => { __course.audio.play = __course.audio.__play; __course.engine.go(__course.engine.current); });
  expect(await nextOpen(page)).toBe(true);
  expect(await page.evaluate(() => [document.querySelectorAll('.t-wd__panel-fb .sf-feedback__body:not([hidden])').length, document.querySelector('.t-wd__panel[data-k="3"]').getAttribute('aria-pressed'), !!document.querySelector('.sf-feedback__fact'), document.activeElement.id].join('|'))).toBe('3|true|true|who-q');
  expect(await page.evaluate(states)).toBe('revealed,-,-,-');
  expect(errors).toEqual([]);
});

test('the reveal ring is the Style guide signal with its ink edge; the faded panels keep their badges readable @CC-04', async ({ page }) => {
  const errors = await start(page);
  await hold(page); await goTo(page, ID); await end(page);
  await page.locator(panel(1)).click(); await line(page, 0); await line(page, 1); await prog(page, 1, 1);
  const look2 = await page.evaluate(() => { const css = (n) => { const i = document.createElement('i'); i.style.color = `var(${n})`; document.body.appendChild(i); const c = getComputedStyle(i).color; i.remove(); return c; };
    const e = getComputedStyle(document.querySelector('.t-wd__panel[data-k="0"]')).boxShadow, j = document.querySelector('.t-wd__panel[data-k="2"]');
    return { signal: e.includes(css('--sf-signal')), edge: e.includes(css('--sf-signal-edge')), card: getComputedStyle(j).opacity === '1' && getComputedStyle(j.querySelector('.t-wd__card')).opacity === '1' };
  });
  expect(look2, 'the picture is dimmed under a scrim; the badge over it keeps its contrast').toEqual({ signal: true, edge: true, card: true });
  expect(errors).toEqual([]);
});

test('a choice made while the introductions are replayed: the wide panel goes, the choice is saved; the pictures are hidden from screen readers @CC-03 @CC-05', async ({ page }) => {
  const errors = await start(page);
  await goTo(page, ID); await idle(page);
  expect(await page.evaluate(() => [...document.querySelectorAll('.t-wd__frame, .t-wd__sweep')].every(e => e.getAttribute('aria-hidden') === 'true') && [...document.querySelectorAll('.t-wd__pic img')].every(i => i.alt === ''))).toBe(true);
  // Replay: the introductions again, the four open. The narration is paused the moment a person is introduced (a line lasts 30 ms here,
  // so polling for that moment could miss it on a loaded runner)
  expect(await page.evaluate(() => new Promise((done) => {
    const obs = new MutationObserver(() => { if (!document.querySelector('.t-wd__panel.is-current')) return; obs.disconnect(); if (__course.audio.playing) __course.audio.toggle(); done(true); });
    obs.observe(document.querySelector('.t-wd__panels'), { subtree: true, attributes: true, attributeFilter: ['class'] });
    document.querySelector('[data-act="replay"]').click();
    setTimeout(() => { obs.disconnect(); done(false); }, 10000);
  })), 'a person introduced during the Replay').toBe(true);
  await page.evaluate((s) => document.querySelector(s).focus(), panel(3)); await page.keyboard.press('Space');
  expect(await page.evaluate(() => [__course.state.data.a['c1-who'], document.querySelectorAll('.t-wd__panel.is-current').length, document.querySelector('.t-wd').classList.contains('has-current')].join())).toBe('3,0,false');
  expect(errors).toEqual([]);
});

test('while the four are introduced the subtitle has its own place under the panels; the page does not scroll; a Replay keeps it there @CC-07 @AU-01', async ({ page }) => {
  const errors = await start(page);
  const bar = () => page.evaluate(() => { const s = document.querySelector('.sf-subtitle:not([hidden])'), sub = document.querySelector('.t-wd__sub'), ps = [...document.querySelectorAll('.t-wd__panel')].map(p => p.getBoundingClientRect());
    if (!s) return null; const r = s.getBoundingClientRect();
    return { inPlace: sub.contains(s), below: ps.every(p => r.top >= p.bottom - 1), scroll: document.documentElement.scrollHeight - innerHeight }; });
  // the narration is paused in the same step that starts it, so its first line's subtitle is on screen (a line lasts 30 ms here)
  await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c1-who'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); if (__course.audio.playing) __course.audio.toggle(); });
  await page.waitForTimeout(150);
  expect(await bar(), 'introductions').toEqual({ inPlace: true, below: true, scroll: 0 });
  await page.evaluate(() => __course.audio.toggle()); await idle(page);
  await page.evaluate(() => { document.querySelector('[data-act="replay"]').click(); if (__course.audio.playing) __course.audio.toggle(); });
  await page.waitForTimeout(150);
  expect(await bar(), 'a Replay after the four are open').toEqual({ inPlace: true, below: true, scroll: 0 });
  expect(errors).toEqual([]);
});

const FIT = [[1280, 720], [1280, 620], [1366, 640], [1024, 700], [1024, 768], [768, 1024], [820, 1180]];
for (const [w, h] of FIT) {
  test(`${w} × ${h}: no page scroll before or after the choice, research figure included; the panel does not scroll inside; nothing sticks out @CC-06 @LY-01`, async ({ page }) => {
    const errors = await start(page, { width: w, height: h });
    await goTo(page, ID); await idle(page);
    const m = () => page.evaluate(() => { const fb = document.querySelector('.t-wd__panel-fb');
      return { scroll: document.documentElement.scrollHeight - innerHeight, side: document.documentElement.scrollWidth - innerWidth, inside: fb ? fb.scrollHeight - fb.clientHeight : 0,
        out: [...document.querySelectorAll('.t-wd__badge')].some(b => { const r = b.getBoundingClientRect(), c = b.closest('.t-wd__panel').getBoundingClientRect(); return r.right > c.right + 1 || r.left < c.left - 1; }) }; });
    expect(await m(), 'before').toEqual({ scroll: 0, side: 0, inside: 0, out: false });
    await page.locator(panel(0)).click(); await idle(page); await page.waitForTimeout(100);
    expect(await m(), 'after, with the research figure').toEqual({ scroll: 0, side: 0, inside: 0, out: false });
    const place = await page.evaluate(() => { const st = document.querySelector('.t-wd__stage').getBoundingClientRect(), fb = document.querySelector('.t-wd__panel-fb').getBoundingClientRect(), q = document.querySelector('.t-wd__q');
      return { beside: fb.left >= st.right, below: fb.top >= st.bottom, oneLine: q.getBoundingClientRect().height < parseFloat(getComputedStyle(q).lineHeight) * 1.5 }; });
    if (w >= 1024) expect(place, 'desktop: the four on the left of the panel, the question on one line').toMatchObject({ beside: true, oneLine: true });
    else expect(place.below, 'tablet: the panel under the four').toBe(true);
    /* WebKit, at real timing only (not reproduced with the narration held), sized the four's row after the choice from the four as they were
       before it (701 px, not 615): the page scrolled about 127 px until the feedback ended. Contained, they take the row they are given. */
    if (w < 1024) expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-wd__stage')).contain), 'tablet: the four take the row they are given').toContain('size');
    expect(errors).toEqual([]);
  });
}

test('390 × 664: the four bands and the subtitle fit above the footer; after the choice a row of tiles pinned under the header, their tags inside the screen, and the panel brought into view to its figure @CC-06', async ({ page }) => {
  const errors = await start(page, SIZES.phone);
  // paused in the step that opens the screen, so the first line's subtitle is there to measure (a line lasts 30 ms here)
  await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c1-who'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); if (__course.audio.playing) __course.audio.toggle(); });
  await page.waitForTimeout(150);
  expect(await page.evaluate(() => !!document.querySelector('.t-wd__sub .sf-subtitle:not([hidden])')), 'the subtitle in its place').toBe(true);
  const before = await page.evaluate(() => { const ft = document.getElementById('ftr').getBoundingClientRect().top;
    return { panels: [...document.querySelectorAll('.t-wd__panel')].every(c => c.getBoundingClientRect().bottom <= ft + 1), sub: document.querySelector('.t-wd__sub').getBoundingClientRect().bottom <= ft + 1 }; });
  expect(before, 'the four and the subtitle above the footer').toEqual({ panels: true, sub: true });
  await page.evaluate(() => __course.audio.toggle()); await idle(page);
  await page.locator(panel(3)).click(); await idle(page); await page.waitForTimeout(700);
  const v = await page.evaluate(() => { const ft = document.getElementById('ftr').getBoundingClientRect(), hd = document.getElementById('hdr').getBoundingClientRect(), last = document.querySelector('.t-wd__panel-fb').lastElementChild.getBoundingClientRect();
    const tags = [...document.querySelectorAll('.t-wd__tags .sf-badge')].map(b => b.getBoundingClientRect()), ps = [...document.querySelectorAll('.t-wd__panel')].map(p => p.getBoundingClientRect());
    return { q: document.querySelector('.t-wd__q').getBoundingClientRect().height <= 1, row: ps.every(p => Math.abs(p.top - ps[0].top) < 1), tile: Math.round(ps[0].height), tags: tags.length, inside: tags.every(t => t.left >= 0 && t.right <= innerWidth),
      badge: document.querySelector('.t-wd__panel[data-k="0"] .t-wd__it').textContent, last: last.bottom <= ft.top + 1 && last.top >= hd.bottom - 1, side: document.documentElement.scrollWidth - innerWidth }; });
  expect(v).toEqual({ q: true, row: true, tile: 84, tags: 2, inside: true, badge: 'Her story follows', last: true, side: 0 });
  const pinned = await page.evaluate(() => { scrollTo(0, 1e5); const hd = document.getElementById('hdr').getBoundingClientRect(), st = document.querySelector('.t-wd__stage').getBoundingClientRect(); return st.top >= hd.bottom - 1 && st.top <= hd.bottom + 20; });
  expect(pinned, 'the tiles stay under the header while the panel scrolls').toBe(true);
  await page.evaluate(() => __course.engine.go(__course.engine.current));
  expect(await page.evaluate(() => document.activeElement.id)).toBe('who-q');
  expect(errors).toEqual([]);
});

/* A band is never shorter than its badge (a11y review, 6 Dec 2026): where four whole badges do not fit (a smaller phone, a phone on its side,
   or wider text spacing, WCAG 1.4.12, here added once the screen is drawn) the bands grow and the page scrolls; no card is cut, the subtitle's
   place stays under the four, and each band comes into view when Tab reaches it. */
const SPACING = '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }';
for (const [w, h, spacing] of [[360, 640], [320, 568], [640, 360], [390, 664, true]]) {
  test(`${w} × ${h}${spacing ? ', text spacing added once drawn' : ''}: at the question no badge is cut by its band, the page scrolls instead, and Tab brings each band into view @CC-06`, async ({ page }) => {
    const errors = await start(page, { width: w, height: h });
    await goTo(page, ID); await idle(page);
    if (spacing) await page.addStyleTag({ content: SPACING });
    // the floors come from the badges' heights as read once they change (a ResizeObserver), so the measure is polled, never slept for
    await expect.poll(() => page.evaluate(() => { const ps = [...document.querySelectorAll('.t-wd__panel')], last = ps[3].getBoundingClientRect();
      return { ask: document.querySelector('.t-wd').classList.contains('is-ask'), roles: [...document.querySelectorAll('.t-wd__role')].every(r => getComputedStyle(r).position !== 'absolute'),
        cut: ps.map(p => { const P = p.getBoundingClientRect(), C = p.querySelector('.t-wd__card').getBoundingClientRect(); return Math.round(Math.max(0, P.top - C.top) + Math.max(0, C.bottom - P.bottom)); }),
        sub: document.querySelector('.t-wd__sub').getBoundingClientRect().top >= last.bottom - 1, scrolls: document.documentElement.scrollHeight > innerHeight }; }), { timeout: 2000 })
      .toEqual({ ask: true, roles: true, cut: [0, 0, 0, 0], sub: true, scrolls: true });
    await page.evaluate(() => document.getElementById('who-q').focus());
    for (let k = 0; k < 4; k++) {
      await page.keyboard.press('Tab');
      // the course checks the place a frame after the browser's own scroll (Firefox), so the band may need a moment
      await expect.poll(() => page.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), hd = document.getElementById('hdr').getBoundingClientRect(), ft = document.getElementById('ftr').getBoundingClientRect();
        return a.dataset.k + ':' + (r.top >= Math.max(0, hd.bottom) - 1 && r.bottom <= Math.min(innerHeight, ft.top) + 1); }), { message: 'band ' + k + ' in view when focused', timeout: 1000 }).toBe(k + ':true');
    }
    expect(errors).toEqual([]);
  });
}

/* With motion on (no fast mode), nothing jumps (user, 6 Dec 2026): the question fades the last subtitle and the strip and unfolds the role lines;
   the press folds them; each feedback line opens the panel's room. The narration is held and stepped as above. */
test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });
  const WAAPI = 'a => !(window.CSSAnimation && a instanceof CSSAnimation) && !(window.CSSTransition && a instanceof CSSTransition)';
  async function open(page, size) {
    await page.setViewportSize(size); const errors = await openCourse(page, ''); await page.locator('#gate-go').click(); await page.locator('#home-t').waitFor();
    await hold(page); await goTo(page, ID); await page.waitForFunction(() => window.__n);
    await line(page, 3); await page.waitForTimeout(700);   // the last person introduced: the three others' role lines are hidden on a tablet
    await page.evaluate(() => { const l = __n.lines[3]; SF.chrome.subtitle({ id: l.id, speaker: l.speaker, text: l.text }); });   // its subtitle, as the narration would show it
    return errors;
  }
  test('768 × 1024: at the question the last subtitle and the strip fade, the role lines unfold from nothing; at the press they fold away; the copy is hidden from everyone and goes @CC-02 @CC-03', async ({ page }) => {
    const errors = await open(page, SIZES.tablet);
    const q = await page.evaluate(S => { const bar = document.querySelector('.t-wd__sub > .sf-subtitle'), at = [bar.offsetLeft, bar.offsetTop, bar.offsetWidth].join(); const e1 = __n.o.onEnd; __n.o.onEnd = null; e1();
      const copy = document.querySelector('.t-wd__sub > .t-wd__leaving'), lead = document.querySelector('.t-wd__lead'), rs = [...document.querySelectorAll('.t-wd__role')];
      const folds = rs.map(r => r.getAnimations().filter(eval(S))[0]).filter(Boolean);
      folds.forEach(a => { a.pause(); a.currentTime = 0; });
      return { copy: !!copy && copy.getAttribute('aria-hidden') === 'true' && !copy.hasAttribute('aria-live') && copy.getAnimations().length > 0, where: !!copy && [copy.offsetLeft, copy.offsetTop, copy.offsetWidth].join() === at, real: !!document.querySelector('.t-wd__sub > .sf-subtitle:not(.t-wd__leaving):not([hidden])'),
        lead: getComputedStyle(lead).transitionProperty.includes('opacity') && getComputedStyle(lead).visibility === 'visible', unfolding: folds.length, fromNothing: folds.every(a => a.effect.target.getBoundingClientRect().height < 1) }; }, WAAPI);
    expect(q).toEqual({ copy: true, where: true, real: false, lead: true, unfolding: 3, fromNothing: true });   // where: the copy fades where the bar was
    await page.evaluate(S => document.querySelectorAll('.t-wd__role').forEach(r => r.getAnimations().filter(eval(S)).forEach(a => a.finish())), WAAPI);
    await page.waitForFunction(() => !document.querySelector('.t-wd__leaving'), null, { timeout: 2000 });   // the copy goes once faded
    await page.waitForTimeout(400);
    const tall = await page.evaluate(() => document.querySelector('.t-wd__role').getBoundingClientRect().height);
    const p = await page.evaluate(([k, S]) => { document.querySelector(k).click(); const r = document.querySelector('.t-wd__role'), a = r.getAnimations().filter(eval(S))[0]; if (!a) return null; a.pause(); a.currentTime = 0; return Math.round(r.getBoundingClientRect().height); }, [panel(1), WAAPI]);
    expect(Math.abs(p - tall)).toBeLessThanOrEqual(1);   // it folds from the height it had
    await page.evaluate(S => document.querySelectorAll('.t-wd__role').forEach(r => r.getAnimations().filter(eval(S)).forEach(a => a.finish())), WAAPI);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-wd__role')).position)).toBe('absolute');   // then hidden as before, still read with the name
    expect(errors).toEqual([]);
  });
  test("768 × 1024: a feedback line opens the panel’s room from the height it had, the four above moving with it; the end is the one motion off gives @CC-04", async ({ page, browser }) => {
    const errors = await open(page, SIZES.tablet);
    await page.evaluate(() => { const e = __n.o.onEnd; __n.o.onEnd = null; e(); }); await page.waitForTimeout(300);
    await page.locator(panel(1)).click();
    await page.waitForFunction(() => window.__n && __n.lines[0] && __n.lines[0].id === 'C1-07', null, { timeout: 5000 });
    await line(page, 0); await page.waitForTimeout(900);
    const top = () => page.evaluate(() => Math.round(document.querySelector('.t-wd__panels').getBoundingClientRect().bottom + scrollY));   // the four's lower edge: the panel under them takes the room
    const before = await top();
    const held = await page.evaluate(S => { __n.o.onLine(__n.lines[1], 1); const a = document.querySelector('.t-wd__panel-fb').getAnimations().filter(eval(S))[0]; if (!a) return false; a.pause(); a.currentTime = 0; return true; }, WAAPI);
    expect(held).toBe(true);
    expect(Math.abs(await top() - before)).toBeLessThanOrEqual(2);   // nothing jumps
    expect(await page.evaluate(S => { SF.motion.hold(true); const n = document.querySelector('.t-wd__panel-fb').getAnimations().filter(eval(S)).length; SF.motion.hold(false); return n; }, WAAPI)).toBe(0);   // Pause ends it at once: a held panel is never cut
    await page.evaluate(S => document.querySelector('.t-wd__panel-fb').getAnimations().filter(eval(S)).forEach(a => a.finish()), WAAPI);
    const after = await top(); expect(before - after).toBeGreaterThan(20);
    const other = await browser.newContext({ viewport: SIZES.tablet, reducedMotion: 'reduce' }), off = await other.newPage();   // the same steps with motion off
    await openCourse(off, 'fast=1'); await off.locator('#gate-go').click(); await off.locator('#home-t').waitFor();
    await hold(off); await goTo(off, ID); await off.waitForFunction(() => window.__n);
    await off.evaluate(() => { const e = __n.o.onEnd; __n.o.onEnd = null; e(); }); await off.locator(panel(1)).click();
    await off.waitForFunction(() => window.__n && __n.lines[0] && __n.lines[0].id === 'C1-07'); await line(off, 0); await line(off, 1); await off.waitForTimeout(300);
    expect(await off.evaluate(() => document.querySelector('.t-wd__panel-fb').getAnimations().length)).toBe(0);
    expect(await off.evaluate(() => Math.round(document.querySelector('.t-wd__panels').getBoundingClientRect().bottom + scrollY))).toBe(after);
    await other.close();
    expect(errors).toEqual([]);
  });
});
