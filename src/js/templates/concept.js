/* T08 Concept build (Style guide: FraudTriangle, IdeaRow, PictureOptions, StatementCard, FeedbackPanel). Chapter 2.
   The Narrator builds the fraud triangle: each line brings one side, its name and its idea (a picture and a few key words). Then the
   triangle fills and reads its word, one side is taken away and comes back, and the Narrator asks which side the company can control.
   The three pictures come back as the answers. Design: proposal 2 on the Course Screens Board (approved 13 Nov 2026).

   Data: { id, template: 'concept', title, unlockNext: 'answered',
           word, source,                                   // the word inside the complete triangle; the line under it
           open: line,                                     // spoken before the first side
           sides: [{ key, name, words, pic, at, vo: line }],   // in the order they are spoken: left side, base, right side. words: key words from the line, joined with " · "
           all: { vo: line, takeAway: key, from },         // the triangle is complete; from the words `from` the side `takeAway` is dotted until the line ends
           ask: line,                                      // the question: shown on the card word for word
           answer: key, right: line, wrong: line, why: line }   // the verdict line is the feedback's heading, `why` its body
   Rules: one press answers and cannot be changed; nothing is scored; Next opens when the Narrator has finished the feedback (at once
   on a later visit). The answers are not on the screen until the question has been asked.
   The answer is saved as the side's key; 'i' means the question has been heard and no answer is in yet. */
