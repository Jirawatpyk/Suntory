/* T15 Final Takeaways (Style guide 2.19.0: TakeawayCard), drawn to the board "After Chapter 8" (approved 6 Dec 2026). The dark register
   (LY-13), narrated C9-01 to C9-03.
   - The picture: the office at the end of the day, lights low; its key thing (a monitor's approval screen) comes forward and glows once.
   - Five TakeawayCards, one per storyboard takeaway, in the narration's own words: each arrives as its sentence starts, and stays. The
     spoken words are on the screen in full, so there is no subtitle bar (sf-main--worded, as on course home, AU-26).
   - The last card is C9-03 with Chapter 3's approval card (its checks and button from c3-key, decorative): the pointer comes to Approve
     and stops; at "you've done your checks" the checks tick, then Approve. The same motion as Chapter 3's key point, so it is recognised.
   - A card that arrives out of view (a phone, a short or zoomed window) is brought into view. A later visit shows the end at once; Replay plays
     the cards again from the first, the picture staying at rest.
   Data: { id, template: 'takeaways', theme: 'dark', title, pic: { far, near, glow, w, h, origin, cx, cy }, cards: [[line, sentence]],
           icons: [name × cards], mark: { card, at }, approve: { from, stop }, vo: [C9-01, C9-02, C9-03] } (src/data/final.js) */
