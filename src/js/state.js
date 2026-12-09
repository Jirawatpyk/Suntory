/* Learner progress. Kept small because SCORM 1.2 allows only 4,096 characters of suspend_data.
   m  = number of screens completed in order (screens 0..m can be opened)
   c  = screen open when last saved (-1 = course home)
   a  = answers by screen id (short strings)
   Saved form: m and c are written as screen ids ("" = home, "$" = end), so progress survives a re-upload
   that adds or removes screens. An id that no longer exists falls back to the first screen of its chapter (after the intro), or to the start of the course.
   v  = 1, the form of the save
   s  = [best score %, attempts, passed 0/1]
   p  = preferences bitmask: 1 subtitles on, 2 muted, 4 background music off, 8 feedback sounds off
   f  = 1 when Finish has been pressed
   w  = 1 when the welcome (C0-01) has been heard on course home
   A save from before 9 Dec 2026 may carry k (clues found, never used: the clue hunt keeps its clues in a); it is dropped on load. */
window.SF = window.SF || {};
SF.state = (function () {
  'use strict';
  var d = fresh();
  function fresh() { return { v: 1, m: 0, c: -1, a: {}, s: [0, 0, 0], p: 1, f: 0, w: 0 }; }   // w: the welcome (C0-01) has been heard on course home (AU-26); a save from before has none and counts as not heard
  function ids() { return (window.COURSE ? COURSE.screens : []).map(function (x) { return x.id; }); }
  function serialize() {
    var l = ids(), o = Object.assign({}, d);
    o.m = d.m >= l.length ? '$' : l[d.m]; o.c = d.c < 0 ? '' : l[Math.min(d.c, l.length - 1)];
    return JSON.stringify(o);
  }
  function index(id, l) {
    if (id === '$') return l.length;
    var i = l.indexOf(id); if (i > -1) return i;
    /* The screen was replaced (a placeholder became real screens): keep the learner in the same chapter. */
    var pre = String(id).split('-')[0] + '-', first = -1;
    for (var j = 0; j < l.length; j++) if (l[j].indexOf(pre) === 0) { first = j; break; }
    if (first < 0) return 0;
    return /-intro$/.test(l[first]) && first + 1 < l.length ? first + 1 : first;
  }
  return {
    get data() { return d; },
    reset: function () { d = fresh(); },
    /* Returns true when earlier progress was restored. */
    load: function (raw) {
      if (!raw) return false;
      try {
        var x = JSON.parse(raw), l = ids();
        if (x && x.v === 1) {
          /* Built in a copy and checked first: a save that cannot be read must leave the course on a fresh start, never half-loaded. */
          var n = Object.assign(fresh(), x), f = fresh();
          Object.keys(f).forEach(function (k) {
            var want = Array.isArray(f[k]) ? 'array' : typeof f[k], got = n[k] === null ? 'null' : Array.isArray(n[k]) ? 'array' : typeof n[k];
            if (k !== 'm' && k !== 'c' && want !== got) n[k] = f[k];
          });
          Object.keys(n.a).forEach(function (k) { if (l.indexOf(k) < 0 || (typeof n.a[k] !== 'string' && typeof n.a[k] !== 'number')) delete n.a[k]; });
          n.m = index(x.m, l); n.c = x.c === '' || x.c == null ? -1 : Math.min(index(x.c, l), n.m, l.length - 1);
          if (n.s.length !== 3 || n.s.some(function (v) { return typeof v !== 'number' || !isFinite(v); })) n.s = f.s;
          if (n.p & 2) n.p |= 1;      // muted always means subtitles on
          delete n.k;
          d = n;
          return d.m > 0 || d.c > -1;
        }
      } catch (e) {}
      return false;
    },
    serialize: serialize,
    save: function () {
      var total = (window.COURSE && COURSE.screens.length) || 1, l = ids();
      /* The location is the screen's id, as in suspend_data, for the LMS's reports only: resume reads suspend_data (LMS-05). Course home is ''. */
      return SF.scorm.save(serialize(), d.c < 0 || !l.length ? '' : l[Math.min(d.c, l.length - 1)], d.f ? 1 : d.m / total);
    },
    get subtitles() { return !!(d.p & 1); }, set subtitles(v) { d.p = v ? d.p | 1 : d.p & ~1; },
    get muted() { return !!(d.p & 2); }, set muted(v) { d.p = v ? d.p | 2 : d.p & ~2; },
    get musicOff() { return !!(d.p & 4); }, set musicOff(v) { d.p = v ? d.p | 4 : d.p & ~4; },
    get soundsOff() { return !!(d.p & 8); }, set soundsOff(v) { d.p = v ? d.p | 8 : d.p & ~8; }   // the feedback sounds' switch in Help (AU-25); a save from before has 0: On
  };
})();
