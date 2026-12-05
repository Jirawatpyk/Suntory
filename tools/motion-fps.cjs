#!/usr/bin/env node
/* Frame rate of a screen's motion, with the CPU at normal speed and slowed 4 and 6 times (Chromium, Emulation.setCPUThrottlingRate),
   as .claude/rules/css.md asks for a motion on a property other than opacity and transform: the numbers go in the pull request.

   Usage: node tools/motion-fps.cjs <screen id> [--size=1280x720] [--ms=8000] [--rates=1,4,6] [--click=<selector> [--wait=<ms>]]

   It opens src/index.html (the mock LMS) at real timing with motion on, goes to the screen, and records every frame for --ms from the
   moment the screen opens, narration playing as a learner would hear it. Per rate it prints the frames per second, the 95th percentile and
   the worst frame time (ms), and how many frames took over 50 ms. Throttling slows the main thread, not painting or compositing: a
   number here is a floor to compare, not a promise about every machine. Needs Playwright with Chromium (npm install). */
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const args = process.argv.slice(2), id = args.find(a => !a.startsWith('--'));
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };   // everything after the first '=' (a selector may hold one)
if (!id) { console.error('Usage: node tools/motion-fps.cjs <screen id> [--size=1280x720] [--ms=8000] [--rates=1,4,6] [--click=<selector> [--wait=<ms>]]'); process.exit(2); }
const [width, height] = opt('size', '1280x720').split('x').map(Number), ms = +opt('ms', 8000), rates = opt('rates', '1,4,6').split(',').map(Number);
const click = opt('click', ''), wait = +opt('wait', 0);
const url = pathToFileURL(path.resolve(__dirname, '..', 'src', 'index.html')).href;

(async () => {
  const browser = await chromium.launch();
  for (const rate of rates) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference', isMobile: width < 768, hasTouch: width < 768 });
    const errors = []; page.on('pageerror', e => errors.push(String(e)));
    const cdp = await page.context().newCDPSession(page);
    await page.goto(url); await page.click('#gate-go'); await page.locator('#home-t').waitFor();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    /* the frames: from the screen opening, or (--click) from the learner's click */
    const record = () => page.evaluate(ms => { window.__fps = new Promise(done => {
      const t = [], t0 = performance.now();
      (function f(now) { t.push(now); if (now - t0 < ms) requestAnimationFrame(f); else {
        const d = t.slice(1).map((x, k) => x - t[k]).sort((a, b) => a - b);
        done({ fps: +(1000 * d.length / (t[t.length - 1] - t[0])).toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1), worst: +d[d.length - 1].toFixed(1), over50: d.filter(x => x > 50).length }); } })(t0);
    }); }, ms);
    const go = () => page.evaluate(sid => { const i = COURSE.screens.findIndex(s => s.id === sid); if (i < 0) throw new Error('no screen with id ' + sid);
      __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
    if (click) {
      await go(); const sel = ':is(' + click + '):not([aria-disabled="true"])';
      await page.locator(sel).first().waitFor({ state: 'visible', timeout: 60000 }); if (wait) await page.waitForTimeout(wait);
      await record(); await page.locator(sel).first().click();
    } else { await record(); await go(); }
    const r = await page.evaluate(() => window.__fps);
    console.log(`${id} ${width}x${height} CPU x${rate}: ${r.fps} fps, 95% of frames within ${r.p95} ms, worst ${r.worst} ms, ${r.over50} over 50 ms` + (errors.length ? '  errors: ' + errors.join(' | ') : ''));
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
