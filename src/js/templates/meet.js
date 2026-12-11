/* T17 Meet Erica (Chapter 4; board "Chapter 4 (redesign)", approved 7 Dec 2026; spec ME-01 to ME-12, MO-21). Two screens through `part`
   (Style guide: MeetScene, IdBadge, TraitTags, SpeechBubble, ApprovalSlip, LessonCard, WatchList, SubtitleBar):
   - 'meet' (c4-meet, C4-01 to C4-03): P4-01 in depths, Erica near the camera in front of her desk and chair. At "This is Erica" the room and
     the colleagues cross-fade to their soft copies (a focus pull: no blur is animated) while she comes forward a little; her ID badge swings in
     at "Fourteen years", the years counting up; her traits arrive as they are spoken; Erica's bubble, then the colleague's from the man at
     the left desk as the room comes back sharp (C4-03), the first fading where it was.
   - 'trust' (c4-trust, C4-04, C4-05): the same office nearer and sharp, Erica behind an approval slip. Her earlier approval signs itself at
     "Trust is a good thing"; the lesson card lands at "But trust is never a control" and the room dims (the slip and the card stay bright);
     "Not yet checked" arrives on the line of "Your own checks" (its box printed, dashed: nothing on the slip is a control to press, nor lit
     like Next; 11 Dec 2026). At C4-05 the slip goes (a fading copy where it was), its room closes, the lesson card becomes compact and the
     watch note's room opens: Chapter 5's six moments as six dots joined by a line, drawn left to right, with their count in words; then its
     points, arriving as spoken.
   Data: { id, template: 'meet', part, title, alt, bg, crop,
           who: { img, at: [centre, feet, height], front },                // at: her place in the picture's own units (%); front: nearer than her chair
           layers: { size: [w, h], cx, far, farSoft, mid, midSoft, near },  // part 'meet': the picture in depths and the soft copies of far and mid
           focus: { line, back },                                         // part 'meet': the room goes soft as line `line` starts, sharp again at line `back`
           badge: { name, role, dept, years, line, at },                  // part 'meet'
           slip: { rows: [{ text, who, told, line, at }] },                 // part 'trust'; told: the row's state, read after the line; a row with no `who` also shows it on its line
           watch: { line, label, items: [{ text, at }], cards, told },      // part 'trust'; cards: how many dots; told: their count in words, shown beside them and read after the line
           vo: [{ id, speaker, text, bubble: { side: 'erica' | 'colleague' }, traits: { items }, lesson: { text } }] }
   The state is worked out from (line, share of the line), so Replay and a revisit land right; motion off shows each beat as built. */
