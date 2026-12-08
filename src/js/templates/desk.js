/* T04 DeskInbox (board "Chapter 3 redesign", approved 6 Dec 2026; rules IB-01 to IB-10, DK-05 to DK-11). Chapter 3's one interactive
   moment, c3-inbox: "Approve or Pause and check?" for three requests, at your desk.
   - The room: your desk in three depths (SF.surface), behind the inbox window. On the first visit three notifications pop out of the
     laptop's screen, and at `dolly` the room pushes towards the laptop while the window grows out of its screen (DK-05).
   - The window: its bar (the count, a morning timeline with a point at each request's time and a clock at the open one's: decoration,
     hidden from screen readers, DK-06), the requests in a list (MailList), the open one (MailPane) and the note where the feedback comes.
   - A decision: the stamp lands with the storyboard's result ("You paused · Good call"), the email's deciding words (`marks`) are marked
     word by word, and after a beat (BEAT) the note: the spoken verdict, the line, Pause → Check → Ask lit as they are said, the principles
     last (DK-07, DK-08).
   Data:
     { id, template: 'desk', title, hint,                     // hint: says where the feedback will come, until the first decision
       unlockNext: 'answered', room: { bg, size, layers, screen: [x, y, w, h], crop, zoom },   // screen: the laptop's, in picture pixels
       intro:  [{ id, speaker, text }],                       // played once, before the first decision (C3-02)
       dolly,                                                 // the intro's phrase at which the window grows out of the laptop
       prefix: { right: { id, speaker, text }, wrong: { … } }, // the spoken verdict; also the note's first line
       requests: [{
         from, time, avatar, subject, body: [paragraph, …],    // the email: on-screen text only; time 'hh:mm' (the timeline and the clock)
         forward: { by, text },                                // optional: a forwarding note under the email
         attach: { img, label },                               // optional: an attachment's thumbnail (its words: the email's own)
         marks: [phrase, …],                                   // the words that decide it, each in the body or the forwarding note, marked once decided
         correct: 'pause' | 'approve',
         vo: { id, speaker, text },                            // the feedback line, word for word
         why,                                                  // optional: the reason shown, when it is only the start of the line (why + " Pause. " + check + " " + ask = vo.text)
         pause, check, ask,                                    // optional: the steps' words (check and ask go together; pause needs both). Steps the line says
                                                               // itself are lit as it says them; others (on-screen text only) in turn through the line, and read out after it
         principles: [ … ] }] }                                // exact wording from the storyboard's principle table
   Rules: the requests are taken in order; nothing is marked until the learner decides; a decision cannot be changed. When the Narrator
   has finished a feedback, the next request is marked as ready and the learner opens it. A decided request opens its feedback again from
   the list. The two decision buttons are not on the screen while the Narrator gives the instruction. The note holds the spoken words, so
   no subtitle bar is shown for it. The answer is saved as one letter per request: p, a or - (not decided yet). */
