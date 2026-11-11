/* T11 Vote (Style guide: VoteToggle, FeedbackPanel) and the chapter summary (LessonCard, summary variant). Chapter 7.
   One statement per screen (on-screen text, not voiced). The learner votes Acceptable or Not acceptable; the vote is marked, the
   feedback appears and the Narrator reads it. The feedback is the voice-over line, word for word.

   Data: { id, template: 'vote', unlockNext: 'answered',
           intro: [line, …],                 // optional: spoken before the first vote (C7-01 on statement 1)
           statement,                         // storyboard wording
           expected: 'a' | 'n',               // a = Acceptable, n = Not acceptable
           vo: { id, speaker, text },         // the feedback line
           principle }                        // one of the nine Chapter 3 principles
         { id, template: 'summary', eyebrow, vo: [line] }   // the line is shown in full while it plays
   Rules: a vote cannot be changed; no answer is scored; Next opens when the Narrator has finished the feedback (at once on a later
   visit). The vote is saved as 'a' or 'n'; 'i' means the instruction has been heard and no vote is in yet. */
(function () {
  'use strict';
  var h = SF.h, LABEL = { a: 'Acceptable', n: 'Not acceptable' }, PROMPT = 'Choose Acceptable or Not acceptable.';
  SF.templates.vote = {
    layout: 'story', ownAudio: true, mainClass: 't-main--vote',
    render: function (sc, ctx) {
      var set = COURSE.screens.filter(function (s) { return s.template === 'vote' && s.chapter === sc.chapter; }), n = set.indexOf(sc) + 1,
          vote = ctx.answer === 'a' || ctx.answer === 'n' ? ctx.answer : null, heard = ctx.answer === 'i', locked = false;
      if (sc.expected !== 'a' && sc.expected !== 'n') console.error('Vote ' + sc.id + ': expected must be a or n');
      if (SF.assessment && SF.assessment.principles.indexOf(sc.principle) < 0) console.error('Vote ' + sc.id + ': principle is not one of the nine');

      ctx.main.innerHTML = '<div class="t-vote"><section class="sf-panel sf-panel--soft t-vote__card"><span class="sf-eyebrow" aria-hidden="true">Statement ' + n + ' of ' + set.length + '</span>' +
        '<h1 id="vt-t" class="t-vote__text"><span class="sf-visually-hidden">Statement ' + n + ' of ' + set.length + ': </span>' + h(sc.statement) + '</h1></section>' +
        '<div class="sf-vote" role="group" aria-labelledby="vt-t">' + ['a', 'n'].map(function (v) {
          return '<button type="button" class="sf-vote__btn" data-v="' + v + '" aria-pressed="false"><span>' + LABEL[v] + '</span></button>'; }).join('') +
        '</div><div class="t-vote__fb"></div></div>';
      var group = ctx.main.querySelector('.sf-vote'), btns = [].slice.call(group.children), fb = ctx.main.querySelector('.t-vote__fb');

      function right() { return vote === sc.expected; }
      function draw() {
        btns.forEach(function (b) {
          var v = b.getAttribute('data-v'), mine = v === vote;
          if (b.hasAttribute('data-drawn')) return;   // a voted button is drawn once
          b.setAttribute('aria-pressed', String(mine)); b.disabled = !!vote; if (vote) b.setAttribute('data-drawn', '');
          if (locked && !vote) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
          /* No icon before the vote: a tick on "Acceptable" or a cross on "Not acceptable" would read as right and wrong. The chosen button gets the mark of its result. */
          if (mine) { b.setAttribute('data-state', right() ? 'correct' : 'incorrect'); b.innerHTML = SF.icon(right() ? 'check' : 'x') + ' <span>' + LABEL[v] + '<span class="sf-visually-hidden">, your vote, ' + (right() ? '' : 'not ') + 'the expected answer</span></span>'; }
          /* After a wrong vote the other button is the expected answer: it is marked, not faded, so the answer can be seen without reading the panel. */
          else if (vote && v === sc.expected) { b.classList.add('is-expected'); b.innerHTML = SF.icon('check') + ' <span>' + LABEL[v] + '<span class="sf-visually-hidden">, the expected answer</span></span>'; }
        });
        if (!vote) { fb.innerHTML = ''; return; }
        if (fb.getAttribute('data-for') === vote) return;   // already showing: drawing it again would replay its fade-in (a flicker when the Narrator finishes)
        fb.setAttribute('data-for', vote);
        fb.innerHTML = '<div class="sf-feedback sf-feedback--' + (right() ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(right() ? 'check' : 'x') + ' ' + (right() ? 'That’s right.' : 'Not quite.') + '</div>' +
          '<p class="sf-feedback__body">' + h(sc.vo.text) + '</p><p class="sf-feedback__principle"><b>Principle:</b> ' + h(sc.principle) + '</p></div>';
      }
      /* While the Narrator speaks for the first time the screen waits: the buttons before a vote, Next after it. */
      function speak(lines, wait, after) {
        locked = !ctx.seen; draw(); if (locked) ctx.status(wait);
        ctx.say(lines, locked ? function () { locked = false; after(false); } : null);
        if (!locked) after(true);
      }
      function ask() { draw(); if (!ctx.seen) ctx.status(PROMPT); }
      /* The instruction has been heard to the end: remember it (a return before voting does not make the learner sit through it again),
         take its last words off the subtitle bar, and tell screen-reader users that the vote is open. */
      function open() { if (!vote) { heard = true; ctx.answer = 'i'; } SF.chrome.subtitle(null); ask(); SF.chrome.announce(PROMPT); }
      function finish(quiet) { draw(); ctx.done(quiet); }
      function feedback(announce) {
        if (announce) SF.chrome.announce((right() ? 'That’s right. ' : 'Not quite. ') + sc.vo.text + ' Principle: ' + sc.principle + '.');
        speak([sc.vo], 'Listen to the feedback, then continue.', finish);
        if (fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });   // on a phone the feedback can be below the fold
      }
      group.addEventListener('click', function (e) {
        var b = e.target.closest('.sf-vote__btn'); if (!b || locked || vote || b.getAttribute('aria-disabled') === 'true') return;
        vote = b.getAttribute('data-v'); ctx.answer = vote;
        feedback(true);
        var next = document.querySelector('#ftr [data-act="next"]'); if (next) next.focus({ preventScroll: true });   // the pressed button is now disabled: keep keyboard focus on something
      });

      if (vote) feedback(false);                                                     // voted on an earlier visit (or left during the feedback: it plays again before Next opens)
      else if (sc.intro && sc.intro.length && !ctx.seen && !heard) speak(sc.intro, 'Listen, then vote.', open);
      else ask();
    }
  };

  SF.templates.summary = {
    layout: 'story', mainClass: 't-main--summary',
    render: function (sc, ctx) {
      ctx.main.innerHTML = '<section class="sf-lesson sf-lesson--summary t-summary" aria-labelledby="sm-t"><h1 id="sm-t" class="sf-eyebrow">' + h(sc.eyebrow || 'Summary') + '</h1>' +
        sc.vo.map(function (l) { return '<p class="sf-lesson__text">' + h(l.text) + '</p>'; }).join('') + '</section>';
    }
  };
})();
