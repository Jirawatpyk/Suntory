// Feedback sounds (AU-25, AU-31 to AU-33; board "Feedback sounds", decided 8 Dec 2026). What started is read from SF.sound.state (a sound is
// listed once its oscillators are placed) and that it really sounded from its analyser tap (SF.sound.level(), the loudest sample of the
// last ~0.7 s). A browser with no Web Audio (Playwright's WebKit on Windows) makes no sound: there each moment must be skipped as
// 'no-web-audio', with no error, so every check below holds with or without Web Audio.
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const { courseUrl, newPage, watch } = require('./helpers.cjs');

test.describe.configure({ timeout: 180000 });
const check = n => test.info().annotations.push({ type: 'check', description: n });
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* the page's own helpers: go to a screen; press the first usable match (or the nth) and read what the press made, 0.4 s later */
const go = (p, id) => p.evaluate(id => { const i = COURSE.screens.findIndex(s => s.id === id); if (i < 0) throw new Error('no screen ' + id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
const press = (p, sel, n) => p.evaluate(async ([sel, n]) => {
  const all = [...document.querySelectorAll(sel)].filter(e => !e.disabled && e.getAttribute('aria-disabled') !== 'true' && e.getClientRects().length), el = all[n || 0];
  if (!el) return { missing: sel };
  const st0 = SF.sound.state, pb = st0.played.length, sb = st0.skipped.length; el.click();
  /* waits for the press's sound to be placed (a context still waking places it late; at most 2 s), then for it to sound (80 ms ahead, its
     attack and peak within 0.25 s); a press that makes none waits the 2 s out */
  const t0 = performance.now(); while (performance.now() - t0 < 2000) { const s = SF.sound.state; if (s.played.length > pb || s.skipped.length > sb) break; await new Promise(r => setTimeout(r, 25)); }
  await new Promise(r => setTimeout(r, 250));
  const st = SF.sound.state, skipped = st.skipped.slice(sb);
  /* without Web Audio a sound is skipped as 'no-web-audio': that skip is the sound this browser would have made */
  return { sounds: st.played.slice(pb).map(x => x.name).concat(skipped.filter(x => x.why === 'no-web-audio').map(x => x.name)),
    over: st.played.slice(pb).map(x => x.over), src: st.played.slice(pb).map(x => x.src), skipped: skipped.filter(x => x.why !== 'no-web-audio'), peak: SF.sound.level() };
}, [sel, n]);
const ready = (p, sel) => p.waitForFunction(sel => [...document.querySelectorAll(sel)].some(e => !e.disabled && e.getAttribute('aria-disabled') !== 'true' && e.getClientRects().length) && !__course.audio.playing, sel, { timeout: 20000 });
const heard = (r, web) => !web || (r.peak > -40 && r.peak <= -18);   // it sounded, and under the ceiling

test('each moment’s sound at the learner’s press, and none before the gate, on a decoy, a clue found again, a return visit, Replay, while muted or with a dialog open; never over −18 dBFS; the music dips @AU-31 @AU-32 @AU-33 @AU-14', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser), errors);
  await p.goto(courseUrl()); await p.locator('#gate-go').waitFor();
  let s = await p.evaluate(() => { SF.sound.tick(); return SF.sound.state; });
  assert.deepEqual([s.played.length, s.skipped.map(x => x.why)], [0, ['locked']]);
  check('[AU-32 AU-14] before the start gate’s press no sound is made');
  await p.click('#gate-go'); await sleep(300);
  const web = (await p.evaluate(() => SF.sound.state)).webAudio;
  if (web) { await p.waitForFunction(() => SF.sound.state.samples === 4, null, { timeout: 5000 }); check('[AU-31] the four recorded marimba hits are decoded at the start gate’s press'); }

  const moment = async (id, sel, want) => {
    await go(p, id); await ready(p, sel); await sleep(300);
    const r = await press(p, sel); assert.ok(!r.missing, id + ': nothing to press, ' + sel);
    assert.deepEqual(r.sounds, want ? [want] : [], id + ' ' + JSON.stringify(r));
    if (want) assert.ok(heard(r, web), id + ': not heard or too loud ' + JSON.stringify(r));
    if (want && web) assert.deepEqual(r.src, ['sample'], id + ': played as the recorded hit ' + JSON.stringify(r));
    return r;
  };
  const exp = await p.evaluate(() => ['c7-vote-1', 'c7-vote-3'].map(id => COURSE.screens.find(s => s.id === id).expected));
  await moment('c1-who', '.t-wd__panel', 'tick');
  await moment('c8-prevent', '.sf-vote__btn', 'tick');
  check('[AU-31] a tick where the choice has no right answer: Chapter 1’s colleague and Chapter 8’s Yes or No, heard and at or under −18 dBFS');
  await moment('c3-inbox', '[data-choice="p"]', 'right');   // all three requests are to be paused
  await moment('c3-inbox', '[data-choice="a"]', 'wrong');   // the next request, answered wrong
  await moment('c7-vote-1', `.sf-vote__btn[data-v="${exp[0]}"]`, 'right');
  await moment('c7-vote-3', `.sf-vote__btn:not([data-v="${exp[1]}"])`, 'wrong');
  check('[AU-31] Correct or Incorrect as the screen marks the answer: Chapter 3’s stamp and Chapter 7’s vote, each way');
  await moment('c2-ask', '.t-tri__opt', '');
  check('[AU-31] Chapter 2’s question makes no sound (S2: the voice says the verdict)');

  // the clue hunt: a decoy, a first find (the music dips for it), the same clue again, then the rest and the question
  await go(p, 'c5-hunt'); await go(p, 'c5-hunt'); await ready(p, '.sf-hotspot[data-k]'); await sleep(300);   // drawn twice: one press still makes one sound
  const keys = await p.evaluate(() => { const sc = COURSE.screens.find(s => s.id === 'c5-hunt'); return { clues: sc.clues.map(c => c.key), decoys: sc.decoys.map(d => d.key), yes: sc.answers.find(a => a.right).key }; });
  let r = await press(p, `.sf-hotspot[data-k="${keys.decoys[0]}"]`); assert.deepEqual(r.sounds, [], 'decoy');
  r = await p.evaluate(async k => { document.querySelector(`.sf-hotspot[data-k="${k}"]`).click(); await new Promise(r => setTimeout(r, 100)); return { ducked: SF.music.state.ducked, music: SF.music.state.music }; }, keys.clues[0]);
  assert.deepEqual([r.music, r.ducked], ['tension', web], 'the music dips for the chime ' + JSON.stringify(r));
  check('[AU-33] the music dips under a sound (S8)');
  await sleep(400); s = await p.evaluate(() => SF.sound.state); assert.deepEqual(s.played.concat(s.skipped.filter(x => x.why === 'no-web-audio')).filter(x => x.name === 'clue').length, 1, 'one chime for one press');
  r = await press(p, `.sf-hotspot[data-k="${keys.clues[0]}"]`); assert.deepEqual(r.sounds, [], 'the same clue again');
  check('[AU-31] the chime on a clue’s first find; a decoy and a clue found again are silent');
  for (const k of keys.clues.slice(1)) await press(p, `.sf-hotspot[data-k="${k}"]`);
  r = await press(p, `.sf-vote__btn[data-a="${keys.yes}"]`); assert.deepEqual(r.sounds, ['right'], 'c5 question ' + JSON.stringify(r)); assert.ok(heard(r, web));
  check('[AU-31] Chapter 5’s question: Correct for the right answer');

  const count = () => p.evaluate(() => SF.sound.state.played.length + SF.sound.state.skipped.length);
  let n0 = await count(); for (const id of ['c8-prevent', 'c7-vote-1', 'c3-inbox', 'c5-hunt', 'c1-who']) { await go(p, id); await sleep(800); }
  assert.equal(await count(), n0, 'a return visit');
  n0 = await count(); await p.click('[data-act="replay"]'); await sleep(1500); assert.equal(await count(), n0, 'Replay');
  check('[AU-32] a return visit to an answered screen and Replay make no sound');

  s = await p.evaluate(async () => { SF.sound.clue(); await new Promise(r => setTimeout(r, 100)); SF.sound.clue(); await new Promise(r => setTimeout(r, 400)); return SF.sound.level(); });
  assert.ok(!web || (s > -40 && s <= -18), 'two quick sounds: ' + s);
  check('[AU-33] two sounds 0.1 s apart stay at or under −18 dBFS');

  await p.click('[data-act="mute"]'); await go(p, 'c7-vote-2'); await ready(p, '.sf-vote__btn'); r = await press(p, '.sf-vote__btn');
  assert.deepEqual([r.sounds, r.skipped.map(x => x.why)], [[], ['muted']]); await p.click('[data-act="mute"]');
  await p.click('[data-act="help"]'); await sleep(300); s = await p.evaluate(() => { SF.sound.tick(); return SF.sound.state.skipped.slice(-1)[0]; }); await p.keyboard.press('Escape');
  assert.equal(s.why, 'dialog');
  check('[AU-32] muted, or with a dialog open, a press makes no sound');

  // the Final Assessment stays quiet (S3)
  await go(p, 'a-q1'); await p.locator('.t-opt').first().waitFor(); n0 = await p.evaluate(() => SF.sound.state.played.length);
  await p.locator('.t-opt').nth(0).click(); await p.click('[data-act="next"]'); await sleep(500);
  assert.equal(await p.evaluate(() => SF.sound.state.played.length), n0, 'the assessment');
  check('[AU-31] the Final Assessment makes no sound, choosing or checking (S3)');
  assert.deepEqual(errors, []);
  await p.close();
});

