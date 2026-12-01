/* T11 Vote (Style guide: StatementCard, VoteToggle, FeedbackPanel) and the chapter summary (StatementCard, RecapList). Chapter 7.
   One statement per screen (on-screen text, not voiced), beside the picture of its situation. The learner votes Acceptable or Not
   acceptable; the vote is marked, the feedback appears under the votes and the Narrator reads it. The feedback is the voice-over line,
   word for word, so no subtitle is shown for it. Design: proposal B on the Course Screens Board (approved 12 Nov 2026).

   Data: { id, template: 'vote', unlockNext: 'answered',
           intro: [line, …],                 // optional: spoken before the first vote (C7-01 on statement 1)
           statement,                         // storyboard wording
           expected: 'a' | 'n',               // a = Acceptable, n = Not acceptable
           vo: { id, speaker, text },         // the feedback line
           principle,                         // one of the nine Chapter 3 principles
           pic, icon }                        // the situation's picture (square) and icon
         { id, template: 'summary', eyebrow, vo: [line] }   // the line is shown in full while it plays, then the chapter's statements with their answers
   Rules: a vote cannot be changed; no answer is scored; Next opens when the Narrator has finished the feedback (at once on a later
   visit). The votes are not on the screen while the instruction is spoken: they arrive when the learner can vote.
   The vote is saved as 'a' or 'n'; 'i' means the instruction has been heard and no vote is in yet. */
