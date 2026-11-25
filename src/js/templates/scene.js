/* T03 Story scene (Style guide: ScreenLayout scene, SpeechBubble, SubtitleBar, CharacterTag, TraitTags, FactCallout, LessonCard).
   A background, one or more characters, and things that appear with the voice-over line they belong to.

   Data:
     { id, template: 'scene', title, alt,                      // alt: one sentence describing the picture
       bg: 'media/img/….webp',
       cast: [{ img, left, bottom, height, shadow: { left, width } }],            // all positions in % of the scene
       vo: [{ id, speaker, text,                              // text = the VO script line, word for word
              bubble: { left, top, side, upright: { left, top } },   // shows this line as a speech bubble; side 'left' = speaker is below-left; upright = its place in the 4:3 cut of a tablet held upright (LY-19), where a character takes more of the width
              tag:    { name, role, left, top },              // name tag
              traits: { items: [...], left, top, cols },      // each item must be words from this line; appears as it is spoken; cols: 2 = two columns on a wide window (four or more items under a lesson).
                                                               // Or a list of such groups for a long line: a group gives its place to the next one when the next one's first item is spoken
              lesson: { text, left, top, width },                 // text must be words from this line; appears as it is spoken
              fact:   { figure, text, source, left, top },    // source: the work's title (shown in italics after "Source: ACFE, ")
              keep: true }] }                                 // keep what this line shows until the screen ends (default: until the next line)
   On a phone the scene is small, so tags, traits, lesson and fact move under it; bubbles are hidden there (the subtitle carries the line). */
