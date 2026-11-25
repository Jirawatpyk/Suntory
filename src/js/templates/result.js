/* T06 Result + review (Style guide: ResultCard, ReviewAnswers, FeedbackPanel). The screen after the last assessment question.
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
   - A question with no answer (the question list changed after a re-upload): no score; the learner is taken to that question. */
(function () {
  'use strict';
  var h = SF.h;
  function short(sc) { var t = sc.scenario || sc.question; return sc.review || (t.match(/^.*?[.!?](\s|$)/) || [t])[0].trim(); }

  SF.templates.result = {
    layout: 'page', footer: false, mainClass: 't-main--result',
    render: function (sc, ctx) {
      var A = SF.assessment, Q = A.questions(), S = SF.state.data, main = ctx.main;
      var open = Q.filter(function (q) { return !A.isAnswered(q); })[0];
      if (open) {       // not every question is answered: go and answer it
        var at = COURSE.screens.indexOf(open); delete S.a[sc.id]; S.m = Math.min(S.m, at);
        main.innerHTML = ''; setTimeout(function () { SF.engine.go(at); }, 0); return;
      }
      var right = Q.filter(A.isRight).length, pct = Math.round(right / Q.length * 100), mark = Math.round(SF.scorm.passMark * 100), passed = pct >= mark;
      /* Passed on an earlier attempt and these answers no longer give the score that was sent (they are not a pass, or the answer key changed and the score is no higher):
         the recorded pass stands. Nothing more is sent and no attempt is counted. */
      var kept = S.s[2] === 1 && ctx.answer !== String(pct) && pct <= S.s[0];
      if (kept) { pct = S.s[0]; passed = true; }
      else if (ctx.answer !== String(pct)) {      // first time for this attempt: the score first, then the mark that it has been sent
        var before = S.s.slice();
        S.s = [Math.max(S.s[0] || 0, pct), (S.s[1] || 0) + 1, passed ? 1 : 0];
        if (SF.scorm.setResult(pct, passed)) S.a[sc.id] = String(pct);
        else { S.s = before; SF.chrome.notice('save'); }      // the LMS did not take the result: not marked as sent, so opening this screen again sends it
      }
      if (passed) ctx.done(true); else S.m = Math.min(S.m, ctx.index);      // not passed: nothing after this screen is open
      SF.state.save();

      function focus(el) { if (el) { if (!el.matches('button')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } window.scrollTo(0, 0); }
      function showResult(from) {
        SF.chrome.setHeader('page', { eyebrow: 'Final Assessment', title: 'Your result' });
        main.className = 'sf-main t-main--result';
        main.innerHTML = '<section class="sf-result t-result">' +
          '<h1 id="res-t" class="sf-title" aria-describedby="res-s">' + (passed ? 'You passed.' : 'Not this time.<span class="sf-visually-hidden"> You have not passed yet.</span>') + '</h1>' +
          '<div class="sf-result__score" id="res-s"><strong>' + pct + '%</strong><span>' + (kept ? 'your best score' : right + ' of ' + Q.length + ' correct') + ' · pass mark ' + mark + '%</span></div>' +
          '<p class="sf-body t-result__note">' + (passed ? 'Continue to the final takeaways.' : 'You can retake the assessment.') + '</p>' +
          '<div class="sf-result__actions"><button type="button" class="sf-btn sf-btn--secondary sf-btn--lg" data-do="review">Review answers</button>' +
          '<button type="button" class="sf-btn sf-btn--primary sf-btn--lg" data-do="' + (passed ? 'continue' : 'retake') + '">' + (passed ? 'Continue' : 'Retake assessment') + ' ' + SF.icon('arrow-right', 'sf-icon sf-icon--btn') + '</button></div></section>';
        focus(main.querySelector('h1'));
      }
      function showReview() {
        main.className = 'sf-main t-main--review';
        SF.chrome.setHeader('page', { eyebrow: 'Final Assessment', title: 'Review your answers' });
        var back = '<button type="button" class="sf-btn sf-btn--secondary" data-do="result">' + SF.icon('arrow-left', 'sf-icon sf-icon--btn') + ' Back to your result</button>';
        main.innerHTML = '<div class="t-review"><h1 class="sf-visually-hidden">Review your answers</h1><div class="t-review__top"><p class="sf-small t-review__sum">' + right + ' of ' + Q.length + ' correct. Open a question to see the answers and why.</p>' + (Q.length > 3 ? back : '') + '</div><ol class="sf-review" role="list">' +
          Q.map(function (q, i) {
            var ok = A.isRight(q), mine = 'ABCD'.indexOf(S.a[q.id]), good = 'ABCD'.indexOf(q.correct);
            return '<li><details class="sf-review__item"' + (ok ? '' : ' open') + '><summary><span class="sf-review__num">Question ' + (i + 1) + ' · ' + h(q.area) + '<span class="sf-visually-hidden">: </span></span><span class="sf-review__q">' + h(short(q)) + '<span class="sf-visually-hidden">, </span></span>' +
              '<span class="sf-badge sf-badge--' + (ok ? 'correct">Correct' : 'incorrect">Not quite') + '</span>' + SF.icon('chevron-right', 'sf-icon sf-review__chev') + '</summary><div class="sf-review__body">' +
              (q.scenario ? '<p>' + h(q.scenario) + '</p>' : '') + (q.message ? '<p>' + h(q.message.from) + ', ' + h(q.message.time) + ': “' + h(q.message.text) + '”</p>' : '') + '<p><b>' + h(q.question) + '</b></p>' +
              '<p><b>Your answer:</b> ' + h(q.options[mine]) + '</p>' + (ok ? '' : '<p><b>Correct answer:</b> ' + h(q.options[good]) + '</p>') + A.feedbackHtml(q, ok) + '</div></details></li>';
          }).join('') + '</ol><div>' + back + '</div></div>';   // with more than three questions the button is also above the list, so it is in reach without scrolling
        focus(main.querySelector('h1'));
      }
      function retake() {
        var first = COURSE.screens.indexOf(Q[0]);
        Q.forEach(function (q) { delete S.a[q.id]; }); delete S.a[sc.id];
        S.m = first; SF.state.save(); SF.engine.go(first);
      }
      /* One listener for the life of the screen; it is replaced when the screen is drawn again. */
      main.onclick = function (e) {
        var b = e.target.closest('[data-do]'); if (!b || SF.engine.current !== ctx.index) return;
        var act = b.getAttribute('data-do');
        if (act === 'review') showReview(); else if (act === 'result') showResult('review'); else if (act === 'retake') retake(); else if (act === 'continue') SF.engine.next();
      };
      showResult();
    }
  };
})();
