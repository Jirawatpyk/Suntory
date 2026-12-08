/* Music and ambient sound (spec AU-18 to AU-25; levels from the Style guide, Sound). Both are background: they never carry meaning, never
   block the learner and never warn when a file is missing or the browser refuses to play it (the course simply stays quiet; the reason is
   written to the console as information for QA).

   - Music is a chapter's: COURSE.chapters[n].music names a loop ('calm', 'tension'; file media/audio/music-<name>.mp3), and so does a
     section's after the chapters (COURSE.sections: the takeaways and the closing screen; the assessment names none). A screen may
     override it with `music` (a name, or null for silence). It runs on across the screens of a chapter, and across chapters with the same
     loop, without starting again; a change fades the old loop out (1.5 s) while the new one fades in (1 s). Course home, the start gate,
     the goodbye screen and the Final Assessment have none.
   - Ambient sound is a screen's: `ambient` names a loop (file media/audio/ambient-<name>.mp3). It starts with the screen and fades out
     (0.6 s) when the learner leaves it.
   - Under the voice-over the music is lowered by 10 dB (a gain of 0.316) in 0.3 s; it comes back over 0.6 s once the voice has been silent
     for 1 s (so short gaps between lines do not make it pump). At −6 dB, the music's loudest moments came within 13 dB of the voice; at
     −10 they stay at least 17 dB under it (board "Background sound", 8 Dec 2026). A feedback sound dips it the same way (sound.js, S8).
     Ambient sound is not lowered: the office room tone is made 4 dB under the Style guide's −36 LUFS instead (tools/ambient.cjs), so with
     the music down it never stands out under the voice.
   - Pause holds the voice-over, the music and the ambient sound together; Play, Replay and a new screen start them again. A dialog holds
     them while it is open. Mute silences all of them. The learner's "Background music" switch (in Help, remembered) silences the music
     and the ambient sound only.
   Each loop plays in an <audio loop> element. In a page served over http(s) (the LMS) its level runs through Web Audio, because iOS ignores
   an element's volume; opened from disk (file://) Web Audio would play silence, so the element's own volume is used. */
