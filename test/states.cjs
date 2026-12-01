/* Pointer states of every control, on every kind of screen. Usage: node test/states.cjs  (needs Playwright)
   Rule (Style guide: "States every control defines"): a control that can be used must look different under the pointer; a control that
   cannot be used (disabled, aria-disabled) must not react. Screenshots and static reviews cannot see this, so it is tested here.
   A usable control must also show a focus mark when it has keyboard focus.
   A control may opt out of the hover rule with a reason in ALLOW below; nothing else is skipped. */
const { chromium, name: engine } = require('./browser.cjs'); const path = require('path'); const assert = require('assert');
const ALLOW = [
  // selector, why it need not change under the pointer
  ['.sf-option[aria-checked="true"]', 'the selected answer already carries the strongest state; the others react'],
];
(async () => {
  const base = 'file://' + path.resolve(__dirname, '../src/index.html?fast=1');
  const b = await chromium.launch(); const errors = []; const problems = []; let checked = 0, states = 0, focused = 0, unsure = 0;
  const ok = (name) => console.log('  ok  ' + name);
  let p; const open = async () => { p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' })).newPage();
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e))); };
  await open();
  const go = (id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
  const idle = () => p.waitForFunction(() => !__course.audio.playing);
  /* What is seen, not what is set: a fill that equals the surface behind the control is no change (a hover of the page colour on the page). */
  const look = (h) => h.evaluate((e) => { const c = getComputedStyle(e), a = getComputedStyle(e, '::after'), k = e.firstElementChild ? getComputedStyle(e.firstElementChild) : null;
    const clear = (v) => v === 'transparent' || /rgba\(.*,\s*0\)$/.test(v); let seen = c.backgroundColor; for (let n = e.parentElement; clear(seen) && n; n = n.parentElement) seen = getComputedStyle(n).backgroundColor;
    const al = (v) => { const m = v.match(/[\d.]+/g); return m && m.length > 3 ? +m[3] : 1; };
    if (!clear(seen) && al(seen) < 1) { let under = 'rgb(255, 255, 255)'; for (let n = e.parentElement; n; n = n.parentElement) { const b = getComputedStyle(n).backgroundColor; if (!clear(b) && al(b) === 1) { under = b; break; } }   // a see-through fill is judged as it looks over what is behind it
      const f = seen.match(/[\d.]+/g).map(Number), u = under.match(/[\d.]+/g).map(Number), a = f[3]; seen = 'rgb(' + [0, 1, 2].map(i => Math.round(f[i] * a + u[i] * (1 - a))).join(', ') + ')'; }
    return [seen, c.borderTopColor, c.color, c.boxShadow, c.opacity, c.textDecorationLine, c.outlineStyle, c.transform, a.visibility, a.opacity, k ? k.backgroundColor + k.color + k.borderTopColor : ''].join(' ~ '); });
  /* A hover that only changes the fill must be a change the eye sees: at least 5 in CIE Lab (ΔE*76). A faint step such as near-white to
     white (ΔE 6 is about the least that reads on a screen) used to pass because any change counted. */
  const lab = (rgb) => { const m = rgb.match(/[\d.]+/g); if (!m) return null; const c = m.slice(0, 3).map(v => { v = v / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, X = f((0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.95047), Y = f(0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]), Z = f((0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.08883);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
  const faint = (a, z) => { const x = a.split(' ~ '), y = z.split(' ~ '); if (!x.every((v, i) => v === y[i] || i === 0 || i === 8 || i === 9) || x[0] === y[0]) return 0;
    const p1 = lab(x[0]), p2 = lab(y[0]); if (!p1 || !p2) return 0; const d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]); return d < 5 ? d : 0; };
  const tipOnly = (a, z) => { const x = a.split(' ~ '), y = z.split(' ~ '); return x.every((v, i) => v === y[i] || i === 8 || i === 9); };   // only the tooltip changed
  async function sweep(state) {
    const scope = (await p.locator('dialog[open]').count()) ? 'dialog[open] ' : '';
    const hs = await p.locator(scope + 'button, ' + scope + 'a[href], ' + scope + 'summary').elementHandles(); let n = 0;
    for (const h of hs) {
      if (!(await h.isVisible())) continue;
      const info = await h.evaluate((e, allow) => ({ name: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) || e.className, off: e.disabled === true || e.getAttribute('aria-disabled') === 'true',
        allowed: allow.some(a => e.matches(a[0])), cursor: getComputedStyle(e).cursor === 'auto' && e.matches('a[href]') ? 'pointer' : getComputedStyle(e).cursor,   /* WebKit reports 'auto' for a link and draws the hand itself */ focusable: !e.disabled && e.tabIndex >= 0 }), ALLOW);
      await p.mouse.move(640, 3); await p.waitForTimeout(120); const rest = await look(h);
      try { await h.hover({ timeout: 2000, force: info.off }); } catch (e) { problems.push(state + ': cannot reach "' + info.name + '"'); continue; }
      await p.waitForTimeout(60); await h.evaluate(e => Promise.all(e.getAnimations({ subtree: false }).map(a => a.finished.catch(() => {})))); const over = await look(h); n++; checked++;   // compared once the hover transition has finished, whatever the engine's speed
      if (info.off) { if (!tipOnly(rest, over)) problems.push(state + ': "' + info.name + '" cannot be used but reacts to the pointer'); if (info.cursor === 'pointer') problems.push(state + ': "' + info.name + '" cannot be used but shows the hand cursor'); }
      else if (!info.allowed && (rest === over || tipOnly(rest, over))) problems.push(state + ': "' + info.name + '" can be used but looks the same under the pointer');
      else if (!info.allowed && faint(rest, over)) problems.push(state + ': "' + info.name + '" changes under the pointer, but too little to see (ΔE ' + faint(rest, over).toFixed(1) + ', needs 5)');
      else if (!info.off && info.cursor !== 'pointer') problems.push(state + ': "' + info.name + '" can be used but has no hand cursor');
      if (!info.off || info.focusable) {   // keyboard focus must be marked: an outline, or a ring drawn as a shadow (also on a control that waits: it stays in the Tab order)
        await p.mouse.move(640, 3); await p.keyboard.press('Shift'); const shadow = await h.evaluate(e => getComputedStyle(e).boxShadow);
        const f = await h.evaluate((e) => { e.focus({ preventScroll: true }); const c = getComputedStyle(e); return { on: document.activeElement === e, vis: e.matches(':focus-visible'), outline: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0, shadow: c.boxShadow }; });
        focused++; if (!f.on) problems.push(state + ': "' + info.name + '" cannot take keyboard focus'); else if (!f.vis) unsure++; else if (!f.outline && f.shadow === shadow) problems.push(state + ': "' + info.name + '" shows no focus mark');
        await h.evaluate(e => e.blur());
      }
    }
    await p.mouse.move(640, 3); return n;
  }
  const run = async (state) => { states++; const n = await sweep(state); assert.ok(n > 0, state + ': no control was found, so nothing was checked ' + problems.slice(-2).join(' | ')); console.log('      ' + state + ': ' + n + ' controls'); };

  await p.goto(base); await run('start gate');
  await p.click('#gate-go'); await run('course home, first visit');
  await p.click('#home-go'); await run('chapter intro');
  await p.click('[data-act="chapters"]'); await run('Chapters menu');
  await p.locator('dialog [data-leave]').click(); await run('Leave dialog'); await p.keyboard.press('Escape');
  await p.click('[data-act="help"]'); await run('Help dialog'); await p.keyboard.press('Escape');
  await p.click('[data-act="next"]'); await idle(); await run('placeholder screen, narration finished');
  await go('c4-meet'); await run('scene, narration playing'); await idle();
  await go('c3-inbox'); await idle(); await run('inbox, first request open');
  await p.locator('[data-choice="a"]:not([aria-disabled])').click(); await idle(); await run('inbox, one answered');
  await go('c7-vote-2'); await run('vote, ready'); await p.click('[data-v="a"]'); await idle(); await run('vote, after a wrong vote');
  await go('c7-summary'); await idle(); await run('chapter summary');
  await p.evaluate(() => __course.engine.home()); await run('course home, in progress'); await p.click('#home-reset'); await run('Start over dialog'); await p.keyboard.press('Escape');
  await go('a-q1'); await run('question, nothing chosen'); await p.locator('.sf-option').nth(0).click(); await run('question, an answer chosen'); await p.click('[data-act="next"]'); await run('question, checked');
  await go('a-q2'); await p.locator('.sf-option').nth(0).click(); await p.click('[data-act="next"]'); await p.evaluate(() => { COURSE.questions.slice(2).forEach(q => { __course.state.data.a[q.id] = 'ABCD'[('ABCD'.indexOf(q.correct) + 1) % 4]; }); }); await go('a-result'); await run('result, not passed');
  await p.click('[data-do="review"]'); await run('review answers');
  await p.evaluate(() => { __course.state.data.m = COURSE.screens.length; __course.state.data.s = [100, 1, 1]; __course.engine.home(); }); await run('course home, everything done');
  await p.reload(); await run('start gate, return visit');
  // the dark register (Chapter 8 from the reveal, the Final Takeaways): no dark screen is built yet, so built templates are switched to dark here
  await p.click('#gate-go'); await p.evaluate(() => { ['c4-meet', 'c7-vote-3', 'a-q1'].forEach(id => { COURSE.screens.find(s => s.id === id).theme = 'dark'; }); });
  const darkOn = () => p.evaluate(() => document.body.getAttribute('data-theme') === 'dark' && getComputedStyle(document.querySelector('#hdr')).backgroundColor === getComputedStyle(document.querySelector('#ftr')).backgroundColor && getComputedStyle(document.querySelector('#hdr')).backgroundColor !== 'rgb(255, 255, 255)');
  await go('c4-meet'); await idle(); assert.ok(await darkOn(), 'dark: header and footer are not dark'); await run('dark: scene, narration finished');
  await p.click('[data-act="chapters"]'); await run('dark: Chapters menu'); await p.keyboard.press('Escape');
  await p.click('[data-act="help"]'); await run('dark: Help dialog'); await p.keyboard.press('Escape');
  await go('c7-vote-3'); await idle(); await run('dark: vote, ready'); await p.click('[data-v="a"]'); await idle(); await run('dark: vote, after a vote');
  await go('a-q1'); assert.ok(await darkOn()); await run('dark: question'); await p.evaluate(() => __course.engine.home()); assert.equal(await p.evaluate(() => document.body.hasAttribute('data-theme')), false);
  await go('c4-meet'); await p.evaluate(() => __course.engine.leave()); assert.equal(await p.evaluate(() => document.body.hasAttribute('data-theme')), false); await p.reload(); assert.equal(await p.evaluate(() => document.body.hasAttribute('data-theme')), false);
  // at real speed: the controls that wait while the Narrator speaks (in fast mode the wait is over before the pointer gets there)
  const slow = async (id) => { await p.close(); await open(); await p.goto(base.replace('?fast=1', '')); await p.click('#gate-go'); await p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); __course.state.data.m = i; __course.engine.go(i); }, id); };
  await slow('c7-vote-1'); assert.equal(await p.evaluate(() => document.querySelector('.sf-vote').hidden), true); await run('vote, waiting for the Narrator'); assert.equal(await p.evaluate(() => document.querySelector('.sf-vote').hidden), true);
  await slow('c3-inbox'); assert.equal(await p.getAttribute('[data-choice="a"]', 'aria-disabled'), 'true'); await run('inbox, waiting for the Narrator'); assert.equal(await p.getAttribute('[data-choice="p"]', 'aria-disabled'), 'true');
  assert.deepEqual(problems, [], '\n  ' + problems.join('\n  ')); ok('[CT-01] ' + checked + ' controls in ' + states + ' screen states and dialogs: every usable one reacts to the pointer with a hand cursor, no unusable one does');
  assert.ok(states >= 30 && checked >= 200 && focused >= 130, 'fewer states or controls than the course has: ' + states + ' states, ' + checked + ' controls, ' + focused + ' focus checks');
  if (engine === 'chromium') assert.equal(unsure, 0, unsure + ' controls did not report keyboard focus, so their focus mark could not be judged');   /* other engines decide :focus-visible after a script focus differently */ ok('[CT-02] ' + focused + ' usable controls: each takes keyboard focus and shows a focus mark');
  assert.deepEqual(errors, []); ok('[SH-18] no console errors');
  await b.close(); console.log('All pointer-state tests passed.');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