test('Help’s Feedback sounds switch: On by default, Off silences the sounds alone, the choice survives a reload; Background music Off leaves them on @AU-25 @AU-32', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser), errors);
  await p.goto(courseUrl()); await p.click('#gate-go');
  await p.click('[data-act="help"]'); const sb = p.locator('dialog [data-sounds]');
  assert.deepEqual([await sb.getAttribute('aria-pressed'), (await sb.textContent()).trim(), await sb.getAttribute('aria-labelledby')], ['true', 'On', 'hs-l']);
  assert.deepEqual(await p.evaluate(() => ['hs-l', 'hs-d'].map(id => document.getElementById(id).textContent)), ['Feedback sounds', 'Short sounds when you answer. Your choice is remembered.']);   // DxT drafts, as Background music's (board S7)
  await p.locator('dialog [data-music]').click(); await p.keyboard.press('Escape');
  await go(p, 'c1-who'); await ready(p, '.t-wd__panel'); let r = await press(p, '.t-wd__panel');
  assert.deepEqual(r.sounds, ['tick'], 'music Off leaves the sounds on');
  await p.click('[data-act="help"]'); await sb.click(); assert.deepEqual([await sb.getAttribute('aria-pressed'), (await sb.textContent()).trim()], ['false', 'Off']);
  await p.keyboard.press('Escape');
  await go(p, 'c8-prevent'); await ready(p, '.sf-vote__btn'); r = await press(p, '.sf-vote__btn');
  assert.deepEqual([r.sounds, r.skipped.map(x => x.why)], [[], ['off']]);
  check('[AU-25 AU-32] the switch is a toggle, On by default; Off silences the feedback sounds; Background music Off does not');
  await p.reload(); await p.click('#gate-go');
  assert.equal(await p.evaluate(() => SF.state.soundsOff), true);
  await p.click('[data-act="help"]'); assert.deepEqual([await sb.getAttribute('aria-pressed'), (await sb.textContent()).trim()], ['false', 'Off']);
  await sb.click(); assert.equal(await p.evaluate(() => SF.state.soundsOff), false);
  check('[AU-25] the choice is kept with the other preferences: it survives a reload, and On again clears it');
  assert.deepEqual(errors, []);
  await p.close();
});

