/* T08 Fraud triangle (board "Chapter 2 (redesign)", approved 5 Dec 2026; rules CB-01 to CB-14, MO-20). Chapter 2, two screens through `part`:
   - 'form': the Narrator builds the triangle (C2-01 to C2-05). The empty triangle first fills the picture stage, then moves to its
     column; each side's line opens that side's picture, whose one key thing comes forward (spot parallax), while the side grows and its
     words arrive as they are spoken. With all three, the pictures stand side by side; one side is taken away.
   - 'ask': the same place; the question (C2-06), three answers, the feedback (C2-07/08 + C2-09). At `payoff.from` the answer's key thing
     is taken out of its picture and its side goes dotted.
   Data: { id, template: 'triangle', part, title, word, source, sides: [{ key, name, lead, words, inside, spot, vo }], open, all, ask, answer,
           right, wrong, why, payoff, whyNot, bridge, fact }
   spot: { far, near, glow, box: [x0, y0, x1, y1], text? } a picture in depths (tools/scene-layers.py: far, the picture with the key thing's
         place filled in; near, the key thing alone; glow, its light; each the whole picture's size), or { ph, about, key, box } a placeholder
         while a picture is missing (check() warns). box: where the key thing is, in fractions of the 3:2 picture; text: where the words go
         on it, for the side whose words are said inside the picture (`inside`). The glow is a picture, not a CSS mask: a mask is refused on
         file://, where the course is tried. */
