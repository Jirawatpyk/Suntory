/* T13 ControlChain (board "Chapter 3 redesign", approved 6 Dec 2026; rules DK-02 to DK-04, DK-15). Chapter 3's bridge, c3-bridge: C3-01 as a
   drawing that builds with the line, its words beside it in a column.
   - The Fraud Triangle as Chapter 2 leaves it (navy sides, the pale fill, the word, the numbered sides; Opportunity in blue with its label).
   - At `path` the Opportunity side straightens into a line of five checkpoints; a request travels it and is ticked at each, except the
     empty one in the middle, which flashes as the request slips past ("controls only work when every reviewer … does their check").
   - Each duty arrives in the column as it is spoken and its icon takes a checkpoint; the independent check fills the empty one.
   - At `review.label` the drawing turns to a request sheet whose three rows tick with the three checks; the duties retire to chips.
   - At `inbox.at` a laptop with three emails, and the column's last line (`inbox.head`, the chapter's opening sentence).
   The drawing is hidden from screen readers (one sentence, `alt`, describes it); every word on the screen is real text in the column.
   Data: { id, template: 'chain', title, alt, sides: [3 names, as Chapter 2], word, vo: [one line],
           path, lesson,                                  // phrases of the line: where the side becomes the line; the lesson (its own words)
           duties: [{ text, icon }] × 4,                  // the four duties, words of the line, each with its Lucide icon
           independent: { text, icon },                    // the independent check: fills the empty checkpoint
           review: { label, items: [{ text, icon }] × 3 }, // the reviewer's three checks, words of the line
           inbox: { at, head } }                           // the phrase the inbox arrives at, and the line under it
   Each part comes with its words whether or not things move (under reduced motion it simply appears, MO-02). A later visit shows the end at
   once (t-chain--seen). Replay starts the line again, and the parts come in again with their words (AU-04). */
