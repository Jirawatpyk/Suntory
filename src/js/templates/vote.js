/* T11 Vote (Style guide 2.13.0: StatementCard, VoteToggle, FeedbackPanel) and the chapter summary (StatementCard). Chapter 7.
   Board "Chapter 7" on the Design canvas, approved 5 Dec 2026 (D1-D8).
   One statement per screen (on-screen text, not voiced), beside a first-person picture of its situation in two depths: the room pushes in
   slowly and the thing the statement is about comes nearer and glows once (VT-12; changed 5 Dec 2026 from a clip, after a side-by-side GIF).
   The learner votes Acceptable or Not acceptable; the vote is marked at once, the statement steps down a size and the picture eases to a
   little less colour, and after a beat the feedback slides up under the votes (on a desktop its room opens, so the card moves up with it, not
   at once) and the Narrator reads it. The feedback is the voice-over line, word for word, so no subtitle is shown for it. The card's five steps
   are the learner's own record: a tick where the vote matched, an open ring where it did not. Nothing is scored.

   Data: { id, template: 'vote', unlockNext: 'answered',
           intro: [line, …],                  // optional: spoken before the first vote (C7-01 on statement 1)
           statement,                          // storyboard wording
           expected: 'a' | 'n',                // a = Acceptable, n = Not acceptable
           vo: { id, speaker, text },          // the feedback line
           principle,                          // one of the nine Chapter 3 principles
           pic, crop, icon,                    // the situation's picture (3:2, first person), its crop (SF.img) and icon
           layers: { far, near, glow, at },    // optional: the picture in two depths (tools/scene-layers.py): far, the room (the near thing's
                                               // place filled in); near, the thing alone, at the picture's size; glow, its light (the tool's
                                               // "glow"); at, where it comes nearer from
                                               // (its transform-origin, "x% y%" of the picture's box as cropped on a desktop: the thing's
                                               // bottom, or the box's for a thing held up from the lower edge)
           expectedLabel }                     // the tag on the expected answer after a vote that does not match ("Expected")
         { id, template: 'summary', eyebrow, statementLabel, vo: [line],
           parts: [{ text, links: [n, …] }] }  // the closing line as its phrases, in order (their words together are the line); links: the
                                               // statements (1-based, in the chapter's order) shown beside the phrase with the learner's mark
   Rules: a vote cannot be changed; no answer is scored; Next opens when the Narrator has finished the feedback (at once on a later
   visit). The votes are not on the screen while the instruction is spoken: they arrive when the learner can vote.
   The vote is saved as 'a' or 'n'; 'i' means the instruction has been heard and no vote is in yet. */
