/* The Final Assessment's questions, read from the course data and the learner's saved answers: which are answered, which are right,
   the score so far, the feedback words and the principle names. Used by the questions (T05), the result (T06) and the vote (T11), so it
   lives here rather than in one template. The nine Chapter 3 principles are the course's own list. */
(function () {
  'use strict';
  var h = SF.h, KEYS = 'ABCD';
  var PRINCIPLES = ['Understand your responsibilities', 'Follow controls and approval requirements', 'Keep incompatible duties separate', 'Exercise independent judgement',
    'Verify important information', 'Maintain accurate records', 'Protect access and company assets', 'Declare conflicts of interest', 'Respond to pressure appropriately'];
  /* Suntory's own principle names in its assessment questions 9 and 10 (24 Nov 2026): about spotting warning signs, so not among the nine. */
  var EXTRA = ['Review supporting evidence', 'Recognise combinations of red flags'];
  function names(sc) { return Array.isArray(sc.principles) ? sc.principles : sc.principle ? [sc.principle] : []; }
  function isLetter(x) { return typeof x === 'string' && x.length === 1 && KEYS.indexOf(x) > -1; }
  function questions() { return COURSE.screens.filter(function (s) { return s.template === 'question'; }); }
  /* used by the questions (T05), the result (T06) and the vote (T11) */
  SF.assessment = {
    questions: questions, principles: PRINCIPLES, extra: EXTRA, isLetter: isLetter,
    answer: function (sc) { return SF.state.data.a[sc.id]; },   // the learner's saved letter, if any
    isAnswered: function (sc) { return isLetter(SF.state.data.a[sc.id]); },
    isRight: function (sc) { return SF.state.data.a[sc.id] === sc.correct; },
    score: function () { var q = questions(); return { right: q.filter(SF.assessment.isRight).length, answered: q.filter(function (s) { return isLetter(SF.state.data.a[s.id]); }).length, total: q.length }; },
    verdict: function (right) { return right ? 'That’s right.' : 'Not quite.'; },   // the storyboard's words after an answer (board "After Chapter 8", E2): the verdict, its announcement and the review list
    feedbackText: function (sc, right) { return (typeof sc.feedback === 'string' ? sc.feedback : sc.feedback[right ? 'correct' : 'incorrect']).replace(/^(Correct|That’s right|Not quite)\.\s*/, ''); },
    principleNames: names,
    principleWords: function (sc) { var n = names(sc); return (n.length > 1 ? 'Principles: ' : 'Principle: ') + n.join('; ') + '.'; },
    feedbackHtml: function (sc, right) {
      var body = SF.assessment.feedbackText(sc, right);
      return '<div class="sf-feedback sf-feedback--' + (right ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(right ? 'check' : 'x') + ' ' + SF.assessment.verdict(right) + '</div>' +
        '<p class="sf-feedback__body">' + h(body) + '</p><p class="sf-feedback__principle"><b>' + (names(sc).length > 1 ? 'Principles:' : 'Principle:') + '</b> ' + names(sc).map(function (n, i, all) { return '<span>' + h(n) + (i < all.length - 1 ? '<i class="sf-visually-hidden">;</i>' : '') + '</span>'; }).join(' ') + '</p></div>';   // the ";" is for a screen reader: the names are pills to the eye
    }
  };
})();
