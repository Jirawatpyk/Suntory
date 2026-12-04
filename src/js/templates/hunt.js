/* T09 Clue hunt (Chapter 5, c5-hunt; Style guide: Hotspot, ClueCard, ClueCounter, sf-hint, InboxItem "In the clue hunt", ChoicePair;
   board "Chapter 5", approved 4 Dec 2026, defaults D1 to D6; spec CL-01 to CL-12).
   Erica's desk, still, with a marker on everything worth a look: six clues (one for each warning sign the moments showed) and four
   decoys. A find opens its card; the counter counts the clues only; "Show a hint" rings the unfound clue nearest the top left. At six of
   six the question "Would you raise a concern?" appears; the answer ends the hunt and opens Next.

   Data:
     { id, template: 'hunt', title, alt, unlockNext: 'answered', wait,   // wait: the footer's words until the answer
       bg, size, surfaces,                                            // the picture and the words on it, as a scene's (surface.js); flat, no layers
       vo: [line],                                                    // C5-11, as the screen opens; nothing waits for it
       clues: [{ key, label, text, principle, place, aria,           // label: the storyboard's warning sign; place: "Look near …"; aria: what it is
                 x, y } or { …, mail: k }],                          // on the picture in % of it, or the mail row k on Erica's screen
       decoys: [{ key, text, aria, x, y } or { …, mail: k }],
       mails: k-th row of the 'mail' surface (its from, time, subject) is also a card in the list under the picture on a tablet or phone
       question, answers: [{ key, label, right, feedback }],         // two answers, one right
       words: { counter, of, hint, hintLine, possible, found, badge, decoy, principle, all, right, wrong, yours, expected, notExpected } }
   {place}, {what}, {label}, {n} and {of} in words are filled in. Every word is in the data (screens.md).
   Saved: "<one 0/1 per clue>:<answer key or nothing>", so finds survive a reload and a finished hunt reopens finished. */
