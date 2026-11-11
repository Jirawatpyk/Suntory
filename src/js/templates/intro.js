/* T02 Chapter intro (Style guide: ChapterIntro). Data: { template: "intro", chapter: n }; title, minutes and hook come from COURSE.chapters. */
SF.templates.intro = {
  layout: 'story',
  render: function (sc, ctx) {
    var ch = COURSE.chapters[sc.chapter - 1], h = SF.h;
    ctx.main.innerHTML = '<section class="sf-chapter-intro" aria-labelledby="ci-t">' + SF.WAVE +
      '<span class="sf-chapter-intro__num" aria-hidden="true">' + ch.n + '</span><span class="sf-eyebrow">Chapter ' + ch.n + ' of ' + COURSE.chapters.length + '</span>' +
      '<h1 id="ci-t" class="sf-h1">' + h(ch.title) + '</h1><div class="sf-chapter-intro__meta"><span class="sf-badge sf-badge--tag">' + SF.icon('clock', 'sf-icon sf-icon--sm') + ' ' + ch.min + ' min</span>' +
      (ch.hook ? '<span class="sf-small" style="color:var(--sf-fg-muted)">' + h(ch.hook) + '</span>' : '') + '</div></section>';
  }
};
