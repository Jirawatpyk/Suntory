/* T12b ConcernMeter (Chapter 8, C8-03; board "Chapter 8", approved 6 Dec 2026; SU-05). Why people stay silent, and how low the bar to speak really is: the reasons people give
   arrive as weights on a line; at the turn ("But") they sink and fade, the bar marked "Proof" comes down past its mark, which is struck
   out, and settles on "A reasonable concern", ticked; then the seal: handled professionally and in confidence.

   Data: { id, template: 'concern', title, eyebrow,
           reasons: { at, items: [{ text, at }] },     // words of the line; each weight drops in at its phrase
           turn: 'But you don’t need proof',           // the phrase at which the bar comes down
           high, low, lowAt,                           // the two marks: "Proof" (struck), "A reasonable concern" (ticked at lowAt)
           seal: { text, at },                         // icon lock
           vo: [line] } */
(function () {
  'use strict';
  var h = SF.h;
  SF.templates.concern = {
    layout: 'story', mainClass: 't-main--c8',
    check: function (sc, stop) {
      if (!sc.vo || sc.vo.length !== 1) stop('one line');
      if (!sc.reasons || !sc.reasons.items || !sc.reasons.items.length) stop('reasons: { items }');
      if (!sc.turn || !sc.high || !sc.low || !sc.lowAt || !sc.seal || !sc.seal.at) stop('turn, high, low, lowAt and seal: { text, at }');
    },
    render: function (sc, ctx) {
      var t = sc.vo[0].text, s = function (p) { return Math.max(0, SF.words.startOf(p, t)); };
      ctx.main.innerHTML = '<div class="t-c8 t-bar" data-subtitles>' + (sc.bg ? '<img class="t-bar__bg" src="' + h(SF.asset(sc.bg)) + '" alt="">' : '') +
        '<section class="t-bar__why"><p class="sf-eyebrow">' + h(sc.eyebrow) + '</p><h1 class="sf-h2 t-bar__h">' + h(sc.title) + '</h1>' +
          '<ul class="t-bar__weights">' + sc.reasons.items.map(function (r, k) { return '<li class="t-bar__weight" style="--k:' + k + '"><span>' + h(r.text) + '</span>' + (r.doubt ? '<small>“' + h(r.doubt) + '”</small>' : '') + '</li>'; }).join('') + '</ul></section>' +
        '<section class="t-bar__gauge" aria-label="' + h((sc.need ? sc.need + ': ' : '') + sc.low + ', not ' + sc.high) + '">' + (sc.need ? '<p class="sf-eyebrow t-meter__head">' + h(sc.need) + '</p>' : '') +
          '<div class="t-meter"><div class="t-meter__track" aria-hidden="true"><i class="t-meter__fill"></i><i class="t-meter__knob"></i></div>' +
          '<p class="t-meter__lv t-meter__lv--high"><span class="t-meter__mark">' + SF.icon('x', 'sf-icon') + '</span><s>' + h(sc.high) + '</s></p>' +
          '<p class="t-meter__lv t-meter__lv--low"><span class="t-meter__mark">' + SF.icon('check', 'sf-icon') + '</span><b>' + h(sc.low) + '</b></p></div>' +
          '<p class="t-bar__seal">' + SF.icon('lock', 'sf-icon') + '<span>' + h(sc.seal.text) + '</span></p></section></div>';
      var root = ctx.main.querySelector('.t-bar'), w = root.querySelectorAll('.t-bar__weight');
      function at(f) {
        sc.reasons.items.forEach(function (r, k) { if (f >= s(r.at)) w[k].classList.add('is-on'); });
        root.classList.toggle('is-turned', f >= s(sc.turn));
        root.classList.toggle('is-low', f >= s(sc.lowAt));
        root.classList.toggle('is-sealed', f >= s(sc.seal.at));
      }
      var went = false;
      if (ctx.seen) { root.classList.add('t-c8--seen'); at(1); }
      return { onLine: function () { if (went) { [].forEach.call(w, function (x) { x.classList.remove('is-on'); }); at(0); } went = true; }, onProgress: function (_, i, f) { at(f); } };
    }
  };
})();
