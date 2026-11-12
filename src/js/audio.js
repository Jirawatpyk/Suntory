/* Voice-over: one line at a time, by VO ID (the ID is also the audio file name, e.g. C3-05.mp3).
   A line whose file is not in COURSE_AUDIO is timed from its word count (140 words per minute),
   so the course can be built and tested before the recordings exist. Subtitles come from the same
   text, so they always match. A long line is shown as two-line cues, split at sentence ends.
   One clock drives everything: the subtitle cue and the screen's own timing (onProgress). */
window.SF = window.SF || {};
SF.audio = (function () {
  'use strict';
  var FAST = /[?&]fast=1/.test(location.search), TICK = FAST ? 10 : 100, CUE_MAX = 140;
  var el = null, queue = [], idx = 0, opts = {}, ticker = null, mode = 'timer', total = 0, elapsed = 0, last = 0,
      cues = [], cueIdx = -1, paused = false, playing = false, gen = 0;
  function have(id) { return (window.COURSE_AUDIO || []).indexOf(id) > -1; }
  function words(t) { return t.trim().split(/\s+/).length; }
  function duration(text) { return FAST ? 30 : Math.max(1200, words(text) / 140 * 60000 + 400); }
  /* [{ text, end }]: end = the share of the line (by words) at which the cue is over.
     A cue ends at a sentence end (never inside a number or after "Mr."); one sentence longer than a cue breaks at a comma or dash, else between words. */
  var ABBR = /^(mr|mrs|ms|dr|no|vs|e\.g|i\.e|etc)\.$/i;
  function split(text) {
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
      if (len(buf.concat(sn)) <= CUE_MAX) { buf = buf.concat(sn); return; }
      flush();
      while (len(sn) > CUE_MAX) {                 // one long sentence
        var n = 1, soft = 0;
        while (n < sn.length && len(sn.slice(0, n + 1)) <= CUE_MAX) { if (/[,;:–—]$/.test(sn[n - 1]) && len(sn.slice(0, n)) > CUE_MAX / 2) soft = n; n++; }
        if (/[,;:–—]$/.test(sn[n - 1]) && len(sn.slice(0, n)) > CUE_MAX / 2) soft = n;
        out.push(sn.slice(0, soft || n)); sn = sn.slice(soft || n);
      }
      buf = sn;
    });
    flush();
    var run = 0;
    return out.map(function (c) { run += c.length; return { text: c.join(' '), end: run / w.length }; });
  }
  function stopClock() { if (ticker) { clearInterval(ticker); ticker = null; } }
  function clear() { gen++; stopClock(); if (el) { el.pause(); el.onended = el.onerror = null; } }
  function toTimer() { mode = 'timer'; total = duration(queue[idx].text); elapsed = 0; last = Date.now(); }
  /* Start (or resume) the sound for the current line. `my` names this start: an answer that arrives after the line was replayed,
     replaced or stopped is ignored. A play() cut short by our own pause (AbortError) is not a failure; anything else falls back to the timer and tells the learner. */
  function sound(my, fresh) {
    function fallback(notify) { if (my !== gen || mode === 'timer') return; if (notify) SF.chrome.notice('sound'); toTimer(); }
    if (fresh) { el.onended = function () { if (my === gen) nextLine(); }; el.onerror = function () { fallback(true); }; }
    var p = el.play(); if (p && p.catch) p.catch(function (e) { if (!e || e.name !== 'AbortError') fallback(true); });
  }
  function progress() { return mode === 'audio' ? (el.duration > 0 ? el.currentTime / el.duration : 0) : Math.min(1, elapsed / total); }
  function tick() {
    var now = Date.now(); if (mode === 'timer' && !paused) elapsed += now - last; last = now;
    var line = queue[idx], f = progress(), c = 0;
    while (c < cues.length - 1 && f >= cues[c].end) c++;
    if (c !== cueIdx) { cueIdx = c; SF.chrome.subtitle({ id: line.id, speaker: line.speaker, text: cues[c].text }); }
    if (opts.onProgress) opts.onProgress(line, idx, f);
    if (mode === 'timer' && elapsed >= total) nextLine();
  }
  function nextLine() { idx++; playLine(); }
  function playLine() {
    clear();
    if (idx >= queue.length) { playing = false; paused = false; var cb = opts.onEnd; opts.onEnd = null; SF.chrome.syncPause(); if (cb) cb(); return; }   // onEnd runs once: Replay afterwards only replays
    var line = queue[idx];
    cues = split(line.text); cueIdx = -1;
    if (opts.onLine) opts.onLine(line, idx);
    var my = ++gen;
    if (have(line.id)) {
      mode = 'audio';
      if (!el) el = new Audio();
      el.muted = SF.state.muted;
      el.src = SF.asset('media/audio/' + line.id + '.mp3');
      sound(my, true);
    } else toTimer();
    ticker = setInterval(tick, TICK); tick();
  }
  return {
    get paused() { return paused; }, get playing() { return playing; }, get hasLines() { return queue.length > 0; },
    cues: split,
    /* lines: [{ id, speaker, text }]. o.onLine(line, i) when a line starts; o.onProgress(line, i, 0..1) while it plays; o.onEnd after the last line. */
    play: function (lines, o) { clear(); queue = lines || []; idx = 0; opts = o || {}; paused = false; playing = true; playLine(); SF.chrome.syncPause(); },
    replay: function () { if (!queue.length) return; idx = 0; paused = false; playing = true; playLine(); SF.chrome.syncPause(); },
    stop: function () { clear(); queue = []; opts = {}; playing = false; paused = false; SF.chrome.subtitle(null); SF.chrome.syncPause(); },
    toggle: function () {
      if (!playing) return paused;
      paused = !paused;
      if (mode === 'audio') { if (paused) el.pause(); else sound(gen, false); } else last = Date.now();
      SF.chrome.syncPause();
      return paused;
    },
    setMuted: function (m) { if (el) el.muted = m; }
  };
})();
