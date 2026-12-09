/* T10 Case study (Chapter 6; Style guide: CaseCard, SpeechBubble; spec CA-01 to CA-09; board "Chapter 6", approved 4 Dec 2026).
   A case from another company, told by an honest colleague: the case's picture with the teller in its corner, and a card with what
   happened, one figure, and the check that would have stopped it.

   Data: { id, template: 'case', title, alt,                       // alt: one sentence describing the picture
           pic: { bg, size, layers, crop },                        // the picture: flat (bg) or in depths (size, layers; surface.js, MO-16)
           where, told,                                            // "At another company", "Told by"
           lead: { name, role, face },                             // the teller; face: a square head-and-shoulders picture
           eyebrow, heading,                                       // "Case 1 · Payroll fraud", the case's heading (the screen's h1)
           points: [{ text, at }],                                 // the storyboard's bullets; each appears when the phrase `at` of the case line is spoken
           figure: { value, label, at, count },                    // the loss figure (on screen only); count: true counts it up (Case 3)
           ask, lessonHead, lesson, lessonFrom,                    // the question shown first; the lesson strip's heading; the lesson (words of
                                                                   // the lesson line); lessonFrom: the phrase of that line at which it appears (default its start)
           principleLabel, principle,                              // "Principle:" and the Chapter 3 principle (two joined with ";")
           saysAt, caseAt, lessonAt,                               // which line the teller speaks (-1: none), tells the case, gives the lesson
           vo: [lines] }                                           // a teller with no voice has a line { speaker, text, silent: true } (AU-28):
                                                                   // its words are shown in a bubble beside the face on a desktop
   What appears follows the lines (CA-03): the question box from the start; the points, then the figure, as their phrases are spoken; the
   lesson strip in the question's place when the lesson begins (the question fades out, then the lesson fades in). While the teller's own line plays,
   the face has a yellow ring. Everything stays once shown; a screen seen before shows everything at once. On a desktop and a tablet each
   item's place is kept; on a phone nothing is kept, and with motion each item's room opens (a grid row: t-case__room, and the lesson
   box's two slots, the question's closing as the lesson's opens) before its words fade in, and an item that arrives below the fold is brought into view once its room has opened. */
