/* T06 Result + review (Style guide 2.19.0: ScoreDial, AreaStrip, MissedRow; ReviewAnswers, FeedbackPanel). The screen after the last
   assessment question, drawn fresh to the board "After Chapter 8" (approved 6 Dec 2026).
   Two views on one screen: the result, and "Review answers" (the result does not change there).
   This is a hub, not a step in a sequence, so it has no footer: its buttons sit with the content they act on (Style guide, ScreenLayout).

   Data: { id, template: 'result' }. Everything else comes from the questions (SF.assessment) and the pass mark (SF.scorm.passMark).

   Rules:
   - Score = correct ÷ questions. Passed when the percentage is at least the pass mark.
   - An attempt is scored once, the first time this screen opens after its last question: the score goes to the LMS (setResult), the
     attempt is counted, and the percentage is kept as this screen's answer. Opening the screen again, or coming back later, sends nothing.
   - Passed: Continue goes on (the screen is complete). The pass and "completed" go to the LMS here (setResult); Finish on the closing screen sends no result and suspends like any other exit (LMS-18).
   - A recorded pass is final. Nothing sent afterwards may lower it: if the answers no longer add up to a pass (the answer key changed
     in a re-upload), the screen shows the recorded pass and sends nothing. Course home hides Start over once the learner has passed.
   - Not passed: Retake clears every answer and puts the learner back at question 1; the screens after this one stay locked.
   - A question with no answer (the question list changed after a re-upload): no score; the learner is taken to that question.
   The look:
   - ScoreDial: a ring that draws to the score, with a notch at the pass mark; the number counts up inside it (hidden from screen readers:
     the score line says it). A pass: a seal stamps beside "You passed." once the ring has drawn. A fail: no seal, no red, the same calm ground.
   - AreaStrip: the ten questions' areas, each with its tick or cross ("Correct" / "Not quite" for a screen reader, the review list's words).
   - MissedRow: a row for each question answered wrong (its area, "Question N" and its principle chips), opening Review answers at that
     question: a way to an existing button, not a new interactive moment. No new words. With more than three missed, the rows are a compact
     grid of area and number only (the principles are in Review answers), so the result still fits a desktop.
   - The dial plays on this attempt's first look only; later visits, and the way back from the review, show it drawn. */
