/* Feedback sounds (board "Feedback sounds", decided 8 Dec 2026; spec AU-31 to AU-34): four short UI sounds made in code, as the Style guide's
   Sound section sets them, so there are no files. Select a soft tick, Correct two rising notes, Incorrect one soft low note (never a buzzer),
   Clue found a soft chime (version B of each, S4). Each peaks at −19 dBFS, 1 dB under the Style guide's −18 ceiling. A sound follows the
   learner's own press only, so a return visit, Replay or a redraw is silent; each repeats a mark the screen shows and never carries meaning alone.
   - No sound before the start gate's press (AU-14): the context is made there (unlock()).
   - Mute silences them, and so does their own switch in Help, "Feedback sounds" (AU-25: not Background music); so does an open dialog.
   - No Web Audio (Playwright's WebKit on Windows has none): quiet, no error. A sound never throws into the press it follows.
   - state: what was played and what was skipped and why, for the tests (a sound is listed only once its oscillators are placed). */
window.SF = window.SF || {};
SF.sound = (function () {
  'use strict';
  /* n: [wave, start s, length s, Hz, glide-to Hz, relative level]; lp: a low-pass (Hz). Each note fades from and to 60 dB under its own peak,
     so it is audible for its length: tick 55 ms, right 230 ms, wrong 200 ms, clue 300 ms. */
  var SOUNDS = {
    tick: { lp: 3000, n: [['triangle', 0, 0.055, 1000, null, 1]] },
    right: { lp: 2500, n: [['triangle', 0, 0.11, 523.3, null, 1], ['triangle', 0.10, 0.13, 784, null, 1]] },
    wrong: { lp: 1200, n: [['triangle', 0, 0.20, 294, null, 1]] },
    clue: { n: [['sine', 0, 0.16, 1046.5, null, 1], ['sine', 0.08, 0.22, 1568, null, 0.8]] }
  };
  /* The level for each: its peak at −19 dBFS in the worst case over 44.1 and 48 kHz and where its notes fall (rendered offline on the board,
     build/proto-sound). Fixed numbers, not measured at load, so the first sound is as loud as the rest. */
  var K = { tick: 0.1168, right: 0.1137, wrong: 0.1107, clue: 0.1125 };
  /* Placed 80 ms ahead of the audio clock: when a busy screen starts drawing as a sound is placed, Firefox's audio falls behind, and a sound
     placed nearer loses its start, a 55 ms tick all of it (40 ms ahead lost it in 2 of 10 runs, 80 ms in 0 of 20). 80 ms is under the ~100 ms
     at which a delay is felt. */
  var LEAD = 0.08;
  var ctx = null, out = null, tap = null, unlocked = false, played = [], skipped = [];
  function make() {
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    /* the tap holds the last ~0.7 s (fftSize 32768), so one reading covers a whole sound: the tests' proof that it really sounded */
    try { ctx = new C(); out = ctx.createGain(); tap = ctx.createAnalyser(); tap.fftSize = 32768; out.connect(tap); tap.connect(ctx.destination); } catch (e) { ctx = null; }
    return ctx;
  }
  /* The sounds still sounding: a new sound fades them out, starting 20 ms before it begins (time constant 5 ms, so they are at 2% when it
     starts), so two quick sounds (two clues found) never add up past the ceiling (a fade that began with the new sound let Firefox on Linux
     reach −17.7 dBFS). Each sound has its own gain with nothing scheduled on it, so the fade needs no cancelling (Firefox has no
     cancelAndHoldAtTime). The 80 ms lead leaves room for the 20. */
  var live = [];
  function hush(at) { var t = Math.max(ctx.currentTime, at - 0.02); live.forEach(function (v) { v.gain.setValueAtTime(1, t); v.gain.setTargetAtTime(0, t, 0.005); }); live = []; }
  function build(r, at, k) {
    var v = ctx.createGain(), dest = v; v.connect(out); live.push(v);
    if (r.lp) { var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = r.lp; f.connect(dest); dest = f; }
    r.n.forEach(function (n) {
      var o = ctx.createOscillator(), g = ctx.createGain(), t0 = at + n[1], t1 = t0 + n[2];
      o.type = n[0]; o.frequency.setValueAtTime(n[3], t0); if (n[4]) o.frequency.exponentialRampToValueAtTime(n[4], t1);
      g.gain.setValueAtTime(k * n[5] / 1000, t0); g.gain.exponentialRampToValueAtTime(k * n[5], t0 + 0.004); g.gain.exponentialRampToValueAtTime(k * n[5] / 1000, t1);
      o.connect(g); g.connect(dest); o.start(t0); o.stop(t1);
    });
  }
  /* why a sound may not play now: before the gate, Mute, its switch Off (AU-25), a dialog open, no Web Audio */
  function quiet() {
    return !unlocked ? 'locked' : SF.state && SF.state.muted ? 'muted' : SF.state && SF.state.soundsOff ? 'off'
      : document.querySelector('dialog[open]') ? 'dialog' : !ctx ? 'no-web-audio' : '';
  }
  function play(name) {
    var t0 = Math.round(performance.now()), why = quiet();
    if (why) { skipped.push({ name: name, why: why, t: t0 }); return; }
    try {   // a sound never breaks the press it follows
      /* over the voice (a clue can be found while the Narrator speaks) a sound is 6 dB quieter, as the music is (AU-20) */
      var over = !!(SF.audio && SF.audio.playing && !SF.audio.paused), k = K[name] * (over ? 0.5 : 1);
      var go = function () {
        var late = quiet();   // placed later (a resumed context): Mute, the switch or a dialog may have come in between
        if (late) { skipped.push({ name: name, why: late, t: t0 }); return; }
        /* S8: the music dips for the sound as it does for the voice (AU-20), so the sound is not lost under it; it comes back after the
           duck's hold, unless the voice has started meanwhile (duck(true) cancels the release) */
        if (SF.music && SF.music.duck && !over) { SF.music.duck(true); setTimeout(function () { if (!(SF.audio && SF.audio.playing)) SF.music.duck(false); }, 300); }
        try { var at = ctx.currentTime + LEAD; hush(at); build(SOUNDS[name], at, k); played.push({ name: name, over: over, t: t0 }); }
        catch (e) { skipped.push({ name: name, why: 'error: ' + e.message, t: t0 }); }
      };
      /* a suspended context (Firefox, after a quiet while) is resumed first and the sound placed once it runs, or its start is lost */
      if (ctx.state === 'running' || !ctx.resume) go(); else ctx.resume().then(go, function () { skipped.push({ name: name, why: 'resume refused', t: t0 }); });
    } catch (e) { skipped.push({ name: name, why: 'error: ' + e.message, t: t0 }); }
  }
  return {
    unlock: function () {   // in the start gate's press: the first gesture (AU-14)
      if (unlocked) return; unlocked = true;
      try { if (make() && ctx.resume) { var r = ctx.resume(); if (r && r.catch) r.catch(function () {}); } } catch (e) { ctx = null; }   // never throws into the gate's press
    },
    lead: LEAD * 1000,   // ms between placing a sound and hearing it: a caller timing a sound to a picture places it this much earlier
    tick: function () { play('tick'); }, clue: function () { play('clue'); },
    verdict: function (ok) { play(ok ? 'right' : 'wrong'); },
    /* the loudest sample of the last ~0.7 s, in dBFS (−Infinity when silent): the tests' measure that a sound really sounded */
    level: function () { if (!tap) return -Infinity; var d = new Float32Array(tap.fftSize), p = 0; tap.getFloatTimeDomainData(d); for (var i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); return p ? 20 * Math.log10(p) : -Infinity; },
    get state() { return { unlocked: unlocked, webAudio: !!ctx, context: ctx ? ctx.state : 'none', played: played.slice(), skipped: skipped.slice() }; }
  };
})();
