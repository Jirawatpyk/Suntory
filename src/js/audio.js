/* Voice-over: one line at a time, by VO ID (the ID is also the audio file name, e.g. C3-05.mp3).
   A line whose file is not in COURSE_AUDIO is timed from its word count (140 words per minute),
   so the course can be built and tested before the recordings exist. Subtitles come from the same
   text, so they always match. */
window.SF = window.SF || {};
SF.audio = (function () {
  'use strict';
  var FAST = /[?&]fast=1/.test(location.search);
  var el = null, queue = [], idx = 0, opts = null, timer = null, remaining = 0, startedAt = 0, paused = false, playing = false;
  function have(id) { return (window.COURSE_AUDIO || []).indexOf(id) > -1; }
  function duration(text) { return FAST ? 30 : Math.max(1200, text.trim().split(/\s+/).length / 140 * 60000 + 400); }
  function clear() { if (timer) { clearTimeout(timer); timer = null; } if (el) { el.pause(); el.onended = el.onerror = null; } }
  function nextLine() { idx++; playLine(); }
  function playLine() {
    clear();
    if (idx >= queue.length) { playing = false; var cb = opts && opts.onEnd; if (cb) cb(); return; }
    var line = queue[idx];
    SF.chrome.subtitle(line);
    if (have(line.id)) {
      if (!el) el = new Audio();
      el.muted = SF.state.muted;
      el.src = 'media/audio/' + line.id + '.mp3' + (window.COURSE_BUILD ? '?v=' + COURSE_BUILD : '');
      el.onended = nextLine;
      el.onerror = function () { SF.chrome.notice('sound'); arm(duration(line.text)); };
      var p = el.play(); if (p && p.catch) p.catch(function () { arm(duration(line.text)); });
    } else arm(duration(line.text));
  }
  function arm(ms) { remaining = ms; startedAt = Date.now(); timer = setTimeout(nextLine, ms); }
  return {
    get paused() { return paused; }, get playing() { return playing; },
    /* lines: [{ id, speaker, text }]. o.onEnd runs after the last line. */
    play: function (lines, o) { clear(); queue = lines || []; idx = 0; opts = o || {}; paused = false; playing = true; playLine(); },
    replay: function () { if (!queue.length) return; idx = 0; paused = false; playing = true; playLine(); },
    stop: function () { clear(); queue = []; opts = null; playing = false; paused = false; SF.chrome.subtitle(null); },
    toggle: function () {
      if (!playing) return paused;
      paused = !paused;
      if (paused) { if (timer) { clearTimeout(timer); timer = null; remaining -= Date.now() - startedAt; } else if (el) el.pause(); }
      else if (el && el.src && !el.ended && have(queue[idx].id)) el.play(); else arm(Math.max(remaining, 50));
      return paused;
    },
    setMuted: function (m) { if (el) el.muted = m; }
  };
})();
