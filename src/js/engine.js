/* Screen engine: one flat, ordered list of screens (COURSE.screens). Each screen = a template name + its data.
   Rules: chapters unlock in order; Next is locked until the screen is done (voice-over heard or activity finished)
   the first time only; a screen the learner has completed can always be passed. */
window.SF = window.SF || {};
SF.templates = {};
SF.engine = (function () {
  'use strict';
  var h = SF.h, ic = SF.icon, main, cur = -2, restored = false, override = null, pager = null, holdUntil = 0,
      HOLD = /[?&]fast=1/.test(location.search) ? 0 : 600, moved = 0, drawn = -Infinity,   // ms; see primary()
      CALM = /[?&]fast=1/.test(location.search), firstVisit = false, visit = 0, opening = null, part = null, entering = 0, finishing = false, opened = false;   // opened: the start gate's press has opened its screen; finishing: Finish was pressed (it runs once); the tests' fast mode has no page transition; part: the section on screen (SH-33)
  var PHONE = window.matchMedia ? window.matchMedia('(max-width: 767px)') : { matches: false };   // ctx.phone(); as audio.js's
  function S() { return SF.state.data; }
  /* A screen's own presses (ctx.click): heard once on the document, never on #main or a group around the controls. A click listener on an
     element that is not itself a control makes screen readers call it "clickable" ("main landmark, clickable" on every screen in NVDA,
     9 Dec 2026), so only real controls carry one (SH-41). The list goes with the screen: go() and home() start it again. */
  var taps = [];
  /* as bubbling did: the innermost root first, by the press's path as it was when it began (a handler that redraws does not cut off another) */
  function onTap(e) {
    var path = e.composedPath ? e.composedPath() : [];
    taps.filter(function (t) { return path.indexOf(t.root) > -1; }).sort(function (a, b) { return path.indexOf(a.root) - path.indexOf(b.root); }).forEach(function (t) { t.fn(e); });
  }
  /* The result screen (T06), a failed attempt, and the retake: shared by the result, course home after a fail (HomeResult) and the Chapters list. */
  function resultScreen() { return screens().filter(function (s) { return s.template === 'result'; })[0] || null; }
  function failedAttempt() {   // the percentage of an attempt scored and not passed, with no retake under way (its answers still there); otherwise null
    var r = resultScreen(), v = r ? S().a[r.id] : undefined;
    if (v === undefined || S().s[2] === 1 || !SF.assessment.questions().every(SF.assessment.isAnswered)) return null;   // every answer there, as the result needs before it scores (RS-07)
    return Math.round(+v) || 0;
  }
  function retake() {   // every answer cleared and progress back at the first question (not the opening), so the assessment cannot be skipped from home (RS-03)
    var Q = SF.assessment.questions(), r = resultScreen(), at = screens().indexOf(Q[0]);
    Q.forEach(function (q) { delete S().a[q.id]; }); if (r) delete S().a[r.id];
    S().m = at; SF.state.save(); go(at);
  }
  /* A pager's step (ctx.pager) is a move too: a double click or a held Enter steps once, and the second press does not land on what the step drew (the review's last case returns to the result) */
  /* A press made (its event's timeStamp, on the same clock as performance.now()) before the screen had drawn, or within 0.4 s after: a
     click that waited in the queue while a slow screen drew is judged by when it was made, not by when it runs (SH-25). A screen's own action
     on Next (Check answer) is not held, as before. No time (a call from code): not held. */
  function tooSoon(t) { return HOLD > 0 && typeof t === 'number' && t < drawn + 400; }
  function held() { if (Date.now() < moved) return true; moved = Date.now() + (HOLD ? 400 : 0); return false; }
  function screens() { return COURSE.screens; }
  function first(ch) { for (var i = 0; i < screens().length; i++) if (String(screens()[i].chapter) === String(ch)) return i; return -1; }
  function last(ch) { for (var i = screens().length - 1; i >= 0; i--) if (String(screens()[i].chapter) === String(ch)) return i; return -1; }
  function chapterState(ch) { var f = first(ch); if (f < 0 || S().m < f) return 'locked'; return S().m > last(ch) ? 'done' : 'current'; }
  function chapterOf(i) { var s = screens()[Math.max(0, Math.min(i, screens().length - 1))]; return s ? s.chapter : 1; }
  /* A screen's chapter is a chapter number or the key of a section after the chapters (COURSE.sections: the assessment, the takeaways, the closing screen). */
  function section(key) { return (COURSE.sections || []).filter(function (s) { return s.key === key; })[0] || null; }
  function label(ch) { return typeof ch === 'number' ? 'Chapter ' + ch : (section(ch) || {}).label || h(COURSE.title); }
  function resumeName(ch) { return typeof ch === 'number' ? 'Chapter ' + ch : (section(ch) || {}).name || 'course'; }   // a section with no name (the closing screen): "Resume course"
  /* Minutes left from the start of chapter or section `ch`: that chapter in full, the chapters after it, and the assessment unless it is passed.
     From the takeaways or the closing screen nothing is left: 0. The minutes are the DxT estimates in COURSE.chapters and COURSE.sections. */
  function minutesLeft(ch) {
    var a = section('assessment'), exam = S().s[2] === 1 ? 0 : (a && a.min) || 0;
    if (typeof ch !== 'number') return ch === 'assessment' ? exam : 0;
    return COURSE.chapters.reduce(function (t, c) { return t + (c.n >= ch ? c.min || 0 : 0); }, exam);
  }
  function focusMain() {
    var t = main.querySelector('h1, h2') || main;
    t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); window.scrollTo(0, 0);
  }
  /* The dark register (Chapter 8 from the reveal, the Final Takeaways) is set on the whole course, not on the screen alone, so the header,
     the footer, the dialogs and the ground around the stage all turn dark with it. A screen asks for it with theme: 'dark'. */
  function theme(dark) { if (dark) document.body.setAttribute('data-theme', 'dark'); else document.body.removeAttribute('data-theme'); }
  /* Page transition (SH-33, board "Page transition", approved 2 Dec 2026): the new screen's own blocks fade in; the header and footer stay still.
     Quick (240 ms, 4px from above) within a section; slow (400 ms, opacity only) where a chapter, course home or another section begins.
     Nothing waits for it: focus, narration and the buttons are live at once. A block that holds a subtitle's place only fades: a move on it
     would carry a docked subtitle (fixed to the window) with it. The class goes after the fade, so blocks that arrive later keep their own
     entrance; it goes when the first block's fade ends (all start together), or after 1 s where nothing fades (reduced motion). No block placed
     straight in the main area carries an entrance of its own (checked on every screen, 2 Dec 2026): it would play again when the class goes.
     CSS turns the fade off under reduced motion. */
  function enter(slow) {
    if (CALM) return;
    var my = ++entering;
    Array.prototype.forEach.call(main.children, function (c) {
      if (c.querySelector('.t-was')) c.classList.add('t-enter--kept');   // same place, later (MO-19): the room never left, so it does not fade in
      else if (c.matches('.sf-scene-area, [data-subtitles]') || c.querySelector('.sf-scene-area, [data-subtitles]')) c.classList.add('sf-enter--still'); });
    main.classList.add(slow ? 'sf-main--enter-slow' : 'sf-main--enter');
    function done(e) {
      if (e && e.target.parentNode !== main) return;   // a fade inside a block is the block's own
      main.removeEventListener('animationend', done); if (my !== entering) return;
      main.classList.remove('sf-main--enter', 'sf-main--enter-slow'); Array.prototype.forEach.call(main.querySelectorAll('.sf-enter--still, .t-enter--kept'), function (c) { c.classList.remove('sf-enter--still', 't-enter--kept'); });
    }
    main.addEventListener('animationend', done); setTimeout(done, 1000);
  }
  function setMain(cls, html) { main.className = 'sf-main' + (cls ? ' ' + cls : ''); main.style.removeProperty('--t-veil-h'); document.documentElement.classList.remove('t-veil-on'); main.innerHTML = html; }   // the start gate's veil never outlives it

  /* ---------- start gate (also unlocks audio: browsers only play sound after a click) ---------- */
  /* Board "Start gate" (approved 7 Dec 2026, direction A; SH-01, SH-07, SH-37, MO-09). The gate is a card on a veil over the screen the press
     opens: on a first visit (and a return whose place is course home, and a review visit) course home itself, drawn at its end, still, out of
     reach and silent, Erica sharp and the rest soft; on a return to a chapter, that chapter's opening picture. The press lifts the card away
     and clears the veil onto course home (one motion: home was there all along), or goes straight to the place. Nothing on the gate loops, so
     it has no pause button (G2); the card has no eyebrow, the header says it (G3). A first visit's button opens the course, so it says so, and
     course home's own Start course comes next (G7, decided by DxT 8 Dec 2026). Board "Welcome back on a phone" (2 Dec 2026): a return visit
     says where the place is, under "Welcome back" and on the button. */
  function gate() {
    var at = S().c, resume = restored && at > -1, place = resume ? chapterOf(Math.min(at, S().m, screens().length - 1)) : null;
    /* Review or browse mode (LMS-23): on a return to a screen the notice row says the visit is not recorded; course home says it in its
       hero instead (home()), so the row never lengthens it (it made the main button fall below a 1280 × 720 window; the user, 9 Dec 2026) */
    if (SF.scorm.viewOnly && !SF.scorm.orphan && !SF.scorm.refused) { if (resume) SF.chrome.notice('review'); else SF.chrome.infoGone(); }
    /* the clock line: the whole course on a first visit and on a review visit (nothing is left to do there); on a return visit the minutes left
       from the furthest chapter reached (a place kept in an earlier chapter is a revisit, not work still to do), never more than the whole course
       (the chapters' estimates add up to a minute or so more), and none once only the takeaways or the closing screen are left. DxT wording, 3 Dec 2026. */
    var back = restored && !SF.scorm.viewOnly, left = back ? Math.min(COURSE.minutes, minutesLeft(chapterOf(S().m))) : COURSE.minutes;
    var time = !left ? '' : 'About ' + left + (left === 1 ? ' minute' : ' minutes') + (back ? ' left. ' : '. ');
    var row = function (icon, text) { return '<li class="t-gate__row"><span class="t-gate__ic" aria-hidden="true">' + ic(icon) + '</span><span>' + text + '</span></li>'; };
    var card = '<div class="t-veil"><section class="sf-panel sf-start t-gate__card">' +
      '<h1 id="gate-t" class="sf-title t-gate__row">' + (restored ? 'Welcome back' : 'Before you start') + '</h1>' + (place !== null ? '<p class="sf-lead t-gate__place t-gate__row">We’ve kept your place in ' + label(place) + '.</p>' : '') +
      '<ul class="sf-start__list t-gate__list">' +
      row('volume-2', 'Turn your sound on, or use subtitles. Background music can be switched off in Help.') +
      row('clock', time + (SF.scorm.viewOnly ? 'This is a review visit: nothing is recorded.' : SF.scorm.unrecorded ? 'Nothing from this visit is recorded.' : 'Your progress is saved as you go.')) +
      row('check', 'Pass mark for the final assessment: ' + Math.round(SF.scorm.passMark * 100) + '%.') + '</ul>' +
      '<button type="button" class="sf-btn sf-btn--primary sf-btn--lg t-gate__row" id="gate-go">' + (place !== null ? 'Resume ' + resumeName(place) : restored ? 'Resume course' : 'Open the course') + ' ' + ic('arrow-right', 'sf-icon sf-icon--btn') + '</button></section></div>';
    /* The backdrop: a return to a chapter over its opening picture (G4); otherwise course home, drawn under the veil and woken by the press. */
    var ch = typeof place === 'number' ? COURSE.chapters[place - 1] : null, wake = null;
    if (resume && ch && ch.img) setMain('', '<div class="t-gate__place-pic">' + SF.img(ch.img, ch.crop) + (ch.who ? '<img class="t-gate__who" src="' + SF.asset(ch.who) + '" alt="">' : '') + '</div>');
    else wake = home({ veil: true });
    S().c = at;   // course home, drawn, would claim the place: the gate's Resume still needs it
    cur = -2; SF.audio.stop(); SF.music.screen(null); theme(false);
    SF.chrome.setHeader('home', { leave: false }); SF.chrome.setFooter('none');
    var under = main.firstElementChild; under.setAttribute('inert', ''); under.setAttribute('aria-hidden', 'true');
    main.classList.add('t-veiled'); document.documentElement.classList.add('t-veil-on'); if (wake) main.classList.add('t-veil-home');   // course home drawn at its end: its arrival is held off under the veil
    main.insertAdjacentHTML('afterbegin', card);   // first in the screen: its heading is the one #main h1 a screen reader meets, and the one focus goes to
    SF.motion.index(main.querySelector('.t-gate__card'), '.t-gate__row');
    /* The veil fills the stage's own room under the header and any notice row (one that arrives later included): the stage's least height
       (the window's, or the stage's own on a larger window, where it stays centred) less what stands above the main area. */
    var stage = document.getElementById('stage'), hero = wake && main.querySelector('.sf-hero');
    /* WebKit keeps the hero's min-height (100%) resolved against the main area's height at its first layout, and does not resolve it again
       when that height changes (under the veil, or when the veil goes): course home would stay that tall. Resolving it once more puts it
       right (Chromium and Firefox do this themselves). */
    var settle = function () { if (hero) { hero.style.minHeight = '0'; void hero.offsetHeight; hero.style.removeProperty('min-height'); } };
    var fit = function () {
      if (!main.classList.contains('t-veiled')) { if (watch) watch.disconnect(); window.removeEventListener('resize', fit); return; }
      var room = parseFloat(getComputedStyle(stage).minHeight) || window.innerHeight;
      main.style.setProperty('--t-veil-h', Math.floor(room - (main.getBoundingClientRect().top - stage.getBoundingClientRect().top)) + 'px');
      settle();
    };
    var watch = window.ResizeObserver ? new ResizeObserver(fit) : null;
    fit(); window.addEventListener('resize', fit); if (watch) { watch.observe(document.getElementById('hdr')); watch.observe(document.getElementById('notice')); }
    function unveil(woken) {
      var v = main.querySelector('.t-veil'); if (v) v.remove();
      main.classList.remove('t-veiled', 't-veiled--open', 't-veiled--leaving', 't-veil-home'); main.style.removeProperty('--t-veil-h'); document.documentElement.classList.remove('t-veil-on'); if (watch) watch.disconnect(); window.removeEventListener('resize', fit);
      under.removeAttribute('inert'); under.removeAttribute('aria-hidden');
      settle();   // the main area is its own height again
      /* course home's arrival, held off under the veil, starts again as the class goes: end it in the same frame, so nothing replays and later
         cues (Start's glow, Erica's clip) run as on any visit */
      if (under.getAnimations) under.getAnimations({ subtree: true }).forEach(function (an) { try { an.finish(); } catch (e) { /* an endless one cannot finish: none on course home */ } });
      if (woken) { SF.chrome.setHeader('home'); wake(); }
    }
    /* The pictures and clips of the screen the press leads to are loaded ahead from here, before the press (nothing plays: AU-14): the kept place, or
       course home's next screen (Chapter 1's first on a first visit). What the gate itself shows goes first; the rest of the course follows
       the press (LMS-24). */
    /* where the press leads to course home, Erica's clip there first: it has 0.5 s to show a frame, so from a slow host it never played on a
       first visit (user, 8 Dec 2026) */
    var homeClip = !resume && COURSE.home && COURSE.home.clip && SF.motion.overStill() ? [COURSE.home.clip.src] : null;
    SF.preload.start(resume ? Math.min(at, S().m, screens().length - 1) : Math.min(S().m, screens().length - 1), true, homeClip);
    var pressed = false;
    document.getElementById('gate-go').addEventListener('click', function () {
      if (pressed) return; pressed = true;   // a double press opens the course once
      SF.music.unlock(); SF.audio.unlock();   // the first gesture: sound may start from here on (AU-14), the voice's element too
      if (SF.sound) try { SF.sound.unlock(); } catch (e) { /* never stops the course opening */ }   // the feedback sounds' context (AU-32)
      var to = Math.min(at, S().m, screens().length - 1), moving = SF.motion.on();
      if (resume) {   // the card lifts away, then the screen transition into the place, as on any screen
        if (!moving) { unveil(false); go(to); opened = true; return; }
        main.classList.add('t-veiled--leaving');
        return setTimeout(function () { unveil(false); go(to); opened = true; }, SF.motion.ms('--sf-dur-fast'));
      }
      opened = true;   // course home, drawn under the veil, is the screen the press opens
      if (!moving) return unveil(true);
      main.classList.add('t-veiled--open');   // the card goes, then the veil and the blur clear (course.css); course home wakes when they have
      setTimeout(function () { if (main.classList.contains('t-veiled--open')) unveil(true); }, SF.motion.ms('--sf-dur-base') + SF.motion.ms('--sf-dur-slow'));
    });
    focusMain();
  }

  /* ---------- course home ---------- */
  /* The colleagues beside Erica on course home: the other people of the Chapter 1 choice (their pictures and names), so home and Chapter 1 always show the same people. */
  function cast() {
    var who = (((COURSE.built || {})[1] || []).filter(function (sc) { return sc.people; })[0] || { people: [] }).people.slice(1);
    if (!who.length) return '';
    return '<div class="sf-hero__cast"><span aria-hidden="true">' + who.map(function (p) { return '<span class="sf-avatar sf-avatar--pic">' + (p.pic ? SF.img(p.pic) : h(p.name.charAt(0))) + '</span>'; }).join('') + '</span>' +
      '<span>Erica and ' + who.length + ' colleagues</span></div>';
  }
  /* home() draws course home and wakes it (its clip, the welcome, the save, focus). home({ veil: true }) only draws it, still and silent, and
     returns its wake() for the start gate, which shows it under its veil and wakes it with the press (SH-37). */
  function home(o) {
    var veil = !!(o && o.veil);
    if (opened && cur !== -1) SF.chrome.infoGone();   // the learner goes on from the screen the start gate opened (LMS-23)
    cur = -1; S().c = -1; override = null; pager = null; taps = []; SF.audio.stop(); SF.music.screen(null); theme(false);
    SF.chrome.setHeader('home'); SF.chrome.setFooter('none');
    var m = S().m, n = COURSE.chapters.length, done = chaptersDone(), started = m > 0, all = m >= screens().length, hm = COURSE.home;
    var complete = all && S().s[2] === 1;   // every screen seen and the assessment passed: the hero says so and offers the course again from Chapter 1
    /* HomeResult (SH-36; board "Review answers and course home after a fail", R5, 7 Dec 2026): an attempt scored and not passed, no retake under
       way. The result leads: no eyebrow, no faces, the headline still; where the welcome was, the result's own words and a small ScoreDial;
       Retake assessment is the main button (on a phone in the bar at the window's foot), then Review answers and Start over. */
    var fail = complete ? null : failedAttempt(), AQ = SF.assessment.questions(), mark = Math.round(SF.scorm.passMark * 100);
    function hres() {
      var r = 26, c = 2 * Math.PI * r, at = c * (1 - fail / 100), notch = mark / 100 * 360 - 90;
      return '<div class="t-hres"><div class="t-hres__dial" aria-hidden="true" style="--c:' + c.toFixed(1) + ';--at:' + at.toFixed(1) + '"><svg viewBox="0 0 64 64"><circle class="t-dial__track" cx="32" cy="32" r="' + r + '"/><circle class="t-dial__arc" cx="32" cy="32" r="' + r + '" transform="rotate(-90 32 32)"/>' +
        '<g transform="rotate(' + notch + ' 32 32)"><line class="t-dial__notch" x1="' + (32 + r - 5) + '" y1="32" x2="' + (32 + r + 5) + '" y2="32"/></g></svg><span>' + fail + '%</span></div>' +
        '<div class="t-hres__text"><p class="t-hres__eyebrow">Final Assessment</p><h2 class="t-hres__h">Not this time.<span class="sf-visually-hidden"> You have not passed yet.</span></h2>' +
        '<p class="t-hres__s">' + Math.round(fail * AQ.length / 100) + ' of ' + AQ.length + ' correct · pass mark ' + mark + '%</p><p class="t-hres__n">You can retake the assessment.</p></div></div>';
    }
    var actions = fail !== null ? '<button type="button" class="sf-btn sf-btn--primary sf-btn--lg" id="home-go"' + (SF.scorm.viewOnly ? ' aria-describedby="home-review-note"' : '') + '>Retake assessment ' + ic('arrow-right', 'sf-icon sf-icon--btn') + '</button>' +
        '<button type="button" class="sf-btn sf-btn--text" id="home-review">' + ic('list-checks', 'sf-icon sf-icon--btn') + ' Review answers</button>' +
        '<button type="button" class="sf-btn sf-btn--text" id="home-reset">' + ic('rotate-ccw', 'sf-icon sf-icon--btn') + ' Start over</button>' : complete ? '<button type="button" class="sf-btn sf-btn--primary sf-btn--lg" id="home-go"' + (SF.scorm.viewOnly ? ' aria-describedby="home-review-note"' : '') + '>' + h(hm.review) + ' ' + ic('arrow-right', 'sf-icon sf-icon--btn') + '</button>' :
      all ? '' : '<button type="button" class="sf-btn sf-btn--primary sf-btn--lg" id="home-go"' + (SF.scorm.viewOnly ? ' aria-describedby="home-review-note"' : '') + '>' + (started ? 'Resume ' + resumeName(chapterOf(m)) : 'Start course') + ' ' + ic('arrow-right', 'sf-icon sf-icon--btn') + '</button>' +
      (started && !S().s[2] ? '<button type="button" class="sf-btn sf-btn--text" id="home-reset">' + ic('rotate-ccw', 'sf-icon sf-icon--btn') + ' Start over</button>' : '');   // not after a pass: the recorded result must not be replaced
    setMain('',
      '<div class="sf-split sf-split--hero"><section class="sf-panel sf-panel--hero sf-hero">' + SF.WAVE +
      '<img class="sf-hero__character" src="' + SF.asset(hm.still) + '" alt="Erica, Senior Accounts Officer">' +
      '<div class="sf-hero__content">' + (SF.scorm.viewOnly ? (complete ? '<div class="t-review-top">' : '') + '<span class="sf-eyebrow sf-eyebrow--lg t-review-line" id="home-review-note">' + ic('info', 'sf-icon sf-icon--sm') + '<span>Review visit · nothing is recorded</span></span>' + (complete ? '<span class="sf-badge">' + h(hm.doneBadge) + '</span></div>' : '') : '') + (fail !== null || SF.scorm.viewOnly ? '' : complete ? '<span class="sf-badge">' + h(hm.doneBadge) + '</span>' : '<span class="sf-eyebrow sf-eyebrow--lg">' + n + ' chapters · about ' + COURSE.minutes + ' minutes</span>') +
      '<h1 id="home-t" class="sf-h1">' + (fail !== null ? h(hm.headline) : SF.motion.words(hm.headline, hm.mark)) + '</h1>' +
      (fail !== null ? hres() : '<p class="sf-body">' + h(complete ? hm.done.replace('{score}', Math.round(S().s[0] || 0)) : hm.vo[0].text) + '</p>') +
      (complete || fail !== null ? '' : '<div class="sf-hero__player" role="group" aria-label="The welcome, read by the Narrator">' +   // the PlayerBar's own controls; no Subtitles: the words are on the screen
        '<button type="button" class="sf-icon-btn" aria-label="Replay" data-act="replay">' + ic('rotate-ccw') + '</button>' +
        '<button type="button" class="sf-icon-btn" aria-label="Pause" data-act="pause">' + ic('pause') + '</button>' +
        '<button type="button" class="sf-icon-btn" aria-label="Mute" aria-pressed="' + SF.state.muted + '" data-tip="' + (SF.state.muted ? 'Unmute' : 'Mute') + '" data-act="mute">' + ic(SF.state.muted ? 'volume-x' : 'volume-2') + '</button></div>') + '</div>' +
      (fail !== null ? '' : cast()) +
      '<div class="sf-hero__actions">' + actions + '</div></section>' +
      '<section aria-label="Chapters" class="sf-home-list"><div class="sf-progress"><div class="sf-progress__label"><b>Your progress</b><span>' + done + ' of ' + n + ' chapters</span></div>' +
      '<div class="sf-progress__track" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + done + '"><div class="sf-progress__fill" style="width:' + (done / n * 100) + '%"></div></div></div>' +
      SF.chrome.chapterList() + '</section></div>');
    var b = document.getElementById('home-go'); if (b) b.addEventListener('click', function () { if (fail !== null) retake(); else go(complete ? 0 : Math.min(S().m, screens().length - 1)); });
    var rv = document.getElementById('home-review'); if (rv) rv.addEventListener('click', function () { go(screens().indexOf(resultScreen()), { view: 'review' }); });
    var r = document.getElementById('home-reset'); if (r) r.addEventListener('click', function () { SF.chrome.openStartOver(); });
    SF.chrome.wireChapters(main);
    /* Motion (MO-03 to MO-05): the faces and the chapter rows arrive in turn, and Erica's clip plays once over her still. */
    SF.motion.index(main.querySelector('.sf-hero__cast'), '.sf-avatar');
    SF.motion.index(main.querySelector('.sf-home-list'), '.sf-progress, .sf-chapter');
    var still = main.querySelector('img.sf-hero__character');
    function clip() { if (hm.clip && still.isConnected) SF.motion.clip(still, { src: hm.clip.src, ratio: hm.clip.ratio, scale: hm.clip.scale, lift: hm.clip.lift, delay: 0, cutoff: 500, seen: veil }); }   // plays as soon as it has a frame, rising with the screen (3 Dec 2026); by 0.5 s at the latest, so 0.5 + 4.5 s ends by 5 s (MO-01)
    /* On a phone Start is drawn in a bar at the window's foot (course.css, LY-07). The bar, the room under the page and the scroll padding take
       its height from Start's, so a label the learner's own text size wraps onto a third line never stands above the bar. */
    var start = document.getElementById('home-go'), doc = document.documentElement;   // not 'go': that is this file's go()
    doc.style.removeProperty('--sf-home-bar');
    if (start && window.ResizeObserver) {
      var sized = new ResizeObserver(function () {
        if (!start.isConnected) { sized.disconnect(); doc.style.removeProperty('--sf-home-bar'); return; }   // course home has gone
        doc.style.setProperty('--sf-home-bar', Math.max(73, start.offsetHeight + 21) + 'px');   // 12 px under Start and 9 px over it, as at its usual 52 px
      });
      sized.observe(start);
    }
    /* The welcome (C0-01, AU-26): on the first visit after the start gate it plays once; after that it waits for Play. Course home shows its words in
       full, so it has no subtitle bar (sf-main--worded). When the welcome played through on that first visit, Start glows twice (MO-04); a
       return visit, where the welcome waits for Play, has no glow. */
    if (fail !== null) main.classList.add('sf-main--failed');
    if (!complete && fail === null) main.classList.add('sf-main--worded');
    part = 'home';
    function wake() {
      cur = -1; S().c = -1; clip();
      if (!complete && fail === null) {
        if (!S().w && m === 0) { S().w = 1; SF.audio.play(hm.vo, { onEnd: function () { if (cur === -1) SF.motion.cue(document.getElementById('home-go'), 'is-glowing', true); } }); } else SF.audio.ready(hm.vo);
      }
      SF.state.save(); focusMain();
      SF.preload.from(Math.min(m, screens().length - 1));   // the pictures still to fetch, in order from the learner's furthest screen (LMS-24)
    }
    if (veil) return wake;
    enter(true); wake();
  }

  /* ---------- a screen ---------- */
  function go(i, o) {
    opening = (o && o.view) || null;   // a view of the screen to open (course home's Review answers: the result's review), read once as ctx.view
    moved = Date.now() + (HOLD ? 400 : 0);   // a double click on Next or Back moves one screen only
    if (i < 0) return home();
    if (i > S().m || i >= screens().length) return;
    if (opened && i !== cur) SF.chrome.infoGone();   // the learner goes on from the screen the start gate opened (LMS-23)
    var from = screens()[cur], kept = Math.abs(i - cur) === 1 && samePlace(from, screens()[i]) ? SF.motion.keep(main) : null;   // MO-19
    SF.audio.stop();
    cur = i; S().c = i; override = null; pager = null; holdUntil = 0; SF.chrome.announce('');   // nothing from the last screen is left to be read out on this one
    var sc = screens()[i], tpl = SF.templates[sc.template] || { layout: 'story' }, seen = i < S().m; theme(sc.theme === 'dark'); SF.music.screen(sc);   // an unknown template: reported, and the screen is its title (below)
    firstVisit = !seen; visit++;   // a first visit lights Next when it is the way on (MO-22); visit: a lighting that was waiting belongs to this visit only
    report(sc);
    var ch = typeof sc.chapter === 'number' ? COURSE.chapters[sc.chapter - 1] : null, sec = section(sc.chapter);
    var eyebrow = ch ? 'Chapter&nbsp;' + ch.n + '&nbsp;of&nbsp;' + COURSE.chapters.length : h((sec && sec.eyebrow) || COURSE.title);
    var title = sc.headerTitle || (ch ? ch.title : sc.title);
    var layout = tpl.layout || 'story';
    SF.chrome.setHeader(layout === 'page' ? 'page' : 'story', { eyebrow: eyebrow, title: title });
    if (tpl.footer === false) SF.chrome.setFooter('none');   // the screen carries its own buttons (result)
    else SF.chrome.setFooter(layout === 'page' ? 'page' : 'story', { nextLabel: sc.nextLabel, back: sc.back });
    taps = [];   // the last screen's presses (ctx.click)
    main.className = 'sf-main' + (tpl.mainClass ? ' ' + tpl.mainClass : '');
    var mode = sc.unlockNext || (sc.vo && sc.vo.length ? 'audio' : 'auto');
    var ctx = {
      main: main, screen: sc, index: i, seen: seen,
      done: function (quiet) { complete(i, quiet); },
      /* Lend the footer's main button to the screen (e.g. "Check answer"): primary(label, enabled, handler). primary(null) gives it back to Next. */
      primary: function (label, enabled, fn) {
        if (i !== cur) return;
        /* The same button turns from the screen's action back into Next. A double click or a held Enter must not carry straight on to the next screen. */
        if (!label && override) holdUntil = Date.now() + HOLD;
        override = label ? fn : null; SF.chrome.setNextLabel(label || sc.nextLabel || 'Next');
        if (label) SF.chrome.lightNext(false);   // the button lent to the screen's own action is not Next: not lit
        if (label) SF.chrome.setNext(!!enabled, null);
      },
      status: function (t) { SF.chrome.setNext(i < S().m, t); },
      quiet: function () { return Date.now() < moved; },   // the double-click hold after a move (a screen, or a pager's step) is still running: a screen's own buttons wait it out
      /* A view of a hub screen that steps through items (CaseReview, T06) lends itself the page footer: pager({ lead: {label, fn}, back: fn,
         next: {label, icon, fn}, to: fn }). lead is a text button at the footer's start; back and next are the footer's own Back and main
         button; to(n) answers a header button with data-act="to" data-to="n". pager(null) takes the footer away again. */
      pager: function (o) {
        if (i !== cur) return;
        pager = o || null;
        if (!o) { SF.chrome.setFooter('none'); return; }
        SF.chrome.setFooter('page', { pager: true, lead: o.lead && o.lead.label, back: o.back ? undefined : false, nextLabel: (o.next || {}).label, nextIcon: (o.next || {}).icon });
        SF.chrome.setNext(true, '');
      },
      get answer() { return S().a[sc.id]; }, set answer(v) { S().a[sc.id] = v; SF.state.save(); },
      answerOf: function (id) { return S().a[id]; },   // read only: another screen's saved answer (a scene showing the results of an inbox, T03)
      /* follow(at, reset): the hooks for a screen whose parts arrive with the narration's words. at(i, f) draws what is due at fraction f of
         line i (0 at each line's start). Replay plays the first line again after a line has started: reset() then puts the parts back to their
         start, so they arrive with their words again (AU-04). A later visit draws its end itself before it returns these, and it stays at its
         end while the lines play; only Replay lets them draw again. */
      follow: function (at, reset) {
        var went = false, held = seen;
        return {
          onLine: function (l, k) { if (k === 0 && went) { if (reset) reset(); held = false; } went = true; if (!held) at(k, 0); },
          onProgress: function (l, k, f) { if (!held) at(k, f); }
        };
      },
      say: function (lines, onEnd, hooks) { hooks = hooks || {}; SF.audio.play(lines, { onEnd: onEnd, onLine: hooks.onLine, onProgress: hooks.onProgress }); SF.chrome.syncPause(); },
      /* Listen, then act: the one way a screen waits for the Narrator. The first time, the screen is `listening` until the lines end: the
         footer says why (`wait`), and `after(false)` runs at the end. On a screen the learner has completed nothing waits: the lines
         still play and `after(true)` runs at once (true = quiet: "You can continue." is not announced). `o.before` draws the waiting
         state; o.onLine and o.onProgress follow the lines. */
      listening: false,
      listen: function (lines, wait, after, o) {
        o = o || {}; var must = !seen; ctx.listening = must; if (o.before) o.before(); if (must) ctx.status(wait);
        ctx.say(lines, must ? function () { ctx.listening = false; after(false); } : null, o);
        if (!must) after(true);
      },
      /* The shell, for a template: a template never reaches into the header, the footer, the saved progress or the engine itself
         (spec/technical.md, ST-01). header(kind, o) as SF.chrome.setHeader; next(open, text) opens or locks Next with the footer's words. */
      header: function (kind, o) { SF.chrome.setHeader(kind, o); },
      next: function (open, text) { SF.chrome.setNext(open, text); },
      /* the header's slot and the footer's tool, lent to this screen (chrome.js slot(), tool()): each returns its node, or null once the screen has gone */
      slot: function (html) { return i === cur ? SF.chrome.slot(html) : null; },
      tool: function (html) { return i === cur ? SF.chrome.tool(html) : null; },
      /* The chrome a screen talks to while it runs (chrome.js). Each looks SF.chrome up at the moment of the call, as the templates did, and
         none is tied to the screen being current: a template's own timers that run on after a move behave as before.
         announce(t): the course's one live region. subtitle(line): the subtitle bar shows a line, or none (null). show(first, last, o) brings
         what arrived into view; clear(el) says whether el is wholly in view already; room() is the room between the header and the footer;
         subRoom(lines) keeps the subtitle's room under a picture (LY-23); barFocus() says whether keyboard focus is on a header or footer control
         that scrolls with the page; syncPause() sets Replay and Pause for what plays now. control(sel): a control this screen lent itself in
         the header or the footer (ctx.header's right, ctx.pager's buttons), found by one selector; null when there is none. */
      announce: function (t) { SF.chrome.announce(t); },
      subtitle: function (line) { SF.chrome.subtitle(line); },
      show: function (first, last, o) { SF.chrome.show(first, last, o); },
      clear: function (el) { return SF.chrome.clear(el); },
      room: function () { return SF.chrome.room(); },
      subRoom: function (lines) { SF.chrome.subRoom(lines); },
      barFocus: function () { return SF.chrome.barFocus(); },
      syncPause: function () { SF.chrome.syncPause(); },
      control: function (sel) { return document.querySelector('#hdr ' + sel) || document.querySelector('#ftr ' + sel); },
      /* The narration (audio.js): stop() ends it and its subtitle; heard(line) says whether a line will be heard (AU-30); playing: lines are playing now. */
      audio: { stop: function () { SF.audio.stop(); }, heard: function (line) { return SF.audio.heard(line); }, get playing() { return SF.audio.playing; } },
      phone: function () { return PHONE.matches; },   // the window is a phone's width now (max-width 767px, the stylesheet's phone)
      held: function () { return SF.motion.held; },   // Pause holds the screen now (motion.js hold(); the class sf-held is set with it)
      screenOf: function (id) { return screens().filter(function (s) { return s.id === id; })[0]; },   // read only: another screen's data, by its id (undefined: none)
      /* click(root, fn): fn(e) runs for a press inside root while this screen is on (SH-41). Use it for a group of controls, instead of a
         listener on the group itself. */
      click: function (root, fn) { if (i === cur && root) taps.push({ root: root, fn: fn }); },
      /* focusNext(pressed): a pressed control is now disabled: keep keyboard focus on the way on. Focus leaves the control, so its new state
         ("pressed, your vote, …") would never be heard: the words it now reads are announced after Next's own (SH-45; NVDA, 9 Dec 2026). */
      focusNext: function (pressed) {
        var b = document.querySelector('#ftr [data-act="next"]'); if (!b) return;
        b.focus({ preventScroll: true });   // the footer stays on the window: the page does not move
        var said = pressed ? SF.readable(pressed) : ''; if (said) SF.chrome.announce(/[.!?]$/.test(said) ? said : said + '.', true);
        /* marked for SF.chrome.keyedNext until focus leaves Next: in a very short window the feedback's show() then brings Next into view with
           it (LY-12), in one move, so the focus is seen (WCAG 2.4.7) */
        b._answered = true; b.addEventListener('blur', function off() { b._answered = false; b.removeEventListener('blur', off); });
      },
      stickyHeader: function () { return getComputedStyle(document.getElementById('hdr')).position === 'sticky'; },
      isCurrent: function () { return cur === i; },
      forward: function () { SF.engine.next(); },   // as Next
      finish: function () { if (cur === i && Date.now() >= moved) SF.engine.finish(); },   // Finish on the closing screen (T16, FN-03); not the second click of a double click on the screen before (open at once on a later visit)
      save: function () { SF.state.save(); },
      /* The Final Assessment's progress (T06). result: [best score %, attempts, passed 1 or 0], read only. */
      get result() { return S().s.slice(); },
      view: opening,   // the view go() was asked to open (null: the screen's own first view)
      /* record(pct, passed): the attempt's score goes to the LMS and is kept with the best so far; if the LMS does not take it, nothing is kept,
         the learner is told, and opening the screen again sends it. Returns whether it was taken. */
      record: function (pct, passed) {
        var before = S().s.slice();
        S().s = [Math.max(before[0] || 0, pct), (before[1] || 0) + 1, passed ? 1 : 0];
        var sent = SF.scorm.setResult(pct, passed);
        if (sent === 'kept') {   // the LMS already holds a completion: this attempt counts none and is not a failed save (LMS-10); a pass is still a pass here
          S().s = passed ? [Math.max(before[0] || 0, pct), before[1] || 0, 1] : before; S().a[sc.id] = String(pct); return true; }
        if (sent) { S().a[sc.id] = String(pct); return true; }
        S().s = before; SF.chrome.notice('save'); return false;
      },
      lockAfter: function () { S().m = Math.min(S().m, i); },   // nothing after this screen is open
      reopen: function (at) { delete S().a[sc.id]; S().m = Math.min(S().m, at); setTimeout(function () { go(at); }, 0); },   // a question is not answered yet: go and answer it
      retake: function () { retake(); }   // every answer cleared and progress back at the first question, so the assessment cannot be skipped from home
    };
    /* Before render: a template may finish the screen or set the status text while it draws. */
    SF.chrome.setNext(seen, seen ? '' : mode === 'audio' ? (sc.wait || 'Listen, then continue.') : mode === 'answered' ? (sc.wait || '') : '');
    var stop = problems(sc).filter(function (p) { return p.stop; });
    if (stop.length) {   /* the screen cannot be shown from this data: its title and an open Next; a half-built or a locked screen would be worse */
      part = sc.chapter; report(sc); main.innerHTML = '<h1 class="sf-h2">' + h(sc.title || title) + '</h1>'; complete(i, true); SF.chrome.syncPause(); SF.state.save(); focusMain(); return;
    }
    var hooks = tpl.render(sc, ctx);   // a template may return { onLine, onProgress } to follow the voice-over
    if (kept) kept.into(main);
    if (sc.vo && sc.vo.length && !tpl.ownAudio) ctx.say(sc.vo, function () { if (mode === 'audio') complete(i, seen); }, hooks);   // on a later visit Next was open all along: nothing to announce
    /* open from the start (a chapter's opening, the assessment's): Next is lit once the screen's own motion is still (the template's settle, ms) */
    if (mode === 'auto') { complete(i, true, SF.motion && SF.motion.on() && !CALM ? tpl.settle || 0 : 0); if (sc.status) SF.chrome.setNext(true, sc.status); }
    SF.chrome.syncPause();   // a screen with no narration: Replay and Pause are unavailable
    var slow = String(sc.chapter) !== String(part); part = sc.chapter; enter(slow);
    SF.state.save(); focusMain();
    moved = Math.max(moved, Date.now() + (HOLD ? 400 : 0)); drawn = performance.now();   // counted again from the drawn screen: a second click that waited in the queue while it drew still moves nothing (SH-25)
    SF.preload.from(i);   // the pictures still to fetch, in order from this screen, after this screen's own (LMS-24)
  }
  /* Two screens in the same place, one after the other (MO-19): the room stays and only what changed dissolves (SF.motion.keep). Both of
     one template, and that template says whether they are the same place (its samePlace(a, b): the scene's, T03). */
  function samePlace(a, b) {
    var tpl = a && b && a.template === b.template && SF.templates[a.template];
    return !!(tpl && tpl.samePlace && tpl.samePlace(a, b));
  }
  function complete(i, quiet, after) {
    if (i !== cur) return;
    if (S().m < i + 1) S().m = i + 1;
    /* the first time Next opens here (not a later visit, not after Check answer): screen readers hear it, and the footer says it (SH-04) */
    SF.chrome.setNext(true, quiet ? '' : COURSE.ready || '');
    if (!quiet) SF.chrome.announce('You can continue.');
    /* on a first visit Next is lit, after Check answer too (its status is the question's); `after` ms later on a screen still moving (MO-22) */
    if (firstVisit) { var v = visit; if (after) setTimeout(function () { if (v === visit && i === cur) SF.chrome.lightNext(true); }, after); else SF.chrome.lightNext(true); }
    SF.state.save();
  }
  /* ---------- the course data is checked when the course loads ----------
     Each template says what it needs from a screen: check(sc, stop, warn). `stop` = the screen cannot be shown; `warn` = it can, but something
     is wrong (a word that is not in its line). Every problem is written to the console with the screen's id, once, at load: a mistake in
     a late chapter is seen at once, not when someone reaches that screen. A screen that cannot be shown is replaced by its title (go()). */
  var told = {};
  /* The longest on-screen text each kind of item may have, in characters (spec LY-21). Every built template is checked by tests/limits.spec.cjs with its
     texts made this long, at the designed sizes and the smallest desktop: nothing sticks out, nothing is cut, no sideways scroll, no page scroll on a
     desktop. A longer text still shows, but the course data check warns, so it is caught before it reaches a screen nobody has checked. */
  var LIMITS = { 'chapter title': 45, 'chapter sentence': 130, 'chapter goal': 80, lesson: 75, trait: 40, 'name tag': 20, 'name tag role': 40, fact: 73, 'speech bubble': 80,
    'request subject': 50, 'request sender': 40, 'request paragraph': 220, 'check step': 80, 'ask step': 60, 'pause step': 30, 'request mark': 70, 'forward line': 40, 'attachment label': 20, statement: 142,
    scenario: 215, question: 60, 'question alone': 130, option: 86, feedback: 201, 'review title': 40, 'side name': 15, 'lead line': 43, 'key words': 28, 'bubble quote': 20, 'why-not line': 80, bridge: 70, 'person name': 15, 'person role': 40,
    'moment label': 20, 'record title': 24, 'record name': 22, 'record label': 14, 'record value': 14, 'calendar month': 16, 'calendar note': 20,
    'note text': 26, 'folder text': 22, 'mail sender': 20, 'mail subject': 32, 'clue label': 32, 'clue line': 110, 'hint place': 24, 'decoy line': 40, 'answer': 12,   // the clue hunt (T09)
    'case heading': 30, 'case point': 52, 'figure': 16, 'figure label': 36, 'case lesson': 116, principle: 60, 'case question': 36, 'teller line': 60, 'case label': 40,   // the case study (T10)
    'vote tag': 14, 'statement chip': 14,   // the vote's tag on the expected answer, the summary's chip label (T11)
    duty: 40, 'independent check': 62, 'review heading': 40, 'review check': 40, 'inbox heading': 30, 'card check': 40,   // Chapter 3's bridge (T13) and key screen (T14)
    'pass sentence': 40, 'opening rule': 70,   // the Final Assessment's opening (T05a)
    'badge years': 12, 'slip row': 30, 'slip state': 18, 'watch point': 45, 'watch label': 12, 'watch count': 26 };   // Chapter 4 (T17): the badge's years, the approval slip's rows and the state on its empty row, the watch note's points, label and count
  /* [kind, text] for every on-screen text of a screen (a field the screen does not have is simply not there). The fields any template may
     have are read here; a template's own fields are read by its texts(sc, add, arr), where add(kind, text) takes a text (a value that is not
     a string is skipped) and arr(v) is v if it is a list, else an empty one. So a new or reworked template says its own texts and needs no
     edit here; only a new kind of text needs its limit in LIMITS above. */
  function texts(sc) {
    var out = [], add = function (k, t) { if (typeof t === 'string') out.push([k, t]); }, arr = function (a) { return Array.isArray(a) ? a : []; };
    arr(sc.vo).forEach(function (l) { if (!l) return; if (l.lesson) add('lesson', l.lesson.text); if (l.bubble) add('speech bubble', l.text); if (l.tag) { add('name tag', l.tag.name); add('name tag role', l.tag.role); } arr(l.tags).forEach(function (t) { if (t) { add('name tag', t.name); add('name tag role', t.role); } }); if (l.fact) add('fact', l.fact.text);
      (!l.traits ? [] : Array.isArray(l.traits) ? l.traits : [l.traits]).forEach(function (g) { arr(g && g.items).forEach(function (t) { add('trait', t && typeof t === 'object' ? t.text : t); }); }); });
    arr(sc.requests).forEach(function (r) { if (!r) return; add('request subject', r.subject); add('request sender', r.from); arr(r.body).forEach(function (b) { add('request paragraph', b); }); add('pause step', r.pause); add('check step', r.check); add('ask step', r.ask); arr(r.marks).forEach(function (q) { add('request mark', q); }); if (r.forward) { add('forward line', r.forward.by); add('forward line', r.forward.text); } if (r.attach) add('attachment label', r.attach.label); });
    add('statement', sc.statement); add('scenario', sc.scenario); add(sc.scenario ? 'question' : 'question alone', sc.question);   // a question under a scenario is short ("What should you do?"); one with no scenario carries the situation itself
    arr(sc.options).forEach(function (o) { add('option', o); }); add('review title', sc.review);
    if (sc.feedback) typeof sc.feedback === 'string' ? add('feedback', sc.feedback) : (add('feedback', sc.feedback.correct), add('feedback', sc.feedback.incorrect));
    arr(sc.sides).forEach(function (x) { if (!x) return; add('side name', x.name); add('lead line', x.lead); (typeof x.words === 'string' ? x.words.split(' · ') : []).forEach(function (w) { add(x.inside ? 'bubble quote' : 'key words', w); }); });   // words said inside the picture are written on it (Chapter 2's bubble): one line each, in its narrow box
    if (sc.fact) add('fact', sc.fact.text);
    if (sc.whyNot && typeof sc.whyNot === 'object') Object.keys(sc.whyNot).forEach(function (k) { add('why-not line', sc.whyNot[k]); }); add('bridge', sc.bridge);
    arr(sc.people).forEach(function (x) { if (!x) return; add('person name', x.name); add('person role', x.role); });
    if (sc.moment) add('moment label', sc.moment.label);   // Chapter 5: the moment marker (SC-12)
    arr(sc.surfaces).forEach(function (x) { if (!x) return;   // words on a picture's surfaces (SC-11): each surface is a fixed design size, so its words have room for these lengths only
      if (x.kind === 'record') { add('record title', x.title); add('record name', x.name); arr(x.rows).forEach(function (r) { if (r) { add('record label', r.label); add('record value', r.value); } }); }
      if (x.kind === 'calendar') { add('calendar month', x.month); if (x.note) add('calendar note', x.note.text); }
      if (x.kind === 'note') add('note text', x.text); if (x.kind === 'folder') add('folder text', x.text);
      if (x.kind === 'mail') arr(x.rows).forEach(function (r) { if (r) { add('mail sender', r.from); add('mail subject', r.subject); } }); });
    arr(sc.clues).forEach(function (c) { if (!c) return; add('clue label', c.label); add('clue line', c.text); add('hint place', c.place); });   // the clue hunt (T09)
    arr(sc.decoys).forEach(function (c) { if (c) add('decoy line', c.text); });
    arr(sc.answers).forEach(function (a) { if (a) { add('answer', a.label); add('feedback', a.feedback); } });
    var tpl = SF.templates[sc.template]; if (tpl && tpl.texts) tpl.texts(sc, add, arr);   // the template's own fields, said by the template
    return out;
  }
  /* LY-22: a picture's crop is 'x% y%'; the older names (`at`, `bgAt`) are reported, so a screen written the old way is not cut in the middle unnoticed */
  function crops(o, warn) {
    (function walk(v, where) {
      if (!v || typeof v !== 'object') return;
      if (Array.isArray(v)) { v.forEach(function (x, k) { walk(x, where + '[' + k + ']'); }); return; }
      if ('crop' in v && !SF.isCrop(v.crop)) warn(where + '.crop must be "x% y%" (LY-22): ' + JSON.stringify(v.crop));
      if ('bgAt' in v || ('at' in v && ('src' in v || 'pic' in v))) warn(where + ': "' + ('bgAt' in v ? 'bgAt' : 'at') + '" is now called "crop" (LY-22)');
      Object.keys(v).forEach(function (k) { if (v[k] && typeof v[k] === 'object') walk(v[k], where + '.' + k); });
    })(o, 'screen');
  }
  /* A language tag (ST-02): a language, then a script and a region if any, e.g. en-GB, th-TH, vi-VN, es-419, zh-Hant-TW. */
  var LANG = /^[a-z]{2,3}(-[A-Z][a-z]{3})?(-([A-Z]{2}|\d{3}))?$/;
  function tooLong(kind, t) { return t.length > LIMITS[kind] ? kind + ' is ' + t.length + ' characters, over the limit of ' + LIMITS[kind] + ' (LY-21): "' + t.slice(0, 40) + '…"' : ''; }
  function problems(sc) {
    var out = [], tpl = SF.templates[sc.template];
    function stop(t) { out.push({ stop: true, text: t }); } function warn(t) { out.push({ stop: false, text: t }); }
    function line(l, where) { if (!l || typeof l.text !== 'string' || !l.text.trim() || (l.silent === true ? 'id' in l : !l.id)) stop(where + ' needs an id and a text (a line with no voice: silent, and no id)'); }
    if (!sc.id) stop('no id');
    if (!tpl) { stop('no template "' + sc.template + '"'); return out; }
    if (typeof sc.chapter === 'number' ? !COURSE.chapters[sc.chapter - 1] : !section(sc.chapter)) stop('chapter ' + sc.chapter + ' is not in the chapter list or the sections');
    if (Array.isArray(sc.vo)) sc.vo.forEach(function (l, k) { line(l, 'line ' + (k + 1)); });
    if (out.some(function (p) { return p.stop; })) return out;   // the lines themselves are wrong: the template's own check would only trip over them
    /* a check reads data that may have any shape: whatever it trips over is itself the finding, never an error that stops the course */
    if (tpl.check) { try { tpl.check(sc, stop, warn, line); } catch (e) { stop('the data has the wrong shape (' + (e && e.message) + ')'); } }
    texts(sc).forEach(function (x) { var m = tooLong(x[0], x[1]); if (m) warn(m); });
    crops(sc, warn);
    return out;
  }
  function report(sc) {
    problems(sc).forEach(function (p) { var m = 'Screen ' + sc.id + ' (' + sc.template + '): ' + p.text; if (!told[m]) { told[m] = 1; console.error(m); } });
  }
  function checkAll() {
    var ids = {}, bad = [];
    screens().forEach(function (sc) { if (sc.id && ids[sc.id]) { var m = 'Screen ' + sc.id + ': this id is used twice'; if (!told[m]) { told[m] = 1; console.error(m); } bad.push({ id: sc.id, stop: false, text: 'this id is used twice' }); } ids[sc.id] = 1;
      report(sc);
      problems(sc).forEach(function (p) { bad.push({ id: sc.id, stop: p.stop, text: p.text }); }); });
    Object.keys(COURSE.timing || {}).forEach(function (id) {   // recorded cue times: the line exists, the phrase is in it, the seconds go up
      var l = null; screens().forEach(function (sc) { JSON.stringify(sc, function (k, v) { if (v && v.id === id && typeof v.text === 'string') l = v; return v; }); });
      var t = COURSE.timing[id], shape = 'each entry is [seconds, words from the line], in the order they are spoken', msg;
      try { msg = !l ? 'no line with this id' : !Array.isArray(t) || t.some(function (p, k) { return !Array.isArray(p) || !(p[0] > 0) || SF.words.startOf(p[1], l.text) <= 0 || (k && p[0] <= t[k - 1][0]) || (k && SF.words.startOf(p[1], l.text) <= SF.words.startOf(t[k - 1][1], l.text)); }) ? shape : ''; } catch (e) { msg = shape; }
      if (msg) { bad.push({ id: id, stop: false, text: 'timing: ' + msg }); if (!told['t' + id]) { told['t' + id] = 1; console.error('Timing ' + id + ': ' + msg); } } });
    COURSE.chapters.forEach(function (c) { crops(c, function (m) { bad.push({ id: 'chapter ' + c.n, stop: false, text: m }); });
      [['chapter title', c.title], ['chapter sentence', c.intro], ['chapter goal', c.goal]].forEach(function (x) { var m = typeof x[1] === 'string' && tooLong(x[0], x[1]);
      if (m) { bad.push({ id: 'chapter ' + c.n, stop: false, text: m }); if (!told['c' + c.n + x[0]]) { told['c' + c.n + x[0]] = 1; console.error('Chapter ' + c.n + ': ' + m); } } }); });
    if (!LANG.test(typeof COURSE.lang === 'string' ? COURSE.lang : '')) {   // ST-02
      var lm = 'lang ' + JSON.stringify(COURSE.lang) + ' is not a language tag such as "en-GB" (ST-02)';
      bad.push({ id: 'course', stop: false, text: lm }); if (!told.lang) { told.lang = 1; console.error('Course: ' + lm); }
    }
    return bad;
  }
  function chaptersDone() { return COURSE.chapters.filter(function (c) { return chapterState(c.n) === 'done'; }).length; }
  /* The goodbye pair (SH-39; CompleteCard, "Light: the goodbye pair", Style guide 2.26.0; board "Goodbye screens", B, decided 9 Dec 2026):
     the light card after Leave course and after Finish in a review visit, on the quiet stage and its still wave. A pause, not a completion:
     a mark on the card's edge (saved, not recorded, review), the course's title, the heading, after a saved Leave where the learner stopped
     and how far, and how to come back. The learning platform's name (COURSE.lms) is said only when the course found one: the Preview, a
     local file and a course opened outside the LMS have none. Inside the platform's frame the window can't close, so the last line sends the
     learner back to it. No buttons (a Close does nothing in a frame, and the platform reopens the course) and no motion.
     kind: 'saved', 'unsaved' (the last save failed: the place may be a little earlier), 'unrecorded' (LMS-19, LMS-21), 'review-left',
     'review-finished' (LMS-23, FN-04). */
  function goodbye(kind) {
    var W = COURSE.bye, lms = !SF.scorm.isMock && COURSE.lms, frame = true, n = COURSE.chapters.length, row = '', body;
    var say = function (t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }); };
    try { frame = window.top !== window; } catch (e) {}
    var T = {
      saved: ['ok', 'check', W.saved], unsaved: ['info', 'info', W.left], unrecorded: ['info', 'info', W.left],
      'review-left': ['info', 'eye', W.reviewLeft], 'review-finished': ['info', 'eye', W.reviewFinished]
    }[kind];
    if (kind === 'saved') {
      /* the place as the start gate will name it on the way back in (gate()): the screen kept, never past the furthest reached */
      var at = S().c, ch = at > -1 ? chapterOf(Math.min(at, S().m, screens().length - 1)) : null, sec = typeof ch === 'number' ? null : section(ch);
      var chap = typeof ch === 'number' ? COURSE.chapters.filter(function (c) { return c.n === ch; })[0] : null;
      if (chap) row = '<span class="t-bye__n" aria-hidden="true">' + ch + '</span><span class="t-bye__at"><small>' + h(W.where) + '</small><span><span class="sf-visually-hidden">' + label(ch) + ': </span>' + h(chap.title) + '</span></span>';
      else if (sec && sec.name) row = '<span class="t-bye__n" aria-hidden="true">' + ic('list-checks', 'sf-icon') + '</span><span class="t-bye__at"><small>' + h(W.where) + '</small><span>' + h(sec.name) + '</span></span>';
      var done = chaptersDone(), complete = S().m >= screens().length && S().s[2] === 1;
      body = complete ? (COURSE.home.done.match(/^.*?\.(\s|$)/) || [''])[0].trim().replace('{score}', S().s[0] || 0)
        : [say(done === n ? W.all : W.count, { done: done, n: n }), lms ? say(W.back, { lms: lms }) : W.backHere];
    } else body = kind === 'unsaved' ? W.unsaved : kind === 'unrecorded' ? W.unrecorded : W.review;
    theme(false);
    setMain('sf-main--center t-main--quiet', SF.WAVE + '<section class="t-bye"><span class="t-bye__mark t-bye__mark--' + T[0] + '" aria-hidden="true">' + ic(T[1], 'sf-icon') + '</span>' +
      '<p class="t-bye__eyebrow">' + h(COURSE.title) + '</p><h1 id="bye-t" class="t-bye__title" aria-describedby="bye-d">' + h(T[2]) + '</h1>' + (row ? '<p class="t-bye__row">' + row + '</p>' : '') +
      '<p class="t-bye__body" id="bye-d">' + (typeof body === 'string' ? h(body) : h(body[0]) + ' <span class="t-bye__then">' + h(body[1]) + '</span>') + '</p><p class="t-bye__close">' + h(frame && lms ? say(W.frame, { lms: lms }) : W.close) + '</p></section>');
    document.title = T[2].replace(/\.$/, '') + ' · ' + COURSE.title;
    focusMain();
    try { if (window.top === window) window.close(); } catch (e) {}
  }

  return {
    boot: function (wasRestored) { main = document.getElementById('main'); document.addEventListener('click', onTap); restored = wasRestored; this.problems = checkAll(); gate(); },
    problems: [], check: checkAll, limits: LIMITS, texts: texts, langTag: LANG,
    go: go, home: home,
    next: function (t) { if (pager && pager.next) { if (!held()) pager.next.fn(); return; } if (override) return override(); if (Date.now() < holdUntil || Date.now() < moved || tooSoon(t)) return; if (cur + 1 < screens().length) go(cur + 1); else home(); },
    back: function (t) { if (pager && pager.back) { if (!held()) pager.back(); return; } if (Date.now() < moved || tooSoon(t)) return; go(cur - 1); },
    lead: function () { if (pager && pager.lead && !held()) pager.lead.fn(); },   // the pager's text button (ctx.pager)
    to: function (n) { if (pager && pager.to && !held()) pager.to(n); },   // a header button data-act="to" (ctx.pager)
    openChapter: function (ch) { var f = first(ch); if (f > -1 && chapterState(ch) !== 'locked') go(chapterState(ch) === 'current' ? Math.max(f, Math.min(S().m, last(ch))) : f); },
    chapterState: chapterState, chaptersDone: chaptersDone, section: section,
    chapterStarted: function (ch) { return S().m > first(ch); },
    failedAttempt: failedAttempt,   // the Chapters list's assessment row (chrome.js) and course home (HomeResult)
    currentChapterLabel: function () { return label(chapterOf(cur < 0 ? S().m : cur)); },
    get current() { return cur; },
    startOver: function () { var p = S().p, s = S().s; SF.state.reset(); S().p = p; S().s = s; SF.state.save(); home(); },   // preferences stay; so does the record of attempts and best score, which the LMS also keeps
    /* Finish on the closing screen (FN-03 to FN-05, LMS-14, LMS-18): the learner is done. The course is marked finished (progress 1), saved,
       and the session ends as every exit does: suspended (with SCORM 2004's exitAll once complete), so the LMS never starts an empty attempt
       over a pass. Where the window stays, the Course complete card (CompleteCard, the dark register) says so, with the learner's name from
       the LMS (never saved by the course), the course, the day and the best score. A review visit sends nothing and says so, as Leave does.
       The session is ended only once the LMS holds the pass and the save went through (FN-03; SCORM review, 7 Dec 2026): a pass the LMS did
       not take at the result is sent again here, and if that or the save fails the closing screen stays, with the save warning, and Finish
       can be pressed again (LMS-06). An LMS that refused the session (LMS-21) records nothing anyway: its warning already says so. */
    finish: function () {
      if (finishing) return; finishing = true;
      var live = !SF.scorm.viewOnly && !SF.scorm.refused && !SF.scorm.ended, was = { f: S().f, c: S().c };   // a session already over (pagehide, a bfcache restore) can take nothing more: Finish then only shows the card
      if (live && S().s[2] !== 1) {   // the pass never reached the LMS (a failed save at the result): send it again from the answers
        var Q = SF.assessment.questions(), pct = Math.round(Q.filter(SF.assessment.isRight).length / Q.length * 100), r = resultScreen();
        if (pct >= Math.round(SF.scorm.passMark * 100) && SF.scorm.setResult(pct, true)) { S().s = [Math.max(S().s[0] || 0, pct), Math.max(S().s[1] || 0, 1), 1]; if (r) S().a[r.id] = String(pct); }
        else { SF.chrome.notice('save'); finishing = false; return; }
      }
      S().f = 1; S().c = -1;   // finished (progress 1); its place is course home, so a reopened course opens there, complete (FN-05)
      if (!SF.state.save() && live) { S().f = was.f; S().c = was.c; finishing = false; return; }   // the save warning is up (app.js retries every 10 s); nothing is ended
      SF.audio.stop(); SF.music.screen(null); SF.scorm.finish(true, true);
      SF.chrome.hideChrome(); SF.chrome.infoGone(); SF.chrome.clearNotice('sound'); SF.chrome.announce('');   // nothing left in the live region to be read after the card ("You can continue." was the closing screen's)
      if (SF.scorm.viewOnly) return goodbye('review-finished');
      else {
        theme(true);
        var name = Array.from(String(SF.scorm.learner || '').trim()); name = name.length > 80 ? name.slice(0, 79).join('').trim() + '…' : name.join('');   // escaped below; capped (by characters, never half of one) so a long name cannot break the card
        var best = S().s[0] || 0, done = (COURSE.home.done.match(/^.*?\.(\s|$)/) || [''])[0].trim().replace('{score}', best);
        var now = new Date(), day = now.toLocaleDateString(document.documentElement.lang || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), iso = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
        setMain('t-main--byeb', '<div class="t-byeb"><section class="t-byeb__card" data-theme="light"><span class="t-byeb__seal" aria-hidden="true">' + SF.icon('badge-check', 'sf-icon') + '</span>' +
          '<h1 id="bye-t" class="t-byeb__badge">' + h(COURSE.home.doneBadge) + '</h1><p class="t-byeb__name">' + h(name || COURSE.title) + '</p>' +
          '<p class="t-byeb__course">' + (name ? '<b>' + h(COURSE.title) + '</b>' : '') + '<span>' + h(COURSE.org) + '</span><time class="t-byeb__day" datetime="' + iso + '">' + h(day) + '</time></p>' +
          '<p class="t-byeb__done">' + h(done) + '</p><p class="t-byeb__close">You can close this window.</p></section></div>');
      }
      focusMain();
      try { if (window.top === window) window.close(); } catch (e) {}
    },
    /* Leave course (SH-15): the place is saved and the session suspended, then the goodbye card says which of the cases this was. A save that
       failed says so rather than "saved" (the last good save is what the LMS keeps). So does a session already over (a page restored from
       the back-forward cache): the LMS took nothing after pagehide, which sends no place, so it holds the last screen saved before it. */
    leave: function () {
      SF.audio.stop(); SF.music.screen(null); var ok = SF.state.save(); SF.scorm.finish(true);
      var kind = SF.scorm.viewOnly ? 'review-left' : SF.scorm.unrecorded ? 'unrecorded' : ok ? 'saved' : 'unsaved';
      /* a notice about the screen just left has no place on the goodbye screen; nor has the save warning once the card says it ("We'll try
         again" is no longer true: the session is over). The LMS warning (LMS-19, LMS-21) stays. */
      SF.chrome.hideChrome(); SF.chrome.infoGone(); SF.chrome.clearNotice('sound'); if (kind === 'unsaved') SF.chrome.clearNotice('save');
      SF.chrome.announce('');   // nothing left in the live region to be read after the card ("You can continue." was the screen's), as Finish
      goodbye(kind);
    }
  };
})();
