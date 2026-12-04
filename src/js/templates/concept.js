/* T08 Concept build (Style guide: FraudTriangle, IdeaRow, PictureOptions, StatementCard, FeedbackPanel). Chapter 2.
   The Narrator builds the fraud triangle: each line brings one side, its name and its idea (a picture and a few key words). Then the
   triangle fills and reads its word, one side is taken away and comes back, and the Narrator asks which part of it strong internal controls address most directly.
   The three pictures come back as the answers. Design: proposal 2 on the Course Screens Board (approved 13 Nov 2026).

   Board "Chapter 2" (approved 2 Dec 2026): while the side is gone the word stays in grey (fraud is harder, not impossible) and, where one idea shows
   at a time, it is the idea of that side; the question is heard before its card arrives with the answers; from `payoff.from` in the feedback the
   answer's side goes dotted (the side the controls take away); when the feedback ends a wrong answer gets its `whyNot` line and the bridge shows.

   Data: { id, template: 'concept', title, unlockNext: 'answered',
           word, source,                                   // the word inside the complete triangle; the line under it
           open: line,                                     // spoken before the first side
           sides: [{ key, name, words, pic, crop, vo: line }],   // in the order they are spoken: left side, base, right side. words: key words from the line, joined with " · "
           all: { vo: line, takeAway: key, from },         // the triangle is complete; from the words `from` the side `takeAway` is dotted until the line ends
           ask: line,                                      // the question: shown on the card word for word
           answer: key, right: line, wrong: line, why: line,     // the verdict line is the feedback's heading, `why` its body
           payoff: { from },                               // optional: from these words of `why` the answer's side goes dotted (at the end of `why` without it)
           whyNot: { key: text },                          // optional, on screen only: a line for each side that is not the answer, shown under the body after a wrong answer when the feedback ends
           bridge,                                         // optional, on screen only: a line under the drawing (after the feedback in one column), shown when the feedback ends
           fact: { text, source, cite } }                  // optional research figure under the body: on-screen text only, never spoken; "Source: <source>, <cite>" (cite in italics)
   Rules: one press answers and cannot be changed; nothing is scored; Next opens when the Narrator has finished the feedback (at once
   on a later visit). The answers are not on the screen until the question has been asked.
   The answer is saved as the side's key; 'i' means the question has been heard and no answer is in yet. */
