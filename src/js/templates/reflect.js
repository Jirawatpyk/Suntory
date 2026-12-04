/* Reflection after a series of moments (Chapter 5, c5-reflect; board "Chapter 5", approved 4 Dec 2026; spec SC-13).
   The picture of the place, in depths if it has them (surface.js), with a small picture of each moment arriving in turn over it. When the
   narration reaches the lesson, a line ties the moments together and the lesson card rises.

   Data:
     { id, template: 'reflect', title, alt,                   // alt: one sentence describing what is shown
       bg, crop, size, layers, surfaces, grade,               // the picture, as a scene's (surface.js, scene.js)
       frames: [{ bg, pos, who }],                            // each moment: its picture at pos (a background-position, e.g. '78% 60%') and its person
                                                              //   (who: a picture), or { bg, pos, screen: true } for a moment that was a screen
       vo: [{ id, speaker, text }],                           // one line
       lesson: 'words of the line' }                          // shown, with the tie, as these words are spoken
   The frames repeat what the learner has seen and are hidden from a screen reader; the lesson is spoken, and the words on the
   picture's surfaces are read after the description (SC-11). */
(function () {
  'use strict';
  var h = SF.h;
  SF.templates.reflect = {
    layout: 'story', mainClass: 'sf-main--scene',
    check: function (sc, stop, warn) {
      if (!sc.bg) stop('no background picture (bg)');
      SF.surface.check(sc, stop);
      if (sc.grade !== undefined && !(sc.grade >= 0 && sc.grade <= 6 && sc.grade % 1 === 0)) stop('grade must be a whole number from 0 to 6');
      if (!Array.isArray(sc.frames) || !sc.frames.length) stop('frames must list the moments');
      else sc.frames.forEach(function (f, k) { if (!f || typeof f.bg !== 'string' || !(/^\d{1,3}% \d{1,3}%$/.test(f.pos) && f.pos.split(' ').every(function (v) { return parseFloat(v) <= 100; })) || !(typeof f.who === 'string' || f.screen === true)) stop('frames[' + k + '] must be { bg, pos: "x% y%", who } or { bg, pos, screen: true }'); });
      if (!Array.isArray(sc.vo) || sc.vo.length !== 1) stop('a reflection has one line');
      else if (typeof sc.lesson !== 'string' || SF.words.startOf(sc.lesson, sc.vo[0].text) < 0) warn('the lesson is not words from line ' + sc.vo[0].id);
    },
    render: function (sc, ctx) {
      var line = sc.vo[0], at = Math.max(0, SF.words.startOf(sc.lesson, line.text));
      ctx.main.innerHTML = '<h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' +
        '<div class="sf-visually-hidden">' + (sc.alt ? '<p>' + h(sc.alt) + '</p>' : '') +
          SF.surface.said(sc).map(function (t) { return '<p>On screen: ' + h(t) + '</p>'; }).join('') + '<p>' + h(line.speaker) + ': ' + h(line.text) + '</p></div>' +
        '<div class="sf-scene-area t-scene t-reflect' + (sc.layers ? ' t-scene--depth' : '') + '" aria-hidden="true"><div class="sf-scene">' + SF.surface.plate(sc) +
          (sc.grade ? '<div class="t-grade" style="--grade:' + sc.grade + '"></div>' : '') +
          '<ol class="t-strip" data-theme="light">' + sc.frames.map(function (f, k) {
            return '<li style="--r:' + k + '"><span class="t-strip__pic" style="background-image:url(' + h(SF.asset(f.bg)) + ');background-position:' + h(f.pos) + '">' +
              (f.who ? '<img src="' + h(SF.asset(f.who)) + '" alt="">' : '<i class="t-strip__screen"></i>') + '</span><span class="t-strip__n">' + (k + 1) + '</span></li>'; }).join('') +
            '<li class="t-strip__tie"></li></ol>' +
          '<div class="t-reflect__lesson"><section class="sf-lesson"><span class="sf-eyebrow">' + SF.icon('lightbulb', 'sf-icon sf-icon--sm') + ' Lesson</span><p class="sf-lesson__text">' + h(sc.lesson) + '</p></section></div>' +
        '</div></div>';
      SF.surface.fit(ctx.main);
      var area = ctx.main.querySelector('.t-reflect');
      return {
        onLine: function () { area.classList.remove('is-together'); },   // a replay ties them again
        onProgress: function (l, i, f) { if (f >= at) area.classList.add('is-together'); }
      };
    }
  };
})();
