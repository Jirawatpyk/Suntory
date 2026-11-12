/* T04 Inbox decision (Style guide: InboxItem, FeedbackPanel, StepPrompt). Chapter 3 "Approve or Pause?".
   An inbox of requests; for each one the learner chooses Approve or Pause and check, then hears and reads the feedback.

   Data:
     { id, template: 'inbox', title, hint,                     // hint: says what the right-hand column is for, until the first feedback fills it
       unlockNext: 'answered',
       intro:  [{ id, speaker, text }, …],                     // played once, before the first decision
       prefix: { right: { id, speaker, text }, wrong: { … } }, // the spoken verdict; also the heading of the feedback
       requests: [{
         from, time, avatar, subject, body: [paragraph, …],    // the email: on-screen text only
         correct: 'pause' | 'approve',
         vo: { id, speaker, text },                            // the feedback line, word for word
         why, check, ask,                                      // the same line in three parts: why + " Pause. " + check + " " + ask must equal vo.text
         principles: [ … ] }] }                                // exact wording from the storyboard's principle table
   Rules: the requests are taken in order, one open at a time (three open emails do not fit a 720-high window); nothing is marked until
   the learner decides; a decision cannot be changed; the next request opens when the Narrator has finished the feedback (at once on a
   later visit). The answer is saved as one letter per request: p, a or - (not decided yet). */