(function () {
  'use strict';
  var h = SF.h, st = SF.words.startOf;
  function ico(name, cls) { return SF.icon(name, cls || 'sf-icon'); }
  /* a Lucide icon inside the SVG drawing, centred on 0,0, size px */
  function gIcon(name, size, cls) {
    var k = size / 24;
    return '<g class="' + (cls || '') + '" transform="translate(' + (-size / 2) + ',' + (-size / 2) + ') scale(' + k + ')" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (SF.ICONS[name] || '') + '</g>';
  }
  /* the checkpoints' places on the line (viewBox 720 x 460): the duties take 0, 1, 3 and 4; the middle one (GAP) is the missing check */
  var GX = [120, 240, 360, 480, 600], GAP = 2, DUTY_GATE = [0, 1, 3, 4], PY = 252;

  SF.templates.chain = {
    texts: function (sc, add, arr) {   // for the course data check's limits (engine.js LIMITS, LY-21)
      add('lesson', sc.lesson); arr(sc.duties).forEach(function (d) { add('duty', d && d.text); }); if (sc.independent) add('independent check', sc.independent.text);
      if (sc.review) { add('review heading', sc.review.label); arr(sc.review.items).forEach(function (d) { add('review check', d && d.text); }); } if (sc.inbox) add('inbox heading', sc.inbox.head);
    },
    layout: 'story', mainClass: 't-main--chain',
    check: function (sc, stop, warn, line) {
      if (!sc.vo || sc.vo.length !== 1) { stop('one line (C3-01)'); return; }
      line(sc.vo[0], 'the line');
      if (!Array.isArray(sc.duties) || sc.duties.length !== 4) stop('four duties');
      if (!sc.independent || !sc.independent.text) stop('the independent check');
      if (!sc.review || !Array.isArray(sc.review.items) || sc.review.items.length !== 3) stop('the reviewer’s three checks');
      if (!sc.inbox || !sc.inbox.at || !sc.inbox.head) stop('inbox needs at and head');
      if (!Array.isArray(sc.sides) || sc.sides.length !== 3) stop('the triangle’s three sides');
      var t = sc.vo[0].text, must = [sc.path, sc.lesson, sc.independent && sc.independent.text, sc.review && sc.review.label, sc.inbox && sc.inbox.at]
        .concat((sc.duties || []).map(function (d) { return d && d.text; }), ((sc.review || {}).items || []).map(function (d) { return d && d.text; }));
      must.forEach(function (p) { if (!p || !SF.words.has(p, t)) warn('not words of the line: ' + p); });   // the column shows the line's own words, each at its phrase
      [].concat(sc.duties || [], [sc.independent || {}], (sc.review || {}).items || []).forEach(function (d) { if (d && d.icon && !SF.ICONS[d.icon]) warn('no icon "' + d.icon + '" (Style guide)'); });
    },
    render: function (sc, ctx) {
      var line = sc.vo[0].text, R = sc.review;
      var gates = GX.map(function (x, k) {
        var d = DUTY_GATE.indexOf(k), duty = d > -1 ? sc.duties[d].icon : sc.independent.icon;
        return '<g class="t-ch__gate' + (k === GAP ? ' is-gap' : '') + '" style="--k:' + k + '" data-gate="' + k + '"><g transform="translate(' + x + ',' + PY + ')"><g class="t-ch__gate-in">' +
          '<circle class="t-ch__disc" r="30"/>' + gIcon('user', 26, 't-ch__who') + gIcon(duty, 26, 't-ch__duty') +
          (k === GAP ? '' : '<g class="t-ch__tick" transform="translate(22,-22)"><circle r="12"/>' + gIcon('check', 14) + '</g>') + '</g></g></g>';
      }).join('');
      var rows = R.items.map(function (it, k) {
        return '<g class="t-ch__row" data-row="' + k + '" transform="translate(0,' + (138 + k * 62) + ')">' +
          '<g transform="translate(244,0)" class="t-ch__row-ico">' + gIcon(it.icon, 24) + '</g><rect class="t-ch__bar" x="272" y="-7" width="' + [150, 190, 130][k] + '" height="14" rx="7"/>' +
          '<g transform="translate(486,0)"><rect class="t-ch__box" x="-14" y="-14" width="28" height="28" rx="6"/><g class="t-ch__boxtick">' + gIcon('check', 20) + '</g></g></g>';
      }).join('');
      var svg = '<svg class="t-ch__svg" viewBox="0 0 720 460" preserveAspectRatio="xMidYMid meet" focusable="false">' +
        /* the triangle as Chapter 2 leaves it (triangle.js: navy sides, pale fill, the word, numbered sides, corner dots); Opportunity in
           blue, Chapter 2's colour for the side being spoken (DK-02, board D11) */
        '<g class="t-ch__tri"><polygon class="t-ch__fill" points="360,60 210,300 510,300"/>' +
          '<line class="t-ch__side t-ch__side--p" x1="360" y1="60" x2="210" y2="300"/><line class="t-ch__side t-ch__side--r" x1="360" y1="60" x2="510" y2="300"/>' +
          '<text class="t-ch__word" x="360" y="232" text-anchor="middle">' + h(sc.word) + '</text>' +
          '<text class="t-ch__name t-ch__name--p" x="252" y="170" text-anchor="end">' + h(sc.sides[0]) + '</text><text class="t-ch__name t-ch__name--r" x="468" y="170">' + h(sc.sides[2]) + '</text></g>' +
        '<line class="t-ch__base" x1="210" y1="300" x2="510" y2="300"/>' +
        '<g class="t-ch__tri">' + [[360, 60], [210, 300], [510, 300]].map(function (c) { return '<circle class="t-ch__dot" cx="' + c[0] + '" cy="' + c[1] + '" r="7"/>'; }).join('') +
          [[285, 180, 1], [435, 180, 3]].map(function (c) { return '<g class="t-ch__num" transform="translate(' + c[0] + ',' + c[1] + ')"><circle r="12"/><text y="5" text-anchor="middle">' + c[2] + '</text></g>'; }).join('') + '</g>' +
        '<g class="t-ch__name--o t-ch__tag" transform="translate(360,300)"><rect x="-72" y="-17" width="144" height="34" rx="17"/><circle cx="-54" r="11"/>' +
          '<text class="t-ch__tagnum" x="-54" y="5" text-anchor="middle">2</text><text class="t-ch__tagname" x="-37" y="6">' + h(sc.sides[1]) + '</text></g>' +
        '<g class="t-ch__gates">' + gates + '</g>' +
        '<g class="t-ch__env"><g transform="translate(0,' + PY + ')"><g class="t-ch__env-in"><rect x="-24" y="-17" width="48" height="34" rx="7"/>' + gIcon('mail', 22) + '</g></g></g>' +
        '<g class="t-ch__doc"><g class="t-ch__doc-in"><rect class="t-ch__sheet" x="210" y="68" width="300" height="250" rx="16"/><rect class="t-ch__sheet-bar" x="210" y="68" width="300" height="34" rx="16"/><rect class="t-ch__sheet-bar2" x="210" y="86" width="300" height="16"/>' + rows + '</g></g>' +
        '<g class="t-ch__tray"><g transform="translate(360,170)"><g class="t-ch__tray-in">' +
          '<rect class="t-ch__lid" x="-140" y="-96" width="280" height="180" rx="14"/><rect class="t-ch__glass" x="-126" y="-82" width="252" height="152" rx="6"/>' +
          '<path class="t-ch__deck" d="M-176,92 L176,92 L160,110 Q156,114 148,114 L-148,114 Q-156,114 -160,110 Z"/><rect class="t-ch__deck" x="-150" y="84" width="300" height="10" rx="3"/>' +
          [0, 1, 2].map(function (k) { return '<g class="t-ch__drop" style="--k:' + k + '"><g transform="translate(0,' + (-52 + k * 44) + ')"><rect x="-112" y="-17" width="224" height="36" rx="7"/><circle cx="-90" cy="1" r="10"/><rect class="t-ch__ln" x="-70" y="-6" width="' + [120, 140, 100][k] + '" height="8" rx="4"/><rect class="t-ch__ln2" x="-70" y="6" width="' + [80, 60, 90][k] + '" height="6" rx="3"/></g></g>'; }).join('') +
          '<g class="t-ch__badge" transform="translate(134,-92)"><circle r="24"/><text y="9" text-anchor="middle">3</text></g></g></g></g>' +
        '</svg>';
      ctx.main.innerHTML = '<div class="t-chain" data-subtitles><div class="t-chain__stage" aria-hidden="true">' + svg + '</div>' +
        '<div class="t-chain__col"><h1 class="sf-visually-hidden" id="ch-t">' + h(sc.title) + '</h1><p class="sf-visually-hidden">' + h(sc.alt) + '</p>' +
        '<p class="sf-lesson__text t-chain__lesson">' + h(sc.lesson) + '</p>' +
        '<ul class="t-chain__duties">' + sc.duties.map(function (d, k) { return '<li class="t-chain__duty" data-duty="' + k + '">' + ico(d.icon) + '<span>' + h(d.text) + '</span></li>'; }).join('') +
          '<li class="t-chain__duty t-chain__duty--wide" data-duty="ind">' + ico(sc.independent.icon) + '<span>' + h(sc.independent.text) + '</span></li></ul>' +
        '<section class="t-chain__review" aria-labelledby="ch-r"><h2 class="t-chain__label" id="ch-r">' + h(R.label) + '</h2><ol>' +
          R.items.map(function (it, k) { return '<li class="t-chain__check" data-check="' + k + '"><span class="t-chain__cb" aria-hidden="true">' + ico('check') + '</span><span>' + h(it.text) + '</span></li>'; }).join('') + '</ol></section>' +
        '<p class="t-chain__arrive">' + ico('mail') + '<span>' + h(sc.inbox.head) + '</span></p></div></div>';
      var root = ctx.main.querySelector('.t-chain'), q = function (s) { return root.querySelector(s); };
      var at = function (p) { return SF.words.from(p, line); };
      /* [element, the share of the line where it arrives]: lit (is-on) when the line reaches it; toggled, so Replay plays them again */
      var beats = [[q('.t-ch__base'), 0], [q('.t-ch__gates'), at(sc.path)], [q('.t-ch__env'), at(sc.path)], [q('.t-ch__tri'), at(sc.path)],
        [q('.t-chain__lesson'), at(sc.lesson)], [q('.t-chain__duties'), at(sc.lesson)]].concat(
        sc.duties.map(function (d, k) { return [q('[data-duty="' + k + '"]'), at(d.text)]; }),
        sc.duties.map(function (d, k) { return [q('[data-gate="' + DUTY_GATE[k] + '"]'), at(d.text)]; }),
        [[q('[data-duty="ind"]'), at(sc.independent.text)], [q('[data-gate="' + GAP + '"]'), at(sc.independent.text)],
         [q('.t-chain__review'), at(R.label)], [q('.t-ch__doc'), at(R.label)]],
        R.items.map(function (it, k) { return [q('[data-check="' + k + '"]'), at(it.text)]; }),
        R.items.map(function (it, k) { return [q('[data-row="' + k + '"]'), at(it.text)]; }),
        [[q('.t-chain__arrive'), at(sc.inbox.at)], [q('.t-ch__tray'), at(sc.inbox.at)]]);
      /* the drawing's acts: which picture is in front (the line of checkpoints, the request with its checks, the inbox) */
      var acts = [['is-line', at(sc.path)], ['is-doc', at(R.label)], ['is-tray', at(sc.inbox.at)]];
      var duties = q('.t-chain__duties'), was = null;
      function show(f, seen) {
        var act = null; acts.forEach(function (a) { if (f >= a[1]) act = a[0]; });
        var turn = act !== was && !seen, h0 = turn ? duties.getBoundingClientRect().height : null, come = null;
        beats.forEach(function (b) {
          if (!seen && f >= b[1] && !b[0].classList.contains('is-on') && b[0].matches('.t-chain__lesson, .t-chain__duty')) come = b[0];   // the last part of the column to arrive
          b[0].classList.toggle('is-on', f >= b[1]);
        });
        /* where the column is under the drawing and the page scrolls (a phone, a low window held wide), the lesson and each duty are brought into
           view above the docked subtitle as they arrive, once each has risen into place; where they are in view already (a desktop, an upright
           tablet) the page stays (DK-15, LY-12) */
        if (come && !turn) {
          var el = come, look = function () { if (el.isConnected && el.classList.contains('is-on') && !ctx.clear(el)) ctx.show(el, el, { bar: true }); };
          Promise.all(el.getAnimations().map(function (x) { return x.finished; })).then(look, function () {});
        }
        acts.forEach(function (a) { root.classList.toggle(a[0], a[0] === act || (a[0] === 'is-line' && !!act)); });   // the line stays under the sheet and the inbox (the duties' chips)
        if (!turn) return;
        was = act;
        /* the duties retire to chips (is-doc): their room eases, so the lesson and the checks move with it rather than jumping ("Nothing jumps") */
        var run = SF.motion.room(duties, h0);
        /* what arrives with an act is brought into view where the page scrolls (a phone): the checks, then "Three requests are waiting" (DK-03),
           measured once the duties' room has its new height (Safari has no scroll anchoring to correct a move made while it shrinks) */
        /* the checks' top goes to the top of the room (the screen below as `last`), so they and the line under them are clear of the subtitle
           docked over the page */
        var a = act; function bring() { if (root.isConnected && (a === 'is-doc' || a === 'is-tray') && !ctx.clear(q(a === 'is-doc' ? '.t-chain__review' : '.t-chain__arrive'))) ctx.show(q('.t-chain__review'), ctx.main); }   // already in view (a tablet): the page stays
        if (run) run.finished.then(bring, function () {}); else bring();
      }
      /* a later visit: the end at once (the narration still plays, and Replay plays it again) */
      if (ctx.seen) { show(1, true); root.classList.add('t-chain--seen'); return {}; }
      return ctx.follow(function (_, f) { show(f); });
    }
  };
})();
