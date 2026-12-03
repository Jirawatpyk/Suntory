/* T07 Character choice (Style guide: CharacterChoice, StatementCard, FeedbackPanel). Chapter 1, "Who do you think it is?".
   Design: option A of the board row T07 (approved by Tao on 1 Dec 2026): the question card above four person cards; four in a row
   from 1024 px, two by two below that; on a phone the pictures are short (head and shoulders) so the question and the four cards fit.

   Data: { id, template: 'character', unlockNext: 'answered',
           question,                                   // on-screen, the words of the last intro line
           people: [{ name, role, pic, clip }, …],     // four; pic = a cut-out of the whole figure (the card shows its head and shoulders); none yet = a grey stand-in
                                                       // clip (optional): { src (path without extension: a .webm and an .mp4 ship), scale, lift }, the portrait brought to life (MO-11)
           intro: [line, …],                           // spoken before the choice; a line with `who: k` marks person k as the one being introduced
           vo: [line, …],                              // spoken after the choice, the same for every choice; shown in the panel word for word
           reveal: k, revealAt: lineIndex,             // the person revealed, and the vo line that reveals them
           lead, revealBadge,                          // optional, on screen only: the question card's strip while the four are introduced; the revealed card's badge
           fact: { text, source, cite, note } }        // optional, on screen only: a research figure, shown with the last feedback line (board "Chapter 1", 2 Dec 2026)
   Rules: one press chooses and the choice cannot be changed; no choice is wrong and nothing is scored; the answer is saved as the
   person's index ('0' to '3'); 'i' means the intro has been heard and no choice is in yet. */