(function () {
  'use strict';
  var h = SF.h, startOf = SF.words.startOf, has = SF.words.has, PROMPT = 'Choose a part of the triangle.';
  /* The drawing (viewBox 400 x 330): the sides in the order they are spoken, each grown from its first corner. */
  var C = { l: [56, 296], t: [200, 46], r: [344, 296] }, SIDE = [['l', 't'], ['l', 'r'], ['t', 'r']], CLS = ['p', 'o', 'r'];
  function bar(k, cls) {
    var a = C[SIDE[k][0]], b = C[SIDE[k][1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
    return '<g transform="translate(' + a[0] + ' ' + a[1] + ') rotate(' + ang.toFixed(2) + ')"><line class="' + cls + '" x1="0" y1="0" x2="' + len.toFixed(1) + '" y2="0"/></g>';
  }
  function num(k) { return '<span class="t-tri__num" aria-hidden="true">' + (k + 1) + '</span>'; }
  function pct(v) { return (v * 100).toFixed(2) + '%'; }

  /* A picture whose one key thing comes forward (SpotPicture). Every layer is the whole 3:2 picture, laid in a frame that covers its box
     around the key thing (crop), so the layers always agree. A placeholder draws the same layers: a hatched picture and a box for the key thing. */
  function spot(s, cls) {
    var p = s.spot, b = p.box, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2,
        vars = '--cx:' + cx.toFixed(3) + ';--cy:' + cy.toFixed(3) + ';--ox:' + pct(cx) + ';--oy:' + pct(cy),
        box = 'left:' + pct(b[0]) + ';top:' + pct(b[1]) + ';width:' + pct(b[2] - b[0]) + ';height:' + pct(b[3] - b[1]);
    var t = p.text || b, tbox = 'left:' + pct(t[0]) + ';top:' + pct(t[1]) + ';width:' + pct(t[2] - t[0]) + ';height:' + pct(t[3] - t[1]);
    var say = s.inside ? '<span class="t-spot__say" style="' + tbox + '">' + s.words.split(' · ').map(function (w) { return '<span class="t-spot__quote">' + h(w) + '</span>'; }).join('') + '</span>' : '';
    var far, near, glow, shade;
    if (p.ph) {
      far = '<div class="t-spot__far t-spot__hatch"><span class="t-spot__hole" style="' + box + '"></span></div>';
      near = '<div class="t-spot__near"><span class="t-spot__box' + (s.inside ? ' t-spot__box--bubble' : '') + '" style="' + box + '"><span class="t-spot__boxname">' + h(p.key || 'Key thing') + '</span></span></div>';
      glow = '<div class="t-spot__glow"><span class="t-spot__ring' + (s.inside ? ' t-spot__box--bubble' : '') + '" style="' + box + '"></span></div>';
      shade = '<div class="t-spot__shade"><span style="' + box + '"></span></div>';
    } else {
      far = '<img class="t-spot__far" src="' + h(SF.asset(p.far)) + '" alt="">';
      near = '<img class="t-spot__near" src="' + h(SF.asset(p.near)) + '" alt="">';
      glow = '<img class="t-spot__glow" src="' + h(SF.asset(p.glow)) + '" alt="">';
      shade = '<img class="t-spot__shade" src="' + h(SF.asset(p.near)) + '" alt="">';
    }
    return '<div class="t-spot' + (p.ph ? ' t-spot--ph' : '') + (cls ? ' ' + cls : '') + '" data-side="' + h(s.key) + '" style="' + vars + '"><div class="t-spot__frame"><div class="t-spot__push">' +
      far + shade + '<div class="t-spot__lift">' + glow + near + say + '</div></div></div>' +
      (p.ph ? '<span class="t-spot__tag"><span class="sf-badge sf-badge--muted">Placeholder</span><b>' + h(p.ph) + '</b><span>' + h(p.about || '') + '</span></span>' : '') + '</div>';
  }

  SF.templates.triangle = {
    layout: 'story', ownAudio: true, mainClass: 't-main--tri',
    /* Data the screen cannot show stops it with a readable error and an open Next: a half-built or a locked screen would be worse. */
    check: function (sc, stop, warn) {
      var sides = Array.isArray(sc.sides) ? sc.sides : [], keys = sides.map(function (s) { return s && s.key; });
      if (sc.part !== 'form' && sc.part !== 'ask') stop('part must be "form" or "ask"');
      if (sides.length !== 3) { stop('the triangle needs exactly three sides'); return; }
      sides.forEach(function (s, k) {
        if (!s || !s.key || !s.name || typeof s.words !== 'string' || !s.words || !s.vo || !s.vo.text) { stop('side ' + (k + 1) + ' needs a key, a name, its words and its line'); return; }
        if (typeof s.lead !== 'string' || !s.lead.trim()) warn('side ' + (k + 1) + ' has no lead line: its words show under the name alone');
        var p = s.spot, b = p && p.box;
        if (!p || !Array.isArray(b) || b.length !== 4 || !(b[0] < b[2] && b[1] < b[3] && b[0] >= 0 && b[1] >= 0 && b[2] <= 1 && b[3] <= 1)) stop('side ' + (k + 1) + ' needs spot.box [left, top, right, bottom] in fractions of the picture');
        else if (p.ph) warn('side ' + (k + 1) + ' (' + s.name + '): the picture is a placeholder (' + p.ph + ')');
        else if (!p.far || !p.near || !p.glow) stop('side ' + (k + 1) + ': a spot picture needs far, near and glow (or ph for a placeholder)');
        if (sc.part === 'form') s.words.split(' · ').forEach(function (w) { if (!has(w, s.vo.text)) warn('"' + w + '" is not words from line ' + s.vo.id); });
      });
      if (sc.part === 'form') {
        var all = sc.all || {};
        if (!sc.open || !sc.open.text || !all.vo || !all.vo.text) stop('a line is missing (open or all.vo)');
        else if (!all.from || startOf(all.from, all.vo.text) < 0) stop('all.from must be words from line ' + all.vo.id);
        var asked = (window.COURSE && COURSE.screens || []).filter(function (x) { return x && x.template === 'triangle' && x.part === 'ask' && x.sides === sc.sides; })[0];
        if (keys.indexOf(all.takeAway) < 0) stop('the side taken away must be a side');
        else if (asked && all.takeAway === asked.answer) stop('the side taken away must not be the answer of ' + asked.id + ' (it would give the answer away)');
      } else if (sc.part === 'ask') {
        if (!sc.ask || !sc.ask.text) stop('the question line (ask) is missing');
        if (keys.indexOf(sc.answer) < 0) stop('answer is not one of the sides');
        ['right', 'wrong', 'why'].forEach(function (k) { if (!sc[k] || !sc[k].text) stop('the feedback needs its line "' + k + '"'); });
        if (sc.payoff && sc.why && sc.why.text && (!sc.payoff.from || startOf(sc.payoff.from, sc.why.text) < 0)) stop('payoff.from must be words from line ' + sc.why.id);
        if (sc.whyNot) keys.forEach(function (k) { if (k && k !== sc.answer && (typeof sc.whyNot[k] !== 'string' || !sc.whyNot[k].trim())) stop('whyNot needs a line for every side that is not the answer (' + k + ')'); });
        if (sc.bridge !== undefined && (typeof sc.bridge !== 'string' || !sc.bridge.trim())) stop('the bridge must be a line of text');
        if (sc.fact && (!sc.fact.text || !sc.fact.source)) stop('the fact under the feedback needs its text and its source');
      }
    },
    render: function (sc, ctx) {
      var sides = sc.sides, ask = sc.part === 'ask';
      var fig = '<div class="t-tri__ghost"><div class="t-tri__fig" aria-hidden="true"><svg viewBox="0 0 400 330">' +
        '<path class="t-tri__fill" d="M56 296 L200 46 L344 296 Z"/><path class="t-tri__track" d="M56 296 L200 46 L344 296 Z"/>' +
        sides.map(function (s, k) { return bar(k, 't-tri__dots t-tri__dots--' + CLS[k]) + bar(k, 't-tri__bar t-tri__bar--' + CLS[k]); }).join('') +
        ['l', 't', 'r'].map(function (v) { return '<circle class="t-tri__dot" cx="' + C[v][0] + '" cy="' + C[v][1] + '" r="7"/>'; }).join('') + '</svg>' +
        '<span class="t-tri__word">' + h(sc.word) + '</span>' +
        sides.map(function (s, k) { return '<span class="t-tri__tag t-tri__tag--' + CLS[k] + '" data-side="' + h(s.key) + '">' + num(k) + '<span class="t-tri__tagname">' + h(s.name) + '</span></span>'; }).join('') +
        '</div></div>';
      var stage = '<div class="t-tri__stage" aria-hidden="true"><div class="t-tri__ground"></div>' +
        (ask ? '' : sides.map(function (s) { return spot(s, 't-tri__slide'); }).join('')) +
        '<div class="t-tri__trip">' + sides.map(function (s, k) { return '<div class="t-tri__panel" data-side="' + h(s.key) + '">' + spot(s) + '<span class="t-tri__plabel">' + num(k) + '<span class="t-tri__optname">' + h(s.name) + '</span></span></div>'; }).join('') + '</div></div>';

      if (!ask) {
        var lines = [sc.open].concat(sides.map(function (s) { return s.vo; }), [sc.all.vo]);
        ctx.main.innerHTML = '<div class="t-tri t-tri--form is-hero" data-subtitles="mirror"><h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' + stage +
          '<div class="t-tri__col">' + fig +
          '<div class="t-tri__ideas" aria-hidden="true">' + sides.map(function (s, k) {
            return '<section class="t-tri__idea" data-side="' + h(s.key) + '"><h2 class="t-tri__name">' + num(k) + h(s.name) + '</h2>' + (s.lead ? '<p class="t-tri__lead">' + h(s.lead) + '</p>' : '') +
              '<ul class="t-tri__chips' + (s.inside ? ' t-tri__chips--inside' : '') + '">' + s.words.split(' · ').map(function (w) { return '<li class="t-tri__chip">' + h(w) + '</li>'; }).join('') + '</ul></section>'; }).join('') +
          '<ol class="t-tri__recap">' + sides.map(function (s, k) { return '<li data-side="' + h(s.key) + '"><span class="t-tri__thumb">' + spot(s, 't-spot--thumb') + num(k) + '</span><span><b>' + h(s.name) + '</b> <span class="t-tri__rlead">' + h(s.lead || '') + '</span></span></li>'; }).join('') + '</ol></div>' +
          '<p class="t-tri__src">' + h(sc.source) + '</p>' +
          '<div class="sf-visually-hidden">' + lines.map(function (l, i) { var s = sides[i - 1], lead = s && s.lead && !has(s.lead, l.text) ? '<p>' + h(s.name) + ': ' + h(s.lead) + '</p>' : '';   // a lead line not said in the side's line (Opportunity's) is read after it
            return '<p>' + h(l.speaker) + ': ' + h(l.text) + '</p>' + lead; }).join('') + '</div></div></div>';
        return form(sc, ctx, lines);
      }
      var trip = '<div class="t-tri__stage t-tri__stage--ask"><div class="t-tri__trip t-tri__opts" role="group" aria-labelledby="tri-q">' + sides.map(function (s, k) {
          return '<button type="button" class="t-tri__panel t-tri__opt" data-side="' + h(s.key) + '" aria-disabled="true" aria-describedby="ftr-status">' + spot(s) + '<span class="t-tri__plabel"><span class="t-tri__radio" aria-hidden="true"></span>' + num(k) + '<span class="t-tri__optname">' + h(s.name) + '</span></span></button>'; }).join('') + '</div></div>';
      ctx.main.innerHTML = '<div class="t-tri t-tri--ask is-all" data-subtitles><h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' +
        '<div class="t-tri__col"><section class="sf-statement t-tri__q"><div class="sf-statement__top"><span class="sf-statement__icon" aria-hidden="true">' + SF.icon('circle-help') + '</span><span class="sf-eyebrow" aria-hidden="true">Question</span></div><h2 class="sf-statement__text" id="tri-q">' + h(sc.ask.text) + '</h2></section>' +
        '<div class="t-tri__mid"><div class="t-tri__figcell">' + fig + '<p class="t-tri__src">' + h(sc.source) + '</p></div>' + (sc.bridge ? '<p class="t-tri__bridge" hidden>' + h(sc.bridge) + '</p>' : '') + '</div>' +
        '<div class="t-tri__fb" hidden></div></div>' + trip + '</div>';
      return quiz(sc, ctx);
    }
  };

  function parts(ctx) {
    var root = ctx.main.querySelector('.t-tri'), q = function (s) { return [].slice.call(root.querySelectorAll(s)); };
    return { root: root, q: q, fig: root.querySelector('.t-tri__fig'), ghost: root.querySelector('.t-tri__ghost'), stage: root.querySelector('.t-tri__stage') };
  }
  /* The empty triangle over the picture stage, as large as fits (C2-01); it moves to its own place in the column when the first side is spoken. */
  function hero(P, on) {
    var r = P.root;
    if (on) {
      var s = P.stage.getBoundingClientRect(), g = P.ghost.getBoundingClientRect();
      if (!s.width || !g.width) return;
      var k = Math.min(s.height * 0.78 / g.height, s.width * 0.62 / g.width);
      r.style.setProperty('--hx', (s.left + s.width / 2 - (g.left + g.width / 2)).toFixed(1) + 'px');
      r.style.setProperty('--hy', (s.top + s.height / 2 - (g.top + g.height / 2)).toFixed(1) + 'px');
      r.style.setProperty('--hs', k.toFixed(3));
      r.classList.add('is-hero'); r.classList.remove('is-home');
    } else if (r.classList.contains('is-hero')) { r.classList.remove('is-hero'); r.classList.add('is-home'); }
  }

  function form(sc, ctx, lines) {
    var P = parts(ctx), sides = sc.sides, all = sc.all, away = sides.map(function (s) { return s.key; }).indexOf(all.takeAway),
        from = startOf(all.from, all.vo.text), ALL = sides.length + 1,
        slides = P.q('.t-tri__slide'), bars = P.q('.t-tri__bar'), dots = P.q('.t-tri__dots'), tags = P.q('.t-tri__tag'), ideas = P.q('.t-tri__idea'), recap = P.root.querySelector('.t-tri__recap'),
        panels = P.q('.t-tri__panel'), cues = sides.map(function (s) { return s.words.split(' · ').map(function (w) { return startOf(w, s.vo.text); }); });
    var last = -1;
    /* What the screen shows follows from where the narration is (line i, f of the way through), so Replay rebuilds it from the start. */
    function view(i, f) {
      var gone = i === ALL && f >= from, cur = i >= 1 && i < ALL ? i - 1 : -1;
      hero(P, i === 0);
      P.root.classList.toggle('is-all', i >= ALL); P.root.classList.toggle('is-gone', gone);
      sides.forEach(function (s, k) {
        var drawn = k < i, out = gone && k === away;
        bars[k].classList.toggle('is-on', drawn); bars[k].classList.toggle('is-now', k === cur); bars[k].classList.toggle('is-out', out); dots[k].classList.toggle('is-shown', out);
        tags[k].classList.toggle('is-on', drawn); tags[k].classList.toggle('is-now', k === cur); tags[k].classList.toggle('is-out', out);
        ideas[k].classList.toggle('is-on', k === cur);
        [].forEach.call(ideas[k].querySelectorAll('.t-tri__chip'), function (c, j) { c.classList.toggle('is-on', k < cur || (k === cur && f >= cues[k][j])); });
        [].forEach.call(slides[k].querySelectorAll('.t-spot__quote'), function (c, j) { c.classList.toggle('is-on', k < cur || (k === cur && f >= cues[k][j])); });
        if (k === cur && last !== k) { slides[k].classList.remove('is-play'); void slides[k].offsetWidth; slides[k].classList.add('is-play'); }
        if (k !== cur) slides[k].classList.remove('is-play');
        slides[k].classList.toggle('is-on', k === cur);
        panels[k].classList.toggle('is-out', out);
        recap.children[k].classList.toggle('is-out', out);
      });
      last = cur;
    }
    /* the empty triangle is placed over the stage by measuring both: again whenever either changes size (a resize, the font arriving, the column filling) */
    var size = window.ResizeObserver && new ResizeObserver(function () { if (!P.root.isConnected) { size.disconnect(); return; } if (P.root.classList.contains('is-hero')) hero(P, true); });
    if (size) { size.observe(P.stage); size.observe(P.ghost); } else window.addEventListener('resize', function again() { if (!P.root.isConnected) { window.removeEventListener('resize', again); return; } if (P.root.classList.contains('is-hero')) hero(P, true); });
    view(0, 0);
    ctx.listen(lines, 'Listen, then continue.', function (quiet) { view(ALL, 1); ctx.done(quiet); },
      { onLine: function (l, i) { view(i, 0); }, onProgress: function (l, i, f) { view(i, f); } });
  }

  function quiz(sc, ctx) {
    var P = parts(ctx), sides = sc.sides, keys = sides.map(function (s) { return s.key; });
    ctx.main.classList.add('sf-main--worded');   // the question card shows C2-06 word for word, and the feedback its lines: no subtitle bar repeats them (AU-01; the user, 5 Dec 2026)
    var answer = keys.indexOf(ctx.answer) >= 0 ? ctx.answer : null, heard = ctx.answer === 'i', won = keys.indexOf(sc.answer), ready = false,
        payFrom = sc.payoff ? startOf(sc.payoff.from, sc.why.text) : 1, paid = false,
        opts = P.root.querySelector('.t-tri__opts'), btns = P.q('.t-tri__opt'), fb = P.root.querySelector('.t-tri__fb'), bridge = P.root.querySelector('.t-tri__bridge'),
        bars = P.q('.t-tri__bar'), dots = P.q('.t-tri__dots'), tags = P.q('.t-tri__tag');
    sides.forEach(function (s, k) { bars[k].classList.add('is-on'); tags[k].classList.add('is-on'); });
    /* pointing at an answer, or tabbing to it, lights its side of the triangle */
    function hot(key) { if (key && (answer || !ready)) key = ''; P.root.setAttribute('data-hot', key || ''); }
    opts.addEventListener('pointerover', function (e) { var b = e.target.closest('.t-tri__opt'); hot(b ? b.getAttribute('data-side') : ''); });
    opts.addEventListener('pointerleave', function () { hot(''); });
    opts.addEventListener('focusin', function (e) { var b = e.target.closest('.t-tri__opt'); hot(b ? b.getAttribute('data-side') : ''); });
    opts.addEventListener('focusout', function () { hot(''); });
    /* the payoff, once: the answer's key thing is taken out of its picture (now: it lifts away; on a return it is simply gone), its side goes dotted */
    function payoff(now) {
      if (paid || !answer) return; paid = true;
      bars[won].classList.add('is-out'); dots[won].classList.add('is-shown'); P.root.classList.add('is-paid');
      btns[won].querySelector('.t-spot').classList.add(now ? 'is-take' : 'is-gone');
    }
    function settle(quiet) { reveal(); payoff(!quiet); var w = fb.querySelector('.t-tri__whynot'); if (w) w.hidden = false; if (bridge) bridge.hidden = false; if (!quiet) SF.chrome.show(fb, bridge || fb); }   // the bridge, the chapter's last word, is brought into view where the page scrolls
    /* The learner's own answer is marked at once; where it was not the answer, the answer is shown when the Narrator gives it (C2-09), so the
       verdict is heard before it is seen. */
    var shown = false;
    function reveal() {
      if (shown || !answer) return; shown = true;
      var k = won, s = sides[k], b = btns[k]; if (answer === sc.answer) return;
      tags[k].setAttribute('data-state', 'correct'); tags[k].querySelector('.t-tri__num').outerHTML = SF.mark('correct');
      b.setAttribute('data-state', 'correct'); b.classList.add('is-expected');
      b.querySelector('.t-tri__plabel').innerHTML = SF.mark('correct') + '<span class="t-tri__optname">' + h(s.name) + '<span class="sf-visually-hidden">, correct answer</span></span>';
    }
    function mark() {
      if (!answer || fb.getAttribute('data-for')) return;
      fb.setAttribute('data-for', answer); hot('');
      var ok = answer === sc.answer;
      sides.forEach(function (s, k) {
        var mine = s.key === answer, st = mine ? (ok ? 'correct' : 'incorrect') : '', b = btns[k];
        b.disabled = true; b.removeAttribute('aria-disabled'); b.removeAttribute('aria-describedby'); if (!st) return;
        tags[k].setAttribute('data-state', st); tags[k].querySelector('.t-tri__num').outerHTML = SF.mark(st);
        b.setAttribute('data-state', st);
        b.querySelector('.t-tri__plabel').innerHTML = SF.mark(st) + '<span class="t-tri__optname">' + h(s.name) + '<span class="sf-visually-hidden">, your answer' + (st === 'correct' ? ', correct answer' : ', not correct') + '</span></span>';
        if (mine) b.insertAdjacentHTML('beforeend', '<span class="sf-badge sf-badge--' + st + ' t-tri__you" aria-hidden="true">Your answer</span>');
      });
      P.root.classList.add('is-answered');
      fb.hidden = false;
      fb.innerHTML = '<div class="sf-feedback sf-feedback--' + (ok ? 'correct' : 'incorrect') + '"><div class="sf-feedback__head">' + SF.icon(ok ? 'check' : 'x') + ' ' + h((ok ? sc.right : sc.wrong).text) + '</div><p class="sf-feedback__body">' + h(sc.why.text) + '</p>' +
        (!ok && sc.whyNot && sc.whyNot[answer] ? '<p class="sf-feedback__body t-tri__whynot" hidden>' + h(sc.whyNot[answer]) + '</p>' : '') +
        (sc.fact ? '<p class="sf-feedback__fact">' + h(sc.fact.text) + ' <span>Source:&nbsp;' + h(sc.fact.source) + (sc.fact.cite ? ', <cite>' + h(sc.fact.cite) + '</cite>' : '') + '</span></p>' : '') + '</div>';
    }
    /* the question has been heard: the pictures are answers now */
    function open(arrive) {
      ready = true; P.root.classList.add('is-ready');
      btns.forEach(function (b) { if (!answer) { b.removeAttribute('aria-disabled'); b.removeAttribute('aria-describedby'); } });   // until now the footer said why ("Listen, then answer.")
      if (!ctx.seen && !answer) ctx.status(PROMPT);
      var hover = window.matchMedia && window.matchMedia('(hover: hover)').matches,   // a tap leaves :hover and focus behind; only a real pointer or the keyboard counts
          rest = opts.querySelector('.t-tri__opt:focus-visible') || (hover && opts.querySelector('.t-tri__opt:hover'));   // the focus ring wins: the preview is on the answer it marks
      if (rest) hot(rest.getAttribute('data-side'));   // a pointer or keyboard focus already resting on an answer shows its side taken away now, not only once it moves
      if (arrive) SF.chrome.show(P.root.querySelector('.t-tri__q'), opts);
    }
    function feedback(announce) {
      var ok = answer === sc.answer, said = [ok ? sc.right : sc.wrong, sc.why], not = !ok && sc.whyNot ? sc.whyNot[answer] : '', f = sc.fact;
      open(false); mark();
      if (announce) SF.chrome.announce([said[0].text, said[1].text, not, f ? f.text + ' Source: ' + f.source + (f.cite ? ', ' + f.cite : '') + '.' : '', sc.bridge || ''].filter(Boolean).join(' '));
      ctx.listen(said, 'Listen to the feedback, then continue.', function (quiet) { settle(quiet); ctx.done(quiet); },
        { onLine: function (l, i) { if (i === 1) reveal(); }, onProgress: function (l, i, at) { if (i === 1) reveal(); if (i === 1 && at >= payFrom) payoff(true); } });
      if (!announce) reveal();
      if (announce) SF.chrome.show(fb, fb);
    }
    opts.addEventListener('click', function (e) {
      var b = e.target.closest('.t-tri__opt'); if (!b || !ready || answer || b.disabled) return;
      answer = b.getAttribute('data-side'); ctx.answer = answer; feedback(true); ctx.focusNext();
    });
    if (answer) feedback(false);
    else if (heard || ctx.seen) open(false);
    else ctx.listen([sc.ask], 'Listen, then answer.', function () { if (!answer) ctx.answer = 'i'; SF.chrome.subtitle(null); open(true); SF.chrome.announce(PROMPT); });
  }
})();