window.SF = window.SF || {};
SF.music = (function () {
  'use strict';
  var FAST = /[?&]fast=1/.test(location.search), DUCK = 0.316, FADE_IN = 1000, FADE_OUT = 1500, AMB_OUT = 600, DUCK_IN = 300, DUCK_OUT = 600, HOLD = 1000;
  var ctx = null, layers = { music: null, ambient: null }, going = [], unlocked = false, release = 0,
      state = { music: null, ambient: null, ducked: false, paused: false, muted: false, off: false, starts: 0 };   // starts: how many times a music loop has been started
  function have(name) { return (window.COURSE_AUDIO || []).indexOf(name) > -1; }
  function ms(t) { return FAST ? 0 : t; }
  function wake() { if (ctx && ctx.state !== 'running' && ctx.resume) ctx.resume().catch(function () {}); }
  function layer(key, name) {
    var L = { key: key, name: name, el: new Audio(), gain: null, node: null, level: 0 };
    L.el.loop = true; L.el.preload = 'auto';
    if (ctx) { try { L.node = ctx.createMediaElementSource(L.el); L.gain = ctx.createGain(); L.gain.gain.value = 0; L.node.connect(L.gain).connect(ctx.destination); } catch (e) { L.gain = null; } }
    if (!L.gain) L.el.volume = 0;
    return L;
  }
  /* Move a layer's level to v over t ms. Without Web Audio the volume is stepped over the same time. */
  function ramp(L, v, t) {
    L.level = v;
    if (L.gain) { var g = L.gain.gain, n = ctx.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(v, n + Math.max(t, 1) / 1000); return; }
    clearInterval(L.step); var from = L.el.volume, t0 = Date.now();
    if (!t) { L.el.volume = Math.max(0, Math.min(1, v)); return; }
    L.step = setInterval(function () { var f = Math.min(1, (Date.now() - t0) / t); L.el.volume = Math.max(0, Math.min(1, from + (v - from) * f)); if (f >= 1) clearInterval(L.step); }, 40);
  }
  function target(key) { return state.muted || state.paused || state.off ? 0 : key === 'music' && state.ducked ? DUCK : 1; }
  function play(L) {
    if (!unlocked || state.paused || !L.el.src) return; wake();
    var p = L.el.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name !== 'AbortError' && window.console) console.info('Music ' + L.name + ' not played: ' + e.name); });
  }
  /* A layer that is no longer wanted fades out and is then let go of completely (element emptied, nodes disconnected). */
  function drop(L, t) {
    going.push(L); ramp(L, 0, t);
    setTimeout(function () { clearInterval(L.step); L.el.pause(); L.el.removeAttribute('src'); L.el.load(); if (L.node) { L.node.disconnect(); L.gain.disconnect(); } var k = going.indexOf(L); if (k > -1) going.splice(k, 1); }, t + 60);
  }
  function set(key, name, inT, outT) {
    if (state[key] === name) return;
    state[key] = name;
    if (layers[key]) drop(layers[key], ms(outT));
    layers[key] = null;
    if (!name) return;
    var L = layers[key] = layer(key, name); if (key === 'music') state.starts++;
    if (have(key + '-' + name)) { L.el.src = SF.asset('media/audio/' + key + '-' + name + '.mp3'); play(L); }
    ramp(L, target(key), ms(inT));
  }
  function level(t) { ['music', 'ambient'].forEach(function (k) { var L = layers[k]; if (L) ramp(L, target(k), ms(t)); }); }
  function silenceGoing() { going.forEach(function (L) { ramp(L, 0, 0); L.el.pause(); }); }   // a loop still fading out goes at once on Pause, Mute or the switch
  var api = {
    /* From the start gate's button: a user gesture, which browsers need before any sound (AU-14). */
    unlock: function () {
      if (unlocked) return; unlocked = true;
      try { var AC = window.AudioContext || window.webkitAudioContext; if (AC && location.protocol !== 'file:') ctx = new AC(); } catch (e) { ctx = null; }
      wake(); state.muted = SF.state.muted; state.off = SF.state.musicOff;
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { wake(); if (!state.paused) ['music', 'ambient'].forEach(function (k) { if (layers[k]) play(layers[k]); }); } });
    },
    /* The screen now on show (null = home, the gate, the goodbye screen). */
    screen: function (sc) {
      var ch = !sc ? null : typeof sc.chapter === 'number' ? COURSE.chapters[sc.chapter - 1] : (COURSE.sections || []).filter(function (s) { return s.key === sc.chapter; })[0];   // a chapter, or a section after the chapters
      var m = !sc ? null : 'music' in sc ? sc.music : ch ? ch.music || null : null;
      set('music', m || null, FADE_IN, FADE_OUT);
      set('ambient', (sc && sc.ambient) || null, FADE_IN, AMB_OUT);
      if (state.paused) api.pause(false);   // a pause does not carry over to the next screen (AU-15); after set(), so a loop that is going stays quiet
    },
    duck: function (on) {
      clearTimeout(release);
      if (on) { if (!state.ducked) { state.ducked = true; level(DUCK_IN); } return; }
      if (!state.ducked) return;
      if (!ms(HOLD)) { state.ducked = false; level(DUCK_OUT); return; }
      release = setTimeout(function () { state.ducked = false; level(DUCK_OUT); }, HOLD);
    },
    pause: function (on) {
      if (state.paused === !!on) return; state.paused = !!on;
      if (on) silenceGoing();
      ['music', 'ambient'].forEach(function (k) { var L = layers[k]; if (!L) return; if (on) L.el.pause(); else play(L); });
      level(on ? 0 : FADE_IN);   // back in over 1 s: no jump to full level (a screen change right after fades the old loop out from near silence)
    },
    mute: function (on) { state.muted = !!on; if (on) silenceGoing(); level(0); },
    /* The learner's Background music switch (Help): off silences the music and the ambient sound, not the voice. */
    setOff: function (off) { state.off = !!off; if (off) silenceGoing(); level(off ? 0 : FADE_IN); },
    /* For tests and the QA team: what is meant to play, at what level, and whether a file is actually sounding. */
    get state() {
      var s = {}; Object.keys(state).forEach(function (k) { s[k] = state[k]; });
      s.musicLevel = layers.music ? layers.music.level : 0; s.ambientLevel = layers.ambient ? layers.ambient.level : 0; s.fading = going.length;
      s.webAudio = !!ctx; s.context = ctx ? ctx.state : 'none'; s.sounding = !!(layers.music && layers.music.el.src && !layers.music.el.paused);
      return s;
    }
  };
  return api;
})();