(function () {
  'use strict';
  var h = SF.h, st = SF.words.startOf;
  function sentences(t) { return t.match(/[^.!?]+[.!?]+(\s|$)/g).map(function (s) { return s.trim(); }); }
  function check(sc, stop, warn) {
    if (!Array.isArray(sc.vo) || !sc.vo.length || !Array.isArray(sc.cards) || !sc.cards.length) stop('needs vo and cards');
    if (!sc.pic || !sc.pic.far || !sc.pic.near || !sc.pic.glow) stop('needs pic: { far, near, glow }');
    sc.cards.forEach(function (c, k) { var l = sc.vo[c[0]]; if (!l || (c[1] >= 0 && !sentences(l.text)[c[1]])) stop('card ' + (k + 1) + ': no such line or sentence'); });
    var key = sc.approve && COURSE.screens.filter(function (s) { return s.id === sc.approve.from; })[0];
    if (sc.approve && (!key || !Array.isArray(key.checks) || !key.button)) warn('the approval card comes from ' + sc.approve.from + ', which is not in the course or has no checks and button: it is left out');
    if (sc.approve && st(sc.approve.stop, sc.vo[sc.vo.length - 1].text) < 0) warn('the pointer stops at "' + sc.approve.stop + '", which the last line does not say');
    var mc = sc.mark && sc.cards[sc.mark.card];
    if (sc.mark && (!mc || !sc.vo[mc[0]] || sc.vo[mc[0]].text.indexOf(sc.mark.at) < 0)) warn('the marked words "' + sc.mark.at + '" are not in card ' + (sc.mark.card + 1));
  }
  SF.templates.takeaways = {
    layout: 'story', mainClass: 't-main--tk sf-main--worded', check: check,
    render: function (sc, ctx) {
      var cards = sc.cards.map(function (c) { var t = sc.vo[c[0]].text, s = sentences(t); return { line: c[0], text: c[1] < 0 ? t : s[c[1]], at: c[1] < 0 ? 0 : st(s[c[1]], t) }; });
      var key = sc.approve ? COURSE.screens.filter(function (s) { return s.id === sc.approve.from; })[0] : null, last = sc.vo.length - 1, p = sc.pic;
      if (key && (!Array.isArray(key.checks) || !key.button)) key = null;   // reported by check(); the card is left out rather than the screen failing
      var mini = key ? '<div class="t-rt t-tk__rt" aria-hidden="true"><div class="t-rt__card"><div class="t-rt__req"><span class="t-rt__lines"><i></i><i></i><i></i></span>' +
        '<ul class="t-rt__checks">' + key.checks.map(function (c, k) { return '<li style="--k:' + k + '"><span class="t-rt__cb">' + SF.icon('check') + '</span>' + h(c) + '</li>'; }).join('') + '</ul>' +
        '<span class="t-rt__btn">' + SF.icon('check') + h(key.button) + '</span></div><span class="t-rt__ptr">' + SF.icon('mouse-pointer-2') + '</span></div></div>' : '';
      ctx.main.innerHTML = '<div class="t-tk">' +
        '<div class="t-tk__pic" aria-hidden="true" style="--cx:' + p.cx + ';--cy:' + p.cy + ';--ar:' + p.w + '/' + p.h + '"><div class="t-tk__plate">' +
        '<div class="t-tk__far"><img src="' + h(SF.asset(p.far)) + '" alt=""></div>' +
        '<div class="t-tk__key" style="transform-origin:' + h(p.origin) + '"><img src="' + h(SF.asset(p.near)) + '" alt=""><img class="t-tk__glow" src="' + h(SF.asset(p.glow)) + '" alt=""></div></div></div>' +
        '<div class="t-tk__col"><h1 class="sf-visually-hidden">' + h(sc.title) + '</h1><ol class="t-tk__list" role="list">' +
        cards.map(function (c, k) {
          var end = k === cards.length - 1, words = h(c.text), m = sc.mark && sc.mark.card === k ? h(sc.mark.at) : null;
          if (m && words.indexOf(m) > -1) words = words.replace(m, '<mark class="t-tk__mark">' + m + '</mark>');
          return '<li class="t-tk__card' + (end ? ' t-tk__card--last' : '') + '" style="--k:' + k + '"><span class="t-tk__n" aria-hidden="true">' + SF.icon((sc.icons || [])[k] || 'check', 'sf-icon') + '</span><p>' + words + '</p>' + (end ? mini : '') + '</li>';
        }).join('') + '</ol></div></div>';
      var root = ctx.main.querySelector('.t-tk'), els = root.querySelectorAll('.t-tk__card'), rt = root.querySelector('.t-tk__rt');
      var stopAt = key ? Math.max(0, st(sc.approve.stop, sc.vo[last].text)) : 0;
      /* what has been said so far (line i, share f of it): only ever adds, so a screen seen before keeps its end while its lines play again;
         Replay (the first line again) resets it */
      /* a card arriving out of view (a phone, a short or zoomed window) is brought into view: the screen has no subtitle bar, so its words are the
         line's (TK-04). Not while keyboard focus is on a control in a header or footer that scrolls with the page (a short window, LY-14): moving
         the page would take the focused control out of view (WCAG 2.4.7; a11y review, 7 Dec 2026) */
      function bring(el) {
        if ((ctx.seen && !replayed) || SF.chrome.clear(el)) return;
        var a = document.activeElement, bar = a && a.closest ? a.closest('#hdr, #ftr') : null;
        if (bar && getComputedStyle(bar).position === 'static') return;
        SF.chrome.show(el, el);
      }
      function at(i, f) {
        cards.forEach(function (c, k) {
          if (els[k].classList.contains('is-on') || !(i > c.line || (i === c.line && f >= c.at))) return;
          els[k].classList.add('is-on');
          bring(els[k]);
        });
        if (i > 0 || f > 0.02) root.classList.add('is-key');
        if (rt && i >= last) rt.classList.add('is-go');
        if (rt && (i > last || (i === last && f >= stopAt))) rt.classList.add('is-stop');
      }
      /* Replay: the cards fade out and arrive again with their sentences, as on a first visit (also on a later visit); the picture stays at rest, its key thing
         forward (dropping it snapped the monitor back for 0.36 s); the approval card plays its motion again (recheck, 7 Dec 2026) */
      var replayed = false;   // the cards were taken off by Replay: they come back as on a first visit, brought into view too
      function again() { replayed = true; [].forEach.call(els, function (e) { e.classList.remove('is-on'); }); if (root.classList.contains('t-tk--seen')) { root.classList.remove('t-tk--seen'); root.classList.add('t-tk--again'); } if (rt) { var card = els[els.length - 1]; SF.motion.transitioned(card, 'opacity', function () { if (!card.classList.contains('is-on')) rt.classList.remove('is-go', 'is-stop', 't-rt--seen'); }); } }   // a later visit: the cards' first-visit transitions, the picture held at rest (course.css); the approval card resets once its card has faded (it snapped while the card was still showing; UI review, 7 Dec 2026)
      if (ctx.seen) { root.classList.add('t-tk--seen'); if (rt) rt.classList.add('t-rt--seen'); at(sc.vo.length, 1); }
      var went = false;
      return { onLine: function (_l, i) { if (i === 0 && went) again(); went = true; at(i, 0); }, onProgress: function (_l, i, f) { at(i, f); } };
    }
  };
})();