(function () {
  'use strict';
  var h = SF.h;
  function str(v) { return typeof v === 'string' && v.trim() !== ''; }
  /* an item's room: on a phone it opens as the item arrives (course.css); its inside clips while it opens */
  function room(inner, cls) { return '<span class="t-case__room"><span' + (cls ? ' class="' + cls + '"' : '') + '>' + inner + '</span></span>'; }
  function idx(v, n) { return typeof v === 'number' && v === Math.floor(v) && v >= -1 && v < n; }
  SF.templates['case'] = {
    texts: function (sc, add, arr) {   // for the course data check's limits (engine.js LIMITS, LY-21)
      add('case heading', sc.heading); arr(sc.points).forEach(function (p) { add('case point', p && p.text); }); if (sc.figure) { add('figure', sc.figure.value); add('figure label', sc.figure.label); }
      add('case lesson', sc.lesson); add('principle', sc.principle); add('case question', sc.ask); add('case label', sc.lessonHead); add('case label', sc.eyebrow); arr(sc.vo).forEach(function (l) { if (l && l.silent) add('teller line', l.text); });
    },
    layout: 'story', mainClass: 't-main--case',
    check: function (sc, stop, warn) {   // words that are not in their line only warn, as on a scene: the screen can still be shown
      var vo = Array.isArray(sc.vo) ? sc.vo : [], n = vo.length, P = sc.pic || {};
      ['alt', 'where', 'told', 'eyebrow', 'heading', 'ask', 'lessonHead', 'lesson', 'principleLabel', 'principle'].forEach(function (k) { if (!str(sc[k])) stop('needs ' + k); });
      if (!P || !str(P.bg)) stop('pic needs bg (the flat picture)'); else SF.surface.check(P, stop);
      if (!sc.lead || !str(sc.lead.name) || !str(sc.lead.role) || !str(sc.lead.face)) stop('lead must be { name, role, face }');
      if (!idx(sc.saysAt, n) || !idx(sc.caseAt, n) || sc.caseAt < 0 || !idx(sc.lessonAt, n) || sc.lessonAt <= sc.caseAt) { stop('saysAt, caseAt and lessonAt must be lines of this screen, the lesson after the case'); return; }
      var told = vo[sc.caseAt].text, taught = vo[sc.lessonAt].text;
      if (!Array.isArray(sc.points) || !sc.points.length) stop('points must be a list');
      else sc.points.forEach(function (p, k) { if (!p || !str(p.text) || !str(p.at)) stop('point ' + (k + 1) + ' must be { text, at }'); else if (!SF.words.has(p.at, told)) warn('point ' + (k + 1) + ': at must be words of the case line'); });
      if (!sc.figure || !str(sc.figure.value) || !str(sc.figure.label) || !str(sc.figure.at)) stop('figure must be { value, label, at }'); else if (!SF.words.has(sc.figure.at, told)) warn('figure: at must be words of the case line');
      if (str(sc.lesson) && !SF.words.has(sc.lesson, taught)) warn('the lesson must be words of line ' + (sc.lessonAt + 1));
      if (sc.lessonFrom !== undefined && !SF.words.has(sc.lessonFrom, taught)) warn('lessonFrom must be words of line ' + (sc.lessonAt + 1));
      vo.forEach(function (l, k) { if (l && l.silent && k !== sc.saysAt) stop('a line with no voice is the teller\'s line (saysAt)'); });
    },
    render: function (sc, ctx) {
      var L = sc.lead, said = sc.saysAt >= 0 && sc.vo[sc.saysAt].silent ? sc.vo[sc.saysAt].text : '';
      ctx.main.innerHTML = '<div class="t-case">' +
        '<div class="t-case__pic"><div class="t-case__plate" role="img" aria-label="' + h(sc.alt) + '">' + SF.surface.plate(sc.pic) + '</div>' +
          '<span class="sf-badge sf-badge--tag t-case__where">' + h(sc.where) + '</span>' +
          '<div class="t-case__lead"><img class="t-case__face" src="' + SF.asset(L.face) + '" alt="">' +
            '<div class="t-case__who"><p class="t-case__told">' + h(sc.told) + ' <b>' + h(L.name) + '</b>, ' + h(L.role) + '</p>' +
            (said ? '<blockquote class="sf-bubble sf-bubble--left t-case__quote"><p>“' + h(said) + '”</p></blockquote>' : '') + '</div></div></div>' +
        '<article class="sf-case t-case__card" aria-labelledby="case-t">' +
          '<div class="t-case__title"><p class="sf-eyebrow">' + h(sc.eyebrow) + '</p><h1 id="case-t" class="sf-h2">' + h(sc.heading) + '</h1></div>' +
          '<ul class="t-case__points" role="list">' + sc.points.map(function (p) { return '<li class="t-case__pt">' + room(h(p.text)) + '</li>'; }).join('') + '</ul>' +
          '<p class="sf-case__figure t-case__fig">' + room('<strong>' + (sc.figure.count ? SF.motion.countUp.figure(sc.figure.value) : h(sc.figure.value)) + '</strong><span>' + h(sc.figure.label) + '</span>', 't-case__fig-in') + '</p>' +
          '<div class="t-case__lesson"><div class="t-case__slot"><div><p class="t-case__ask">' + SF.icon('search', 'sf-icon') + '<span>' + h(sc.ask) + '</span></p></div></div>' +
            '<div class="t-case__slot"><div><div class="sf-case__lesson t-case__answer">' + SF.icon('list-checks', 'sf-icon') + '<div><p class="t-case__lesson-head">' + h(sc.lessonHead) + '</p><p class="t-case__lesson-text">' + h(sc.lesson) + '</p>' +
            '<p class="t-case__principle"><b>' + h(sc.principleLabel) + '</b> ' + h(sc.principle) + '</p></div></div></div></div></div>' +
        '</article></div>';
      var root = ctx.main.querySelector('.t-case'), pts = root.querySelectorAll('.t-case__pt'), fig = root.querySelector('.t-case__fig');
      /* an item that arrives below the fold on a phone is brought into view, once, when its room has opened */
      function show(el, now) {
        if (el.classList.contains('is-on')) return; el.classList.add('is-on');
        if (el.classList.contains('t-case__pt')) root.classList.add('is-told');   // its first point: the list is there (hidden until then, so an empty list is never read; CA-02)
        var c = el === fig && fig.querySelector('.t-countup');
        if (c && now) c.textContent = c.getAttribute('data-pre') + c.getAttribute('data-n') + c.getAttribute('data-post');   // seen before: the figure as it is
        else if (c) SF.motion.countUp.count(c, 0);
        /* once its room has opened it stops clipping (is-open); on a phone it is measured then, since before it had no height (CA-07). Where
           nothing can ease (a screen seen before, a desktop or a tablet) it is open at once, without asking: getAnimations() would bring the style
           up to date while the card is still being drawn, and what is drawn after it would then fade in */
        var room = el.querySelector('.t-case__room') || el.closest('.t-case__slot');
        function opened() { el.classList.add('is-open'); if (room.classList.contains('t-case__slot')) room.classList.add('is-open'); }   // the lesson's slot is its room
        if (now || !ctx.phone()) { opened(); return; }
        SF.motion.transitioned(room, 'grid-template-rows', function () {
          if (!root.isConnected || !el.classList.contains('is-on')) return;
          opened();
          /* the subtitle bar docked over the page, measured here (ST-01): ctx.room() would end above the footer and move the page where it stays today */
          var r = el.getBoundingClientRect(), bar = document.querySelector('.sf-subtitle.is-docked'), bottom = bar ? bar.getBoundingClientRect().top : innerHeight;
          if (r.bottom > bottom - 8) el.scrollIntoView({ block: 'nearest', behavior: SF.motion.on() ? 'smooth' : 'auto' }); });
      }
      function at(i, f, now) {
        root.classList.toggle('is-speaking', i === sc.saysAt);
        if (i >= sc.saysAt && sc.saysAt >= 0) root.classList.add('is-quoted');
        var past = function (phrase) { return i > sc.caseAt || (i === sc.caseAt && f >= SF.words.startOf(phrase, sc.vo[i].text)); };
        sc.points.forEach(function (p, k) { if (past(p.at)) show(pts[k], now); });
        if (past(sc.figure.at)) show(fig, now);
        if (i > sc.lessonAt || (i === sc.lessonAt && f >= (sc.lessonFrom ? SF.words.startOf(sc.lessonFrom, sc.vo[i].text) : 0))) { if (!root.classList.contains('is-lesson')) { root.classList.add('is-lesson'); show(root.querySelector('.t-case__answer'), now); } }   // seen before too: its slot is open (no clip)
      }
      /* Replay (the first line again, once the narration has gone on): the card goes back to its start and everything arrives again (CA-03) */
      var went = false;
      function again() { root.classList.remove('is-lesson', 'is-quoted', 'is-speaking', 'is-told'); [].forEach.call(root.querySelectorAll('.is-on, .is-open'), function (el) { el.classList.remove('is-on', 'is-open'); }); }
      if (ctx.seen) { at(sc.vo.length, 1, true); root.classList.remove('is-speaking'); }
      /* a line with no voice is read out once where no subtitle carries it (a desktop, or Subtitles off): focus starts at the card's heading,
         after the teller in reading order (a11y review, 4 Dec 2026) */
      function voiceless(line) { var q = root.querySelector('.t-case__quote'); if (line.silent && q && q.offsetWidth > 1) ctx.announce(line.speaker + ': ' + line.text); }   // its bubble is shown: no subtitle carries it (on a phone with Subtitles on the bubble is 1 px, kept for screen readers, and the subtitle carries it)
      return { onLine: function (line, i) { if (i === 0 && went) again(); if (i > 0) went = true; at(i, 0); voiceless(line); }, onProgress: function (_, i, f) { at(i, f); } };
    }
  };
})();