(function () {
  'use strict';
  var h = SF.h;
  function pos(o) { var u = o.upright; return 'left:' + o.left + '%;top:' + o.top + '%;max-width:' + Math.min(o.width || 100, 98 - o.left) + '%' +
    (u ? ';--up-l:' + u.left + '%;--up-t:' + u.top + '%;--up-w:' + (98 - u.left) + '%' : ''); }   // never past the scene's right edge (2% margin)
  /* share of the line (by words) at which a phrase begins; -1 if the phrase is not in the line */
  var startOf = SF.words.startOf;
  function beat(i, keep, cls, style, inner, at, until) { return '<div class="t-beat ' + cls + '" data-line="' + i + '" data-at="' + (at || 0) + '"' + (until ? ' data-until="' + until + '"' : '') + (keep ? ' data-keep' : '') + ' style="' + style + '">' + inner + '</div>'; }
  function groups(l) { return !l.traits ? [] : Array.isArray(l.traits) ? l.traits : [l.traits]; }
  function firstOf(g, l) { var at = (Array.isArray(g.items) ? g.items : []).map(function (t) { return startOf(t, l.text); }).filter(function (x) { return x >= 0; }); return at.length ? Math.min.apply(null, at) : 0; }

  SF.templates.scene = {
    layout: 'story', mainClass: 'sf-main--scene',
    check: function (sc, stop, warn) {
      if (!sc.bg) stop('no background picture (bg)');
      (sc.vo || []).forEach(function (l) { if (!l || typeof l.text !== 'string') return;
        groups(l).forEach(function (g, k, all) { if (!g || !Array.isArray(g.items)) { stop('the traits of line ' + l.id + ' need a list of items'); return; }
          g.items.forEach(function (t) { if (startOf(t, l.text) < 0) warn('trait "' + t + '" is not in line ' + l.id); });
          if (k && firstOf(g, l) <= firstOf(all[k - 1], l)) warn('the groups of traits of line ' + l.id + ' are not in the order they are spoken'); });
        if (l.lesson && startOf(l.lesson.text, l.text) < 0) warn('lesson is not words from line ' + l.id); });
    },
    render: function (sc, ctx) {
      var inScene = '', over = '', lines = sc.vo || [];
      (sc.cast || []).forEach(function (c) {
        if (c.shadow) inScene += '<span class="sf-scene__contact" style="left:' + c.shadow.left + '%;bottom:1%;width:' + c.shadow.width + '%"></span>';
        inScene += '<img class="sf-scene__character" src="' + SF.asset(c.img) + '" alt="" style="left:' + c.left + '%;bottom:' + (c.bottom || 0) + '%;height:' + c.height + '%">';
      });
      lines.forEach(function (l, i) {
        if (l.bubble) inScene += beat(i, l.keep, 'sf-scene__layer', pos(l.bubble), '<div class="sf-bubble' + (l.bubble.side === 'left' ? ' sf-bubble--left' : '') + '">“' + h(l.text) + '”</div>');
        if (l.tag) over += beat(i, l.keep, 't-over', pos(l.tag), '<div class="sf-nametag"><span class="sf-nametag__name">' + h(l.tag.name) + '</span><span class="sf-nametag__role">' + h(l.tag.role) + '</span></div>');
        var traits = '', lesson = '', first = Infinity, la = -1;
        groups(l).forEach(function (g, k, all) {   // a later group arrives with its first item; the one before it leaves then
          traits += beat(i, l.keep && k === all.length - 1, 't-over', pos(g), '<ul class="sf-traits' + (g.cols === 2 ? ' sf-traits--2' : '') + '">' + g.items.map(function (t) {
            var at = startOf(t, l.text); if (at >= 0) first = Math.min(first, at);
            return '<li class="t-trait" data-at="' + Math.max(0, at) + '">' + h(t) + '</li>'; }).join('') + '</ul>', k ? firstOf(g, l) : 0, k < all.length - 1 ? firstOf(all[k + 1], l) : 0);
        });
        if (l.lesson) {
          la = startOf(l.lesson.text, l.text);
          lesson = beat(i, l.keep, 't-over', pos(l.lesson), '<section class="sf-lesson"><span class="sf-eyebrow">' + SF.icon('lightbulb', 'sf-icon sf-icon--sm') + ' Lesson</span><p class="sf-lesson__text">' + h(l.lesson.text) + '</p></section>', Math.max(0, la));
        }
        over += la >= 0 && la < first ? lesson + traits : traits + lesson;   // in the order they are spoken: under a phone's picture the items stack in this order (c3-bridge says its lesson before its four points)
        if (l.fact) over += beat(i, l.keep, 't-over', pos(l.fact), '<figure class="sf-fact' + (l.fact.figure ? '' : ' sf-fact--plain') + '">' + (l.fact.figure ? '<p class="sf-fact__figure">' + h(l.fact.figure) + '</p>' : '') +
          '<figcaption><p class="sf-fact__text">' + h(l.fact.text) + '</p><p class="sf-fact__source">Source: ' + h(l.fact.by || 'ACFE') + ', <cite>' + h(l.fact.source) + '</cite></p></figcaption></figure>');
      });
      /* The picture is described once and every line is listed, with any on-screen-only text (name tag, fact and its source), so a
         screen-reader or braille user can read the scene at their own pace. The moving scene itself is hidden from them: it only repeats these words. */
      ctx.main.innerHTML = '<h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' +
        '<div class="sf-visually-hidden">' + (sc.alt ? '<p>' + h(sc.alt) + '</p>' : '') + lines.map(function (l) {
          return '<p>' + h(l.speaker) + ': ' + h(l.text) + '</p>' +
            (l.tag ? '<p>On screen: ' + h(l.tag.name) + ', ' + h(l.tag.role) + '.</p>' : '') +
            (l.fact ? '<p>On screen: ' + (l.fact.figure ? h(l.fact.figure) + ' ' : '') + h(l.fact.text) + ' Source: ' + h(l.fact.by || 'ACFE') + ', ' + h(l.fact.source) + '.</p>' : ''); }).join('') + '</div>' +
        '<div class="sf-scene-area t-scene" aria-hidden="true"><div class="sf-scene"><img class="sf-scene__bg" src="' + SF.asset(sc.bg) + '" alt=""' + (sc.bgAt ? ' style="object-position: ' + h(sc.bgAt) + '"' : '') + '>' + inScene + '</div>' +
        (over ? '<div class="t-scene__over">' + over + '</div>' : '') + '</div>';
      var beats = [].slice.call(ctx.main.querySelectorAll('.t-beat')), traits = [].slice.call(ctx.main.querySelectorAll('.t-trait'));
      function lineOf(el) { return +el.closest('.t-beat').getAttribute('data-line'); }
      /* A lesson card is as wide as its words, not as wide as it is allowed to be (CSS cannot shrink a box to wrapped text). Not on a phone, where it is full width. */
      function hug(b) {
        var t = b.querySelector('.sf-lesson__text'); if (!t || b.hasAttribute('data-hug') || window.matchMedia('(max-width: 767px)').matches) return;
        var r = document.createRange(); r.selectNodeContents(t); var w = r.getBoundingClientRect().width, card = t.closest('.sf-lesson'), cs = getComputedStyle(card);
        if (w > 0) { card.style.width = Math.ceil(w + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 1) + 'px'; b.setAttribute('data-hug', ''); }
      }
      /* Where the items sit under the picture (a phone, a very short window, a low upright tablet) one that arrives below the fold is brought into view;
         the subtitle then docks above the footer (LY-17). Only while the line plays: a finished screen is left where the learner put it. */
      function arrived(el) { if (SF.audio.playing && getComputedStyle(el.closest('.t-beat')).position === 'static') SF.chrome.show(el.closest('.t-beat'), el); }
      function show() { beats.forEach(function (b) { if (b.classList.contains('is-on')) hug(b); }); }
      return {
        onLine: function (line, i) {
          beats.forEach(function (b) { var n = +b.getAttribute('data-line'); b.classList.toggle('is-on', (n === i && !+b.getAttribute('data-at')) || (n < i && b.hasAttribute('data-keep'))); });
          traits.forEach(function (t) { if (lineOf(t) >= i) { t.classList.remove('is-on'); t.removeAttribute('data-seen'); } });
          show();
        },
        onProgress: function (line, i, f) {
          traits.forEach(function (t) { if (lineOf(t) === i && f >= +t.getAttribute('data-at')) t.classList.add('is-on'); });
          beats.forEach(function (b) { if (+b.getAttribute('data-line') !== i) return; var was = b.classList.contains('is-on'), until = +b.getAttribute('data-until');
            if (until && f >= until) b.classList.remove('is-on'); else if (f >= +b.getAttribute('data-at')) b.classList.add('is-on');
            if (!was && b.classList.contains('is-on')) arrived(b); });
          traits.forEach(function (t) { if (lineOf(t) === i && t.classList.contains('is-on') && !t.hasAttribute('data-seen')) { t.setAttribute('data-seen', ''); arrived(t); } });
          show();
        }
      };
    }
  };
})();
