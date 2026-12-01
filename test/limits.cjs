/* LY-21: every kind of on-screen text at its longest allowed length (SF.engine.limits). Each built template is shown with all its texts padded to
   the limit, at the designed sizes (1280 × 720, 768 × 1024, 390 × 664) and the smallest desktop (1024 × 700), before and after the learner acts:
   no sideways scroll, no text or button wider than the box it is in, and on a desktop no page scroll. Usage: node test/limits.cjs */
const { chromium } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1'), b = await chromium.launch(), errors = [];
  const ok = (name) => console.log('  ok  ' + name);
  const SIZES = [[1280, 720, true], [1024, 700, true], [768, 1024, false], [390, 664, false]];
  /* screen, what the learner does, and what extra items it is given so that every kind of text is on a built screen at least once */
  const CASES = [['c1-who', 'who'], ['c3-intro', ''], ['c2-intro', ''], ['c2-triangle', 'concept'], ['c3-bridge', ''], ['c3-key', ''], ['c4-meet', ''], ['c4-trust', 'tagfact'], ['c3-inbox', 'inbox'],
    ['c7-vote-4', 'vote'], ['a-q7', 'question'], ['a-q4', 'question'], ['a-q6', 'message'], ['a-q8', 'question'], ['a-result', 'review']];
  const seen = new Set(); let runs = 0;
  for (const [w, h, desk] of SIZES) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })).newPage();
    p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base); await p.click('#gate-go');
    /* pad every text to its limit with its own words, so it reads like a long version of itself */
    const kinds = await p.evaluate(() => {
      const L = SF.engine.limits, pad = (t, n) => { let s = t; const w = t.replace(/[.?!”’]+$/, '').split(' '); let k = 0; while (s.length < n) s = s.replace(/[.?!]?$/, '') + ' ' + w[k++ % w.length].toLowerCase() + (/[.?!]$/.test(t) ? '.' : ''); return s.slice(0, n).replace(/\s+\S*$/, m => m.length > 12 ? '' : m).trim(); };
      const fix = (o, k, kind) => { if (o && typeof o[k] === 'string') o[k] = pad(o[k], L[kind]); };
      const four = COURSE.screens.find(s => s.id === 'c4-trust'); four.vo[0].tag = { name: 'Erica', role: 'Senior Accounts Officer', left: 60, top: 10 }; four.vo[1].fact = { figure: '43%', text: 'of frauds are detected by a tip', source: 'Occupational Fraud 2026: A Report to the Nations', left: 60, top: 40 };
      const q6 = COURSE.screens.find(s => s.id === 'a-q6'); q6.message = { from: 'Colleague', time: '15:20', avatar: 'C', text: 'Can you approve it today?' };
      COURSE.chapters.forEach(c => { fix(c, 'title', 'chapter title'); fix(c, 'intro', 'chapter sentence'); });
      const used = new Set();
      COURSE.screens.forEach(sc => {
        SF.engine.texts(sc).forEach(x => used.add(x[0]));
        (Array.isArray(sc.vo) ? sc.vo : []).forEach(l => { if (l.lesson) fix(l.lesson, 'text', 'lesson'); if (l.bubble) fix(l, 'text', 'speech bubble'); if (l.tag) { fix(l.tag, 'name', 'name tag'); fix(l.tag, 'role', 'name tag role'); } if (l.fact) fix(l.fact, 'text', 'fact');
          (!l.traits ? [] : Array.isArray(l.traits) ? l.traits : [l.traits]).forEach(g => { g.items = g.items.map(t => pad(t, L.trait)); }); });
        (sc.requests || []).forEach(r => { fix(r, 'subject', 'request subject'); fix(r, 'from', 'request sender'); r.body = r.body.map(x => pad(x, L['request paragraph'])); fix(r, 'check', 'check step'); fix(r, 'ask', 'ask step'); if (r.check) r.why = r.vo.text; });
        fix(sc, 'statement', 'statement'); if (sc.message) fix(sc.message, 'text', 'chat message'); fix(sc, 'scenario', 'scenario'); fix(sc, 'question', sc.scenario ? 'question' : 'question alone'); fix(sc, 'review', 'review title');
        if (sc.options) sc.options = sc.options.map(o => pad(o, L.option)); if (typeof sc.feedback === 'string') fix(sc, 'feedback', 'feedback');
        (sc.sides || []).forEach(x => { fix(x, 'name', 'side name'); fix(x, 'lead', 'lead line'); x.words = x.words.split(' · ').map(t => pad(t, L['key words'])).join(' · '); });
        if (sc.fact) fix(sc.fact, 'text', 'fact');
        (sc.people || []).forEach(x => { fix(x, 'name', 'person name'); fix(x, 'role', 'person role'); });
      });
      return [...used].concat(['chapter title', 'chapter sentence']);
    });
    kinds.forEach(k => seen.add(k));
    const measure = (id) => p.evaluate((id) => {
      const m = document.getElementById('main'), out = [];
      m.querySelectorAll('p, li, h1, h2, h3, button, .sf-badge, .sf-bubble, .sf-nametag, .sf-lesson, .sf-fact, .sf-mailrow, .sf-option, .sf-picopt, .sf-message__bubble, .sf-traits > li, .t-who__name, .t-who__role').forEach(e => {
        if (!e.getClientRects().length || e.closest('.sf-visually-hidden') || getComputedStyle(e).visibility === 'hidden' || e.getBoundingClientRect().width <= 1) return;   // out of sight but read (the 1 px clipped box)
        const r = e.getBoundingClientRect(), box = e.parentElement.getBoundingClientRect();
        if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible') out.push('cut:' + (e.className || e.tagName).toString().split(' ')[0]);
        if (r.right > box.right + 1 && getComputedStyle(e.parentElement).overflowX === 'visible' && !e.closest('.sf-scene__layer, .t-over')) out.push('out:' + (e.className || e.tagName).toString().split(' ')[0]);
      });
      const scroll = document.documentElement.scrollHeight - innerHeight;
      /* when the page scrolls, say which blocks fill the main area and how tall they are, so a failure on another system can be read without reproducing it */
      const layout = scroll <= 0 ? '' : (function list(e, d) { return [...e.children].filter(c => c.getClientRects().length && !c.closest('.sf-visually-hidden')).map(c => { const b = c.getBoundingClientRect(); return '\n    ' + '  '.repeat(d) + (c.id || c.className.toString().split(' ').slice(0, 2).join('.') || c.tagName) + ' top ' + Math.round(b.top) + ' height ' + Math.round(b.height) + (d < 3 ? list(c, d + 1) : ''); }).join(''); })(m, 0);
      return { side: document.documentElement.scrollWidth - innerWidth, scroll, layout, bad: [...new Set(out)].join(','), id: COURSE.screens[__course.engine.current].id };
    }, id);
    const go = async (id) => { await p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); const d = __course.state.data; if (id === 'a-result') COURSE.questions.forEach((q, k) => { d.a[q.id] = k < 3 ? 'ABCD'[('ABCD'.indexOf(q.correct) + 1) % 4] : q.correct; }); d.m = Math.max(d.m, i); __course.engine.go(i); }, id);
      await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(120); };
    for (const [id, act] of CASES) {
      await go(id); const before = await measure(id); assert.equal(before.id, id, 'did not reach ' + id);
      if (act === 'concept') { await p.waitForSelector('.sf-picopt:not([disabled])'); await p.locator('.sf-picopt[data-side="p"]').click(); }
      if (act === 'inbox') for (let k = 0; k < 3; k++) { await p.waitForSelector('[data-choice="a"]:not([aria-disabled])'); await p.locator('[data-choice="a"]').click(); await p.waitForFunction(() => !__course.audio.playing); if (k < 2) await p.click('[data-row="' + (k + 1) + '"]'); }
      if (act === 'who') { await p.waitForSelector('.t-who__card:not([aria-disabled])'); await p.locator('.t-who__card').nth(3).click(); }
      if (act === 'vote') await p.locator('.sf-vote__btn[data-v="n"]').click();
      if (act === 'question' || act === 'message') { await p.locator('.sf-option').first().click(); await p.click('[data-act="next"]'); }
      if (act === 'review') { await p.click('[data-do="review"]'); await p.waitForTimeout(150); }
      await p.waitForFunction(() => !__course.audio.playing); await p.waitForTimeout(150); const after = await measure(id); runs++;
      for (const [when, a] of [['before', before], ['after', after]]) {
        assert.equal(a.side, 0, w + '×' + h + ' ' + id + ' ' + when + ': sideways scroll ' + a.side);
        assert.equal(a.bad, '', w + '×' + h + ' ' + id + ' ' + when + ': ' + a.bad);
        if (desk && !(act === 'review' && when === 'after')) assert.ok(a.scroll <= 0, w + '×' + h + ' ' + id + ' ' + when + ': page scroll ' + a.scroll + a.layout);
      }
    }
    await p.close();
  }
  const all = Object.keys(await (async () => { const p = await b.newPage(); await p.goto(base); const l = await p.evaluate(() => SF.engine.limits); await p.close(); return l; })());
  assert.deepEqual(all.filter(k => !seen.has(k)), [], 'kinds of text not on any built screen, so not checked at their limit');
  ok('[LY-21] every kind of on-screen text (' + all.length + ' kinds) at its longest allowed length, on ' + CASES.length + ' built screens at 1280×720, 1024×700, 768×1024 and 390×664, before and after the learner acts: no sideways scroll, nothing cut or sticking out of its box, and no page scroll on a desktop');
  /* the data check warns for a longer text, and for a crop written the old way or in the wrong form (LY-22) */
  { const p = await b.newPage(); await p.goto(base);
    const w = await p.evaluate(() => { const sc = COURSE.screens.find(s => s.id === 'c7-vote-1'); sc.statement = 'x'.repeat(SF.engine.limits.statement + 1); sc.crop = 'centre';
      const q = COURSE.screens.find(s => s.id === 'a-q4'); q.picture = { src: q.picture.src, at: '50% 50%' }; COURSE.chapters[0].intro = 'y'.repeat(SF.engine.limits['chapter sentence'] + 5);
      return __course.engine.check().map(x => x.id + ': ' + x.text); });
    assert.ok(w.some(x => x.startsWith('c7-vote-1: statement is ' + 143)), w.join('\n')); assert.ok(w.some(x => /c7-vote-1: screen\.crop must be/.test(x)), w.join('\n'));
    assert.ok(w.some(x => /a-q4: screen\.picture: "at" is now called "crop"/.test(x)), w.join('\n')); assert.ok(w.some(x => x.startsWith('chapter 1: chapter sentence is')), w.join('\n'));
    assert.ok(w.every(x => !/stop/.test(x)));
    ok('[LY-21 LY-22] the course data check warns for a text over its limit (screens and chapters), for a crop not written "x% y%", and for a crop still called "at" or "bgAt"'); await p.close(); }
  assert.deepEqual(errors, []); ok('[SH-18] no page errors');
  await b.close(); console.log('All limits tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
