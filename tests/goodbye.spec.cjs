// The goodbye pair (engine.js goodbye(); SH-39, SH-15, FN-04, LMS-19, LMS-21, LMS-23): the light card after Leave course and after Finish
// in a review visit, drawn to the board "Goodbye screens" (direction B, decided 9 Dec 2026). Each case is reached with a SCORM 1.2 stand-in
// LMS (or none), the way the LMS would open the course; the Course complete card after a normal Finish is in ending.spec.cjs.
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { SIZES, courseUrl, newPage, watch } = require('./helpers.cjs');

test.describe.configure({ timeout: 120000 });

/* an LMS that keeps what it is sent in window.__store; o.init 'false' refuses the session (LMS-21), o.commit 'false' fails every save */
function lms(o) {
  window.COURSE_CFG = { version: '1.2', passMark: 0.8 }; const st = window.__store = Object.assign({}, o.store || {});
  const g = k => st[k] == null ? '' : String(st[k]), s = (k, v) => { st[k] = String(v); return 'true'; }, z = () => '0', e = () => '';
  window.API = { LMSInitialize: () => o.init === 'false' ? 'false' : 'true', LMSFinish: () => 'true', LMSGetValue: g, LMSSetValue: s,
    LMSCommit: () => o.commit === 'false' ? 'false' : 'true', LMSGetLastError: z, LMSGetErrorString: e, LMSGetDiagnostic: e };
}
const idx = (p, id) => p.evaluate(sid => COURSE.screens.findIndex(s => s.id === sid), id);
/* opens the course (o.lms: the stand-in's options, none for no LMS), passes the gate, goes to o.at ('home' for course home, with o.m
   reached) and leaves; returns what the card shows */
async function leaveFrom(browser, errors, o, size = SIZES.desktop) {
  const p = watch(await newPage(browser, { viewport: size }), errors, o.at + ' ' + size.width + ': ');
  if (o.lms) await p.addInitScript(lms, o.lms);
  await p.goto(courseUrl()); await p.click('#gate-go'); await p.locator('#home-t').waitFor();
  const at = o.at === 'home' ? -1 : await idx(p, o.at), m = o.m === 'all' ? await p.evaluate(() => COURSE.screens.length) : Math.max(at, o.m ? await idx(p, o.m) : at);   // 'all': every screen seen, the closing screen's line included   // never less than the place: a screen past the furthest reached is locked
  await p.evaluate(([at, m, s]) => { const d = __course.state.data; d.m = Math.max(d.m, m); if (s) d.s = s; if (at < 0) __course.engine.home(); else __course.engine.go(at); }, [at, m, o.s || null]);
  if (o.before) await p.evaluate(o.before);
  if (o.m === 'all') await p.evaluate(() => { __course.state.data.m = COURSE.screens.length; });   // again after go(): the screen's own line is not heard yet
  await p.evaluate(() => __course.engine.leave()); await p.locator('#bye-t').waitFor();
  return [p, await card(p)];
}
const card = p => p.evaluate(() => {
  const c = document.querySelector('#main .t-bye'), r = c.getBoundingClientRect(), w = document.querySelector('#main > .sf-wave').getBoundingClientRect();
  const t = s => { const e = c.querySelector(s); return e ? e.textContent.trim() : null; };   // trimmed: the icon's svg brings white space
  return { mark: c.querySelector('.t-bye__mark').className.replace('t-bye__mark ', ''), markHidden: c.querySelector('.t-bye__mark').getAttribute('aria-hidden'),
    eyebrow: t('.t-bye__eyebrow'), h1: t('h1'), row: t('.t-bye__row'), rowNumHidden: c.querySelector('.t-bye__n') ? c.querySelector('.t-bye__n').getAttribute('aria-hidden') : null,
    body: t('.t-bye__body'), described: (document.getElementById(c.querySelector('h1').getAttribute('aria-describedby')) || {}).className || null, close: t('.t-bye__close'), title: document.title, focus: document.activeElement.id, controls: document.querySelectorAll('#main button, #main a, #main [tabindex="0"]').length,
    chrome: [document.getElementById('hdr').hidden, document.getElementById('ftr').hidden].join(), notice: document.getElementById('notice').hidden ? '' : document.getElementById('notice').textContent,
    scroll: document.documentElement.scrollHeight - innerHeight, sideways: document.documentElement.scrollWidth > innerWidth, clear: r.bottom <= w.top + 1 && r.top >= 0 };
});

