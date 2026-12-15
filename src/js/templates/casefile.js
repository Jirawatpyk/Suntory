/* T12d CaseTimeline (Chapter 8; board "Chapter 8", approved 6 Dec 2026; SU-07, SU-09, SU-10). Seven years on one line: the supplier set up with a relative's details at its start, the six
   moments of Chapter 5 later on, and today, when you raised your concern. Only the two times the sources give are written; the rest keep
   their order, undated.
   - part 'findings' (C8-07, dark register): the case file with Erica's ID badge; the five findings are stamped in as they are spoken, and
     the points of the line they belong to are ringed.
   - part 'prevent' (C8-11, C8-12): the line again; at "seven years earlier" a marker runs back from today to the start, which glows. Then
     the question, Yes or No (the chapter's interactive moment); after a beat the same feedback whichever is chosen (approved 1 Dec 2026),
     its five checks numbered, each pinned on the line where it would have caught the scheme, as it is spoken.

   Data: { id, template: 'casefile', part, title, eyebrow,
           points: [{ key, label, when, pic: { bg, pos, who } }], // in order; when: written only for the first and the last
           badge: { name, role, face },                           // findings
           findings: [{ text, at, points: [key] }],               // findings: words of C8-07, the phrase at which each is stamped
           rewind: { at },                                        // prevent: the phrase of C8-11
           ask, answers: [{ key, label }], heads: { key: text },   // prevent; answer saved as its key ('i': the question heard)
           feedback: line, gates: [{ text, at, point }],           // prevent: C8-12, its five checks (words of it) and where each pins
           vo: [lines] } */
