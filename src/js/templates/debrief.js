/* Clue debrief (Chapter 5, c5-debrief; Style guide: ClueDebrief, FactCallout; spec CL-12). The end of the clue hunt: every warning sign
   again, each with the Chapter 3 principle it bypassed, in the order the moments showed them, then "other things you might notice". The
   cards come from the hunt's own data (hunt: its screen id), so a label or a principle is written once. Plays its lines (C5-12, C5-13).

   Data: { id, template: 'debrief', title, hunt,                        // title: the screen's heading ("What you found")
           sign, principle, moreTitle,                                // "Warning sign {n}", the principle's lead-in, the heading over `more`
           fact: { figure, text, source },                            // the ACFE figure (FactCallout; source: the work's title)
           more: [three items], vo: [lines],
           frames }                                                   // optional: the id of the screen whose frames (reflect) picture each moment, one per card */
(function () {
  'use strict';
  var h = SF.h;
  function huntOf(sc) { return COURSE.screens.filter(function (s) { return s.id === sc.hunt; })[0]; }
  /* The figure counts up from 0 as the screen opens (CL-12; user, 4 Dec 2026): the counting digits are hidden from screen readers, which
     read the figure itself at once; the box keeps the final figure's width, so nothing moves as the digits grow. Motion off: the figure. */
  var COUNT = /^(\D*)(\d+)(\D*)$/;
  function figure(t) {
    var m = COUNT.exec(t); if (!m || !SF.motion.on()) return h(t);
    return '<span class="t-countup" aria-hidden="true" style="min-width:' + t.length + 'ch" data-n="' + m[2] + '" data-pre="' + h(m[1]) + '" data-post="' + h(m[3]) + '">' + h(m[1]) + '0' + h(m[3]) + '</span><span class="sf-visually-hidden">' + h(t) + '</span>';
  }
  /* Driven by an animation's own clock, so Pause (SF.motion.hold) holds it and it ends where it should whatever the frame rate */
  function count(el) {
    var n = +el.getAttribute('data-n'), pre = el.getAttribute('data-pre'), post = el.getAttribute('data-post');
    el.textContent = pre + n + post; el.style.minWidth = el.getBoundingClientRect().width + 'px'; el.textContent = pre + '0' + post;   // the box as wide as the final figure ("%" is wider than a ch)
    var clock = el.animate([{ opacity: 1 }, { opacity: 1 }], { duration: SF.motion.ms('--sf-dur-light'), delay: SF.motion.ms('--sf-dur-base'), fill: 'both' });
    (function frame() {
      if (!el.isConnected) return;
      var p = Math.max(0, Math.min(1, (clock.currentTime - SF.motion.ms('--sf-dur-base')) / SF.motion.ms('--sf-dur-light')));
      el.textContent = pre + Math.round(n * (1 - Math.pow(1 - p, 3))) + post;   // ease out: quick, then settling on the figure
      if (clock.playState !== 'finished') requestAnimationFrame(frame); else el.textContent = pre + n + post;
    })();
  }
  function framesOf(sc) { var s = COURSE.screens.filter(function (x) { return x.id === sc.frames; })[0]; return s && Array.isArray(s.frames) ? s.frames : null; }
  SF.templates.debrief = {
    layout: 'story', mainClass: 't-main--debrief',
    check: function (sc, stop) {
      var hunt = huntOf(sc); if (!hunt || hunt.template !== 'hunt' || !Array.isArray(hunt.clues)) stop('hunt must be the id of a clue hunt');
      if (sc.frames !== undefined) { var fr = framesOf(sc); if (!fr || !hunt || fr.length !== hunt.clues.length) stop('frames must be the id of a screen with one frame for each clue'); }
      ['title', 'sign', 'principle', 'moreTitle'].forEach(function (k) { if (typeof sc[k] !== 'string' || !sc[k]) stop('needs ' + k); });
      if (!sc.fact || ['figure', 'text', 'source'].some(function (k) { return typeof sc.fact[k] !== 'string'; })) stop('fact must be { figure, text, source }');
      if (!Array.isArray(sc.more) || !sc.more.length || sc.more.some(function (m) { return typeof m !== 'string'; })) stop('more must be a list of words');
    },
    render: function (sc, ctx) {
      var hunt = huntOf(sc), frames = sc.frames ? framesOf(sc) : null;
      ctx.main.innerHTML = '<div class="t-debrief"><section class="sf-debrief" aria-labelledby="db-t"><div class="t-debrief__head"><h1 id="db-t" class="sf-h2">' + h(sc.title) + '</h1>' +
        '<figure class="sf-fact t-debrief__fact"><p class="sf-fact__figure">' + figure(sc.fact.figure) + '</p><figcaption><p class="sf-fact__text">' + h(sc.fact.text) + '</p>' +
          '<p class="sf-fact__source">Source: ACFE, <cite>' + h(sc.fact.source) + '</cite></p></figcaption></figure></div>' +
        '<ol class="sf-debrief__grid">' + hunt.clues.map(function (c, k) {
          return '<li style="--r:' + k + '"><div class="sf-clue-card' + (frames ? ' t-clue--pic' : '') + '">' + (frames ? '<span class="t-clue__pic" data-theme="light" aria-hidden="true">' + SF.surface.frame(frames[k]) + '</span>' : '') + '<span class="sf-badge">' + h(sc.sign.replace('{n}', k + 1)) + '</span><p class="sf-clue-card__title">' + h(c.label) + '</p>' +
            '<p class="sf-clue-card__principle"><b>' + h(sc.principle) + '</b> ' + h(c.principle) + '</p></div></li>'; }).join('') + '</ol>' +
        '<div class="sf-debrief__more"><h2 class="sf-eyebrow" id="db-more">' + h(sc.moreTitle) + '</h2><ul aria-labelledby="db-more">' + sc.more.map(function (m) { return '<li>' + h(m) + '</li>'; }).join('') + '</ul></div>' +
        '</section></div>';
      var c = ctx.main.querySelector('.t-countup'); if (c) count(c);
    }
  };
})();