(function () {
  'use strict';
  var h = SF.h, unwatch = null;   // the listener of the screen drawn last, removed when the next one is drawn
  SF.templates.inbox = {
    layout: 'story', ownAudio: true, mainClass: 't-main--inbox',
    render: function (sc, ctx) {
      var R = sc.requests, n = R.length, ans = (ctx.answer || '').split(''), locked = false, waited = false, shown = -1, current = -1;
      ans = ans.slice(0, n).map(function (a) { return a === 'a' || a === 'p' ? a : '-'; });   // anything unexpected in saved data counts as not decided
      while (ans.length < n) ans.push('-');
      if (unwatch) { unwatch(); unwatch = null; }
      R.forEach(function (r) { if (r.why + ' Pause. ' + r.check + ' ' + r.ask !== r.vo.text) console.error('Inbox ' + sc.id + ': the parts of ' + r.vo.id + ' do not add up to the line'); });
      function decided(i) { return ans[i] !== '-'; }
      function left() { return ans.filter(function (a) { return a === '-'; }).length; }
      function right(i) { return (ans[i] === 'p' ? 'pause' : 'approve') === R[i].correct; }
      function firstOpen() { for (var i = 0; i < n; i++) if (!decided(i)) return i; return -1; }

      ctx.main.innerHTML = '<div class="sf-split sf-split--question t-inbox"><section aria-labelledby="ib-t" class="t-inbox__list"><div class="t-inbox__head"><h1 id="ib-t" class="sf-h2">' + h(sc.title) + '</h1>' +
        '<span class="sf-badge sf-badge--muted" id="ib-count"></span></div><div class="sf-inbox">' + R.map(function (r, i) {
          return '<article class="sf-inbox-item" data-i="' + i + '" aria-labelledby="ib-s' + i + '"><span class="sf-avatar" aria-hidden="true">' + h(r.avatar) + '</span>' +
            '<div class="sf-inbox-item__from"><span>' + h(r.from) + '</span><span>' + h(r.time) + '</span></div><h2 id="ib-s' + i + '" class="sf-inbox-item__subject">' + h(r.subject) + '</h2>' +
            '<div class="t-inbox__body"><div class="t-inbox__text">' + r.body.map(function (p) { return '<p class="sf-small">' + h(p) + '</p>'; }).join('') + '</div><div class="t-inbox__result"></div></div></article>';
        }).join('') + '</div></section><div class="t-inbox__side"><div class="t-inbox__fb" id="ib-fb"></div><div data-subtitles></div></div></div>';
      var cards = [].slice.call(ctx.main.querySelectorAll('.sf-inbox-item')), fb = ctx.main.querySelector('.t-inbox__fb'),
          side = ctx.main.querySelector('.t-inbox__side'), list = ctx.main.querySelector('.sf-inbox'), phone = window.matchMedia('(max-width: 767px)');

      function drawCard(i) {
        var c = cards[i], box = c.querySelector('.t-inbox__result');
        c.classList.toggle('is-current', i === current); c.classList.toggle('is-open', shown === i);
        c.querySelector('.t-inbox__text').hidden = !(i === current || (current < 0 && i === shown));
        if (!decided(i)) {
          c.removeAttribute('data-state');
          box.innerHTML = i !== current ? '' : '<div class="sf-inbox-item__actions"><button type="button" class="sf-btn sf-btn--secondary sf-btn--sm" data-choice="a">Approve</button><button type="button" class="sf-btn sf-btn--secondary sf-btn--sm" data-choice="p">Pause and check</button></div>';
        } else {
          var ok = right(i), pre = sc.prefix[ok ? 'right' : 'wrong'].text.replace(/\.$/, '');
          c.setAttribute('data-state', ok ? 'correct' : 'incorrect');
          box.innerHTML = '<div class="sf-inbox-item__actions"><span class="sf-badge sf-badge--' + (ok ? 'correct' : 'incorrect') + '" tabindex="-1">You ' + (ans[i] === 'p' ? 'paused' : 'approved') + ' · ' + h(pre) + '</span>' +
            '<button type="button" class="sf-icon-btn" data-show aria-expanded="' + (shown === i) + '" aria-controls="ib-fb" aria-label="Feedback: ' + h(R[i].subject) + '">' + SF.icon('info') + '</button></div>';
        }
      }
      function drawAll() {
        var f = document.activeElement, at = f && f.closest ? f.closest('.sf-inbox-item') : null, sel = !at ? null : f.hasAttribute('data-show') ? '[data-show]' : f.hasAttribute('data-choice') ? '[data-choice="' + f.getAttribute('data-choice') + '"]' : '.sf-badge';
        cards.forEach(function (c, i) { drawCard(i); });
        if (at) { var back = at.querySelector(sel) || at.querySelector('.sf-badge'); if (back) back.focus({ preventScroll: true }); }   // redrawing must not drop keyboard focus
        [].forEach.call(ctx.main.querySelectorAll('[data-choice], [data-show]'), function (b) { if (locked) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); });
        /* While the Narrator gives the instruction the two decision buttons are not there at all (as the votes in T11): a button that cannot be
           pressed reads as a broken screen. They arrive when the learner can decide. */
        var acts = ctx.main.querySelector('.sf-inbox-item__actions [data-choice]'); acts = acts && acts.parentNode;
        if (acts) { acts.hidden = locked; if (!locked && waited) acts.classList.add('is-arriving'); }
        waited = !!(acts && locked);
        ctx.main.querySelector('#ib-count').textContent = left() ? left() + ' of ' + n + ' waiting' : 'All ' + n + ' answered';
      }
      function place() {     // phone: the feedback sits under its request; wider screens: in the right-hand column
        var home = !(phone.matches && shown > -1);
        if (home) { if (fb.parentNode !== side) side.prepend(fb); } else if (cards[shown].nextSibling !== fb) cards[shown].after(fb);
      }
      function drawFeedback(silent) {     // silent = drawn again on a return visit: nothing new to read out
        if (shown < 0) { fb.innerHTML = sc.hint ? '<div class="sf-panel sf-panel--soft t-inbox__hint">' + SF.icon('info') + '<p class="sf-body">' + h(sc.hint) + '</p></div>' : ''; place(); return; }
        var r = R[shown], ok = right(shown);
        fb.innerHTML = '<div class="sf-feedback sf-feedback--' + (ok ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(ok ? 'check' : 'x') + ' ' + h(sc.prefix[ok ? 'right' : 'wrong'].text) + '</div>' +
          '<p class="sf-feedback__body">' + h(r.why) + '</p><ol class="sf-prompt" aria-label="What to do"><li><span class="sf-prompt__word">Pause</span></li>' +
          '<li><span class="sf-prompt__word">Check</span><span class="sf-prompt__text">' + h(r.check) + '</span></li><li><span class="sf-prompt__word">Ask</span><span class="sf-prompt__text">' + h(r.ask) + '</span></li></ol>' +
          '<div class="sf-feedback__principles"><b>Principles:</b><ul>' + r.principles.map(function (p) { return '<li>' + h(p) + '</li>'; }).join('') + '</ul></div></div>';
        place();
        /* Read out through the course's one fixed live region: the panel itself moves in the page on a phone, and a moved live region is not reliably announced. */
        if (!silent) SF.chrome.announce(sc.prefix[ok ? 'right' : 'wrong'].text + ' ' + r.vo.text + ' Principles: ' + r.principles.join(', ') + '.');
      }
      function settle(quiet) {     // the Narrator has finished (or there is nothing to wait for); quiet = do not announce "You can continue." over the feedback just read out
        var was = current;
        locked = false; current = firstOpen(); drawAll();
        if (current > -1 && current !== was && was > -1 && cards[was].contains(document.activeElement)) {   // the next request has opened: take keyboard focus to it
          var go = cards[current].querySelector('[data-choice]'); if (go) go.focus({ preventScroll: true });
          if (phone.matches) cards[current].scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });   // on a phone the next request is below the feedback
        }
        if (!left()) ctx.done(quiet === true); else ctx.status('Answer all ' + n + ' requests to continue.');   // why Next is locked; the count is in the badge above the list, the instruction is the Narrator's
      }
      function speak(lines, wait) {
        locked = !ctx.seen; drawAll(); if (locked) ctx.status(wait);
        ctx.say(lines, locked ? settle : null);
        if (!locked) settle(true);
      }
      function decide(i, choice) {
        if (locked || decided(i)) return;
        ans[i] = choice; ctx.answer = ans.join(''); shown = i; current = i;
        drawFeedback();
        speak([sc.prefix[right(i) ? 'right' : 'wrong'], R[i].vo], 'Listen to the feedback, then continue.');
        var badge = cards[i].querySelector('.sf-badge'); if (badge) badge.focus({ preventScroll: !phone.matches });
      }
      list.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
        var i = +b.closest('.sf-inbox-item').getAttribute('data-i');
        if (b.hasAttribute('data-choice')) decide(i, b.getAttribute('data-choice'));
        else if (b.hasAttribute('data-show')) {     // show (and hear) that request's feedback again, or put it away
          shown = shown === i ? -1 : i; drawFeedback(); drawAll();
          if (shown > -1) ctx.say([R[i].vo], null); else SF.audio.stop();
          var again = cards[i].querySelector('[data-show]'); if (again) again.focus();
        }
      });
      if (phone.addEventListener) { phone.addEventListener('change', place); unwatch = function () { phone.removeEventListener('change', place); }; }

      if (!left() && !ctx.seen) {     // left during the last feedback: it has not been heard to the end, so it plays again before Next opens
        shown = current = n - 1; drawFeedback(); speak([sc.prefix[right(shown) ? 'right' : 'wrong'], R[shown].vo], 'Listen to the feedback, then continue.');
      }
      else if (!left()) { shown = n - 1; drawFeedback(true); settle(true); }                  // everything was answered on an earlier visit
      else if (left() === n && sc.intro && sc.intro.length) { current = 0; drawFeedback(); speak(sc.intro, 'Listen, then choose.'); }
      else { drawFeedback(true); settle(); }                                                // came back part-way
    }
  };
})();
