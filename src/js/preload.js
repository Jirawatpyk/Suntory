/* Pictures loaded ahead (spec LMS-24; user, 8 Dec 2026). A screen asks for its pictures only when it opens, and a host that is slow to send
   a file the first time (the Preview's: about 1 s before the first byte, 8 Dec 2026) made every scene's picture arrive late. So once the
   page has loaded, the pictures are fetched in the background: on the start gate only those of the screen its press leads to; from the
   press on every picture of the course, in course order from where the learner is (each chapter's opening screen right after the learner's
   own), at most two at a time. None is started while the screen on view is still loading a picture (one drawn as a CSS background is not
   waited for) or still moving (its arrival, a cue, a clip; at most 5 s), and when a screen opens, one on its way that the screen does not show is stopped and fetched later. A picture fetched here
   is held for the visit: an <img> with the same address in this page then takes it with no request at all.
   Pictures and clips (about 8 MB for the whole course, once per visit); the narration and music load as they play. The engine calls start() when the start gate is drawn, from() at each screen and course home;
   list() is pure, for the unit tests. A file that fails is skipped: its screen asks for it again in the usual way. */
var SF = window.SF || (window.SF = {});
SF.preload = (function () {
  'use strict';
  var PIC = /^media\/img\/[^?#]+\.(webp|jpg|jpeg|png)$/, CLIP = /^media\/video\/[^?#]+$/;   // a clip is named without its extension (SF.motion.source())
  var AT_ONCE = 2, WAIT_CAP = 5000;   // files in flight; how long the screen on view may hold the queue back (ms): its motion has ended within 5 s (MO-01)

  /* Every picture path in one screen's data (and its chapter's: the chapter card's picture, LY-22), in the order the data names them. */
  function paths(v, out, seen, walked) {
    if (typeof v === 'string') { if ((PIC.test(v) || CLIP.test(v)) && !seen[v]) { seen[v] = 1; out.push(v); } return; }
    if (!v || typeof v !== 'object' || walked.indexOf(v) > -1) return;   // an object met before (shared, or one that refers back) is walked once
    walked.push(v);
    if (Array.isArray(v)) v.forEach(function (x) { paths(x, out, seen, walked); });
    else Object.keys(v).forEach(function (k) { paths(v[k], out, seen, walked); });
  }
  /* The course's pictures in the order a learner at screen `from` meets them: that screen; then the opening screen of every chapter and
     section (where the Chapters menu leads, so a jump finds its pictures there; user, 8 Dec 2026); then the screens after `from`, then the
     screens before it (Back, course home's Review answers). Each once. `chapters`: COURSE.chapters (a screen's `chapter` is a number, or a
     section's key). */
  function list(screens, chapters, from) {
    var out = [], seen = {}, walked = [], n = screens.length, start = Math.max(0, Math.min(from | 0, n - 1));
    function one(sc) { var ch = typeof sc.chapter === 'number' && chapters ? chapters[sc.chapter - 1] : null; if (ch) paths(ch, out, seen, walked); paths(sc, out, seen, walked); }
    if (n) one(screens[start]);
    for (var i = 0; i < n; i++) if (i === 0 || String(screens[i].chapter) !== String(screens[i - 1].chapter)) one(screens[i]);
    for (var k = 1; k < n; k++) one(screens[(start + k) % n]);
    return out;
  }

  var queue = [], held = [], done = {}, flying = {}, busy = 0, on = false, loaded = false;
  /* What the screen on view is still doing: its pictures loading, its clip playing, and its motion running (a screen's arrival, a cue; one
     that runs without end, as the start gate's wave, is not waited for). Fetching meanwhile took frames from the arrivals: course home's ended late (motion tests,
     8 Dec 2026). One already waited for WAIT_CAP is not waited for again: a picture that never ends (a broken connection, a lazy one off the
     page) would otherwise stop the queue for good. */
  function pending() {
    var m = document.getElementById('main'), out = [];
    if (m) [].forEach.call(m.querySelectorAll('img'), function (i) { if (!i.complete && !i._sfWaited) out.push(i); });
    if (m) [].forEach.call(m.querySelectorAll('video'), function (v) { if (!v.ended && !v.error && !v._sfWaited) out.push(v); });   // a clip still to play or playing (MO-05)
    if (document.getAnimations) document.getAnimations().forEach(function (a) {
      var t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
      if (a.playState === 'running' && !a._sfWaited && t && isFinite(t.endTime)) out.push(a);
    });
    return out;
  }
  /* The screen on view goes first: wait for its own pictures and motion (or WAIT_CAP), then fetch the next of the queue. */
  function pump() {
    if (!on || !loaded) return;
    while (busy < AT_ONCE && queue.length) {
      var wait = pending();
      if (wait.length) { busy++; hold(wait); return; }
      fetch1(queue.shift());
    }
  }
  function hold(items) {
    var left = items.length, gone = false, t = setTimeout(function () { items.forEach(function (x) { x._sfWaited = true; }); go(); }, WAIT_CAP);
    function go() { if (gone) return; gone = true; clearTimeout(t); busy--; pump(); }
    function one() { if (--left <= 0) go(); }
    items.forEach(function (x) {
      if (x.finished) x.finished.then(one, one);   // an animation: finished, or cancelled
      else ['load', 'error', 'ended'].forEach(function (e) { x.addEventListener(e, one, { once: true }); });   // a picture loaded or failed; a clip ended (its error is the source's, caught by the cap)
    });
  }
  function fetch1(p) {
    if (done[p]) return;
    if (CLIP.test(p)) return clip1(p);
    done[p] = 1; busy++;
    var img = new Image(); img.decoding = 'async'; flying[p] = img;
    img.onload = img.onerror = function () { img.onload = img.onerror = null; delete flying[p]; busy--; pump(); };
    img.src = SF.asset(p); held.push(img);
  }
  /* A clip is kept whole in the page for the visit, as a blob, and the clip plays from it (SF.motion's silent() asks clip()). Warming the
     host is not enough: the Preview's keeps a file 5 minutes and the browser asks again every time, so a clip reached later was cold again,
     had no frame within its 1 s (motion.js patch()) and was dropped: c6-bridge never played on a first visit (user, 8 Dec 2026). Where
     fetch() is refused (a course opened from disk) or the clip fails, nothing is kept and the clip loads as before. */
  var clips = {};
  function clip1(base) {
    var file = SF.motion && SF.motion.source ? SF.motion.source(base) : null;
    done[base] = 1;
    /* not from disk: the files come at once there, and Chromium refuses fetch() on file:// with a console error */
    if (!file || clips[file] || location.protocol === 'file:' || !window.fetch || !window.URL || !URL.createObjectURL) return;
    busy++;
    var ctl = window.AbortController ? new AbortController() : null, end = function () { delete flying[base]; busy--; pump(); };
    flying[base] = { src: new URL(SF.asset(file), location.href).href, cancel: function () { if (ctl) ctl.abort(); } };
    fetch(SF.asset(file), ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (b) {
      if (!flying[base]) return;   // stopped meanwhile
      clips[file] = URL.createObjectURL(new Blob([b], { type: /\.mp4$/.test(file) ? 'video/mp4' : 'video/webm' }));   // the type from the name: an LMS host's own may be wrong
      end();
    }, function () { if (flying[base]) end(); });
  }
  /* A screen has opened: what is on its way and is not one of its pictures is stopped and goes back in the queue, so it does not take a
     connection the screen's own pictures need (a browser opens about six to one host: a scene's seven pictures and two of these made two
     rounds; the first screen of a jump took 1.7 to 3.1 s instead of 1.0 s, 8 Dec 2026). One the screen shows goes on: the screen shares it. */
  function stop() {
    var m = document.getElementById('main'), shown = {};
    if (m) [].forEach.call(m.querySelectorAll('img, video'), function (el) { shown[el.src] = 1; });
    Object.keys(flying).forEach(function (p) {
      var f = flying[p];
      /* a clip the screen shows is stopped too: a <video> shares no fetch(), so both would load it side by side and halve what its 1 s has;
         the screen loads it, and it is not fetched again */
      if (f.cancel) { delete flying[p]; busy--; f.cancel(); if (!shown[f.src]) delete done[p]; return; }
      if (shown[f.src]) return;
      delete flying[p]; delete done[p]; busy--;
      f.onload = f.onerror = null; f.removeAttribute('src');   // a picture with no address: the browser drops the request
      held.splice(held.indexOf(f), 1);
    });
  }
  /* The order again from screen i (a screen opened, or course home: -1 starts from the learner's furthest screen). */
  function from(i) {
    if (!on || !window.COURSE || !COURSE.screens) return;
    stop();
    queue = list(COURSE.screens, COURSE.chapters, i).filter(function (p) { return !done[p]; });
    setTimeout(pump, 0);   // after the screen that called has drawn its own pictures, so pending() sees them
  }
  /* Not before the page has loaded: a picture fetched before then holds back the page's load event (Chromium and Firefox), which the gate's
     own pictures and fonts end and an LMS may wait for; behind a slow host 154 of them held it back over a minute (8 Dec 2026). */
  /* `first`: only the pictures and clips of screen i (the start gate: a learner who leaves it unpressed has fetched one screen's, not the
     course's), after `extra` (paths the gate needs first: course home's clip); the next from() (the press) lifts it. */
  function start(i, first, extra) {
    if (on) return; on = true; from(i);
    if (first) queue = (extra || []).concat(list([COURSE.screens[Math.max(0, Math.min(i | 0, COURSE.screens.length - 1))]], COURSE.chapters, 0)).filter(function (p) { return !done[p]; });
    if (document.readyState === 'complete') loaded = true; else window.addEventListener('load', function () { loaded = true; pump(); }, { once: true });
  }
  /* The address a clip plays from: its blob when it was loaded ahead, else null (the clip's own file, as before). file: SF.motion.source()'s. */
  function clip(file) { return clips[file] || null; }
  return { list: list, start: start, from: from, clip: clip, count: function () { return held.length + Object.keys(clips).length; }, left: function () { return queue.length + busy; } };
})();
