/* T05 Question (Style guide 2.19.0: ScenarioCard, AnswerCard, VerdictPanel, AreaRail). The Final Assessment, drawn fresh to the board
   "After Chapter 8" (approved 6 Dec 2026). One case, one question, four answers; the learner chooses, presses Check answer, reads the verdict,
   then goes on. No voice-over: assessment text is on-screen only.
   - The case (left on a wide screen): the picture of the situation, its key thing coming forward once and glowing once (all at rest by
     4.5 s; q2, q9 and q10 add a small motion of their own after it), the area on the picture, the scenario under it.
   - The answers (right): the question, then four answer cards in a radio group. A choice lifts and rings in yellow. Checked: the cards
     lock, the right one draws its tick, a wrong choice shows its cross, with "Your answer" / "Correct answer".
   - The verdict opens under the answers, its room easing open (SF.motion.room): on a wide screen into free space, so nothing moves; on one
     column the picture gives up the room. The storyboard's "That's right." / "Not quite.", the correct answer when wrong, the feedback and
     the principle(s).
   - The AreaRail in the header: ten stops, one per question's area; the current one lifted, a checked one filled. It says answered or not,
     never right or wrong (the footer's "N correct so far" says that).

   Data (the fields of Suntory_Assessment_Question_Template.docx):
     { id, template: 'question',
       area,                                  // business area, e.g. 'Procurement' (its icon: COURSE.areaIcons)
       scenario,                              // the situation; optional: a question that is one sentence has none
       pic: { far, near, glow, origin, cx, cy, sig, over },   // the picture in depths (src/data/assessment.js); decorative: it must not hold the answer (QU-08)
       question,
       options: [A, B, C, D],
       correct: 'A' | 'B' | 'C' | 'D',
       feedback: 'text' | { correct, incorrect },   // one text for both, or one each; a leading "Correct." / "Not quite." is dropped: the verdict says it
       principles: [name, …],                 // one or more: the nine Chapter 3 principles, or one of Suntory's own names (A.extra)
       review }                               // short name of the question for the Review answers list
   The answer is saved, as the option's letter, when it is checked; a checked answer cannot be changed. */
