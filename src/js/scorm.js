/* LMS adapter: one source for SCORM 1.2 and SCORM 2004 4th Edition (config.js sets the version).
   Ported from the MySU technical test package, which passed on SCORM Cloud (14 Oct 2026).
   Outside an LMS it falls back to a mock API that saves to localStorage, so the course can be opened from a file. */
window.SF = window.SF || {};
SF.scorm = (function () {
  'use strict';
  var CFG = window.COURSE_CFG || { version: '2004', passMark: 0.8 };
  var IS12 = CFG.version === '1.2';
  var startTime = Date.now(), finished = false, logLines = [], api, mock = false, onError = null, refused = false,
      learner = '',   // the learner's name (cmi.learner_name / student_name), read at init
      viewOnly = false;   // the LMS opened the course in browse or review mode: nothing about this visit may be recorded (LMS-23)

  function log(msg) { logLines.push(new Date().toISOString().substr(11, 8) + '  ' + msg); if (logLines.length > 400) logLines.shift(); }

  function scan(win, name) {
    var hops = 0;
    while (win && hops < 12) {
      try { if (win[name]) return win[name]; } catch (e) { /* cross-origin frame */ }
      if (!win.parent || win.parent === win) break;
      win = win.parent; hops++;
    }
    return null;
  }
  function findAPI(name) {
    var a = scan(window, name);
    if (!a && window.opener) a = scan(window.opener, name);
    if (!a) { try { if (window.top.opener) a = scan(window.top.opener, name); } catch (e) {} }
    return a;
  }
  function mockAPI() {
    var KEY = 'suntory-fraud-course-' + CFG.version, store = {};
    try { store = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} return 'true'; }
    function g(k) { return store[k] == null ? '' : String(store[k]); }
    function s(k, v) { store[k] = String(v); return 'true'; }
    function ok() { return 'true'; } function zero() { return '0'; } function empty() { return ''; }
    return IS12
      ? { LMSInitialize: ok, LMSFinish: save, LMSGetValue: g, LMSSetValue: s, LMSCommit: save, LMSGetLastError: zero, LMSGetErrorString: empty, LMSGetDiagnostic: empty }
      : { Initialize: ok, Terminate: save, GetValue: g, SetValue: s, Commit: save, GetLastError: zero, GetErrorString: empty, GetDiagnostic: empty };
  }

  var FN = IS12
    ? { init: 'LMSInitialize', term: 'LMSFinish', get: 'LMSGetValue', set: 'LMSSetValue', commit: 'LMSCommit', err: 'LMSGetLastError' }
    : { init: 'Initialize', term: 'Terminate', get: 'GetValue', set: 'SetValue', commit: 'Commit', err: 'GetLastError' };
  var E = IS12 ? {
    status: 'cmi.core.lesson_status', location: 'cmi.core.lesson_location', suspend: 'cmi.suspend_data',
    raw: 'cmi.core.score.raw', min: 'cmi.core.score.min', max: 'cmi.core.score.max', exit: 'cmi.core.exit',
    time: 'cmi.core.session_time', name: 'cmi.core.student_name', entry: 'cmi.core.entry', mode: 'cmi.core.lesson_mode'
  } : {
    completion: 'cmi.completion_status', success: 'cmi.success_status', location: 'cmi.location', suspend: 'cmi.suspend_data',
    raw: 'cmi.score.raw', min: 'cmi.score.min', max: 'cmi.score.max', scaled: 'cmi.score.scaled', exit: 'cmi.exit',
    time: 'cmi.session_time', name: 'cmi.learner_name', entry: 'cmi.entry', progress: 'cmi.progress_measure', mode: 'cmi.mode'
  };

  function call(fn) {
    var args = Array.prototype.slice.call(arguments, 1), r, err = '0';
    try { r = api[FN[fn]].apply(api, args); } catch (e) { r = 'EXCEPTION: ' + e.message; }
    try { err = String(api[FN.err]()); } catch (e) {}
    var optional = fn === 'get' && (err === '403' || (IS12 && err === '401'));
    log(FN[fn] + '(' + args.map(function (a) { return JSON.stringify(a).slice(0, 80); }).join(', ') + ') → ' + String(r).slice(0, 80) + (err !== '0' && !optional ? '  ⚠ error ' + err : ''));
    return r;
  }
  function get(k) { return String(call('get', k)); }
  function set(k, v) { return String(call('set', k, String(v))) === 'true'; }
  function commit() {
    return String(call('commit', '')) === 'true';
  }
  function time12(ms) {
    var cs = Math.round(ms / 10), s = cs / 100, h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = ((cs % 6000) / 100).toFixed(2);   // rounded first, so the seconds can never read 60.00
    function p(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
    return p(h, 4) + ':' + p(m, 2) + ':' + p(sec, 5);
  }
  function time04(ms) {
    var s = Math.round(ms / 10) / 100, h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.round((s % 60) * 100) / 100;
    return 'PT' + h + 'H' + m + 'M' + sec + 'S';
  }
  function isDone() { return IS12 ? /passed|completed/.test(get(E.status)) : get(E.completion) === 'completed'; }

  return {
    version: CFG.version, passMark: CFG.passMark, get isMock() { return mock; },
    get refused() { return refused; },   // an LMS was found but would not start the session (for example the course is already open in another tab)
    get viewOnly() { return viewOnly; },   // browse or review mode
    get ended() { return finished; },   // the session is over (Leave, Finish, or the page hidden): nothing more can be sent
    get learner() { return learner; },   // the learner's name as the LMS gives it, "Last, First" turned round ('' when there is none)
    /* True when the course was opened by something else (in a frame or a pop-up) and no LMS answered: nothing will be recorded. */
    /* Nothing of this visit reaches the learning platform, and the notice says so (LMS-19, LMS-21): the LMS refused the session, or there is
       none to be found though something else opened the course. No screen then says progress is saved. Review mode has words of its own (LMS-23). */
    get unrecorded() { return refused || this.orphan; },
    get orphan() { var inside = false; try { inside = window.parent !== window || !!window.opener; } catch (e) { inside = true; } return mock && inside && !window.COURSE_PREVIEW; }, get log() { return logLines; },
    /* Start the session. Returns { ok, name, entry, suspend }. The course is "incomplete" from the first launch. */
    init: function (opts) {
      onError = opts && opts.onSaveError;
      api = findAPI(IS12 ? 'API' : 'API_1484_11');
      mock = !api; if (mock) api = mockAPI();
      var ok = String(call('init', '')) === 'true'; refused = !mock && !ok;
      var name = get(E.name);
      if (name.indexOf(',') > -1) name = name.split(',').reverse().join(' ').trim();
      learner = name;   // kept in memory for the Course complete card only (FN-04); never saved by the course
      var out = { ok: ok, name: name, entry: get(E.entry), suspend: get(E.suspend) };
      viewOnly = !mock && /^(browse|review)$/.test(get(E.mode));
      if (viewOnly) { log('lesson mode ' + get(E.mode) + ': nothing is sent'); }
      else if (IS12) { var st = get(E.status); if (st === 'not attempted' || st === '') set(E.status, 'incomplete'); }
      else { var cs = get(E.completion); if (cs === 'not attempted' || cs === 'unknown' || cs === '') set(E.completion, 'incomplete'); }
      if (!viewOnly) commit();
      window.addEventListener('pagehide', function () { SF.scorm.finish(false); });
      window.addEventListener('beforeunload', function () { SF.scorm.finish(false); });
      return out;
    },
    /* Save progress. suspend: compact string (max 4,096 characters on SCORM 1.2). progress: 0..1. */
    save: function (suspend, location, progress) {
      if (finished) return false;
      if (viewOnly) return true;      // a review visit keeps its place in this window only
      var kept = set(E.suspend, suspend); set(E.location, location);
      if (!IS12) set(E.progress, (isDone() ? 1 : Math.max(0, Math.min(1, progress))).toFixed(2));
      var ok = commit() && kept;      // the LMS refusing the progress itself (too long, or an error) is a failed save even when the commit succeeds
      /* only a save raises or clears the warning: a later good commit of something else must not hide it. A session the LMS refused (LMS-21)
         still sends, as an LMS may take it all the same, but a failed save there raises no warning of its own and does not retry: the
         "won't be recorded" notice already says so, and a retry every 10 s would go on for as long as the window is open. */
      if (onError && !refused) onError(!ok);
      return ok;
    },
    /* Assessment result. The score is always recorded. A pass is the course's completion and is sent at once (decided 11 Nov): a learner
       who passes and closes the window before the closing screen is complete in the LMS. A recorded pass is never lowered. */
    setResult: function (percent, passed) {
      if (viewOnly) return true;      // shown to the learner, never recorded
      var done = isDone();
      /* the LMS holds a completion: a fail, or a pass no higher than the score it holds, sends nothing and is not a failed save (LMS-10) */
      if (done && (!passed || Number(get(E.raw)) >= Math.round(percent))) return 'kept';
      var a = set(E.min, 0), b = set(E.max, 100), c = set(E.raw, Math.round(percent)), d = IS12 || set(E.scaled, (percent / 100).toFixed(2));
      var sent = passed ? this.complete() : ((IS12 ? set(E.status, 'failed') : set(E.success, 'failed')) && commit());
      return a && b && c && d && sent;      // false = the LMS did not take the whole result: the caller keeps it as not sent
    },
    /* Passed = complete. Called by setResult on a pass, and again by Finish on the closing screen (it changes nothing then). */
    complete: function () {
      if (viewOnly) return true;
      var ok = IS12 ? set(E.status, 'passed') : (set(E.completion, 'completed') && set(E.success, 'passed'));
      return commit() && ok;
    },
    /* End the session. learnerExit = the learner pressed Finish or Leave course. atEnd = Finish on the closing screen.
       Every exit suspends by default, Finish included (LMS-18, decided 12 Nov): a SCORM 2004 LMS starts a new, empty attempt after an
       attempt that ended normally, and the course would then write "incomplete" over a learner who has passed. Suspended, the attempt keeps
       its completed and passed status, and the learner comes back to where they left. COURSE_CFG.finishEndsAttempt = true switches Finish
       back to ending the attempt (exit normal; 2004 exitAll), for an LMS that needs it (to be confirmed on MySU, LMS-17). */
    finish: function (learnerExit, atEnd) {
      if (finished) return;
      if (viewOnly) {      // a review visit sends no tracking data, not even its time; the LMS is still asked to close the course (without it the learner was left inside the LMS frame in the MySU test)
        if (!IS12 && learnerExit) set('adl.nav.request', 'exitAll');
        finished = true; call('term', ''); return;
      }
      var ms = Date.now() - startTime, done = isDone(), end = !!atEnd && done && CFG.finishEndsAttempt === true;
      set(E.time, IS12 ? time12(ms) : time04(ms));
      set(E.exit, end ? (IS12 ? '' : 'normal') : 'suspend');
      commit();
      /* SCORM 2004, found on SCORM Cloud (run 4, 12 Nov): a session that ends with suspendAll is not rolled up, so a learner who passes and
         leaves in the same session shows as "unknown" in the LMS. Once the course is complete, the exit asks for exitAll instead; cmi.exit
         stays "suspend", so the next launch still resumes (entry resume, saved place, completed). Not complete yet: suspendAll, to keep the place. */
      if (!IS12 && learnerExit) set('adl.nav.request', done ? 'exitAll' : 'suspendAll');
      finished = true;
      call('term', '');
    }
  };
})();
