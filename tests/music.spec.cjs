// Music and ambient sound (AU-18 to AU-25). Moved from test/music.cjs. No music file is played in the test: the checks read SF.music.state,
// what is meant to play and at what level. One walk through the course on one page, as the older file did (each step builds on the last).
'use strict';
const { test } = require('@playwright/test');
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { courseUrl, newPage, watch } = require('./helpers.cjs');

const base = courseUrl();
test.describe.configure({ timeout: 120000 });
const check = n => test.info().annotations.push({ type: 'check', description: n });

test('nothing at the gate or home; each chapter’s loop, lowered under the voice; it runs on across screens; Pause, Replay, Mute and dialogs hold it; the Background music switch; a screen’s own music and ambient loop; the loops in the package @AU-02 @AU-14 @AU-15 @AU-18 @AU-19 @AU-20 @AU-21 @AU-22 @AU-23 @AU-25 @SH-18', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser, { reducedMotion: 'no-preference' }), errors);   // motion as the system has it, as the older file had
  await p.goto(base);
  const st = () => p.evaluate(() => SF.music.state);
  const go = (id) => p.evaluate((id) => { const i = COURSE.screens.findIndex(s => s.id === id); if (i < 0) throw new Error('no screen ' + id); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); }, id);
  const idle = () => p.waitForFunction(() => !__course.audio.playing, null, { timeout: 60000 });

  let s = await st(); assert.deepEqual([s.music, s.ambient, s.starts], [null, null, 0]);
  await p.click('#gate-go'); s = await st(); assert.deepEqual([s.music, s.starts], [null, 0]);
  check('[AU-18 AU-14] nothing plays at the start gate or on course home');

  // Chapter 1: its loop starts and is lowered while the Narrator speaks
  const during = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c1-intro'); __course.state.data.m = Math.max(__course.state.data.m, i + 1); __course.engine.go(i + 1); return SF.music.state; });
  assert.deepEqual([during.music, during.ducked, during.musicLevel], ['calm', true, 0.316]);   // −10 dB (board "Background sound")
  await idle(); s = await st(); assert.deepEqual([s.music, s.ducked, s.musicLevel], ['calm', false, 1]);
  check('[AU-18 AU-20] Chapter 1 plays its loop ("calm"); under the voice-over it is lowered by 10 dB (a gain of 0.316) and comes back when the narration ends');

  const starts = s.starts; await go('c2-intro'); await go('c2-triangle'); await go('c3-bridge'); s = await st();
  assert.deepEqual([s.music, s.starts], ['calm', starts]);
  await go('c8-intro'); s = await st(); assert.deepEqual([s.music, s.starts], ['tension', starts + 1]);
  await go('c5-intro'); s = await st(); assert.deepEqual([s.music, s.starts], ['tension', starts + 1]);
  check('[AU-19] the loop runs on across screens and chapters with the same music without starting again; a chapter with other music changes it once');

  // Pause holds the music; Play brings it back; Replay and a new screen start it again; Mute silences it
  /* opened, paused, played and replayed in one step: in fast mode c8-concern's one line lasts 30 ms, less than a round trip on a loaded machine */
  const P = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c8-concern'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i);
    const pause = () => document.querySelector('[data-act="pause"]').click(), st = () => ({ ...SF.music.state });
    pause(); const held = st(); pause(); const played = st(); pause(); const a = SF.music.state.paused; document.querySelector('[data-act="replay"]').click(); const replay = [a, SF.music.state.paused];
    pause(); const b = SF.music.state.paused; const k = COURSE.screens.findIndex(x => x.id === 'c5-intro'); __course.engine.go(k); return { held, played, replay, screen: [b, SF.music.state.paused, SF.music.state.musicLevel] }; });
  assert.deepEqual([P.held.paused, P.held.musicLevel], [true, 0]);
  assert.equal(P.played.paused, false); assert.ok(P.played.musicLevel > 0);
  assert.deepEqual(P.replay, [true, false]);
  assert.deepEqual(P.screen, [true, false, 1]);
  check('[AU-21 AU-15] Pause holds the music with the narration and Play starts it again; so do Replay and a new screen after a pause');
  await idle();
  s = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); const a = SF.music.state; return [a.music, a.ducked]; }); assert.deepEqual(s, ['calm', true]);   // read while the voice speaks
  await p.click('[data-act="mute"]'); s = await st(); assert.deepEqual([s.muted, s.musicLevel], [true, 0]);
  await p.click('[data-act="mute"]'); s = await st(); assert.deepEqual([s.muted], [false]); assert.ok(s.musicLevel > 0);
  check('[AU-21 AU-02] Mute silences the music and ambient sound; Unmute brings them back');
  await idle(); await go('c5-intro'); await idle();
  await p.click('[data-act="help"]'); s = await st(); assert.deepEqual([s.paused, s.musicLevel], [true, 0]);
  await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog')); await p.waitForTimeout(50);
  s = await st(); assert.deepEqual([s.paused, s.musicLevel], [false, 1]);
  check('[AU-21] a dialog holds the music on a screen whose narration has ended, and lets it go on when it closes');

  // the learner's Background music switch (Help): off silences music and ambient sound, not the voice; it is remembered
  await p.click('[data-act="help"]'); const mb = p.locator('dialog [data-music]');
  assert.deepEqual([await mb.getAttribute('aria-pressed'), (await mb.textContent()).trim(), await p.evaluate(() => { const b = document.querySelector('dialog [data-music]'); return document.getElementById(b.getAttribute('aria-labelledby')).textContent + ' | ' + document.getElementById(b.getAttribute('aria-describedby')).textContent; })], ['true', 'On', 'Background music | The voice-over stays on. Your choice is remembered.']);
  await mb.click(); s = await st(); assert.deepEqual([s.off, s.musicLevel, await mb.getAttribute('aria-pressed'), (await mb.textContent()).trim()], [true, 0, 'false', 'Off']);
  await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog'));
  // opened and read in one step: in fast mode a line lasts 30 ms, less than a round trip on a loaded machine
  s = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); return { ...SF.music.state, voice: __course.audio.playing }; });
  assert.deepEqual([s.music, s.off, s.musicLevel, s.voice], ['calm', true, 0, true]);   // the voice goes on
  await p.reload(); await p.click('#gate-go'); s = await st(); assert.equal(s.off, true);
  await p.click('[data-act="help"]').catch(() => {}); if (!(await p.locator('dialog').count())) await p.evaluate(() => document.querySelector('#hdr [data-act="help"]').click());
  await p.locator('dialog [data-music]').click(); s = await st(); assert.equal(s.off, false);
  await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog'));
  check('[AU-25] Help has a Background music switch (On/Off, pressed state, labelled): Off silences music and ambient sound but not the voice, and is remembered after a reload');

  // A, B, A: each change starts the loop once; nothing is left fading
  s = await st(); const n0 = s.starts; await go('c4-meet'); await go('c5-intro'); await go('c4-meet'); await p.waitForTimeout(200); s = await st();
  assert.deepEqual([s.music, s.starts - n0 <= 2, s.fading], ['calm', true, 0]);
  check('[AU-19] going calm, tension, calm starts each loop once and lets the old ones go (nothing left fading)');
  // the assessment and course home are quiet; the Final Takeaways have music
  await go('a-q1'); s = await st(); assert.equal(s.music, null);
  await go('t-takeaways'); s = await st(); assert.equal(s.music, 'closing');
  await go('z-closing'); s = await st(); assert.equal(s.music, 'closing');
  await p.evaluate(() => __course.engine.home()); s = await st(); assert.deepEqual([s.music, s.ambient], [null, null]);
  check('[AU-18 AU-23] the Final Assessment and course home have no music; the Final Takeaways and the closing screen play the closing loop');

  // a screen can override the chapter's music; the office room tone (c4-meet has it in the data) is not lowered under the voice, carries on
  // to the next screen that has it, and stops on one that doesn't
  await p.evaluate(() => { COURSE.screens.find(s => s.id === 'c4-trust').music = null; });
  s = await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c4-meet'); __course.engine.go(i); const a = SF.music.state; return [a.music, a.ambient, a.ambientLevel, a.ducked, __course.audio.playing]; });
  assert.deepEqual(s, ['calm', 'office', 1, true, true]);   // read while the voice speaks: the music is lowered, the ambient sound is not
  await go('c4-trust'); s = await st(); assert.deepEqual([s.music, s.ambient], [null, 'office']);
  await go('c5-intro'); s = await st(); assert.deepEqual(s.ambient, null);
  check('[AU-22] a screen may give its own music (or none); the office room tone is not lowered under the voice, carries on to the next screen that has it and stops on one that does not');

  // the data check: every chapter names a known loop
  assert.deepEqual(await p.evaluate(() => COURSE.chapters.map(c => c.music).join()), 'calm,calm,calm,calm,tension,calm,calm,tension');
  assert.deepEqual(errors, []);
  { const dir = path.resolve(__dirname, '../src/media/audio'), list = await p.evaluate(() => window.COURSE_AUDIO);
    for (const n of ['music-calm', 'music-tension', 'music-closing', 'ambient-office']) { assert.ok(fs.existsSync(path.join(dir, n + '.mp3')), n + '.mp3 is missing'); assert.ok(list.includes(n), n + ' is not listed in config.js'); } }
  check('[AU-23 SH-18] chapters 1 to 4, 6 and 7 use "calm", 5 and 8 "tension"; both loops and the office room tone are in media/audio and listed; no error is reported');
  assert.ok(test.info().annotations.filter(a => a.type === 'check').length >= 11, 'fewer checks ran than the older file had');
  await p.close();
});

