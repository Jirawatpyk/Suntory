/* T12e DutySplit (Chapter 8, C8-10; board "Chapter 8", approved 6 Dec 2026; SU-08). The repair, as one process across the
   screen: setting up a supplier → processing its invoice → releasing the payment. Before: the same face at all three steps (Erica's, from
   her badge): one person did it all. Each step lights as it is named. At the phrase ("now done by different people") the faces change, one
   step after another, to three different people, and each arrow between the steps becomes a check. A warm light rises: it ends on
   improvement.

   Data: { id, template: 'split', title, eyebrow,
           one: { name, face },                      // the one person at every step before (her badge's picture)
           people: [label ×3],                       // who does each step now (DxT draft)
           duties: [{ text, icon, at }],             // words of C8-10; each step lights at its phrase
           check,                                    // the word on each check between the steps (DxT draft)
           at,                                       // the phrase at which they come apart
           vo: [C8-10] } */
(function () {
  'use strict';
  var h = SF.h;
  SF.templates.split = {
    layout: 'story', mainClass: 't-main--c8',
    check: function (sc, stop) {
      if (!sc.duties || sc.duties.length !== 3) stop('three duties'); if (!sc.one || !sc.one.face) stop('one: { name, face }');
      if (!sc.people || sc.people.length !== 3) stop('three people'); if (!sc.check || !sc.at) stop('check and at');
    },
    render: function (sc, ctx) {
      var t = sc.vo[0].text, from = Math.max(0, SF.words.startOf(sc.at, t));
      var steps = sc.duties.map(function (d, k) {
        return '<li class="t-flow__step" style="--k:' + k + '"><span class="t-flow__duty"><span class="t-flow__icon" aria-hidden="true">' + SF.icon(d.icon, 'sf-icon') + '</span><b>' + h(d.text) + '</b></span>' +
          '<span class="t-flow__who"><span class="t-flow__faces" aria-hidden="true"><img class="t-flow__face t-flow__face--one" src="' + h(SF.asset(sc.one.face)) + '" alt="">' +
          '<span class="t-flow__face t-flow__face--new">' + SF.icon('user', 'sf-icon') + '</span></span>' +
          '<span class="t-flow__names"><span class="t-flow__name t-flow__name--one">' + h(sc.one.name) + '</span><span class="t-flow__name t-flow__name--new" aria-hidden="true">' + h(sc.people[k]) + '</span></span></span></li>' +
          (k < 2 ? '<li class="t-flow__gap" style="--k:' + k + '" aria-hidden="true"><span class="t-flow__arrow">' + SF.icon('arrow-right', 'sf-icon') + '</span><span class="t-flow__check">' + SF.icon('shield-check', 'sf-icon') + '<i>' + h(sc.check) + '</i></span></li>' : '');
      }).join('');
      ctx.main.innerHTML = '<div class="t-c8 t-split" data-subtitles><i class="t-split__light" aria-hidden="true"></i>' +
        '<div class="t-split__head"><p class="sf-eyebrow">' + h(sc.eyebrow) + '</p><h1 class="sf-h2">' + h(sc.title) + '</h1></div>' +
        '<ol class="t-flow">' + steps + '</ol></div>';   // each step reads its duty and who does it then (no list name to contradict it before the split)
      var root = ctx.main.querySelector('.t-split'), lis = root.querySelectorAll('.t-flow__step');
      /* each step lights as it is named, all with the one person; then the people change, one step after another */
      var was = null;
      function at(f) { sc.duties.forEach(function (d, k) { lis[k].classList.toggle('is-named', !!d.at && f >= Math.max(0, SF.words.startOf(d.at, t))); }); var split = f >= from; if (split === was) return; was = split; root.classList.toggle('is-split', split);
        /* a screen reader reads who does each step now: Erica before the split, the new person after (WCAG 1.3.1) */
        [].forEach.call(root.querySelectorAll('.t-flow__name--one'), function (n) { n.setAttribute('aria-hidden', String(split)); });
        [].forEach.call(root.querySelectorAll('.t-flow__name--new'), function (n) { n.setAttribute('aria-hidden', String(!split)); }); }
      if (ctx.seen) { root.classList.add('t-c8--seen'); at(1); }
      return { onLine: function () { at(0); }, onProgress: function (_, i, f) { at(f); } };
    }
  };
})();