test('saved: the place, how far and how to come back, as the board shows; MySU only with an LMS @SH-39 @SH-15', async ({ browser }) => {
  const errors = [];
  let [p, r] = await leaveFrom(browser, errors, { lms: {}, at: 'c3-inbox' });
  expect(r).toMatchObject({ mark: 't-bye__mark--ok', markHidden: 'true', eyebrow: 'Fraud Prevention', h1: 'Your progress is saved.', rowNumHidden: 'true',
    row: '3Where you stoppedChapter 3: Review and Approval Carry Responsibility', body: '2 of 8 chapters done. Open the course again from MySU to carry on.',
    close: 'You can close this window.', title: 'Your progress is saved · Fraud Prevention', focus: 'bye-t', described: 't-bye__body', controls: 0, chrome: 'true,true', notice: '' });
  expect(await p.evaluate(() => window.__closeAsked)).toBe(true); await p.close();
  [p, r] = await leaveFrom(browser, errors, { lms: {}, at: 'home', m: 'c3-inbox' });
  expect([r.row, r.body]).toEqual([null, '2 of 8 chapters done. Open the course again from MySU to carry on.']); await p.close();
  [p, r] = await leaveFrom(browser, errors, { lms: {}, at: 'a-q3' });
  expect([r.row, r.body]).toEqual(['Where you stoppedFinal Assessment', 'All 8 chapters done. Open the course again from MySU to carry on.']); await p.close();
  [p, r] = await leaveFrom(browser, errors, { lms: {}, at: 'z-closing', m: 'all', s: [90, 1, 1] });
  expect([r.row, r.body]).toEqual([null, 'You’ve completed the course and passed the Final Assessment with 90%.']); await p.close();
  /* no LMS (the Preview, a local file): no platform to name */
  [p, r] = await leaveFrom(browser, errors, { at: 'c3-inbox' });
  expect([r.h1, r.body, r.close]).toEqual(['Your progress is saved.', '2 of 8 chapters done. Open the course again to carry on.', 'You can close this window.']); await p.close();
  expect(errors).toEqual([]);
});

test('the place on the card is the one the start gate names on the way back in @SH-39 @SH-07', async ({ browser }) => {
  const errors = [];
  for (const at of ['c3-inbox', 'a-q3']) {
    const [p, r] = await leaveFrom(browser, errors, { lms: {}, at, m: 'c5-intro' });   // reached further on: the place is the screen kept, not the furthest
    const store = await p.evaluate(() => window.__store); await p.close();
    const q = watch(await newPage(browser), errors); await q.addInitScript(lms, { store }); await q.goto(courseUrl());
    const place = await q.locator('.t-gate__place').textContent();
    expect(place).toBe(at === 'c3-inbox' ? 'We’ve kept your place in Chapter 3.' : 'We’ve kept your place in the Final Assessment.');
    expect(r.row).toContain(at === 'c3-inbox' ? 'Chapter 3: ' : 'Final Assessment'); await q.close();
  }
  expect(errors).toEqual([]);
});

