/* T14 ApprovalClick (board "Chapter 3 redesign", approved 6 Dec 2026; rules DK-12, DK-13). Chapter 3's key point, c3-key: "An approval
   means you've done your checks. It's never a routine click."
   - The line as the heading, word by word, `mark` underlined; under it the learner's own three results from the inbox, as stamps (DK-12).
   - An approval card (decorative, hidden from screen readers; a tilted sheet of paper, so it is not taken for a button): a pointer glides
     to Approve; at `stop` it stops, the three checks (C3-01's words) tick one by one, and only then the button turns on and the pointer
     clicks. At `next.at` the card goes and Erica rises in its place (DK-13).
   - The room: the same desk as the inbox (DeskInbox's room), at rest and darkened, so the chapter ends where the morning happened.
   Data: { id, template: 'routine', title, room, inbox,      // room: as the desk's; inbox: the id of the desk screen whose answers it shows
           vo: [C3-08, C3-09], mark, stop,                    // mark: the heading's underlined word; stop: C3-08's phrase where the pointer stops
           checks: [3 texts], button,                         // the card's checks (the line's words from two screens before) and its button
           next: { img, at } }                                // Erica, and C3-09's phrase she rises at
   Each part comes at its phrase whether or not things move (under reduced motion it simply appears, MO-02). A later visit shows the end
   at once (t-rt--seen). */
(function () {
  'use strict';
  var h = SF.h, st = SF.words.startOf;
  function ico(name, cls) { return SF.icon(name, cls || 'sf-icon'); }
  SF.templates.routine = {
    texts: function (sc, add, arr) { arr(sc.checks).forEach(function (c) { add('card check', c); }); },   // for the course data check's limits (engine.js LIMITS, LY-21)
    layout: 'story', mainClass: 't-main--routine',
    check: function (sc, stop, warn, line) {
      if (!sc.vo || sc.vo.length !== 2) { stop('two lines (C3-08, C3-09)'); return; }
      sc.vo.forEach(function (l) { line(l, 'a line'); });
      if (!sc.room || !sc.room.bg) stop('room');
      if (!Array.isArray(sc.checks) || !sc.checks.length || !sc.button) stop('the card needs its checks and button');
      if (!sc.next || !sc.next.img) stop('next needs a picture');
      if (!SF.words.has(sc.stop, sc.vo[0].text)) warn('stop is not words of ' + sc.vo[0].id + ': ' + sc.stop);
      if (sc.next && !SF.words.has(sc.next.at, sc.vo[1].text)) warn('next.at is not words of ' + sc.vo[1].id + ': ' + sc.next.at);
      if (!COURSE.screens.some(function (s) { return s.id === sc.inbox && s.template === 'desk'; })) warn('no desk screen "' + sc.inbox + '": no results shown');
    },
    render: function (sc, ctx) {
      var l1 = sc.vo[0].text, l2 = sc.vo[1].text, inbox = ctx.screenOf(sc.inbox); if (inbox && inbox.template !== 'desk') inbox = undefined;
      var results = '';
      if (inbox) {
        var ans = SF.desk.answers(ctx.answerOf(sc.inbox), inbox.requests.length);   // an undecided or unreadable answer shows no stamp
        results = inbox.requests.map(function (r, i) {
          var res = ans[i] !== '-' ? SF.desk.result(inbox, i, ans[i]) : null;
          return '<li class="t-res" style="--k:' + i + '"><span class="sf-avatar" aria-hidden="true">' + h(r.avatar) + '</span><span class="t-res__sub">' + h(r.subject) + '</span>' +
            (res ? '<span class="t-res__stamp ' + (res.ok ? 'is-ok' : 'is-off') + '">' + h(res.text) + '</span>' : '') + '</li>';
        }).join('');
      }
      var rm = sc.room, room = { size: rm.size, layers: rm.layers, bg: rm.bg, crop: rm.crop, zoom: rm.zoom };
      ctx.main.innerHTML = '<div class="t-desk__room" aria-hidden="true">' + SF.surface.plate(room) + '<div class="t-desk__veil"></div></div>' +
        '<div class="t-rt" data-subtitles><div class="t-rt__words"><h1 class="t-rt__head"' + (SF.motion.on() ? ' aria-label="' + h(l1) + '"' : '') + '>' + SF.motion.words(l1, sc.mark) + '</h1>' +
        (results ? '<section class="t-rt__res" aria-labelledby="rt-r"><h2 id="rt-r" class="sf-eyebrow">' + h(inbox.title) + '</h2><ul>' + results + '</ul></section>' : '') + '</div>' +
        '<div class="t-rt__card" aria-hidden="true"><div class="t-rt__req"><span class="t-rt__lines"><i></i><i></i><i></i></span>' +
          '<ul class="t-rt__checks">' + sc.checks.map(function (c, k) { return '<li style="--k:' + k + '"><span class="t-rt__cb">' + ico('check') + '</span>' + h(c) + '</li>'; }).join('') + '</ul>' +
          '<span class="t-rt__btn">' + ico('check') + h(sc.button) + '</span></div>' +
          '<span class="t-rt__ptr">' + ico('mouse-pointer-2') + '</span></div>' +
        '<div class="t-rt__who" aria-hidden="true"><img class="t-rt__next" src="' + h(SF.asset(sc.next.img)) + '" alt=""></div></div>';
      SF.surface.fit(ctx.main.querySelector('.t-desk__room'));
      ctx.main.classList.add('is-in');
      var root = ctx.main.querySelector('.t-rt'), stopAt = SF.words.from(sc.stop, l1), nextAt = SF.words.from(sc.next.at, l2);
      /* k: the line (0 C3-08, 1 C3-09), f: how far through it */
      var card = root.querySelector('.t-rt__card'), who = root.querySelector('.t-rt__who');
      var nearAt = Math.max(0.05, stopAt - 0.12);   // is-near: just before the stop (no style of its own; it marks when the card was brought into view)
      function show(k, f) {
        var near = !root.classList.contains('is-near') && (k > 0 || f >= nearAt), nx = !root.classList.contains('is-next') && k === 1 && f >= nextAt;
        root.classList.toggle('is-go', k > 0 || f >= 0.05);
        root.classList.toggle('is-near', k > 0 || f >= nearAt);
        root.classList.toggle('is-stop', k > 0 || f >= stopAt);
        root.classList.toggle('is-next', k === 1 && f >= nextAt);
        /* where the page scrolls (a phone) the card is under the words: it is brought into view just before the pointer stops, once the
           heading (the line itself) has been heard, so the stop, the ticks and the click are seen (DK-13; a11y review, 6 Dec 2026); its top goes to the top of the room (the screen below it as `last`), so Approve at its foot is
           clear of the subtitle docked over the page. When it goes, Erica, risen in the band above the words, is brought back into view */
        if (near) { if (!ctx.clear(root.querySelector('.t-rt__checks')) || !ctx.clear(root.querySelector('.t-rt__btn'))) ctx.show(card, ctx.main); } else if (nx) ctx.show(who);   // the checks and Approve already in view (a tablet, a desktop): the page stays
      }
      if (ctx.seen) { root.classList.add('is-go', 'is-near', 'is-stop', 'is-next', 't-rt--seen'); return {}; }   // the end at once, where it is: nothing arrives, so the page is not moved
      return { onProgress: function (_l, k, f) { show(k, f); }, onLine: function (_l, k) { if (k === 0) show(0, 0); } };
    }
  };
})();
