/* T06 Result + review (Style guide 2.22.0: ScoreDial, AreaStrip, MissedRow; CaseReview, ReviewRail). The screen after the last
   assessment question, drawn fresh to the board "After Chapter 8" (approved 6 Dec 2026); the review to the board "Review answers and course
   home after a fail" (decided 7 Dec 2026, R1–R4).
   Two views on one screen: the result, and "Review answers" (the result does not change there). Both have the Chapters menu (R4), so a
   learner who has not passed can read a chapter again before the retake; the questions keep none.
   The result is a hub, so it has no footer: its buttons sit with the content they act on (Style guide, ScreenLayout). The review steps
   through the ten cases, so it lends itself the page footer (ctx.pager): Back to your result, Back, Next question.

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
   - The dial plays on this attempt's first look only; later visits, and the way back from the review, show it drawn.
   The review (CaseReview):
   - One case at a time, drawn as the learner saw it: the picture (its key thing comes forward and glows once), the four answers read only
     (the learner's marked "Your answer", the right one "Correct answer"), the verdict. It opens on the first missed case (none missed:
     question 1); a missed row on the result opens its case. Next question goes through all ten in order; the last case's main button is
     Back to your result.
   - A missed case's first visit, on a screen 768 px or wider, stages its reveal: the learner's answer marked, then the right one, then why.
     Right cases, cases seen again and every case on a phone draw their answers at once; only the case card moves.
   - The ReviewRail in the header: the ten areas, each with its tick or cross, each a button to its case (data-act="to", ctx.pager). */