test('a save that failed, nothing recorded, and a review: their own words, never "saved" @SH-39 @SH-15 @LMS-19 @LMS-21 @LMS-23', async ({ browser }) => {
  const errors = [];
  let [p, r] = await leaveFrom(browser, errors, { lms: { commit: 'false' }, at: 'c3-inbox' });
  expect(r).toMatchObject({ mark: 't-bye__mark--info', h1: 'You’ve left the course.', row: null, notice: '',
    body: 'Your last steps couldn’t be saved, so the course may open a little before where you stopped.', title: 'You’ve left the course · Fraud Prevention' });
  await p.close();
  /* a page restored from the back-forward cache: its session ended at pagehide, which sends no place, so nothing since then was kept */
  [p, r] = await leaveFrom(browser, errors, { lms: {}, at: 'c3-inbox', before: () => SF.scorm.finish(false) });
  expect([r.h1, r.row, r.body]).toEqual(['You’ve left the course.', null, 'Your last steps couldn’t be saved, so the course may open a little before where you stopped.']); await p.close();
  [p, r] = await leaveFrom(browser, errors, { lms: { init: 'false' }, at: 'c3-inbox' });
  expect(r).toMatchObject({ mark: 't-bye__mark--info', h1: 'You’ve left the course.', row: null, body: 'Nothing from this visit was recorded.' });
  expect(r.notice).toContain('isn’t connected to the learning platform'); await p.close();   // the connection warning stays (SH-15)
  [p, r] = await leaveFrom(browser, errors, { lms: { store: { 'cmi.core.lesson_mode': 'review' } }, at: 'c3-inbox' });
  expect(r).toMatchObject({ mark: 't-bye__mark--info', h1: 'You’ve left the review.', row: null, body: 'Nothing from this visit is recorded, so your record stays as it was.', notice: '' });
  await p.close();
  expect(errors).toEqual([]);
});

/* The platform's page and the course from one origin (served from disk through page.route: file:// frames can't reach each other), so the
   course finds the LMS up the frames, on the platform's page, as in MySU */
async function framed(browser, withLms) {
  const p = await newPage(browser, { viewport: { width: 1300, height: 760 } }), root = path.resolve(__dirname, '..');
  await p.route('http://platform.test/**', async route => {
    const u = new URL(route.request().url());
    if (u.pathname === '/launch.html') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><title>Platform</title><iframe src="/src/index.html?fast=1" style="width:1280px;height:720px;border:0"></iframe>' });
    return route.fulfill({ path: path.join(root, decodeURIComponent(u.pathname)) });
  });
  if (withLms) await p.addInitScript({ content: 'if (window === window.top) (' + lms + ')({}); else window.COURSE_CFG = { version: "1.2", passMark: 0.8 };' });   // the API on the platform's page only; the package's version in the course
  await p.goto('http://platform.test/launch.html'); const f = p.frames()[1]; await f.waitForSelector('#gate-go');
  return [p, f];
}

test('inside the learning platform’s frame the window can’t close: back to MySU; with no LMS, the usual line @SH-39 @LMS-19', async ({ browser }) => {
  const errors = [];
  for (const withLms of [true, false]) {
    const [p, f] = await framed(browser, withLms); p.on('pageerror', e => errors.push(String(e)));
    await f.click('#gate-go'); await f.locator('#home-t').waitFor();
    await f.evaluate(() => __course.engine.leave()); await f.locator('#bye-t').waitFor();
    expect(await f.evaluate(() => [__course.scorm.isMock, !!window.API, document.querySelector('.t-bye__close').textContent])).toEqual(withLms ? [false, false, 'You can go back to MySU now.'] : [true, false, 'You can close this window.']);
    await p.close();
  }
  expect(errors).toEqual([]);
});

test('the card fits: clear of the wave, no page scroll, at the reference sizes, the smaller ones and a phone held sideways @SH-39 @LY-01 @LY-17', async ({ browser }) => {
  const errors = [];
  for (const size of [SIZES.desktop, { width: 1024, height: 700 }, SIZES.tablet, SIZES.phone, { width: 360, height: 640 }, { width: 844, height: 390 }, { width: 640, height: 360 }]) {
    for (const o of [{ lms: {}, at: 'c3-inbox' }, { lms: { init: 'false' }, at: 'c3-inbox' }]) {
      const [p, r] = await leaveFrom(browser, errors, o, size);
      expect([size.width + 'x' + size.height, r.scroll, r.sideways, r.clear]).toEqual([size.width + 'x' + size.height, 0, false, true]); await p.close();
    }
  }
  expect(errors).toEqual([]);
});