test('in real time: Chapter 1’s tick, then the recorded C1-07 with the music held down from the sound to the voice; a clue found while the Narrator speaks is 6 dB quieter @AU-33 @AU-31', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser), errors);
  await p.goto(courseUrl('')); await p.click('#gate-go');
  const web = (await p.evaluate(() => SF.sound.state)).webAudio;
  await p.evaluate(() => { __course.state.data.a['c1-who'] = 'i'; });   // the intro already heard: the four open for a choice at once, as in vo.spec
  await go(p, 'c1-who'); await ready(p, '.t-wd__panel');
  /* from the press until the feedback's voice has started, the music is never back up (the sound's dip hands over to the voice's) */
  const r = await p.evaluate(async () => {
    const ups = []; let voice = false; const t0 = performance.now();
    document.querySelector('.t-wd__panel').click();
    /* the feedback's voice comes after the 0.9 s beat; anything playing before 0.5 s is not it */
    while (performance.now() - t0 < 3000) { await new Promise(r => setTimeout(r, 50)); const t = Math.round(performance.now() - t0); if (SF.audio.playing && t > 500) { voice = t; break; } if (!SF.music.state.ducked) ups.push(t); }
    return { voice, ups, played: SF.sound.state.played.map(x => x.name) };
  });
  assert.ok(r.voice, 'the feedback voice started ' + JSON.stringify(r));
  if (web) assert.deepEqual([r.played, r.ups], [['tick'], []], 'the music stayed down ' + JSON.stringify(r));
  check('[AU-33] Chapter 1: the tick dips the music and it stays down into the recorded feedback (C1-07)');

  await go(p, 'c5-hunt'); await sleep(800);   // the tick has left the tap's 0.7 s
  await p.waitForFunction(() => SF.audio.playing && [...document.querySelectorAll('.sf-hotspot[data-k]')].some(e => e.getClientRects().length && e.getAttribute('aria-disabled') !== 'true'), null, { timeout: 20000 });
  const key = await p.evaluate(() => COURSE.screens.find(s => s.id === 'c5-hunt').clues[0].key);
  const c = await press(p, `.sf-hotspot[data-k="${key}"]`);
  assert.deepEqual(c.sounds, ['clue']);
  if (web) { assert.deepEqual(c.over, [true]); assert.ok(c.peak > -40 && c.peak <= -24, 'over the voice, about 6 dB under its own peak: ' + c.peak); }
  check('[AU-33] a clue found while the Narrator speaks is 6 dB quieter');
  assert.deepEqual(errors, []);
  await p.close();
});