(function () {
  'use strict';
  var h = SF.h, st = SF.words.startOf;
  var unwatch = null;   // the window listener of the desk drawn last, removed when the next one is drawn
  var OPEN = 'Open the next request.';
  /* the beat between the stamp and the note: the learner sees the tell in the email before hearing whether the call was right (DK-07).
     None in the tests' fast mode; with reduced motion it stays (it is a pause, not a motion). */
  var BEAT = /[?&]fast=1/.test(location.search) ? 0 : 1300;
  function ico(name, cls) { return SF.icon(name, cls || 'sf-icon'); }

  /* The pure parts, also used by c3-key (routine.js) and the unit tests (unit/desk.test.mjs). */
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
        var words = e.split(' ').map(function (w) { return '<span class="t-mk__w" style="--w:' + (i++) + '">' + w + '</span>'; }).join(' ');
        out = out.slice(0, at) + '<mark class="t-mk">' + words + '</mark>' + out.slice(at + e.length);
      });
      return out;
    }
  };
  SF.inboxResult = SF.desk.result;

  SF.templates.desk = {
    layout: 'story', ownAudio: true, mainClass: 't-main--desk',
    check: function (sc, stop, warn, line) {
      var R = sc.requests; if (!Array.isArray(R) || !R.length) { stop('no requests'); return; }
      var rm = sc.room;
      if (!rm || !rm.bg || !rm.layers || !Array.isArray(rm.screen) || rm.screen.length !== 4) stop('room needs its picture, layers and the laptop’s screen');
      if (!sc.prefix || !sc.prefix.right || !sc.prefix.wrong) stop('prefix needs a right and a wrong line'); else { line(sc.prefix.right, 'prefix.right'); line(sc.prefix.wrong, 'prefix.wrong'); }
      (sc.intro || []).forEach(function (l) { line(l, 'an intro line'); });
      if (sc.dolly && !(sc.intro && sc.intro[0] && SF.words.has(sc.dolly, sc.intro[0].text))) warn('dolly is not words of the intro: ' + sc.dolly);
      R.forEach(function (r, k) { var at = 'request ' + (k + 1);
        if (r.correct !== 'approve' && r.correct !== 'pause') stop(at + ': correct must be approve or pause');
        if (!r.from || !r.subject || !Array.isArray(r.body) || !r.body.length) stop(at + ': a field is empty');
        if (isNaN(SF.desk.mins(r.time))) stop(at + ': time must be hh:mm');
        if (!r.check !== !r.ask) stop(at + ': check and ask go together'); else if (r.pause && !r.check) stop(at + ': pause needs check and ask');
        if (!Array.isArray(r.principles) || !r.principles.length) stop(at + ': principles');
        if (!r.vo || !r.vo.id || !r.vo.text) stop(at + ' needs its feedback line (vo)');
        else if (r.why && r.why !== r.vo.text && (!r.check || r.why + ' Pause. ' + r.check + ' ' + r.ask !== r.vo.text)) warn('the parts of ' + r.vo.id + ' do not add up to the line');
        if (k && SF.desk.mins(r.time) <= SF.desk.mins(R[k - 1].time)) warn(at + ': the requests come in the morning’s order');
        var text = (r.body || []).join(' ') + ' ' + (r.forward ? r.forward.text : '');
        if (r.marks !== undefined && !Array.isArray(r.marks)) stop(at + ': marks must be a list of phrases');
        (r.marks || []).forEach(function (m) { if (typeof m !== 'string' || text.indexOf(m) < 0) warn(at + ': the mark "' + String(m).slice(0, 40) + '" is not in the email'); });   // DK-09
        if (r.attach && !r.attach.img) warn(at + ': the attachment has no picture');
      });
    },
    render: function (sc, ctx) {
      var R = sc.requests, n = R.length, ans = SF.desk.answers(ctx.answer, n), waited = false, pane = 0, ready = false, rm = sc.room;
      function decided(i) { return ans[i] !== '-'; }
      function left() { return ans.filter(function (a) { return a === '-'; }).length; }
      function right(i) { return (ans[i] === 'p' ? 'pause' : 'approve') === R[i].correct; }
      function firstOpen() { for (var i = 0; i < n; i++) if (!decided(i)) return i; return -1; }
      function waiting() { return 'Answer all ' + n + ' requests to continue.'; }
      /* the three steps as [word, its words or '', icon]; spoken = the line says every one of them, so they are not read out again */
      function steps(r) { return [['Pause', r.pause || '', 'hand'], ['Check', r.check, 'search'], ['Ask', r.ask, 'message-circle']]; }
      function spoken(r) { return steps(r).every(function (s) { return SF.words.has(s[1] || s[0], r.vo.text); }); }
      /* the morning on the timeline: whole hours round the requests' times */
      var t0 = SF.desk.mins(R[0].time), t1 = SF.desk.mins(R[n - 1].time), from = Math.floor(t0 / 60) * 60, to = Math.ceil((t1 + 1) / 60) * 60;
      function pos(t) { return (SF.desk.at(t, from, to) * 100).toFixed(1) + '%'; }
      var room = { size: rm.size, layers: rm.layers, bg: rm.bg, crop: rm.crop, zoom: rm.zoom };
      /* the three notifications that pop out of the laptop's screen, in the picture's own pixels, on its near depth (so they move with the
         laptop): the sender as a notification names them (the part before ' · '), the full line is in the inbox */
      var S = rm.screen, pops = '<div class="t-pix t-desk__pops"><div class="t-desk__screen" style="left:' + S[0] + 'px;top:' + S[1] + 'px;width:' + S[2] + 'px;height:' + S[3] + 'px">' +
        R.map(function (r, k) { return '<div class="t-desk__pop" style="--k:' + k + '"><b>' + h(r.avatar) + '</b><span>' + h(r.from.split(' · ')[0]) + '</span><i>' + h(r.time) + '</i></div>'; }).join('') + '</div></div>';
      ctx.main.innerHTML = '<div class="t-desk__room" aria-hidden="true">' + SF.surface.plate(room) + '<div class="t-desk__veil"></div></div>' +
        '<div class="t-desk" data-subtitles><section class="t-win" aria-labelledby="ib-t"><div class="t-win__bar"><span class="t-win__dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<h1 id="ib-t" class="t-win__title">' + ico('mail') + h(sc.title) + '</h1><span class="sf-badge sf-badge--muted" id="ib-count"></span>' +
        '<div class="t-win__day" aria-hidden="true"><span class="t-win__track"><i class="t-win__fill"></i>' + R.map(function (r, k) { return '<b class="t-win__tick" data-tick="' + k + '" style="left:' + pos(r.time) + '"></b>'; }).join('') + '</span></div>' +
        '<span class="t-clock" aria-hidden="true">' + ico('clock') + '<span class="t-clock__now"></span></span></div>' +
        '<div class="t-win__body"><ul class="sf-maillist t-win__list">' + R.map(function (r, i) { return '<li><button type="button" class="sf-mailrow" data-row="' + i + '"></button></li>'; }).join('') + '</ul>' +
        '<div class="t-win__pane"><article class="sf-mail t-win__mail" aria-labelledby="ib-m"></article></div>' +
        '<aside class="t-pad" aria-label="Feedback"><div class="t-pad__in"></div></aside></div></section></div>';
      var roomEl = ctx.main.querySelector('.t-desk__room'), win = ctx.main.querySelector('.t-win'),
          rows = [].slice.call(win.querySelectorAll('.sf-mailrow')), mail = win.querySelector('.t-win__mail'), pad = win.querySelector('.t-pad'), note = pad.querySelector('.t-pad__in'),
          clock = win.querySelector('.t-clock__now'), count = win.querySelector('#ib-count');
      roomEl.querySelector('.t-layer--near').insertAdjacentHTML('beforeend', pops);
      SF.surface.fit(roomEl);
      SF.motion.index(win.querySelector('.t-win__list'), 'li');

      /* the note scrolls inside itself where the window is short (1280 x 620, larger text): it is then a region the keyboard can reach and
         scroll (DK-11, WCAG 2.1.1); otherwise it is not a stop of its own */
      function fitPad() { if (pad.scrollHeight > pad.clientHeight + 1) pad.tabIndex = 0; else pad.removeAttribute('tabindex'); }
      if (unwatch) unwatch();
      /* the count keeps the width of its longest words ("All 3 answered"), so the day's line beside it never moves when they change (it
         moved 9 px at the last answer: Chapter 3 check, 7 Dec 2026); measured at every draw and when the window changes. A phone reads it only. */
      function label(k) { return k ? k + ' of ' + n + ' waiting' : 'All ' + n + ' answered'; }
      function fitCount() {
        var now = count.textContent, w = 0; count.style.minWidth = '';
        if (getComputedStyle(count).position === 'absolute') return;
        for (var k = 0; k <= n; k++) { count.textContent = label(k); w = Math.max(w, count.getBoundingClientRect().width); }
        count.textContent = now; count.style.minWidth = Math.ceil(w) + 'px';
      }
      var unfit = function () { if (win.isConnected) { fitPad(); fitCount(); } };
      window.addEventListener('resize', unfit); unwatch = function () { window.removeEventListener('resize', unfit); unwatch = null; };

      /* ---- the dolly: the room pushes towards the laptop and the window grows out of its screen (once, on the first visit; DK-05) ---- */
      var inside = false;
      function settleIn() { inside = true; ctx.main.classList.add('is-in'); }
      function dolly() {
        if (inside) return;
        if (!SF.motion.on() || !win.animate) { settleIn(); return; }
        var scr = roomEl.querySelector('.t-desk__screen').getBoundingClientRect(), wr = win.getBoundingClientRect(), mr = ctx.main.getBoundingClientRect();
        var sx = scr.width / wr.width, sy = scr.height / wr.height, dx = scr.left - wr.left, dy = scr.top - wr.top;
        var ox = ((scr.left + scr.width / 2 - mr.left) / mr.width * 100).toFixed(1) + '% ', oy = ((scr.top + scr.height / 2 - mr.top) / mr.height * 100).toFixed(1) + '%';
        var D = SF.motion.ms('--sf-dur-story') + 250, E = SF.motion.token('--sf-ease-in-out');
        settleIn(); ctx.main.classList.add('is-dolly');   // the requests rise in turn only as the window grows (MO-15), not on a later or part-way visit
        roomEl.style.transformOrigin = ox + oy;
        /* Web Animations, so Pause holds them with the rest of the screen (SF.motion.hold) */
        roomEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }], { duration: D + 300, easing: E, fill: 'backwards' });
        roomEl.querySelector('.t-desk__veil').animate([{ opacity: 0 }, { opacity: 1 }], { duration: D + 300, easing: E, fill: 'backwards' });
        win.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: 0.95 }, { transform: 'none', opacity: 1 }], { duration: D, easing: E, fill: 'backwards' });
        win.querySelector('.t-win__body').animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: D + 200, easing: 'linear', fill: 'backwards' });
      }

      function drawClock(i, roll) {
        clock.innerHTML = '<span class="t-clock__t">' + R[i].time.split('').map(function (c, k) { return '<span' + (/[0-9]/.test(c) ? ' class="t-clock__d"' : '') + ' style="--c:' + k + '">' + h(c) + '</span>'; }).join('') + '</span>';   // each digit rolls in turn
        if (roll) SF.motion.cue(clock, 'is-rolling');
        [].forEach.call(win.querySelectorAll('.t-win__tick'), function (t, k) { t.classList.toggle('is-done', decided(k)); t.classList.toggle('is-off', decided(k) && !right(k)); t.classList.toggle('is-now', k === i); });
        win.querySelector('.t-win__fill').style.transform = 'scaleX(' + SF.desk.at(R[i].time, from, to) + ')';
      }
      /* the request that may be opened next: the first one not decided, once the feedback before it has been heard */
      function next() { var f = firstOpen(); return ready && f > -1 && f !== pane && decided(pane) ? f : -1; }
      function stampHTML(i, focusable) {
        var res = SF.desk.result(sc, i, ans[i]), parts = res.text.split(' · ');
        return '<span class="t-stamp ' + (res.ok ? 'is-ok' : 'is-off') + '"' + (focusable ? ' tabindex="-1"' : '') + '><span class="t-stamp__a">' + h(parts[0]) + '</span><span class="sf-visually-hidden"> · </span><span class="t-stamp__b">' + h(parts[1]) + '</span></span>';
      }
      /* a change that makes boxes taller or shorter (a decision, the buttons arriving, the note, opening a request): each box's room eases from
         the height it had, so what lies under it moves with it rather than jumping (Style guide 2.18.1, "Nothing jumps"; MO-15). On a desktop
         the window's panes keep their size, so there is nothing to ease; on a tablet and a phone the note under the email moves with it. */
      function eased(boxes, change, then, o) {
        var was = boxes.map(function (b) { return b && b.isConnected ? b.getBoundingClientRect().height : null; });
        change();
        var runs = boxes.map(function (b, k) { return b ? SF.motion.room(b, was[k], o) : null; }).filter(Boolean);
        /* then: what is brought into view is measured once the rooms have their new heights (Pause holds them, so it waits too) */
        if (!then) return;
        if (!runs.length) { then(); return; }
        Promise.all(runs.map(function (r) { return r.finished.catch(function () {}); })).then(function () { if (ctx.isCurrent() && win.isConnected) then(); });
      }
      function drawRows() {
        var nx = next();
        rows.forEach(function (b, i) {
          var r = R[i], can = !ctx.listening && (decided(i) || i === nx || i === pane), res = decided(i) ? SF.desk.result(sc, i, ans[i]) : null;
          b.className = 'sf-mailrow' + (i === pane ? ' is-open' : '') + (!decided(i) && i !== pane ? ' is-unread' : '') + (i === nx ? ' is-next' : '');
          b.disabled = !can || i === pane;   // the open request's row does nothing: it is not offered as a control
          if (i === pane) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
          b.innerHTML = '<span class="sf-avatar" aria-hidden="true">' + h(r.avatar) + '</span><span class="sf-mailrow__from">' + h(r.from) + '</span><span class="sf-mailrow__time">' + (!decided(i) && i !== pane ? '<span class="sf-mailrow__dot" aria-hidden="true"></span>' : '') + h(r.time) + '</span>' +
            '<span class="sf-mailrow__subject">' + h(r.subject) + '</span>' +
            (res ? '<span class="t-tabmark ' + (res.ok ? 'is-ok' : 'is-off') + '" aria-hidden="true">' + ico(res.ok ? 'check' : 'rotate-ccw') + '</span><span class="sf-badge ' + res.cls + '">' + ico(res.ok ? 'check' : 'rotate-ccw', 'sf-icon sf-icon--sm') + h(res.text) + '</span>' : '') +
            (i === nx ? '<span class="sf-visually-hidden">, ready to open</span>' : !decided(i) && i !== pane ? '<span class="sf-visually-hidden">, not opened yet</span>' : '');
        });
        fitCount();   // at every draw: the font, or a reader's own text spacing, may have changed since
        count.textContent = label(left());
        count.setAttribute('data-left', left());
      }
      function drawMail(fresh) {
        var r = R[pane], done = decided(pane);
        mail.className = 'sf-mail t-win__mail' + (done ? ' is-done' : '') + (done && fresh ? ' is-sweep' : '');
        mail.innerHTML = '<div class="sf-mail__head"><span class="sf-avatar" aria-hidden="true">' + h(r.avatar) + '</span><span class="sf-mail__from">' + h(r.from) + '</span><span class="sf-mail__time">' + h(r.time) + '</span></div>' +
          '<h2 id="ib-m" class="sf-mail__subject" tabindex="-1">' + h(r.subject) + '</h2>' +
          '<div class="sf-mail__body">' + r.body.map(function (p) { return '<p>' + SF.desk.marked(p, done ? r.marks : null) + '</p>'; }).join('') +
          (r.attach ? '<figure class="t-att"><img src="' + h(SF.asset(r.attach.img)) + '" alt=""><figcaption>' + ico('paperclip', 'sf-icon sf-icon--sm') + h(r.attach.label) + '</figcaption></figure>' : '') +
          (r.forward ? '<div class="t-fwd"><span class="t-fwd__by">' + ico('arrow-right', 'sf-icon sf-icon--sm') + h(r.forward.by) + '</span><p>' + SF.desk.marked(r.forward.text, done ? r.marks : null) + '</p></div>' : '') + '</div>' +
          (done ? '<div class="t-win__stamp' + (fresh ? ' is-fresh' : '') + '">' + stampHTML(pane, true) + '</div>'
                : '<div class="sf-mail__actions"><button type="button" class="sf-btn sf-btn--secondary" data-choice="a">Approve</button><button type="button" class="sf-btn sf-btn--secondary" data-choice="p">Pause and check</button></div>');
        buttons();
      }
      /* the note: the verdict, the line (or the reason), Pause → Check → Ask as a track lit with the line, the principles stuck on (DK-08) */
      function drawNote(fresh) {
        var r = R[pane], done = decided(pane);
        ctx.main.classList.toggle('sf-main--worded', done);   // the note carries the spoken words: no subtitle bar for the feedback
        if (!done) {     /* before a decision: where the feedback will come, and the frame it will use (Pause → Check → Ask), quiet */
          pad.className = 't-pad is-empty';
          note.innerHTML = (left() === n && sc.hint ? '<p class="t-pad__hint">' + ico('square-pen') + '<span>' + h(sc.hint) + '</span></p>' : '') +
            '<ol class="t-steps t-steps--rail" aria-hidden="true">' + steps(r).map(function (s) { return '<li class="t-steps__step"><span class="t-steps__dot">' + ico(s[2]) + '</span></li>'; }).join('') + '</ol>';
          fitPad(); return;
        }
        var ok = right(pane);
        pad.className = 't-pad ' + (ok ? 'is-ok' : 'is-off') + (fresh ? ' is-fresh' : '');
        note.innerHTML = '<p class="t-pad__verdict"><span class="t-pad__mark" aria-hidden="true">' + ico(ok ? 'check' : 'rotate-ccw') + '</span><span>' + h(sc.prefix[ok ? 'right' : 'wrong'].text) + '</span></p>' +
          '<p class="t-pad__body">' + h(r.why || r.vo.text) + '</p>' +
          (r.check ? '<ol class="t-steps" aria-label="What to do">' + steps(r).map(function (s, k) {
            return '<li class="t-steps__step" data-step="' + k + '"><span class="t-steps__dot" aria-hidden="true">' + ico(s[2]) + '</span><span class="t-steps__word">' + s[0] + '</span>' + (s[1] ? '<span class="t-steps__text">' + h(s[1]) + '</span>' : '') + '</li>'; }).join('') + '</ol>' : '') +
          '<div class="t-pad__pr"><b>Principles:</b><ul>' + r.principles.map(function (p, k) { return '<li style="--k:' + k + '">' + h(p) + '</li>'; }).join('') + '</ul></div>';
        if (!fresh) { [].forEach.call(note.querySelectorAll('.t-steps__step'), function (s) { s.classList.add('is-on'); }); note.querySelector('.t-pad__pr').classList.add('is-on'); }
        pad.scrollTop = 0; fitPad();
      }
      /* the steps light as the Narrator says them; steps the line does not say (request A) come in turn through the line; the principles last */
      function stepFollow(r) {
        var list = steps(r), say = spoken(r), els = [].slice.call(note.querySelectorAll('.t-steps__step')), pr = note.querySelector('.t-pad__pr');
        var starts = list.map(function (s, k) { var p = say ? st(s[1] || s[0], r.vo.text) : -1; return p > -1 ? p : 0.15 + k * 0.3; });
        var prAt = Math.min(0.98, Math.max(0.8, Math.max.apply(null, starts) + 0.04));   // near the line's end, and after the last step
        return function (f) { els.forEach(function (el, k) { el.classList.toggle('is-on', f >= starts[k]); }); if (pr && f >= prAt) pr.classList.add('is-on'); };
      }
      /* While the Narrator gives the instruction the two decisions are not there: a button that cannot be pressed reads as broken (IB-01) */
      function buttons() {
        var acts = mail.querySelector('.sf-mail__actions'); if (!acts) { waited = false; return; }
        var arrive = !ctx.listening && waited, h0 = arrive ? mail.getBoundingClientRect().height : null;
        acts.classList.toggle('is-waiting', ctx.listening); if (arrive) { acts.classList.add('is-arriving'); SF.motion.room(mail, h0, { visible: true }); }   // visible: the buttons rise into place uncut (ui review, 6 Dec 2026)
        [].forEach.call(acts.children, function (b) { if (ctx.listening) { b.setAttribute('aria-disabled', 'true'); b.tabIndex = -1; } else { b.removeAttribute('aria-disabled'); b.removeAttribute('tabindex'); } });
        waited = ctx.listening;
      }
      function settle(quiet) {     // the Narrator has finished (or there is nothing to wait for); quiet = do not announce "You can continue."
        var was = quiet === false; ready = true; if (!inside) settleIn(); drawRows(); buttons();   // the window is in once the instruction has been heard, whatever its cue did
        if (!left()) { ctx.done(quiet === true); return; }
        var nx = next();
        if (nx > -1) {     // the feedback has been heard: the next request can be opened
          ctx.status(OPEN);
          if (was) { SF.chrome.announce(OPEN); if (win.querySelector('.t-win__pane').contains(document.activeElement) || pad.contains(document.activeElement) || document.activeElement === document.body) { var q = rows[nx].getBoundingClientRect(), rr = SF.chrome.room(); if (q.top >= rr.top - 12 && q.bottom <= rr.bottom + 12) rows[nx].focus({ preventScroll: true }); } }   // only when in view: focus is never put below the fold (LY-12)
        } else ctx.status(waiting());
      }
      function speak(lines, wait, o) { ctx.listen(lines, wait, settle, Object.assign({ before: function () { drawRows(); buttons(); } }, o || {})); }
      function playFeedback(i) {
        var follow = stepFollow(R[i]);
        speak([sc.prefix[right(i) ? 'right' : 'wrong'], R[i].vo], 'Listen to the feedback, then continue.', { onProgress: function (l, k, f) { if (k === 1) follow(f); } });
        if (!ctx.listening) follow(1);
      }
      function announce(i) {     // read out through the course's one live region; steps the line does not say are on-screen only, so they come after it
        var r = R[i], ok = right(i);
        SF.chrome.announce(sc.prefix[ok ? 'right' : 'wrong'].text + ' ' + r.vo.text + (r.check && !spoken(r) ? ' ' + steps(r).map(function (s) { return s[1] || s[0] + '.'; }).join(' ') : '') + ' Principles: ' + r.principles.join(', ') + '.');
      }
      function decide(choice) {
        var i = pane; if (ctx.listening || decided(i)) return;
        ans[i] = choice; ctx.answer = ans.join(''); ready = false; ctx.listening = true;   // nothing else can be pressed during the beat
        SF.audio.stop();
        eased([mail].concat(rows), function () { drawMail(true); drawRows(); }, null, { visible: true }); drawClock(i);   // visible: the stamp, which takes focus, is never cut while the email's room eases
        ctx.status('Listen to the feedback, then continue.'); SF.chrome.syncPause();
        var res = mail.querySelector('.t-stamp'); if (res) res.focus({ preventScroll: true });
        SF.chrome.show(res || mail, mail);   // at once: the stamp is seen as it lands
        /* the verdict sound as the stamp lands (AU-31): at 55% of its arrival (course.css t-stamp), read from the stamp once it is drawn so it
           follows the CSS (no animation with motion off: at once), placed early by the sound's own lead. Leaving first means no sound; Help
           opened in the beat is handled in ring() below (Pause is not available in the beat, AU-07). */
        var ok = right(i), an = res && res.getAnimations ? res.getAnimations()[0] : null, land = an ? Math.round(an.effect.getComputedTiming().duration * 0.55) : 0;
        var waited = false, ring = function () { if (!ctx.isCurrent() || !win.isConnected) return; if (SF.motion.held) { waited = true; setTimeout(ring, 50); return; }
          /* after a hold (Help opened in the beat; Pause is not available then): a stamp that landed behind the dialog has had its moment,
             so no sound comes later on its own (AU-32); one still arriving is waited for, so the sound still lands with it */
          if (waited && an && an.playState === 'finished') return;
          var left = an && an.playState === 'running' ? land - an.currentTime - SF.sound.lead : 0;
          if (left > 20) { setTimeout(ring, left); return; } SF.sound.verdict(ok); };
        if (land) setTimeout(ring, Math.max(0, land - SF.sound.lead)); else ring();
        function after() {
          if (!ctx.isCurrent() || !win.isConnected) return;
          if (SF.motion.held) { setTimeout(after, 200); return; }   // Pause holds the beat too
          eased([pad], function () { drawNote(true); }, function () { SF.chrome.show(res || pad, pad); }); announce(i); playFeedback(i);
        }
        if (BEAT) setTimeout(after, BEAT); else after();
      }
      function open(i) {     // the learner opens a request from the list
        if (ctx.listening || i === pane || !(decided(i) || i === next())) return;
        SF.audio.stop(); SF.chrome.subtitle(null);
        pane = i; eased([mail, pad].concat(rows), function () { drawMail(false); drawNote(false); drawRows(); }, function () { SF.chrome.show(mail, mail); }); drawClock(i, true);
        if (decided(i)) { announce(i); ctx.say([R[i].vo], null); ctx.status(next() > -1 ? OPEN : left() ? waiting() : ''); }   // its feedback again, with its line
        else ctx.status(waiting());
        var t = mail.querySelector('#ib-m'); if (t) t.focus({ preventScroll: true });
      }
      win.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
        if (b.hasAttribute('data-choice')) decide(b.getAttribute('data-choice'));
        else if (b.hasAttribute('data-row')) open(+b.getAttribute('data-row'));
      });

      if (left() === n && sc.intro && sc.intro.length) {     // nothing decided yet: the instruction; on the first visit the notifications, then the dolly at "For each one"
        pane = 0; drawMail(false); drawNote(false); drawClock(0);
        if (SF.motion.on() && !ctx.seen) ctx.main.classList.add('is-pops'); else settleIn();
        var dAt = Math.max(0, st(sc.dolly, sc.intro[0].text));
        speak(sc.intro, 'Listen, then choose.', { onProgress: function (_l, _i, f) { if (f >= dAt) dolly(); } });
      } else {
        settleIn();
        if (!left() && !ctx.seen) { pane = n - 1; drawMail(false); drawNote(true); drawClock(pane); playFeedback(pane); }   // left during the last feedback: it plays again before Next opens
        else if (!left()) { pane = n - 1; drawMail(false); drawNote(false); drawClock(pane); settle(true); }                  // everything was answered on an earlier visit
        else { pane = firstOpen(); drawMail(false); drawNote(false); drawClock(pane); settle(); }                             // came back part-way: the next request is open
      }
    }
  };
})();
