/* T03 Story scene (Style guide: ScreenLayout scene, SpeechBubble, SubtitleBar, CharacterTag, TraitTags, FactCallout, LessonCard).
   A background, one or more characters, and things that appear with the voice-over line they belong to.

   Data:
     { id, template: 'scene', title, alt,                      // alt: one sentence describing the picture
       bg: 'media/img/….webp', crop: 'x% y%',               // crop: the part of the picture kept in view where it is cut, e.g. an upright tablet's 4:3 (LY-22)
       cut: { phone: '3 / 2', upright: '1 / 1' },            // a taller cut of the picture on a phone and on a tall upright tablet (SC-06); either may be left out
       detail: { clip, x, y, w, h },                          // optional: a small moving part of the picture (MO-13), a clip (path without extension: a .webm and an .mp4 ship) of the patch x, y, w, h in the picture's own pixels
                                                               // hold: true keeps it on its last frame (a clip of the whole picture: Chapter 6's bridge)
       cast: [{ img, left, bottom, height, shadow: { left, width },  // all positions in % of the scene
                cut: { phone, upright } }],                  // with a screen cut: the character's centre in that cut, in % of its width (default 50)
       vo: [{ id, speaker, text,                              // text = the VO script line, word for word
              bubble: { left, top, side, upright: { left, top } },   // shows this line as a speech bubble; side 'left' = speaker is below-left; upright = its place in the 4:3 cut of a tablet held upright (LY-19), where a character takes more of the width
              tag:    { name, role, left, top },              // name tag
              tags:   [{ name, role, left, top, upright }],    // or several, one per person in the picture (c6-bridge; SC-14); on a phone in one row under it
              traits: { items: [...], left, top, width, cols, upright: { left, top } },   // each item must be words from this line; appears as it is spoken; cols: 2 = two columns on a wide window (four or more items under a lesson).
                                                               // width: the most it may take, in % of the scene, so that beside a character it ends before the face on a small picture too (SC-07)
                                                               // Or { items, under: true }: in one column under the lesson card kept from an earlier line, at a fixed gap at every size (no place of its own; SC-07)
                                                               // On a line with its own lesson, the first group may say under: true and give a top: all the groups then sit under that card in one column,
                                                               // at top where the card leaves room and 12 px under the card where it does not (c3-bridge; WCAG 1.4.12 text spacing, SC-07);
                                                               // where they do not fit on the picture, they and the subtitle go under it for the line (see fit below)
                                                               // An item may instead be { text, at }: the storyboard's words for what the line says (C4-01 "Never takes leave"), shown when the phrase `at` of the line is spoken (SC-01)
                                                               // upright: its place on a tall upright tablet, as for a bubble (LY-19)
                                                               // Or a list of such groups for a long line, stacked in one place (left and top of the first); such a scene puts its items under the picture on an upright tablet too.
                                                               // A later group may have a label: a small heading over its items (words from the line), shown as it is spoken
              lesson: { text, left, top, width },                 // text must be words from this line; appears as it is spoken
              fact:   { figure, text, source, left, top },    // source: the work's title (shown in italics after "Source: ACFE, ")
              inbox:  { screen, head, at },                   // the requests of an inbox screen (T04) on your screen, under head (words from the chapter's opening sentence), from the words `at` of this line
              inbox:  { screen, results: true },              // or the learner's decisions on them, as the inbox showed them (a request not decided has none); a panel, not a control
              keep: true }],                                  // keep what this line shows until the screen ends (default: until the next line)
       size, layers, surfaces, zoom,                          // optional: the picture in depths, words on its surfaces, held nearer (surface.js, MO-16, SC-11)
       grade: 0–6,                                            // optional: a little more ink over the picture at each step (SC-12; 3.6% and an 11% vignette a step)
       moment: { n, of, label } }                             // optional: the marker of one moment in a series, label its words ("Moment 1 of 6"; SC-12)
   The check stops a screen whose place is missing, not a number or out of range: an item's left 0–90 and top 0–95 (width above 0, up to 100);
   a character's left 0–100, height above 0 up to 400, and a bottom that keeps part of it in the picture.
   Places become custom properties (--l, --t, --w; a character's --cl, --cb, --ch; its shadow's --sl, --sw) on the classes t-at, t-at--up, t-cast
   and t-contact, with t-scene--cut-phone and t-scene--cut-up on the scene, and course.css applies them at each size; the data stays as above.
   On a phone the scene is small, so tags, traits, lesson and fact move under it; bubbles are hidden there (the subtitle carries the line).
   The requests panel stays on the picture (on a phone, its heading only); the results go under the picture on a tablet and under the lesson on a phone. */
