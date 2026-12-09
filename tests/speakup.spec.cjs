// Chapter 8, If You Notice Something (pov.js, concern.js, routes.js, casefile.js, split.js; spec SU-01 to SU-10, AU-29; board "Chapter 8",
// approved 6 Dec 2026). Each cue is reached by the screen's own hooks with the narration held, as the narration would call them.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo, settle } = require('./helpers.cjs');

async function open(page, size, query = 'fast=1') {
  await page.setViewportSize(size);
  const errors = await openCourse(page, query);
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  return errors;
}
/* the narration held: SF.audio.play keeps its lines in window.__n, and line(i, f) calls the screen's own hooks as the narration would */
const hold = page => page.evaluate(() => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
const line = (page, i, f) => page.evaluate(([i, f]) => { __n.o.onLine && __n.o.onLine(__n.lines[i], i); if (f !== undefined && __n.o.onProgress) __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
const end = page => page.evaluate(() => { const cb = __n.o.onEnd; __n.o.onEnd = null; if (cb) cb(); });
/* the share of line k of screen id at which a phrase starts (where its cue is) */
const at = (page, id, k, phrase) => page.evaluate(([id, k, p]) => SF.words.startOf(p, COURSE.screens.find(s => s.id === id).vo[k].text), [id, k, phrase]);
const just = (f, d = 0.004) => Math.min(1, f + d), before = (f, d = 0.004) => Math.max(0, f - d);
const has = (page, sel, cls) => page.evaluate(([s, c]) => document.querySelector(s).classList.contains(c), [sel, cls]);
const shown = (page, sel) => page.evaluate(s => [...document.querySelectorAll(s)].map(e => +getComputedStyle(e).opacity > 0.5 && getComputedStyle(e).display !== 'none'), sel);
const frames = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const label = page => page.getAttribute('#ftr [data-act="pause"]', 'aria-label');
const C8 = ['c8-intro', 'c8-notice', 'c8-concern', 'c8-routes', 'c8-report', 'c8-findings', 'c8-after', 'c8-controls', 'c8-prevent'];

test.describe('with motion off', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the chapter: the corridor opening, then the nine screens in order, with their templates, lines and registers @SU-01', async ({ page }) => {
    const errors = await open(page, SIZES.desktop);
    const r = await page.evaluate(() => ({ ch: COURSE.screens.filter(s => s.chapter === 8).map(s => s.id + ':' + s.template + ':' + (s.vo || []).map(v => v.id).join('+') + (s.theme ? ':' + s.theme : '') + (s.long ? ':long' : '') + (s.feedback ? ':' + s.feedback.id : '')),
      img: COURSE.chapters[7].img }));
    expect(r.ch).toEqual(['c8-intro:intro:', 'c8-notice:pov:C8-01+C8-02:long', 'c8-concern:concern:C8-03', 'c8-routes:routes:C8-04+C8-05', 'c8-report:pov:C8-06',
      'c8-findings:casefile:C8-07:dark', 'c8-after:pov:C8-08+C8-09:dark:long', 'c8-controls:split:C8-10', 'c8-prevent:casefile:C8-11:C8-12']);
    expect(r.img).toBe('media/img/bg-corridor.webp');
    for (const id of ['c8-notice', 'c8-report', 'c8-after']) {   // one image with the screen's alt sentence; the title a hidden h1; every layer the picture's size
      await goTo(page, id);
      const p = await page.evaluate(() => { const pic = document.querySelector('.t-pov__pic'); return { role: pic.getAttribute('role'), alt: pic.getAttribute('aria-label'),
        h1: document.querySelector('#main h1').className, imgs: [...pic.querySelectorAll('img')].map(i => i.getAttribute('alt')) }; });
      expect(p.role).toBe('img'); expect(p.alt.length).toBeGreaterThan(20); expect(p.h1).toContain('sf-visually-hidden'); expect(p.imgs.every(a => a === '')).toBe(true);
      await page.waitForFunction(() => [...document.querySelectorAll('.t-pov__pic img')].every(i => i.complete && i.naturalWidth));
      expect(await page.evaluate(() => [...new Set([...document.querySelectorAll('.t-pov__pic img')].map(i => i.naturalWidth + '×' + i.naturalHeight))])).toEqual(['2128×912']);
    }
    expect(errors).toEqual([]);
  });

  test('c8-notice: the focus starts over there and moves to your own desk at "You hesitate"; the folders come forward at "competitive quotes"; each doubt appears at its phrase and the first line\'s fade once the next starts @SU-02 @SU-03', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c8-notice');
    const q = await at(page, 'c8-notice', 0, 'competitive quotes'), k = await at(page, 'c8-notice', 0, 'Kestrel never seems'), hes = await at(page, 'c8-notice', 1, 'You hesitate');
    await line(page, 0, 0);
    expect(await has(page, '.t-pov', 'is-there')).toBe(true); expect(await has(page, '.t-pov', 'is-key')).toBe(false);
    expect(await shown(page, '.t-pov__note')).toEqual([false, false, false, false]);
    await line(page, 0, before(k)); expect((await shown(page, '.t-pov__note'))[0]).toBe(false);
    await line(page, 0, just(k)); expect(await shown(page, '.t-pov__note')).toEqual([true, false, false, false]);
    await line(page, 0, before(q)); expect(await has(page, '.t-pov', 'is-key')).toBe(false);
    await line(page, 0, just(q)); expect(await has(page, '.t-pov', 'is-key')).toBe(true);
    // the soft copies cross-fade; no blur is animated
    const there = await page.evaluate(() => ({ softHere: getComputedStyle(document.querySelector('[data-zone="here"] .t-pov__soft')).opacity, softThere: getComputedStyle(document.querySelector('[data-zone="there"] .t-pov__soft')).opacity }));
    expect(there).toEqual({ softHere: '1', softThere: '0' });
    await line(page, 0, 1); expect(await has(page, '.t-pov', 'is-here')).toBe(false);
    expect(hes).toBe(0);   // "You hesitate" opens C8-02: the focus moves as the line starts
    await line(page, 1, 0); expect(await has(page, '.t-pov', 'is-here')).toBe(true);
    const here = await page.evaluate(() => ({ softHere: getComputedStyle(document.querySelector('[data-zone="here"] .t-pov__soft')).opacity, softThere: getComputedStyle(document.querySelector('[data-zone="there"] .t-pov__soft')).opacity,
      key: getComputedStyle(document.querySelector('.t-pov__key')).opacity, past: document.querySelector('.t-pov__note').classList.contains('is-past') }));
    expect(here).toEqual({ softHere: '0', softThere: '1', key: '0', past: true });   // the key thing goes with the focus; the first line's doubt steps back
    await line(page, 1, 1); expect(await shown(page, '.t-pov__note')).toEqual([true, true, true, true]);
    // a doubt that has stepped back keeps its words readable: muted text, not faded
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-pov__note.is-past')).opacity)).toBe('1');
  });

  test('c8-report: the folder\'s "Confidential" stamp is hidden until the folder comes forward at "Thank you", and stays on the folder at every size; the investigator speaks in a bubble @SU-03', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c8-report');
    const stamp = () => page.evaluate(() => { const s = document.querySelector('.t-pov__stamp'), k = document.querySelector('.t-pov__key img').getBoundingClientRect(), r = s.getBoundingClientRect();
      return { o: getComputedStyle(s).opacity, text: s.textContent, inside: r.left >= k.left && r.right <= k.right && r.top >= k.top && r.bottom <= k.bottom }; });
    expect((await stamp()).o).toBe('0');   // the screen is there, the line not yet started
    expect(await at(page, 'c8-report', 0, 'Thank you')).toBe(0);   // C8-06 opens with it
    await line(page, 0, 0);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-pov__bubble')).opacity)).toBe('1');
    expect(await stamp()).toEqual({ o: '1', text: 'Confidential', inside: true });
    for (const size of [SIZES.tablet, SIZES.phone, { width: 1366, height: 640 }]) { await page.setViewportSize(size); await frames(page); expect((await stamp()).inside, JSON.stringify(size)).toBe(true); }
  });

  test('c8-after: the lanyard comes forward at "left the company", the seal at "Your report was handled", and Erica\'s line is an echo, not a bubble @SU-03 @SU-04', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c8-after');
    await line(page, 0, 0);
    expect(await has(page, '.t-pov', 'is-key')).toBe(false);
    await line(page, 0, just(await at(page, 'c8-after', 0, 'left the company'))); expect(await has(page, '.t-pov', 'is-key')).toBe(true);
    expect(await shown(page, '.t-pov__seal')).toEqual([false]);
    await line(page, 0, just(await at(page, 'c8-after', 0, 'Your report was handled'))); expect(await shown(page, '.t-pov__seal')).toEqual([true]);
    expect(await shown(page, '.t-pov__echo')).toEqual([false]);
    await line(page, 1, 0);
    const e = await page.evaluate(() => { const x = document.querySelector('.t-pov__echo'); return { on: x.classList.contains('is-on'), bubble: x.classList.contains('sf-bubble'), italic: getComputedStyle(x).fontStyle, who: x.querySelector('cite').textContent }; });
    expect(e).toEqual({ on: true, bubble: false, italic: 'italic', who: 'Erica' });
  });

  test('c8-concern: the weights at their words; at "But" they fade and the meter comes down from Proof, struck, to a reasonable concern, ticked; the seal last; the card says the result @SU-05', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c8-concern');
    const id = 'c8-concern', ph = async p => at(page, id, 0, p);
    await line(page, 0, 0);
    expect(await shown(page, '.t-bar__weight')).toEqual([false, false, false]);
    await line(page, 0, just(await ph('fear'))); expect(await shown(page, '.t-bar__weight')).toEqual([true, false, false]);
    await line(page, 0, just(await ph('loyalty'))); expect(await shown(page, '.t-bar__weight')).toEqual([true, true, true]);
    const turn = await ph('But you don’t need proof'), low = await ph('You only need a reasonable concern'), seal = await ph('investigations are handled');
    await line(page, 0, before(turn)); expect(await page.evaluate(() => ['is-turned', 'is-low', 'is-sealed'].map(c => document.querySelector('.t-bar').classList.contains(c)))).toEqual([false, false, false]);
    await line(page, 0, just(turn)); expect(await page.evaluate(() => ['is-turned', 'is-low', 'is-sealed'].map(c => document.querySelector('.t-bar').classList.contains(c)))).toEqual([true, false, false]);
    const m = await page.evaluate(() => { const t = document.querySelector('.t-meter__track').getBoundingClientRect(), f = document.querySelector('.t-meter__fill').getBoundingClientRect(); return Math.round(100 * f.height / t.height); });
    expect(m).toBe(30);
    await line(page, 0, just(low)); expect(await has(page, '.t-bar', 'is-low')).toBe(true);
    await line(page, 0, just(seal)); expect(await has(page, '.t-bar', 'is-sealed')).toBe(true);
    expect(await page.getAttribute('.t-bar__gauge', 'aria-label')).toBe('What you need to speak up: A reasonable concern, not Proof');
    expect(await page.getAttribute('.t-meter__track', 'aria-hidden')).toBe('true');
  });

  for (const [name, size] of Object.entries({ desktop: SIZES.desktop, 'short window': { width: 1280, height: 620 }, laptop: { width: 1024, height: 700 }, tablet: SIZES.tablet })) {
    test(`c8-routes at ${name}: each route draws to its card at its name, and lands on the card's middle @SU-06`, async ({ page }) => {
      await open(page, size); await hold(page); await goTo(page, 'c8-routes');
      await line(page, 0, 0);
      expect(await shown(page, '.t-route')).toEqual([false, false, false]);
      await line(page, 0, just(await at(page, 'c8-routes', 0, 'contact People and Culture')));
      expect(await shown(page, '.t-route')).toEqual([true, true, false]);
      await line(page, 0, 1); await frames(page);
      const miss = await page.evaluate(() => [...document.querySelectorAll('.t-routes__lines path')].map((p, k) => { const c = document.querySelectorAll('.t-route')[k].getBoundingClientRect(), L = p.getTotalLength(),
        e = p.getPointAtLength(L), m = p.getScreenCTM(), y = m.b * e.x + m.d * e.y + m.f; return Math.abs(y - (c.top + c.height / 2)); }));
      expect(miss).toHaveLength(3);
      for (const d of miss) expect(d, name).toBeLessThanOrEqual(2);
    });
  }

  test('c8-routes: the fact at "Tips are the most common way" (the ring at 43%, its figure read at once), the people at "protects everyone"; the hotline\'s number and QR are named placeholders; nothing to press @SU-06', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c8-routes');
    await line(page, 0, 1);
    const tip = await at(page, 'c8-routes', 1, 'Tips are the most common way'), all = await at(page, 'c8-routes', 1, 'protects everyone');
    expect(await has(page, '.t-routes', 'is-fact')).toBe(false);   // all of C8-04 said, the fact not yet
    expect(tip).toBe(0);   // C8-05 opens with it
    await line(page, 1, 0); expect(await has(page, '.t-routes', 'is-fact')).toBe(true); expect(await has(page, '.t-routes', 'is-all')).toBe(false);
    await line(page, 1, just(all)); expect(await has(page, '.t-routes', 'is-all')).toBe(true);
    const r = await page.evaluate(() => ({ ring: document.querySelector('.t-ring__fill').style.getPropertyValue('--p'), read: document.querySelector('.t-ring__n').textContent.includes('43%'),
      qr: document.querySelector('.t-route__qr').getAttribute('aria-label'), num: document.querySelector('.t-route__ph').textContent,
      press: document.querySelectorAll('#main button, #main a, #main [tabindex="0"]').length }));
    expect(r.ring).toBe('43'); expect(r.read).toBe(true); expect(r.qr).toMatch(/QR code.*Suntory/); expect(r.num).toMatch(/from Suntory/); expect(r.press).toBe(0);
  });

  test('c8-findings: each finding is stamped at its phrase, in reading order down the columns, and rings its moments; the pictures stay dimmed until then; Erica\'s badge is a light card in the dark room @SU-07', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c8-findings');
    expect(await page.evaluate(() => document.body.getAttribute('data-theme'))).toBe('dark');
    await line(page, 0, 0);
    expect(await shown(page, '.t-file__item')).toEqual([false, false, false, false, false]);
    expect(await page.evaluate(() => document.querySelectorAll('.t-tl__pt.is-found').length)).toBe(0);
    const first = await at(page, 'c8-findings', 0, 'controlled the supplier record');
    await line(page, 0, just(first));
    expect(await shown(page, '.t-file__item')).toEqual([true, false, false, false, false]);
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-tl__pt.is-found')].map(p => p.dataset.key))).toEqual(['setup', 'm4']);
    await line(page, 0, 1);
    expect(await shown(page, '.t-file__item')).toEqual([true, true, true, true, true]);
    const r = await page.evaluate(() => ({ cols: [...document.querySelectorAll('.t-file__item')].map(i => Math.round(i.getBoundingClientRect().left)),
      badge: getComputedStyle(document.querySelector('.t-file__badge')).backgroundColor, dim: getComputedStyle(document.querySelector('.t-tl__pt:not(.is-found) .t-tl__pic')).opacity }));
    expect(r.cols[0]).toBe(r.cols[1]); expect(r.cols[1]).toBe(r.cols[2]); expect(r.cols[3]).toBe(r.cols[4]); expect(r.cols[3]).toBeGreaterThan(r.cols[0]);   // the first three down the first column
    expect(r.badge).toBe('rgb(255, 255, 255)');
    expect(+r.dim).toBeLessThan(1);
    // only the two dates the sources give are written
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-tl__label b')].map(b => b.textContent))).toEqual(['Seven years earlier', 'Today']);
  });

  test('c8-controls: each step rings as its duty is named; at "are now done by different people" the people change and the checks come; the list reads the result @SU-08', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c8-controls');
    const named = () => page.evaluate(() => [...document.querySelectorAll('.t-flow__step')].map(s => s.classList.contains('is-named')));
    await line(page, 0, 0); expect(await named()).toEqual([false, false, false]);
    await line(page, 0, just(await at(page, 'c8-controls', 0, 'processing invoices'))); expect(await named()).toEqual([true, true, false]);
    const split = await at(page, 'c8-controls', 0, 'are now done by different people');
    await line(page, 0, before(split)); expect(await has(page, '.t-split', 'is-split')).toBe(false);
    await line(page, 0, just(split)); expect(await has(page, '.t-split', 'is-split')).toBe(true);
    const r = await page.evaluate(() => ({ label: document.querySelector('.t-flow').getAttribute('aria-label'), steps: [...document.querySelectorAll('.t-flow__step')].map(s => s.querySelector('.t-flow__duty b').textContent + ': ' + [...s.querySelectorAll('.t-flow__name')].filter(n => n.getAttribute('aria-hidden') !== 'true').map(n => n.textContent).join('')), checks: [...document.querySelectorAll('.t-flow__check')].map(c => getComputedStyle(c).opacity),
      hidden: [...document.querySelectorAll('.t-flow__faces, .t-flow__gap')].every(e => e.getAttribute('aria-hidden') === 'true') }));
    expect(r.label).toBe(null);   // no list name: each step reads who does it now
    expect(r.steps).toEqual(['Setting up suppliers: Procurement', 'Processing invoices: Accounts payable', 'Releasing payments: Treasury']);
    expect(r.checks).toEqual(['1', '1']); expect(r.hidden).toBe(true);
  });

  test('c8-prevent: the rewind at "seven years earlier"; Yes and No once the question is asked; the chosen answer marked neutrally, the hint gone, then after the beat the feedback, each check pinned on the line as it is spoken; saved as y @SU-09', async ({ page }) => {
    const errors = await open(page, SIZES.desktop); await hold(page); await goTo(page, 'c8-prevent');
    const rw = await at(page, 'c8-prevent', 0, 'seven years earlier');
    await line(page, 0, before(rw)); expect(await has(page, '.t-case8', 'is-rewound')).toBe(false);
    expect(await page.locator('.t-pq__btns').isHidden()).toBe(true);
    await line(page, 0, just(rw)); expect(await has(page, '.t-case8', 'is-rewound')).toBe(true);
    await end(page);
    expect(await page.locator('.t-pq__btns').isVisible()).toBe(true);
    expect(await page.evaluate(() => __course.state.data.a['c8-prevent'])).toBe('i');
    expect(await page.locator('.t-pq__prompt').isVisible()).toBe(true);
    await page.click('.t-pq__btns [data-v="y"]');
    const mine = await page.evaluate(() => { const b = document.querySelector('[data-v="y"]'); return { pressed: b.getAttribute('aria-pressed'), mine: b.classList.contains('t-pq__mine'), badge: !!b.querySelector('.t-pq__you'),
      no: document.querySelector('[data-v="n"]').disabled, right: !!document.querySelector('.t-pq .is-correct, .t-pq .is-wrong') }; });
    expect(mine).toEqual({ pressed: 'true', mine: true, badge: true, no: true, right: false });
    expect(await page.locator('.t-pq__prompt').isHidden()).toBe(true);
    expect(await page.evaluate(() => __course.state.data.a['c8-prevent'])).toBe('y');
    await page.waitForSelector('.t-pq__fb .sf-feedback');   // after the beat (none in the fast mode)
    expect(await page.evaluate(() => document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length)).toBe(0);
    const t = await page.evaluate(() => COURSE.screens.find(s => s.id === 'c8-prevent').feedback.text), del = await page.evaluate(t => SF.words.startOf('verification that services', t), t);
    await line(page, 0, just(del));
    const pins = () => page.evaluate(() => [...document.querySelectorAll('.t-tl__pt')].map(p => p.dataset.key + ':' + [...p.querySelectorAll('.t-pin:not(.is-waiting)')].map(g => g.textContent).join(',')).filter(x => !x.endsWith(':')));
    expect(await pins()).toEqual(['setup:Approval', 'm2:Delivery']);
    await line(page, 0, 1);
    expect(await pins()).toEqual(['setup:Approval', 'm2:Delivery', 'm3:Payment', 'm4:Review', 'm6:Handover']);
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-checks li')].map(l => l.querySelector('.t-pin').textContent + ' ' + l.lastElementChild.textContent)))
      .toEqual(['Approval Independent supplier approval', 'Delivery Verification that services were delivered', 'Payment Separate payment authorisation', 'Handover Proper handovers', 'Review Review of unusual transactions']);
    await end(page);
    expect(await has(page, '.t-case8', 'is-reflect')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('c8-prevent: a return after the feedback has been heard shows the answer, the feedback and every pin at once; a return after only hearing the question shows Yes and No without playing it again @SU-09', async ({ page }) => {
    await open(page, SIZES.desktop); await hold(page);
    await page.evaluate(() => { __course.state.data.a['c8-prevent'] = 'n'; __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c8-prevent') + 1; });   // heard: the screen is complete
    await goTo(page, 'c8-prevent');
    const r = await page.evaluate(() => ({ pressed: document.querySelector('[data-v="n"]').getAttribute('aria-pressed'), fb: !!document.querySelector('.t-pq__fb .sf-feedback'), pins: document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length,
      rewound: document.querySelector('.t-case8').classList.contains('is-rewound'), head: document.querySelector('.sf-feedback__head').textContent.trim() }));
    expect(r).toEqual({ pressed: 'true', fb: true, pins: 5, rewound: true, head: 'Looking back, it could have been.' });
    await hold(page); await page.evaluate(() => { __course.state.data.a['c8-prevent'] = 'i'; window.__n = null; });
    await goTo(page, 'c8-concern'); await goTo(page, 'c8-prevent');
    const q = await page.evaluate(() => ({ played: !!(window.__n && window.__n.lines.some(l => l.id === 'C8-11')), btns: !document.querySelector('.t-pq__btns').hidden, rewound: document.querySelector('.t-case8').classList.contains('is-rewound') }));
    expect(q).toEqual({ played: false, btns: true, rewound: true });
  });

  test('c8-prevent: a return after answering, before the feedback was heard (left during the beat), plays the feedback as the first time: announced, its pins with its words, Next locked until it ends @SU-09', async ({ page }) => {
    const errors = await open(page, SIZES.desktop); await hold(page);
    await page.evaluate(() => { __course.state.data.a['c8-prevent'] = 'y'; window.__n = null; });
    await goTo(page, 'c8-prevent');
    const r = await page.evaluate(() => ({ played: !!(window.__n && window.__n.lines.some(l => l.id === 'C8-12')), fb: !!document.querySelector('.t-pq__fb .sf-feedback'), pins: document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length,
      reflect: document.querySelector('.t-case8').classList.contains('is-reflect'), told: document.getElementById('sr-polite') ? document.getElementById('sr-polite').textContent : null }));
    expect({ ...r, told: undefined }).toEqual({ played: true, fb: true, pins: 0, reflect: false, told: undefined });
    await line(page, 0, 1); expect(await page.evaluate(() => document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length)).toBe(5);
    await end(page); expect(await has(page, '.t-case8', 'is-reflect')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('c8-prevent: left and come back within the 0.9 s beat, the screen’s own feedback follows the words; the first visit’s beat does nothing @SU-09', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, ''); await hold(page); await goTo(page, 'c8-prevent'); await end(page);   // the real beat: no fast mode
    await page.click('.t-pq__btns [data-v="y"]'); await goTo(page, 'c8-concern'); await goTo(page, 'c8-prevent');   // within the beat
    await page.waitForTimeout(1300);   // past the first visit's beat
    await line(page, 0, 1); expect(await page.evaluate(() => document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length)).toBe(5);
    await end(page); expect(await has(page, '.t-case8', 'is-reflect')).toBe(true);
    expect(errors).toEqual([]);
  });

  for (const [name, size] of Object.entries({ desktop: SIZES.desktop, tablet: SIZES.tablet, phone: SIZES.phone })) {
    test(`c8-prevent at ${name}: Yes and No keep their room while the question plays, so the subtitle bar under them does not drop when they come @SU-09`, async ({ page }) => {
      await open(page, size); await hold(page); await goTo(page, 'c8-prevent');
      const where = () => page.evaluate(() => { const b = document.querySelector('.t-pq__btns').getBoundingClientRect(), s = document.querySelector('#main .sf-subtitle'); SF.chrome.subtitle({ speaker: 'Narrator', text: 'A line to place the bar, as long as a line of the feedback may be.' });
        const r = s && !s.classList.contains('is-docked') ? Math.round(s.getBoundingClientRect().top) : null; SF.chrome.subtitle(null); return { btns: Math.round(b.top + scrollY), bar: r === null ? null : r + Math.round(scrollY) }; });
      await line(page, 0, 0.5); const waiting = await where();
      expect(await page.locator('.t-pq__btns').isHidden()).toBe(true);
      expect(await page.evaluate(() => document.querySelector('.t-pq__btns [data-v="y"]').getBoundingClientRect().height)).toBeGreaterThan(40);   // its room, kept
      await end(page); const asked = await where();
      expect(asked.btns).toBe(waiting.btns);
      if (waiting.bar !== null) expect(asked.bar).toBe(waiting.bar);   // while a line plays the bar may be docked
    });
  }

  test('Replay starts each screen again: what arrived with the words goes, and arrives with them again (a pov screen during its first line, the routes, the findings, the rewind) @AU-04 @SU-03 @SU-06 @SU-07 @SU-09', async ({ page }) => {
    await open(page, SIZES.desktop); let n = 0;
    const cases = [['c8-notice', [[0, 1]], '.t-pov', 'is-key', '.t-pov__note.is-on'], 
      ['c8-routes', [[0, 1], [1, 1]], '.t-routes', 'is-fact', '.t-route.is-on'], ['c8-findings', [[0, 1]], '.t-case8', null, '.t-file__item.is-on, .t-tl__pt.is-found'], ['c8-prevent', [[0, 1]], '.t-case8', 'is-rewound', null]];
    for (const [id, steps, root, cls, sel] of cases) {
      await hold(page); await goTo(page, id);
      for (const [i, f] of steps) await line(page, i, f);
      if (cls) expect(await has(page, root, cls), id).toBe(true);
      if (sel) expect(await page.evaluate(s => document.querySelectorAll(s).length, sel), id).toBeGreaterThan(0);
      await line(page, 0);   // Replay: the first line starts again
      if (cls) expect(await has(page, root, cls), id + ' after Replay').toBe(false);
      if (sel) expect(await page.evaluate(s => document.querySelectorAll(s).length, sel), id + ' after Replay').toBe(0);
      n++;
    }
    expect(n).toBe(4);   // c8-report's folder and bubble come with C8-06's first word, so they are back at once
    /* the feedback on c8-prevent: its pins go and come with its words again */
    await hold(page); await page.evaluate(() => { __course.state.data.a['c8-prevent'] = 'y'; __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c8-prevent') + 1; });
    await goTo(page, 'c8-prevent'); await line(page, 0, 1);
    const pinned = () => page.evaluate(() => document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length + document.querySelectorAll('.t-checks li.is-on').length);
    expect(await pinned()).toBe(10);
    await line(page, 0); expect(await pinned(), 'c8-prevent feedback after Replay').toBe(0);
    await line(page, 0, 1); expect(await pinned()).toBe(10);
  });

  for (const [name, size] of Object.entries({ desktop: SIZES.desktop, 'short window': { width: 1280, height: 620 }, 'wide short': { width: 1366, height: 640 }, laptop: { width: 1024, height: 700 }, 'laptop 768': { width: 1024, height: 768 }, tablet: SIZES.tablet })) {
    test(`c8-prevent at ${name}: after the answer, with C8-12's subtitle bar showing, the page does not scroll and the bar is not under the footer @SU-10 @SU-09`, async ({ page }) => {
      await open(page, size); await goTo(page, 'c8-prevent');
      await page.waitForFunction(() => !__course.audio.playing);
      await page.click('.t-pq__btns [data-v="n"]');
      await page.waitForSelector('.t-pq__fb .sf-feedback'); await page.waitForFunction(() => !__course.audio.playing); await page.waitForTimeout(200);
      const r = await page.evaluate(() => { const s = document.querySelector('.sf-subtitle:not([hidden])'), f = document.querySelector('#ftr').getBoundingClientRect();
        return { scroll: document.documentElement.scrollHeight - innerHeight, bar: !!s, clear: !s || s.getBoundingClientRect().bottom <= f.top + 1 }; });
      expect(r).toEqual({ scroll: 0, bar: true, clear: true });
    });
  }

  for (const [name, size] of Object.entries({ desktop: SIZES.desktop, 'short window': { width: 1280, height: 620 }, laptop: { width: 1024, height: 700 } })) {
    test(`the timeline at ${name}, plain and with a reader's own text spacing (WCAG 1.4.12): no label meets another, the line, a dot or what follows @SU-07 @SU-10`, async ({ page }) => {
      await open(page, size); let n = 0;
      for (const spacing of [false, true]) {
        await goTo(page, 'c8-findings'); await page.waitForFunction(() => !__course.audio.playing);
        if (spacing) await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }' });
        await frames(page);
        const hits = await page.evaluate(() => {
          const box = e => e.getBoundingClientRect(), meet = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
          const labels = [...document.querySelectorAll('.t-tl__label')].map(box), others = [box(document.querySelector('.t-tl__track')), ...[...document.querySelectorAll('.t-tl__dot, .t-tl__pic')].map(box)],
            after = document.querySelector('.t-case8__recall') ? box(document.querySelector('.t-case8__recall')) : null, file = box(document.querySelector('.t-file')), out = [];
          labels.forEach((l, k) => { labels.forEach((m, j) => { if (j > k && meet(l, m)) out.push('label ' + k + ' meets label ' + j); }); others.forEach((o, j) => { if (meet(l, o)) out.push('label ' + k + ' meets line part ' + j); });
            if (after && meet(l, after)) out.push('label ' + k + ' meets the recall line'); if (meet(l, file)) out.push('label ' + k + ' meets the case file'); });
          return out; });
        expect(hits, (spacing ? 'with text spacing: ' : '') + name).toEqual([]); n++;
      }
      expect(n).toBe(2);
    });
  }

  for (const [name, size] of Object.entries({ desktop: SIZES.desktop, 'short window': { width: 1280, height: 620 }, laptop: { width: 1024, height: 700 } })) {
    test(`c8-prevent at ${name}, answered, with a reader's own text spacing: the pins on the line stay clear of the title @SU-09 @SU-10`, async ({ page }) => {
      await open(page, size); await goTo(page, 'c8-prevent'); await page.waitForFunction(() => !__course.audio.playing);
      await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }' });
      await page.click('.t-pq__btns [data-v="y"]'); await page.waitForSelector('.t-pq__fb .sf-feedback'); await page.waitForFunction(() => !__course.audio.playing); await frames(page);
      const r = await page.evaluate(() => { const h = document.querySelector('.t-case8__head').getBoundingClientRect(), pins = [...document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)')].map(p => p.getBoundingClientRect());
        return { n: pins.length, clear: pins.every(p => p.top >= h.bottom - 1) }; });
      expect(r).toEqual({ n: 5, clear: true });
    });
  }

  test('the feedback on c8-prevent is announced; on c8-controls a screen reader gets Erica before the split and the new person after @SU-09 @SU-08', async ({ page }) => {
    await open(page, SIZES.desktop); await goTo(page, 'c8-prevent');
    await page.waitForFunction(() => !__course.audio.playing); await hold(page);   // C8-12 held, so "You can continue." does not follow at once
    await page.evaluate(() => { window.__said = []; new MutationObserver(() => window.__said.push(document.getElementById('live').textContent)).observe(document.getElementById('live'), { childList: true, characterData: true, subtree: true }); });
    await page.click('.t-pq__btns [data-v="y"]'); await page.waitForSelector('.t-pq__fb .sf-feedback'); await page.waitForTimeout(150);
    const said = (await page.evaluate(() => window.__said)).join(' | ');
    expect(said).toContain('Looking back, it could have been.'); expect(said).toContain('Review of unusual transactions');
    await hold(page); await page.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c8-controls'); __course.state.data.m = i; __course.engine.go(i); }); await line(page, 0, 0);   // as a first visit (a later one opens at its end, AU-04)
    const read = () => page.evaluate(() => [...document.querySelectorAll('.t-flow__names')].map(n => [...n.children].filter(c => c.getAttribute('aria-hidden') !== 'true').map(c => c.textContent).join('')));
    expect(await read()).toEqual(['Erica', 'Erica', 'Erica']);
    await line(page, 0, 1);
    expect(await read()).toEqual(['Procurement', 'Accounts payable', 'Treasury']);
  });

  test('under 1024 px the timeline runs down the page, a row per point, and the rewind runs up it; at 320 px nothing pushes the page sideways @SU-10', async ({ page }) => {
    await open(page, SIZES.tablet); await hold(page); await goTo(page, 'c8-prevent');
    const v = await page.evaluate(() => { const t = document.querySelector('.t-tl__track').getBoundingClientRect(), pts = [...document.querySelectorAll('.t-tl__pt')].map(p => p.getBoundingClientRect());
      return { tall: t.height > t.width * 10, rows: pts.every((p, k) => !k || p.top >= pts[k - 1].bottom - 1) }; });
    expect(v).toEqual({ tall: true, rows: true });
    await line(page, 0, 1);
    expect(await page.evaluate(() => { const f = document.querySelector('.t-tl__fill'); return Math.round(f.getBoundingClientRect().height); })).toBe(0);   // emptied upwards
    await page.setViewportSize({ width: 320, height: 568 });
    for (const id of C8) { await goTo(page, id); await frames(page); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), id).toBeLessThanOrEqual(0); }
  });

  test('a phone: each row that gets a check keeps the pin\'s room from the start, so nothing on the line or under it moves as the checks are pinned (the first row once moved them 11 px) @SU-10', async ({ page }) => {
    const errors = await open(page, SIZES.phone); await hold(page); await goTo(page, 'c8-prevent'); await end(page);
    await page.click('.t-pq__btns [data-v="y"]'); await page.waitForSelector('.t-pq__fb .sf-feedback');
    const tops = () => page.evaluate(() => [...document.querySelectorAll('.t-tl__pt, .t-tl__label, .t-pq__q, .t-pq__btns')].map(e => Math.round(e.getBoundingClientRect().top + scrollY)));
    const waiting = await page.evaluate(() => [...document.querySelectorAll('.t-tl__pins .t-pin.is-waiting')].map(p => p.textContent + ':' + getComputedStyle(p).visibility));
    expect(waiting).toEqual(['Approval:hidden', 'Delivery:hidden', 'Payment:hidden', 'Review:hidden', 'Handover:hidden']);   // in the line's order, unseen
    const was = await tops(); expect(was.length).toBeGreaterThan(16);
    await line(page, 0, 1);
    expect(await page.evaluate(() => document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length)).toBe(5);
    expect(await tops()).toEqual(was);
    expect(errors).toEqual([]);
  });

  test('with reduced motion nothing on any Chapter 8 screen moves, every cue fired @SU-10', async ({ page }) => {
    await open(page, SIZES.desktop, '');
    let n = 0;
    for (const id of C8.slice(1)) {
      await hold(page); await goTo(page, id); await page.waitForTimeout(450);   // past the page fade
      await page.evaluate(() => { const o = window.__n && window.__n.o; if (!o) return; __n.lines.forEach((l, i) => { o.onLine && o.onLine(l, i); o.onProgress && o.onProgress(l, i, 1); }); });
      const moving = await page.evaluate(() => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#main') && a.playState === 'running').map(a => a.animationName || a.transitionProperty));
      expect(moving, id).toEqual([]); n++;
    }
    expect(n).toBe(8);
  });
});

test('a later visit opens at its end and stays there while its line plays again; Replay brings the parts in with their words again @AU-04 @SU-01', async ({ page }) => {
  const errors = await open(page, SIZES.desktop);
  const later = id => page.evaluate(id => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i + 1; __course.engine.go(i); }, id);
  for (const [id, sel, cls] of [['c8-concern', '.t-bar', ['is-turned', 'is-low', 'is-sealed']], ['c8-controls', '.t-split', ['is-split']]]) {
    await hold(page); await later(id);
    const state = () => page.evaluate(([s, c]) => c.map(x => document.querySelector(s).classList.contains(x)), [sel, cls]);
    expect(await state(), id + ' opens at its end').toEqual(cls.map(() => true));
    await line(page, 0, 0); await page.evaluate(() => __n.o.onProgress(__n.lines[0], 0, 0.05));   // the narration plays on a later visit too: the end stays
    expect(await state(), id + ' keeps its end while the line plays').toEqual(cls.map(() => true));
    await line(page, 0, 0);   // Replay: the first line again, after it had started
    expect(await state(), id + ' starts again on Replay').toEqual(cls.map(() => false));
    await page.evaluate(() => __n.o.onProgress(__n.lines[0], 0, 1));
    expect(await state(), id + ' arrives again with its words').toEqual(cls.map(() => true));
  }
  expect(errors).toEqual([]);
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('every Chapter 8 motion ends within 5 s of its cue, except the two long picture scenes (8 s) @MO-01 @SU-01', async ({ page }) => {
    await open(page, SIZES.desktop, '');
    const long = {};
    for (const id of C8.slice(1)) {
      await hold(page); await goTo(page, id); await page.waitForTimeout(400);
      await page.evaluate(() => { const o = window.__n && window.__n.o; if (!o) return; __n.lines.forEach((l, i) => { o.onLine && o.onLine(l, i); o.onProgress && o.onProgress(l, i, 1); }); });
      await page.waitForTimeout(100);
      const over = await page.evaluate(() => document.getAnimations().filter(a => { const t = a.effect && a.effect.getComputedTiming(), g = a.effect && a.effect.target; return t && g && g.closest && g.closest('#main') && t.iterations !== Infinity && t.endTime > 5000; })
        .map(a => a.animationName + ' ' + Math.round(a.effect.getComputedTiming().endTime)));
      if (over.length) long[id] = [...new Set(over)].sort();
    }
    expect(long).toEqual({ 'c8-notice': ['t-pov-drift 8000', 't-pov-settle 8000'], 'c8-after': ['t-pov-dolly 8000', 't-pov-drift 8000'] });
  });

  test('a long picture scene keeps Pause while it moves; Pause holds it and Play lets it go on; once it ends the button is Replay again; a short one does not keep Pause @AU-29 @SU-01', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await hold(page); await goTo(page, 'c8-notice'); await page.waitForTimeout(500);
    await page.evaluate(() => SF.chrome.syncPause()); await frames(page);
    expect(await label(page)).toBe('Pause');   // the narration is not playing, but the 8 s settle is (AU-29)
    await page.click('#ftr [data-act="pause"]'); await frames(page);
    const held = await page.evaluate(() => document.querySelector('.t-pov__plate').getAnimations().map(a => a.playState));
    expect(held).toEqual(['paused']); expect(await label(page)).toBe('Play');
    await page.click('#ftr [data-act="pause"]'); await frames(page);
    expect(await page.evaluate(() => document.querySelector('.t-pov__plate').getAnimations().map(a => a.playState))).toEqual(['running']);
    expect(await page.evaluate(() => __course.audio.playing)).toBe(false);
    await page.evaluate(() => document.querySelectorAll('.t-pov__plate, .t-pov__layer').forEach(e => e.getAnimations().forEach(a => a.finish())));
    await frames(page);
    expect(await label(page)).toBe('Play');   // ended: the button runs the narration again (the animationend listener read the footer again)
    await hold(page); await goTo(page, 'c8-report'); await page.waitForTimeout(500);
    await page.evaluate(() => SF.chrome.syncPause()); await frames(page);
    expect(await label(page)).toBe('Play');   // a 4.5 s settle: no Pause after the line
    expect(errors).toEqual([]);
  });

  test('c8-prevent: as the hint goes with the answer, Yes and No ease up into its room from where they were, not at once @SU-09', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, ''); await hold(page); await goTo(page, 'c8-prevent'); await end(page);
    /* the answers' arrival ends: wait for it, not a fixed time (WebKit on a busy CI machine once read them 14 px short) */
    expect(await settle(page, '.t-pq__btns'), 'the answers’ arrival ends').toBe(true);
    const top = () => page.evaluate(() => document.querySelector('.t-pq__btns').getBoundingClientRect().top);
    const was = await top();
    /* the press and the reading in one task, so a busy machine cannot let the ease run on in between */
    const r = await page.evaluate(() => { const g = document.querySelector('.t-pq__btns'); g.querySelector('[data-v="y"]').click();
      const a = g.getAnimations().find(x => x.effect.getKeyframes().some(k => /translateY/.test(k.transform || '')));
      return { easing: !!a, from: a ? parseFloat(a.effect.getKeyframes()[0].transform.replace(/[^0-9.-]/g, '')) : null, now: g.getBoundingClientRect().top }; });
    expect(r.easing).toBe(true);
    expect(Math.abs(r.now - was)).toBeLessThan(2);   // at the press they are still where they were (a jump would be all the way up)
    expect(await settle(page, '.t-pq__btns'), 'the ease ends').toBe(true); const after = await top();   // not a fixed wait: CI's WebKit can draw no frame for 600 ms
    expect(after).toBeLessThan(was - 10); expect(Math.abs(was - after - r.from)).toBeLessThan(2);
    expect(errors).toEqual([]);
  });

  test('c8-prevent: a return draws what is already there at once (the answers, the feedback, the pins); a return before the feedback was heard still plays it as the first time @SU-09 @MO-01', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    const idx = await page.evaluate(() => COURSE.screens.findIndex(s => s.id === 'c8-prevent'));
    /* what is moving, read in the same task as the action that starts it: on a busy machine a separate read can come after a stamp has ended */
    await page.evaluate(() => { window.__moving = () => document.getAnimations().filter(a => /^t-c8-(stamp|up)$/.test(a.animationName) && a.playState === 'running' && a.effect.target.closest('.t-case8'))
      .map(a => a.animationName + ':' + a.effect.target.className.split(' ').find(c => /^(t-pin|t-pq__btns|t-pq__fb)$/.test(c))).sort(); });
    const back = async (answer, heard) => { await page.evaluate(([a, h, i]) => { __course.state.data.a['c8-prevent'] = a; if (h) __course.state.data.m = Math.max(__course.state.data.m, i + 1); window.__n = null; }, [answer, heard, idx]);
      await hold(page); await goTo(page, 'c8-concern');
      return page.evaluate(i => { __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); return __moving(); }, idx); };
    /* left during the beat (answered, the feedback not heard): it plays as the first time, the panel arriving and the first pin at its word */
    expect(await back('y', false), 'left during the beat').toEqual(['t-c8-up:t-pq__fb']);
    expect(await page.evaluate(() => { __n.o.onLine && __n.o.onLine(__n.lines[0], 0); __n.o.onProgress && __n.o.onProgress(__n.lines[0], 0, 0); return __moving(); }), 'its first pin at its word').toContain('t-c8-stamp:t-pin');
    /* the question heard, no answer yet: Yes and No are there */
    expect(await back('i', false), 'the question heard').toEqual([]);
    /* the feedback heard: the answer, the feedback and every pin are there */
    expect(await back('n', true), 'the feedback heard').toEqual([]);
    expect(await page.evaluate(() => document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length)).toBe(5);
    expect(errors).toEqual([]);
  });

  /* a stamp starts at 1.6x: near the side it once made the page wider than the window, so a phone zoomed the page out (the footer and the docked
     subtitle slipped 11 px) and a desktop flashed a sideways scroll bar (Chapter 8 check, 7 Dec 2026) */
  test('a stamp never widens the page: the seal on c8-concern (desktop, phone) and each check pinned on c8-prevent (phone, tablet) @SU-05 @SU-09 @LY-03', async ({ page }) => {
    test.setTimeout(60000);
    const errors = await open(page, SIZES.desktop, '');
    const watch = () => page.evaluate(() => { const W = document.documentElement.clientWidth; window.__wide = 0; window.__watch = true;
      const tick = () => { if (!window.__watch) return; window.__wide = Math.max(window.__wide, document.documentElement.scrollWidth - W); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    /* the stamps held at their first frame (1.6x, the widest) and read, then let go; then the frames watched until they end (sf-dur-word) */
    const first = () => page.evaluate(() => { const s = document.getAnimations().filter(a => a.animationName === 't-c8-stamp'); s.forEach(a => { a.pause(); a.currentTime = 0; });
      const w = document.documentElement.scrollWidth - document.documentElement.clientWidth; s.forEach(a => a.play()); return s.length ? w : 'no stamp'; });
    const wide = async () => { const w = await first(); await page.waitForTimeout(900); return [w, await page.evaluate(() => { window.__watch = false; return window.__wide; })]; };
    let runs = 0;
    for (const size of [SIZES.desktop, SIZES.phone]) {
      await page.setViewportSize(size); await hold(page); await goTo(page, 'c8-concern'); await page.waitForTimeout(600);
      await watch(); await line(page, 0, just(await at(page, 'c8-concern', 0, 'investigations are handled')));
      expect(await has(page, '.t-bar', 'is-sealed'), size.width + ' px: the seal').toBe(true);
      expect(await wide(), size.width + ' px: the seal (its first frame, every frame)').toEqual([0, 0]); runs++;
    }
    for (const size of [SIZES.phone, SIZES.tablet]) {
      await page.setViewportSize(size); await page.evaluate(() => { delete __course.state.data.a['c8-prevent']; });   // not answered yet, each time
      await hold(page); await goTo(page, 'c8-prevent'); await end(page); await page.waitForTimeout(700);
      await page.click('.t-pq__btns [data-v="y"]'); await page.waitForSelector('.t-pq__fb .sf-feedback'); await page.waitForTimeout(700);
      await watch(); await line(page, 0, 1);
      expect(await page.evaluate(() => document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length), size.width + ' px: the pins').toBe(5);
      expect(await wide(), size.width + ' px: the pins (their first frame, every frame)').toEqual([0, 0]); runs++;
      /* Replay: the line starts again, its pins go, and the first (at the line's first word) stamps again at once */
      await line(page, 0, 0);
      expect(await page.evaluate(() => { const p = document.querySelector('.t-tl__pins [data-g="0"]'); return [p.classList.contains('is-waiting'), p.getAnimations().some(a => a.animationName === 't-c8-stamp' && a.playState === 'running'), document.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting)').length]; }), size.width + ' px: Replay').toEqual([false, true, 1]);
    }
    expect(runs).toBe(4);
    expect(errors).toEqual([]);
  });
});
