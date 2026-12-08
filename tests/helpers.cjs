// Shared helpers for the @playwright/test suite: open the course from its file, get past the start gate, jump to a screen.
// How the course is driven from a script: docs/testing.md.
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');

const INDEX = path.resolve(__dirname, '..', 'src', 'index.html');

// The window sizes the screens are designed at (the others are tested, not designed).
const SIZES = {
  desktop: { width: 1280, height: 720 },
  tablet: { width: 768, height: 1024 },
  phone: { width: 390, height: 664 }
};

function courseUrl(query = 'fast=1') {
  return pathToFileURL(INDEX).href + (query ? '?' + query : '');
}

// Opens the course and fails the test on any page error or console error.
async function openCourse(page, query) {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(courseUrl(query));
  return errors;
}

// Jumps to a screen by its id (unlocking the screens up to it), as tests/sweep.spec.cjs does.
async function goTo(page, id) {
  const i = await page.evaluate(sid => COURSE.screens.findIndex(s => s.id === sid), id);
  if (i < 0) throw new Error('no screen with id ' + id);
  await page.evaluate(n => { __course.state.data.m = Math.max(__course.state.data.m, n); __course.engine.go(n); }, i);
}

/* Leave and Finish call window.close(). A real browser ignores that for a window a script did not open, and Chromium and WebKit do so
   under automation too, but Firefox under automation closes the page, so a test could no longer read the goodbye screen. In every
   page from newPage() the call is recorded instead (window.__closeAsked = true). */
function keepOpen() { window.close = function () { window.__closeAsked = true; }; }

/* A page in a context of its own, as the older suite made them, so nothing is shared with another page: storage, sound unlocked,
   permissions. It takes the project's settings from playwright.config.cjs (engine profile, a device pixel ratio of 1) and these options.
   options: viewport (default 1280 × 720), reducedMotion, and any other context option. Closing the page closes its context. */
async function newPage(browser, options = {}) {
  const context = await browser.newContext({ viewport: SIZES.desktop, ...options });
  await context.addInitScript(keepOpen);
  const page = await context.newPage();
  page.close = () => context.close();   // awaited, so a test never ends while a context is still closing
  return page;
}

// Records page errors and console errors of a page into `errors`, each with a label (a window size, say) in front.
function watch(page, errors, label = '') {
  page.on('pageerror', e => errors.push(label + String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(label + m.text()); });
  return page;
}

/* Waits until every animation and transition on `sel` and inside it has ended (at most `ms`), instead of a fixed sleep: WebKit on a busy
   CI runner can draw no frame for over a second, so a sleep sized for a fast machine ends while the motion is still running. One that is
   cancelled counts as ended. Returns false if the time ran out first. It waits only for what is running when it is called: use it after
   the action that starts the motion has run (the course starts a screen's arrival at once, in engine.go), not for motion that starts later. */
const settle = (page, sel, ms = 5000) => page.evaluate(([s, ms]) => {
  const box = document.querySelector(s);
  if (!box) throw new Error('settle: nothing matches ' + s);
  return Promise.race([Promise.all(box.getAnimations({ subtree: true }).map(a => a.finished.catch(() => null))).then(() => true),
    new Promise(r => setTimeout(() => r(false), ms))]);
}, [sel, ms]);

module.exports = { SIZES, courseUrl, openCourse, goTo, newPage, watch, settle };
