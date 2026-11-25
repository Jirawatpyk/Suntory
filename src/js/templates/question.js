/* T05 Question (Style guide: ScenarioPanel, AnswerOption, FeedbackPanel, ProgressBar steps). The Final Assessment.
   One scenario, one question, four options. The learner selects, presses Check answer, reads the feedback, then goes on.
   No voice-over: assessment text is on-screen only.

   Data (the same fields as Suntory_Assessment_Question_Template.docx):
     { id, template: 'question',
       area,                                  // business area, e.g. 'Procurement'
       scenario,                              // the situation; optional: a question that is one sentence has none, and is then shown without the scenario panel (unless it has a picture)
       message: { from, time, avatar, text }, // optional chat message under the scenario
       picture: { src, at },                  // optional picture of the situation (decorative: it must not hold the answer); at = the part to keep in view, e.g. '60% 40%'
       question,
       options: [A, B, C, D],
       correct: 'A' | 'B' | 'C' | 'D',
       feedback: 'text' | { correct, incorrect },   // one text for both, or one each; a leading "Correct." / "Not quite." is dropped: the panel heading says it
       principles: [name, …],                 // one or more: the nine Chapter 3 principles, or one of Suntory's own names (EXTRA below)
       review,                                // short name of the question for the Review answers list (written by DxT)
       sample: true }                         // shows a "Sample question" tag (not used since Suntory's questions arrived on 24 Nov 2026)
   The answer is saved, as the option's letter, when it is checked; a checked answer cannot be changed. */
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
  function check(sc, stop, warn) {
    if (!sc.options || sc.options.length !== 4) stop('needs 4 options');
    if (!isLetter(sc.correct)) stop('correct must be A, B, C or D');
    if (!names(sc).length) warn('no principle'); names(sc).forEach(function (n) { if (PRINCIPLES.indexOf(n) < 0 && EXTRA.indexOf(n) < 0) warn('principle "' + n + '" is not one of the nine or of Suntory’s own'); });
    if (!sc.area || !sc.question || !sc.feedback || (typeof sc.feedback !== 'string' && (!sc.feedback.correct || !sc.feedback.incorrect))) stop('a field is empty');
  }
  /* shared with the result screen (T06) */
  SF.assessment = {
    questions: questions, principles: PRINCIPLES,
    isAnswered: function (sc) { return isLetter(SF.state.data.a[sc.id]); },
    isRight: function (sc) { return SF.state.data.a[sc.id] === sc.correct; },
    score: function () { var q = questions(); return { right: q.filter(SF.assessment.isRight).length, answered: q.filter(function (s) { return isLetter(SF.state.data.a[s.id]); }).length, total: q.length }; },
    feedbackText: function (sc, right) { return (typeof sc.feedback === 'string' ? sc.feedback : sc.feedback[right ? 'correct' : 'incorrect']).replace(/^(Correct|Not quite)\.\s*/, ''); },
    principleNames: names,
    principleWords: function (sc) { var n = names(sc); return (n.length > 1 ? 'Principles: ' : 'Principle: ') + n.join('; ') + '.'; },
    feedbackHtml: function (sc, right) {
      var body = SF.assessment.feedbackText(sc, right);
      return '<div class="sf-feedback sf-feedback--' + (right ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(right ? 'check' : 'x') + ' ' + (right ? 'Correct.' : 'Not quite.') + '</div>' +
        '<p class="sf-feedback__body">' + h(body) + '</p><p class="sf-feedback__principle"><b>' + (names(sc).length > 1 ? 'Principles:' : 'Principle:') + '</b> ' + names(sc).map(function (n, i, all) { return '<span>' + h(n) + (i < all.length - 1 ? '<i class="sf-visually-hidden">;</i>' : '') + '</span>'; }).join(' ') + '</p></div>';   // the ";" is for a screen reader: the names are pills to the eye
    }
  };

  SF.templates.question = {
    layout: 'page', mainClass: 't-main--q', check: check,
    render: function (sc, ctx) {
      var Q = questions(), n = Q.indexOf(sc), last = n === Q.length - 1, saved = ctx.answer, picked = -1,
          answered = isLetter(saved);
      if (!answered) saved = null;

      SF.chrome.setHeader('page', { eyebrow: 'Final Assessment', title: 'Question ' + (n + 1) + ' of ' + Q.length,
        right: '<div class="sf-steps" role="progressbar" aria-label="Assessment progress" aria-valuemin="0" aria-valuemax="' + Q.length + '" aria-valuenow="' + (n + (answered ? 1 : 0)) + '">' +
          Q.map(function (q, i) { return '<span' + (i < n ? ' class="is-done"' : i === n ? ' class="is-current"' : '') + '></span>'; }).join('') + '</div>' });
      var bar = document.querySelector('#hdr .sf-steps'); if (bar) bar.setAttribute('aria-valuetext', 'Question ' + (n + 1) + ' of ' + Q.length);

      var pic = sc.picture && sc.picture.src,
          tags = '<div class="t-q__tags"><span class="sf-badge sf-badge--tag">' + h(sc.area) + '</span>' + (sc.scenario || sc.message ? '<span class="sf-badge sf-badge--tag">Scenario</span>' : '') + (sc.sample ? '<span class="sf-badge sf-badge--muted">Sample question</span>' : '') + '</div>',
          solo = !sc.scenario && !sc.message && !pic,   // nothing to put in the scenario panel: the question stands alone
          words = (sc.scenario ? '<p class="sf-lead" id="q-s">' + h(sc.scenario) + '</p>' : '') +
            (sc.message ? '<div class="sf-message"' + (sc.scenario ? '' : ' id="q-s"') + '><span class="sf-avatar" aria-hidden="true">' + h(sc.message.avatar) + '</span><div class="t-q__msg"><span class="sf-message__meta">' + h(sc.message.from) + ' · ' + h(sc.message.time) + '</span><div class="sf-message__bubble">' + h(sc.message.text) + '</div></div></div>' : '');
      /* With a picture (QU-08): the panel is the picture, the tags sit on it and the words sit in a white card over its foot. */
      ctx.main.innerHTML = '<div class="sf-split sf-split--question t-q' + (pic ? ' t-q--pic' : '') + (solo ? ' t-q--solo' : '') + '">' + (solo ? '' : '<section class="sf-panel sf-panel--soft' + (pic ? ' sf-panel--picture' : '') + ' t-q__scenario" aria-label="Scenario">' +
        (pic ? '<div class="sf-panel__pic"><img src="' + SF.asset(sc.picture.src) + '" alt=""' + (sc.picture.at ? ' style="object-position: ' + h(sc.picture.at) + '"' : '') + '></div>' + tags + (words ? '<div class="sf-panel__card">' + words + '</div>' : '') : tags + words) +
        '</section>') + '<section class="t-q__answer">' + (solo ? tags : '') + '<h1 id="q-t" class="sf-h2"' + (sc.scenario || sc.message ? ' aria-describedby="q-s"' : '') + '><span class="sf-visually-hidden">Question ' + (n + 1) + ' of ' + Q.length + ': </span>' + h(sc.question) + '</h1><div class="sf-options" role="radiogroup" aria-labelledby="q-t">' +
        sc.options.map(function (o, i) { return '<button type="button" role="radio" aria-checked="false" tabindex="' + (i ? -1 : 0) + '" class="sf-option" data-i="' + i + '"><span class="sf-option__key">' + KEYS[i] + '</span><span class="sf-option__text">' + h(o) + '</span></button>'; }).join('') +
        '</div><div class="t-q__fb"></div></section></div>';
      var group = ctx.main.querySelector('.sf-options'), opts = [].slice.call(group.children), fb = ctx.main.querySelector('.t-q__fb');

      function status() { var s = SF.assessment.score(); return s.answered ? s.right + ' correct so far' : ''; }
      function pick(i, focus) {
        picked = i;
        opts.forEach(function (o, k) { o.setAttribute('aria-checked', String(k === i)); o.tabIndex = k === i ? 0 : -1; });
        if (focus) opts[i].focus();
        ctx.primary('Check answer', true, submit); SF.chrome.setNext(true, status());
      }
      function reveal(letter, announce) {
        var chosen = KEYS.indexOf(letter), good = KEYS.indexOf(sc.correct), right = chosen === good;
        opts.forEach(function (o, k) {
          o.disabled = true; o.setAttribute('aria-checked', String(k === chosen));
          if (k === good || k === chosen) {
            o.setAttribute('data-state', k === good ? 'correct' : 'incorrect');
            o.querySelector('.sf-option__key').innerHTML = SF.icon(k === good ? 'check' : 'x') + '<span class="sf-visually-hidden">' + KEYS[k] + '</span>';   // the letter stays in the option's name
            o.insertAdjacentHTML('beforeend', '<span class="sf-badge sf-badge--' + (k === good ? 'correct' : 'incorrect') + '">' + (k === chosen ? 'Your answer' : 'Correct answer') + '</span>');
          }
        });
        fb.innerHTML = SF.assessment.feedbackHtml(sc, right);
        if (announce) SF.chrome.announce((right ? 'Correct. ' : 'Not quite. ') + SF.assessment.feedbackText(sc, right) + ' ' + SF.assessment.principleWords(sc) + (right ? '' : ' The correct answer is ' + sc.correct + ': ' + sc.options[good]));
      }
      function submit() {
        if (picked < 0) return;
        ctx.answer = KEYS[picked];
        reveal(KEYS[picked], true);
        ctx.primary(null); ctx.done(true); SF.chrome.setNext(true, status());
        SF.chrome.show(fb);   // on a phone the feedback is below the fold
      }
      group.addEventListener('click', function (e) { var o = e.target.closest('.sf-option'); if (o && !o.disabled) pick(+o.getAttribute('data-i'), false); });
      group.addEventListener('keydown', function (e) {
        var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step || opts[0].disabled) return;
        e.preventDefault();
        var from = opts.indexOf(document.activeElement); if (from < 0) from = picked < 0 ? 0 : picked;
        pick((from + step + opts.length) % opts.length, true);
      });

      if (answered) { reveal(saved, false); ctx.done(true); SF.chrome.setNext(true, status()); }
      else { ctx.primary('Check answer', false, submit); SF.chrome.setNext(false, 'Choose an answer.'); }
    }
  };
})();