(function () {
  'use strict';
  var h = SF.h, LABEL = { a: 'Acceptable', n: 'Not acceptable' }, PROMPT = 'Choose Acceptable or Not acceptable.';
  function votesOf(sc) { return COURSE.screens.filter(function (s) { return s.template === 'vote' && s.chapter === sc.chapter; }); }
  function pic(src, cls, crop) { return src ? '<span class="' + cls + '" aria-hidden="true">' + SF.img(src, crop) + '</span>' : ''; }
  /* StatementCard: an icon, a label, optional progress steps, then the words. */
  function card(o) {
    var steps = ''; for (var k = 1; o.of && k <= o.of; k++) steps += '<span' + (k < o.n ? ' class="is-done"' : k === o.n ? ' class="is-current"' : '') + '></span>';
    return '<section class="sf-statement"' + (o.labelId ? ' aria-labelledby="' + o.labelId + '"' : '') + '><div class="sf-statement__top">' + (o.icon ? '<span class="sf-statement__icon" aria-hidden="true">' + SF.icon(o.icon) + '</span>' : '') +
      o.label + (steps ? '<div class="sf-steps sf-steps--sm" aria-hidden="true">' + steps + '</div>' : '') + '</div>' + o.body + '</section>';
  }
  SF.templates.vote = {
    layout: 'story', ownAudio: true, mainClass: 't-main--vote',
    check: function (sc, stop, warn, line) {
      if (sc.expected !== 'a' && sc.expected !== 'n') stop('expected must be a or n');
      if (!sc.statement) stop('no statement'); line(sc.vo, 'the feedback line'); (sc.intro || []).forEach(function (l) { line(l, 'an intro line'); });
      if (SF.assessment && SF.assessment.principles.indexOf(sc.principle) < 0) warn('principle is not one of the nine');
    },
    render: function (sc, ctx) {
      var set = votesOf(sc), n = set.indexOf(sc) + 1,
          vote = ctx.answer === 'a' || ctx.answer === 'n' ? ctx.answer : null, heard = ctx.answer === 'i';

      /* The instruction's subtitle sits on the bottom edge of the frame (data-subtitles), as it does on a scene. */
      ctx.main.innerHTML = '<div class="t-vote' + (sc.pic ? '' : ' t-vote--plain') + '" data-subtitles>' + pic(sc.pic, 't-vote__pic', sc.crop) + '<div class="t-vote__col">' +
        card({ icon: sc.icon, n: n, of: set.length, label: '<span class="sf-eyebrow" aria-hidden="true">Statement ' + n + ' of ' + set.length + '</span>',
          body: '<h1 id="vt-t" class="sf-statement__text' + (sc.statement.length > 120 ? ' is-long' : '') + '"><span class="sf-visually-hidden">Statement ' + n + ' of ' + set.length + ': </span>' + h(sc.statement) + '</h1>' }) +
        '<div class="sf-vote" role="group" aria-labelledby="vt-t">' + ['a', 'n'].map(function (v) {
          return '<button type="button" class="sf-vote__btn" data-v="' + v + '" aria-pressed="false"><span>' + LABEL[v] + '</span></button>'; }).join('') +
        '</div><div class="t-vote__fb"></div></div></div>';
      var group = ctx.main.querySelector('.sf-vote'), btns = [].slice.call(group.children), fb = ctx.main.querySelector('.t-vote__fb');

      function right() { return vote === sc.expected; }
      function draw() {
        /* While the instruction is spoken the votes are not there at all: a button that cannot be pressed reads as a broken screen. */
        var wait = ctx.listening && !vote; if (!wait && group.hidden) group.classList.add('is-arriving'); group.hidden = wait;
        btns.forEach(function (b) {
          var v = b.getAttribute('data-v'), mine = v === vote;
          if (b.hasAttribute('data-drawn')) return;   // a voted button is drawn once
          b.setAttribute('aria-pressed', String(mine)); b.disabled = !!vote; if (vote) b.setAttribute('data-drawn', '');
          if (ctx.listening && !vote) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
          /* No icon before the vote: a tick on "Acceptable" or a cross on "Not acceptable" would read as right and wrong. The chosen button gets the mark of its result. */
          if (mine) { b.classList.add('has-you'); b.setAttribute('data-state', right() ? 'correct' : 'incorrect'); b.innerHTML = SF.mark(right() ? 'correct' : 'incorrect') + ' <span>' + LABEL[v] + '<span class="sf-visually-hidden">, your vote, ' + (right() ? '' : 'not ') + 'the expected answer</span></span><span class="sf-badge sf-badge--' + (right() ? 'correct' : 'incorrect') + ' sf-vote__you" aria-hidden="true">Your vote</span>'; }
          /* After a wrong vote the other button is the expected answer: it is marked, not faded, so the answer can be seen without reading the panel. */
          else if (vote && v === sc.expected) { b.classList.add('is-expected'); b.innerHTML = SF.mark('correct') + ' <span>' + LABEL[v] + '<span class="sf-visually-hidden">, the expected answer</span></span>'; }
        });
        if (!vote) { fb.innerHTML = ''; return; }
        if (fb.getAttribute('data-for') === vote) return;   // already showing: drawing it again would replay its fade-in (a flicker when the Narrator finishes)
        fb.setAttribute('data-for', vote);
        ctx.main.classList.add('sf-main--worded');   // the panel carries the spoken line word for word: no subtitle bar for it
        fb.innerHTML = '<div class="sf-feedback sf-feedback--' + (right() ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(right() ? 'check' : 'x') + ' ' + (right() ? 'That’s right.' : 'Not quite.') + '</div>' +
          '<p class="sf-feedback__body">' + h(sc.vo.text) + '</p><p class="sf-feedback__principle"><b>Principle:</b> <span>' + h(sc.principle) + '</span></p></div>';
      }
      /* While the Narrator speaks for the first time the screen waits: the buttons before a vote, Next after it. */
      function speak(lines, wait, after) { ctx.listen(lines, wait, after, { before: draw }); }
      function ask() { draw(); if (!ctx.seen) ctx.status(PROMPT); }
      /* The instruction has been heard to the end: remember it (a return before voting does not make the learner sit through it again),
         take its last words off the subtitle bar, and tell screen-reader users that the vote is open. */
      function open() { if (!vote) { heard = true; ctx.answer = 'i'; } SF.chrome.subtitle(null); ask(); SF.chrome.announce(PROMPT); }
      function finish(quiet) { draw(); ctx.done(quiet); }
      function feedback(announce) {
        if (announce) SF.chrome.announce((right() ? 'That’s right. ' : 'Not quite. ') + sc.vo.text + ' Principle: ' + sc.principle + '.');
        speak([sc.vo], 'Listen to the feedback, then continue.', finish);
        SF.chrome.show(group, fb);   // on a phone the feedback can be below the fold
      }
      group.addEventListener('click', function (e) {
        var b = e.target.closest('.sf-vote__btn'); if (!b || ctx.listening || vote || b.getAttribute('aria-disabled') === 'true') return;
        vote = b.getAttribute('data-v'); ctx.answer = vote;
        feedback(true);
        var next = document.querySelector('#ftr [data-act="next"]'); if (next) next.focus({ preventScroll: true });   // the pressed button is now disabled: keep keyboard focus on something
      });

      if (vote) feedback(false);                                                     // voted on an earlier visit (or left during the feedback: it plays again before Next opens)
      else if (sc.intro && sc.intro.length && !ctx.seen && !heard) speak(sc.intro, 'Listen, then vote.', open);
      else ask();
    }
  };

  /* Chapter summary: the closing line (its first sentence as the heading, the rest under it: same words, same order), then, once the
     Narrator has finished, the chapter's statements with their expected answers. Nothing is counted: the votes are not scored. */
  SF.templates.summary = {
    layout: 'story', ownAudio: true, mainClass: 't-main--vote sf-main--worded',
    check: function (sc, stop) { if (!Array.isArray(sc.vo) || !sc.vo.length) stop('the summary needs its lines (vo)'); },
    render: function (sc, ctx) {
      var text = sc.vo.map(function (l) { return l.text; }).join(' '), cut = text.indexOf('. ') + 1, set = votesOf(sc);
      var first = cut > 0 ? text.slice(0, cut) : text, rest = cut > 0 ? text.slice(cut + 1) : '';
      ctx.main.innerHTML = '<div class="t-vote t-vote--summary' + (set.length ? '' : ' t-vote--plain') + '"><div class="t-vote__col">' +
        card({ icon: 'list-checks', labelId: 'sm-t', label: '<h1 id="sm-t" class="sf-eyebrow">' + h(sc.eyebrow || 'Summary') + '</h1>',
          body: '<p class="sf-statement__text">' + h(first) + '</p>' + (rest ? '<p class="sf-statement__rest">' + h(rest) + '</p>' : '') }) + '</div>' +
        (set.length ? '<ol class="sf-recap">' + set.map(function (v) {
          return '<li>' + (pic(v.pic, 'sf-recap__pic', v.crop) || '<span class="sf-recap__pic" aria-hidden="true">' + SF.icon(v.icon || 'info') + '</span>') + '<span class="sf-recap__text">' + h(v.statement) + '</span>' +
            '<span class="sf-recap__answer is-' + v.expected + '">' + SF.icon(v.expected === 'a' ? 'check' : 'x') + ' ' + LABEL[v.expected] + '</span></li>'; }).join('') + '</ol>' : '') + '</div>';
      var list = ctx.main.querySelector('.sf-recap');
      if (list && !ctx.seen) list.hidden = true;
      ctx.say(sc.vo, function () { if (list && list.hidden) { list.classList.add('is-arriving'); list.hidden = false; } ctx.done(ctx.seen); });
    }
  };
})();