(function () {
  'use strict';
  var h = SF.h;
  var A = SF.assessment, KEYS = 'ABCD', questions = A.questions, isLetter = A.isLetter;   // the questions, answers and feedback words: src/js/assessment.js
  function check(sc, stop, warn) {
    if (!sc.options || sc.options.length !== 4) stop('needs 4 options');
    if (!A.isLetter(sc.correct)) stop('correct must be A, B, C or D');
    if (!A.principleNames(sc).length) warn('no principle'); A.principleNames(sc).forEach(function (n) { if (A.principles.indexOf(n) < 0 && A.extra.indexOf(n) < 0) warn('principle "' + n + '" is not one of the nine or of Suntory’s own'); });
    if (!sc.area || !sc.question || !sc.feedback || (typeof sc.feedback !== 'string' && (!sc.feedback.correct || !sc.feedback.incorrect))) stop('a field is empty');
    if (!sc.pic || !sc.pic.far || !sc.pic.near || !sc.pic.glow) stop('needs pic: { far, near, glow }');
    if (!(COURSE.areaIcons || {})[sc.area]) warn('area "' + sc.area + '" has no icon (COURSE.areaIcons)');
    ['message', 'sample', 'picture'].forEach(function (k) { if (sc[k]) warn('"' + k + '" is no longer shown (retired with the redesign, 7 Dec 2026)'); });
  }
  function icon(area) { return SF.icon((COURSE.areaIcons || {})[area] || 'info', 'sf-icon'); }
  /* the rail: answered or not, never right or wrong */
  function rail(Q, n, answered, fill) {
    return '<div class="t-rail" role="progressbar" aria-label="Assessment progress" aria-valuemin="0" aria-valuemax="' + Q.length + '" aria-valuenow="' + (n + (answered ? 1 : 0)) + '" aria-valuetext="Question ' + (n + 1) + ' of ' + Q.length + '">' +
      '<ol class="t-rail__stops" aria-hidden="true">' + Q.map(function (q, i) {
        var done = i < n || (i === n && answered);
        return '<li class="t-rail__stop' + (done ? ' is-done' : '') + (i === n ? ' is-current' : '') + (i === n && fill ? ' is-filling' : '') + '" style="--k:' + i + '">' + icon(q.area) + '</li>';
      }).join('') + '</ol></div>';
  }
  /* the picture: a plate laid over its frame as object-fit: cover would be (container units), so the key thing stays on its place */
  function picture(sc) {
    var p = sc.pic;
    var imgs = function (list) { return (list || []).map(function (o) { return '<img' + (o.cls ? ' class="' + h(o.cls) + '"' : '') + (o.k !== undefined ? ' style="--k:' + o.k + '"' : '') + ' src="' + h(SF.asset(o.src)) + '" alt="">'; }).join(''); };
    return '<div class="t-sc__pic' + (p.sig ? ' t-sig--' + h(p.sig) : '') + '" style="--cx:' + (p.cx === undefined ? 0.5 : p.cx) + ';--cy:' + (p.cy === undefined ? 0.5 : p.cy) + '">' +
      '<div class="t-sc__plate" aria-hidden="true"><div class="t-sc__far"><img src="' + h(SF.asset(p.far)) + '" alt=""></div>' +
      '<div class="t-sc__key" style="transform-origin:' + h(p.origin || '50% 50%') + '"><img src="' + h(SF.asset(p.near)) + '" alt=""><img class="t-sc__glow" src="' + h(SF.asset(p.glow)) + '" alt="">' +
      (p.over ? '<div class="t-sc__over">' + imgs(p.over) + '</div>' : '') + '</div></div>' +
      '<span class="t-sc__area">' + icon(sc.area) + h(sc.area) + '</span></div>';
  }

  SF.templates.question = {
    layout: 'page', mainClass: 't-main--sc', check: check,
    render: function (sc, ctx) {
      var Q = questions(), n = Q.indexOf(sc), saved = ctx.answer, picked = -1, answered = isLetter(saved);
      if (!answered) saved = null;
      var head = function (fill) { ctx.header('page', { eyebrow: 'Final Assessment', title: 'Question ' + (n + 1) + ' of ' + Q.length, right: rail(Q, n, answered, fill) }); };
      head(false);

      var words = sc.scenario ? '<div class="t-sc__words"><p class="t-sc__scenario" id="q-s">' + h(sc.scenario) + '</p></div>' : '';
      ctx.main.innerHTML = '<div class="t-sc' + (sc.scenario ? '' : ' t-sc--noscene') + (answered ? ' is-checked t-sc--seen' : '') + '">' +
        '<section class="t-sc__case" aria-label="Scenario">' + picture(sc) + words + '</section>' +
        '<section class="t-sc__ask"><h1 id="q-t" class="t-sc__q"' + (sc.scenario ? ' aria-describedby="q-s"' : '') + '><span class="sf-visually-hidden">Question ' + (n + 1) + ' of ' + Q.length + ': </span>' + h(sc.question) + '</h1>' +
        '<div class="t-opts" role="radiogroup" aria-labelledby="q-t">' +
        sc.options.map(function (o, i) { return '<button type="button" role="radio" aria-checked="false" tabindex="' + (i ? -1 : 0) + '" class="t-opt" data-i="' + i + '" style="--k:' + i + '"><span class="t-opt__key">' + KEYS[i] + '</span><span class="t-opt__text">' + h(o) + '</span></button>'; }).join('') +
        '</div><div class="t-sc__verdict"></div></section></div>';
      var root = ctx.main.querySelector('.t-sc'), group = root.querySelector('.t-opts'), opts = [].slice.call(group.children), fb = root.querySelector('.t-sc__verdict');

      function status() { var s = A.score(); return s.answered ? s.right + ' correct so far' : ''; }
      function pick(i, focus) {
        picked = i;
        opts.forEach(function (o, k) { o.setAttribute('aria-checked', String(k === i)); o.tabIndex = k === i ? 0 : -1; });
        if (focus) opts[i].focus();
        ctx.primary('Check answer', true, submit); ctx.next(true, status());
      }
      function verdict(right) {
        var names = A.principleNames(sc);
        return '<div class="t-verdict t-verdict--' + (right ? 'right' : 'wrong') + '"><p class="t-verdict__head"><span class="t-verdict__ic">' + SF.icon(right ? 'check' : 'x') + '</span>' + h(A.verdict(right)) + '</p>' +
          '<p class="t-verdict__body">' + h(A.feedbackText(sc, right)) + '</p>' +
          '<p class="t-verdict__pr"><b>' + (names.length > 1 ? 'Principles:' : 'Principle:') + '</b>' + names.map(function (nm, i, all) { return '<span class="t-chip" style="--k:' + i + '">' + h(nm) + (i < all.length - 1 ? '<i class="sf-visually-hidden">;</i>' : '') + '</span>'; }).join('') + '</p></div>';
      }
      function reveal(letter, announce) {
        var chosen = KEYS.indexOf(letter), good = KEYS.indexOf(sc.correct), right = chosen === good;
        opts.forEach(function (o, k) {
          o.disabled = true; o.setAttribute('aria-checked', String(k === chosen));
          if (k === good || k === chosen) {
            o.setAttribute('data-state', k === good ? 'correct' : 'incorrect');
            o.querySelector('.t-opt__key').innerHTML = SF.icon(k === good ? 'check' : 'x') + '<span class="sf-visually-hidden">' + KEYS[k] + '</span>';   // the letter stays in the answer's name
            o.insertAdjacentHTML('beforeend', '<span class="t-opt__badge">' + (k === chosen ? 'Your answer' : 'Correct answer') + '</span>');
          }
        });
        var from = announce ? fb.getBoundingClientRect().height : null;
        fb.innerHTML = verdict(right); root.classList.add('is-checked');
        var gap = from !== null && from < 1 ? parseFloat(getComputedStyle(fb.parentNode).rowGap) || 0 : 0;   // a box that had no room brings its gap above it too: it opens with it (one column, recheck 7 Dec 2026: a 16 px step in the first frame)
        var r = from !== null ? SF.motion.room(fb, from, { ms: SF.motion.ms('--sf-dur-arrive'), gap: gap }) : null;
        if (announce) SF.chrome.announce(A.verdict(right) + ' ' + A.feedbackText(sc, right) + ' ' + A.principleWords(sc) + (right ? '' : ' The correct answer is ' + sc.correct + ': ' + sc.options[good]));
        return r;
      }
      function submit() {
        if (picked < 0 || answered) return;
        ctx.answer = KEYS[picked];
        answered = true;
        var r = reveal(KEYS[picked], true);
        head(true);
        ctx.primary(null); ctx.done(true); ctx.next(true, status());
        /* where the verdict ends below the fold (one column, a zoomed window), it is brought into view once its room has opened (Nothing jumps) */
        var bring = function () { if (ctx.isCurrent() && fb.isConnected) SF.chrome.show(fb, fb); };
        if (r) r.finished.then(bring, bring); else bring();
      }
      group.addEventListener('click', function (e) { var o = e.target.closest('.t-opt'); if (o && !o.disabled) pick(+o.getAttribute('data-i'), false); });
      group.addEventListener('keydown', function (e) {
        var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step || opts[0].disabled) return;
        e.preventDefault();
        var from = opts.indexOf(document.activeElement); if (from < 0) from = picked < 0 ? 0 : picked;
        pick((from + step + opts.length) % opts.length, true);
      });

      if (answered) { reveal(saved, false); ctx.done(true); ctx.next(true, status()); }
      else { ctx.primary('Check answer', false, submit); ctx.next(false, 'Choose an answer.'); }
    }
  };
})();
