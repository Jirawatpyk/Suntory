// Chapter 5's pictures in depths (surface.js, scene.js, reflect.js; spec MO-16, MO-17, SC-11, SC-12, SC-13; board "Chapter 5", approved 4 Dec 2026):
// the layers settle and rest as the picture, the words land on their surfaces' corners at every size, the office's clouds drift until
// Pause holds them, each moment's marker and grade, and the reflection's tie. Motion is read from the animations' own clocks.
'use strict';
const { test, expect } = require('@playwright/test');
const { SIZES, openCourse, goTo } = require('./helpers.cjs');

const SCENES = ['c5-scene-1', 'c5-scene-2', 'c5-scene-3', 'c5-scene-4', 'c5-scene-5', 'c5-scene-6'];
async function open(page, size, query) {
  await page.setViewportSize(size);
  const errors = await openCourse(page, query);
  await page.locator('#gate-go').click();
  await page.locator('#home-t').waitFor();
  return errors;
}
const frames = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));   // a pause takes effect on the next frame
const depthAnims = () => [...document.querySelectorAll('.t-plate, .t-layer')].flatMap(el => el.getAnimations())
  .map(a => ({ name: a.animationName, end: Math.round(a.effect.getComputedTiming().endTime), state: a.playState, t: Math.round(a.currentTime) }));
const clouds = () => { const a = [...document.querySelectorAll('.t-clouds')].flatMap(el => el.getAnimations());
  return a.map(x => ({ name: x.animationName, state: x.playState, t: Math.round(x.currentTime), n: x.effect.getComputedTiming().iterations })); };
