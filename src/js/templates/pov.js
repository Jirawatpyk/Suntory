/* T12a Point of view, DepthScene (Chapter 8; board "Chapter 8", approved 6 Dec 2026; SU-01 to SU-04). A picture seen through the learner's own
   eyes, in depths, that comes to life once and rests (MO-16), with one key thing that comes forward and glows once at its phrase, and an
   optional rack focus: the sharp layers and their soft copies cross-fade, so the eye moves from over there to here at a phrase (no blur is
   animated; the soft copies are made by the layer tool). Words appear as they are spoken: thought notes, the speaker's bubble, a seal.

   Data: { id, template: 'pov', title, alt, theme,
           size: [w, h], crop,                                   // the picture's own pixels; crop: object-position kept in view
           layers: [{ src, soft, zone }],                         // back to front, each the whole picture's size; soft: the same layer blurred;
                                                                  // zone 'there' or 'here' (what is in focus where); none: the far room
           focus: { start, cues: [{ line, at, zone }] },          // optional rack focus: the zone in focus at first, then at each phrase
           key: { img, glow, line, at, origin },                  // the key thing alone (the picture's size) and its light; at the phrase `at`
                                                                  // of line `line` it comes forward from origin ('x% y%') and glows once
           move: 'settle' | 'dolly',                              // settle: 107.5% to 103%; dolly: a slow push from 100% to 112%
           long: true,                                            // the settle or dolly takes sf-dur-scene (8 s), held by Pause (SU-01)
           notes: [{ text, line, at }],                           // thought notes, words of their line, shown from the phrase on
           bubble: { line, side },                                // the line spoken by someone in the picture, in a bubble from that side
           seal: { text, line, at, icon },                        // a stamp-like seal (icon lock) from the phrase on
           vo: [lines] }
   Everything stays once shown; a screen seen before shows its end state at once. Pause holds it all (transitions and animations). */
