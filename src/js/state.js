/* Learner progress. Kept small because SCORM 1.2 allows only 4,096 characters of suspend_data.
   m  = number of screens completed in order (screens 0..m can be opened)
   c  = screen open when last saved (-1 = course home)
   a  = answers by screen index (short strings)
   k  = clues found (bitmask)
   s  = [best score %, attempts, passed 0/1]
   p  = preferences bitmask: 1 subtitles on, 2 muted
   f  = 1 when Finish has been pressed */
window.SF = window.SF || {};
SF.state = (function () {
  'use strict';
  var d = fresh();
  function fresh() { return { v: 1, m: 0, c: -1, a: {}, k: 0, s: [0, 0, 0], p: 1, f: 0 }; }
  function serialize() { return JSON.stringify(d); }
  return {
    get data() { return d; },
    reset: function () { d = fresh(); },
    /* Returns true when earlier progress was restored. */
    load: function (raw) {
      if (!raw) return false;
      try { var x = JSON.parse(raw); if (x && x.v === 1) { d = Object.assign(fresh(), x); return d.m > 0 || d.c > -1; } } catch (e) {}
      return false;
    },
    serialize: serialize,
    save: function () {
      var total = (window.COURSE && COURSE.screens.length) || 1;
      return SF.scorm.save(serialize(), String(d.c), d.f ? 1 : d.m / total);
    },
    get subtitles() { return !!(d.p & 1); }, set subtitles(v) { d.p = v ? d.p | 1 : d.p & ~1; },
    get muted() { return !!(d.p & 2); }, set muted(v) { d.p = v ? d.p | 2 : d.p & ~2; }
  };
})();