const label = page => page.getAttribute('#ftr [data-act="pause"]', 'aria-label');
// each surface of a screen: how far its four drawn corners are from its corners in the picture, in px
const corners = sid => {
  const sc = COURSE.screens.find(s => s.id === sid);
  return [...document.querySelectorAll('.t-surf')].map((el, i) => {
    const s = sc.surfaces[i], z = el.closest('.t-zoom'), img = (el.closest('.t-layer') || z).querySelector('.sf-scene__bg');
    const pw = +z.getAttribute('data-w'), ph = +z.getAttribute('data-h'), R = img.getBoundingClientRect(), k = Math.max(R.width / pw, R.height / ph);
    const op = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const got = [[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]].map(([x, y]) => { const d = document.createElement('i'); d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:0;height:0`;
      el.appendChild(d); const b = d.getBoundingClientRect(); d.remove(); return [b.left, b.top]; });
    const want = s.quad.map(([x, y]) => [R.left + (R.width - pw * k) * op[0] + x * k, R.top + (R.height - ph * k) * op[1] + y * k]);
    return { kind: s.kind, off: Math.max(...got.map((g, j) => Math.hypot(g[0] - want[j][0], g[1] - want[j][1]))) };
  });
};

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the layers settle together by 4.9 s and rest as the picture; Replay settles them again @MO-16 @AU-04', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await goTo(page, 'c5-scene-6');
    await page.waitForFunction(() => document.querySelectorAll('.t-layer').length === 3 && [...document.querySelectorAll('.t-layer img')].every(i => i.complete && i.naturalWidth));
    const list = await page.evaluate(`(${depthAnims})()`);
    expect(list.map(a => a.name).sort()).toEqual(['t-px-l-far', 't-px-l-mid', 't-px-l-near', 't-px-scale']);
    expect(list.every(a => a.end > 0 && a.end <= 4900), JSON.stringify(list)).toBe(true);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-scene .sf-scene'), '::after').content)).toBe('none');   // no band of light here (MO-16)
    expect(await page.evaluate(() => [...document.querySelectorAll('.t-layer img')].map(i => i.naturalWidth + '×' + i.naturalHeight))).toEqual(['2128×912', '2128×912', '2128×912']);   // each layer is the picture's size
    await page.waitForFunction(() => [...document.querySelectorAll('.t-plate, .t-layer')].flatMap(el => el.getAnimations()).every(a => a.playState === 'finished'), null, { timeout: 8000 });
    const rest = await page.evaluate(() => ({ plate: getComputedStyle(document.querySelector('.t-plate')).scale, layers: [...document.querySelectorAll('.t-layer')].map(l => getComputedStyle(l).translate) }));
    expect(rest.plate).toBe('1.03');
    expect(rest.layers.every(t => t === 'none' || /^0(px|%)?( 0(px|%)?)?$/.test(t)), JSON.stringify(rest)).toBe(true);
    await page.evaluate(() => { window.__replay = performance.now(); });
    await page.click('#ftr [data-act="replay"]');
    await frames(page);
    const again = await page.evaluate(`({ list: (${depthAnims})(), since: performance.now() - window.__replay })`);
    expect(again.list.length).toBe(4);
    expect(again.list.every(a => a.state === 'running' && a.t <= again.since + 50), JSON.stringify(again)).toBe(true);   // begun again at Replay: no older than the time since it was pressed (not a fixed second: a slow machine takes longer to get here)
    expect(errors).toEqual([]);
  });

  test('the office clouds drift without end; after the last line Pause holds them and Play frees them; Replay does not jump them back @MO-17 @AU-27 @AU-06', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await goTo(page, 'c5-scene-1');
    await page.waitForFunction(() => document.querySelector('.t-clouds') && document.querySelector('.t-clouds').getAnimations().length > 0);
    let c = await page.evaluate(`(${clouds})()`);
    expect(c).toHaveLength(1);
    expect([c[0].name, c[0].n, c[0].state]).toEqual(['t-cloud', Infinity, 'running']);
    await page.waitForFunction(() => !__course.audio.playing, null, { timeout: 30000 });
    await page.waitForTimeout(100);
    expect(await label(page)).toBe('Pause');   // the clouds still move, so Pause stays (AU-27)
    await page.click('#ftr [data-act="pause"]'); await frames(page);
    c = await page.evaluate(`(${clouds})()`);
    expect(c[0].state).toBe('paused');
    expect(await label(page)).toBe('Play');
    await page.waitForTimeout(300);
    expect((await page.evaluate(`(${clouds})()`))[0].t).toBe(c[0].t);   // held
    await page.click('#ftr [data-act="pause"]'); await frames(page);
    expect((await page.evaluate(`(${clouds})()`))[0].state).toBe('running');
    expect(await page.evaluate(() => __course.audio.playing)).toBe(false);   // Play let them go on without the narration (AU-27)
    const before = (await page.evaluate(`(${clouds})()`))[0].t;
    await page.click('#ftr [data-act="replay"]'); await frames(page);
    expect((await page.evaluate(`(${clouds})()`))[0].t).toBeGreaterThanOrEqual(before);
    expect(errors).toEqual([]);
  });

  test('same place, later: from moment 1 to 2 and back the room stays, the person swaps in 160 ms and the grade dissolves, the new picture at rest at once; a new place, as 3 to 4, has the page transition @MO-19 @MO-17', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c5-scene-4') + 1; });
    await goTo(page, 'c5-scene-1');
    await page.waitForTimeout(1500);
    const before = (await page.evaluate(`(${clouds})()`))[0].t;
    const step = act => page.evaluate(act => {   // press, then read on the next frame: the copy, the new picture's opening motion, the clouds
      /* the page fade (SH-33): running on the block, or already started and over (a loaded WebKit can draw no frame for longer than its 240 ms, so
         reading the opacity a frame later may find it at 1 already) */
      const main = document.getElementById('main'), started = [], seen = e => started.push(e);
      main.addEventListener('animationstart', seen);
      document.querySelector('#ftr [data-act="' + act + '"]').click();
      return new Promise(r => requestAnimationFrame(() => {
        const was = document.querySelector('#main .t-scene .sf-scene > .t-was'), pic = document.querySelector('#main .t-scene .sf-scene');
        const open = [...pic.querySelectorAll('.t-plate, .t-layer, .t-cast')].filter(e => !e.closest('.t-was')).flatMap(e => e.getAnimations()).filter(a => a.playState !== 'finished').map(a => a.animationName);
        const cloud = [...pic.querySelectorAll('.t-clouds')].filter(e => !e.closest('.t-was')).flatMap(e => e.getAnimations())[0];
        const area = document.querySelector('#main .sf-scene-area'), block = [...main.children].find(c => c.contains(area));
        main.removeEventListener('animationstart', seen);
        r({ id: COURSE.screens[__course.engine.current].id, was: !!was, opacity: getComputedStyle(block).opacity, faded: [...new Set(started.filter(e => e.target === block).map(e => e.animationName).concat(block.getAnimations().map(x => x.animationName)))].join(), fading: was ? [...new Set(was.getAnimations({ subtree: true }).map(a => a.playState))].join() : '', swap: was ? was.getAnimations({ subtree: true }).filter(a => !(a instanceof CSSAnimation)).map(a => (a.effect.target.matches('.t-cast, .sf-scene__contact') ? 'person ' : 'grade ') + Math.round(a.effect.getTiming().duration)).sort().join() : '', copyBeats: was ? was.querySelectorAll('.t-beat, .sf-subtitle, .t-moment').length : -1,
          open, cloud: cloud ? Math.round(cloud.currentTime) : null, focus: document.activeElement.tagName });
      }));
    }, act);
    const to2 = await step('next');
    /* moment 1 has no grade, so its copy is only the person and her shadow, gone in 160 ms: a slow engine can draw its next frame after that,
       so whether it is still there is not asked here; Back (moment 2 has a grade) shows the copy and its swap */
    expect(to2, JSON.stringify(to2)).toMatchObject({ id: 'c5-scene-2', opacity: '1', faded: '', open: [], focus: 'H1' });   // the room never fades out or in
    if (to2.was) expect(to2, JSON.stringify(to2)).toMatchObject({ fading: 'running', copyBeats: 0, swap: 'person 160,person 160' });
    expect(to2.cloud).toBeGreaterThanOrEqual(before);   // carried on, not from the start
    await page.waitForFunction(() => !document.querySelector('#main .t-was'), null, { timeout: 3000 });   // gone after the dissolve
    await page.waitForTimeout(500);   // past the double-click hold after a move (400 ms, SH-25): the swap now ends well within it
    const back = await step('back');
    expect(back, JSON.stringify(back)).toMatchObject({ id: 'c5-scene-1', was: true, open: [], swap: 'grade 940,person 160,person 160' });   // the person and her shadow swap in sf-dur-fast, moment 2's grade dissolves slowly
    /* no double image (11 Dec 2026: over ~1 s her two poses were seen at once): the swap's own clock held at sf-dur-fast + 40 ms, the old pose
       is gone and the new one whole */
    const at = await page.evaluate(() => {
      const pic = document.querySelector('#main .t-scene .sf-scene'), w = pic.querySelector('.t-was'); if (!w) return 'the copy gone before its grade';
      const held = pic.getAnimations({ subtree: true }).filter(a => !(a instanceof CSSAnimation)), o = e => Math.round(+getComputedStyle(e).opacity * 100) / 100;
      const read = ms => { held.forEach(a => { a.pause(); a.currentTime = ms; }); return { old: o(w.querySelector('.t-cast')), now: o([...pic.querySelectorAll('.t-cast')].find(e => !e.closest('.t-was'))) }; };
      const r = { half: read(80), after: read(200) }; held.forEach(a => a.play()); return r; });
    expect(at, 'half way the new pose is whole under the fading copy (never see-through); after 200 ms only the new one').toEqual({ half: { old: 0.5, now: 1 }, after: { old: 0, now: 1 } });
    /* Pause holds the dissolve (AU-03): pressed and read in the page, at once, so a slow browser cannot let the dissolve end first */
    expect(await page.evaluate(() => { const w = document.querySelector('#main .t-was'); if (!w) return 'gone before Pause';
      document.querySelector('#ftr [data-act="pause"]').click();
      return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => { if (!w.isConnected) return r('gone');
        const o = e => Math.round(+getComputedStyle(e).opacity * 100) / 100, now = [...document.querySelectorAll('#main .t-scene .sf-scene .t-cast')].find(e => !e.closest('.t-was'));
        r([...new Set(w.getAnimations({ subtree: true }).filter(a => a.playState !== 'finished').map(a => a.playState))].join() + ' ' + o(w.querySelector('.t-cast')) + ' ' + o(now)); }))); }))
      .toBe('paused 0 1');   // what is still under way, the grade, is held; the person's swap ends at once, so a held screen never shows her two poses (a11y review, 11 Dec 2026)
    await page.click('#ftr [data-act="pause"]');
    await page.waitForTimeout(1200);
    await page.click('#ftr [data-act="next"]'); await page.waitForTimeout(450);   // pressed again during the dissolve: the person is copied as she looks, not at full strength
    const again = await page.evaluate(() => new Promise(r => { document.querySelector('#ftr [data-act="next"]').click();
      requestAnimationFrame(() => { const w = document.querySelector('#main .t-was'); r(w ? [...w.children].map(c => +getComputedStyle(c).opacity) : null); }); }));
    expect(again && again.length).toBeGreaterThan(0);
    expect(again.some(o => o < 0.99), JSON.stringify(again)).toBe(true);
    await page.waitForTimeout(1200);
    await page.evaluate(() => __course.engine.go(0));   // back to the start of the course, then to moment 3 by a jump (not a neighbour)
    await page.evaluate(() => __course.engine.go(COURSE.screens.findIndex(s => s.id === 'c5-scene-3')));   // a jump of two: the page transition
    expect(await page.evaluate(() => !!document.querySelector('#main .t-was'))).toBe(false);
    await page.waitForTimeout(800);
    const to4 = await step('next');
    expect(to4.id).toBe('c5-scene-4');
    expect(to4.was).toBe(false);
    expect(to4.faded.split(',').some(n => /^sf-fade/.test(n)), JSON.stringify(to4)).toBe(true);   // another place: the page fades in (SH-33)
    expect(to4.open.length).toBeGreaterThan(0);   // another place: its layers settle
    expect(errors).toEqual([]);
  });

  test('pressed again while the last swap\'s grade still dissolves: each part is copied as it is, so an older pose stays gone @MO-19', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c5-scene-4') + 1; });
    await goTo(page, 'c5-scene-2'); await page.waitForTimeout(1500);
    await page.click('#ftr [data-act="back"]'); await page.waitForTimeout(450);   // to moment 1: moment 2's copy stays for its grade (940 ms); past the double-click hold
    expect(await page.evaluate(() => !!document.querySelector('#main .t-was')), 'moment 2\'s copy still there').toBe(true);
    /* Next: the copy now holds moment 2's parts, faded, and moment 1's, as they are. Each person's fade starts from what was seen: moment 2's
       Erica at 0 (gone 160 ms after the last press), moment 1's at 1. Before (11 Dec 2026), the copy kept moment 2's Erica at full strength. */
    const starts = await page.evaluate(() => new Promise(r => { document.querySelector('#ftr [data-act="next"]').click();
      requestAnimationFrame(() => { const w = document.querySelector('#main .t-was');
        r(w ? w.getAnimations({ subtree: true }).filter(a => a.effect.target.matches('.t-cast')).map(a => String(Math.round(+a.effect.getKeyframes()[0].opacity * 100) / 100)).sort() : null); }); }));
    expect(starts, JSON.stringify(starts)).toEqual(['0', '1']);
    expect(errors).toEqual([]);
  });

  test('a screen whose parallax is cut (no layers) is a flat picture with its band of light, and its words still land on their corners @MO-16 @SC-11 @MO-14', async ({ page }) => {
    test.skip(test.info().project.name === 'webkit' && process.platform === 'win32', 'WebKit for Windows flattens 3D transforms (see the corners test below); CI checks WebKit on Linux');
    const errors = await open(page, SIZES.desktop, '');
    let seen = 0;
    for (const id of ['c5-scene-4', 'c5-scene-6']) {
      await page.evaluate(sid => { delete COURSE.screens.find(s => s.id === sid).layers; }, id);
      await goTo(page, id);
      expect(await page.evaluate(() => [document.querySelectorAll('.t-layer').length, getComputedStyle(document.querySelector('.t-scene .sf-scene'), '::after').animationName]), id).toEqual([0, 't-band']);
      await page.waitForFunction(() => [...document.querySelectorAll('.t-plate')].flatMap(e => e.getAnimations()).every(a => a.playState === 'finished'), null, { timeout: 8000 });
      const r = await page.evaluate(corners, id);
      expect(r.length, id).toBeGreaterThan(0);
      for (const x of r) { expect(x.off, id + ' ' + x.kind).toBeLessThanOrEqual(1); seen++; }
    }
    expect(seen).toBe(2);
    expect(errors).toEqual([]);
  });

  test('the reflection: the moments arrive, and the tie and the lesson come with the lesson\'s words; Replay unties them @SC-13', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await goTo(page, 'c5-reflect');
    const together = () => page.evaluate(() => document.querySelector('.t-reflect').classList.contains('is-together'));
    expect(await page.locator('.t-strip > li:not(.t-strip__tie)').count()).toBe(6);
    expect(await together()).toBe(false);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-reflect__lesson')).visibility)).toBe('hidden');
    const t0 = Date.now();
    await page.waitForFunction(() => document.querySelector('.t-reflect').classList.contains('is-together'), null, { timeout: 20000 });
    expect(Date.now() - t0).toBeGreaterThan(1000);   // with the words, half way through the line, not as the screen opens
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-reflect__lesson')).visibility)).toBe('visible');
    await page.click('#ftr [data-act="replay"]'); await frames(page);
    expect(await together()).toBe(false);
    await page.waitForFunction(() => document.querySelector('.t-reflect').classList.contains('is-together'), null, { timeout: 20000 });
    expect(errors).toEqual([]);
  });
});

test.describe('with motion off', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const [name, size] of Object.entries(SIZES)) {
    test(`at ${name}: the words land on their surfaces' corners; nothing moves, and the rest frame is the plate at 103% @SC-11 @MO-16 @MO-17 @MO-02`, async ({ page }) => {
      /* Playwright's WebKit for Windows draws matrix3d without its perspective (the far corners spread by up to 200 px); WebKit on Linux, as in CI,
         draws it as Chromium and Firefox do (checked 4 Dec 2026 in the CI image). Real Safari is not checked here (MO-18, manual). */
      test.skip(test.info().project.name === 'webkit' && process.platform === 'win32', 'WebKit for Windows flattens 3D transforms; CI checks WebKit on Linux');
      const errors = await open(page, size, 'fast=1');
      let seen = 0;
      for (const id of ['c5-scene-4', 'c5-scene-6', 'c5-reflect']) {
        await goTo(page, id);
        await page.waitForFunction(() => [...document.querySelectorAll('.t-plate img')].every(i => i.complete && i.naturalWidth));
        await page.waitForTimeout(150);   // the picture-pixel layers are placed once the box has its size
        const r = await page.evaluate(corners, id);
        expect(r.length, id).toBeGreaterThan(0);
        for (const x of r) { expect(x.off, id + ' ' + x.kind).toBeLessThanOrEqual(1); seen++; }
        const still = await page.evaluate(() => ({ anims: [...document.querySelectorAll('.t-plate, .t-plate *')].flatMap(el => el.getAnimations()).length,
          scale: document.querySelector('.t-plate--layers') && getComputedStyle(document.querySelector('.t-plate--layers')).scale, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
        expect(still, id).toEqual({ anims: 0, scale: '1.03', wide: 0 });
      }
      expect(seen).toBeGreaterThanOrEqual(3);
      expect(errors).toEqual([]);
    });
  }

  test('with motion off, moment 1 to 2 has the page transition, no dissolve @MO-19 @MO-02', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, '');
    await page.evaluate(() => { __course.state.data.m = COURSE.screens.findIndex(s => s.id === 'c5-scene-3'); });
    await goTo(page, 'c5-scene-1');
    await page.waitForTimeout(600);   // past the guard against a double press
    const r = await page.evaluate(() => { document.querySelector('#ftr [data-act="next"]').click(); return [COURSE.screens[__course.engine.current].id, !!document.querySelector('#main .t-was')]; });
    expect(r).toEqual(['c5-scene-2', false]);
    expect(errors).toEqual([]);
  });

  test('each moment has its marker, read first, and a grade one step darker than the last; the screen\'s words are read @SC-12 @SC-11 @SC-03', async ({ page }) => {
    const errors = await open(page, SIZES.desktop, 'fast=1');
    for (const [k, id] of SCENES.entries()) {
      await goTo(page, id);
      const m = await page.evaluate(() => ({ text: document.querySelector('.t-moment').textContent, dots: document.querySelectorAll('.t-moment__dots > span').length,
        done: document.querySelectorAll('.t-moment__dots > .is-done').length, current: [...document.querySelectorAll('.t-moment__dots > span')].findIndex(s => s.classList.contains('is-current')),
        grade: document.querySelector('.t-grade') ? +document.querySelector('.t-grade').style.getPropertyValue('--grade') : 0,
        first: document.querySelector('#main .sf-visually-hidden + .sf-visually-hidden p').textContent, hidden: document.querySelector('.t-scene').getAttribute('aria-hidden'),
        inHeader: !!document.querySelector('#hdr .t-moment'), markerHidden: document.querySelector('.t-moment').getAttribute('aria-hidden') }));
      expect(m, id).toEqual({ text: 'Moment ' + (k + 1) + ' of 6', dots: 6, done: k, current: k, grade: k, first: 'Moment ' + (k + 1) + ' of 6.', hidden: 'true', inHeader: true, markerHidden: 'true' });
    }
    await goTo(page, 'c5-scene-4');
    expect(await page.textContent('#main .sf-visually-hidden + .sf-visually-hidden')).toContain('On screen: Erica’s screen shows the supplier record for Kestrel Supplies.');
    await goTo(page, 'c5-scene-6');
    expect(await page.textContent('#main .sf-visually-hidden + .sf-visually-hidden')).toContain('On screen: The wall calendar for December 2026, with a note in pen: Leave left: 20 days.');
    await goTo(page, 'c5-reflect');   // the reflection reads its picture's surfaces too
    expect(await page.textContent('#main .sf-visually-hidden + .sf-visually-hidden')).toContain('On screen: The wall calendar for December 2026');
    await goTo(page, 'c5-scene-6');
    const dark = await page.evaluate(() => getComputedStyle(document.querySelector('.t-grade')).backgroundImage);
    expect(dark).toMatch(/radial-gradient/);
    expect(errors).toEqual([]);
  });
});
