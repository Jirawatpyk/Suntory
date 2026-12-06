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
       words: { counter, of, hint, hintLine, possible, found, badge, decoy, principle, all, then, right, wrong, yours, expected, notExpected } }   // then: the footer's words once all are found
   {place}, {what}, {label}, {n} and {of} in words are filled in. Every word is in the data (screens.md).
   Saved: "<one 0/1 per clue>:<answer key or nothing>", so finds survive a reload and a finished hunt reopens finished.
   Motion (with motion on; nothing of it on a reload, which opens at rest): the old card fades where it was before the next one comes in; under
   the picture (a tablet or phone) the panel's room grows or shrinks to its new height, so what is under it moves with it instead of jumping,
   and the card is brought into view once it has opened; the hint line fades in and out, and on a phone, where it sits above the desk, its
   room opens and closes too (user, 6 Dec 2026). The panel never stays half way under Pause (data-finish-on-hold, motion.js hold()). */
(function () {
  'use strict';
  var h = SF.h;
  var WORDS = ['counter', 'of', 'hint', 'hintLine', 'possible', 'found', 'badge', 'decoy', 'principle', 'all', 'then', 'right', 'wrong', 'yours', 'expected', 'notExpected'];
  function fill(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
  function mailOf(sc) { return (sc.surfaces || []).filter(function (s) { return s.kind === 'mail'; })[0]; }
  /* where a marker sits, in % of the picture: its own place, or by its mail row on the screen in the picture */
  function spot(sc, c) {
    if (c.mail === undefined) return { l: c.x, t: c.y };
    /* on the monitor's frame, left of its row (clear of the card top right); every other row further out, so two markers never overlap: the
       rows are closer together than a marker is tall (ui review, 4 Dec 2026) */
    var m = mailOf(sc), M = SF.surface.MAIL, p = SF.surface.point(m, c.mail % 2 ? -155 : -30, M.bar + M.row * c.mail + M.row / 2);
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
      /* the hint's order and the Tab order: the scene from the top left, in reading order (rows of a fifth of the picture); Erica's emails as one
         group where her inbox begins, in their own order (a11y review: they were read 1, 3, 2) */
      var first = all.filter(function (c) { return c.mail === 0; })[0];
      function pos(c) { return c.mail !== undefined && first ? { t: at[first.key].t, l: at[first.key].l + c.mail / 100 } : at[c.key]; }
      function reading(a, b) { var p = pos(a), q = pos(b); return (Math.floor(p.t / 20) - Math.floor(q.t / 20)) || (p.l - q.l); }
      function label(c) { return isClue(c) && found[c.key] ? fill(W.found, { label: c.label }) : fill(W.possible, { what: c.aria }); }
      function button(c, cls) {
        return '<button type="button" class="sf-hotspot' + (cls || '') + '" data-k="' + h(c.key) + '" aria-label="' + h(label(c)) + '">' + SF.icon(isClue(c) && found[c.key] ? 'check' : 'search', 'sf-icon') + '</button>';
      }
      var onPic = all.slice().sort(reading);   // the Tab order: the scene's reading order (CL-01)
      var mail = mailOf(sc);
      ctx.main.innerHTML = '<h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' +
        '<div class="sf-visually-hidden">' + (sc.alt ? '<p>' + h(sc.alt) + '</p>' : '') + (sc.surfaces || []).map(function (s) { return '<p' + (s.kind === 'mail' ? ' class="t-said--mail"' : '') + '>On screen: ' + h(s.said) + '</p>'; }).join('') +   // the inbox's sentence is not read where its list is shown (course.css)
          sc.vo.map(function (l) { return '<p>' + h(l.speaker) + ': ' + h(l.text) + '</p>'; }).join('') + '</div>' +
        '<div class="t-hunt"><div class="sf-scene-area t-hunt__wrap"><p class="sf-hint t-hintline" role="status" data-finish-on-hold></p><div class="t-hunt__stage"><div class="t-hunt__panbox"><div class="t-hunt__view"><div class="sf-scene t-hunt__pic">' +
            '<div class="t-hunt__plate" aria-hidden="true">' + SF.surface.plate(sc) + '</div>' +
            onPic.map(function (c) { var p = at[c.key];
              return '<span class="sf-scene__layer t-hot' + (c.mail !== undefined ? ' t-hot--mail' : '') + '" style="left:' + p.l.toFixed(2) + '%;top:' + p.t.toFixed(2) + '%">' + button(c) + '</span>'; }).join('') +
          '</div></div><span class="t-pan" aria-hidden="true">' + SF.icon('chevron-right', 'sf-icon') + '</span></div><div class="t-hunt__side" data-finish-on-hold></div></div></div>' +
          (mail ? '<ul class="t-hunt__mail">' + mail.rows.map(function (r, k) { var c = all.filter(function (x) { return x.mail === k; })[0];
            return '<li class="sf-inbox-item' + (c ? ' sf-inbox-item--clue' : '') + '"><span class="sf-avatar" aria-hidden="true">' + h(r.from.charAt(0)) + '</span><span class="sf-inbox-item__from"><span>' + h(r.from) + '</span><span>' + h(r.time) + '</span></span>' +
              '<span class="sf-inbox-item__subject">' + h(r.subject) + '</span>' + (c ? button(c) : '') + '</li>'; }).join('') + '</ul>' : '') +
          '</div>';
      SF.surface.fit(ctx.main);
      var side = ctx.main.querySelector('.t-hunt__side'), line = ctx.main.querySelector('.t-hintline');
      var UNDER = window.matchMedia('(max-width: 1023px)'), PHONE = window.matchMedia('(max-width: 767px)');   // the panel under the picture; the hint line above the desk
      var ready = false, room = null;   // ready: drawn once (a reload opens at rest); room: the panel's height easing, under the picture
      var hintBtn = function (cls) { return '<button type="button" class="sf-btn sf-btn--hint sf-btn--sm t-hintbtn ' + cls + '" data-hint>' + SF.icon('lightbulb', 'sf-icon sf-icon--sm') + ' <span class="t-hintbtn__label">' + h(W.hint) + '</span></button>'; };
      var dots = ''; for (var k = 0; k < N; k++) dots += '<span></span>';
      var slot = ctx.slot('<div class="sf-clue-counter" role="status"><span>' + h(W.counter) + '</span><span class="sf-clue-counter__dots" aria-hidden="true">' + dots + '</span><span class="t-count"></span></div>' + hintBtn('t-hintbtn--phone'));
      var tool = ctx.tool(hintBtn('t-hintbtn--wide'));

      function cardHtml(c) {
        if (!isClue(c)) return '<div class="sf-clue-card sf-clue-card--decoy"><span class="sf-badge">' + h(W.decoy) + '</span><p class="sf-clue-card__text">' + h(c.text) + '</p></div>';
        return '<div class="sf-clue-card"><span class="sf-badge">' + h(fill(W.badge, { n: sc.clues.indexOf(c) + 1 })) + '</span><p class="sf-clue-card__title">' + h(c.label) + '</p><p class="sf-clue-card__text">' + h(c.text) + '</p>' +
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
      /* The card that has just left fades where it was, hidden from screen readers and out of reach, and the new one comes in after it
         (course.css); under the picture the panel's room goes from the height it had to its new one (CL-02, CL-06). */
      function settle(was, top, from, asked) {
        var fresh = side.querySelector('.sf-clue-card') || asked;   // what takes its place: the next card, or the question just drawn
        if (was && !was.isConnected) {
          was.classList.remove('t-late'); was.classList.add('t-leaving'); was.setAttribute('aria-hidden', 'true'); was.setAttribute('inert', ''); was.style.top = top + 'px';   // leaving at once, even a card that came in late
          if (!UNDER.matches) was.style.maxHeight = Math.max(0, side.scrollHeight - top) + 'px';   // over the picture, or in a column that scrolls: never past the panel's new content (no scroll bar for a moment)
          side.appendChild(was);
          var gone = function () { was.remove(); }; was.addEventListener('animationend', gone); was.addEventListener('animationcancel', gone);
          if (!was.getAnimations().length) gone();   // the stylesheet has no motion for it
          else if (fresh) fresh.classList.add('t-late');
        }
        if (from === null) return;
        var to = side.getBoundingClientRect().height;
        if (Math.abs(to - from) < 1) return;
        var gap = from ? 0 : parseFloat(getComputedStyle(side.parentNode).rowGap) || 0;   // a panel that was not there had no gap above it either
        room = side.animate([{ height: from + 'px', marginTop: -gap + 'px', overflow: 'hidden' }, { height: to + 'px', marginTop: '0px', overflow: 'hidden' }],
          { duration: SF.motion.ms('--sf-dur-arrive'), easing: SF.motion.token('--sf-ease-out') });
      }
      function held() { return document.documentElement.classList.contains('sf-held'); }   // Pause holds the screen (motion.js hold())
      function end(a) { try { a.finish(); } catch (e) { /* already over */ } }
      /* then, once the panel's room has opened (at once where it does not ease) */
      function opened(then) {
        var r = room; if (!r) { then(); return; }
        r.finished.then(function () { if (r === room && side.isConnected) then(); }, function () { /* a newer press took over */ });
      }
      /* The hint line (CL-05): the live line changes at once, as before; what is seen of it eases. Leaving, a copy hidden from screen readers
         keeps its words while it fades (and on a phone while its room closes). */
      function hintLine(text) {
        var had = line.textContent, ease = ready && SF.motion.on(), gap = -(parseFloat(getComputedStyle(line.parentNode).rowGap) || 0) + 'px';   // shut, it takes back the gap it brings
        var closing = ctx.main.querySelector('.t-hintline--leaving'), at = null;
        if (closing && text && !had && PHONE.matches) { var cc = getComputedStyle(closing); at = { height: cc.height, paddingTop: cc.paddingTop, paddingBottom: cc.paddingBottom, marginBottom: cc.marginBottom }; }   // the room it has now
        [].forEach.call(ctx.main.querySelectorAll('.t-hintline--leaving'), function (g) { g.remove(); });
        if (ease && had && !text) {
          var g = line.cloneNode(true); g.removeAttribute('role'); g.setAttribute('aria-hidden', 'true'); g.classList.add('t-hintline--leaving'); line.after(g);
          var hg = g.offsetHeight, cs = getComputedStyle(g), shut = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: gap, opacity: 0 };
          var k = PHONE.matches ? [{ height: hg + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginBottom: cs.marginBottom, opacity: 1 }, { height: hg + 'px', opacity: 0, offset: 0.4 }, shut] : [{ opacity: 1 }, { opacity: 0 }];
          g.animate(k, { duration: SF.motion.ms(PHONE.matches ? '--sf-dur-arrive' : '--sf-dur-fast'), easing: SF.motion.token('--sf-ease-out'), fill: 'forwards' }).finished.then(function () { g.remove(); }, function () { g.remove(); });
        }
        line.textContent = text;
        if (ease && text && !had) {
          var h1 = line.offsetHeight, c1 = getComputedStyle(line), open1 = { height: h1 + 'px', paddingTop: c1.paddingTop, paddingBottom: c1.paddingBottom, marginBottom: c1.marginBottom };
          var k1 = PHONE.matches ? [Object.assign({ opacity: 0, overflow: 'hidden' }, at || { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: gap }), Object.assign({ opacity: 0, offset: 0.5, overflow: 'hidden' }, open1), Object.assign({ opacity: 1, overflow: 'hidden' }, open1)] : [{ opacity: 0 }, { opacity: 1 }];
          line.animate(k1, { duration: SF.motion.ms(PHONE.matches ? '--sf-dur-arrive' : '--sf-dur-base'), easing: SF.motion.token('--sf-ease-out') });
        }
        if (held()) [].forEach.call(ctx.main.querySelectorAll('.t-hintline, .t-hintline--leaving'), function (el) { el.getAnimations().forEach(end); });
      }
      /* Everything that changes is changed in place: a marker keeps focus, the counter its live node (CL-04, CL-05). */
      var asked = '';   // the question as last drawn
      var shown = -1;   // the count the counter says: its live text changes only with it, so it is not read again on every press
      var carded = '';   // the card as last drawn
      function draw(again) {   // again: a press, which shows its card anew even if it is the one already open
        var n = count();
        if (slot && n !== shown) { shown = n; slot.querySelector('.t-count').innerHTML = h(n + ' / ' + N) + '<span class="sf-visually-hidden"> ' + h(W.of) + '</span>';
          [].forEach.call(slot.querySelectorAll('.sf-clue-counter__dots > span'), function (d, k) { d.classList.toggle('is-found', !!found[sc.clues[k].key]); }); }
        [].forEach.call(ctx.main.querySelectorAll('.sf-hotspot[data-k]'), function (b) { var c = byKey(b.getAttribute('data-k')), f = isClue(c) && found[c.key];
          b.classList.toggle('is-found', !!f); b.classList.toggle('is-hinted', hinted === c.key); b.setAttribute('aria-label', label(c));
          var want = f ? 'check' : 'search'; if (b.getAttribute('data-icon') !== want) { b.setAttribute('data-icon', want); b.innerHTML = SF.icon(want, 'sf-icon'); } });
        hintLine(hinted ? fill(W.hintLine, { place: byKey(hinted).place }) : '');
        [slot, tool].forEach(function (el) { var b = el && el.querySelector('[data-hint]'); if (b) b.hidden = n === N; });   // nothing left to hint at
        /* the question first once it is asked, a card opened after it under it; the question is drawn again only when it changes (the answer),
           so pressing a marker never makes it fade in again */
        var ask = n === N ? askHtml() : '', card = open ? cardHtml(open) : '';
        if (!again && ask === asked && card === carded) return cover();   // the panel is as it was (a hint): its card and any easing are left alone
        carded = card;
        var ease = ready && SF.motion.on(), newAsk = ask !== asked, was = side.querySelector('.sf-clue-card:not(.t-leaving)'), top = was ? was.offsetTop : 0;
        var from = ease && UNDER.matches ? side.getBoundingClientRect().height : null;   // as it is now, part way through an easing too
        if (room) { room.cancel(); room = null; }
        [].forEach.call(side.querySelectorAll('.t-leaving'), function (g) { g.remove(); });   // one fading card at most
        if (ask !== asked) { side.innerHTML = ask; asked = ask; }
        var old = side.querySelector('.sf-clue-card'); if (old) old.remove();
        if (card) side.insertAdjacentHTML('beforeend', card);
        var hunt = ctx.main.querySelector('.t-hunt'); hunt.classList.toggle('has-side', !!side.innerHTML); hunt.classList.toggle('has-ask', !!ask);
        if (ease) settle(was, top, from, newAsk && side.querySelector('.t-ask'));
        if (held()) side.getAnimations({ subtree: true }).forEach(end);   // pressed while Pause holds the screen: shown at once, never held unseen (a11y review, 6 Dec 2026)
        return cover();
      }
      /* Where the card or the question lies over the picture (a desktop), a marker under it cannot be seen or pressed: it is taken out of the
         Tab order and the accessibility tree until the panel moves off it (inert), so focus never lands where it cannot be seen. If the marker
         that has focus goes under it (the one just pressed, or a resize), focus moves to the panel, which is read on focus. Returns true then. */
      function cover() {
        var over = getComputedStyle(side).position === 'absolute' && side.innerHTML, r = over && side.getBoundingClientRect(), lost = false;
        [].forEach.call(ctx.main.querySelectorAll('.t-hunt__pic .t-hot'), function (t) { var b = t.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
          var under = !!over && x > r.left - 22 && x < r.right + 22 && y > r.top - 22 && y < r.bottom + 22;
          if (under && t.contains(document.activeElement)) lost = true;
          if (under) t.setAttribute('inert', ''); else t.removeAttribute('inert'); });
        var to = lost && (side.querySelector('.sf-clue-card:not(.t-leaving)') || side.firstElementChild); if (to) { to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true }); }   // the card just opened, even under the question (a11y review, 6 Dec 2026)
        return !!to;
      }
      window.addEventListener('resize', function again() { if (!side.isConnected) { window.removeEventListener('resize', again); return; } cover(); });
      function save() { ctx.answer = sc.clues.map(function (c) { return found[c.key] ? '1' : '0'; }).join('') + ':' + (answer || ''); }
      function find(c) {
        var first = isClue(c) && !found[c.key];
        if (isClue(c)) found[c.key] = true;
        if (hinted === c.key) hinted = null;
        var all6 = first && count() === N;
        open = all6 ? null : c; var moved = draw(true); if (first) save();   // at six of six the question takes the card's place: it would cover the desk (user, 4 Dec 2026)
        var words = isClue(c) ? [fill(W.badge, { n: sc.clues.indexOf(c) + 1 }), c.label, c.text, W.principle + ' ' + c.principle] : [W.decoy, c.text];
        if (all6) { words.push(W.all); if (!moved) words.push(sc.question); ctx.status(W.then); }   // the question is said as it appears (or read on focus), and the footer says what is left (a11y review)
        if (moved && !all6) return;   // the pressed marker went under the panel: focus is on the card, which is read there, once
        SF.chrome.announce(words.join('. ').replace(/\.\./g, '.').replace(/\?\./g, '?'));   // the card's words, through the course's one live region; focus stays on the marker
        if (UNDER.matches) opened(function () { SF.chrome.show(side); });   // under the picture: brought into view as far as needed, once its room has opened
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
          var fb = side.querySelector('.sf-feedback');   // read on focus, once
          if (fb && room) { fb.focus({ preventScroll: true }); opened(function () { SF.chrome.show(side, fb); }); }   // the room is still opening: not scrolled inside it, but brought into view once open, with the question
          else if (fb) fb.focus({ preventScroll: false });
          ctx.done();   // then "You can continue." through the live region
        }
      });
      [slot, tool].forEach(function (el) { if (el) el.addEventListener('click', function (e) { if (e.target.closest('[data-hint]')) hint(); }); });
      view.addEventListener('focusin', function (e) { if (e.target.matches('.sf-hotspot')) pan(e.target, false); });   // a marker reached by Tab
      draw(); ready = true;
      if (answer) ctx.done(true);
      else if (count() === N) ctx.status(W.then);   // reopened at six of six, not yet answered
    }
  };
})();
