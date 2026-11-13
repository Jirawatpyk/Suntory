/* T02 Chapter intro (Style guide: ChapterIntro). Data: { template: "intro", chapter: n }; the number, title, minutes, the one-sentence
   intro, the picture (img: the chapter's place) and the character (who, optional) come from COURSE.chapters. The card fills the screen.
   With a picture, the picture fills the card and the text sits on the left on the card's own colour, which fades out to the right; the
   character is on the right, close to the camera and cut at the hips. Without one, the card is plain with the wave. On a phone the picture is a band above the text. */
SF.templates.intro = {
  layout: 'story', mainClass: 't-main--intro',
  check: function (sc, stop) { var ch = COURSE.chapters[sc.chapter - 1]; if (!ch) return; if (!ch.title || !ch.min) stop('the chapter needs a title and its minutes'); },
  render: function (sc, ctx) {
    var ch = COURSE.chapters[sc.chapter - 1], h = SF.h;
    ctx.main.innerHTML = '<div class="t-intro' + (ch.img ? ' t-intro--pic' : '') + '">' +
      (ch.img ? '<div class="t-intro__pic" aria-hidden="true"><img src="' + SF.asset(ch.img) + '" alt="">' + (ch.who ? '<img class="t-intro__who" src="' + SF.asset(ch.who) + '" alt="">' : '') + '</div>' : '') +
      '<section class="sf-chapter-intro t-intro__text" aria-labelledby="ci-t">' + (ch.img ? '' : SF.WAVE) +
      '<span class="sf-chapter-intro__num" aria-hidden="true">' + ch.n + '</span><span class="sf-eyebrow">Chapter ' + ch.n + ' of ' + COURSE.chapters.length + '</span>' +
      '<h1 id="ci-t" class="sf-h1">' + h(ch.title) + '</h1>' + (ch.intro ? '<p class="sf-lead t-intro__lead">' + h(ch.intro) + '</p>' : '') +
      '<div class="sf-chapter-intro__meta"><span class="sf-badge sf-badge--tag">' + SF.icon('clock', 'sf-icon sf-icon--sm') + ' ' + ch.min + ' min</span></div></section></div>';
  }
};
