/* T02 Chapter intro (Style guide: ChapterIntro). Data: { template: "intro", chapter: n }; the number, title, minutes, the one-sentence
   intro, the goal (after COURSE.goalLead), the picture (img: the chapter's place), its spot and the character (who, optional) come from
   COURSE.chapters. The card fills the screen. With a picture, the picture fills the card and the text sits on the left on the card's own
   colour, which fades out to the right; the character is on the right, close to the camera and cut at the hips. Without one, the card is
   plain with the wave. On a phone the picture is a band above the text that takes the height the words leave (SH-34).
   Under the big number a strip of one mark per chapter shows where this one sits, the current mark dark and longer, with the minutes beside
   it (SH-40); "Chapter N of M" is not written a second time in the card (the header has it): it stays for screen readers, visually hidden,
   before the title. Board "Chapter openings", decided 10 Dec 2026.
   A spot ([x, y, size] in the picture's own percent) darkens the picture's edges around what the sentence names; its place is worked out
   from the picture's drawn box (object-fit: cover and its object-position), again whenever the card changes size.
   Motion (MO-08; course.css "Motion"): the title arrives word by word (SF.motion.words); with motion on the heading holds the title once,
   visually hidden, for screen readers, and the words are hidden from them, as words split into inline blocks can lose their spaces where a
   line wraps (MO-03). With a spot, the spot fades in and one soft light passes over it in place of the band of light. */
SF.templates.intro = {
  layout: 'story', mainClass: 't-main--intro',
  settle: 3200,   // ms until the opening is still enough for Next to be lit (MO-22): the goal has arrived and the spot's light has passed (MO-08); the picture's slow push runs on
  check: function (sc, stop) {
    var ch = COURSE.chapters[sc.chapter - 1]; if (!ch) return; if (!ch.title || !ch.min) stop('the chapter needs a title and its minutes');
    if (ch.clip !== undefined && (!ch.img || !ch.clip || typeof ch.clip.src !== 'string' || !(ch.clip.w > 0) || !(ch.clip.h > 0))) stop('clip must be { src, w, h } on a chapter with a picture');
    if (ch.goal !== undefined && (typeof ch.goal !== 'string' || !ch.goal.trim() || typeof COURSE.goalLead !== 'string' || !COURSE.goalLead.trim())) stop('goal must be words, after COURSE.goalLead');
    if (ch.spot !== undefined && (!ch.img || !Array.isArray(ch.spot) || ch.spot.length !== 3 || !ch.spot.every(function (v) { return typeof v === 'number' && isFinite(v) && v >= 0 && v <= 100; }) || !(ch.spot[2] > 0))) stop('spot must be [x, y, size], each 0 to 100 (size above 0), on a chapter with a picture');
  },
  render: function (sc, ctx) {
    var ch = COURSE.chapters[sc.chapter - 1], h = SF.h, n = COURSE.chapters.length, track = '';
    for (var i = 1; i <= n; i++) track += '<i' + (i === ch.n ? ' class="is-on"' : '') + '></i>';
    ctx.main.innerHTML = '<div class="t-intro' + (ch.img ? ' t-intro--pic' : '') + (ch.img && ch.spot ? ' t-intro--spot' : '') + '">' +
      (ch.img ? '<div class="t-intro__pic" aria-hidden="true">' + SF.img(ch.img, ch.crop) + (ch.spot ? '<div class="t-intro__spot"></div>' : '') + (ch.who ? '<img class="t-intro__who" src="' + SF.asset(ch.who) + '" alt="">' : '') + '</div>' : '') +
      '<section class="sf-chapter-intro t-intro__text">' + (ch.img ? '' : SF.WAVE) +
      '<span class="sf-chapter-intro__num" aria-hidden="true">' + ch.n + '</span><p class="sf-visually-hidden">Chapter ' + ch.n + ' of ' + n + '</p>' +
      '<div class="t-intro__row"><span class="t-intro__track" aria-hidden="true">' + track + '</span>' +
      '<span class="sf-badge sf-badge--tag">' + SF.icon('clock', 'sf-icon sf-icon--sm') + ' ' + ch.min + ' min</span></div>' +
      '<h1 id="ci-t" class="sf-h1">' + SF.motion.words(ch.title) + '</h1>' + (ch.intro ? '<p class="sf-lead t-intro__lead">' + h(ch.intro) + '</p>' : '') +
      (ch.goal ? '<p class="t-intro__goal"><b>' + h(COURSE.goalLead) + '</b> ' + h(ch.goal) + '</p>' : '') + '</section></div>';
    /* clip: { src, w, h } (optional): a clip of the whole picture, laid on it once and held on its last frame, in place of the push (MO-13,
       MO-08; Chapter 7, the user's clip, 5 Dec 2026); w and h are the picture's size in pixels. patch() marks the picture has-clip, so it does
       not push; where no clip is tried (no format the browser plays) the still and its push stay, and where one is tried and fails, or has
       no frame within 1 s, the still stays at rest (MO-13). The spot lies over the clip as over the still. */
    if (ch.img && ch.clip) SF.motion.patch(ctx.main.querySelector('.t-intro__pic > img'), { clip: ch.clip.src, x: 0, y: 0, w: ch.clip.w, h: ch.clip.h });
    if (ch.img && ch.spot) this.spot(ctx.main.querySelector('.t-intro__spot'), ch.spot);
  },
  /* Places the spot on the picture as it is drawn: object-fit: cover scales it to cover the box, and its object-position (the crop) says
     where the rest goes; the spot's centre and radius follow, in px, as --sx, --sy and --sr. Again when the box changes size; the watch
     ends once the screen has gone. */
  spot: function (el, s) {
    var img = el.parentNode.querySelector('img'), box = el.parentNode, ro = null;
    var place = function () {
      if (!el.isConnected) { if (ro) ro.disconnect(); return; }
      if (!img.naturalWidth || !box.clientWidth || !box.clientHeight) return;
      var cw = box.clientWidth, chh = box.clientHeight, k = Math.max(cw / img.naturalWidth, chh / img.naturalHeight), rw = img.naturalWidth * k, rh = img.naturalHeight * k;
      var pos = getComputedStyle(img).objectPosition.split(' ').map(function (v) { return /%$/.test(v) ? parseFloat(v) / 100 : 0.5; });
      el.style.setProperty('--sx', ((cw - rw) * pos[0] + s[0] / 100 * rw).toFixed(1) + 'px');
      el.style.setProperty('--sy', ((chh - rh) * (pos.length > 1 ? pos[1] : 0.5) + s[1] / 100 * rh).toFixed(1) + 'px');
      el.style.setProperty('--sr', (s[2] / 100 * rw).toFixed(1) + 'px');
      el.setAttribute('data-placed', '');   // until then it is not drawn: a picture that never loads gets no darkened circle on the bare card
    };
    if (img.complete) place(); else img.addEventListener('load', place);
    if (window.ResizeObserver) { ro = new ResizeObserver(place); ro.observe(box); }
  }
};
