/* T12c SpeakUpRoutes (Chapter 8, C8-04 and C8-05; board "Chapter 8", approved 6 Dec 2026; SU-06). Where a concern can go: from "You", three routes draw out one by one as they are
   named, each to its card (the hotline's card holds Suntory's number and QR code, placeholders until they are supplied). Then the figure:
   a ring fills to the share of frauds uncovered by a tip, counting up, and a row of colleagues lights under one shield as "protects
   everyone" is said. Passive: nothing to press (the interactive-moment count stays at 7).

   Data: { id, template: 'routes', title, eyebrow, you,
           routes: [{ name, detail, icon, at, number, qr }],      // at: the phrase of C8-04 that names it; number/qr: placeholders' words
           fact: { figure, text, more, source, cite, at },        // at: the phrase of C8-05 from which the figure shows
           everyone: { at, label },                               // the row of colleagues under the shield, from the phrase
           vo: [C8-04, C8-05] } */
(function () {
  'use strict';
  var h = SF.h;
  SF.templates.routes = {
    layout: 'story', mainClass: 't-main--c8',
    check: function (sc, stop, warn) {
      if (!sc.routes || sc.routes.length !== 3) stop('three routes');
      if (!sc.vo || sc.vo.length !== 2) stop('two lines: C8-04 and C8-05');
      if (!sc.fact || !sc.fact.figure || !sc.fact.at || !sc.everyone || !sc.everyone.at) stop('fact: { figure, text, at }, everyone: { at, label }');
      else (sc.routes || []).forEach(function (r) { if (!SF.words.has(r.at, sc.vo[0].text)) warn('"' + r.at + '" is not words of C8-04'); });
    },
    render: function (sc, ctx) {
      var a = sc.vo[0].text, b = sc.vo[1].text, F = sc.fact, R = 15.9155;   // r for a 100-unit circumference
      var curve = function (k) { var y = [50, 150, 250][k]; return 'M0 150 C 55 150, 45 ' + y + ', 100 ' + y; };
      ctx.main.innerHTML = '<div class="t-c8 t-routes" data-subtitles>' +
        '<section class="t-routes__map"><div class="t-routes__head"><p class="sf-eyebrow">' + h(sc.eyebrow) + '</p><h1 class="sf-h2">' + h(sc.title) + '</h1></div>' +
          '<div class="t-routes__grid"><span class="t-routes__you">' + SF.icon('user', 'sf-icon') + '<b>' + h(sc.you) + '</b></span>' +
          '<svg class="t-routes__lines" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">' + sc.routes.map(function (r, k) { return '<path pathLength="1" d="' + curve(k) + '" data-k="' + k + '"/>'; }).join('') + '</svg>' +
          '<ol class="t-routes__cards">' + sc.routes.map(function (r, k) {
            return '<li class="t-route" data-k="' + k + '"><span class="t-route__icon" aria-hidden="true">' + SF.icon(r.icon, 'sf-icon') + '</span><span class="t-route__text"><b class="t-route__name">' + h(r.name) + '</b>' +
              '<span class="t-route__detail">' + h(r.detail) + '</span>' + (r.number ? '<span class="t-route__ph">' + h(r.number) + '</span>' : '') + '</span>' +
              (r.qr ? '<span class="t-route__qr" role="img" aria-label="' + h(r.qr) + '">' + SF.icon('qr-code', 'sf-icon') + '<i>QR</i></span>' : '') + '</li>'; }).join('') + '</ol></div></section>' +
        '<aside class="t-routes__fact"><div class="t-ring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="t-ring__track" cx="18" cy="18" r="' + R + '"/><circle class="t-ring__fill" cx="18" cy="18" r="' + R + '" style="--p:' + parseFloat(F.figure) + '"/></svg>' +
          '<strong class="t-ring__n">' + SF.motion.countUp.figure(F.figure) + '</strong></div>' +
          '<p class="t-routes__ftext">' + h(F.text) + '</p><p class="t-routes__more">' + h(F.more) + '</p>' +
          '<div class="t-routes__all"><span class="t-routes__shield" aria-hidden="true">' + SF.icon('shield-check', 'sf-icon') + '</span><span class="t-routes__people" aria-hidden="true">' +
            [0, 1, 2, 3, 4, 5, 6].map(function (k) { return '<i style="--k:' + k + '">' + SF.icon('user', 'sf-icon') + '</i>'; }).join('') + '</span><span class="t-routes__alllabel">' + h(sc.everyone.label) + '</span></div>' +
          '<p class="sf-fact__source t-routes__src">Source: ' + h(F.source) + ', <i>' + h(F.cite) + '</i></p></aside></div>';
      var root = ctx.main.querySelector('.t-routes'), cards = root.querySelectorAll('.t-route'), lines = root.querySelectorAll('.t-routes__lines path'), counted = false;
      /* each route lands on its card's middle, measured (the cards' heights follow their words) */
      var svg = root.querySelector('.t-routes__lines');
      function aim() { var R = svg.getBoundingClientRect(); if (!svg.isConnected || !R.height) return; var top = R.top, H = R.height;   // an svg's clientHeight is 0 in Chromium
        [].forEach.call(cards, function (c, k) { var r = c.getBoundingClientRect(), y = Math.round(300 * (r.top + r.height / 2 - top) / H); lines[k].setAttribute('d', 'M0 150 C 55 150, 45 ' + y + ', 100 ' + y); }); }
      aim(); if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (!root.isConnected) { ro.disconnect(); return; } aim(); }); ro.observe(root); }   // let go with the screen
      var PHONE = window.matchMedia('(max-width: 767px)');
      function at(i, f) {
        sc.routes.forEach(function (r, k) { if (i > 0 || f >= Math.max(0, SF.words.startOf(r.at, a))) { cards[k].classList.add('is-on'); lines[k].classList.add('is-on'); } });
        if (i > 1 || (i === 1 && f >= Math.max(0, SF.words.startOf(F.at, b)))) { if (!root.classList.contains('is-fact')) { root.classList.add('is-fact'); var c = root.querySelector('.t-countup'); if (c && !counted) { counted = true; SF.motion.countUp.count(c, 0); } if (PHONE.matches && !ctx.seen) root.querySelector('.t-routes__fact').scrollIntoView({ block: 'nearest', behavior: SF.motion.on() ? 'smooth' : 'auto' }); } }
        if (i > 1 || (i === 1 && f >= Math.max(0, SF.words.startOf(sc.everyone.at, b)))) root.classList.add('is-all');
      }
      if (ctx.seen) { root.classList.add('t-c8--seen'); counted = true; var c = root.querySelector('.t-countup'); if (c) c.textContent = c.getAttribute('data-pre') + c.getAttribute('data-n') + c.getAttribute('data-post'); at(2, 1); }
      /* Replay: the first line again puts the routes and the fact back to their start, so they arrive with their words again (AU-04) */
      var went = false;
      function reset() { [].forEach.call(cards, function (c) { c.classList.remove('is-on'); }); [].forEach.call(lines, function (l) { l.classList.remove('is-on'); }); root.classList.remove('is-fact', 'is-all'); counted = false; }
      return { onLine: function (l, i) { if (i === 0 && went) reset(); went = true; at(i, 0); }, onProgress: function (_, i, f) { at(i, f); } };
    }
  };
})();
