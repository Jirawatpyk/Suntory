/* Chapter 3's desk inbox, the parts that need no screen (T04; rules IB-02, IB-07, DK-06, DK-07, DK-09), shared by the inbox
   (templates/desk.js), its key screen c3-key (templates/routine.js), which shows the learner's three results, and the unit tests
   (unit/desk.test.mjs). A module of its own, so the key screen does not reach into the inbox's file. */
window.SF = window.SF || {};
(function () {
  'use strict';
  var h = SF.h;
  SF.desk = {
    /* a saved answer as one letter per request; anything unexpected counts as not decided (IB-07) */
    answers: function (raw, n) {
      var a = (typeof raw === 'string' ? raw : '').split('').slice(0, n).map(function (c) { return c === 'a' || c === 'p' ? c : '-'; });
      while (a.length < n) a.push('-');
      return a;
    },
    /* the result of a decided request ('p' or 'a'), as its stamp and the list show it: "You paused · Good call" */
    result: function (sc, i, answer) {
      var ok = (answer === 'p' ? 'pause' : 'approve') === sc.requests[i].correct;
      return { ok: ok, cls: 'sf-badge--' + (ok ? 'correct' : 'incorrect'), text: 'You ' + (answer === 'p' ? 'paused' : 'approved') + ' · ' + sc.prefix[ok ? 'right' : 'wrong'].text.replace(/\.$/, '') };
    },
    /* where a time ('hh:mm') falls on the morning from..to (minutes), as a share 0..1; NaN for a time that is not hh:mm */
    at: function (t, from, to) {
      var m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); if (!m || !(to > from)) return NaN;
      return Math.min(1, Math.max(0, (+m[1] * 60 + +m[2] - from) / (to - from)));
    },
    mins: function (t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : NaN; },
    /* a text as HTML with each of its marks' words in a span, so the marker can sweep them one after another across a line break; escaped
       first, so only the marks are markup. A mark not found in the text is left out (the data check warns). */
    marked: function (text, marks) {
      var out = h(text), i = 0;
      (marks || []).forEach(function (m) {
        var e = h(m), at = out.indexOf(e); if (!e || at < 0) return;
        /* the phrase once, whole, for screen readers, and its words (each swept in turn) hidden from them: read from the words, NVDA gave one
           word per line in browse mode ("highlighted, I" / "know" / "you"…; 9 Dec 2026; SH-44), as a headline's words would (motion.js words()) */
        var words = e.split(' ').map(function (w) { return '<span class="t-mk__w" style="--w:' + (i++) + '">' + w + '</span>'; }).join(' ');
        out = out.slice(0, at) + '<mark class="t-mk"><span class="sf-visually-hidden">' + e + '</span><span aria-hidden="true">' + words + '</span></mark>' + out.slice(at + e.length);
      });
      return out;
    }
  };
  SF.inboxResult = SF.desk.result;
})();