(function () {
  'use strict';
  var h = SF.h;
  var WORDS = ['counter', 'of', 'hint', 'hintLine', 'possible', 'found', 'badge', 'decoy', 'principle', 'all', 'right', 'wrong', 'yours', 'expected', 'notExpected'];
  function fill(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
  function mailOf(sc) { return (sc.surfaces || []).filter(function (s) { return s.kind === 'mail'; })[0]; }
  /* where a marker sits, in % of the picture: its own place, or by its mail row on the screen in the picture */
  function spot(sc, c) {
    if (c.mail === undefined) return { l: c.x, t: c.y };
    var m = mailOf(sc), M = SF.surface.MAIL, p = SF.surface.point(m, -30, M.bar + M.row * c.mail + M.row / 2);   // on the monitor's frame, just left of its row: clear of the card top right
    return { l: p[0] / sc.size[0] * 100, t: p[1] / sc.size[1] * 100 };
  }
  function read(v, n) { var m = /^([01]*):([a-z]?)$/.exec(String(v || '')); return { found: m ? m[1].slice(0, n) : '', answer: m ? m[2] : '' }; }

  SF.templates.hunt = {
    layout: 'story', mainClass: 't-main--hunt',
    check: function (sc, stop, warn) {
      SF.surface.check(sc, stop);
      if (sc.layers) stop('the hunt is still: no layers');
      var keys = {}, mail = mailOf(sc), num = function (v) { return typeof v === 'number' && v >= 0 && v <= 100; };
      ['clues', 'decoys'].forEach(function (list) {
        if (!Array.isArray(sc[list]) || !sc[list].length) { stop(list + ' must be a list'); return; }
        sc[list].forEach(function (c, k) { var w = list + '[' + k + ']';
          if (!c || typeof c.key !== 'string' || keys[c.key]) { stop(w + ' needs a key of its own'); return; } keys[c.key] = 1;
          if (typeof c.text !== 'string' || typeof c.aria !== 'string') stop(w + ' needs text and aria');
          if (c.mail !== undefined) { if (!mail || !(c.mail >= 0 && c.mail < mail.rows.length && c.mail % 1 === 0)) stop(w + '.mail must be a row of the mail on the screen'); }
          else if (!num(c.x) || !num(c.y)) stop(w + ' needs x and y, from 0 to 100 (% of the picture)');
          if (list === 'clues' && ['label', 'principle', 'place'].some(function (f) { return typeof c[f] !== 'string' || !c[f]; })) stop(w + ' needs label, principle and place'); });
      });
      if (!Array.isArray(sc.answers) || sc.answers.length !== 2 || sc.answers.filter(function (a) { return a && a.right; }).length !== 1 ||
          sc.answers.some(function (a) { return !a || !/^[a-z]$/.test(a.key) || typeof a.label !== 'string' || typeof a.feedback !== 'string'; })) stop('answers must be two { key: one letter, label, feedback }, one of them right');
      if (typeof sc.question !== 'string' || !sc.question) stop('no question');
      if (!sc.words || WORDS.some(function (k) { return typeof sc.words[k] !== 'string'; })) stop('words needs ' + WORDS.join(', '));
      (sc.clues || []).forEach(function (c) { if (c && c.principle && SF.assessment.principles.indexOf(c.principle) < 0) warn('the principle of clue ' + c.key + ' is not one of the nine'); });
    },
    render: function (sc, ctx) {
      var W = sc.words, all = sc.clues.concat(sc.decoys), N = sc.clues.length, saved = read(ctx.answer, N);
      var found = {}, open = null, hinted = null, answer = saved.answer || null;
      sc.clues.forEach(function (c, k) { if (saved.found.charAt(k) === '1' || answer) found[c.key] = true; });
      function byKey(k) { return all.filter(function (c) { return c.key === k; })[0]; }
      function isClue(c) { return sc.clues.indexOf(c) >= 0; }
      function count() { return sc.clues.filter(function (c) { return found[c.key]; }).length; }
      var at = {}; all.forEach(function (c) { at[c.key] = spot(sc, c); });
      /* the hint's order and the Tab order: the scene from the top left, in reading order (rows of a fifth of the picture) */
      function reading(a, b) { var p = at[a.key], q = at[b.key]; return (Math.floor(p.t / 20) - Math.floor(q.t / 20)) || (p.l - q.l); }
      function label(c) { return isClue(c) && found[c.key] ? fill(W.found, { label: c.label }) : fill(W.possible, { what: c.aria }); }
      function button(c, cls) {
        return '<button type="button" class="sf-hotspot' + (cls || '') + '" data-k="' + h(c.key) + '" aria-label="' + h(label(c)) + '">' + SF.icon(isClue(c) && found[c.key] ? 'check' : 'search', 'sf-icon') + '</button>';
      }
      var onPic = all.slice().sort(reading);   // the Tab order: the scene's reading order (CL-01)
      var mail = mailOf(sc);
      ctx.main.innerHTML = '<h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' +
        '<div class="sf-visually-hidden">' + (sc.alt ? '<p>' + h(sc.alt) + '</p>' : '') + SF.surface.said(sc).map(function (t) { return '<p>On screen: ' + h(t) + '</p>'; }).join('') +
          sc.vo.map(function (l) { return '<p>' + h(l.speaker) + ': ' + h(l.text) + '</p>'; }).join('') + '</div>' +
        '<div class="t-hunt"><div class="sf-scene-area t-hunt__wrap"><p class="sf-hint t-hintline" role="status"></p><div class="t-hunt__stage"><div class="t-hunt__panbox"><div class="t-hunt__view"><div class="sf-scene t-hunt__pic">' +
            '<div class="t-hunt__plate" aria-hidden="true">' + SF.surface.plate(sc) + '</div>' +
            onPic.map(function (c) { var p = at[c.key];
              return '<span class="sf-scene__layer t-hot' + (c.mail !== undefined ? ' t-hot--mail' : '') + '" style="left:' + p.l.toFixed(2) + '%;top:' + p.t.toFixed(2) + '%">' + button(c) + '</span>'; }).join('') +
          '</div></div><span class="t-pan" aria-hidden="true">' + SF.icon('chevron-right', 'sf-icon') + '</span></div><div class="t-hunt__side"></div></div></div>' +
          (mail ? '<ul class="t-hunt__mail">' + mail.rows.map(function (r, k) { var c = all.filter(function (x) { return x.mail === k; })[0];
            return '<li class="sf-inbox-item' + (c ? ' sf-inbox-item--clue' : '') + '"><span class="sf-avatar" aria-hidden="true">' + h(r.from.charAt(0)) + '</span><span class="sf-inbox-item__from"><span>' + h(r.from) + '</span><span>' + h(r.time) + '</span></span>' +
              '<span class="sf-inbox-item__subject">' + h(r.subject) + '</span>' + (c ? button(c) : '') + '</li>'; }).join('') + '</ul>' : '') +
          '</div>';
      SF.surface.fit(ctx.main);
      var side = ctx.main.querySelector('.t-hunt__side'), line = ctx.main.querySelector('.t-hintline');
      var hintBtn = function (cls) { return '<button type="button" class="sf-btn sf-btn--hint sf-btn--sm t-hintbtn ' + cls + '" data-hint>' + SF.icon('lightbulb', 'sf-icon sf-icon--sm') + ' <span class="t-hintbtn__label">' + h(W.hint) + '</span></button>'; };
      var dots = ''; for (var k = 0; k < N; k++) dots += '<span></span>';
      var slot = ctx.slot('<div class="sf-clue-counter" role="status"><span>' + h(W.counter) + '</span><span class="sf-clue-counter__dots" aria-hidden="true">' + dots + '</span><span class="t-count"></span></div>' + hintBtn('t-hintbtn--phone'));
      var tool = ctx.tool(hintBtn('t-hintbtn--wide'));

      function cardHtml(c) {
        if (!isClue(c)) return '<div class="sf-clue-card sf-clue-card--decoy"><span class="sf-badge">' + h(W.decoy) + '</span><p class="sf-clue-card__text">' + h(c.text) + '</p></div>';
        return '<div class="sf-clue-card"><span class="sf-badge">' + h(fill(W.badge, { n: sc.clues.indexOf(c) + 1, of: N })) + '</span><p class="sf-clue-card__title">' + h(c.label) + '</p><p class="sf-clue-card__text">' + h(c.text) + '</p>' +
          '<p class="sf-clue-card__principle"><b>' + h(W.principle) + '</b> ' + h(c.principle) + '</p></div>';
      }
      function askHtml() {
        var mine = answer && sc.answers.filter(function (a) { return a.key === answer; })[0];
        return '<section class="t-ask" aria-labelledby="hunt-q"><p class="sf-eyebrow">' + h(W.all) + '</p><h2 id="hunt-q" class="sf-h3">' + h(sc.question) + '</h2>' +
          '<div class="sf-vote" role="group" aria-labelledby="hunt-q">' + sc.answers.map(function (a) {
            var me = answer === a.key, st = me ? (a.right ? 'correct' : 'incorrect') : '', exp = answer && !me && a.right;
            return '<button type="button" class="sf-vote__btn' + (me ? ' has-you' : '') + (exp ? ' is-expected' : '') + '" data-a="' + a.key + '" aria-pressed="' + me + '"' + (st ? ' data-state="' + st + '"' : '') + (answer ? ' disabled' : '') + '>' +
              (me ? SF.mark(st) + ' ' : exp ? SF.mark('correct') + ' ' : '') + '<span>' + h(a.label) +
              (me ? '<span class="sf-visually-hidden">' + h(W.yours) + h(a.right ? W.expected : W.notExpected) + '</span>' : exp ? '<span class="sf-visually-hidden">' + h(W.expected) + '</span>' : '') + '</span></button>'; }).join('') + '</div>' +
          (mine ? '<div class="sf-feedback sf-feedback--' + (mine.right ? 'correct' : 'incorrect') + '" tabindex="-1"><div class="sf-feedback__head">' + SF.icon(mine.right ? 'check' : 'info') + ' ' + h(mine.right ? W.right : W.wrong) + '</div><p class="sf-feedback__body">' + h(mine.feedback) + '</p></div>' : '') + '</section>';
      }
      /* Everything that changes is changed in place: a marker keeps focus, the counter its live node (CL-04, CL-05). */
      var shown = -1;   // the count the counter says: its live text changes only with it, so it is not read again on every press
      function draw() {
        var n = count();
        if (slot && n !== shown) { shown = n; slot.querySelector('.t-count').innerHTML = h(n + ' / ' + N) + '<span class="sf-visually-hidden"> ' + h(W.of) + '</span>';
          [].forEach.call(slot.querySelectorAll('.sf-clue-counter__dots > span'), function (d, k) { d.classList.toggle('is-found', !!found[sc.clues[k].key]); }); }
        [].forEach.call(ctx.main.querySelectorAll('.sf-hotspot[data-k]'), function (b) { var c = byKey(b.getAttribute('data-k')), f = isClue(c) && found[c.key];
          b.classList.toggle('is-found', !!f); b.classList.toggle('is-hinted', hinted === c.key); b.setAttribute('aria-label', label(c));
          var want = f ? 'check' : 'search'; if (b.getAttribute('data-icon') !== want) { b.setAttribute('data-icon', want); b.innerHTML = SF.icon(want, 'sf-icon'); } });
        line.textContent = hinted ? fill(W.hintLine, { place: byKey(hinted).place }) : '';
        side.innerHTML = (open ? cardHtml(open) : '') + (n === N ? askHtml() : '');
        ctx.main.querySelector('.t-hunt').classList.toggle('has-side', !!side.innerHTML);
        [slot, tool].forEach(function (el) { var b = el && el.querySelector('[data-hint]'); if (b) b.hidden = n === N; });   // nothing left to hint at
      }
      function save() { ctx.answer = sc.clues.map(function (c) { return found[c.key] ? '1' : '0'; }).join('') + ':' + (answer || ''); }
      function find(c) {
        var first = isClue(c) && !found[c.key];
        if (isClue(c)) found[c.key] = true;
        if (hinted === c.key) hinted = null;
        open = c; draw(); if (first) save();
        var words = isClue(c) ? [fill(W.badge, { n: sc.clues.indexOf(c) + 1, of: N }), c.label, c.text, W.principle + ' ' + c.principle] : [W.decoy, c.text];
        SF.chrome.announce(words.join('. ').replace(/\.\./g, '.'));   // the card's words, through the course's one live region; focus stays on the marker
        if (window.matchMedia('(max-width: 1023px)').matches) SF.chrome.show(side);   // under the picture: brought into view as far as needed
      }
      function hint() {
        var next = sc.clues.filter(function (c) { return !found[c.key]; }).sort(reading)[0]; if (!next) return;
        hinted = next.key; draw();
        var b = [].filter.call(ctx.main.querySelectorAll('.sf-hotspot[data-k="' + next.key + '"]'), function (x) { return x.getClientRects().length; })[0];
        if (b) pan(b, true);
      }
      /* A phone: the desk pans in its own box (board D4). Only that box moves, never the page: a marker comes into view in it, in the middle
         for a hint, just inside its edge for a Tab. */
      var view = ctx.main.querySelector('.t-hunt__view');
      function pan(b, middle) {
        var hot = b.closest('.t-hot'); if (!hot || view.scrollWidth <= view.clientWidth + 1) return;
        var x = hot.offsetLeft, pad = 40;
        if (middle) view.scrollTo({ left: x - view.clientWidth / 2 });
        else if (x - pad < view.scrollLeft) view.scrollTo({ left: x - pad });
        else if (x + pad > view.scrollLeft + view.clientWidth) view.scrollTo({ left: x + pad - view.clientWidth });
      }
      ctx.main.addEventListener('click', function (e) {
        var b = e.target.closest('.sf-hotspot[data-k]'); if (b) { find(byKey(b.getAttribute('data-k'))); return; }
        var a = e.target.closest('.sf-vote__btn'); if (a && !answer) {
          answer = a.getAttribute('data-a'); open = null; save(); draw();
          var fb = side.querySelector('.sf-feedback'); if (fb) fb.focus({ preventScroll: false });   // read on focus, once
          ctx.done();   // then "You can continue." through the live region
        }
      });
      [slot, tool].forEach(function (el) { if (el) el.addEventListener('click', function (e) { if (e.target.closest('[data-hint]')) hint(); }); });
      view.addEventListener('focusin', function (e) { if (e.target.matches('.sf-hotspot')) pan(e.target, false); });   // a marker reached by Tab
      draw();
      if (answer) ctx.done(true);
    }
  };
})();
