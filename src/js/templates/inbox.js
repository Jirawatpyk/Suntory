/* T04 Inbox decision (Style guide: MailList, MailPane, FeedbackPanel guide variant, StepPrompt). Chapter 3 "Approve or Pause?".
   A mail client: the requests in a narrow list, the open one in a reading pane with the two decisions under its text. After a
   decision the pane keeps the request's heading and result and shows the feedback under it. Design: the T04 proposal on the Course
   Screens Board, approved by Tao on 12 Nov 2026.

   Data:
     { id, template: 'inbox', title, hint,                     // hint: says where the feedback will come, until the first decision
       unlockNext: 'answered',
       intro:  [{ id, speaker, text }, …],                     // played once, before the first decision
       prefix: { right: { id, speaker, text }, wrong: { … } }, // the spoken verdict; also the heading of the feedback
       requests: [{
         from, time, avatar, subject, body: [paragraph, …],    // the email: on-screen text only
         quote: [paragraph, …],                                // optional: the words of the email kept above its feedback once decided; each part between “…” must be
                                                               // in the body, and [these words] are marked (the ones the feedback names)
         correct: 'pause' | 'approve',
         vo: { id, speaker, text },                            // the feedback line, word for word
         why,                                                  // optional: the reason shown, when it is only the start of the line (why + " Pause. " + check + " " + ask = vo.text); else the panel shows the whole line
         pause, check, ask,                                    // optional: the three steps under the reason (check and ask go together; pause, the words under Pause, needs both).
                                                               // Steps the line says itself (every step's words are in it) are not read out again; others (on-screen text only) are, after the line
         principles: [ … ] }] }                                // exact wording from the storyboard's principle table
   Rules: the requests are taken in order; nothing is marked until the learner decides; a decision cannot be changed. When the
   Narrator has finished a feedback, the next request is marked as ready and the learner opens it: the feedback is not taken away
   while it is being read. A decided request opens its feedback again from the list. The two decision buttons are not on the screen
   while the Narrator gives the instruction. The feedback panel holds the spoken words, so no subtitle bar is shown for it.
   The answer is saved as one letter per request: p, a or - (not decided yet). */
