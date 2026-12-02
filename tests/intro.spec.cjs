// T02 Chapter opening on a phone (rule SH-34, board "Chapter intro on a phone", approved 2 Dec 2026): one card, the number and
// "Chapter N of 8" on the picture's corner, no scroll from 360 x 640 up. The eyebrow's contrast over each picture (4.5:1 or more) was
// measured pixel by pixel when the board was made; a browser test cannot read the picture's pixels from a file:// page.
'use strict';
const { test, expect } = require('@playwright/test');
const { openCourse, goTo } = require('./helpers.cjs');

const PHONES = [[390, 664], [375, 667], [360, 640]];
if (PHONES.length !== 3) throw new Error('expected three phones');

for (const [w, h] of PHONES) {
  test(`${w} × ${h}: every chapter opening with a picture is one card and does not scroll @SH-34 @SH-06 @SH-18`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const errors = await openCourse(page);
    await page.locator('#gate-go').click();
    const ids = await page.evaluate(() => COURSE.chapters.filter(c => c.img).map(c => 'c' + c.n + '-intro'));
    expect(ids.length).toBeGreaterThanOrEqual(5);
    for (const id of ids) {
      await goTo(page, id); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(150);
      const r = await page.evaluate(() => {
        const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), pic = R(q('.t-intro__pic')), card = R(q('.t-intro--pic'));
        const num = R(q('.sf-chapter-intro__num')), eye = R(q('.t-intro__text > .sf-eyebrow')), h1 = q('.t-intro__text > h1'), meta = R(q('.sf-chapter-intro__meta')), foot = R(document.getElementById('ftr'));
        const text = s => { const rg = document.createRange(); rg.selectNodeContents(q(s)); return rg.getBoundingClientRect(); }, eyeText = text('.t-intro__text > .sf-eyebrow'), numText = text('.sf-chapter-intro__num');   // the words' own extent: the boxes span the row
        const order = [...q('.t-intro__text').children].map(e => e.className.split(' ')[0] || e.tagName).join(',');
        return {
          scroll: document.documentElement.scrollHeight - innerHeight,
          onPicture: [num, eye].every(b => b.top >= pic.top - 1 && b.bottom <= pic.bottom + 1 && b.left >= pic.left),
          inCorner: eyeText.right <= pic.left + pic.width * 0.45 && numText.right <= pic.left + pic.width * 0.45,
          titleUnder: R(h1).top >= pic.bottom, oneCard: Math.abs(card.top - pic.top) < 1 && Math.abs(card.width - pic.width) < 1 && getComputedStyle(q('.t-intro--pic')).backgroundColor !== 'rgba(0, 0, 0, 0)',
          metaShown: meta.bottom <= foot.top + 1, title: parseFloat(getComputedStyle(h1).fontSize), order,
          hidden: q('.t-intro__pic').getAttribute('aria-hidden') };
      });
      expect(r, id).toEqual({ scroll: 0, onPicture: true, inCorner: true, titleUnder: true, oneCard: true, metaShown: true, title: w < 390 ? 26 : 32,
        order: 'sf-chapter-intro__num,sf-eyebrow,sf-h1,sf-lead,sf-chapter-intro__meta', hidden: 'true' });
    }
    expect(errors).toEqual([]);
  });
}

test('a chapter opening without a picture keeps its plain card with the wave on a phone, and a desktop card is unchanged @SH-34 @SH-18', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  const errors = await openCourse(page);
  await page.locator('#gate-go').click();
  const plain = await page.evaluate(() => COURSE.chapters.filter(c => !c.img).map(c => 'c' + c.n + '-intro'));
  expect(plain.length).toBeGreaterThanOrEqual(1);
  for (const id of plain) {
    await goTo(page, id); await page.waitForTimeout(100);
    expect(await page.evaluate(() => [!!document.querySelector('.t-intro--pic'), !!document.querySelector('.t-intro .sf-wave'), getComputedStyle(document.querySelector('.t-intro__text')).display !== 'contents', document.documentElement.scrollHeight - innerHeight]), id).toEqual([false, true, true, 0]);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await goTo(page, 'c2-intro'); await page.waitForTimeout(150);
  expect(await page.evaluate(() => { const t = document.querySelector('.t-intro__text'), n = document.querySelector('.sf-chapter-intro__num'); return [getComputedStyle(t).display, Math.round(parseFloat(getComputedStyle(n).fontSize)), getComputedStyle(document.querySelector('.t-intro__pic')).position]; })).toEqual(['grid', 120, 'absolute']);
  expect(errors).toEqual([]);
});