(function () {
  'use strict';
  var h = SF.h, BEAT = /[?&]fast=1/.test(location.search) ? 0 : 900;
  function line(sc) {
    var n = sc.points.length;
    return '<div class="t-tl"><div class="t-tl__track" aria-hidden="true"><i class="t-tl__fill"></i><i class="t-tl__head"></i></div><ol class="t-tl__points">' + sc.points.map(function (p, k) {
      var x = k === 0 ? 4 : k === n - 1 ? 96 : 28 + (k - 1) * (48 / (n - 3));   // the start alone, far back; the moments close together, late
      return '<li class="t-tl__pt' + (p.pic ? ' has-pic' : '') + (k === 0 ? ' is-first' : k === n - 1 ? ' is-last' : '') + '" data-key="' + h(p.key) + '" style="--x:' + x + '%">' +
        (p.pic ? SF.surface.frame(p.pic).replace('t-strip__pic', 't-strip__pic t-tl__pic') : '') + '<i class="t-tl__dot" aria-hidden="true"></i>' +
        '<span class="t-tl__label">' + (p.when ? '<b>' + h(p.when) + '</b>' : '') + h(p.label) + '</span><span class="t-tl__pins">' + (sc.gates || []).map(function (g, k) { return g.point === p.key ? '<span class="t-pin is-waiting" data-g="' + k + '">' + h(g.tag) + '</span>' : ''; }).join('') + '</span></li>'; }).join('') + '</ol></div>';
  }
  SF.templates.casefile = {
    layout: 'story', ownAudio: true, mainClass: 't-main--c8',
    check: function (sc, stop) {
      if (!Array.isArray(sc.points) || sc.points.length < 3) stop('points');
      if (sc.part === 'findings' && (!sc.badge || !sc.findings || !sc.findings.length)) stop('findings: badge and findings');
      if (sc.part === 'prevent' && (!sc.ask || !sc.answers || !sc.heads || !sc.feedback || !sc.gates || !sc.rewind || !sc.youLabel)) stop('prevent: ask, answers, heads, feedback, gates, rewind and youLabel');
      if (sc.part !== 'findings' && sc.part !== 'prevent') stop('part: findings or prevent');
    },
    render: function (sc, ctx) {
      var findings = sc.part === 'findings';
      var body = findings ?
        '<section class="t-file"><div class="t-file__badge" data-theme="light">' + '<img src="' + h(SF.asset(sc.badge.face)) + '" alt="">' + '<span><b>' + h(sc.badge.name) + '</b>' + h(sc.badge.role) + '</span><i class="t-file__clip" aria-hidden="true"></i></div>' +
          '<ol class="t-file__list">' + sc.findings.map(function (f, k) { return '<li class="t-file__item" style="--k:' + k + '"><span class="t-file__stamp" aria-hidden="true">' + SF.icon('triangle-alert', 'sf-icon') + '</span><span>' + h(f.text) + '</span></li>'; }).join('') + '</ol></section>'
        : '<section class="t-pq"><h2 class="sf-h3 t-pq__q" id="c8-q">' + h(sc.ask) + '</h2>' + (sc.prompt ? '<p class="t-pq__prompt">' + h(sc.prompt) + '</p>' : '') + '<div class="sf-vote t-pq__btns" role="group" aria-labelledby="c8-q">' + sc.answers.map(function (a) {
            return '<button type="button" class="sf-vote__btn" data-v="' + h(a.key) + '" aria-pressed="false"><span>' + h(a.label) + '</span></button>'; }).join('') + '</div>' +
          '<div class="t-pq__fb"></div></section>';
      ctx.main.innerHTML = '<div class="t-c8 t-case8 t-case8--' + h(sc.part) + '" data-subtitles><div class="t-case8__head"><p class="sf-eyebrow">' + h(sc.eyebrow) + '</p><h1 class="sf-h2">' + h(sc.title) + '</h1></div>' + line(sc) + (sc.recall ? '<p class="t-case8__recall">' + h(sc.recall) + '</p>' : '') + body + '</div>';
      var root = ctx.main.querySelector('.t-case8'), pts = {};
      [].forEach.call(root.querySelectorAll('.t-tl__pt'), function (el) { pts[el.getAttribute('data-key')] = el; });

      if (findings) {
        var items = root.querySelectorAll('.t-file__item'), t = sc.vo[0].text;
        var at = function (f) { sc.findings.forEach(function (x, k) { if (f >= SF.words.from(x.at, t)) { items[k].classList.add('is-on'); x.points.forEach(function (p) { if (pts[p]) pts[p].classList.add('is-found'); }); } }); };
        if (ctx.seen) { root.classList.add('t-c8--seen', 'is-done'); at(1); }
        /* Replay: the line again unstamps the findings and the moments, so they come with their words again (AU-04) */
        var went = false, unstamp = function () { [].forEach.call(root.querySelectorAll('.is-on, .is-found'), function (el) { el.classList.remove('is-on', 'is-found'); }); root.classList.remove('is-done'); };
        ctx.say(sc.vo, function () { at(1); root.classList.add('is-done'); ctx.done(ctx.seen); }, { onLine: function () { if (went) unstamp(); went = true; at(0); }, onProgress: function (_, i, f) { at(f); } });
        return;
      }

      /* prevent */
      var group = root.querySelector('.t-pq__btns'), btns = [].slice.call(group.children), fb = root.querySelector('.t-pq__fb');
      var vote = /^(y|n)$/.test(ctx.answer || '') ? ctx.answer : null, heard = ctx.answer === 'i';
      function rewound(now) { root.classList.add('is-rewound'); if (now) root.classList.add('t-c8--seen'); }
      /* a return draws what is already there at once (SU-09): its arrival (the answers, the feedback, the pins) does not play again */
      function still(sel) { [].forEach.call(root.querySelectorAll(sel), function (el) { el.getAnimations().forEach(function (a) { try { a.finish(); } catch (e) { /* gone */ } }); }); }
      /* each check's pin is drawn from the start but not shown (is-waiting: unseen and unread), so on a phone its row keeps the pin's room and its
         words never wrap again when the pin arrives (they moved the rows under them 11 px: Chapter 8 check, 7 Dec 2026) */
      function pin(k) {
        var el = root.querySelector('.t-tl__pins [data-g="' + k + '"]'); if (!el || !el.classList.contains('is-waiting')) return;
        el.classList.remove('is-waiting');
        var li = fb.querySelectorAll('.t-checks li')[k]; if (li) li.classList.add('is-on');
      }
      function draw() {
        var wait = ctx.listening && !vote; group.hidden = wait;
        btns.forEach(function (b) {
          var v = b.getAttribute('data-v'), mine = v === vote;
          b.disabled = !!vote; b.setAttribute('aria-pressed', String(mine));
          if (mine && !b.classList.contains('has-you')) { b.classList.add('has-you', 't-pq__mine'); b.insertAdjacentHTML('beforeend', '<span class="sf-visually-hidden"> (' + h(sc.youLabel.toLowerCase()) + ')</span><span class="sf-badge t-pq__you" aria-hidden="true">' + h(sc.youLabel) + '</span>'); }   // neutral: both answers lead to the same feedback (not marked right or wrong)
        });
        root.classList.toggle('is-answered', !!vote);
      }
      function feedback(seen) {
        fb.innerHTML = '<div class="sf-feedback sf-feedback--neutral t-pq__panel"><div class="sf-feedback__head">' + SF.icon('lightbulb') + ' ' + h(sc.heads[vote]) + '</div>' +
          '<ol class="t-checks">' + sc.gates.map(function (g) { return '<li><span class="t-pin">' + h(g.tag) + '</span><span>' + h(g.text) + '</span></li>'; }).join('') + '</ol>' +
          (sc.reflect ? '<p class="t-pq__reflect">' + SF.icon('lightbulb', 'sf-icon') + '<span>' + h(sc.reflect) + '</span></p>' : '') + '</div>';
        var t = sc.feedback.text, follow = function (f) { sc.gates.forEach(function (g, k) { if (f >= SF.words.from(g.at, t)) pin(k); }); };
        if (seen) { follow(1); root.classList.add('is-reflect'); }
        else ctx.announce(sc.heads[vote] + (ctx.audio.heard(sc.feedback) ? '' : ' ' + sc.gates.map(function (g) { return g.text; }).join('. ') + '.'));   // what the feedback says, for those who do not hear it (WCAG 4.1.3); the gates are its words, so not read over the voice (AU-30)
        /* Replay: the feedback again takes its pins off, so they come with their words again, as the findings' stamps do (AU-04) */
        var went = false, unpin = function () { [].forEach.call(root.querySelectorAll('.t-tl__pins .t-pin:not(.is-waiting), .t-checks li.is-on'), function (el) { if (el.tagName === 'LI') el.classList.remove('is-on'); else el.classList.add('is-waiting'); }); void root.offsetWidth; };   // seen as waiting before a pin at the line's first word is shown again in the same task, so it stamps again
        ctx.listen([sc.feedback], 'Listen to the feedback, then continue.', function (quiet) { follow(1); root.classList.add('is-reflect'); ctx.done(quiet); }, { onLine: function () { if (went) unpin(); went = true; }, onProgress: function (_, i, f) { follow(f); } });
        ctx.show(fb, fb);   // brought into view where the page scrolls (LY-12), with Next in a very short window
      }
      ctx.click(group, function (e) {
        var b = e.target.closest('.sf-vote__btn'); if (!b || vote || ctx.listening) return;
        var y0 = group.getBoundingClientRect().top;
        vote = b.getAttribute('data-v'); ctx.answer = vote; ctx.audio.stop(); draw(); SF.sound.tick();   // neutral: a tick (AU-31)
        /* the hint has gone: the answers ease up into its room rather than jump (a jump found by a layout-shift walk, 6 Dec 2026);
           measured before focusNext, which may scroll the page in a very short window */
        var dy = y0 - group.getBoundingClientRect().top;
        if (dy > 1 && SF.motion.on()) group.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: SF.motion.ms('--sf-dur-base'), easing: SF.motion.token('--sf-ease-out') });
        ctx.focusNext(b);
        if (!ctx.seen) ctx.status('Listen to the feedback, then continue.');
        setTimeout(function () { if (!ctx.isCurrent() || !root.isConnected) return; feedback(false); }, BEAT);   // left and come back within the beat: the new screen has its own feedback
      });
      var q = sc.vo[0].text, rw = SF.words.from(sc.rewind.at, q);
      if (vote) { rewound(true); draw(); feedback(!!ctx.seen); still(ctx.seen ? '.t-pq__btns, .t-pq__fb, .t-tl__pins .t-pin:not(.is-waiting)' : '.t-pq__btns'); return; }   // left during the beat or the feedback: it plays as the first time, its pins with its words (the answers, given before, are there)
      if (heard || ctx.seen) { rewound(true); draw(); still('.t-pq__btns'); if (!ctx.seen) ctx.status('Choose Yes or No.'); return; }
      var heardOnce = false;   // Replay of the question before an answer: the line runs forward from Today again (AU-04)
      ctx.listen(sc.vo, 'Listen, then answer.', function () { rewound(false); ctx.answer = 'i'; draw(); ctx.status('Choose Yes or No.'); ctx.announce(sc.ask); }, {
        before: draw, onLine: function () { if (heardOnce && !vote) root.classList.remove('is-rewound'); heardOnce = true; }, onProgress: function (_, i, f) { if (f >= rw) rewound(false); } });
    }
  };
})();
