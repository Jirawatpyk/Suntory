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
    verdict: function (right) { return right ? 'That’s right.' : 'Not quite.'; },   // the storyboard's words after an answer (board "After Chapter 8", E2): the verdict, its announcement and the review
    feedbackText: function (sc, right) { return (typeof sc.feedback === 'string' ? sc.feedback : sc.feedback[right ? 'correct' : 'incorrect']).replace(/^(Correct|That’s right|Not quite)\.\s*/, ''); },
    principleNames: names,
    principleWords: function (sc) { var n = names(sc); return (n.length > 1 ? 'Principles: ' : 'Principle: ') + n.join('; ') + '.'; },
    /* The case as the question screen draws it, shared by the question (T05) and the review (T06, CaseReview): the area's icon, the picture
       (ScenarioCard: a plate laid over its frame as object-fit: cover would be, in container units, so the key thing stays on its place) and the
       verdict (VerdictPanel: the storyboard's words, the feedback and the principle chips). */
    areaIcon: function (area) { return SF.icon((COURSE.areaIcons || {})[area] || 'info', 'sf-icon'); },
    pictureHtml: function (sc) {
      var p = sc.pic;
      var imgs = function (list) { return (list || []).map(function (o) { return '<img' + (o.cls ? ' class="' + h(o.cls) + '"' : '') + (o.k !== undefined ? ' style="--k:' + o.k + '"' : '') + ' src="' + h(SF.asset(o.src)) + '" alt="">'; }).join(''); };
      return '<div class="t-sc__pic' + (p.sig ? ' t-sig--' + h(p.sig) : '') + '" style="--cx:' + (p.cx === undefined ? 0.5 : p.cx) + ';--cy:' + (p.cy === undefined ? 0.5 : p.cy) + '">' +
        '<div class="t-sc__plate" aria-hidden="true"><div class="t-sc__far"><img src="' + h(SF.asset(p.far)) + '" alt=""></div>' +
        '<div class="t-sc__key" style="transform-origin:' + h(p.origin || '50% 50%') + '"><img src="' + h(SF.asset(p.near)) + '" alt=""><img class="t-sc__glow" src="' + h(SF.asset(p.glow)) + '" alt="">' +
        (p.over ? '<div class="t-sc__over">' + imgs(p.over) + '</div>' : '') + '</div></div>' +
        '<span class="t-sc__area">' + SF.assessment.areaIcon(sc.area) + h(sc.area) + '</span></div>';
    },
    verdictHtml: function (sc, right) {
      var n = names(sc);
      return '<div class="t-verdict t-verdict--' + (right ? 'right' : 'wrong') + '"><p class="t-verdict__head"><span class="t-verdict__ic">' + SF.icon(right ? 'check' : 'x') + '</span>' + h(SF.assessment.verdict(right)) + '</p>' +
        '<p class="t-verdict__body">' + h(SF.assessment.feedbackText(sc, right)) + '</p>' +
        '<p class="t-verdict__pr"><b>' + (n.length > 1 ? 'Principles:' : 'Principle:') + '</b>' + n.map(function (nm, i, all) { return '<span class="t-chip" style="--k:' + i + '">' + h(nm) + (i < all.length - 1 ? '<i class="sf-visually-hidden">;</i>' : '') + '</span>'; }).join('') + '</p></div>';
    }
  };
})();