(function () {
  'use strict';
  var h = SF.h;
  function short(sc) { var t = sc.scenario || sc.question; return sc.review || (t.match(/^.*?[.!?](\s|$)/) || [t])[0].trim(); }
  function icon(area) { return SF.icon((COURSE.areaIcons || {})[area] || 'info', 'sf-icon'); }

  SF.templates.result = {
    layout: 'page', footer: false, mainClass: 't-main--result t-main--rs',
    render: function (sc, ctx) {
      var A = SF.assessment, Q = A.questions(), R = ctx.result, main = ctx.main;
      var open = Q.filter(function (q) { return !A.isAnswered(q); })[0];
      if (open) { main.innerHTML = ''; ctx.reopen(COURSE.screens.indexOf(open)); return; }
      var right = Q.filter(A.isRight).length, pct = Math.round(right / Q.length * 100), mark = Math.round(SF.scorm.passMark * 100), passed = pct >= mark;
      /* Passed on an earlier attempt and these answers no longer give the score that was sent (they are not a pass, or the answer key changed and the score is no higher):
         the recorded pass stands. Nothing more is sent and no attempt is counted. */
      var kept = R[2] === 1 && ctx.answer !== String(pct) && pct <= R[0];
      var fresh = ctx.answer !== String(pct) && !kept;   // this attempt's first look: the dial plays; later visits show it drawn
      if (kept) { pct = R[0]; passed = true; }
      else if (ctx.answer !== String(pct)) ctx.record(pct, passed);      // first time for this attempt: the score first, then the mark that it has been sent (if the LMS does not take it, opening this screen again sends it)
      if (passed) ctx.done(true); else ctx.lockAfter();      // not passed: nothing after this screen is open
      ctx.save();

      function focus(el) { if (el) { if (!el.matches('button')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } window.scrollTo(0, 0); }
      function dial(from) {   // from: the way back from the review (the ring and the number already drawn, RS-10)
        var r = 92, c = 2 * Math.PI * r, at = c * (1 - pct / 100), notch = mark / 100 * 360 - 90;
        return '<div class="t-dial' + (passed ? ' is-pass' : '') + '" aria-hidden="true" style="--c:' + c.toFixed(1) + ';--at:' + at.toFixed(1) + '">' +
          '<svg viewBox="0 0 220 220"><circle class="t-dial__track" cx="110" cy="110" r="' + r + '"/><circle class="t-dial__arc" cx="110" cy="110" r="' + r + '" transform="rotate(-90 110 110)"/>' +
          '<g transform="rotate(' + notch + ' 110 110)"><line class="t-dial__notch" x1="' + (110 + r - 7) + '" y1="110" x2="' + (110 + r + 7) + '" y2="110"/></g></svg>' +
          '<span class="t-dial__n">' + (fresh && !from && SF.motion.on() ? SF.motion.countUp.figure(pct + '%') : pct + '%') + '</span></div>';
      }
      /* AreaStrip, then a MissedRow for each question answered wrong (none under a recorded pass that stands) */
      function areas() {
        var strip = '<ol class="t-arow" role="list">' + Q.map(function (q, i) {
          var ok = A.isRight(q);   // the saved answers as they are, as in Review answers (a kept pass keeps its score, not these marks)
          return '<li class="t-arow__i' + (ok ? ' is-right' : ' is-again') + '" style="--k:' + i + '"><span class="t-arow__ic" aria-hidden="true">' + icon(q.area) + '<i class="t-arow__mk">' + SF.icon(ok ? 'check' : 'x', 'sf-icon') + '</i></span><span class="t-arow__name">' + h(q.area) + '</span><span class="sf-visually-hidden">: ' + (ok ? 'Correct' : 'Not quite') + '</span></li>';
        }).join('') + '</ol>';
        var missed = kept ? [] : Q.filter(function (q) { return !A.isRight(q); });
        var compact = missed.length > 3;   // more than three missed: a compact grid, area and number only (the principles are in Review answers), so the result still fits a desktop (7 Dec 2026)
        var rows = missed.length ? '<ul class="t-miss' + (compact ? ' t-miss--compact' : '') + '" role="list" aria-label="Review answers">' + missed.map(function (q, k) {
          var n = Q.indexOf(q), names = A.principleNames(q);
          return '<li style="--k:' + k + '"><button type="button" class="t-miss__row" data-do="review" data-q="' + n + '"><span class="t-miss__ic" aria-hidden="true">' + icon(q.area) + '</span>' +
            '<span class="t-miss__words"><b>' + h(q.area) + '</b><span>Question ' + (n + 1) + '</span></span>' + (compact ? '' : '<span class="sf-visually-hidden">. ' + (names.length > 1 ? 'Principles: ' : 'Principle: ') + '</span>' +
            '<span class="t-miss__chips">' + names.map(function (nm, j, all) { return '<span class="t-chip">' + h(nm) + (j < all.length - 1 ? '<i class="sf-visually-hidden">;</i>' : '') + '</span>'; }).join('') + '</span>') +
            SF.icon('chevron-right', 'sf-icon t-miss__go') + '</button></li>';
        }).join('') + '</ul>' : '';
        return strip + rows;
      }
      function showResult(from) {
        ctx.header('page', { eyebrow: 'Final Assessment', title: 'Your result' });
        main.className = 'sf-main t-main--result t-main--rs';
        main.innerHTML = '<section class="t-rs' + (passed ? ' is-pass' : ' is-again') + (fresh && !from ? '' : ' t-rs--seen') + '"><div class="t-rs__top">' + dial(from) +
          '<div class="t-rs__text">' + (passed ? '<span class="t-seal" aria-hidden="true">' + SF.icon('badge-check', 'sf-icon') + '</span>' : '') +
          '<h1 id="res-t" class="t-rs__h" aria-describedby="res-s">' + (passed ? 'You passed.' : 'Not this time.<span class="sf-visually-hidden"> You have not passed yet.</span>') + '</h1>' +
          '<div class="sf-result__score t-rs__score" id="res-s"><strong class="sf-visually-hidden">' + pct + '%</strong><span>' + (kept ? 'your best score' : right + ' of ' + Q.length + ' correct') + ' · pass mark ' + mark + '%</span></div>' +
          '<p class="t-result__note t-rs__note">' + (passed ? 'Continue to the final takeaways.' : 'You can retake the assessment.') + '</p>' +
          '<div class="sf-result__actions t-rs__actions"><button type="button" class="sf-btn sf-btn--secondary sf-btn--lg" data-do="review">Review answers</button>' +
          '<button type="button" class="sf-btn sf-btn--primary sf-btn--lg" data-do="' + (passed ? 'continue' : 'retake') + '">' + (passed ? 'Continue' : 'Retake assessment') + ' ' + SF.icon('arrow-right', 'sf-icon sf-icon--btn') + '</button></div></div></div>' +
          areas() + '</section>';
        var n = main.querySelector('.t-countup'); if (n) SF.motion.countUp.count(n, SF.motion.ms('--sf-dur-base'));
        focus(main.querySelector('h1'));
      }
      function showReview(at) {
        main.className = 'sf-main t-main--review t-main--rv';
        ctx.header('page', { eyebrow: 'Final Assessment', title: 'Review your answers' });
        var back = '<button type="button" class="sf-btn sf-btn--secondary" data-do="result">' + SF.icon('arrow-left', 'sf-icon sf-icon--btn') + ' Back to your result</button>';
        main.innerHTML = '<div class="t-review t-rv"><h1 class="sf-visually-hidden">Review your answers</h1><div class="t-review__top"><p class="sf-small t-review__sum">' + right + ' of ' + Q.length + ' correct. Open a question to see the answers and why.</p>' + (Q.length > 3 ? back : '') + '</div><ol class="sf-review t-rv__list" role="list">' +
          Q.map(function (q, i) {
            var ok = A.isRight(q), mine = 'ABCD'.indexOf(A.answer(q)), good = 'ABCD'.indexOf(q.correct);
            return '<li><details class="sf-review__item t-rv__item' + (ok ? '' : ' is-again') + '"' + (ok ? '' : ' open') + '><summary><span class="t-rv__ic" aria-hidden="true">' + icon(q.area) + '</span><span class="sf-review__num">Question ' + (i + 1) + ' · ' + h(q.area) + '<span class="sf-visually-hidden">: </span></span><span class="sf-review__q">' + h(short(q)) + '<span class="sf-visually-hidden">, </span></span>' +
              '<span class="sf-badge sf-badge--' + (ok ? 'correct">Correct' : 'incorrect">Not quite') + '</span>' + SF.icon('chevron-right', 'sf-icon sf-review__chev') + '</summary><div class="sf-review__body">' +
              (q.scenario ? '<p>' + h(q.scenario) + '</p>' : '') + '<p><b>' + h(q.question) + '</b></p>' +
              '<p><b>Your answer:</b> ' + h(q.options[mine]) + '</p>' + (ok ? '' : '<p><b>Correct answer:</b> ' + h(q.options[good]) + '</p>') + A.feedbackHtml(q, ok) + '</div></details></li>';
          }).join('') + '</ol><div>' + back + '</div></div>';
        var item = at !== undefined && main.querySelectorAll('.t-rv__item')[at];
        if (item) { item.open = true; var sum = item.querySelector('summary'); sum.focus({ preventScroll: true }); SF.chrome.show(item, item, { instant: true }); }   // from a missed area's row: that question, open; the list was just drawn, so the page goes straight there (a smooth scroll streamed the whole list past)
        else focus(main.querySelector('h1'));
      }
      main.onclick = function (e) {
        var b = e.target.closest('[data-do]'); if (!b || !ctx.isCurrent()) return;
        var act = b.getAttribute('data-do');
        if (act === 'review') showReview(b.hasAttribute('data-q') ? +b.getAttribute('data-q') : undefined); else if (act === 'result') showResult('review'); else if (act === 'retake') ctx.retake(Q); else if (act === 'continue') ctx.forward();
      };
      showResult();
    }
  };
})();