(function () {
  'use strict';
  var h = SF.h, startOf = SF.words.startOf;
  function txt(t) { return typeof t === 'string' ? t : t && t.text; }
  function cue(t) { return typeof t === 'string' ? t : t && t.at; }
  function share(sc, line, phrase) { var l = sc.vo[line]; return l && phrase ? SF.words.from(phrase, l.text) : 0; }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  /* her initials as one pen stroke, drawn in (the slip's signature; decorative) */
  var SIG = '<svg class="t-slip__sig" viewBox="0 0 120 40" aria-hidden="true"><path pathLength="1" d="M6 27c6-12 15-19 20-17 4 2-4 12-9 15-4 2 2-6 7-5 4 1 1 9 5 9 5 0 9-14 13-13 3 1-3 13 0 13 4 0 8-12 12-12 4 0 0 11 4 11 5 0 8-9 12-9 3 0 0 8 4 8 6 0 12-10 18-12 5-2 9 0 14 1"/></svg>';

  SF.templates.meet = {
    texts: function (sc, add, arr) {   // for the course data check's limits (engine.js LIMITS, LY-21)
      if (sc.badge) { add('name tag', sc.badge.name); add('name tag role', sc.badge.role); add('name tag role', sc.badge.dept); add('badge years', sc.badge.years); }
      arr(sc.slip && sc.slip.rows).forEach(function (r) { if (r) { add('slip row', r.text); if (!r.who) add('slip state', r.told); } }); arr(sc.watch && sc.watch.items).forEach(function (t) { add('watch point', t && typeof t === 'object' ? t.text : t); }); if (sc.watch) { add('watch label', sc.watch.label); if (sc.watch.cards) add('watch count', sc.watch.told); }   // the words shown on screen too (11 Dec 2026)
    },
    layout: 'story', mainClass: 'sf-main--scene t-main--meet',
    check: function (sc, stop, warn) {
      var lines = sc.vo || [];
      if (sc.part !== 'meet' && sc.part !== 'trust') stop('part must be "meet" or "trust"');
      if (!sc.bg || !sc.alt) stop('needs bg and alt');
      if (!sc.who || !sc.who.img) stop('needs who: { img }');
      else if (sc.who.at !== undefined && !(Array.isArray(sc.who.at) && sc.who.at.length === 3 && sc.who.at.every(num) && sc.who.at[2] > 0)) stop('who.at must be [centre, feet, height] in % of the picture');
      function line(c, what) { if (!c || !lines[c.line]) { stop(what + ' names a line this screen does not have'); return; }
        if (c.at && startOf(c.at, lines[c.line].text) < 0) warn(what + ': "' + c.at + '" is not words of ' + lines[c.line].id); }
      if (sc.part === 'meet') {
        var L = sc.layers;
        if (!L || !Array.isArray(L.size) || L.size.length !== 2 || !L.size.every(function (n) { return num(n) && n > 0; }) || !L.far || !L.mid || !L.near) stop('part "meet" needs layers: { size: [w, h], far, mid, near }');
        if (!sc.focus || !lines[sc.focus.line] || !lines[sc.focus.back]) stop('part "meet" needs focus: { line, back }, two of its lines');
        var b = sc.badge;
        if (!b || !b.name || !b.role || !b.dept || !b.years) stop('part "meet" needs badge: { name, role, dept, years, line, at }'); else line(b, 'badge');
      }
      if (sc.part === 'trust') {
        if (!sc.slip || !Array.isArray(sc.slip.rows) || !sc.slip.rows.length) stop('part "trust" needs slip: { rows }'); else sc.slip.rows.forEach(function (r, k) { if (!r.text || !r.told) stop('slip row ' + k + ' needs text and told'); line(r, 'slip row ' + k); });
        var w = sc.watch;
        if (!w || !w.label || !Array.isArray(w.items) || !w.items.length) stop('part "trust" needs watch: { line, label, items }'); else { if (w.cards && !w.told) stop('watch.cards needs watch.told, the words read for them'); if (!lines[w.line]) stop('watch names a line this screen does not have'); else w.items.forEach(function (t, k) { if (!txt(t)) stop('watch item ' + k + ' needs text'); else if (startOf(cue(t), lines[w.line].text) < 0) warn('watch item "' + txt(t) + '": its cue is not words of ' + lines[w.line].id); }); }
        if (!lines.some(function (l) { return l.lesson; })) stop('part "trust" needs a line with a lesson');
      }
      if (lines.filter(function (l) { return l && l.traits; }).length > 1) warn('only the first line with traits draws them');
      lines.forEach(function (l) {
        if (!l || typeof l.text !== 'string') return;
        ((l.traits && l.traits.items) || []).forEach(function (t) { if (!txt(t)) warn('a trait of ' + l.id + ' has no text'); else if (typeof cue(t) !== 'string' || startOf(cue(t), l.text) < 0) warn('trait "' + txt(t) + '": its cue is not words of ' + l.id); });
        if (l.lesson && startOf(l.lesson.text, l.text) < 0) warn('lesson is not words of ' + l.id);
        if (l.bubble && l.bubble.side !== 'erica' && l.bubble.side !== 'colleague') stop('line ' + l.id + ': bubble.side must be "erica" or "colleague"');
      });
    },
    render: function (sc, ctx) {
      var lines = sc.vo || [], told = [], meet = sc.part === 'meet';
      function say(i, words) { told[i] = (told[i] || '') + '<p>On screen: ' + h(words) + '.</p>'; }
      var at = sc.who.at, erica = '<div class="t-meet__who"' + (at ? ' style="--wl:' + at[0] + '%;--wb:' + at[1] + '%;--wh:' + at[2] + '%"' : '') + '><div class="t-meet__lift">' +
        '<img class="t-meet__erica" src="' + h(SF.asset(sc.who.img)) + '" alt=""></div></div>';
      var pic, L = sc.layers;
      if (meet) {   // the picture in depths; a plate of the picture's own shape covers the scene (crop: --cx), so Erica and her chair agree at every cut (ME-02)
        var im = function (src, cls) { return '<img class="t-meet__l' + (cls ? ' ' + cls : '') + '" src="' + h(SF.asset(src)) + '" alt="">'; };
        var near = '<div class="t-meet__d t-meet__d--near">' + im(L.near) + '</div>', who = '<div class="t-meet__d t-meet__d--who' + (sc.who.front ? ' t-meet__d--close' : '') + '">' + erica + '</div>';
        pic = '<div class="t-meet__pic t-meet__pic--plate" style="--ar:' + (L.size[0] / L.size[1]).toFixed(4) + ';--cx:' + (L.cx || 0.5) + '"><div class="t-meet__plate">' +
          '<div class="t-meet__d t-meet__d--far">' + im(L.far) + (L.farSoft ? im(L.farSoft, 't-meet__soft') : '') + '</div>' +
          '<div class="t-meet__d t-meet__d--mid">' + im(L.mid) + (L.midSoft ? im(L.midSoft, 't-meet__soft') : '') + '</div>' +
          (sc.who.front ? near + who : who + near) + '</div></div>';   // front: nearer the camera than her chair, cut by the picture's foot
        erica = '';
      } else pic = '<div class="t-meet__pic">' + SF.img(sc.bg, sc.crop, 'sf-scene__bg t-meet__bg') + '</div>';
      var inScene = '', over = '';
      lines.forEach(function (l, i) {   // each bubble's sharp corner points to its speaker (SpeechBubble)
        if (l.bubble) inScene += '<div class="sf-scene__layer t-meet__say t-meet__say--' + h(l.bubble.side) + '" data-line="' + i + '"><div class="sf-bubble sf-bubble--left">“' + h(l.text) + '”</div></div>';
      });
      if (meet) {
        var b = sc.badge;
        say(b.line, b.name + ', ' + b.role + ', ' + b.dept + ', ' + b.years);
        inScene += '<div class="t-meet__badge" data-line="' + b.line + '" data-at="' + share(sc, b.line, b.at) + '"><span class="t-meet__card"><span class="t-meet__clip"></span>' +
          '<span class="t-meet__name">' + h(b.name) + '</span><span class="t-meet__role">' + h(b.role) + '<span class="t-meet__dept">' + h(b.dept) + '</span></span>' +
          '<span class="t-meet__years">' + SF.icon('badge-check', 'sf-icon sf-icon--sm') + '<span>' + SF.motion.countUp.figure(b.years) + '</span></span></span></div>';
        var tl = lines.findIndex(function (l) { return l.traits; });
        if (tl >= 0) over += '<ul class="sf-traits t-meet__traits">' + lines[tl].traits.items.filter(txt).map(function (t) {
          if (typeof t !== 'string') say(tl, t.text);   // the storyboard's words for what the line says: read after the line (ME-11)
          return '<li class="t-meet__trait" data-line="' + tl + '" data-at="' + share(sc, tl, cue(t)) + '">' + h(txt(t)) + '</li>'; }).join('') + '</ul>';
      } else {
        inScene += '<div class="t-meet__dim"></div>';   // the room dims at the lesson; the slip and the card lie above it (ME-07)
        var rows = sc.slip.rows.map(function (r) {
          return '<li class="t-slip__row t-slip__row--' + (r.who ? 'done' : 'you') + '" data-line="' + r.line + '" data-at="' + share(sc, r.line, r.at) + '">' +
            '<span class="t-slip__box">' + (r.who ? SF.icon('check') : '') + '</span><span class="t-slip__label">' + h(r.text) + '</span>' +
            (r.who ? '<span class="t-slip__by">' + SIG + '<span class="t-slip__who">' + h(r.who) + '</span></span>' : '<span class="t-slip__note">' + h(r.told) + '</span>') + '</li>'; }).join('');
        sc.slip.rows.forEach(function (r) { say(r.line, r.text + ': ' + r.told); });
        var li = lines.findIndex(function (l) { return l.lesson; }), LL = lines[li];
        var w = sc.watch, cards = ''; for (var k = 0; k < (w.cards || 0); k++) cards += '<i style="--k:' + k + '"></i>';
        if (w.cards) say(w.line, w.told);
        w.items.forEach(function (t) { say(w.line, txt(t)); });
        over += '<div class="t-meet__col">' +
          '<div class="t-meet__slot t-meet__slot--slip"><div class="t-slip"><span class="t-slip__doc"><i></i><i></i><i></i></span><ul class="t-slip__rows">' + rows + '</ul></div></div>' +
          '<div class="t-meet__slot t-meet__slot--lesson" data-line="' + li + '" data-at="' + share(sc, li, LL.lesson.text) + '"><section class="sf-lesson"><span class="sf-eyebrow">' + SF.icon('lightbulb', 'sf-icon sf-icon--sm') + ' Lesson</span><p class="sf-lesson__text">' + h(LL.lesson.text) + '</p></section></div>' +
          '<div class="t-meet__slot t-meet__slot--watch" data-line="' + w.line + '"><section class="t-watch"><span class="sf-eyebrow">' + SF.icon('eye', 'sf-icon sf-icon--sm') + ' ' + h(w.label) + '</span>' +
            (cards ? '<div class="t-watch__path" style="--n:' + w.cards + '"><span class="t-watch__dots">' + cards + '</span><span class="t-watch__count">' + h(w.told) + '</span></div>' : '') +
            '<ul class="t-watch__items">' + w.items.map(function (t, k) { return '<li data-at="' + share(sc, w.line, cue(t)) + '">' + SF.icon(k ? 'circle-help' : 'list-checks', 'sf-icon sf-icon--sm') + h(txt(t)) + '</li>'; }).join('') + '</ul>' +
            '</section></div></div>';
      }
      /* The picture is described once and every line is listed with what is on screen only, so a screen reader reads it at its own pace; the
         moving scene itself is hidden from them (ME-11). */
      ctx.main.innerHTML = '<h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' +
        '<div class="sf-visually-hidden"><p>' + h(sc.alt) + '</p>' + lines.map(function (l, i) { return '<p>' + h(l.speaker) + ': ' + h(l.text) + '</p>' + (told[i] || ''); }).join('') + '</div>' +
        '<div class="sf-scene-area t-meet t-meet--' + sc.part + '" aria-hidden="true"><div class="sf-scene">' + pic + erica + inScene + '</div>' +
        '<div class="t-meet__over">' + over + '</div></div>';
      /* the soft copies are not painted until the pull: decode them now, so the cross-fade does not wait on them (MO-21) */
      [].forEach.call(ctx.main.querySelectorAll('.t-meet__soft'), function (img) { if (img.decode) img.decode().catch(function () { /* drawn when it arrives */ }); });

      var root = ctx.main.querySelector('.t-meet');
      var says = [].slice.call(root.querySelectorAll('.t-meet__say')), timed = [].slice.call(root.querySelectorAll('[data-at]'));
      function past(el, i, f) { var n = +(el.getAttribute('data-line') || el.closest('[data-line]').getAttribute('data-line')); return i > n || (i === n && f >= +el.getAttribute('data-at')); }
      /* a phone: what arrives under the picture is brought into view once, after its room has opened (as a story scene, SC-04); not in a very
         short window, where the header and the footer scroll with the page (LY-17) and moving it would take the picture and the controls away */
      function arrive(el) { if (!ctx.phone() || !ctx.stickyHeader() || !ctx.audio.playing || !el.closest('.t-meet__over')) return; setTimeout(function () { if (el.isConnected && el.getClientRects().length) ctx.show(el); }, 220); }
      function slot(k) { return root.querySelector('.t-meet__slot--' + k); }
      /* one state for (line, share): what has been said is shown; what is new arrives (its CSS motion plays when its class is added) */
      function apply(i, f) {
        root.classList.toggle('is-lift', i >= (meet ? sc.focus.line : 0));   // the focus pull and her lift start with the focus line
        if (meet) root.classList.toggle('is-back', i >= sc.focus.back);   // the focus goes back to the room for the colleague's line
        timed.forEach(function (el) {
          var on = past(el, i, f), was = el.classList.contains('is-on');
          if (on === was) return;
          if (on && el.classList.contains('t-meet__slot--lesson')) { el.classList.add('is-on'); SF.motion.room(el, 0); arrive(el); return; }
          var box = on && el.closest('.t-watch'), was0 = box ? box.getBoundingClientRect().height : null;   // a watch point: the note's room opens to it
          el.classList.toggle('is-on', on); if (on) arrive(el);
          if (box && el.closest('.t-meet__slot--watch').classList.contains('is-on')) SF.motion.room(box, was0);
          if (on && el.classList.contains('t-meet__badge')) SF.motion.countUp.count(el.querySelector('.t-countup'), 450);
        });
        if (!meet) {
          root.classList.toggle('is-firm', slot('lesson').classList.contains('is-on'));
          var w = slot('watch'), on = i >= sc.watch.line, s = slot('slip');
          if (on !== w.classList.contains('is-on')) {
            if (on && SF.motion.on()) {   // ME-08: the slip fades where it was while its room closes; the lesson card's and the note's rooms ease
              var r = s.getBoundingClientRect(), ls = slot('lesson'), hl = ls.getBoundingClientRect().height;
              SF.motion.leave(s.querySelector('.t-slip'), { cls: 't-slip--leaving', box: r, host: root.querySelector('.t-meet__col'), tidy: function (g) { g.querySelectorAll('.is-on').forEach(function (e) { e.classList.add('is-still'); }); } });
              s.classList.add('is-gone'); w.classList.add('is-on'); root.classList.add('is-watch');
              SF.motion.room(ls, hl, { ms: SF.motion.ms('--sf-dur-story') });
              SF.motion.room(s, r.height); SF.motion.room(w, 0, { ms: SF.motion.ms('--sf-dur-story'), visible: true }); arrive(w);
            } else { s.classList.toggle('is-gone', on); w.classList.toggle('is-on', on); root.classList.toggle('is-watch', on); }
          }
        }
      }
      function bubbleFor(i) {   // a speaker change: the bubble that leaves fades where it was while the next pops in (ME-05)
        says.forEach(function (s) {
          var n = +s.getAttribute('data-line'), on = n === i;
          if (!on && s.classList.contains('is-on') && SF.motion.on() && !ctx.held() && s.getClientRects().length)
            SF.motion.leave(s, { cls: 't-meet__say--leaving', tidy: function (g) { g.classList.remove('is-on'); g.removeAttribute('data-line'); } });
          s.classList.toggle('is-on', on);
        });
      }
      return {
        onLine: function (line, i) {
          if (i === 0) {   // a new start (the first play, Replay): everything back to before, then the opening plays again (ME-10)
            timed.forEach(function (el) { el.classList.remove('is-on'); }); root.classList.remove('is-lift', 'is-back', 'is-firm', 'is-watch');
            if (!meet) { slot('slip').classList.remove('is-gone'); slot('watch').classList.remove('is-on'); }
            void root.offsetWidth;
          }
          bubbleFor(i); apply(i, 0);
        },
        onProgress: function (line, i, f) { apply(i, f); }
      };
    }
  };
})();
