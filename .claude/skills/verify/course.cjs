// Helpers for /verify (see SKILL.md): open the real course from disk in any engine, reach a screen, read its state, compare with another
// commit. A verify script in the scratchpad does `const v = require('<repo>/.claude/skills/verify/course.cjs')` and only writes its own steps.
// Nothing here is a test: it drives the course and reports what it sees.
'use strict';
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

const REPO = path.resolve(__dirname, '..', '..', '..');
const pw = require(path.join(REPO, 'node_modules', 'playwright'));

// The reference window sizes (CLAUDE.md, .claude/rules/screens.md) and the extra phones the layout rules name.
const SIZES = { desktop: [1280, 720], tablet: [768, 1024], phone: [390, 664], phoneSE: [375, 667], phoneSmall: [360, 640], phoneTiny: [320, 568], landscape: [844, 390] };
const ENGINES = ['chromium', 'firefox', 'webkit'];

/* The course's src folder at another commit (default main), unpacked into a temp folder, so a "before" can be opened in every engine
   (Firefox does not let page.route() replace a file:// stylesheet). Returns the folder; remove it with cleanup(). */
function checkout(ref = 'main') {
  if (!/^[\w./~^-]+$/.test(ref) || ref.startsWith('-')) throw new Error('not a git ref: ' + ref);   // no shell runs, but an option-like ref is refused all the same (main, main~1, a hash)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-' + ref.replace(/[^\w.-]/g, '_') + '-'));
  const git = (args, enc) => execFileSync('git', args, { cwd: REPO, encoding: enc, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] });
  try {   // each file of src at that commit, written out as it is stored (no tar: Git Bash's reads "C:" as a host name)
    for (const f of git(['ls-tree', '-r', '--name-only', ref, '--', 'src'], 'utf8').split('\n').filter(Boolean)) {
      const out = path.join(dir, f); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, git(['show', ref + ':' + f]));
    }
  } catch (e) { cleanup(dir); throw e; }
  return dir;
}
function cleanup(dir) { if (dir && dir.startsWith(os.tmpdir())) fs.rmSync(dir, { recursive: true, force: true }); }

/* Opens the course. o: { engine, size: [w, h] or a SIZES name, fast (30 ms lines), from (a checkout() folder: the "before"), gate (click
   the start gate, default true), browser (reuse one) }. A width under 768 is treated as a phone (touch; isMobile where the engine has it).
   Returns { browser, context, page, errors, close }. errors collects page errors and console errors. */
async function open(o = {}) {
  const engine = o.engine || 'chromium', size = typeof o.size === 'string' ? SIZES[o.size] : (o.size || SIZES.desktop), [width, height] = size;
  const browser = o.browser || await pw[engine].launch(), phone = width < 768;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: phone, isMobile: phone && engine !== 'firefox', reducedMotion: o.reducedMotion || 'no-preference' });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const index = path.join(o.from || REPO, 'src', 'index.html');
  await page.goto(pathToFileURL(index).href + (o.fast ? '?fast=1' : ''));
  if (o.gate !== false) await page.click('#gate-go');
  return { browser, context, page, errors, close: async () => { await context.close(); if (!o.browser) await browser.close(); } };
}

/* Goes to a screen by its id (unlocking up to it), as a learner who has got that far; to the top of the page. */
async function go(page, id) {
  const ok = await page.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); if (i < 0) return false; __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); window.scrollTo(0, 0); return true; }, id);
  if (!ok) throw new Error('no screen with id ' + id);
  await page.waitForTimeout(300);
}
const home = (page) => page.evaluate(() => __course.engine.home());

/* What a learner sees and can do now, in one object: the screen, the page's scroll, sideways scroll, the heading, focus, the footer
   status, whether Next is open, the narration and the subtitle. */
function state(page) {
  return page.evaluate(() => {
    const q = s => document.querySelector(s), next = q('[data-act="next"]'), sub = q('.sf-subtitle:not([hidden])'), h1 = q('#main h1'), cur = __course.engine.current;
    return { screen: cur >= 0 && COURSE.screens[cur] ? COURSE.screens[cur].id : 'home', scroll: document.documentElement.scrollHeight - innerHeight, sideways: document.documentElement.scrollWidth > innerWidth,
      h1: h1 ? h1.textContent.trim() : '', focus: document.activeElement === document.body ? 'body' : document.activeElement.tagName + (document.activeElement.getAttribute('data-act') ? '[' + document.activeElement.getAttribute('data-act') + ']' : ''),
      status: q('#ftr-status') ? q('#ftr-status').textContent : '', next: !!next && !next.hasAttribute('aria-disabled'), playing: !!(window.SF && SF.audio.playing), subtitle: sub ? sub.textContent.trim().slice(0, 80) : '' };
  });
}

/* Holds the narration: every SF.audio.play is kept in window.__n ({ lines, o }) instead of played, so a moment can be looked at.
   step(page, i, f) calls the line's hook (onLine, or onProgress at share f); release(page) plays on from where it is held. */
const hold = (page) => page.evaluate(() => { const A = __course.audio; if (!A.__play) A.__play = A.play; A.play = function (lines, o) { window.__n = { lines, o }; }; });
const step = (page, i, f) => page.evaluate(([i, f]) => { if (f === undefined) __n.o.onLine(__n.lines[i], i); else __n.o.onProgress(__n.lines[i], i, f); }, [i, f]);
const release = (page) => page.evaluate(() => { __course.audio.play = __course.audio.__play; const cb = __n.o.onEnd; __n.o.onEnd = null; if (cb) cb(); });

/* The worst contrast of an element's text against what is behind it, from a screenshot with the text made transparent. Needs a decoder
   for PNG: none ships with the course, so this returns the clip's path and the text colour; read the pixels in the script (Python's PIL). */
async function textBackground(page, selector, file) {
  const box = await page.evaluate((sel) => { const e = document.querySelector(sel), r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), color = getComputedStyle(e).color;
    e.style.setProperty('color', 'transparent', 'important'); return { x: b.left, y: b.top, width: b.width, height: b.height, color }; }, selector);
  await page.screenshot({ path: file, clip: { x: box.x, y: box.y, width: Math.max(1, box.width), height: Math.max(1, box.height) } });
  await page.evaluate((sel) => document.querySelector(sel).style.removeProperty('color'), selector);
  return { file, color: box.color };
}

module.exports = { REPO, SIZES, ENGINES, pw, checkout, cleanup, open, go, home, state, hold, step, release, textBackground };
