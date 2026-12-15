/* Voice-over: one line at a time, by VO ID (the ID is also the audio file name, e.g. C3-05.mp3).
   A line whose file is not in COURSE_AUDIO, and every line in fast mode (?fast=1), is timed from its word count (140 words per minute),
   so the course can be built and tested before the recordings exist. Subtitles come from the same
   text, so they always match. A long line is shown as two-line cues, split at sentence ends.
   One clock drives everything: the subtitle cue and the screen's own timing (onProgress). */
window.SF = window.SF || {};
/* Words of a line, compared without case or punctuation. Templates time what they show to a phrase of the line (a trait, a lesson, the
   side of the triangle that is taken away): `startOf` is the share of the line, by words, at which the phrase begins; -1 if it is not there. */
SF.words = (function () {
  function norm(t) { return String(t).toLowerCase().replace(/[^a-z0-9$% ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function startOf(phrase, line) { var l = norm(line), i = (' ' + l + ' ').indexOf(' ' + norm(phrase) + ' '); return i < 0 ? -1 : (i ? l.slice(0, i).trim().split(' ').length : 0) / l.split(' ').length; }
  /* from: where a cue's phrase begins, for drawing: a phrase that is not in the line counts from its start (0), so the part arrives with the line
     rather than never (the data check warns about such a phrase). */
  return { norm: norm, startOf: startOf, from: function (phrase, line) { return Math.max(0, startOf(phrase, line)); }, has: function (phrase, line) { return startOf(phrase, line) >= 0; } };
})();
SF.audio = (function () {
  'use strict';
  var FAST = /[?&]fast=1/.test(location.search), TICK = FAST ? 10 : 100, CUE_MAX = 140, CUE_PHONE = 90, PHONE = window.matchMedia ? window.matchMedia('(max-width: 767px)') : { matches: false };   // jsdom (the unit tests) has no matchMedia
  var el = null, queue = [], idx = 0, opts = {}, ticker = null, mode = 'timer', total = 0, elapsed = 0, last = 0,
      cues = [], cueIdx = -1, paused = false, playing = false, gen = 0, marks = [], failed = false;   // failed: a recording failed and none has played since (AU-12, AU-30)
  function have(id) { return (window.COURSE_AUDIO || []).indexOf(id) > -1; }
  function words(t) { return t.trim().split(/\s+/).length; }
  function duration(text) { return FAST ? 30 : Math.max(1200, words(text) / 140 * 60000 + 400); }
  /* [{ text, end }]: end = the share of the line (by words) at which the cue is over.
     max: the longest cue in characters (140; 90 on a phone). A cue ends at a sentence end (never inside a number or after "Mr."); one sentence longer than a cue breaks at a comma or dash, else between words. */
  var ABBR = /^(mr|mrs|ms|dr|no|vs|e\.g|i\.e|etc)\.$/i;
  function split(text, max) {
    var MAX = max || CUE_MAX;
    var w = text.trim().split(/\s+/), sentences = [], cur = [];
    w.forEach(function (x, i) {
      cur.push(x);
      var endsHere = /[.!?…][’”"')]*$/.test(x) && !ABBR.test(x) && (i === w.length - 1 || /^[“"‘'(]?[A-Z]/.test(w[i + 1]));
      if (endsHere || i === w.length - 1) { sentences.push(cur); cur = []; }
    });
    var out = [], buf = [];
    function len(a) { return a.join(' ').length; }
    function flush() { if (buf.length) { out.push(buf); buf = []; } }
    sentences.forEach(function (sn) {
      if (len(buf.concat(sn)) <= MAX) { buf = buf.concat(sn); return; }
      flush(); var cut = false;
      while (len(sn) > MAX) {                 // one long sentence
        var n = 1, soft = 0;
        while (n < sn.length && len(sn.slice(0, n + 1)) <= MAX) { if (/[,;:–—]$/.test(sn[n - 1]) && len(sn.slice(0, n)) > MAX / 3) soft = n; n++; }
        if (/[,;:–—]$/.test(sn[n - 1]) && len(sn.slice(0, n)) > MAX / 3) soft = n;   // a third, not a half: a comma early in a long sentence is a better place than between two words near its end
        out.push(sn.slice(0, soft || n)); sn = sn.slice(soft || n); cut = true;
      }
      if (cut) { out.push(sn); return; }   // the rest of a sentence that was cut is a cue of its own: the next sentence does not join it
      buf = sn;
    });
    flush();
    /* counted as SF.words.startOf counts ("don't" is two, a dash alone none), so a cue and a timed phrase that start at the same word meet (AU-16) */
    var count = function (t) { var n = SF.words.norm(t); return n ? n.split(' ').length : 0; }, all = count(text), run = 0;
    if (all < w.length / 2) { count = words; all = w.length; }   // a translated line in another script (ST-02), whose words norm does not know: counted by its spaces
    return out.map(function (c) { var t = c.join(' '); run += count(t); return { text: t, end: run / all }; });
  }
  function stopClock() { if (ticker) { clearInterval(ticker); ticker = null; } }
  function clear() { gen++; stopClock(); if (el) { el.pause(); el.onended = el.onerror = null; } }
  function still(v) { if (SF.motion && SF.motion.hold) SF.motion.hold(v); }   // the screen holds with the narration (AU-03) and goes on with it
  function toTimer() { mode = 'timer'; total = duration(queue[idx].text); elapsed = 0; last = Date.now(); }
  /* Start (or resume) the sound for the current line. `my` names this start: an answer that arrives after the line was replayed,
     replaced or stopped is ignored. A play() cut short by our own pause (AbortError) is not a failure; anything else falls back to the timer and tells the learner. */
  function sound(my, fresh) {
    function fallback(notify) { if (my !== gen || mode === 'timer') return; if (notify) { failed = true; SF.chrome.notice('sound'); } toTimer(); }
    if (fresh) { el.onended = function () { if (my === gen) nextLine(); }; el.onerror = function () { fallback(true); }; }
    var p = el.play(); if (p && p.then) p.then(function () { if (my === gen && failed) { failed = false; SF.chrome.clearNotice('sound'); } }, function (e) { if (!e || e.name !== 'AbortError') fallback(true); });   // a recording that plays means sound is back: an earlier "Sound didn't load" goes, and lines count as heard again (SH-27, AU-12, AU-30)
  }
  /* Progress through a line is counted in words, because everything on the screen is tied to words (a subtitle cue ends at a word, a
     trait appears at its word). Without a recording the clock is spread evenly over the words. A voice is not even: so once a line is
     recorded, COURSE.timing may give the second at which a phrase is spoken ({ 'C2-05': [[6.4, 'Take one side away']] }), and the clock
     is bent to pass through those points. A line with no timing is spread evenly over its recording, as before. */
  function points(line) {
    var t = window.COURSE && COURSE.timing && COURSE.timing[line.id];
    return (Array.isArray(t) ? t : []).filter(Array.isArray).map(function (p) { return [p[0], SF.words.startOf(p[1], line.text)]; })
      .filter(function (p) { return p[0] > 0 && p[1] > 0; }).sort(function (a, b) { return a[0] - b[0]; });
  }
  function warp(pts, t, d) {
    if (!(d > 0)) return 0;
    var a = [0, 0], b = [d, 1], k;
    for (k = 0; k < pts.length; k++) { if (pts[k][0] >= d || pts[k][1] <= a[1]) continue; if (t >= pts[k][0]) a = pts[k]; else { b = pts[k]; break; } }
    return Math.max(0, Math.min(1, a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0])));
  }
  function progress() { return mode === 'audio' ? warp(marks, el.currentTime, el.duration) : Math.min(1, elapsed / total); }
  function tick() {
    var now = Date.now(); if (mode === 'timer' && !paused) elapsed += now - last; last = now;
    var line = queue[idx], f = progress(), c = 0;
    while (c < cues.length - 1 && f >= cues[c].end) c++;
    if (c !== cueIdx) { cueIdx = c; SF.chrome.subtitle(line.silent && !PHONE.matches ? null : { id: line.id, speaker: line.speaker, text: cues[c].text }); }   // a line with no voice (AU-28): on a desktop its bubble is its only place
    if (opts.onProgress) opts.onProgress(line, idx, f);
    if (mode === 'timer' && elapsed >= total) nextLine();
  }
  function nextLine() { idx++; playLine(); }
  /* a window that crosses the phone width mid-line: the cue is sent again, so a line with no voice moves into or out of the subtitle place (AU-28) */
  if (PHONE.addEventListener) PHONE.addEventListener('change', function () { cueIdx = -1; });
  function playLine() {
    clear();
    if (idx >= queue.length) { playing = false; paused = false; if (SF.music) SF.music.duck(false); SF.chrome.rest(); var cb = opts.onEnd; opts.onEnd = null; SF.chrome.syncPause(); if (cb) { cb(); SF.chrome.syncPause(); } return; }   // read again once the screen has drawn its end: a motion that never ends may start there (AU-27)   // onEnd runs once: Replay afterwards only replays
    var line = queue[idx]; if (SF.music) SF.music.duck(!line.silent);   // the music is lowered under the voice (AU-20); a line with no voice has none
    /* a phone has room for about 36 characters a line: shorter cues keep it to 2 lines, 3 at most (AU-08) */
    cues = split(line.text, PHONE.matches ? CUE_PHONE : CUE_MAX); cueIdx = -1; marks = points(line);
    if (opts.onLine) opts.onLine(line, idx);
    var my = ++gen;
    if (!FAST && !line.silent && have(line.id)) {   // fast mode skips narration timing, a recording's too: every line is timed by its words (AU-16)
      mode = 'audio';
      if (!el) el = new Audio();
      el.muted = SF.state.muted;
      el.src = SF.asset('media/audio/' + line.id + '.mp3');
      sound(my, true);
    } else toTimer();
    ticker = setInterval(tick, TICK); tick();
  }
  /* 0.1 s of silence, a file of its own (749 bytes): WebKit refuses a data: URL for audio, and an LMS may forbid data: media */
  return {
    /* Called in the start gate's press (AU-14): the voice's one element plays a moment of silence inside the gesture, so a browser that allows
       sound only from a gesture (iOS) lets it play later from a timer (the welcome starts 0.64 s after the press, AU-26). It is paused only if
       it still holds the silence, so a line that has started meanwhile is never stopped. */
    unlock: function () {
      try { if (!el) el = new Audio(); if (el.src) return; el.src = SF.asset('media/audio/silence.mp3'); var mine = el.src, p = el.play(); var done = function () { if (el.src === mine) el.pause(); };
        if (p && p.then) p.then(done, function () {}); else done(); } catch (e) { /* never stops the course opening */ }
    },
    /* Whether a line will be heard in its recorded voice: recorded, in real time, sound on, and no recording has failed since the last one that played (AU-30).
       A screen that reads a spoken line into the live region does so only when it will not be heard, so a screen reader is not read over. */
    heard: function (line) { return !!line && !FAST && !line.silent && have(line.id) && !(SF.state && SF.state.muted) && !failed; },
    get paused() { return paused; }, get playing() { return playing; }, get hasLines() { return queue.length > 0; },
    cues: split, warp: warp,
    /* lines: [{ id, speaker, text }], or { speaker, text, silent: true }: a line with no voice and no id (AU-28: timed by its words, never a sound
       file; shown in the subtitle place on a phone only). o.onLine(line, i) when a line starts; o.onProgress(line, i, 0..1) while it plays; o.onEnd after the last line. */
    play: function (lines, o) { clear(); queue = lines || []; idx = 0; opts = o || {}; paused = false; playing = true; if (SF.music) SF.music.pause(false); still(false); playLine(); SF.chrome.syncPause(); },
    /* The lines are there to play, but nothing plays: Play and Replay start them (course home after the welcome has been heard, AU-26). */
    ready: function (lines) { clear(); queue = lines || []; idx = 0; opts = {}; paused = false; playing = false; still(false); SF.chrome.syncPause(); },
    replay: function () { if (!queue.length) return; idx = 0; paused = false; playing = true; if (SF.music) SF.music.pause(false); still(false); if (SF.motion && SF.motion.again) SF.motion.again(); playLine(); SF.chrome.syncPause(); },   // the whole screen's timeline again: the narration and the picture's opening motion (AU-04)
    stop: function () { clear(); queue = []; opts = {}; playing = false; paused = false; if (SF.music) { SF.music.duck(false); SF.music.pause(false); } still(false); SF.chrome.subtitle(null); SF.chrome.syncPause(); },
    toggle: function () {
      if (!playing) return paused;
      paused = !paused; if (SF.music) SF.music.pause(paused);   // Pause holds the music and the ambient sound too (AU-21)
      still(paused);   // and the whole screen: every motion and clip waits at its frame (AU-03)
      if (mode === 'audio') { if (paused) el.pause(); else sound(gen, false); } else last = Date.now();
      SF.chrome.syncPause();
      return paused;
    },
    setMuted: function (m) { if (el) el.muted = m; if (SF.music) SF.music.mute(m); }
  };
})();