(function () {
  'use strict';
  var h = SF.h, LABEL = { a: 'Acceptable', n: 'Not acceptable' }, PROMPT = 'Choose Acceptable or Not acceptable.';
  /* a beat between the vote's mark and its feedback, so the learner holds their answer first (GUIDE review, 5 Dec 2026); none in the tests' fast mode */
  var BEAT = /[?&]fast=1/.test(location.search) ? 0 : 900;
  function votesOf(sc) { return COURSE.screens.filter(function (s) { return s.template === 'vote' && s.chapter === sc.chapter; }); }
  function voteOf(ctx, s) { var a = ctx.answerOf(s.id); return a === 'a' || a === 'n' ? a : null; }
  function pic(src, cls, crop) { return src ? '<span class="' + cls + '" aria-hidden="true">' + SF.img(src, crop) + '</span>' : ''; }
  /* The picture in two depths (MO-16, as in Chapters 5 and 6): stacked at rest they are the picture. Over them, the near thing's glow
     (its shape in yellow, grown and blurred by the tool, cut away over the thing's inside), so it shows as light around the thing and on its
     soft edge, never over the thing itself; only opacity and transform animate (course.css). */
  function depth(sc) {
    var L = sc.layers, one = function (src, cls) {
      return '<img class="' + cls + '" src="' + h(SF.asset(src)) + '" alt="" style="object-position: ' + h(sc.crop || '50% 50%') + '; transform-origin: ' + h(L.at) + '">'; };
    return '<span class="t-vote__pic" aria-hidden="true"><span class="t-vote__depth">' + one(L.far, 't-vote__far') + one(L.near, 't-vote__near') + one(L.glow, 't-vote__glow') + '</span></span>';
  }
  /* The learner's record: one step per statement of the chapter. Voted: a tick where the vote matched, an open ring where it did not
     (not a cross: the record must not read as a tally of failures). The current one is ringed. Decoration: the heading says which it is. */
  function record(set, sc, ctx) {
    return '<ol class="t-vote__steps" aria-hidden="true">' + set.map(function (s) {
      var v = voteOf(ctx, s), cls = s === sc ? ' is-current' : '';
      if (v) cls += v === s.expected ? ' is-ok' : ' is-off';
      return '<li class="t-vote__step' + cls + '">' + (v && v === s.expected ? SF.icon('check') : '') + '</li>';
    }).join('') + '</ol>';
  }
  /* StatementCard: an icon, a label, then the words (and on the vote, the record). */
  function card(o) {
    return '<section class="sf-statement"' + (o.labelId ? ' aria-labelledby="' + o.labelId + '"' : '') + '><div class="sf-statement__top">' + (o.icon ? '<span class="sf-statement__icon" aria-hidden="true">' + SF.icon(o.icon) + '</span>' : '') +
      o.label + (o.steps || '') + '</div>' + o.body + '</section>';
  }
  function checkLayers(L, sc, stop) {
    if (L === undefined) return;
    if (!L || ['far', 'near', 'glow', 'at'].some(function (k) { return typeof L[k] !== 'string' || !L[k]; })) stop('layers must be { far, near, glow, at }');
    else if (!sc.pic) stop('layers need their picture (pic): the summary shows it');
    else if (!/^\d+(\.\d+)?% \d+(\.\d+)?%$/.test(L.at) || L.at.split(' ').some(function (v) { return parseFloat(v) > 100; })) stop('layers.at must be "x% y%" within the picture (0 to 100)');
  }
  SF.templates.vote = {
    texts: function (sc, add) { add('vote tag', sc.expectedLabel); },   // for the course data check's limits (engine.js LIMITS, LY-21)
    layout: 'story', ownAudio: true, mainClass: 't-main--vote',
    check: function (sc, stop, warn, line) {
      if (sc.expected !== 'a' && sc.expected !== 'n') stop('expected must be a or n');
      if (!sc.statement) stop('no statement'); line(sc.vo, 'the feedback line'); (sc.intro || []).forEach(function (l) { line(l, 'an intro line'); });
      if (SF.assessment.principles.indexOf(sc.principle) < 0) warn('principle is not one of the nine');
      checkLayers(sc.layers, sc, stop); if (sc.clip !== undefined) stop('a vote has no clip: its picture is in depths (layers)');
      if (typeof sc.expectedLabel !== 'string' || !sc.expectedLabel) stop('needs expectedLabel');
    },
    render: function (sc, ctx) {
      var set = votesOf(sc), n = set.indexOf(sc) + 1,
          vote = ctx.answer === 'a' || ctx.answer === 'n' ? ctx.answer : null, heard = ctx.answer === 'i', told = !!vote;

      /* The instruction's subtitle sits over the picture's lower edge (data-subtitles), as it does on a scene. */
      ctx.main.innerHTML = '<div class="t-vote' + (sc.pic ? '' : ' t-vote--plain') + (vote ? ' is-voted t-vote--seen' : '') + '" data-subtitles>' + (sc.layers ? depth(sc) : pic(sc.pic, 't-vote__pic', sc.crop)) + '<div class="t-vote__col">' +
        card({ icon: sc.icon, steps: record(set, sc, ctx), label: '<span class="sf-eyebrow" aria-hidden="true">Statement ' + n + ' of ' + set.length + '</span>',
          body: '<h1 id="vt-t" class="sf-statement__text' + (sc.statement.length > 120 ? ' is-long' : '') + '"><span class="sf-visually-hidden">Statement ' + n + ' of ' + set.length + ': </span>' + h(sc.statement) + '</h1>' }) +
        '<div class="sf-vote" role="group" aria-labelledby="vt-t">' + ['a', 'n'].map(function (v) {
          return '<button type="button" class="sf-vote__btn" data-v="' + v + '" aria-pressed="false"><span>' + LABEL[v] + '</span></button>'; }).join('') +
        '</div><div class="t-vote__fb"></div></div></div>';
      var root = ctx.main.querySelector('.t-vote'), group = root.querySelector('.sf-vote'), btns = [].slice.call(group.children), fb = root.querySelector('.t-vote__fb');

      function right() { return vote === sc.expected; }
      function draw() {
        /* While the instruction is spoken the votes are not there at all: a button that cannot be pressed reads as a broken screen. */
        var wait = ctx.listening && !vote; if (!wait && group.hidden) group.classList.add('is-arriving'); group.hidden = wait;
        btns.forEach(function (b) {
          var v = b.getAttribute('data-v'), mine = v === vote;
          if (b.hasAttribute('data-drawn')) return;   // a voted button is drawn once
          b.setAttribute('aria-pressed', String(mine)); b.disabled = !!vote; if (vote) b.setAttribute('data-drawn', '');
          if (ctx.listening && !vote) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
          /* No icon before the vote: a tick on "Acceptable" or a cross on "Not acceptable" would read as right and wrong. The chosen button gets
             the mark of its result and a "Your vote" tag; after a vote that does not match, the other button is the expected answer, marked and
             tagged too, so the two are told apart in words (on a tablet and a desktop the tags sit on the button's top edge, course.css). */
          if (mine) { b.classList.add('has-you'); b.setAttribute('data-state', right() ? 'correct' : 'incorrect'); b.innerHTML = SF.mark(right() ? 'correct' : 'incorrect') + ' <span>' + LABEL[v] + '<span class="sf-visually-hidden">, your vote, ' + (right() ? '' : 'not ') + 'the expected answer</span></span><span class="sf-badge sf-badge--' + (right() ? 'correct' : 'incorrect') + ' sf-vote__you" aria-hidden="true">Your vote</span>'; }
          else if (vote && v === sc.expected) { b.classList.add('is-expected', 'has-you'); b.innerHTML = SF.mark('correct') + ' <span>' + LABEL[v] + '<span class="sf-visually-hidden">, the expected answer</span></span><span class="sf-badge sf-badge--correct sf-vote__you t-vote__expected" aria-hidden="true">' + h(sc.expectedLabel) + '</span>'; }
        });
        if (vote && !root.classList.contains('is-voted')) { root.classList.add('is-voted'); root.querySelector('.t-vote__steps').outerHTML = record(set, sc, ctx); }   // once: drawn again it would replay its arrival
        if (!vote || !told) { fb.innerHTML = ''; return; }
        if (fb.getAttribute('data-for') === vote) return;   // already showing: drawing it again would replay its arrival (a flicker when the Narrator finishes)
        fb.setAttribute('data-for', vote);
        ctx.main.classList.add('sf-main--worded');   // the panel carries the spoken line word for word: no subtitle bar for it
        fb.innerHTML = '<div class="t-vote__fbin"><div class="sf-feedback sf-feedback--' + (right() ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(right() ? 'check' : 'x') + ' ' + (right() ? 'That’s right.' : 'Not quite.') + '</div>' +
          '<p class="sf-feedback__body">' + h(sc.vo.text) + '</p><p class="sf-feedback__principle"><b>Principle:</b> <span>' + h(sc.principle) + '</span></p></div></div>';
      }
      /* Once the feedback's room has opened (on a desktop with motion it eases open, course.css; elsewhere it is there at once), the row
         stops clipping, so the panel's shadow shows, and the panel is brought into view: measured before it had opened, it would have no height. */
      function opened(then) {
        SF.motion.transitioned(fb, 'grid-template-rows', function () { if (!root.isConnected) return; fb.classList.add('is-open'); then(); });
      }
      /* While the Narrator speaks for the first time the screen waits: the buttons before a vote, Next after it. */
      function speak(lines, wait, after) { ctx.listen(lines, wait, after, { before: draw }); }
      function ask() { draw(); if (!ctx.seen) ctx.status(PROMPT); }
      /* The instruction has been heard to the end: remember it (a return before voting does not make the learner sit through it again),
         take its last words off the subtitle bar, and tell screen-reader users that the vote is open. */
      function open() { if (!vote) { heard = true; ctx.answer = 'i'; } ctx.subtitle(null); ask(); ctx.announce(PROMPT); }
      function finish(quiet) { draw(); ctx.done(quiet); }
      function feedback(announce) {
        told = true;
        if (announce) ctx.announce((right() ? 'That’s right. ' : 'Not quite. ') + sc.vo.text + ' Principle: ' + sc.principle + '.');
        speak([sc.vo], 'Listen to the feedback, then continue.', finish);
        opened(function () { ctx.show(group, fb); });   // on a phone the feedback can be below the fold
      }
      /* the beat: the panel and the line wait while the screen is held by Pause, and never start on a screen that has been left */
      function afterBeat() { if (!ctx.isCurrent() || !root.isConnected) return;   // left, or the same screen drawn again (a quick Back and Next): that render has its own feedback
        if (ctx.held()) { setTimeout(afterBeat, 200); return; } feedback(true); }
      group.addEventListener('click', function (e) {
        var b = e.target.closest('.sf-vote__btn'); if (!b || ctx.listening || vote || b.getAttribute('aria-disabled') === 'true') return;
        vote = b.getAttribute('data-v'); ctx.answer = vote;
        ctx.audio.stop(); ctx.syncPause();   // nothing to replay during the beat (AU-07): Replay would bring back the instruction, which the feedback would cut
        SF.sound.verdict(vote === sc.expected);   // as the Mark shows it (AU-31); after the voice is stopped, so never counted as over it
        draw(); if (!ctx.seen) ctx.status('Listen to the feedback, then continue.');
        ctx.focusNext();   // the pressed button is now disabled: keep keyboard focus on something
        if (BEAT) setTimeout(afterBeat, BEAT); else feedback(true);
      });

      if (vote) feedback(false);                                                     // voted on an earlier visit (or left during the feedback: it plays again before Next opens)
      else if (sc.intro && sc.intro.length && !ctx.seen && !heard) speak(sc.intro, 'Listen, then vote.', open);
      else ask();
    }
  };

  /* Chapter summary: the closing line as its phrases, in its own order, each lit while it is spoken; beside each phrase, the statements
     that belong to it with the learner's own mark (a tick where the vote matched, an open ring where it did not). Nothing is counted:
     the votes are not scored. The phrases arrive as they are spoken; on a later visit everything is there at once. */
  SF.templates.summary = {
    texts: function (sc, add) { if (typeof sc.statementLabel === 'string') add('statement chip', sc.statementLabel.replace('{n}', '5')); },   // for the course data check's limits (engine.js LIMITS, LY-21)
    layout: 'story', ownAudio: true, mainClass: 't-main--vote sf-main--worded',
    check: function (sc, stop, warn) {
      if (!Array.isArray(sc.vo) || !sc.vo.length) { stop('the summary needs its lines (vo)'); return; }
      if (!Array.isArray(sc.parts) || !sc.parts.length) { stop('the summary needs its parts'); return; }
      var line = sc.vo.map(function (l) { return l && l.text; }).join(' ');
      if (SF.words.norm(sc.parts.map(function (p) { return p && p.text; }).join(' ')) !== SF.words.norm(line)) warn('the parts together must be the line, word for word');
      sc.parts.forEach(function (p, k) { if (!p || !Array.isArray(p.links)) stop('part ' + (k + 1) + ' must be { text, links }'); });
      if (typeof sc.statementLabel !== 'string' || sc.statementLabel.indexOf('{n}') < 0) stop('statementLabel must hold {n}');
    },
    render: function (sc, ctx) {
      var set = votesOf(sc), line = sc.vo.map(function (l) { return l.text; }).join(' ');
      function chip(n) {
        var s = set[n - 1]; if (!s) return '';
        var v = voteOf(ctx, s), mark = !v ? '' : v === s.expected ? SF.mark('correct', ', your vote matched') : '<span class="t-vote__off" aria-hidden="true"></span><span class="sf-visually-hidden">, your vote did not match</span>';
        return '<li class="t-vote__chip">' + pic(s.pic, 't-vote__chip-pic', s.crop) + '<span class="t-vote__chip-icon" aria-hidden="true">' + SF.icon(s.icon || 'info') + '</span>' +
          '<span class="t-vote__chip-name">' + h(sc.statementLabel.replace('{n}', n)) + '<span class="sf-visually-hidden">: ' + h(s.statement) + '</span></span>' + mark + '</li>';   // the statement itself for screen readers: the picture that names it is decoration
      }
      ctx.main.innerHTML = '<div class="t-vote t-vote--summary"><div class="t-vote__col">' +
        card({ icon: 'list-checks', labelId: 'sm-t', label: '<h1 id="sm-t" class="sf-eyebrow">' + h(sc.eyebrow || 'Summary') + '</h1>',
          body: '<ol class="t-vote__parts">' + sc.parts.map(function (p, k) {
            return '<li class="t-vote__part' + (k === 0 ? ' t-vote__part--lead' : '') + '"><p class="t-vote__phrase"><span>' + h(p.text) + '</span></p>' +
              (p.links.length ? '<ul class="t-vote__chips">' + p.links.map(chip).join('') + '</ul>' : '') + '</li>';
          }).join('') + '</ol>' }) + '</div></div>';
      var parts = [].slice.call(ctx.main.querySelectorAll('.t-vote__part')), starts = sc.parts.map(function (p) { return SF.words.from(p.text, line); });
      /* f: how far through the line (0..1); now: everything at once, nothing lit */
      function at(f, now) {
        parts.forEach(function (el, k) {
          var from = starts[k], to = k + 1 < starts.length ? starts[k + 1] : 1.01, on = now || f >= from;
          if (on && !el.classList.contains('is-on')) {
            el.classList.add('is-on');
            if (!now && ctx.phone()) el.scrollIntoView({ block: 'nearest', behavior: SF.motion.on() ? 'smooth' : 'auto' });   // on a phone the phrase being spoken is brought into view
          }
          el.classList.toggle('is-said', !now && f >= from && f < to);
        });
      }
      if (ctx.seen) at(1, true);
      ctx.say(sc.vo, function () { at(1, true); ctx.done(ctx.seen); }, { onLine: function () { at(0); }, onProgress: function (_line, _i, f) { at(f); } });
    }
  };
})();