(function () {
  'use strict';
  var h = SF.h, PROMPT = 'Choose one person.';
  SF.templates.character = {
    layout: 'story', ownAudio: true, mainClass: 't-main--who',
    check: function (sc, stop, warn, line) {
      if (!sc.question) stop('no question');
      if (!Array.isArray(sc.people) || sc.people.length < 2) stop('people: at least two');
      sc.people.forEach(function (p, k) { if (!p || !p.name || !p.role) stop('person ' + (k + 1) + ' needs a name and a role'); });
      if (!Array.isArray(sc.intro) || !sc.intro.length) stop('no intro lines'); else sc.intro.forEach(function (l) { line(l, 'an intro line'); if (l && 'who' in l && !(l.who >= 0 && l.who < sc.people.length)) stop(l.id + ': who must be the index of a person'); });
      if (sc.intro && sc.intro.length && sc.intro[sc.intro.length - 1].text !== sc.question) warn('the question is not the words of the last intro line');
      if (!Array.isArray(sc.vo) || !sc.vo.length) stop('no feedback lines');
      if (!(sc.reveal >= 0 && sc.reveal < sc.people.length)) stop('reveal must be the index of a person');
      if (!(sc.revealAt >= 0 && sc.revealAt < sc.vo.length)) stop('revealAt must be the index of a feedback line');
      if (sc.fact && !(sc.fact.text && sc.fact.source)) stop('fact needs a text and a source');
      sc.people.forEach(function (p, k) { var c = p && p.clip; if (c && !(c.src && c.scale > 0 && c.lift >= 0 && p.pic)) stop('person ' + (k + 1) + ': a clip needs a picture, a src, a scale and a lift'); });
    },
    render: function (sc, ctx) {
      var saved = ctx.answer, pick = /^\d$/.test(saved || '') && +saved < sc.people.length ? +saved : null, heard = saved === 'i', revealed = false, bridge = false;
      /* The question waits until it is asked: while the four are introduced (the first time) the card is a strip with the lead (CC-01). */
      var strip = !!sc.lead && pick === null && !heard && !ctx.seen;
      var text = sc.vo[0].text, cut = text.indexOf('. ') + 1;
      ctx.main.innerHTML = '<div class="t-who">' +
        '<section class="sf-statement t-who__q' + (strip ? ' sf-statement--strip' : '') + '">' + (sc.lead ? '<span class="sf-statement__lead sf-eyebrow sf-eyebrow--lg" aria-hidden="true">' + h(sc.lead) + '</span>' : '') + '<div class="sf-statement__top"><span class="sf-statement__icon" aria-hidden="true">' + SF.icon('circle-help') + '</span><span class="sf-eyebrow" aria-hidden="true">Question</span></div>' +
        '<h1 id="who-q" class="sf-statement__text">' + h(sc.question) + '</h1></section>' +
        '<div class="sf-characters t-who__cards" role="group" aria-labelledby="who-q">' + sc.people.map(function (p, k) {
          return '<button type="button" class="sf-character t-who__card" data-k="' + k + '" aria-pressed="false"><span class="sf-character__portrait t-who__pic" aria-hidden="true">' +
            (p.pic ? SF.img(p.pic) : '<span class="sf-avatar">' + h(p.name.charAt(0)) + '</span>') + '</span>' +
            '<span class="sf-character__text t-who__words"><span class="sf-character__name t-who__name">' + h(p.name) + '</span><span class="sf-visually-hidden">, </span><span class="sf-character__role t-who__role">' + h(p.role).split(' · ').join('\u00a0· ') + '</span><span class="t-who__sr sf-visually-hidden"></span><span class="t-who__tags" aria-hidden="true"></span></span></button>'; }).join('') + '</div>' +
        '<div class="t-who__fb"></div></div>';
      if (strip) ctx.main.classList.add('t-main--strip');   // the subtitle's slot on a desktop (CC-07)
      var cards = [].slice.call(ctx.main.querySelectorAll('.t-who__card')), group = ctx.main.querySelector('.t-who__cards'), fb = ctx.main.querySelector('.t-who__fb');

      /* Motion (board "Motion", rows 3 and 4): the cards are dealt in turn (MO-10, the stylesheet); each portrait comes to life once while
         that person is introduced, and again under the pointer or keyboard focus while the learner chooses, one at a time (MO-11). */
      SF.motion.index(group, '.t-who__card');
      var clips = cards.map(function (c, k) { var p = sc.people[k]; return p.clip && p.pic ? SF.motion.portrait(c.querySelector('.t-who__pic img'), p.clip) : null; });
      function play(k) { clips.forEach(function (x, j) { if (x && j !== k) x.stop(); }); if (clips[k]) clips[k].play(); }
      function still() { clips.forEach(function (x) { if (x) x.stop(); }); }
      function choosable(c) { return !c.disabled && c.getAttribute('aria-disabled') !== 'true'; }
      cards.forEach(function (c, k) {
        if (!clips[k]) return;
        c.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch' && choosable(c)) play(k); });   // a tap chooses; it does not play
        c.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch' && choosable(c)) clips[k].stop(); });
        c.addEventListener('focus', function () { var kb = false; try { kb = c.matches(':focus-visible'); } catch (e) {} if (kb && choosable(c)) play(k); });
        c.addEventListener('blur', function () { if (choosable(c)) clips[k].stop(); });
      });

      function current(k) { cards.forEach(function (c, j) { c.classList.toggle('is-current', j === k); }); if (k >= 0) play(k); else still(); }   // no one introduced (the narrator's lines, a Replay from the start): no portrait moves
      function mark() {
        cards.forEach(function (c, k) {
          var mine = k === pick, rev = revealed && k === sc.reveal, words = [];
          c.setAttribute('aria-pressed', String(mine)); c.disabled = pick !== null;
          if (ctx.listening && pick === null) { c.setAttribute('aria-disabled', 'true'); c.setAttribute('aria-describedby', 'ftr-status'); } else { c.removeAttribute('aria-disabled'); c.removeAttribute('aria-describedby'); }   // the reason, "Listen, then choose."
          /* the reveal (CharacterChoice): the person revealed gets the signal ring, the others fade; at the bridge (the last line) all four come back */
          if (rev) c.setAttribute('data-state', 'revealed'); else if (revealed && !bridge) c.setAttribute('data-state', 'faded'); else c.removeAttribute('data-state');
          if (mine) words.push('your choice'); if (rev) words.push('it was ' + sc.people[k].name);
          c.querySelector('.t-who__sr').textContent = words.length ? ', ' + words.join(', ') : '';
          c.querySelector('.t-who__tags').innerHTML = (mine ? '<span class="sf-badge sf-badge--tag t-who__you">Your choice</span>' : '') + (rev ? '<span class="sf-badge t-who__it">' + h(sc.revealBadge || 'It was ' + sc.people[k].name) + '</span>' : '');
        });
      }
      /* The panel holds the feedback lines word for word (no subtitle bar for them): the first sentence as its head, each line as it is spoken. */
      /* The panel is drawn once, with the first line; each later line is added to it. Drawing it again would replay its fade-in (a flicker). */
      function panel(upTo) {
        var box = fb.querySelector('.t-who__panel');
        if (!box) { fb.innerHTML = '<div class="sf-feedback sf-feedback--guide t-who__panel"><div class="sf-feedback__head">' + h(cut > 0 ? text.slice(0, cut) : text) + '</div></div>'; box = fb.firstChild; }
        for (var j = box.querySelectorAll('[data-line]').length; j <= upTo; j++) {
          var t = j === 0 ? (cut > 0 ? text.slice(cut + 1) : '') : sc.vo[j].text;
          box.insertAdjacentHTML('beforeend', '<p class="sf-feedback__body' + (j && box.isConnected && j === upTo ? ' is-arriving' : '') + '" data-line="' + j + '"' + (t ? '' : ' hidden') + '>' + h(t) + '</p>');
        }
      }
      var shown = -1;
      /* A new line in the panel (and the reveal) is brought into view: on a phone the panel grows below the fold and there is no subtitle bar.
         It waits for the pictures to finish getting shorter, or the page would be moved by the old heights. */
      function view() { setTimeout(function () { var box = fb.firstChild; SF.chrome.show(box, (box && box.lastElementChild) || fb); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sf-dur-base')) || 240) + 80); }   // the pictures' transition (--sf-dur-base) and a little more
      function upTo(j) {
        if (j <= shown) return; shown = j; panel(j);
        if (j >= sc.revealAt && !revealed) { revealed = true; mark(); }
        if (j === sc.vo.length - 1 && !bridge) {   // the bridge: all four at full strength again, and the research figure under the feedback (CC-06)
          bridge = true; ctx.main.querySelector('.t-who').classList.add('is-bridge'); mark();
          var f = sc.fact; if (f) fb.firstChild.insertAdjacentHTML('beforeend', '<p class="sf-feedback__fact">' + h(f.text) + ' <span>Source: ' + h(f.source) + (f.cite ? '<span class="t-who__cite">, <cite>' + h(f.cite) + '</cite></span>' : '') + (f.note ? ' (' + h(f.note) + ')' : '') + '.</span></p>');
        }
        view();
      }
      /* the question has been asked: the full card. With motion on, what sits below it slides down from where it was (MO-12): the card
         takes its height at once, and the cards above it uncover it from the top down, so it seems to grow; transform only (MO-01). */
      function unstrip() {
        var q = ctx.main.querySelector('.t-who__q'); if (!q.classList.contains('sf-statement--strip')) return;
        var moving = SF.motion.on() ? [group, fb].filter(function (el) { return el.offsetParent && el.animate; }) : [], was = moving.map(function (el) { return el.getBoundingClientRect().top; });
        q.classList.remove('sf-statement--strip'); if (!moving.length) q.classList.add('is-arriving'); ctx.main.classList.remove('t-main--strip');   // with the slide the card stays solid and only its words fade in
        moving.forEach(function (el, j) {
          var d = was[j] - el.getBoundingClientRect().top;
          if (Math.abs(d) >= 1) el.animate([{ translate: '0 ' + d.toFixed(1) + 'px' }, { translate: '0 0' }], { duration: SF.motion.ms('--sf-dur-word'), easing: SF.motion.token('--sf-ease-out') });
        });
        /* the question's words fade in once the cards have slid half way, so they are never seen half covered by a card (chosen 3 Dec 2026) */
        if (moving.length) [].forEach.call(q.querySelectorAll('.sf-statement__top, .sf-statement__text'), function (el) {
          el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SF.motion.ms('--sf-dur-base'), delay: SF.motion.ms('--sf-dur-word') / 2, easing: SF.motion.token('--sf-ease-out'), fill: 'backwards' });
        });
      }
      function ask() { unstrip(); mark(); if (!ctx.seen) ctx.status(PROMPT); }
      function open() { if (pick === null) { heard = true; ctx.answer = 'i'; } current(-1); SF.chrome.subtitle(null); ask(); SF.chrome.announce(PROMPT); }
      function feedback(announce) {
        current(-1); still(); unstrip();   // a choice made while the intro was replayed: the outline of the person introduced goes; nothing moves while the feedback is read
        ctx.main.classList.add('sf-main--worded'); ctx.main.querySelector('.t-who').classList.add('is-chosen');   // shorter pictures make room for the panel
        upTo(0);
        if (announce) SF.chrome.announce(sc.vo[0].text);
        ctx.listen(sc.vo, 'Listen, then continue.', function () { sc.vo.forEach(function (l, j) { upTo(j); }); mark(); ctx.done(arguments[0]); },
          { before: mark, onLine: function (l, j) { if (j > 0 && announce !== null) SF.chrome.announce(sc.vo[j].text); upTo(j); } });
      }
      group.addEventListener('click', function (e) {
        var c = e.target.closest('.t-who__card'); if (!c || ctx.listening || pick !== null || c.getAttribute('aria-disabled') === 'true') return;
        pick = +c.getAttribute('data-k'); ctx.answer = String(pick);
        feedback(true);
        ctx.focusNext();   // the pressed card is now disabled: keep keyboard focus on something
      });

      if (pick !== null) feedback(null);                       // chose on an earlier visit (or left during the feedback: it plays again before Next opens)
      else if (!ctx.seen && !heard) ctx.listen(sc.intro, 'Listen, then choose.', open, { before: mark, onLine: function (l, j) { var w = sc.intro[j] && sc.intro[j].who; current(w >= 0 ? w : -1); } });
      else ask();
    }
  };
})();