(function () {
  'use strict';
  var h = SF.h, PROMPT = 'Choose a part of the triangle.';
  /* The drawing: where each side is (viewBox 560 x 380) and where its name sits. */
  var POS = [{ d: 'M112 330 L280 28', cls: 'pressure' }, { d: 'M448 330 L112 330', cls: 'opportunity' }, { d: 'M280 28 L448 330', cls: 'rationalisation' }];
  var has = SF.words.has, startOf = SF.words.startOf;   // share of the line (by words) at which a phrase begins
  function img(s) { return SF.img(s.pic, s.crop); }
  /* Key words: an item goes to the next line whole, with its separator, and breaks inside only when it alone is wider than the row. */
  function words(w) { var a = w.split(' · '); return a.map(function (x, k) { return '<span class="sf-idea__word">' + h(x) + (k < a.length - 1 ? ' ·' : '') + '</span>'; }).join(' '); }
  function num(i) { return '<span class="sf-concept__num" aria-hidden="true">' + (i + 1) + '</span>'; }

  SF.templates.concept = {
    layout: 'story', ownAudio: true, mainClass: 't-main--concept',
    /* Data the drawing cannot show stops the screen with a readable error and an open Next: a half-built or a locked screen would be worse. */
    check: function (sc, stop, warn, line) {
      var all = sc.all || {}, sides = Array.isArray(sc.sides) ? sc.sides : [], keys = sides.map(function (s) { return s && s.key; }), lines = true;
      if (sides.length !== POS.length) stop('the triangle needs exactly three sides');
      sides.forEach(function (s, k) { if (!s || !s.key || !s.name || !s.words || !s.vo || !s.vo.text) { stop('side ' + (k + 1) + ' needs a key, a name, its words and its line'); lines = false; }
        else if (typeof s.lead !== 'string' || !s.lead.trim()) warn('side ' + (k + 1) + ' has no lead line: below 1220 px its idea shows the name alone'); });
      if (keys.indexOf(sc.answer) < 0) stop('answer is not one of the sides');
      if (!all.vo || !all.vo.text || !sc.open || !sc.ask) { stop('a line is missing (open, all.vo or ask)'); lines = false; }
      ['right', 'wrong', 'why'].forEach(function (k) { if (!sc[k] || !sc[k].text) stop('the feedback needs its line "' + k + '"'); });
      if (sc.fact && (!sc.fact.text || !sc.fact.source)) stop('the fact under the feedback needs its text and its source');
      if (sc.payoff && sc.why && sc.why.text && (!sc.payoff.from || startOf(sc.payoff.from, sc.why.text) < 0)) stop('payoff.from must be words from line ' + sc.why.id);
      if (sc.whyNot) keys.forEach(function (k) { if (k && k !== sc.answer && (typeof sc.whyNot[k] !== 'string' || !sc.whyNot[k].trim())) stop('whyNot needs a line for every side that is not the answer (' + k + ')'); });
      if (sc.bridge !== undefined && (typeof sc.bridge !== 'string' || !sc.bridge.trim())) stop('the bridge must be a line of text');
      if (keys.indexOf(all.takeAway) < 0 || all.takeAway === sc.answer) stop('the side taken away must be a side and must not be the answer');
      if (lines && (!all.from || startOf(all.from, all.vo.text) < 0)) stop('all.from must be words from line ' + all.vo.id);
      if (lines) sides.forEach(function (s) { s.words.split(' · ').forEach(function (w) { if (!has(w, s.vo.text)) warn('"' + w + '" is not words from line ' + s.vo.id); }); });
    },
    render: function (sc, ctx) {
      var all = sc.all, sides = sc.sides, keys = sides.map(function (s) { return s.key; });   // the data has been checked (check, below): a screen that cannot be drawn never gets here
      var answer = keys.indexOf(ctx.answer) >= 0 ? ctx.answer : null, heard = ctx.answer === 'i',
          lines = [sc.open].concat(sides.map(function (s) { return s.vo; }), [all.vo, sc.ask]), ALL = sides.length + 1, ASK = ALL + 1,
          away = keys.indexOf(all.takeAway), from = startOf(all.from, all.vo.text), ready = false,
          won = keys.indexOf(sc.answer), payFrom = sc.payoff ? startOf(sc.payoff.from, sc.why.text) : 1, paid = false;

      ctx.main.innerHTML = '<div class="t-concept" data-subtitles="mirror"><h1 class="sf-visually-hidden">' + h(sc.title) + '</h1><div class="t-concept__left">' +
        '<div class="sf-triangle" aria-hidden="true"><div class="sf-triangle__art"><svg viewBox="0 0 560 380"><path class="sf-triangle__fill" d="M112 330 L280 28 L448 330 Z"/><path class="sf-triangle__track" d="M112 330 L280 28 L448 330 Z"/>' +
        sides.map(function (s, i) { return '<path class="sf-triangle__side is-waiting" pathLength="1" d="' + POS[i].d + '"/>' + (i === away || i === won ? '<path class="sf-triangle__dots" d="' + POS[i].d + '"/>' : ''); }).join('') + '</svg>' +
        '<span class="sf-triangle__word">' + h(sc.word) + '</span>' + sides.map(function (s, i) { return '<span class="sf-triangle__pin sf-triangle__pin--' + POS[i].cls + ' is-waiting">' + num(i) + '</span>'; }).join('') + '</div>' +
        sides.map(function (s, i) { return '<div class="sf-triangle__label sf-triangle__label--' + POS[i].cls + ' is-waiting"><span class="sf-triangle__name">' + num(i) + h(s.name) + '</span></div>'; }).join('') + '</div>' +
        '<p class="t-concept__src">' + h(sc.source) + '</p>' +
        /* The build is listed once, so a screen-reader or braille user can read it at their own pace: the drawing only repeats these words. */
        '<div class="sf-visually-hidden">' + lines.slice(0, ASK).map(function (l) { return '<p>' + h(l.speaker) + ': ' + h(l.text) + '</p>'; }).join('') + '</div></div>' +
        '<div class="t-concept__right"><ol class="sf-ideas" aria-hidden="true">' + sides.map(function (s, i) {
          return '<li class="sf-idea is-waiting"><span class="sf-idea__pic">' + img(s) + '</span><div class="sf-idea__words">' + num(i) + '<h2 class="sf-concept__title">' + h(s.name) + '</h2>' + (s.lead ? '<p class="sf-idea__lead">' + h(s.lead) + '</p>' : '') + '<p class="sf-concept__text">' + words(s.words) + '</p></div></li>'; }).join('') + '</ol>' +
        '<section class="sf-statement" hidden><div class="sf-statement__top"><span class="sf-statement__icon" aria-hidden="true">' + SF.icon('circle-help') + '</span><span class="sf-eyebrow" aria-hidden="true">Question</span></div><h2 class="sf-statement__text" id="cb-q">' + h(sc.ask.text) + '</h2></section>' +
        '<div class="sf-picopts" role="group" aria-labelledby="cb-q" hidden>' + sides.map(function (s, i) {
          return '<button type="button" class="sf-picopt" data-side="' + h(s.key) + '"><span class="sf-picopt__pic" aria-hidden="true">' + img(s) + '</span><span class="sf-picopt__name">' + num(i) + '<span>' + h(s.name) + '</span></span></button>'; }).join('') + '</div>' +
        '<div class="t-concept__fb" hidden></div></div>' + (sc.bridge ? '<p class="t-concept__bridge" hidden>' + h(sc.bridge) + '</p>' : '') + '</div>';
      var $ = function (q) { return [].slice.call(ctx.main.querySelectorAll(q)); }, box = ctx.main.querySelector('.t-concept'), tri = box.querySelector('.sf-triangle'),
          paths = $('.sf-triangle__side'), names = $('.sf-triangle__label'), pins = $('.sf-triangle__pin'), ideas = $('.sf-idea'), list = box.querySelector('.sf-ideas'),
          card = box.querySelector('.sf-statement'), opts = box.querySelector('.sf-picopts'), btns = $('.sf-picopt'), fb = box.querySelector('.t-concept__fb'), bridge = box.querySelector('.t-concept__bridge');
      SF.motion.index(list, '.sf-idea');   // MO-15: the idea cards arrive in turn

      /* What the screen shows follows from where the narration is: line i, and how far through it (f, 0 to 1). So Replay rebuilds it. */
      function view(i, f, arrive) {
        var asking = i >= ASK, gone = i === ALL && f >= from, hearing = asking && !ready;   // hearing: the question is being spoken; its card waits, unseen but read, until the line ends
        var together = 0;   // cards filled in one go (a return, a Replay past them): their words rise in turn (MO-15)
        sides.forEach(function (s, k) { if (k < i && ideas[k].classList.contains('is-waiting')) together++; });
        list.classList.toggle('is-together', together > 1);
        sides.forEach(function (s, k) {
          var on = k < i;
          paths[k].classList.toggle('is-waiting', !on); paths[k].classList.toggle('is-removed', gone && k === away); names[k].classList.toggle('is-removed', gone && k === away); names[k].classList.toggle('is-waiting', !on); pins[k].classList.toggle('is-waiting', !on); pins[k].classList.toggle('is-removed', gone && k === away);
          if (on && ideas[k].classList.contains('is-waiting')) ideas[k].classList.add('is-arriving'); if (!on) ideas[k].classList.remove('is-arriving');
          ideas[k].classList.toggle('is-waiting', !on); ideas[k].classList.toggle('is-current', k === i - 1 && i < ALL);
          ideas[k].classList.toggle('is-shown', k === (gone ? away : Math.min(i, sides.length) - 1));   // where one idea shows at a time: the one being spoken, the side taken away while it is gone, then the last one until the question
        });
        tri.classList.toggle('is-full', i >= ALL && !gone && !paid); tri.classList.toggle('is-weak', gone || paid);   // a side gone: the fill goes, the word stays in grey
        if (arrive) { card.classList.add('is-arriving'); list.classList.add('is-leaving'); } if (!asking) list.classList.remove('is-leaving');   // the ideas fade out under the arriving card; on a return they are simply not there
        card.hidden = !asking; card.classList.toggle('is-held', hearing); box.classList.toggle('t-concept--hear', hearing); box.classList.toggle('t-concept--ask', asking && !hearing);
      }
      /* The payoff, once: the answer's side goes dotted and the word grey (the side the controls take away). A wrong choice's side is drawn
         plain again, so the dotted side is the one that stands out; its name and its number keep their cross. */
      function payoff() {
        if (paid || !answer) return; paid = true;
        paths.forEach(function (p) { if (p.getAttribute('data-state') === 'incorrect') p.removeAttribute('data-state'); });
        paths[won].classList.add('is-paid'); tri.classList.remove('is-full'); tri.classList.add('is-weak');
      }
      /* The feedback has ended (now or on an earlier visit): the payoff, then the why-not line of a wrong answer and the bridge. */
      function settle(quiet) { payoff(); var w = fb.querySelector('.t-concept__whynot'), was = !!bridge && bridge.hidden;
        if (w) w.hidden = false; if (bridge) bridge.hidden = false;
        if (!quiet && was) SF.chrome.show(fb, bridge);   // in one column they can arrive below the fold: brought into view once, as they arrive, the feedback's top kept in view
      }
      function mark() {
        if (!answer || fb.getAttribute('data-for')) return;   // drawn once
        fb.setAttribute('data-for', answer);
        var ok = answer === sc.answer;
        sides.forEach(function (s, k) {
          var st = s.key === sc.answer ? 'correct' : s.key === answer ? 'incorrect' : '', mine = s.key === answer, b = btns[k]; b.disabled = true;
          if (!st) return;
          var tick = SF.mark(st);
          paths[k].setAttribute('data-state', st); pins[k].innerHTML = tick;
          names[k].querySelector('.sf-triangle__name').innerHTML = tick + h(s.name); names[k].setAttribute('data-state', st);   // not colour alone: the side's name carries the tick or the cross
          /* The learner's choice is filled; the answer they did not choose is outlined, as on the vote, so only one button looks chosen. */
          if (mine) b.setAttribute('data-state', st); else b.classList.add('is-expected');
          b.querySelector('.sf-picopt__name').innerHTML = tick + '<span>' + h(s.name) +
            '<span class="sf-visually-hidden">' + (mine ? ', your answer' : '') + (st === 'correct' ? ', correct answer' : ', not correct') + '</span></span>';   // read out as "Rationalisation, your answer, not correct"
          if (mine) b.insertAdjacentHTML('beforeend', '<span class="sf-badge sf-badge--' + st + ' sf-picopt__you" aria-hidden="true">Your answer</span>');   // said in words for the eye too, not by the fill alone
        });
        ctx.main.classList.add('sf-main--worded'); box.classList.add('t-concept--done');   // the panel carries the spoken words: no subtitle bar for them
        fb.hidden = false;
        fb.innerHTML = '<div class="sf-feedback sf-feedback--' + (ok ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(ok ? 'check' : 'x') + ' ' + h((ok ? sc.right : sc.wrong).text) + '</div><p class="sf-feedback__body">' + h(sc.why.text) + '</p>' +
          (!ok && sc.whyNot && sc.whyNot[answer] ? '<p class="sf-feedback__body t-concept__whynot" hidden>' + h(sc.whyNot[answer]) + '</p>' : '') +
          (sc.fact ? '<p class="sf-feedback__fact">' + h(sc.fact.text) + ' <span>Source:&nbsp;' + h(sc.fact.source) + (sc.fact.cite ? ', <cite>' + h(sc.fact.cite) + '</cite>' : '') + '</span></p>' : '') + '</div>';
      }
      /* A very short window (the header scrolls with the page): once per visit, as the screen opens, it is brought to the top of the window, so
         the drawing, the idea and the subtitle (or the question and its answers) fit under one another. Not again on Replay: the learner may have scrolled. */
      var topped = false;
      function toTop() { if (topped) return; topped = true; requestAnimationFrame(function () { if (box.isConnected && !ctx.stickyHeader()) window.scrollBy({ top: box.getBoundingClientRect().top - 12, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); }
      /* The question is on the screen with its answers. `arrive`: they have just come in with the end of the question. */
      function ask(arrive) {
        ready = true; view(ASK, 0, arrive);
        if (arrive) opts.classList.add('is-arriving'); opts.hidden = false;
        if (!ctx.seen && !answer) ctx.status(PROMPT);
        if (arrive) SF.chrome.show(card, opts);   // in one column the answers can be below the fold
      }
      function open() {
        if (!answer) { heard = true; ctx.answer = 'i'; }
        /* The build is over: stopping the narration clears the subtitle and leaves nothing to replay over the finished triangle (as on a return visit).
           Focus stays where it is, as on the vote: moving it onto an answer would let a key press meant for Pause answer the question. */
        SF.audio.stop(); ask(true); SF.chrome.announce(PROMPT);
      }
      function feedback(announce) {
        var ok = answer === sc.answer, said = [ok ? sc.right : sc.wrong, sc.why], not = !ok && sc.whyNot ? sc.whyNot[answer] : '', f = sc.fact;
        ask(false); mark();
        /* The words on screen only (the why-not line, the fact and the bridge) are not spoken by the Narrator, so a screen reader gets them here, once */
        if (announce) SF.chrome.announce([said[0].text, said[1].text, not, f ? f.text + ' Source: ' + f.source + (f.cite ? ', ' + f.cite : '') + '.' : '', sc.bridge || ''].filter(Boolean).join(' '));
        ctx.listen(said, 'Listen to the feedback, then continue.', function (quiet) { settle(quiet); ctx.done(quiet); },
          { onProgress: function (l, i, at) { if (i === 1 && at >= payFrom) payoff(); } });
        if (announce) SF.chrome.show(opts, fb);   // the learner's choice stays in view with its feedback
      }
      opts.addEventListener('click', function (e) {
        var b = e.target.closest('.sf-picopt'); if (!b || !ready || answer || b.disabled) return;
        answer = b.getAttribute('data-side'); ctx.answer = answer;
        feedback(true);
        ctx.focusNext();   // the pressed button is now disabled: keep keyboard focus on something
      });

      if (answer) feedback(false);                 // answered on an earlier visit (or left during the feedback: it plays again before Next opens)
      else if (heard || ctx.seen) {      // the question has been heard: it is not replayed
        ask(false); topped = true;
        /* a very short window: the question and its answers are below the header, so they are brought into view as on the first visit */
        requestAnimationFrame(function () { if (box.isConnected && !ctx.stickyHeader()) SF.chrome.show(card, opts); });
      }
      else {
        ctx.listen(lines, 'Listen, then answer.', open, { before: function () { view(0, 0); }, onLine: function (l, i) { if (ready) return; view(i, 0);
          if (i === 0) toTop(); }, onProgress: function (l, i, f) { if (!ready && i === ALL) view(i, f); } });
      }
    }
  };
})();
