/* The browser the tests run in. Default Chromium; BROWSER=firefox or BROWSER=webkit (Safari's engine) runs the same tests in those.
   Every test file takes its browser from here, so `const { chromium } = require('./browser.cjs')` launches whichever is chosen.
   Leave and Finish call window.close(). A real browser ignores that for a window a script did not open (the course opened from a
   file or a link), and Chromium and WebKit do so under automation too, but Firefox under automation closes the page, so a test
   could no longer read the goodbye screen. In every page the call is recorded instead (window.__closeAsked = true). */
const pw = require('playwright');
const name = (process.env.BROWSER || 'chromium').toLowerCase();
if (!pw[name]) throw new Error('Unknown BROWSER "' + name + '": use chromium, firefox or webkit');

function keepOpen() { window.close = function () { window.__closeAsked = true; }; }

const raw = pw[name];
const browserType = Object.create(raw);
browserType.launch = async function (options) {
  const b = await raw.launch(options);
  const newContext = b.newContext.bind(b), newPage = b.newPage.bind(b);
  b.newContext = async function (o) { const c = await newContext(o); await c.addInitScript(keepOpen); return c; };
  b.newPage = async function (o) { const p = await newPage(o); await p.addInitScript(keepOpen); return p; };
  return b;
};

module.exports = { chromium: browserType, name };
