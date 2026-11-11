/* Learner progress. Kept small because SCORM 1.2 allows only 4,096 characters of suspend_data.
   m  = number of screens completed in order (screens 0..m can be opened)
   c  = screen open when last saved (-1 = course home)
   a  = answers by screen id (short strings)
   Saved form: m and c are written as screen ids ("" = home, "$" = end), so progress survives a re-upload
   that adds or removes screens. An id that no longer exists falls back to the first screen of its chapter (after the intro), or to the start of the course.
   k  = clues found (bitmask)
   s  = [best score %, attempts, passed 0/1]
   p  = preferences bitmask: 1 subtitles on, 2 muted
   f  = 1 when Finish has been pressed */
window.SF = window.SF || {};
SF.state = (function () {
  'use strict';
  var d = fresh();
  function fresh() { return { v: 1, m: 0, c: -1, a: {}, k: 0, s: [0, 0, 0], p: 1, f: 0 }; }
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
          d = Object.assign(fresh(), x);
          d.m = index(x.m, l); d.c = x.c === '' || x.c == null ? -1 : Math.min(index(x.c, l), d.m, l.length - 1);
          Object.keys(d.a).forEach(function (k) { if (l.indexOf(k) < 0) delete d.a[k]; });
          return d.m > 0 || d.c > -1;
        }
      } catch (e) {}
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
