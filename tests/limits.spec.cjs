// LY-21: every kind of on-screen text at its longest allowed length (SF.engine.limits). Moved from test/limits.cjs.
// Each built template is shown with all its texts padded to the limit, at the designed sizes (1280 × 720, 768 × 1024, 390 × 664) and the
// smallest desktop (1024 × 700), before and after the learner acts: no sideways scroll, no text or button wider than the box it is in, and
// on a desktop no page scroll. One test per size (the older file opened a fresh page for each). The data check's warning for a longer
// text or a wrong crop (LY-21, LY-22) is tested without a browser: unit/data.test.mjs.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const { courseUrl, newPage } = require('./helpers.cjs');

const base = courseUrl();
const SIZES = [[1280, 720, true], [1024, 700, true], [768, 1024, false], [390, 664, false]];
test.describe.configure({ timeout: 180000 });
/* screen, what the learner does, and what extra items it is given so that every kind of text is on a built screen at least once */
const CASES = [['c1-who', 'who'], ['c3-intro', ''], ['c2-intro', ''], ['c2-triangle', ''], ['c2-ask', 'ask'], ['c3-bridge', ''], ['c3-key', ''], ['c4-meet', ''], ['c4-trust', ''], ['c3-inbox', 'desk'],
  ['c7-vote-4', 'vote'], ['a-intro', ''], ['a-q7', 'question'], ['a-q4', 'question'], ['a-q6', 'question'], ['a-q8', 'question'], ['a-result', 'review'],
  ['c5-scene-4', ''], ['c5-scene-6', ''], ['c5-reflect', ''], ['c5-hunt', 'hunt'], ['c5-debrief', ''],
  ['c6-bridge', ''], ['c6-case-1', ''], ['c6-case-2', ''], ['c6-case-3', '']];

