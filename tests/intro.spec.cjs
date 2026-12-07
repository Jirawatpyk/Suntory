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
  /* every chapter has a picture since Chapter 8 was built (6 Dec 2026): a plain opening is tested on Chapter 8's with its picture taken away */
  await page.evaluate(() => { const c = COURSE.chapters.find(x => x.n === 8); delete c.img; delete c.crop; });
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

/* T02 with a character, on a card taller than a desktop's (rule SH-35, board "Chapter 4", row 1b): Erica's size follows the card's
   width there, so she never reaches the text column. Every width from 768 to 1023 px, held upright and on its side, and the tallest
   window; her left edge is measured against the text column's content edge (not the words), so the longest title and sentence the
   limits allow (LY-21) are safe too. A card of a desktop's shape keeps her at 158% of the card's height, 14% from its right edge. */
const WIDTHS = [];
for (let w = 768; w <= 1023; w += 32) WIDTHS.push(w);
WIDTHS.push(1023);
const SHAPES = w => [Math.round(w * 0.75), Math.round(w * 1.0), Math.round(w * 1.333), 1366];

const measureWho = () => {
  const q = s => document.querySelector(s), R = e => e.getBoundingClientRect();
  const who = R(q('.t-intro__who')), pic = R(q('.t-intro__pic')), text = q('.t-intro__text'), t = R(text);
  return { left: who.left, right: who.right, height: who.height, picRight: pic.right, picW: pic.width, picH: pic.height,
    column: t.right - parseFloat(getComputedStyle(text).paddingRight) };
};

test('every width from 768 to 1023 px, upright and on its side: Erica stays clear of the opening\'s text column @SH-35', async ({ page }) => {
  test.slow();   // 36 window sizes, one screen each: about 20 s in Firefox on its own, more beside the other workers
  await page.setViewportSize({ width: 768, height: 1024 });
  const errors = await openCourse(page);
  await page.locator('#gate-go').click();
  let n = 0;
  for (const w of WIDTHS) for (const h of SHAPES(w)) {
    await page.setViewportSize({ width: w, height: h });
    await goTo(page, 'c4-intro');
    await expect(page.locator('.t-intro__who')).toBeVisible();
    const m = await page.evaluate(measureWho);
    expect(m.left, `${w} × ${h}: Erica's left edge ${Math.round(m.left)}, text column ends ${Math.round(m.column)}`).toBeGreaterThanOrEqual(m.column - 1);
    expect(m.right - m.picRight, `${w} × ${h}: at most 2% of the card past its right edge`).toBeLessThanOrEqual(0.02 * m.picW + 1);
    n++;
  }
  expect(n).toBeGreaterThanOrEqual(36);
  expect(errors).toEqual([]);
});

test('a card of a desktop\'s shape keeps Erica as she was: 158% of the card\'s height, 14% from its right edge @SH-35', async ({ page }) => {
  test.slow();   // ten window sizes in a row
  const SAME = [[1280, 720], [1366, 768], [1920, 1080], [1024, 768], [1024, 1366], [1100, 720], [1000, 800], [900, 700], [800, 600], [844, 390]];
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = await openCourse(page);
  await page.locator('#gate-go').click();
  let n = 0;
  for (const [w, h] of SAME) {
    await page.setViewportSize({ width: w, height: h });
    await goTo(page, 'c4-intro');
    await expect(page.locator('.t-intro__who')).toBeVisible();
    const m = await page.evaluate(measureWho);
    expect([Math.abs(m.height - 1.58 * m.picH) < 1, Math.abs(m.picRight - m.right - 0.14 * m.picW) < 1], `${w} × ${h}`).toEqual([true, true]);
    n++;
  }
  expect(n).toBe(SAME.length);
  expect(errors).toEqual([]);
});

test.describe('with motion on', () => {
  test.use({ reducedMotion: 'no-preference' });
  test('768 × 1024: once Erica has risen and breathed, she is still clear of the text column @SH-35 @MO-08', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    const errors = await openCourse(page, '');   // real timing: the fast mode has no motion (MO-02)
    await page.locator('#gate-go').click();
    await page.waitForFunction(() => !document.querySelector('.t-veil'));   // the start gate's veil clears onto course home (SH-37)
    await goTo(page, 'c4-intro');
    await page.locator('#ci-t').waitFor();
    await page.waitForFunction(() => document.querySelector('.t-intro__who').getAnimations().length >= 2);   // the rise and the breath
    await page.evaluate(() => Promise.all(document.querySelector('.t-intro__who').getAnimations().map(a => a.finished)));
    const m = await page.evaluate(measureWho);
    expect(m.left).toBeGreaterThanOrEqual(m.column - 1);
    expect(errors).toEqual([]);
  });
});