(function () {
  'use strict';
  var h = SF.h;
  var icon = SF.assessment.areaIcon, KEYS = 'ABCD';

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
            '<span class="t-miss__words"><b>' + h(q.area) + '</b><span>Question ' + (n + 1) + '</span></span>' + (compact ? '' : '<span class="sf-visually-hidden">. ' + (names.length > 1 ? 'Principles: ' : 'Principle: ') + h(names.join('; ')) + '</span>' +   // the principles once, as words: chips read one by one left an empty stop between them (SH-44)
            '<span class="t-miss__chips" aria-hidden="true">' + names.map(function (nm) { return '<span class="t-chip">' + h(nm) + '</span>'; }).join('') + '</span>') +
            SF.icon('chevron-right', 'sf-icon t-miss__go') + '</button></li>';
        }).join('') + '</ul>' : '';
        return strip + rows;
      }
      function showResult(from) {
        ctx.header('story', { eyebrow: 'Final Assessment', title: 'Your result' }); ctx.pager(null); ctx.announce('');   // nothing of the review is left to be read out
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
      /* CaseReview (see above) */
      var seenCase = {};
      function cards(q) {
        var mine = KEYS.indexOf(A.answer(q)), good = KEYS.indexOf(q.correct);
        return '<div class="t-opts" role="list">' + q.options.map(function (o, k) {
          var st = k === good ? 'correct' : k === mine ? 'incorrect' : '';
          return '<div role="listitem" class="t-opt" style="--k:' + k + '"' + (st ? ' data-state="' + st + '"' : '') + '><span class="t-opt__key">' +
            (st ? SF.icon(st === 'correct' ? 'check' : 'x') + '<span class="sf-visually-hidden">' + KEYS[k] + '</span><span class="t-opt__l" aria-hidden="true">' + KEYS[k] + '</span>' : KEYS[k]) + '</span>' +   // t-opt__l: the letter, until the mark draws (a staged reveal)
            '<span class="t-opt__text">' + h(o) + (st ? '<span class="sf-visually-hidden"> (' + (k === mine ? 'your answer' + (k === good ? ', correct' : '') : 'correct answer') + ')</span>' : '') + '</span>' +
            (st ? '<span class="t-opt__badge" aria-hidden="true">' + (k === mine ? 'Your answer' : 'Correct answer') + '</span>' : '') + '</div>';
        }).join('') + '</div>';
      }
      function rail(at) {
        return '<nav class="t-rail t-rail--rv" aria-label="Questions"><ol class="t-rail__stops">' + Q.map(function (q, i) {
          var ok = A.isRight(q);
          return '<li style="--k:' + i + '"><button type="button" class="t-rail__stop is-done ' + (ok ? 'is-right' : 'is-again') + (i === at ? ' is-current' : '') + '" data-act="to" data-to="' + i + '"' + (i === at ? ' aria-current="step"' : '') + '>' + icon(q.area) +
            '<i class="t-rail__mk" aria-hidden="true">' + SF.icon(ok ? 'check' : 'x', 'sf-icon') + '</i><span class="sf-visually-hidden">Question ' + (i + 1) + ' · ' + h(q.area) + ': ' + (ok ? 'Correct' : 'Not quite') + '</span></button></li>';
        }).join('') + '</ol></nav>';
      }
      function showCase(at, dir, by) {
        var q = Q[at], ok = A.isRight(q), last = at === Q.length - 1, staged = !ok && !seenCase[at] && window.innerWidth >= 768;
        seenCase[at] = true;
        ctx.header('story', { eyebrow: 'Review your answers · ' + right + ' of ' + Q.length + ' correct', title: 'Question ' + (at + 1) + ' of ' + Q.length, right: rail(at) });
        if (!by) { var nv = ctx.control('.t-rail--rv'); if (nv) nv.classList.add('t-rail--first'); }   // the ticks and crosses stamp in on opening only
        main.className = 'sf-main t-main--sc t-main--rvw';
        main.innerHTML = (last ? '' : '<button type="button" class="sf-btn sf-btn--text t-rvw__top" data-do="result">' + SF.icon('arrow-left', 'sf-icon sf-icon--btn') + ' Back to your result</button>') +   // a phone's way back (the footer has no room for it there)
          '<div class="t-sc t-sc--review is-checked' + (staged ? '' : ' t-sc--drawn') + (q.scenario ? '' : ' t-sc--noscene') + (dir > 0 ? ' t-sc--fwd' : dir < 0 ? ' t-sc--bwd' : '') + (ok ? ' is-right' : ' is-again') + '">' +
          '<section class="t-sc__case" aria-label="Scenario">' + A.pictureHtml(q) + (q.scenario ? '<div class="t-sc__words"><p class="t-sc__scenario" id="q-s">' + h(q.scenario) + '</p></div>' : '') + '</section>' +
          '<section class="t-sc__ask"><h1 id="q-t" class="t-sc__q" tabindex="-1"' + (q.scenario ? ' aria-describedby="q-s"' : '') + '><span class="sf-visually-hidden">Question ' + (at + 1) + ' of ' + Q.length + ', ' + h(q.area) + ', ' + (ok ? 'Correct' : 'Not quite') + ': </span>' + h(q.question) + '</h1>' +
          cards(q) + '<div class="t-sc__verdict">' + A.verdictHtml(q, ok) + '</div></section></div>';
        ctx.pager({
          lead: last ? null : { label: 'Back to your result', fn: function () { showResult('review'); } },
          back: at ? function () { showCase(at - 1, -1, 'back'); } : null,
          next: last ? { label: 'Back to your result', icon: 'arrow-left', fn: function () { showResult('review'); } } : { label: 'Next question', fn: function () { showCase(at + 1, 1, 'next'); } },
          to: function (n) { if (n >= 0 && n < Q.length && n !== at) showCase(n, n > at ? 1 : -1, 'to'); }
        });
        window.scrollTo(0, 0);
        /* Focus stays on the control the learner pressed (it is drawn again); opened from the result, it goes to the case's question. */
        var keep = by === 'to' ? ctx.control('[data-act="to"][data-to="' + at + '"]') : by === 'back' ? ctx.control('[data-act="back"]') || ctx.control('[data-act="next"]') : by === 'next' ? ctx.control('[data-act="next"]') : null;   // the rail's stops in the header, Back and Next in the footer
        (keep || main.querySelector('h1')).focus({ preventScroll: true });
        ctx.announce(by === 'next' || by === 'back' ? 'Question ' + (at + 1) + ' of ' + Q.length + ', ' + q.area + ': ' + (ok ? 'Correct' : 'Not quite') : '');   // a stop keeps focus and its own name says the same, so it is not said twice (and no older case is left in the live region)
      }
      function showReview(at) {
        if (at === undefined) { at = 0; for (var k = 0; k < Q.length; k++) if (!A.isRight(Q[k])) { at = k; break; } }   // the first missed case; none missed: question 1
        showCase(at, 0, null);
      }
      ctx.click(main, function (e) {
        var b = e.target.closest('[data-do]'); if (!b || !ctx.isCurrent() || ctx.quiet()) return;   // not the second press of a double click that drew this view
        var act = b.getAttribute('data-do');
        if (act === 'review') showReview(b.hasAttribute('data-q') ? +b.getAttribute('data-q') : undefined); else if (act === 'result') showResult('review'); else if (act === 'retake') ctx.retake(); else if (act === 'continue') ctx.forward();
      });
      showResult();
      if (ctx.view === 'review') showReview();   // course home's Review answers (HomeResult): straight to the review, on the first missed case
    }
  };
})();
