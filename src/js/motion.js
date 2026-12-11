/* Motion (board "Motion", approved 3 Dec 2026; spec MO-01 to MO-09). One medium level on every screen: a screen arrives in order and is in
   place within about 1.5 s, then rests; a few one-off cues (a clip, a glow) follow, and every motion has ended within 5 s of its screen
   opening, or of the narration cue it waits for (WCAG 2.2.2). What moves without end can be stopped: the start gate's wave by its own
   pause button in the header (MO-09; engine.js gate()), everything else by the footer's Pause, which holds the whole screen (hold() below).
   The stylesheet does the motion (course.css, "Motion"), under prefers-reduced-motion: no-preference and the class sf-motion on <html>.
   This file sets that class, and does the parts a stylesheet cannot: a headline split into words, the clips, a cue that waits for the
   narration. Each checks on() first, so reduced motion (and the tests' fast mode) leaves every screen exactly as built (MO-02). */
var SF = window.SF || (window.SF = {});
SF.motion = (function () {
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var FAST = /[?&]fast=1/.test(location.search);   // the tests' fast mode: no page transition and no motion, so their reads never meet a half-arrived screen
  /* Safari (and every iOS browser, which are all WebKit) may show a transparent WebM's see-through parts as solid: a box would cover the
     hero's light and wave. Until a clip Safari can show (HEVC with alpha) is supplied, those browsers keep the still picture (MO-05). */
  var ua = navigator.userAgent || '', WEBKIT_ONLY = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|Android/.test(ua);
  function on() { return !FAST && !(reduce && reduce.matches); }
  function sync() { document.documentElement.classList.toggle('sf-motion', on()); }
  sync();
  if (reduce) { if (reduce.addEventListener) reduce.addEventListener('change', sync); else if (reduce.addListener) reduce.addListener(sync); }

  /* A headline as words that arrive one after another (MO-03). Returns HTML: the whole text once, visually hidden, for screen readers, and
     the escaped words in spans, separated by the same spaces, each hidden from them (each word itself, not a wrapper round them: Firefox's
     text-wrap: balance stops balancing the heading's lines when its words sit in one more inline box; UI review). Read from the words, the heading would not be its text:
     where a line wraps, Firefox and Safari drop the space between two inline-block words ("rarelylooks"), and a marked word's punctuation
     sits in a span of its own ("crime ."); an aria-label names the heading but is not what browse mode reads. mark: the one word to
     underline in yellow (from the data, so a translation names its own); compared without punctuation or case. With motion off it is the
     plain escaped text. */
  function words(text, mark) {
    if (!on()) return SF.h(text);
    var key = function (w) { return w.replace(/[^\p{L}\p{M}\p{N}]/gu, '').toLowerCase(); }, m = mark ? key(mark) : null;
    var list = text.trim().split(/\s+/).map(function (w, i) {
      var inner = SF.h(w);
      if (m && key(w) === m) {   // underline the letters only, not the punctuation around them ("crime." → "crime" and ".")
        var p = /^([^\p{L}\p{M}\p{N}]*)(.*?)([^\p{L}\p{M}\p{N}]*)$/u.exec(w);   // \p{M}: Thai and Vietnamese marks stay in the word
        inner = SF.h(p[1]) + '<span class="t-word__mark">' + SF.h(p[2]) + '</span>' + SF.h(p[3]);
      }
      return '<span class="t-word" aria-hidden="true" style="--i:' + i + '">' + inner + '</span>';
    }).join(' ');
    return '<span class="sf-visually-hidden">' + SF.h(text) + '</span>' + list;
  }
  /* Numbers the items that arrive in turn (--r: 0, 1, 2 …), for the stylesheet's delays. */
  function index(root, selector) {
    if (!root || !on()) return;
    Array.prototype.forEach.call(root.querySelectorAll(selector), function (el, i) { el.style.setProperty('--r', i); });
  }
  /* A one-off cue on an element that is still on the screen (Start's glow when the welcome ends): the class goes when its animation ends,
     unless keep is set, where the stylesheet leaves a still state behind it (Start's ring, until the screen changes). */
  function cue(el, cls, keep) {
    if (!el || !el.isConnected || !on()) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    if (keep) return;
    el.addEventListener('animationend', function end(e) { if (e.target !== el) return; el.classList.remove(cls); el.removeEventListener('animationend', end); });
  }

  /* A still picture brought to life once by a short silent clip laid exactly over it (MO-05). The still keeps its place, crop and alt text
     (it is only made unseen), and stays seen if the clip cannot play: no motion, Safari, a clip that has no frame by o.cutoff, or an error.
     o: { src: the clip (a transparent WebM), ratio: its width / height, scale: its height / the still's height, lift: how far its top is
     above the still's, as a share of the still's height, delay: when it plays after the screen opens (ms), cutoff (ms) }.
     The clip is measured against the still's layout box (offsetTop/Left plus the Style guide's own transform: on a phone the still is
     centred with translateX(-50%)), not its rect, because the still's rise is on the separate translate property. Where the Style guide
     crops the still (a phone: clip-path inset(0 0 calc(100% - Npx) 0)), the clip is cut at the same line. It plays once and stops on its
     last frame, its own starting pose.
     One of the two is seen, never both in turn: a clip's pose need not be its still's, so a swap after the still had shown could jump. Both wait unseen (t-pending) until the clip has a frame or the cut-off passes; then the one
     chosen rises into place (t-shown). Where it loads at once, as from a package, that is the screen's own timing.
     o.seen: the still is already on screen and in place (course home under the start gate's veil, SH-37), so hiding it to wait would make
     her vanish and rise again. The still stays until the clip has drawn its first frame over it (course home's still is that frame), then
     the clip takes over where it is, with no rise (t-held); without a frame by the cut-off, or if the clip fails, the still simply stays. */
  function silent(src, cls) {   // a silent clip, hidden from screen readers and out of the Tab order
    var v = document.createElement('video');
    v.className = cls;
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.src = (SF.preload && SF.preload.clip && SF.preload.clip(src)) || SF.asset(src);   // loaded ahead and kept in the page, or its own file (LMS-24)
    return v;
  }
  /* What every clip over its still shares: a silent video placed after the still and kept framed to it as the still's box changes
     (o: src, ratio, scale, lift, as for clip() below). Returns { v, fit, ro }. */
  function video(img, o, cls) {
    var v = silent(o.src, cls);
    img.parentNode.insertBefore(v, img.nextSibling);
    function fit() {
      if (!v.isConnected) { ro && ro.disconnect(); return; }
      if (!img.offsetHeight) return;
      /* the still's box to the fraction of a pixel (offsetHeight and offsetLeft are rounded): its own size and, where it is placed absolutely,
         its own left and top, which are measured from the same edge as the clip's */
      var cs = getComputedStyle(img), t = cs.transform === 'none' ? [0, 0] : (cs.transform.match(/-?[\d.]+/g) || []).slice(4, 6).map(Number);
      var px = function (v, f) { var n = parseFloat(v); return /px$/.test(v) && isFinite(n) ? n : f; }, abs = cs.position === 'absolute';
      var h = px(cs.height, img.offsetHeight), w = px(cs.width, img.offsetWidth), x = abs ? px(cs.left, img.offsetLeft) : img.offsetLeft, y = abs ? px(cs.top, img.offsetTop) : img.offsetTop;
      var vh = o.scale * h, top = y + (t[1] || 0) - o.lift * h, cx = x + (t[0] || 0) + w / 2;
      var crop = /calc\(100% - ([\d.]+)px\)/.exec(cs.clipPath);
      v.style.width = (vh * o.ratio).toFixed(2) + 'px';
      v.style.height = vh.toFixed(2) + 'px'; v.style.top = top.toFixed(2) + 'px'; v.style.left = (cx - vh * o.ratio / 2).toFixed(2) + 'px';
      v.style.clipPath = crop ? 'inset(0 0 ' + (vh - +crop[1] - o.lift * h).toFixed(1) + 'px 0)' : '';
    }
    var ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
    if (ro) { ro.observe(img); if (img.offsetParent) ro.observe(img.offsetParent); }
    img.addEventListener('load', fit);
    fit();
    return { v: v, fit: fit, ro: ro };
  }
  function clip(img, o) {
    if (!img || !on() || WEBKIT_ONLY || !window.HTMLVideoElement) return null;
    if (!img.offsetParent) return null;   // the still is not shown at this size (course home between 1000 and 1099 px): no clip to load
    var seen = !!o.seen, c = video(img, o, img.className + ' t-clip t-pending' + (seen ? ' t-held' : '')), v = c.v, ro = c.ro, fit = c.fit, born = Date.now(), took = false;
    if (!seen) img.classList.add('t-pending');
    function show(el) { el.classList.remove('t-pending'); el.classList.add('t-shown'); }
    function drop() { if (took) return; took = true; v.remove(); if (ro) ro.disconnect(); if (!seen) show(img); }   // no clip: the still rises in its place (or, already seen, stays)
    /* the clip has drawn a frame: the video's own frame callback where there is one, else two frames of the page */
    function drawn(fn) { if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(function () { fn(); }); else requestAnimationFrame(function () { requestAnimationFrame(fn); }); }
    function broke() { if (!took) { drop(); return; } v.remove(); img.classList.remove('t-still'); if (ro) ro.disconnect(); }   // failed after taking over: the still again
    function ready() {
      if (took || !v.isConnected) return;
      if (Date.now() - born > o.cutoff) { drop(); return; }   // too late: the screen is in place and the learner is reading
      took = true; fit();
      var under = function () { if (v.isConnected) img.classList.add('t-still'); };
      /* the still goes two page frames after the clip's frame callback: Chromium draws a video's frame on its own thread a frame or so after the
         callback, and a still hidden at the callback left Erica gone for one frame (a blink, user, 8 Dec 2026; seen in a frame-by-frame capture) */
      var late = function () { drawn(function () { requestAnimationFrame(function () { requestAnimationFrame(under); }); }); };
      if (seen) v.classList.remove('t-pending');   // over the still; the still goes once the clip plays and has drawn (below)
      else { img.classList.remove('t-pending'); img.classList.add('t-still'); show(v); }
      setTimeout(function () {
        if (!v.isConnected || !on()) return;
        try { v.currentTime = 0; } catch (e) {}
        var p = v.play(); if (p && p.then) p.then(function () { if (seen) late(); }, function () {});   // not at play() itself: the clip had drawn nothing yet
      }, Math.max(0, o.delay - (Date.now() - born)));
    }
    if (v.readyState >= 2) ready(); else v.addEventListener('loadeddata', ready, { once: true });
    v.addEventListener('error', broke, { once: true });
    setTimeout(function () { if (!took) drop(); }, o.cutoff);
    return v;
  }

  /* A clip's file: its path without an extension (a .webm and an .mp4 of it ship) gives the first the browser can play, or null. */
  function source(base) {
    if (/\.\w+$/.test(base)) return base;
    var t = document.createElement('video');
    return t.canPlayType('video/webm; codecs="vp9"') ? base + '.webm' : t.canPlayType('video/mp4; codecs="avc1.42E01E"') ? base + '.mp4' : null;
  }
  /* A clip of the whole picture (MO-13; Chapter 6's bridge, Chapter 7's opening) laid over the still in the picture's own pixels, so it stays
     on its place wherever the crop or the cut puts it. o: { clip (path without extension, as source()), x, y, w, h: the clip in the picture's
     own pixels }. It is seen only once it has a frame on the screen, plays once at its own speed and holds its last frame (6 s there, the
     user's choice, 4 Dec 2026; Pause holds it, AU-03); a stalled clip is stopped where it is. Returns the video, or null where nothing would
     play (motion off, no format the browser plays); a clip that fails, or has no frame within 1 s, is removed and the still is all there is,
     at rest. The picture's box is marked has-clip from the start and keeps it after the clip goes, so the picture never pushes in under the
     clip nor starts its push late (course.css; MO-01's 5 s). Time held by Pause does not count towards the 1 s (AU-03).
     (A clip of a small part of the picture that played one round and went, Chapter 3's steam, was retired with it, board D9, 6 Dec 2026.) */
  function patch(img, o) {
    if (!img || !on() || !window.HTMLVideoElement) return null;
    var src = source(o.clip); if (!src) return null;
    var v = silent(src, 't-patch');
    img.parentNode.insertBefore(v, img.nextSibling);
    img.parentNode.classList.add('has-clip');
    function place() {
      if (!v.isConnected) { if (ro) ro.disconnect(); return; }
      var W = img.clientWidth, H = img.clientHeight, nw = img.naturalWidth, nh = img.naturalHeight; if (!W || !H || !nw || !nh) return;
      if (o.x + o.w > nw || o.y + o.h > nh) { if (window.console) console.warn('detail patch lies outside the picture (' + nw + ' x ' + nh + ')'); v.remove(); if (ro) ro.disconnect(); return; }   // a typing slip in the data
      /* object-fit: cover, at the picture's object-position (its crop), from the picture's own box in its parent */
      var k = Math.max(W / nw, H / nh), pos = (getComputedStyle(img).objectPosition || '50% 50%').split(' ');
      var at = function (p, free) { return /%$/.test(p) ? free * parseFloat(p) / 100 : parseFloat(p) || 0; };
      var ox = img.offsetLeft + at(pos[0], W - nw * k), oy = img.offsetTop + at(pos[1] || pos[0], H - nh * k);
      v.style.left = (ox + o.x * k).toFixed(2) + 'px'; v.style.top = (oy + o.y * k).toFixed(2) + 'px';
      v.style.width = (o.w * k).toFixed(2) + 'px'; v.style.height = (o.h * k).toFixed(2) + 'px';
    }
    /* placed on the next frame, not inside the observer's own callback: resizing the clip there left Chromium a size change it could not deliver
       ("ResizeObserver loop completed with undelivered notifications", c6-bridge when a learner's text spacing docked the subtitle, 8 Dec 2026) */
    var ro = window.ResizeObserver ? new ResizeObserver(function () { requestAnimationFrame(place); }) : null;
    if (ro) ro.observe(img);
    img.addEventListener('load', place);
    place();
    ['playing', 'pause', 'ended'].forEach(function (e) { v.addEventListener(e, function () { if (SF.chrome && SF.chrome.syncPause) SF.chrome.syncPause(); }); });   // the footer's Pause is there while it plays (loops())
    function shown() { if (v.isConnected && !v.paused) { place(); v.classList.add('is-on'); } }
    v.addEventListener('playing', function () {   // every time until it is seen: a Pause between its first playing and its first frame leaves it unseen until Play
      if (v.classList.contains('is-on')) return;
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(function () { requestAnimationFrame(shown); });
      else requestAnimationFrame(function () { requestAnimationFrame(shown); });
    });
    v.addEventListener('error', function () { v.remove(); if (ro) ro.disconnect(); }, { once: true });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    /* no frame on the screen within 1 s (a slow or failing load, as over an LMS's network): it goes and the still stays. Only the time the
       screen is not held counts: a Pause pressed before the first frame keeps the clip, and Play goes on with it (AU-03) */
    var born = Date.now(), held0 = heldTime();
    (function noFrame() {
      if (!v.isConnected || v.classList.contains('is-on')) return;
      var left = 1000 - (Date.now() - born - (heldTime() - held0));
      if (left > 0) { setTimeout(noFrame, left); return; }
      v.remove(); if (ro) ro.disconnect();
    })();
    /* it plays to its end and stays on its last frame; while the screen is held (Pause) the clock waits, and Play goes on from where it
       was (a11y review, 4 Dec 2026: a clock that ran on through a Pause froze it mid-gesture); a clip that stalls is stopped where it is */
    v.addEventListener('loadedmetadata', function () {
      var was = -1;
      (function check() {
        if (!v.isConnected || v.ended) return;
        if (isHeld || v.paused) { setTimeout(check, 500); return; }
        if (v.currentTime === was) { v.pause(); return; }   // stalled: it stays on the frame it reached
        was = v.currentTime; setTimeout(check, Math.max(500, (v.duration - v.currentTime) * 1000 + 500));
      })();
    }, { once: true });
    return v;
  }
  /* A design token's value as the stylesheet has it (a duration in ms with ms(), an easing as written), for motion started by script. */
  function token(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function ms(name) { var v = token(name), n = parseFloat(v) || 0; return /[^m]s$/.test(v) ? n * 1000 : n; }   // '450ms' or '0.45s'

  /* Pause holds the whole screen at the frame it is at, like a video (AU-03, AU-27; decided 4 Dec 2026): every motion on the screen and
     every clip. Play lets the same ones go on from there, so the sound, the words and the pictures stay together. The stylesheet's motions
     are held by the class sf-held (course.css), so they stay under the stylesheet's control (the start gate's own pause, MO-09, keeps
     working); transitions and the scripts' motions are paused and played here. Only the screen (#main): the header and footer keep their
     tips. A new screen lets go (AU-15). */
  var held = [], isHeld = false, heldMs = 0, heldSince = 0;
  function heldTime() { return heldMs + (isHeld ? Date.now() - heldSince : 0); }   // how long the screen has been held, all told (patch()'s 1 s)
  function screenMotions() { var m = document.getElementById('main'); return m && m.getAnimations ? m.getAnimations({ subtree: true }) : []; }
  function hold(v) {
    v = !!v; if (v === isHeld) return isHeld;
    if (v) heldSince = Date.now(); else heldMs += Date.now() - heldSince;
    isHeld = v; document.documentElement.classList.toggle('sf-held', v);
    if (v) {
      held = [];
      /* the page's own fade-in between screens is never held half way (a held screen is always readable): it ends at once */
      /* and a control still waiting to arrive (in its delay, unseen) arrives at once: nothing held is unseen yet able to take focus (WCAG 2.4.7) */
      var CONTROL = 'button, a[href], input, select, textarea, [tabindex]';
      screenMotions().forEach(function (a) {
        var t = a.effect && a.effect.target, tm = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
        if (!t || !tm || tm.iterations === Infinity || (tm.progress !== null && tm.progress >= 0.1)) return;   // well under way already, or never ends
        if ((t.matches && t.matches(CONTROL)) || (t.querySelector && t.querySelector(CONTROL))) { try { a.finish(); } catch (e) { /* already over */ } }
      });
      /* and what must never be held half way ends at once (data-finish-on-hold): Chapter 5's clue panel, whose room and card swap would
         otherwise be held with a card half gone or "Yes" and "Not yet" half shown (css.md) */
      screenMotions().forEach(function (a) { var t = a.effect && a.effect.target; if (t && t.closest && t.closest('[data-finish-on-hold]')) { try { a.finish(); } catch (e) { /* already over */ } } });
      screenMotions().forEach(function (a) { if (/^sf-fade(-in)?$/.test(a.animationName || '') && a.effect && a.effect.target && a.effect.target.parentElement && a.effect.target.parentElement.id === 'main') { try { a.finish(); } catch (e) { /* already over */ } } });
      screenMotions().forEach(function (a) { if (a.playState === 'running' && !(window.CSSAnimation && a instanceof CSSAnimation)) { a.pause(); held.push(a); } });
      [].forEach.call(document.querySelectorAll('#main video'), function (m) { if (!m.paused && !m.ended) { m.pause(); held.push(m); } });
    } else {
      held.forEach(function (a) {
        try { if (a.tagName) { if (a.isConnected) { var p = a.play(); if (p && p.catch) p.catch(function () {}); } } else if (a.playState === 'paused') a.play(); } catch (e) { /* gone with its element */ }
      });
      held = [];
    }
    return isHeld;
  }
  /* Something on the screen moves without end (the inbox's ready-to-open dot, a scene's clouds), or a clip of the whole picture is still
     playing its 6 s (Chapter 6's bridge, Chapter 7's opening: longer than 5 s, so Pause must be able to stop it, WCAG 2.2.2, a11y review of
     5 Dec 2026), or a one-off motion longer than 5 s is still under way (Chapter 8's long picture scenes, sf-dur-scene, AU-29): then Pause
     stays Pause after the narration has finished (or where there is none), and holds the screen still (AU-27). The start gate's wave has
     its own button (MO-09). */
  var LONG = 5000;
  function loops() {
    if ([].some.call(document.querySelectorAll('#main video.t-patch'), function (v) { return !v.paused && !v.ended; })) return true;
    return screenMotions().some(function (a) {
      var t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
      if (!t || a.playState === 'finished' || a.playState === 'idle') return false;
      return t.iterations === Infinity || (t.endTime > LONG && t.localTime !== null && t.localTime < t.endTime);
    });
  }
  /* when a long one-off motion ends, Pause gives way to Replay again (the footer is read again, AU-29) */
  document.addEventListener('animationend', function (e) {
    if (e.elapsedTime * 1000 <= LONG) return;   // only a long one ends a reason to keep Pause: every other chapter's motion is left as before
    if (e.target.closest && e.target.closest('#main') && SF.chrome && SF.chrome.syncPause) SF.chrome.syncPause();
  }, true);

  /* Replay plays the screen's timeline again (AU-04): the picture's opening motion (the push, the band, the layers, the people sliding in
     and breathing) starts again from its first frame with the narration, whose cues bring their parts in again as they are spoken. What the
     learner has done stays (a choice, a find, a vote), and so does what lives outside the picture. A one-round clip is not played again:
     it stays on its last frame or the still (MO-05, MO-11, MO-13). */
  var PICTURE = '.t-pov__pic, .sf-scene, .t-intro__pic, .sf-hero__character, .sf-hero__cast, .t-vote__pic, .t-wd__pic, .t-tri--form .t-tri__stage, .t-tri--form .t-tri__fig';   // not the question's pictures: after the answer, Replay must not play the payoff again (CB-10)
  function again() {
    if (!on()) return;
    screenMotions().forEach(function (a) {
      var t = a.effect && a.effect.target, tm = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
      if (!(window.CSSAnimation && a instanceof CSSAnimation) || !t || !tm || tm.iterations === Infinity || !t.closest || !t.closest(PICTURE)) return;
      try { a.currentTime = 0; } catch (e) { /* gone with its element */ }   // a seek, not play(): the animation stays under the stylesheet's control
    });
  }

  /* Same place, later (MO-19; decided 4 Dec 2026 after a side-by-side GIF): between two scenes in the same picture one after the other, the
     room stays where it is and only what changed dissolves (the person, her shadow, the grade), over sf-dur-story + sf-dur-base. keep(main)
     copies those parts as they are now, before the next screen is drawn; into(main) lays the copy over the new picture, puts the new picture
     at rest at once (no push or settle, no slide: they would play again in a room that never left), carries the drifting clouds on from where
     they were, and swaps what changed: the person and her shadow in sf-dur-fast, out and in at once (11 Dec 2026, after a frame-stepped GIF:
     a ~1 s dissolve showed her two poses at once), the grade slowly. The room
     itself is never copied: two full layered pictures at once were 10 fps where the browser draws without a graphics card (verify,
     4 Dec 2026). What the narration brings (bubbles, cards) is not carried: the new screen's own come with its lines. The copy is hidden
     from screen readers with the rest of the picture. Nothing waits for it: focus and the narration are live at once. */
  function settled(el, keepTime) {
    el.getAnimations({ subtree: true }).forEach(function (a) {
      var t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null, tg = a.effect && a.effect.target;
      if (!t || (tg && tg.closest && tg.closest('.t-beat'))) return;
      try { if (t.iterations === Infinity) { if (keepTime !== null) a.currentTime = keepTime; } else a.finish(); } catch (e) { /* gone with its element */ }
    });
  }
  function keep(main) {
    var pic = on() && main.querySelector('.t-scene .sf-scene'); if (!pic) return null;
    var loop = pic.getAnimations({ subtree: true }).filter(function (a) { var t = a.effect && a.effect.getComputedTiming && a.effect.getComputedTiming(); return t && t.iterations === Infinity; })[0];
    var at = loop ? loop.currentTime : null, since = performance.now(), copy = document.createElement('div');
    copy.className = 't-was'; copy.setAttribute('aria-hidden', 'true');
    var CHANGES = '.t-cast, .sf-scene__contact, .t-grade';
    var take = function (c) { var k = c.cloneNode(true); k.style.opacity = getComputedStyle(c).opacity; copy.appendChild(k); };
    [].forEach.call(pic.children, function (c) {   // as they look now: a move pressed during a swap copies both, each part at its opacity of the moment
      if (c.matches('.t-was')) [].forEach.call(c.children, take);   // the last copy's parts, each as it is (its fade runs on its parts), so each keeps its own timing
      else if (c.matches(CHANGES)) take(c); });
    return {
      into: function (main2) {
        var next = main2.querySelector('.t-scene .sf-scene'); if (!next) return;
        next.appendChild(copy);
        var now = at === null ? null : at + performance.now() - since;
        settled(copy, now); settled(next, now);
        /* The person and her shadow swap in sf-dur-fast (11 Dec 2026: over ~1 s the sheet in one hand lay over the hand hanging down, a double
           image): the new pose is there at once, under the copy, and only the copy's fades, linear, so she is never see-through half way (ui
           review: two fades at once let the room through her at 80 ms). The grade keeps the slow dissolve, in and out on the same curve, so
           the two inks add up to a steady change and the room never dips darker than where it ends (ui review, 4 Dec 2026: 5 levels below its
           end on 2 to 3). */
        var slow = ms('--sf-dur-story') + ms('--sf-dur-base'), quick = ms('--sf-dur-fast'), PERSON = '.t-cast, .sf-scene__contact';
        var timing = function (c) { return c.matches(PERSON) ? { duration: quick, easing: 'linear' } : { duration: slow, easing: token('--sf-ease-in-out') }; };
        [].forEach.call(next.children, function (c) { if (c !== copy && c.matches(CHANGES) && !c.matches(PERSON)) c.animate([{ opacity: 0 }, { opacity: 1 }], timing(c)); });
        var last = null;
        [].forEach.call(copy.children, function (k) {   // each part as it was copied (a press during a swap copied it part way), to nothing; kept at nothing until the copy goes
          var a = k.animate([{ opacity: k.style.opacity || 1 }, { opacity: 0 }], Object.assign({ fill: 'forwards' }, timing(k)));
          if (k.matches(PERSON)) k.setAttribute('data-finish-on-hold', '');   // Pause ends her swap at once (hold()): a held screen never shows two poses; the grade is held
          if (!last || a.effect.getTiming().duration > last.effect.getTiming().duration) last = a;
        });
        if (last) last.onfinish = last.oncancel = function () { copy.remove(); };   // a new screen is never held (AU-15); Pause during the swap holds it with the rest (hold())
        else copy.remove();
      }
    };
  }

  /* What follows a CSS transition: then() once el's transition of `property` has finished (or been cancelled: a Replay, a new screen), or at
     once where there is none (motion off, reduced motion, a screen seen before, a size where nothing eases). Call it straight after the change
     that starts the transition: getAnimations() brings the style up to date, so the transition is already there. Pause (hold()) holds the
     transition, so what follows waits too (Chapter 7's feedback room, VT-04; Chapter 6's rooms on a phone, CA-07). */
  function transitioned(el, property, then) {
    var t = el.getAnimations ? el.getAnimations().filter(function (a) { return a.transitionProperty === property; })[0] : null;
    if (t) t.finished.then(then, then); else then();
  }

  /* A box's room eases from the height it had to its own, so what lies under it moves with it instead of jumping (Style guide 2.18.1,
     "Nothing jumps"): call it straight after the change, with the height read before it. Its words keep their own fade. Returns the
     animation, or null where there is nothing to ease: no height before (a box just made), the same height, motion off.
     o: { ms: its time (default sf-dur-arrive), gap: a box that was not there brings a gap above it too, which opens with it from -gap,
     id: a name the caller finds it by, visible: what grows past the easing room is not cut (a newly focused stamp keeps its words and its
     focus ring, WCAG 2.4.7) }. Used by the clue hunt's panel, Chapter 1's feedback panel, the subtitle bar and Chapter 3's desk. */
  function room(el, from, o) {
    o = o || {};
    if (from === null || from === undefined || !on()) return null;
    var to = el.getBoundingClientRect().height; if (Math.abs(to - from) < 1) return null;
    var cut = o.visible ? 'visible' : 'hidden', a = { height: from + 'px', overflow: cut }, b = { height: to + 'px', overflow: cut };
    if (o.gap) { a.marginTop = -o.gap + 'px'; b.marginTop = '0px'; }   // only then: the box keeps its own margin otherwise (a subtitle bar's may be auto)
    var r = el.animate([a, b], { duration: o.ms !== undefined ? o.ms : ms('--sf-dur-arrive'), easing: token('--sf-ease-out') });
    if (o.id) r.id = o.id;
    return r;
  }
  /* What leaves fades where it was (the Style guide's "Nothing jumps"): a copy of it, hidden from everyone and out of reach (aria-hidden,
     inert, no ids, no live region), which Pause ends at once (data-finish-on-hold, AU-03), removed once faded. Nothing with motion off
     (null, as room()); the caller takes the real one away as before. Returns the copy.
     o: { cls: the copy's class (its look while it leaves, course.css), ms: its time (default sf-dur-base), keyframes (default a fade from
     o.from, 1 by default, to 0), tidy(g): what else the copy must not keep (a class, an attribute), box: where it was, in the window
     (getBoundingClientRect): the copy is placed there, absolutely in o.host (positioned; default where the real one is laid out) or fixed where o.fixed,
     host: where it goes (default straight after the real one) }. Used by Chapter 1's last subtitle at the question, a scene's bubble, the clue hunt's
     hint line and Chapter 2's question card and a side's words. */
  function leave(el, o) {
    o = o || {}; if (!on()) return null;
    var g = el.cloneNode(true);
    [g].concat([].slice.call(g.querySelectorAll('[id]'))).forEach(function (e) { e.removeAttribute('id'); });
    g.removeAttribute('aria-live'); g.removeAttribute('role');
    g.setAttribute('aria-hidden', 'true'); g.setAttribute('inert', ''); g.setAttribute('data-finish-on-hold', '');
    if (o.cls) g.classList.add(o.cls);
    if (o.tidy) o.tidy(g);
    if (o.box) {   // placed before it goes in, so it never sits in the flow for a moment (a grid would move under it)
      var b = o.box, s = g.style;
      if (o.fixed) { s.position = 'fixed'; s.left = b.left + 'px'; s.top = b.top + 'px'; }
      else { var p = o.host || el.offsetParent || el.parentNode, pb = p.getBoundingClientRect(); s.position = 'absolute'; s.left = (b.left - pb.left - p.clientLeft) + 'px'; s.top = (b.top - pb.top - p.clientTop) + 'px'; }   // the box it is placed in: its host, or the real one's
      s.width = b.width + 'px'; s.margin = '0';
    }
    if (o.host) o.host.appendChild(g); else el.after(g);
    var gone = function () { g.remove(); };
    g.animate(o.keyframes || [{ opacity: o.from !== undefined ? o.from : 1 }, { opacity: 0 }], { duration: o.ms !== undefined ? o.ms : ms('--sf-dur-base'), easing: token('--sf-ease-out'), fill: 'forwards' }).finished.then(gone, gone);
    return g;
  }

  /* A figure that counts up from 0 (CL-12, CA-04): figure(text) gives its markup, the counting digits hidden from screen readers, which
     read the figure itself at once; count(el) runs it. The number may have thousands commas or a decimal part ("84%", "S$ 6,000"). The box
     keeps the final figure's width, so nothing moves as the digits grow, and an animation's own clock drives it, so Pause (hold()) holds it
     and it ends where it should whatever the frame rate. Motion off: the figure as it is. */
  var COUNT = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(\D*)$/;
  function figure(t) {
    var m = COUNT.exec(t); if (!m || !on()) return SF.h(t);
    return '<span class="t-countup" aria-hidden="true" data-n="' + m[2] + '" data-pre="' + SF.h(m[1]) + '" data-post="' + SF.h(m[3]) + '">' + SF.h(m[1]) + '0' + SF.h(m[3]) + '</span><span class="sf-visually-hidden">' + SF.h(t) + '</span>';
  }
  function count(el, delay) {
    if (!el) return;
    var shown = el.getAttribute('data-n'), n = +shown.replace(/,/g, ''), dec = (shown.split('.')[1] || '').length, commas = shown.indexOf(',') > -1,
      pre = el.getAttribute('data-pre'), post = el.getAttribute('data-post'), wait = delay === undefined ? ms('--sf-dur-base') : delay, dur = ms('--sf-dur-light');
    function at(v) { return pre + (dec ? v.toFixed(dec) : commas ? Math.round(v).toLocaleString('en-GB') : String(Math.round(v))) + post; }
    el.textContent = pre + shown + post; el.style.minWidth = el.getBoundingClientRect().width + 'px'; el.textContent = at(0);   // the box as wide as the final figure ("%" is wider than a ch)
    var clock = el.animate([{ opacity: 1 }, { opacity: 1 }], { duration: dur, delay: wait, fill: 'both' });
    (function frame() {
      if (!el.isConnected) return;
      var p = Math.max(0, Math.min(1, (clock.currentTime - wait) / dur));
      el.textContent = at(n * (1 - Math.pow(1 - p, 3)));   // ease out: quick, then settling on the figure
      if (clock.playState !== 'finished') requestAnimationFrame(frame); else el.textContent = pre + shown + post;
    })();
  }

  /* Whether a clip over its still (clip(): course home's Erica) plays in this browser: motion on, not Safari, video there. The start gate asks
     it before loading course home's clip ahead (LMS-24), so Safari fetches no clip it would not play. */
  function overStill() { return !!(on() && !WEBKIT_ONLY && window.HTMLVideoElement); }
  return { on: on, overStill: overStill, words: words, index: index, cue: cue, clip: clip, patch: patch, source: source, token: token, ms: ms,
    hold: hold, loops: loops, again: again, keep: keep, transitioned: transitioned, room: room, leave: leave, countUp: { figure: figure, count: count }, get held() { return isHeld; } };
})();