(function () {
  'use strict';
  var h = SF.h, PROMPT = 'Choose a side.';
  /* The drawing: where each side is (viewBox 560 x 380) and where its name sits. */
  var POS = [{ d: 'M112 330 L280 28', cls: 'pressure' }, { d: 'M448 330 L112 330', cls: 'opportunity' }, { d: 'M280 28 L448 330', cls: 'rationalisation' }];
  function norm(t) { return t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function has(phrase, line) { return (' ' + norm(line) + ' ').indexOf(' ' + norm(phrase) + ' ') >= 0; }
  /* share of the line (by words) at which a phrase begins */
  function startOf(phrase, line) { var l = norm(line), i = (' ' + l + ' ').indexOf(' ' + norm(phrase) + ' '); return i < 0 ? -1 : (i ? l.slice(0, i).trim().split(' ').length : 0) / l.split(' ').length; }
  function img(s) { return '<img src="' + SF.asset(s.pic) + '" alt=""' + (s.at ? ' style="object-position: ' + s.at + '"' : '') + '>'; }
  function num(i) { return '<span class="sf-concept__num" aria-hidden="true">' + (i + 1) + '</span>'; }

  SF.templates.concept = {
    layout: 'story', ownAudio: true, mainClass: 't-main--concept',
    render: function (sc, ctx) {
      var sides = sc.sides, keys = sides.map(function (s) { return s.key; }),
          answer = keys.indexOf(ctx.answer) >= 0 ? ctx.answer : null, heard = ctx.answer === 'i',
          lines = [sc.open].concat(sides.map(function (s) { return s.vo; }), [sc.all.vo, sc.ask]), ALL = sides.length + 1, ASK = ALL + 1,
          away = keys.indexOf(sc.all.takeAway), from = startOf(sc.all.from, sc.all.vo.text), ready = false, locked = false;
      if (sides.length !== 3) console.error('Concept ' + sc.id + ': the triangle needs three sides');
      if (keys.indexOf(sc.answer) < 0) console.error('Concept ' + sc.id + ': answer is not one of the sides');
      if (away < 0 || sc.all.takeAway === sc.answer) console.error('Concept ' + sc.id + ': the side taken away must be a side and must not be the answer');
      if (from < 0) console.error('Concept ' + sc.id + ': "' + sc.all.from + '" is not in line ' + sc.all.vo.id);
      sides.forEach(function (s) { s.words.split(' · ').forEach(function (w) { if (!has(w, s.vo.text)) console.error('Concept ' + sc.id + ': "' + w + '" is not words from line ' + s.vo.id); }); });

      ctx.main.innerHTML = '<div class="t-concept" data-subtitles><h1 class="sf-visually-hidden">' + h(sc.title) + '</h1><div class="t-concept__left">' +
        '<div class="sf-triangle" aria-hidden="true"><svg viewBox="0 0 560 380"><path class="sf-triangle__fill" d="M112 330 L280 28 L448 330 Z"/><path class="sf-triangle__track" d="M112 330 L280 28 L448 330 Z"/>' +
        sides.map(function (s, i) { return '<path class="sf-triangle__side is-waiting" d="' + POS[i].d + '"/>' + (i === away ? '<path class="sf-triangle__dots" d="' + POS[i].d + '"/>' : ''); }).join('') + '</svg>' +
        '<span class="sf-triangle__word">' + h(sc.word) + '</span>' +
        sides.map(function (s, i) { return '<div class="sf-triangle__label sf-triangle__label--' + POS[i].cls + ' is-waiting"><span class="sf-triangle__name">' + num(i) + h(s.name) + '</span></div>'; }).join('') + '</div>' +
        '<p class="t-concept__src">' + h(sc.source) + '</p>' +
        /* The build is listed once, so a screen-reader or braille user can read it at their own pace: the drawing only repeats these words. */
        '<div class="sf-visually-hidden">' + lines.slice(0, ASK).map(function (l) { return '<p>' + h(l.speaker) + ': ' + h(l.text) + '</p>'; }).join('') + '</div></div>' +
        '<div class="t-concept__right"><ol class="sf-ideas">' + sides.map(function (s, i) {
          return '<li class="sf-idea is-waiting" aria-hidden="true"><span class="sf-idea__pic" aria-hidden="true">' + img(s) + '</span><div class="sf-idea__words">' + num(i) + '<h2 class="sf-concept__title">' + h(s.name) + '</h2><p class="sf-concept__text">' + h(s.words) + '</p></div></li>'; }).join('') + '</ol>' +
        '<section class="sf-statement" hidden><div class="sf-statement__top"><span class="sf-statement__icon" aria-hidden="true">' + SF.icon('circle-help') + '</span><span class="sf-eyebrow" aria-hidden="true">Question</span></div><h2 class="sf-statement__text" id="cb-q">' + h(sc.ask.text) + '</h2></section>' +
        '<div class="sf-picopts" role="group" aria-labelledby="cb-q" hidden>' + sides.map(function (s, i) {
          return '<button type="button" class="sf-picopt" data-side="' + s.key + '"><span class="sf-picopt__pic" aria-hidden="true">' + img(s) + '</span><span class="sf-picopt__name">' + num(i) + '<span>' + h(s.name) + '</span></span></button>'; }).join('') + '</div>' +
        '<div class="t-concept__fb" hidden></div></div></div>';
      var $ = function (q) { return [].slice.call(ctx.main.querySelectorAll(q)); }, box = ctx.main.querySelector('.t-concept'), tri = box.querySelector('.sf-triangle'),
          paths = $('.sf-triangle__side'), names = $('.sf-triangle__label'), ideas = $('.sf-idea'), list = box.querySelector('.sf-ideas'),
          card = box.querySelector('.sf-statement'), opts = box.querySelector('.sf-picopts'), btns = $('.sf-picopt'), fb = box.querySelector('.t-concept__fb');

      /* What the screen shows follows from where the narration is: line i, and how far through it (f, 0 to 1). So Replay rebuilds it. */
      function view(i, f) {
        var asking = i >= ASK, gone = i === ALL && f >= from;
        sides.forEach(function (s, k) {
          var on = k < i;
          paths[k].classList.toggle('is-waiting', !on); paths[k].classList.toggle('is-removed', gone && k === away); names[k].classList.toggle('is-waiting', !on);
          if (on && ideas[k].classList.contains('is-waiting')) ideas[k].classList.add('is-arriving'); if (!on) ideas[k].classList.remove('is-arriving');
          ideas[k].classList.toggle('is-waiting', !on); ideas[k].classList.toggle('is-current', k === i - 1 && i < ALL);
          ideas[k].classList.toggle('is-shown', k === Math.min(i, sides.length) - 1);   // on a phone one idea is shown at a time: the one being spoken, then the last one until the question
          if (on) ideas[k].removeAttribute('aria-hidden'); else ideas[k].setAttribute('aria-hidden', 'true');
        });
        tri.classList.toggle('is-full', i >= ALL && !gone);
        if (asking && card.hidden && locked) card.classList.add('is-arriving');
        if (asking && locked) list.classList.add('is-leaving'); if (!asking) list.classList.remove('is-leaving');   // in the build the ideas fade out under the arriving card; on a return they are simply not there
        if (asking) list.setAttribute('aria-hidden', 'true'); else list.removeAttribute('aria-hidden');
        card.hidden = !asking; box.classList.toggle('t-concept--ask', asking);
      }
      function mark() {
        if (!answer || fb.getAttribute('data-for')) return;   // drawn once
        fb.setAttribute('data-for', answer);
        var ok = answer === sc.answer;
        sides.forEach(function (s, k) {
          var st = s.key === sc.answer ? 'correct' : s.key === answer ? 'incorrect' : '', b = btns[k]; b.disabled = true;
          if (!st) return;
          paths[k].setAttribute('data-state', st); b.setAttribute('data-state', st);
          b.querySelector('.sf-picopt__name').innerHTML = '<span class="sf-picopt__mark" aria-hidden="true">' + SF.icon(st === 'correct' ? 'check' : 'x') + '</span><span>' + h(s.name) +
            '<span class="sf-visually-hidden">' + (s.key === answer ? ', your answer' : '') + (st === 'correct' ? ', the answer' : ', not the answer') + '</span></span>';
        });
        ctx.main.classList.add('sf-main--worded'); box.classList.add('t-concept--done');   // the panel carries the spoken words: no subtitle bar for them
        fb.hidden = false;
        fb.innerHTML = '<div class="sf-feedback sf-feedback--' + (ok ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(ok ? 'check' : 'x') + ' ' + h((ok ? sc.right : sc.wrong).text) + '</div><p class="sf-feedback__body">' + h(sc.why.text) + '</p></div>';
      }
      /* The question is on the screen with its answers. `arrive`: they have just come in with the end of the question. */
      function ask(arrive) {
        ready = true; view(ASK, 0);
        if (arrive) opts.classList.add('is-arriving'); opts.hidden = false;
        if (!ctx.seen && !answer) ctx.status(PROMPT);
      }
      function open() {
        locked = false; if (!answer) { heard = true; ctx.answer = 'i'; }
        SF.chrome.subtitle(null); ask(true); SF.chrome.announce(PROMPT);
        btns[0].focus({ preventScroll: true });
      }
      function feedback(announce) {
        var ok = answer === sc.answer, said = [ok ? sc.right : sc.wrong, sc.why];
        ask(false); mark();
        if (announce) SF.chrome.announce(said[0].text + ' ' + said[1].text);
        locked = !ctx.seen; if (locked) ctx.status('Listen to the feedback, then continue.');
        ctx.say(said, locked ? function () { locked = false; ctx.done(false); } : null);
        if (!locked) ctx.done(true);
        if (fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });   // on a phone the feedback can be below the fold
      }
      opts.addEventListener('click', function (e) {
        var b = e.target.closest('.sf-picopt'); if (!b || !ready || answer || b.disabled) return;
        answer = b.getAttribute('data-side'); ctx.answer = answer;
        feedback(true);
        var next = document.querySelector('#ftr [data-act="next"]'); if (next) next.focus({ preventScroll: true });   // the pressed button is now disabled: keep keyboard focus on something
      });

      if (answer) feedback(false);                 // answered on an earlier visit (or left during the feedback: it plays again before Next opens)
      else if (heard || ctx.seen) ask(false);      // the question has been heard: it is not replayed
      else {
        locked = true; view(0, 0); ctx.status('Listen, then answer.');
        ctx.say(lines, open, { onLine: function (l, i) { if (!ready) view(i, 0); }, onProgress: function (l, i, f) { if (!ready && i === ALL) view(i, f); } });
      }
    }
  };
})();