(function () {
  'use strict';
  var h = SF.h, unwatch = null;   // the listener of the screen drawn last, removed when the next one is drawn
  var OPEN = 'Open the next request.';
  /* The result of a decided request, as the inbox's badge and the scene's panel of results (T03) show it: "You paused · Good call". answer: 'p' or 'a'. */
  SF.inboxResult = function (sc, i, answer) {
    var ok = (answer === 'p' ? 'pause' : 'approve') === sc.requests[i].correct;
    return { ok: ok, cls: 'sf-badge--' + (ok ? 'correct' : 'incorrect'), text: 'You ' + (answer === 'p' ? 'paused' : 'approved') + ' · ' + sc.prefix[ok ? 'right' : 'wrong'].text.replace(/\.$/, '') };
  };
  SF.templates.inbox = {
    layout: 'story', ownAudio: true, mainClass: 't-main--inbox',
    check: function (sc, stop, warn, line) {
      var R = sc.requests; if (!Array.isArray(R) || !R.length) { stop('no requests'); return; }
      if (!sc.prefix || !sc.prefix.right || !sc.prefix.wrong) stop('prefix needs a right and a wrong line'); else { line(sc.prefix.right, 'prefix.right'); line(sc.prefix.wrong, 'prefix.wrong'); }
      (sc.intro || []).forEach(function (l) { line(l, 'an intro line'); });
      R.forEach(function (r, k) { var at = 'request ' + (k + 1);
        if (r.correct !== 'approve' && r.correct !== 'pause') stop(at + ': correct must be approve or pause');
        if (!r.from || !r.subject || !Array.isArray(r.body) || !r.body.length) stop(at + ': a field is empty');
        if (!r.check !== !r.ask) stop(at + ': check and ask go together'); else if (r.pause && !r.check) stop(at + ': pause needs check and ask');
        if (!r.vo || !r.vo.id || !r.vo.text) stop(at + ' needs its feedback line (vo)');
        else if (r.why && r.why !== r.vo.text && (!r.check || r.why + ' Pause. ' + r.check + ' ' + r.ask !== r.vo.text)) warn('the parts of ' + r.vo.id + ' do not add up to the line');   // a reason that is part of the line: the line is that reason, "Pause." and its two steps
        if (r.quote !== undefined) { if (!Array.isArray(r.quote) || !r.quote.length) stop(at + ': quote must be a list of paragraphs'); else r.quote.forEach(function (q) {
          if (typeof q !== 'string' || !/^[^\[\]]*(\[[^\[\]]*\][^\[\]]*)*$/.test(q)) { stop(at + ': a quote has unmatched [ ]'); return; }
          q.replace(/[\[\]]/g, '').split('…').forEach(function (part) { part = part.replace(/^[\s“”]+|[\s“”]+$/g, '');
            if (part && Array.isArray(r.body) && r.body.join(' ').indexOf(part) < 0) warn(at + ': the quote "' + part.slice(0, 40) + '" is not in the email'); }); }); } });
    },
    render: function (sc, ctx) {
      var R = sc.requests, n = R.length, ans = (ctx.answer || '').split(''), waited = false, pane = 0, ready = false;
      ans = ans.slice(0, n).map(function (a) { return a === 'a' || a === 'p' ? a : '-'; });   // anything unexpected in saved data counts as not decided
      while (ans.length < n) ans.push('-');
      if (unwatch) { unwatch(); unwatch = null; }
      function decided(i) { return ans[i] !== '-'; }
      function left() { return ans.filter(function (a) { return a === '-'; }).length; }
      function right(i) { return (ans[i] === 'p' ? 'pause' : 'approve') === R[i].correct; }
      function firstOpen() { for (var i = 0; i < n; i++) if (!decided(i)) return i; return -1; }
      function waiting() { return 'Answer all ' + n + ' requests to continue.'; }
      function badge(i, focusable) { var res = SF.inboxResult(sc, i, ans[i]); return '<span class="sf-badge ' + res.cls + '"' + (focusable ? ' tabindex="-1"' : '') + '>' + h(res.text) + '</span>'; }
      /* The three steps as [word, its words or '']; spoken = the line says every one of them, so they are not read out again */
      function steps(r) { return [['Pause', r.pause || ''], ['Check', r.check], ['Ask', r.ask]]; }
      function spoken(r) { return steps(r).every(function (s) { return SF.words.has(s[1] || s[0], r.vo.text); }); }
      /* the words of the email kept above the feedback: [marked] where they decide it (escaped first, so only the marks are markup) */
      function quote(r) { return r.quote ? '<blockquote class="t-quote">' + r.quote.map(function (q) { return '<p>' + h(q).replace(/\[/g, '<mark>').replace(/\]/g, '</mark>') + '</p>'; }).join('') + '</blockquote>' : ''; }

      ctx.main.innerHTML = '<div class="t-inbox"><section aria-labelledby="ib-t" class="t-inbox__list"><div class="t-inbox__head"><h1 id="ib-t" class="sf-h2">' + h(sc.title) + '</h1>' +
        '<span class="sf-badge sf-badge--muted" id="ib-count"></span></div><ul class="sf-maillist">' + R.map(function (r, i) { return '<li><button type="button" class="sf-mailrow" data-row="' + i + '"></button></li>'; }).join('') + '</ul></section>' +
        '<div class="sf-mailpane" id="ib-pane"><article class="sf-mail" aria-labelledby="ib-m"></article><div class="t-inbox__fb" id="ib-fb"></div><div data-subtitles></div></div></div>';
      var box = ctx.main.querySelector('.t-inbox'), rows = [].slice.call(ctx.main.querySelectorAll('.sf-mailrow')), paneEl = ctx.main.querySelector('.sf-mailpane'),
          mail = paneEl.querySelector('.sf-mail'), fb = paneEl.querySelector('.t-inbox__fb'), phone = window.matchMedia('(max-width: 767px)');
      SF.motion.index(box.querySelector('.sf-maillist'), 'li');   // MO-15: the requests arrive in turn

      /* The request that may be opened next: the first one not decided, once the feedback before it has been heard. */
      function next() { var f = firstOpen(); return ready && f > -1 && f !== pane && decided(pane) ? f : -1; }
      function drawRows() {
        var nx = next();
        rows.forEach(function (b, i) {
          var r = R[i], can = !ctx.listening && (decided(i) || i === nx || i === pane);
          b.className = 'sf-mailrow' + (i === pane ? ' is-open' : '') + (!decided(i) && i !== pane ? ' is-unread' : '') + (i === nx ? ' is-next' : '');
          b.disabled = !can || i === pane;   /* the open request's row does nothing: it is not offered as a control */ if (i === pane) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
          b.innerHTML = '<span class="sf-avatar" aria-hidden="true">' + h(r.avatar) + '</span><span class="sf-mailrow__from">' + h(r.from) + '</span><span class="sf-mailrow__time">' + (!decided(i) && i !== pane ? '<span class="sf-mailrow__dot" aria-hidden="true"></span>' : '') + h(r.time) + '</span>' +
            '<span class="sf-mailrow__subject">' + h(r.subject) + '</span>' + (decided(i) ? badge(i) : '') + (i === nx ? '<span class="sf-visually-hidden">, ready to open</span>' : !decided(i) && i !== pane ? '<span class="sf-visually-hidden">, not opened yet</span>' : '');
        });
        ctx.main.querySelector('#ib-count').textContent = left() ? left() + ' of ' + n + ' waiting' : 'All ' + n + ' answered';
      }
      function drawPane(silent) {     // silent = drawn again on a return visit: nothing new to read out
        var r = R[pane], done = decided(pane), ok = done && right(pane);
        mail.className = 'sf-mail' + (done ? ' sf-mail--done' : '');
        mail.innerHTML = '<div class="sf-mail__head"><span class="sf-avatar" aria-hidden="true">' + h(r.avatar) + '</span><span class="sf-mail__from">' + h(r.from) + '</span><span class="sf-mail__time">' + h(r.time) + '</span></div>' +
          '<h2 id="ib-m" class="sf-mail__subject" tabindex="-1">' + h(r.subject) + '</h2>' + (done ? badge(pane, true) + quote(r) :
          '<div class="sf-mail__body">' + r.body.map(function (p) { return '<p>' + h(p) + '</p>'; }).join('') + '</div>' +
          '<div class="sf-mail__actions"><button type="button" class="sf-btn sf-btn--secondary" data-choice="a">Approve</button><button type="button" class="sf-btn sf-btn--secondary" data-choice="p">Pause and check</button></div>');
        ctx.main.classList.toggle('sf-main--worded', done);   // the panel carries the spoken words: no subtitle bar for the feedback
        if (!done) { fb.innerHTML = sc.hint && left() === n ? '<div class="t-inbox__hint">' + SF.icon('info') + '<p>' + h(sc.hint) + '</p></div>' : ''; }
        else {
          fb.innerHTML = '<div class="sf-feedback sf-feedback--guide sf-feedback--' + (ok ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(ok ? 'check' : 'x') + ' ' + h(sc.prefix[ok ? 'right' : 'wrong'].text) + '</div>' +
            '<p class="sf-feedback__body">' + h(r.why || r.vo.text) + '</p>' + (r.check ? '<ol class="sf-prompt" aria-label="What to do">' + steps(r).map(function (s) {
              return '<li><span class="sf-prompt__word">' + s[0] + '</span>' + (s[1] ? '<span class="sf-prompt__text">' + h(s[1]) + '</span>' : '') + '</li>'; }).join('') + '</ol>' : '') +
            '<div class="sf-feedback__principles"><b>Principles:</b><ul>' + r.principles.map(function (p) { return '<li>' + h(p) + '</li>'; }).join('') + '</ul></div></div>';
          /* Read out through the course's one fixed live region: the pane moves in the page on a phone, and a moved live region is not reliably announced. */
          /* Steps the line does not say itself are on-screen text only: a screen reader gets them here, after the line. */
          if (!silent) SF.chrome.announce(sc.prefix[ok ? 'right' : 'wrong'].text + ' ' + r.vo.text + (r.check && !spoken(r) ? ' ' + steps(r).map(function (s) { return s[1] || s[0] + '.'; }).join(' ') : '') + ' Principles: ' + r.principles.join(', ') + '.');
        }
        place(); buttons();
      }
      /* While the Narrator gives the instruction the two decisions are not there (as the votes in T11): a button that cannot be pressed
         reads as a broken screen. When they arrive, the line under them moves down to make room. */
      function buttons() {
        var acts = mail.querySelector('.sf-mail__actions'); if (!acts) { waited = false; return; }
        acts.classList.toggle('is-waiting', ctx.listening); if (!ctx.listening && waited) acts.classList.add('is-arriving');
        [].forEach.call(acts.children, function (b) { if (ctx.listening) { b.setAttribute('aria-disabled', 'true'); b.tabIndex = -1; } else { b.removeAttribute('aria-disabled'); b.removeAttribute('tabindex'); } });
        waited = ctx.listening;
      }
      function place() {     // phone: the pane sits under its request in the list; wider screens: in the right-hand column
        var li = rows[pane].parentNode;
        if (phone.matches) { if (li.nextSibling !== paneEl && paneEl.parentNode !== li) li.appendChild(paneEl); } else if (paneEl.parentNode !== box) box.appendChild(paneEl);
      }
      function settle(quiet) {     // the Narrator has finished (or there is nothing to wait for); quiet = do not announce "You can continue." over the feedback just read out
        var was = quiet === false; ready = true; drawRows(); buttons();   // false = the learner has just listened to the end
        if (!left()) { ctx.done(quiet === true); return; }
        var nx = next();
        if (nx > -1) {     // the feedback has been heard: the next request can be opened
          ctx.status(OPEN);
          if (was) { SF.chrome.announce(OPEN); if (paneEl.contains(document.activeElement) || document.activeElement === document.body) { var q = rows[nx].getBoundingClientRect(), rm = SF.chrome.room(); if (q.top >= rm.top - 12 && q.bottom <= rm.bottom + 12) rows[nx].focus({ preventScroll: true }); } }   // only when it is in view: focus is never put below the fold, and the page is not moved under a learner who is still reading (the footer and the announcement say what is next)
        } else ctx.status(waiting());   // why Next is locked; the count is in the badge above the list
      }
      function speak(lines, wait) {
        ctx.listen(lines, wait, settle, { before: function () { drawRows(); buttons(); } });
      }
      function decide(choice) {
        var i = pane; if (ctx.listening || decided(i)) return;
        ans[i] = choice; ctx.answer = ans.join(''); ready = false;
        drawPane();
        speak([sc.prefix[right(i) ? 'right' : 'wrong'], R[i].vo], 'Listen to the feedback, then continue.');
        var res = mail.querySelector('.sf-badge'); if (res) res.focus({ preventScroll: true });
        SF.chrome.show(res || fb, fb);   // the result that has focus stays in view above its feedback
      }
      function open(i) {     // the learner opens a request from the list
        if (ctx.listening || i === pane || !(decided(i) || i === next())) return;
        SF.audio.stop(); SF.chrome.subtitle(null);
        pane = i; drawPane(true); drawRows();
        if (decided(i)) { SF.chrome.announce(sc.prefix[right(i) ? 'right' : 'wrong'].text + ' ' + R[i].vo.text); ctx.say([R[i].vo], null); ctx.status(next() > -1 ? OPEN : left() ? waiting() : ''); }   // its feedback again, with its line
        else ctx.status(waiting());
        var t = mail.querySelector('#ib-m'); if (t) t.focus({ preventScroll: true });
        if (phone.matches) SF.chrome.show(rows[i], mail);
      }
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
        if (b.hasAttribute('data-choice')) decide(b.getAttribute('data-choice'));
        else if (b.hasAttribute('data-row')) open(+b.getAttribute('data-row'));
      });
      if (phone.addEventListener) { phone.addEventListener('change', place); unwatch = function () { phone.removeEventListener('change', place); }; }

      if (!left() && !ctx.seen) {     // left during the last feedback: it has not been heard to the end, so it plays again before Next opens
        pane = n - 1; drawPane(); speak([sc.prefix[right(pane) ? 'right' : 'wrong'], R[pane].vo], 'Listen to the feedback, then continue.');
      }
      else if (!left()) { pane = n - 1; drawPane(true); settle(true); }                       // everything was answered on an earlier visit
      else if (left() === n && sc.intro && sc.intro.length) { pane = 0; drawPane(true); speak(sc.intro, 'Listen, then choose.'); }
      else { pane = firstOpen(); drawPane(true); settle(); }                                 // came back part-way: the next request is open
    }
  };
})();
