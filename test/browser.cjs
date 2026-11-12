/* The browser the tests run in. Default Chromium; BROWSER=firefox or BROWSER=webkit (Safari's engine) runs the same tests in those.
   Every test file takes its browser from here, so `const { chromium } = require('./browser.cjs')` launches whichever is chosen. */
const pw = require('playwright');
const name = (process.env.BROWSER || 'chromium').toLowerCase();
if (!pw[name]) throw new Error('Unknown BROWSER "' + name + '": use chromium, firefox or webkit');
module.exports = { chromium: pw[name], name };
