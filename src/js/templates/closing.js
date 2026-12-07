/* T16 Closing (Style guide 2.19.0: ClosingCard), drawn to the board "After Chapter 8" (approved 6 Dec 2026). C9-04, then Finish.
   - The picture: where the course began, Chapter 1's team area, in a slow push (sf-dur-drift), as a bookend. No new picture.
   - The card: the "Course complete" badge (course home's own words) stamps once as C9-04 starts; the line itself is the heading (the spoken
     words on screen, so no subtitle bar); under it the first sentence of course home's done line, with the best score, and the ten areas'
     icons (done, not "right": the result's green means a right answer).
   - Finish is the footer's main button (its label: the screen's nextLabel); it opens once C9-04 has been heard. What it does is the
     engine's (ctx.finish(): saved, reported, exit suspended, the Course complete card; LMS-14, LMS-18, FN-03).
   - A later visit shows it all at once.
   Data: { id, template: 'closing', title, nextLabel: 'Finish', bg, crop, vo: [C9-04] } (src/data/final.js) */
(function () {
  'use strict';
  var h = SF.h;
  function check(sc, stop) {
    if (!sc.bg || !Array.isArray(sc.vo) || sc.vo.length !== 1) stop('needs bg and one line (C9-04)');
  }
  SF.templates.closing = {
    layout: 'story', mainClass: 't-main--close sf-main--worded', check: check,
    render: function (sc, ctx) {
      var best = (ctx.result && ctx.result[0]) || 0, done = (COURSE.home.done.match(/^.*?\.(\s|$)/) || [''])[0].trim().replace('{score}', best);
      ctx.main.innerHTML = '<div class="t-close"><div class="t-close__pic" aria-hidden="true"><img src="' + h(SF.asset(sc.bg)) + '" alt="" style="object-position:' + h(sc.crop || '50% 50%') + '"></div>' +
        '<div class="t-close__card"><p class="t-close__badge">' + SF.icon('badge-check', 'sf-icon') + '<span>' + h(COURSE.home.doneBadge) + '</span></p>' +
        '<h1 class="t-close__h">' + h(sc.vo[0].text) + '</h1><p class="t-close__done">' + h(done) + '</p>' +
        '<ol class="t-close__areas" aria-hidden="true">' + SF.assessment.questions().map(function (q, k) { return '<li style="--k:' + k + '">' + SF.icon((COURSE.areaIcons || {})[q.area] || 'check', 'sf-icon') + '</li>'; }).join('') + '</ol></div></div>';
      var root = ctx.main.querySelector('.t-close');
      ctx.primary(sc.nextLabel || 'Finish', ctx.seen, function () { ctx.finish(); });
      if (ctx.seen) { root.classList.add('t-close--seen', 'is-on'); return {}; }
      var went = false;
      return { onLine: function () { if (went) { root.classList.remove('is-on'); void root.offsetWidth; } went = true; root.classList.add('is-on'); } };
    }
  };
})();
