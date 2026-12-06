/* T02 Chapter intro (Style guide: ChapterIntro). Data: { template: "intro", chapter: n }; the number, title, minutes, the one-sentence
   intro, the picture (img: the chapter's place) and the character (who, optional) come from COURSE.chapters. The card fills the screen.
   With a picture, the picture fills the card and the text sits on the left on the card's own colour, which fades out to the right; the
   character is on the right, close to the camera and cut at the hips. Without one, the card is plain with the wave. On a phone the picture is a band above the text.
   Motion (MO-08; course.css "Motion"): the title arrives word by word (SF.motion.words); with motion on the heading carries its title as
   aria-label, as words split into inline blocks can lose their spaces in a screen reader's name where a line wraps. */
SF.templates.intro = {
  layout: 'story', mainClass: 't-main--intro',
  check: function (sc, stop) {
    var ch = COURSE.chapters[sc.chapter - 1]; if (!ch) return; if (!ch.title || !ch.min) stop('the chapter needs a title and its minutes');
    if (ch.clip !== undefined && (!ch.img || !ch.clip || typeof ch.clip.src !== 'string' || !(ch.clip.w > 0) || !(ch.clip.h > 0))) stop('clip must be { src, w, h } on a chapter with a picture');
  },
  render: function (sc, ctx) {
    var ch = COURSE.chapters[sc.chapter - 1], h = SF.h;
    ctx.main.innerHTML = '<div class="t-intro' + (ch.img ? ' t-intro--pic' : '') + '">' +
      (ch.img ? '<div class="t-intro__pic" aria-hidden="true">' + SF.img(ch.img, ch.crop) + (ch.who ? '<img class="t-intro__who" src="' + SF.asset(ch.who) + '" alt="">' : '') + '</div>' : '') +
      '<section class="sf-chapter-intro t-intro__text" aria-labelledby="ci-t">' + (ch.img ? '' : SF.WAVE) +
      '<span class="sf-chapter-intro__num" aria-hidden="true">' + ch.n + '</span><span class="sf-eyebrow">Chapter ' + ch.n + ' of ' + COURSE.chapters.length + '</span>' +
      '<h1 id="ci-t" class="sf-h1"' + (SF.motion.on() ? ' aria-label="' + h(ch.title) + '"' : '') + '>' + SF.motion.words(ch.title) + '</h1>' + (ch.intro ? '<p class="sf-lead t-intro__lead">' + h(ch.intro) + '</p>' : '') +
      '<div class="sf-chapter-intro__meta"><span class="sf-badge sf-badge--tag">' + SF.icon('clock', 'sf-icon sf-icon--sm') + ' ' + ch.min + ' min</span></div></section></div>';
    /* clip: { src, w, h } (optional): a clip of the whole picture, laid on it once and held on its last frame, in place of the push (MO-13,
       MO-08; Chapter 7, the user's clip, 5 Dec 2026); w and h are the picture's size in pixels. patch() marks the picture has-clip, so it does
       not push; where no clip is tried (no format the browser plays) the still and its push stay, and where one is tried and fails, or has
       no frame within 1 s, the still stays at rest (MO-13). */
    if (ch.img && ch.clip) SF.motion.patch(ctx.main.querySelector('.t-intro__pic > img'), { clip: ch.clip.src, x: 0, y: 0, w: ch.clip.w, h: ch.clip.h });
  }
};