test('in real time, from the files: on a Chapter 5 scene the office room tone plays from its file at full level while the music is 10 dB down under the voice; c5-debrief has none @AU-20 @AU-22', async ({ browser }) => {
  const errors = [], p = watch(await newPage(browser), errors);
  /* the loops' <audio> elements, made by music.js with new Audio(), are kept so the test can read them (a file:// page uses their volume) */
  await p.addInitScript(() => { const A = window.Audio; window.__els = []; window.Audio = function (src) { const a = new A(src); window.__els.push(a); return a; }; window.Audio.prototype = A.prototype; });
  await p.goto(courseUrl('')); await p.click('#gate-go');
  /* opened and read in one step, while the Narrator is still speaking (C5-01 is short: no fixed wait, and no round trip a loaded runner can
     make longer than the line), once the room tone has played 0.5 s from its file and both loops have stopped moving. Each fades in from 0 in
     40 ms steps (music.js ramp()), so a level read on the way passes a value near the target (0.314 on its way to 0.316, WebKit in CI): the
     levels are read in the same step that finds them still, three steps (120 ms) apart. If the voice ends first, the check reports it */
  const s = await p.evaluate(async () => {
    const i = COURSE.screens.findIndex(s => s.id === 'c5-scene-1'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i);
    const find = re => window.__els.find(e => re.test(e.src)), vols = () => [find(/ambient-office\.mp3$/), find(/music-tension\.mp3$/)].map(e => e && e.volume);
    const t0 = performance.now();
    for (let a = vols(); performance.now() - t0 < 15000;) {
      await new Promise(r => setTimeout(r, 120)); const b = vols(), amb = find(/ambient-office\.mp3$/);
      if (!SF.audio.playing && performance.now() - t0 > 1000) break;   // the voice has ended (the screen's first second: it may not have started)
      if (amb && !amb.paused && amb.currentTime > 0.5 && b[1] > 0 && b[1] < 1 && b[0] === a[0] && b[1] === a[1]) break;   // played from its file; lowered and still
      a = b;
    }
    const amb = window.__amb = find(/ambient-office\.mp3$/), mus = find(/music-tension\.mp3$/);   // kept: once faded out, the loop's element is emptied (music.js drop())
    return { ambPlaying: !!amb && !amb.paused && amb.currentTime > 0.5, ambError: amb && amb.error && amb.error.code, ambVol: amb && +amb.volume.toFixed(2), musVol: mus && +mus.volume.toFixed(3), voice: SF.audio.playing };
  });
  assert.deepEqual(s, { ambPlaying: true, ambError: null, ambVol: 1, musVol: 0.316, voice: true });   // the Narrator is speaking on c5-scene-1
  check('[AU-22 AU-20] the room tone plays from ambient-office.mp3 at its own level, not lowered; the music under the voice is at 0.316');
  await p.evaluate(() => { const i = COURSE.screens.findIndex(s => s.id === 'c5-debrief'); __course.state.data.m = Math.max(__course.state.data.m, i); __course.engine.go(i); });
  /* the same element, not found again by its file: 0.66 s after the fade-out starts it is emptied (src removed), which a loaded runner's
     first look can come after */
  await p.waitForFunction(() => { const a = window.__amb; return a.paused || a.volume === 0; }, null, { timeout: 5000 });
  assert.equal(await p.evaluate(() => SF.music.state.ambient), null);
  check('[AU-22] on c5-debrief, which has none, the room tone fades out');
  assert.deepEqual(errors, []);
  await p.close();
});