(function () {
  'use strict';
  var h = SF.h;
  function lineAt(sc, cue) { return sc.vo[cue.line] && cue.at ? SF.words.startOf(cue.at, sc.vo[cue.line].text) : 0; }
  function past(sc, cue, i, f) { if (!cue) return false; return i > cue.line || (i === cue.line && f >= Math.max(0, lineAt(sc, cue))); }
  SF.templates.pov = {
    layout: 'story', mainClass: 't-main--pov',
    check: function (sc, stop, warn) {
      if (!sc.alt) stop('needs alt');
      if (!sc.layers || !sc.layers.length) stop('needs layers');
      if (!sc.size || sc.size.length !== 2) stop('size: [w, h] of the picture');
      if (sc.key && (!sc.key.img || !sc.key.glow)) stop('key: { img, glow, line, at }');
      (sc.notes || []).concat(sc.key ? [sc.key] : [], sc.seal ? [sc.seal] : []).forEach(function (c) {
        if (!sc.vo[c.line]) stop('a cue names a line this screen does not have');
        else if (c.at && !SF.words.has(c.at, sc.vo[c.line].text)) warn('"' + c.at + '" is not words of its line');
      });
    },
    render: function (sc, ctx) {
      var crop = h(sc.crop || '50% 50%'), L = sc.layers;
      var img = function (src, cls) { return '<img class="' + cls + '" src="' + h(SF.asset(src)) + '" alt="" style="object-position:' + crop + '">'; };
      var K = sc.key, stamp = K && K.stamp ? '<div class="t-pov__pix"><span class="t-pov__stamp" style="left:' + K.stamp.x + 'px;top:' + K.stamp.y + 'px;width:' + K.stamp.w + 'px;rotate:' + (K.stamp.rot || 0) + 'deg">' + h(K.stamp.text) + '</span></div>' : '';
      var key = K && K.img ? '<div class="t-pov__layer t-pov__key" style="--d:' + L.length + ';transform-origin:' + h(K.origin || '50% 50%') + '">' + img(K.img, 't-pov__sharp') + stamp + '</div>' +
        '<div class="t-pov__layer t-pov__glow" style="--d:' + L.length + ';transform-origin:' + h(K.origin || '50% 50%') + '">' + img(K.glow, 't-pov__sharp') + '</div>' : '';
      var keyed = false, layers = L.map(function (l, k) {
        if (l === 'key') { keyed = true; return key; }
        return '<div class="t-pov__layer" style="--d:' + k + '" data-zone="' + h(l.zone || 'far') + '">' + img(l.src, 't-pov__sharp') + (l.soft ? img(l.soft, 't-pov__soft') : '') + '</div>'; }).join('');
      if (keyed) key = '';
      var notes = (sc.notes || []).map(function (n, k) { return '<p class="t-pov__note" style="--k:' + k + '">' + h(n.text) + '</p>'; }).join('');
      var bub = sc.bubble ? '<blockquote class="' + (sc.bubble.echo ? 't-pov__echo' : 'sf-bubble') + ' t-pov__bubble t-pov__bubble--' + h(sc.bubble.side || 'right') + '"><p>“' + h(sc.vo[sc.bubble.line].text) + '”</p><cite>' + h(sc.vo[sc.bubble.line].speaker) + '</cite></blockquote>' : '';
      var seal = sc.seal ? '<p class="t-pov__seal">' + SF.icon(sc.seal.icon || 'lock', 'sf-icon') + '<span>' + h(sc.seal.text) + '</span></p>' : '';
      ctx.main.innerHTML = '<div class="t-pov' + (sc.move === 'dolly' ? ' t-pov--dolly' : '') + (sc.theme === 'dark' ? ' t-pov--dusk' : '') + (sc.long ? ' t-pov--long' : '') + (sc.notes ? ' t-pov--notes' : '') + (sc.focus ? ' is-' + h(sc.focus.start) : '') + '" data-subtitles>' +
        '<h1 class="sf-visually-hidden">' + h(sc.title) + '</h1>' +
        '<div class="t-pov__pic" role="img" aria-label="' + h(sc.alt) + '"><div class="t-pov__plate">' + layers + key + '</div></div><div class="t-pov__over">' + (notes ? '<div class="t-pov__notes">' + notes + '</div>' : '') + bub + seal + '</div></div>';
      var root = ctx.main.querySelector('.t-pov'), noteEls = root.querySelectorAll('.t-pov__note');
      function on(el, v) { if (el) el.classList.toggle('is-on', v); }
      function at(i, f) {
        if (sc.focus) { var z = sc.focus.start; sc.focus.cues.forEach(function (c) { if (past(sc, c, i, f)) z = c.zone; }); root.classList.toggle('is-here', z === 'here'); root.classList.toggle('is-there', z === 'there'); }
        if (sc.key && sc.key.img && past(sc, sc.key, i, f)) root.classList.add('is-key');
        (sc.notes || []).forEach(function (n, k) { if (past(sc, n, i, f)) on(noteEls[k], true); noteEls[k].classList.toggle('is-past', n.line < i); });
        if (sc.bubble) { var b = root.querySelector('.t-pov__bubble'); if (i >= sc.bubble.line) on(b, true); }
        if (sc.seal && past(sc, sc.seal, i, f)) on(root.querySelector('.t-pov__seal'), true);
      }
      /* the stamp on the key thing is written in the picture's own pixels: laid over the picture as object-fit: cover puts it there */
      var pix = root.querySelector('.t-pov__pix'), pim = pix && root.querySelector('.t-pov__key img');
      function place() { if (!pix || !pix.isConnected) return; var W = pim.clientWidth, H = pim.clientHeight, pw = sc.size[0], ph2 = sc.size[1], k = Math.max(W / pw, H / ph2), c = (sc.crop || '50% 50%').split(' ').map(parseFloat);
        pix.style.width = pw + 'px'; pix.style.height = ph2 + 'px'; pix.style.transform = 'translate(' + (W - pw * k) * c[0] / 100 + 'px,' + (H - ph2 * k) * c[1] / 100 + 'px) scale(' + k + ')'; }
      if (pix) { place(); if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (!root.isConnected) { ro.disconnect(); return; } place(); }); ro.observe(pim); } }   // let go with the screen
      var went = false;
      function again() { root.classList.remove('is-key', 'is-here'); if (sc.focus) root.classList.add('is-' + sc.focus.start); [].forEach.call(root.querySelectorAll('.is-on'), function (el) { el.classList.remove('is-on'); }); }
      if (ctx.seen) { root.classList.add('t-pov--seen'); at(sc.vo.length, 1); }
      /* Replay starts the lines again: the first line again, after any line has started, puts the screen back to its start (AU-04) */
      return { onLine: function (line, i) { if (i === 0 && went) again(); went = true; at(i, 0); }, onProgress: function (_, i, f) { at(i, f); } };
    }
  };
})();