test('Chapter 3 with motion: the sound is heard as the stamp lands; Help opened in the beat while the stamp lands behind it means no sound afterwards @AU-31 @AU-32', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser, { reducedMotion: 'no-preference' }), errors);
  await p.goto(courseUrl('')); await p.click('#gate-go');   // real time: fast mode turns motion off
  const web = (await p.evaluate(() => SF.sound.state)).webAudio;
  /* a request already decided before this one, as morning.spec does, so the inbox opens at the next request with no introduction to wait for */
  const open = async (saved) => { await p.evaluate(s => { __course.state.data.a['c3-inbox'] = s; }, saved); await go(p, 'c3-key'); await go(p, 'c3-inbox');
    await p.waitForFunction(() => { const b = document.querySelector('[data-choice="p"]'); return b && b.getAttribute('aria-disabled') !== 'true' && !b.disabled; }, null, { timeout: 30000 }); };
  const decide = (help) => p.evaluate(async (help) => {
    const n = SF.sound.state.played.length, k = SF.sound.state.skipped.length, t0 = performance.now();
    document.querySelector('[data-choice="p"]').click();
    const st = document.querySelector('.t-stamp'), an = st && st.getAnimations()[0], land = an ? an.effect.getComputedTiming().duration * 0.55 : 0;
    let behind = null, landed = null, drawn = null;
    if (help) { await new Promise(r => setTimeout(r, 50)); document.querySelector('[data-act="help"]').click(); await new Promise(r => setTimeout(r, 1200));
      behind = !!an && an.currentTime !== null && an.currentTime >= land;   // did the stamp land behind the dialog, or did the dialog hold it?
      document.querySelector('#dlg-help').close(); }
    /* when the stamp reaches its 55%, read every frame, two ways: `landed` on its own clock (its start time plus 55% of its length), `drawn`
       the first frame that shows it there. Never early is held against its own clock: a loaded WebKit can draw no frame for 0.1 s or more,
       and a sound placed on time then seemed early against the late frame (1,524 against a frame at 1,627 ms, CI). Not too late is held
       against the frame, as before (a busy runner's late frame and late timer go together) */
    const tEnd = performance.now() + 800;
    while (performance.now() < tEnd) { await new Promise(r => requestAnimationFrame(r)); if (landed === null && an && an.currentTime !== null && an.currentTime >= land) { drawn = performance.now() - t0; landed = an.startTime !== null ? an.startTime + land / an.playbackRate - t0 : drawn; } }
    const s = SF.sound.state;
    return { land, behind, landed, drawn, played: s.played.slice(n).map(x => ({ name: x.name, heard: x.t - t0 + SF.sound.lead })), skipped: s.skipped.slice(k).map(x => x.why) };
  }, help);
  await open('p--'); let r = await decide(false);
  assert.ok(r.land > 0, 'the stamp arrives with motion on ' + JSON.stringify(r));
  if (web) { assert.deepEqual(r.played.map(x => x.name), ['right']); const [at, seen] = r.landed === null ? [r.land, r.land] : [r.landed, r.drawn]; assert.ok(r.played[0].heard > at - 60 && r.played[0].heard < seen + 150, 'heard as the stamp lands (when it really reaches its 55%; a busy runner fires timers late, never early): ' + JSON.stringify(r)); }
  else assert.deepEqual(r.skipped, ['no-web-audio']);
  check('[AU-31] Chapter 3: Correct is heard as the stamp lands (its arrival’s 55%, placed 80 ms ahead): never before it, at most 0.15 s after on a busy machine');
  await open('pp-'); r = await decide(true);
  /* engines differ: where the dialog holds the stamp, it lands after Help closes and the sound comes with it; where it lands behind the
     dialog, no sound comes on its own afterwards */
  if (r.behind) assert.deepEqual(r.played, [], 'the stamp landed behind Help: no sound afterwards ' + JSON.stringify(r));
  else if (web) { assert.deepEqual(r.played.map(x => x.name), ['right'], JSON.stringify(r)); assert.ok(r.landed !== null && r.played[0].heard > r.landed - 60 && r.played[0].heard < r.drawn + 150, 'with the stamp, after Help: ' + JSON.stringify(r)); }
  check('[AU-32 AU-31] Help opened in Chapter 3’s beat: a stamp that lands behind it brings no sound when Help closes; one that Help holds lands after it, with its sound');
  assert.deepEqual(errors, []);
  await p.close();
});

test('if the recorded hits cannot be decoded, every sound is made in code instead, at the same level, with no error @AU-31 @AU-32', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser), errors);
  /* decoding refused, as an old or locked-down browser might */
  await p.addInitScript(() => { const C = window.AudioContext; if (C) C.prototype.decodeAudioData = function (a, ok, no) { const e = new Error('refused'); if (no) no(e); return Promise.reject(e); }; });
  await p.goto(courseUrl()); await p.click('#gate-go'); await sleep(300);
  const web = (await p.evaluate(() => SF.sound.state)).webAudio;
  assert.equal(await p.evaluate(() => SF.sound.state.samples), 0);
  await go(p, 'c1-who'); await ready(p, '.t-wd__panel'); await sleep(300);
  const r = await press(p, '.t-wd__panel');
  assert.deepEqual(r.sounds, ['tick']);
  if (web) { assert.deepEqual(r.src, ['tone']); assert.ok(heard(r, web), 'the made-in-code tick sounds: ' + JSON.stringify(r)); }
  check('[AU-31] with no recorded hit decoded, the made-in-code tick plays in its place');
  assert.deepEqual(errors, []);
  await p.close();
});