for (const [w, h, desk] of SIZES) {
  test(`${w}×${h}: every kind of text at its longest allowed length, on every built screen, before and after the learner acts: no sideways scroll, nothing cut or sticking out of its box${desk ? ', no page scroll' : ''} @LY-21 @SH-18`, async ({ browser }) => {
    const errors = [], p = await newPage(browser, { viewport: { width: w, height: h }, reducedMotion: 'reduce' }); let runs = 0;
    p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base); await p.click('#gate-go');
    /* pad every text to its limit with its own words, so it reads like a long version of itself */
    const kinds = await p.evaluate(() => {
      const L = SF.engine.limits, pad = (t, n) => { let s = t; const w = t.replace(/[.?!”’]+$/, '').split(' '); let k = 0; while (s.length < n) s = s.replace(/[.?!]?$/, '') + ' ' + w[k++ % w.length].toLowerCase() + (/[.?!]$/.test(t) ? '.' : ''); return s.slice(0, n).replace(/\s+\S*$/, m => m.length > 12 ? '' : m).trim(); };
      const fix = (o, k, kind) => { if (o && typeof o[k] === 'string') o[k] = pad(o[k], L[kind]); };
      const bridge = COURSE.screens.find(s => s.id === 'c6-bridge'); bridge.vo[0].fact = { figure: '43%', text: 'of frauds are detected by a tip', source: 'Occupational Fraud 2026: A Report to the Nations', left: 60, top: 40 };   // no built screen has a fact since Chapter 4's T17 (7 Dec 2026): one on a story scene with name tags
      COURSE.chapters.forEach(c => { fix(c, 'title', 'chapter title'); fix(c, 'intro', 'chapter sentence'); fix(c, 'goal', 'chapter goal'); });
      const used = new Set();
      COURSE.screens.forEach(sc => {
        SF.engine.texts(sc).forEach(x => used.add(x[0]));
        (Array.isArray(sc.vo) ? sc.vo : []).forEach(l => { if (l.lesson) fix(l.lesson, 'text', 'lesson'); if (l.bubble) fix(l, 'text', 'speech bubble'); if (l.tag) { fix(l.tag, 'name', 'name tag'); fix(l.tag, 'role', 'name tag role'); } (l.tags || []).forEach(t => { fix(t, 'name', 'name tag'); fix(t, 'role', 'name tag role'); }); if (l.silent) fix(l, 'text', 'teller line'); if (l.fact) fix(l.fact, 'text', 'fact');
          (!l.traits ? [] : Array.isArray(l.traits) ? l.traits : [l.traits]).forEach(g => { g.items = g.items.map(t => typeof t === 'string' ? pad(t, L.trait) : Object.assign({}, t, { text: pad(t.text, L.trait) })); }); });
        (sc.requests || []).forEach(r => { fix(r, 'subject', 'request subject'); fix(r, 'from', 'request sender'); r.body = r.body.map(x => pad(x, L['request paragraph'])); fix(r, 'check', 'check step'); fix(r, 'ask', 'ask step'); fix(r, 'pause', 'pause step'); if (r.forward) { fix(r.forward, 'by', 'forward line'); fix(r.forward, 'text', 'forward line'); } if (r.attach) fix(r.attach, 'label', 'attachment label');
          r.marks = [r.body[0].slice(0, L['request mark']).replace(/\s+\S*$/, '')];   /* a marked phrase as long as allowed, taken from the padded email so it is found and marked */ if (r.check) r.why = r.vo.text; });
        if (sc.template === 'chain') { sc.duties.forEach(d => fix(d, 'text', 'duty')); fix(sc.independent, 'text', 'independent check'); fix(sc.review, 'label', 'review heading'); sc.review.items.forEach(d => fix(d, 'text', 'review check')); fix(sc.inbox, 'head', 'inbox heading'); }
        if (sc.template === 'routine') sc.checks = sc.checks.map(c => pad(c, L['card check']));
        if (sc.template === 'meet') { if (sc.badge) { fix(sc.badge, 'name', 'name tag'); fix(sc.badge, 'role', 'name tag role'); fix(sc.badge, 'dept', 'name tag role'); fix(sc.badge, 'years', 'badge years'); }   // T17
          ((sc.slip && sc.slip.rows) || []).forEach(r => fix(r, 'text', 'slip row'));
          if (sc.watch) { fix(sc.watch, 'label', 'watch label'); sc.watch.items = sc.watch.items.map(t => typeof t === 'string' ? pad(t, L['watch point']) : Object.assign({}, t, { text: pad(t.text, L['watch point']) })); } }
        if (sc.template === 'assessintro') { fix(sc, 'pass', 'pass sentence'); sc.rules.forEach(r => fix(r, 'text', 'opening rule')); }
        fix(sc, 'statement', 'statement'); fix(sc, 'scenario', 'scenario'); fix(sc, 'question', sc.scenario ? 'question' : 'question alone'); fix(sc, 'review', 'review title');
        if (sc.options) sc.options = sc.options.map(o => pad(o, L.option)); if (typeof sc.feedback === 'string') fix(sc, 'feedback', 'feedback');
        (sc.sides || []).filter(x => x && typeof x === 'object').forEach(x => { fix(x, 'name', 'side name'); fix(x, 'lead', 'lead line'); x.words = x.words.split(' · ').map(t => pad(t, L[x.inside ? 'bubble quote' : 'key words'])).join(' · '); });
        if (sc.fact) fix(sc.fact, 'text', 'fact');
        if (sc.whyNot) Object.keys(sc.whyNot).forEach(k => fix(sc.whyNot, k, 'why-not line')); fix(sc, 'bridge', 'bridge');
        (sc.people || []).forEach(x => { fix(x, 'name', 'person name'); fix(x, 'role', 'person role'); });
        if (sc.moment) fix(sc.moment, 'label', 'moment label'); if (sc.template !== 'case') fix(sc, 'lesson', 'lesson');
        if (sc.template === 'case') { fix(sc, 'heading', 'case heading'); sc.points.forEach(x => fix(x, 'text', 'case point')); fix(sc.figure, 'value', 'figure'); fix(sc.figure, 'label', 'figure label');
          fix(sc, 'lesson', 'case lesson'); fix(sc, 'principle', 'principle'); fix(sc, 'ask', 'case question'); fix(sc, 'lessonHead', 'case label'); fix(sc, 'eyebrow', 'case label'); }
        (sc.surfaces || []).forEach(x => { fix(x, 'title', 'record title'); fix(x, 'name', 'record name'); (x.rows || []).forEach(r => { fix(r, 'label', 'record label'); fix(r, 'value', 'record value'); });
          fix(x, 'month', 'calendar month'); if (x.note) fix(x.note, 'text', 'calendar note');
          if (x.kind === 'note') fix(x, 'text', 'note text'); if (x.kind === 'folder') fix(x, 'text', 'folder text');
          if (x.kind === 'mail') x.rows.forEach(r => { fix(r, 'from', 'mail sender'); fix(r, 'subject', 'mail subject'); }); });
        (sc.clues || []).forEach(c => { fix(c, 'label', 'clue label'); fix(c, 'text', 'clue line'); fix(c, 'place', 'hint place'); });
        (sc.decoys || []).forEach(c => fix(c, 'text', 'decoy line'));
        (sc.answers || []).forEach(a => { fix(a, 'label', 'answer'); fix(a, 'feedback', 'feedback'); });
      });
      return [...used].concat(['chapter title', 'chapter sentence', 'chapter goal']);
    });
    const seen = new Set(kinds);
    const measure = (id) => p.evaluate((id) => {
      const m = document.getElementById('main'), out = [];
      m.querySelectorAll('p, li, h1, h2, h3, button, .sf-badge, .sf-bubble, .sf-nametag, .sf-lesson, .t-stamp, .t-att figcaption, .sf-fact, .sf-mailrow, .t-opt, .sf-picopt, .t-tri__plabel, .t-tri__chip, .t-spot__quote, .t-tri__tag, .sf-message__bubble, .sf-traits > li, .t-wd__name, .t-wd__role, .t-moment, .sf-clue-card, .t-ask, .sf-hint, .sf-inbox-item, .sf-clue-counter, .t-screen__bar, .t-screen__name, .t-screen dl, .t-screen dt, .t-screen dd, .t-cal__month, .t-cal__pen, .t-meet__name, .t-meet__role, .t-meet__years, .t-slip__label, .t-watch .sf-eyebrow').forEach(e => {
        if (!e.getClientRects().length || e.closest('.sf-visually-hidden') || getComputedStyle(e).visibility === 'hidden' || e.getBoundingClientRect().width <= 1) return;   // out of sight but read (the 1 px clipped box)
        const r = e.getBoundingClientRect(), box = e.parentElement.getBoundingClientRect();
        if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible') out.push('cut:' + (e.className || e.tagName).toString().split(' ')[0] + ' "' + e.textContent.trim().slice(0, 30) + '"');
        if (r.right > box.right + 1 && getComputedStyle(e.parentElement).overflowX === 'visible' && !e.closest('.sf-scene__layer, .t-over')) out.push('out:' + (e.className || e.tagName).toString().split(' ')[0]);
      });
      m.querySelectorAll('.t-screen').forEach(e => { if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push('cut:t-screen'); });
      m.querySelectorAll('.t-case__card').forEach(e => { if (innerWidth >= 1024 && e.scrollHeight > e.clientHeight + 1) out.push('cut:t-case__card ' + (e.scrollHeight - e.clientHeight)); });   // a case card does not scroll in itself on a desktop (CA-02)   // a record on a picture's screen is a fixed size: its words must fit inside it (SC-11)
      const scroll = document.documentElement.scrollHeight - innerHeight;
      /* when the page scrolls, say which blocks fill the main area and how tall they are, so a failure on another system can be read without reproducing it */
      const layout = scroll <= 0 ? '' : (function list(e, d) { return [...e.children].filter(c => c.getClientRects().length && !c.closest('.sf-visually-hidden')).map(c => { const b = c.getBoundingClientRect(); return '\n    ' + '  '.repeat(d) + (c.id || c.className.toString().split(' ').slice(0, 2).join('.') || c.tagName) + ' top ' + Math.round(b.top) + ' height ' + Math.round(b.height) + (d < 3 ? list(c, d + 1) : ''); }).join(''); })(m, 0);
      return { side: document.documentElement.scrollWidth - innerWidth, scroll, layout, bad: [...new Set(out)].join(','), id: COURSE.screens[__course.engine.current].id, under: !!document.querySelector('.t-scene--under') };
    }, id);
    const go = async (id) => { await p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); const d = __course.state.data; if (id === 'a-result') COURSE.questions.forEach((q, k) => { d.a[q.id] = k < 3 ? 'ABCD'[('ABCD'.indexOf(q.correct) + 1) % 4] : q.correct; }); d.m = Math.max(d.m, i); __course.engine.go(i); }, id);
      await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(120); };
    for (const [id, act] of CASES) {
      await go(id); const before = await measure(id); assert.equal(before.id, id, 'did not reach ' + id);
      if (act === 'ask') { await p.waitForSelector('.t-tri__opt:not([aria-disabled]):not([disabled])'); await p.locator('.t-tri__opt[data-side="p"]').click(); }
      if (act === 'desk') for (let k = 0; k < 3; k++) { await p.waitForSelector('[data-choice="a"]:not([aria-disabled])'); await p.locator('[data-choice="a"]').click(); await p.waitForFunction(() => !__course.audio.playing); if (k < 2) await p.click('[data-row="' + (k + 1) + '"]'); }
      if (act === 'who') { await p.waitForSelector('.t-wd__panel:not([aria-disabled])'); await p.locator('.t-wd__panel').nth(3).click(); }
      if (act === 'vote') await p.locator('.sf-vote__btn[data-v="n"]').click();
      if (act === 'question') { await p.locator('.t-opt').first().click(); await p.click('[data-act="next"]'); }
      if (act === 'review') { await p.click('[data-do="review"]'); await p.waitForTimeout(150); }
      if (act === 'hunt') { await p.evaluate(() => { const k = COURSE.screens.find(s => s.id === 'c5-hunt').clues.map(c => c.key); [...document.querySelectorAll('.sf-hotspot[data-k]')].filter(b => b.getClientRects().length && k.includes(b.dataset.k)).forEach(b => b.click()); });
        await p.locator('.sf-vote__btn').last().click(); }
      await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(150); const after = await measure(id); runs++;
      for (const [when, a] of [['before', before], ['after', after]]) {
        assert.equal(a.side, 0, w + '×' + h + ' ' + id + ' ' + when + ': sideways scroll ' + a.side);
        assert.equal(a.bad, '', w + '×' + h + ' ' + id + ' ' + when + ': ' + a.bad);
        if (desk && !(act === 'review' && when === 'after')) assert.ok(a.scroll <= 0, w + '×' + h + ' ' + id + ' ' + when + ': page scroll ' + a.scroll + a.layout);
      }
    }

    const all = Object.keys(await p.evaluate(() => SF.engine.limits));
    assert.ok(all.length >= 20, 'only ' + all.length + ' kinds of text');
    assert.deepEqual(all.filter(k => !seen.has(k)), [], 'kinds of text not on any built screen, so not checked at their limit');
    assert.equal(runs, CASES.length, 'screens checked');
    assert.deepEqual(errors, []);
    await p.close();
  });
}