(function () {
  'use strict';
  var h = SF.h;
  /* A place on the scene: the numbers go to custom properties, and the classes let course.css choose which apply at each size (t-at: the wide
     picture; t-at--up: a tablet held upright). No inline left or top, so the stylesheet never has to beat one (survey change 4). */
  function pos(o) { var u = o.upright; return { c: ' t-at' + (u ? ' t-at--up' : ''), s: '--l:' + o.left + '%;--t:' + o.top + '%;--w:' + Math.min(o.width || 100, 98 - o.left) + '%' +
    (u ? ';--up-l:' + u.left + '%;--up-t:' + u.top + '%;--up-w:' + (98 - u.left) + '%' : '') }; }   // never past the scene's right edge (2% margin)
  var NOWHERE = { c: '', s: '' };   // an item with no place of its own (it sits in a column, or in a panel)
  function at(p) { return p.s ? ' style="' + p.s + '"' : ''; }
  /* share of the line (by words) at which a phrase begins; -1 if the phrase is not in the line */
  var startOf = SF.words.startOf;
  function beat(i, keep, cls, p, inner, from) { return '<div class="t-beat ' + cls + p.c + '" data-line="' + i + '" data-at="' + (from || 0) + '"' + (keep ? ' data-keep' : '') + at(p) + '>' + inner + '</div>'; }
  function groups(l) { return !l.traits ? [] : Array.isArray(l.traits) ? l.traits : [l.traits]; }
  function under(l) { var g = groups(l); return !!(g.length && g[0] && g[0].under); }   // the traits sit under a lesson card (SC-07)
  function itemText(t) { return typeof t === 'string' ? t : t && typeof t.text === 'string' ? t.text : ''; }
  function itemAt(t) { return typeof t === 'string' ? t : t && t.at; }   // the phrase of the line at which the item appears
  var RATIO = /^\d{1,2}(\.\d+)? \/ \d{1,2}(\.\d+)?$/;   // a cut is written as for CSS aspect-ratio: '3 / 2'
  function ratio(v) { return typeof v === 'string' && RATIO.test(v) && v.split(' / ').every(function (n) { return +n > 0; }); }
  function pct(v) { return typeof v === 'number' && v >= 0 && v <= 100; }
  /* the line whose lesson card the traits of line i sit under (traits.under): its own, or a kept one from an earlier line; or -1 */
  function stackOf(lines, i) { if (lines[i] && lines[i].lesson) return i; for (var k = i - 1; k >= 0; k--) if (lines[k] && lines[k].lesson) return lines[k].keep ? k : -1; return -1; }
  function inboxOf(l) { return COURSE.screens.filter(function (s) { return s.id === l.inbox.screen; })[0]; }

  SF.templates.scene = {
    layout: 'story', mainClass: 'sf-main--scene',
    check: function (sc, stop, warn) {
      if (!sc.bg) stop('no background picture (bg)');
      SF.surface.check(sc, stop);
      if (sc.grade !== undefined && !(sc.grade >= 0 && sc.grade <= 6 && sc.grade % 1 === 0)) stop('grade must be a whole number from 0 to 6: ' + JSON.stringify(sc.grade));
      if (sc.moment !== undefined) { var mo = sc.moment || {}; if (!(mo.of >= 1 && mo.of % 1 === 0 && mo.n >= 1 && mo.n <= mo.of && mo.n % 1 === 0) || typeof mo.label !== 'string' || !mo.label) stop('moment must be { n, of, label }, n from 1 to of'); }
      if (sc.detail !== undefined) { var d = sc.detail || {}; if (!d.clip || !['x', 'y', 'w', 'h'].every(function (k) { return typeof d[k] === 'number' && d[k] >= 0; }) || !(d.w > 0 && d.h > 0)) stop('detail needs a clip and x, y, w, h (the patch in the picture’s own pixels)'); if (d.hold !== undefined && d.hold !== true) stop('detail.hold is true or left out'); }
      if (sc.cut !== undefined) { if (!sc.cut || typeof sc.cut !== 'object') stop('screen.cut must be { phone, upright }');
        else ['phone', 'upright'].forEach(function (k) { if (sc.cut[k] !== undefined && !ratio(sc.cut[k])) stop('screen.cut.' + k + ' must be a ratio such as "3 / 2": ' + JSON.stringify(sc.cut[k])); }); }
      /* Places: a typing slip (a missing number, a word, 400 for 40) would put an item in the scene's corner with nothing to say so. Loose ranges:
         an item's left leaves it some width (it never passes 98%); a character may run past the picture's edges (c4-trust) but not leave it. */
      function n(v) { return typeof v === 'number' && isFinite(v); }
      function spot(o, what) { if (!o || typeof o !== 'object') { stop(what + ' needs a place { left, top }'); return; }
        if (!n(o.left) || o.left < 0 || o.left > 90) stop(what + '.left must be a number from 0 to 90: ' + JSON.stringify(o.left));
        if (!n(o.top) || o.top < 0 || o.top > 95) stop(what + '.top must be a number from 0 to 95: ' + JSON.stringify(o.top));
        if (o.width !== undefined && (!n(o.width) || o.width <= 0 || o.width > 100)) stop(what + '.width must be a number above 0, up to 100: ' + JSON.stringify(o.width));
        if (o.upright !== undefined) spot(o.upright, what + '.upright'); }
      (sc.cast || []).forEach(function (c, k) { var w = 'cast[' + k + ']'; if (!c || typeof c !== 'object') { stop(w + ' must be { img, left, bottom, height }'); return; }
        if (!n(c.left) || c.left < 0 || c.left > 100) stop(w + '.left must be a number from 0 to 100: ' + JSON.stringify(c.left));
        if (!n(c.height) || c.height <= 0 || c.height > 400) stop(w + '.height must be a number above 0, up to 400: ' + JSON.stringify(c.height));
        else if (c.bottom !== undefined && (!n(c.bottom) || c.bottom >= 100 || c.bottom + c.height <= 0)) stop(w + '.bottom must be a number that keeps part of the character in the picture: ' + JSON.stringify(c.bottom));
        if (c.shadow !== undefined && (!c.shadow || !n(c.shadow.left) || c.shadow.left < 0 || c.shadow.left > 100 || !n(c.shadow.width) || c.shadow.width <= 0 || c.shadow.width > 100))
          stop(w + '.shadow must be { left, width }, numbers from 0 to 100: ' + JSON.stringify(c.shadow)); });
      (sc.vo || []).forEach(function (l) { if (!l || typeof l !== 'object') return; var who = 'line ' + l.id + ': ';
        ['bubble', 'tag', 'lesson', 'fact'].forEach(function (k) { if (l[k] !== undefined) spot(l[k], who + k); });
        if (l.tags !== undefined) { if (!Array.isArray(l.tags) || !l.tags.length) stop(who + 'tags must be a list of name tags'); else l.tags.forEach(function (t, k) { spot(t, who + 'tags[' + k + ']'); }); }
        var g = groups(l)[0]; if (g && typeof g === 'object' && !g.under) spot(g, who + 'traits'); });   // traits under a card (their top is checked with the under rules below), and the requests panel, have no place of their own
      (sc.cast || []).forEach(function (c, k) { if (c && c.cut !== undefined) ['phone', 'upright'].forEach(function (w) { if (!c.cut || (c.cut[w] !== undefined && !pct(c.cut[w]))) stop('cast[' + k + '].cut.' + w + ' must be a number from 0 to 100'); }); });
      (sc.vo || []).forEach(function (l) { if (!l || typeof l.text !== 'string') return;
        groups(l).forEach(function (g, k, all) { if (!g || !Array.isArray(g.items)) { stop('the traits of line ' + l.id + ' need a list of items'); return; }
          g.items.forEach(function (t) { if (typeof t === 'string') { if (startOf(t, l.text) < 0) warn('trait "' + t + '" is not in line ' + l.id); return; }
            if (!itemText(t)) warn('a trait of line ' + l.id + ' has no text');
            else if (typeof itemAt(t) !== 'string' || startOf(itemAt(t), l.text) < 0) warn('the trait "' + itemText(t) + '" of line ' + l.id + ': its cue "' + itemAt(t) + '" is not in the line'); });
          if (g.label !== undefined && (!k || startOf(g.label, l.text) < 0)) warn('the label "' + g.label + '" of line ' + l.id + ' must be words from the line, on a later group');
        });
        if (l.inbox) { var ib = l.inbox.screen && inboxOf(l), ch = COURSE.chapters[sc.chapter - 1];
          if (!ib || ib.template !== 'inbox') stop('line ' + l.id + ': inbox.screen must be an inbox screen');
          if (!l.inbox.results && !l.inbox.head) stop('line ' + l.id + ': the requests panel needs its head (a phone shows the head alone)');
          if (l.inbox.head !== undefined && !(ch && SF.words.has(l.inbox.head, ch.intro))) warn('the inbox heading of line ' + l.id + ' is not words from the chapter\'s opening sentence');
          if (l.inbox.at !== undefined && startOf(l.inbox.at, l.text) < 0) warn('inbox.at of line ' + l.id + ' is not in the line'); }
        if (l.lesson && startOf(l.lesson.text, l.text) < 0) warn('lesson is not words from line ' + l.id); });
      (sc.vo || []).forEach(function (l, i) { if (!l || !groups(l).some(function (g) { return g && g.under; })) return;
        if (!groups(l)[0].under) stop('the traits of line ' + l.id + ' are under a lesson card: the first group says so (under: true)');
        else if (!l.lesson && (groups(l).length > 1 || stackOf(sc.vo, i) < 0)) stop('the traits of line ' + l.id + ' are under a lesson card: they must be one group, after a line that keeps its lesson (keep: true)');
        else if (l.lesson && groups(l)[0].top !== undefined && !(pct(groups(l)[0].top) && groups(l)[0].top > l.lesson.top)) stop('the traits of line ' + l.id + ': under their own lesson card, top must be a number below the card’s top');
        else if (l.lesson && groups(l).some(function (g) { return g && Array.isArray(g.items) && g.items.some(function (t) { var a = startOf(itemAt(t), l.text); return a >= 0 && a < startOf(l.lesson.text, l.text); }); }))
          stop('the traits of line ' + l.id + ' are under its own lesson card, so the lesson must be spoken before them'); });
    },
    render: function (sc, ctx) {
      var inScene = '', over = '', lines = sc.vo || [], long = false;
      (sc.cast || []).forEach(function (c) {
        var cut = c.cut ? (c.cut.phone !== undefined ? ';--c-phone:' + c.cut.phone + '%' : '') + (c.cut.upright !== undefined ? ';--c-up:' + c.cut.upright + '%' : '') : '';
        if (c.shadow) inScene += '<span class="sf-scene__contact t-contact" style="--sl:' + c.shadow.left + '%;--sw:' + c.shadow.width + '%"></span>';
        /* MO-14: the side each person slides in from, in each cut (where they stand there), and where they breathe from: the foot of what is
           seen, not the foot of a picture that runs below the scene (c4-trust) */
        var right = (c.left > 50 ? ' t-cast--r' : '') + (c.cut && c.cut.upright > 50 ? ' t-cast--r-up' : '') + (c.cut && c.cut.phone > 50 ? ' t-cast--r-phone' : '');
        var foot = c.bottom < 0 ? ';--cfoot:' + +((c.height + c.bottom) / c.height * 100).toFixed(2) + '%' : '';
        inScene += '<img class="sf-scene__character t-cast' + right + '" src="' + SF.asset(c.img) + '" alt="" style="--cl:' + c.left + '%;--cb:' + (c.bottom || 0) + '%;--ch:' + c.height + '%' + cut + foot + '">';
      });
      /* SC-12: the grade lies over the picture and the people, under what the narration brings; the moment marker sits on the picture. Both static. */
      if (sc.grade) inScene += '<div class="t-grade" style="--grade:' + sc.grade + '"></div>';
      /* the moment marker sits in the header, where the clue hunt's counter is (decided 4 Dec 2026): progress in one place through the chapter,
         nothing over the picture. Its words are read first in the hidden description, so the marker itself is not read twice. */
      if (sc.moment) { var dots = ''; for (var k = 1; k <= sc.moment.of; k++) dots += '<span' + (k < sc.moment.n ? ' class="is-done"' : k === sc.moment.n ? ' class="is-current"' : '') + '></span>';
        ctx.slot('<div class="t-moment" aria-hidden="true"><span class="t-moment__dots">' + dots + '</span>' + h(sc.moment.label) + '</div>'); }
      var plated = !!(sc.layers || sc.surfaces || sc.zoom);
      var panels = '', told = [], stacked = {};   // stacked: the lines whose lesson card has traits under it, in one column (SC-07)
      lines.forEach(function (l, i) { if (under(l)) stacked[stackOf(lines, i)] = true; });   // told: what the requests panel says, for the screen-reader description
      lines.forEach(function (l, i) {
        if (l.inbox) {
          var ib = inboxOf(l), got = l.inbox.results ? String(ctx.answerOf(ib.id) || '') : '', heard = [];
          var rows = ib.requests.map(function (r, k) {
            var res = /^[ap]$/.test(got.charAt(k)) ? SF.inboxResult(ib, k, got.charAt(k)) : null;
            heard.push(r.subject + (res ? ': ' + res.text : ''));
            return '<div class="t-mail__row"><span class="sf-avatar">' + h(r.avatar) + '</span><span class="t-mail__from">' + h(r.from) + '</span><span class="t-mail__time">' + h(r.time) + '</span>' +
              '<span class="t-mail__subject">' + h(r.subject) + '</span>' + (res ? '<span class="sf-badge ' + res.cls + '">' + h(res.text) + '</span>' : '') + '</div>'; }).join('');
          var mail = beat(i, l.keep, 't-mail t-mail--' + (l.inbox.results ? 'results' : 'new'), NOWHERE, (l.inbox.head ? '<p class="t-mail__head">' + h(l.inbox.head) + '</p>' : '') + rows,
            l.inbox.at ? Math.max(0, startOf(l.inbox.at, l.text)) : 0);
          if (l.inbox.results) panels += mail; else inScene += mail;   // the requests arrive on the wall; the results have a place of their own under the picture where it is small
          told[i] = '<p>On screen: ' + (l.inbox.head ? h(l.inbox.head) + ': ' : '') + h(heard.join('; ')) + '.</p>';
        }
        if (l.bubble) inScene += beat(i, l.keep, 'sf-scene__layer', pos(l.bubble), '<div class="sf-bubble' + (l.bubble.side === 'left' ? ' sf-bubble--left' : '') + '">“' + h(l.text) + '”</div>');
        function nametag(t) { return '<div class="sf-nametag"><span class="sf-nametag__name">' + h(t.name) + '</span><span class="sf-nametag__role">' + h(t.role) + '</span></div>'; }
        if (l.tag) over += beat(i, l.keep, 't-over', pos(l.tag), nametag(l.tag));
        if (Array.isArray(l.tags)) l.tags.forEach(function (t, k) { var p = pos(t); p.s += ';--r:' + k; over += beat(i, l.keep, 't-over t-over--tag', p, nametag(t)); });   // SC-14: --r, their order, so they pop up one after another
        var traits = '', lesson = '', first = Infinity, la = -1;
        var below = under(l);
        if (groups(l).length) traits = beat(i, l.keep, 't-over t-over--traits' + (groups(l).length > 1 && groups(l).every(function (g) { return g.cols === 2; }) ? ' t-over--cols2' : ''), below ? NOWHERE : pos(groups(l)[0]), groups(l).map(function (g) {
          return '<ul class="sf-traits' + (g.cols === 2 ? ' sf-traits--2' : '') + '">' + g.items.filter(itemText).map(function (t) {   // an item with no text (reported by the check) is left out
            var at = startOf(itemAt(t), l.text); if (at >= 0) first = Math.min(first, at);
            if (typeof t !== 'string') told[i] = (told[i] || '') + '<p>On screen: ' + h(itemText(t)) + '.</p>';   // words that are not spoken are read after the line (SC-03)
            return '<li class="t-trait" data-at="' + Math.max(0, at) + '">' + h(itemText(t)) + '</li>'; }).join('').replace(/^/, g.label ? '<li class="t-trait t-trait--label" data-at="' + Math.max(0, startOf(g.label, l.text)) + '">' + h(g.label) + '</li>' : '') + '</ul>'; }).join(''));
        if (groups(l).length > 1) long = true;
        if (l.lesson) {
          la = startOf(l.lesson.text, l.text);
          lesson = beat(i, l.keep, 't-over', stacked[i] ? NOWHERE : pos(l.lesson), '<section class="sf-lesson"><span class="sf-eyebrow">' + SF.icon('lightbulb', 'sf-icon sf-icon--sm') + ' Lesson</span><p class="sf-lesson__text">' + h(l.lesson.text) + '</p></section>', Math.max(0, la));
          if (stacked[i]) { var own = below && l.lesson, p = pos(l.lesson), top = own && groups(l)[0].top;
            if (typeof top === 'number') p = { c: p.c + ' t-stack--own', s: p.s + ';--rise:' + +((top - l.lesson.top) / (100 - l.lesson.top) * 100).toFixed(3) + '%' };   // where the points sit while the card leaves room, as a share of the column's height
            lesson = '<div class="t-stack' + p.c + '"' + at(p) + '>' + lesson + '<!--under-' + i + '--></div>'; }   // the card and its traits (later, or of this line) under it: one column in the card's place
        }
        if (below) { var add = traits, mark = '<!--under-' + stackOf(lines, i) + '-->', put = function () { return add + mark; };   // a function: no $ patterns; the mark stays for a later line
          if (stackOf(lines, i) === i) lesson = lesson.replace(mark, put); else over = over.replace(mark, put); traits = ''; }
        over += la >= 0 && la < first ? lesson + traits : traits + lesson;   // in the order they are spoken: under a phone's picture the items stack in this order (c3-bridge says its lesson before its four points)
        if (l.fact) over += beat(i, l.keep, 't-over', pos(l.fact), '<figure class="sf-fact' + (l.fact.figure ? '' : ' sf-fact--plain') + '">' + (l.fact.figure ? '<p class="sf-fact__figure">' + h(l.fact.figure) + '</p>' : '') +
          '<figcaption><p class="sf-fact__text">' + h(l.fact.text) + '</p><p class="sf-fact__source">Source: ' + h(l.fact.by || 'ACFE') + ', <cite>' + h(l.fact.source) + '</cite></p></figcaption></figure>');
      });
      /* The picture is described once and every line is listed, with any on-screen-only text (name tag, fact and its source), so a
         screen-reader or braille user can read the scene at their own pace. The moving scene itself is hidden from them: it only repeats these words. */
      ctx.main.innerHTML = '<h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' +
        '<div class="sf-visually-hidden">' + (sc.moment ? '<p>' + h(sc.moment.label) + '.</p>' : '') + (sc.alt ? '<p>' + h(sc.alt) + '</p>' : '') +
          SF.surface.said(sc).map(function (t) { return '<p>On screen: ' + h(t) + '</p>'; }).join('') + lines.map(function (l, i) {
          return '<p>' + h(l.speaker) + ': ' + h(l.text) + '</p>' +
            (l.tag ? '<p>On screen: ' + h(l.tag.name) + ', ' + h(l.tag.role) + '.</p>' : '') +
            (Array.isArray(l.tags) ? '<p>On screen: ' + l.tags.map(function (t) { return h(t.name) + ', ' + h(t.role); }).join('; ') + '.</p>' : '') +
            (l.fact ? '<p>On screen: ' + (l.fact.figure ? h(l.fact.figure) + ' ' : '') + h(l.fact.text) + ' Source: ' + h(l.fact.by || 'ACFE') + ', ' + h(l.fact.source) + '.</p>' : '') + (told[i] || ''); }).join('') + '</div>' +
        '<div class="sf-scene-area t-scene' + (sc.layers ? ' t-scene--depth' : '') + (long ? ' t-scene--long' : '') + (sc.cut && sc.cut.phone ? ' t-scene--cut-phone' : '') + (sc.cut && sc.cut.upright ? ' t-scene--cut-up' : '') + '"' +
          (sc.cut ? at({ s: (sc.cut.phone ? '--cut-phone:' + sc.cut.phone + ';' : '') + (sc.cut.upright ? '--cut-up:' + sc.cut.upright : '') }) : '') + ' aria-hidden="true"><div class="sf-scene">' + (plated ? SF.surface.plate(sc) : SF.img(sc.bg, sc.crop, 'sf-scene__bg')) + inScene + '</div>' + panels +
        (over ? '<div class="t-scene__over">' + over + '</div>' : '') + '</div>';
      if (plated) SF.surface.fit(ctx.main);
      if (sc.detail) SF.motion.patch(ctx.main.querySelector('.sf-scene__bg'), sc.detail);   // MO-13: plays once as the screen opens; nothing with motion off
      var beats = [].slice.call(ctx.main.querySelectorAll('.t-beat')), traits = [].slice.call(ctx.main.querySelectorAll('.t-trait'));
      function lineOf(el) { return +el.closest('.t-beat').getAttribute('data-line'); }
      /* A lesson card is as wide as its words, not as wide as it is allowed to be (CSS cannot shrink a box to wrapped text). Not on a phone, where it is full width.
         Measured again when its words change size (the learner's own text spacing, WCAG 1.4.12, or a font arriving late), so the card widens with
         them instead of growing down onto what is under it (LY-07). */
      function hug(b, again) {
        var t = b.querySelector('.sf-lesson__text'); if (!t || (b.hasAttribute('data-hug') && !again) || window.matchMedia('(max-width: 767px)').matches) return;
        var card = t.closest('.sf-lesson'), was = card.style.getPropertyValue('--hug'); card.style.removeProperty('--hug');
        var r = document.createRange(); r.selectNodeContents(t); var w = r.getBoundingClientRect().width, cs = getComputedStyle(card);
        if (w > 0) { card.style.setProperty('--hug', Math.ceil(w + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 1) + 'px'); b.setAttribute('data-hug', ''); } else if (was) card.style.setProperty('--hug', was);
        if (watch && !b.hasAttribute('data-watched')) { b.setAttribute('data-watched', ''); watch.observe(t); }
      }
      var watch = window.ResizeObserver && new ResizeObserver(function (seen) { seen.forEach(function (e) { var b = e.target.closest('.t-beat');
        if (!e.target.isConnected) watch.unobserve(e.target); else if (b && b.classList.contains('is-on')) requestAnimationFrame(function () { if (b.isConnected && b.classList.contains('is-on')) { hug(b, true); soon(); } }); }); });   // in the next frame, not inside the observer; a width it sets itself is measured once more and found the same, so this settles
      /* A line whose points sit under its own lesson card (c3-bridge) is laid out whole, unseen, when it starts. If the card or a point would leave the
         picture or meet the requests or the subtitle there, the card, the points and the subtitle go under the picture for the line (t-scene--under),
         as on an upright tablet and a phone: with the learner's text spacing (WCAG 1.4.12) on the smaller pictures held wide, and at 900 × 600 (survey
         item 14; board "Chapter 3" row 2b, approved 3 Dec 2026). While the line plays a change of the picture's own size (the subtitle docking under a
         small picture, a cue that takes two lines, the learner's text growing) may move them under, never back; the learner changing the window's width
         looks again either way. The main area carries t-main--under with it, so the stylesheet needs no :has(). SC-07, LY-07. */
      var scene = ctx.main.querySelector('.t-scene'), own = ctx.main.querySelector('.t-stack--own'), watched = null, wide = window.innerWidth;
      /* a size change is looked at once things have settled (the card re-measured to its words, the subtitle placed), never on a frame in between */
      var wait = 0; function soon() { clearTimeout(wait); wait = setTimeout(function () { if (!scene.isConnected) return; if (scene.classList.contains('t-scene--under')) SF.chrome.place(); else fit(false); }, 120); }
      function put(v, settle) { var was = scene.classList.contains('t-scene--under'); scene.classList.toggle('t-scene--under', v); ctx.main.classList.toggle('t-main--under', v);
        if (settle && v !== was) requestAnimationFrame(function () { if (scene.isConnected) SF.chrome.place(); }); }   // the subtitle has moved: docked or not is measured again
      var size = own && window.ResizeObserver && new ResizeObserver(function () { if (!scene.isConnected) { size.disconnect(); return; }
        soon(); });   // under the picture: the picture shrank for a docked subtitle, which may now fit in its place
      if (size) { size.observe(scene.querySelector('.sf-scene'));   // the picture shrinks to leave room for a docked subtitle
        var again = function () { if (!scene.isConnected) { window.removeEventListener('resize', again); return; } if (window.innerWidth !== wide) { wide = window.innerWidth; fit(true); } };   // not a tablet's own bars coming and going as the page scrolls
        window.addEventListener('resize', again); }
      function fit(fresh) {
        if (!own || !scene.isConnected) return; var on = own.querySelector('.t-beat.is-on'), under = scene.classList.contains('t-scene--under');
        var bar = scene.querySelector(':scope > .sf-subtitle'); if (size && bar && bar !== watched) { watched = bar; size.observe(bar); }   // made with the first cue; a cue may take two lines
        if (!on) { if (under && fresh) put(false); return; }
        if (under && !fresh) return;
        put(false);
        if (getComputedStyle(own).position === 'static') return;   // a phone, an upright tablet, a very short window: under the picture already
        var n = on.getAttribute('data-line'), hide = beats.filter(function (b) { return b.getAttribute('data-line') === n && !b.classList.contains('is-on'); });
        hide.forEach(function (b) { b.classList.add('is-on', 't-beat--unseen'); hug(b); });
        var R = function (e) { return e.getBoundingClientRect(); }, pic = R(scene.querySelector('.sf-scene')),
          mail = scene.querySelector('.t-mail.is-on'), u = bar && !bar.hidden && !bar.classList.contains('is-docked') ? R(bar) : null, m = mail ? R(mail) : null;
        var meet = function (a, b) { return !!b && b.height > 0 && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; };
        var out = [].some.call(own.querySelectorAll('.sf-lesson, .t-trait, .sf-traits__label'), function (e) { var a = R(e);
          return a.height > 0 && (a.top < pic.top - 0.5 || a.bottom > pic.bottom + 0.5 || a.left < pic.left - 0.5 || a.right > pic.right + 0.5 || meet(a, u) || meet(a, m)); });
        hide.forEach(function (b) { b.classList.remove('is-on', 't-beat--unseen'); });
        put(out, true);
      }
      /* Where the items sit under the picture and the bars stay on the window (a phone held upright, a low upright tablet, a scene whose items went under
         its picture), an item that arrives below the fold while its line plays is brought into view, once, after the subtitle has taken its new height;
         where they went under, one that arrives on the picture (the requests) is brought back into view the same way. Not where the bars scroll with the
         page (a phone on its side): there the learner would lose the picture and the controls. A finished screen is left where the learner put it, and so
         is one the learner has just scrolled: for 3 s after they scroll it themselves, nothing moves the page (a11y review of survey item 14, 3 Dec 2026). */
      var moved = 0, keys = /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/;
      function mine(e) { if (!scene.isConnected) { ['wheel', 'touchstart', 'keydown'].forEach(function (t) { window.removeEventListener(t, mine); }); return; }
        if (e.type !== 'keydown' || keys.test(e.key)) moved = Date.now(); }
      ['wheel', 'touchstart', 'keydown'].forEach(function (t) { window.addEventListener(t, mine, { passive: true }); });
      function arrived(el) {
        if (!SF.audio.playing || !ctx.stickyHeader() || (getComputedStyle(el.closest('.t-stack') || el.closest('.t-beat')).position !== 'static' && !el.closest('.t-scene--under'))) return;
        setTimeout(function () { if (el.isConnected && SF.audio.playing && el.getClientRects().length && Date.now() - moved > 3000) SF.chrome.show(el); }, 180);
      }
      function show() { beats.forEach(function (b) { if (b.classList.contains('is-on')) hug(b); }); }
      /* A speaker change (SC-01): the bubble that leaves fades where it was (sf-dur-base) while the next one pops in at its own place, so the
         picture is never empty between them (user, 6 Dec 2026, from a side-by-side GIF). Where the two would lie over each other (a quarter of the smaller
         or more: one place for both, as on an upright tablet), the old one goes at once, as before. A copy hidden from everyone does the fading; with motion off nothing fades. */
      function box(l) { var s = l.querySelector(':scope > .sf-bubble'), x = l.offsetLeft + s.offsetLeft, y = l.offsetTop + s.offsetTop; return { l: x, t: y, r: x + s.offsetWidth, b: y + s.offsetHeight }; }   // laid out, not as popped (it starts at scale 0)
      function leave(b, r) {   // r: where its bubble was, measured while it showed
        [].forEach.call(scene.querySelectorAll('.t-beat--leaving'), function (g) { g.remove(); });   // one at most
        var meet = beats.some(function (n) { if (!n.classList.contains('is-on') || !n.querySelector(':scope > .sf-bubble')) return false; var q = box(n);
          var w = Math.min(r.r, q.r) - Math.max(r.l, q.l), hh = Math.min(r.b, q.b) - Math.max(r.t, q.t);
          return w > 0 && hh > 0 && w * hh > 0.25 * Math.min((r.r - r.l) * (r.b - r.t), (q.r - q.l) * (q.b - q.t)); });   // a corner touching is fine: the GIF's two bubbles did
        if (meet || document.documentElement.classList.contains('sf-held')) return;   // or the screen is held: it goes at once (AU-03)
        var g = b.cloneNode(true); g.classList.remove('is-on'); g.classList.add('t-beat--leaving'); g.removeAttribute('data-line'); g.setAttribute('aria-hidden', 'true'); g.setAttribute('data-finish-on-hold', '');
        b.after(g);
        var gone = function () { g.remove(); };
        g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SF.motion.ms('--sf-dur-base'), easing: SF.motion.token('--sf-ease-out'), fill: 'forwards' }).finished.then(gone, gone);
      }
      return {
        onLine: function (line, i) {
          var said = SF.motion.on() ? beats.filter(function (b) { var s = b.classList.contains('is-on') && b.querySelector(':scope > .sf-bubble'); return s && s.getClientRects().length; }).map(function (b) { return [b, box(b)]; }) : [];   // bubbles shown now (none on a phone), and where
          beats.forEach(function (b) { var n = +b.getAttribute('data-line'); b.classList.toggle('is-on', (n === i && !+b.getAttribute('data-at')) || (n < i && b.hasAttribute('data-keep'))); });
          traits.forEach(function (t) { if (lineOf(t) >= i) { t.classList.remove('is-on'); t.removeAttribute('data-seen'); } });
          said.forEach(function (x) { if (!x[0].classList.contains('is-on')) leave(x[0], x[1]); });
          show(); fit(true);
        },
        onProgress: function (line, i, f) {
          traits.forEach(function (t) { if (lineOf(t) === i && f >= +t.getAttribute('data-at')) t.classList.add('is-on'); });
          beats.forEach(function (b) { if (+b.getAttribute('data-line') === i && f >= +b.getAttribute('data-at') && !b.classList.contains('is-on')) { b.classList.add('is-on'); if (+b.getAttribute('data-at') > 0) arrived(b); } });
          traits.forEach(function (t) { if (lineOf(t) === i && t.classList.contains('is-on') && !t.hasAttribute('data-seen')) { t.setAttribute('data-seen', ''); arrived(t); } });
          show();
        }
      };
    }
  };
})();
