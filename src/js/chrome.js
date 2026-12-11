/* The parts around every screen: header, footer (player), Chapters menu, Help, Leave course, notices, subtitles.
   Markup follows the Style guide components (CourseHeader, PlayerBar, ChaptersMenu, HelpDialog, Dialog, Notice, SubtitleBar). */
window.SF = window.SF || {};
SF.h = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
/* Icon stroke widths follow the Style guide Icons rule: 2.2, check and x 2.6, search 2.4. */
/* The tick or the cross in a small disc (Style guide: Mark): the one sign for "correct" and "not correct" wherever a template adds it to
   something that is not itself a feedback panel. `words` are read out by a screen reader after the thing the mark sits on. */
SF.mark = function (state, words) {
  return '<span class="sf-mark sf-mark--' + (state === 'correct' ? 'correct' : 'incorrect') + '" aria-hidden="true">' + SF.icon(state === 'correct' ? 'check' : 'x') + '</span>' +
    (words ? '<span class="sf-visually-hidden">' + SF.h(words) + '</span>' : '');
};
/* The words a screen reader reads in el, near enough to compare and to announce: its text as it runs (an inline element joins its
   neighbours: "<b>Erica</b>’s" is "Erica’s"), a space around anything laid out as a box of its own, an element's aria-label or a
   picture's alt in place of its contents; leaving out what is hidden from it (aria-hidden, hidden) and anything for which skip(node) is
   true. Spaces made plain and single. */
SF.readable = function (el, skip) {
  var out = '';
  (function walk(n) {
    for (var c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { out += c.nodeValue; continue; }
      if (c.nodeType !== 1 || c.hidden || c.getAttribute('aria-hidden') === 'true' || (skip && skip(c))) continue;
      var box = getComputedStyle(c).display !== 'inline' || c.classList.contains('sf-visually-hidden'), named = c.getAttribute('aria-label') || (c.tagName === 'IMG' ? c.getAttribute('alt') : null);
      if (box) out += ' ';
      if (named) out += named; else walk(c);
      if (box) out += ' ';
    }
  })(el);
  return out.replace(/\s+/g, ' ').replace(/ ([,.;:])/g, '$1').trim();
};
SF.icon = function (name, cls) {
  var w = (name === 'check' || name === 'x') ? '2.6' : name === 'search' ? '2.4' : '2.2';
  return '<svg class="' + (cls || 'sf-icon') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SF.ICONS[name] + '</svg>';
};
/* Media paths get the build id, so a re-uploaded image or sound is never served from the browser cache. */
SF.asset = function (path) { return path + (window.COURSE_BUILD && COURSE_BUILD !== 'dev' ? '?v=' + COURSE_BUILD : ''); };
/* One way to show a picture that a frame may cut (LY-22): `crop` is the part to keep in view, as 'x% y%' (CSS object-position), given in the data
   beside the picture it belongs to. Every template draws its cut pictures with this, so the rule is the same everywhere. */
SF.img = function (src, crop, cls) { return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + SF.h(SF.asset(src)) + '" alt=""' + (crop ? ' style="object-position: ' + SF.h(crop) + '"' : '') + '>'; };
SF.isCrop = function (c) { return typeof c === 'string' && /^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/.test(c) && c.split(' ').every(function (x) { return parseFloat(x) <= 100; }); };
SF.WAVE = '<svg class="sf-wave" viewBox="0 0 760 160" preserveAspectRatio="none" aria-hidden="true"><path class="back" d="M0 70 C 120 30, 220 110, 360 70 S 600 30, 760 70 L 760 160 L 0 160 Z"/><path class="front" d="M0 100 C 140 70, 260 140, 400 100 S 620 70, 760 100 L 760 160 L 0 160 Z"/></svg>';

SF.chrome = (function () {
  'use strict';
  var h = SF.h, ic = SF.icon;
  function $(id) { return document.getElementById(id); }
  var hdr, ftr, main, overlay, noticeBox, opener = null;
  var LIVE_FOR = 8000;   // ms an announcement stays in the live region (announce)

  /* ---------- chapter list (course home and Chapters menu) ---------- */
  /* The chapters, then the rows after them (the Final Assessment and the Final Takeaways) in a list of their own under a hairline.
     o.grid lays the chapters two to a row, read left to right (the Chapters menu); course home keeps one column (Style guide v2.4). */
  function chapterList(o) {
    o = o || {};
    var E = SF.engine, out = '<ol class="sf-chapters' + (o.grid ? ' sf-chapters--grid' : '') + '" role="list">';
    COURSE.chapters.forEach(function (ch) {
      var st = E.chapterState(ch.n), name = '<span class="sf-chapter__name">' + h(ch.title) + '</span>';
      if (st === 'done') out += '<li><a href="#" class="sf-chapter is-done" data-chapter="' + ch.n + '"><span class="sf-visually-hidden">Chapter ' + ch.n + ': </span><span class="sf-chapter__mark">' + ic('check') + '</span>' + name + '<span class="sf-chapter__meta">Done</span></a></li>';
      else if (st === 'current') out += '<li><a href="#" class="sf-chapter is-current" aria-current="step" data-chapter="' + ch.n + '"><span class="sf-visually-hidden">Chapter </span><span class="sf-chapter__mark">' + ch.n + '</span><span class="sf-visually-hidden">: </span>' + name + (E.chapterStarted(ch.n) ? '<span class="sf-badge">In progress</span>' : '<span class="sf-chapter__meta">' + ch.min + ' min</span>') + '</a></li>';
      else out += '<li><div class="sf-chapter is-locked"><span class="sf-visually-hidden">Chapter </span><span class="sf-chapter__mark">' + ch.n + '</span><span class="sf-visually-hidden">: </span>' + name + '<span class="sf-chapter__meta">' + ch.min + ' min<span class="sf-visually-hidden">, not yet unlocked</span></span></div></li>';
    });
    out += '</ol><ul class="sf-chapters sf-chapters--after" role="list" aria-label="After the chapters">' +
      afterRow('assessment', 'Unlocks after Chapter ' + COURSE.chapters.length, function () { return Math.round(SF.state.data.s[0] || 0) + '%'; }) +
      afterRow('takeaways', 'Unlocks after a pass', function () { return 'Done'; }) + '</ul>';
    return out;
  }
  /* A row after the chapters, in four states: locked (lock, why); open and not started (arrow, the minutes if the section has them);
     started (arrow, "In progress"); done (tick, the best score for the assessment, "Done" for the takeaways). The tick only once it is done. */
  function afterRow(key, whyLocked, doneMeta) {
    var E = SF.engine, sec = E.section(key); if (!sec) return '';
    var st = E.chapterState(key), name = '<span class="sf-chapter__name">' + h(sec.title || sec.name) + '</span>';
    if (st === 'locked') return '<li><div class="sf-chapter is-locked sf-chapter--assessment"><span class="sf-chapter__mark">' + ic('lock') + '</span>' + name + '<span class="sf-chapter__meta">' + h(whyLocked) + '</span></div></li>';
    if (st === 'done') return '<li><a href="#" class="sf-chapter is-done sf-chapter--assessment" data-chapter="' + key + '"><span class="sf-chapter__mark">' + ic('check') + '</span>' + name + '<span class="sf-chapter__meta">' + (key === 'assessment' ? '<span class="sf-visually-hidden">Best score </span>' : '') + h(doneMeta()) + '</span></a></li>';
    var fail = key === 'assessment' ? E.failedAttempt() : null;   // an attempt scored and not passed (SH-12): its score, with a cross, not "In progress"
    if (fail !== null) return '<li><a href="#" class="sf-chapter is-current is-again sf-chapter--assessment" aria-current="step" data-chapter="' + key + '"><span class="sf-chapter__mark">' + ic('x', 'sf-icon sf-icon--sm') + '</span>' + name +
      '<span class="sf-badge sf-badge--incorrect"><span class="sf-visually-hidden">You have not passed yet. </span>' + fail + '%</span></a></li>';
    return '<li><a href="#" class="sf-chapter is-current sf-chapter--assessment" aria-current="step" data-chapter="' + key + '"><span class="sf-chapter__mark">' + ic('arrow-right', 'sf-icon sf-icon--sm') + '</span>' + name +
      (E.chapterStarted(key) ? '<span class="sf-badge">In progress</span>' : sec.min ? '<span class="sf-chapter__meta">' + sec.min + ' min</span>' : '') + '</a></li>';
  }
  function wireChapters(root, after) {
    root.querySelectorAll('[data-chapter]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); if (after) after(); SF.engine.openChapter(a.getAttribute('data-chapter')); });
    });
  }

  /* ---------- dialogs (native <dialog>: the browser handles Esc, the focus trap and returning focus) ---------- */
  var held = false, musicHeld = false, motionHeld = false;   // the narration (or, with no narration playing, the music) was paused by a dialog, not by the learner
  /* Two kinds (Style guide Dialog, v2.4): a question (Leave course, Start over) carries its title in the body and answers it with its buttons;
     a panel (Help, Chapters) is given `title`: the title and a ✕ named "Close" share a head that stays put while the body scrolls, and the ✕
     takes the focus. A panel may have no button row. */
  function dialog(id, cls, body, actions, title) {
    var old = $(id); if (old) old.remove();
    var d = document.createElement('dialog');
    d.id = id; d.className = 'sf-dialog' + (cls ? ' ' + cls : ''); d.setAttribute('aria-labelledby', id + '-t');
    var head = title ? '<div class="sf-dialog__head"><h2 id="' + id + '-t" class="sf-h2">' + h(title) + '</h2><button class="sf-icon-btn" aria-label="Close" data-close autofocus>' + ic('x') + '</button></div>' : '';
    d.innerHTML = '<form method="dialog">' + head + '<div class="sf-dialog__body sf-scroll' + (id === 'dlg-help' ? ' sf-help' : '') + '">' + body + '</div>' + (actions ? '<div class="sf-dialog__actions' + (title ? ' sf-dialog__actions--pair' : '') + '">' + actions + '</div>' : '') + '</form>';
    overlay.appendChild(d);
    /* The narration waits while a dialog is open, so nothing is spoken (and Next does not open) behind it. */
    if (SF.audio.playing && !SF.audio.paused) { SF.audio.toggle(); held = true; }
    else {
      if (SF.music && !SF.music.state.paused) { SF.music.pause(true); musicHeld = true; }   /* no narration to hold: the music waits too (AU-21) */
      if (SF.motion && !SF.motion.held && !SF.audio.paused) { SF.motion.hold(true); motionHeld = true; }   /* and the screen's motion (AU-21) */
    }
    d.addEventListener('close', function () {
      d.remove();
      setTimeout(function () { if (musicHeld && !document.querySelector('dialog[open]')) { musicHeld = false; if (SF.music.state.paused && !SF.audio.paused) SF.music.pause(false); } }, 0);
      setTimeout(function () { if (held && !document.querySelector('dialog[open]')) { held = false; if (SF.audio.playing && SF.audio.paused) SF.audio.toggle(); } }, 0);   // a new screen has already started its own narration
      setTimeout(function () { if (motionHeld && !document.querySelector('dialog[open]')) { motionHeld = false; if (SF.motion.held && !SF.audio.paused) { SF.motion.hold(false); syncPause(); } } }, 0);   // the screen's motion goes on, unless the learner paused
      // a dialog opened from another dialog has lost its opener: send focus to the header instead of the page body
      if (d.hasAttribute('data-moved')) return;   // the action that closed it has already put focus on the new screen's heading
      setTimeout(function () { if (!document.querySelector('dialog[open]') && (!document.activeElement || document.activeElement === document.body)) { /* only when focus was lost: a new screen may already have put it on its heading */ var b = hdr.querySelector('button'); if (b && !hdr.hidden) b.focus(); } }, 0);
    });
    d.showModal();
    /* A body too long for the window scrolls inside the dialog. If nothing in it can take focus (Help on a phone), a keyboard user
       could not scroll it: make the body itself a stop, named by the dialog's title. */
    var bd = d.querySelector('.sf-dialog__body');
    if (bd.scrollHeight > bd.clientHeight + 1 && !bd.querySelector('a[href], [tabindex]')) {   /* a list of links (Chapters) scrolls as the keyboard moves along it; a body of text with only a switch in it (Help) does not */ bd.tabIndex = 0; bd.setAttribute('role', 'group'); bd.setAttribute('aria-labelledby', id + '-t'); }
    return d;
  }
  function openChapters() {
    var done = SF.engine.chaptersDone(), n = COURSE.chapters.length;
    var d = dialog('dlg-chapters', 'sf-dialog--menu sf-dialog--wide',
      '<p class="sf-small" style="color:var(--sf-fg-muted)">' + done + ' of ' + n + ' chapters done. You can go back to any chapter you’ve finished.</p>' + chapterList({ grid: true }),
      '<button type="button" class="sf-btn sf-btn--secondary" data-leave>Leave course</button><button type="button" class="sf-btn sf-btn--secondary" data-home>Course home</button>', 'Chapters');
    wireChapters(d, function () { d.setAttribute('data-moved', ''); d.close(); });   // the chapter's screen takes focus on its heading
    /* Course home: the way back to the overview (progress, Resume, Start over) from any story screen. The place in the course is kept. */
    d.querySelector('[data-home]').addEventListener('click', function () { d.setAttribute('data-moved', ''); d.close(); SF.engine.home(); });
    d.querySelector('[data-leave]').addEventListener('click', function () { d.close(); openLeave(); });
  }
  function openHelp() {
    var rows = [['arrow-right', 'Next and Back', 'Next becomes available when the screen is done.'], ['rotate-ccw', 'Replay', 'Play this screen again from the start. Your answers stay as they are.'],
      ['pause', 'Pause', 'Stops everything that is playing: the voice-over, music and motion.'], ['volume-2', 'Sound', 'Mute turns all sound off and subtitles on, and they stay on until you unmute.'],
      ['captions', 'Subtitles', 'On by default. Your choice is remembered.'], ['menu', 'Chapters', 'See your progress, go back to a chapter you’ve done, or return to course home.'],
      ['log-out', 'Leave course', SF.scorm.viewOnly ? 'Ends this review visit.' : SF.scorm.unrecorded ? 'Ends this visit. Nothing from it is recorded.' : 'Saves your place. Next time you start where you left off.']];
    /* Style guide HelpDialog v2.4: the controls three to a row (two on a tablet, one on a phone), then Background music beside Using a keyboard
       (left out on a phone), with Feedback sounds under it (board "Feedback sounds", S7), then saving and support. It fits 1280 × 720 with no scroll (SH-32). */
    dialog('dlg-help', 'sf-dialog--wide',
      '<ul class="sf-help__list">' + rows.map(function (r) { return '<li><span class="sf-help__icon">' + ic(r[0]) + '</span><span><b>' + r[1] + '</b>' + r[2] + '</span></li>'; }).join('') + '</ul>' +
      '<div class="sf-help__extras"><div class="sf-help__switches"><div class="sf-help__music"><span><b id="hm-l">Background music</b><span id="hm-d">The voice-over stays on. Your choice is remembered.</span></span><button type="button" class="sf-toggle" data-music aria-labelledby="hm-l" aria-describedby="hm-d" aria-pressed="' + !SF.state.musicOff + '">' + (SF.state.musicOff ? 'Off' : 'On') + '</button></div>' +
      '<div class="sf-help__music"><span><b id="hs-l">Feedback sounds</b><span id="hs-d">Short sounds when you answer. Your choice is remembered.</span></span><button type="button" class="sf-toggle" data-sounds aria-labelledby="hs-l" aria-describedby="hs-d" aria-pressed="' + !SF.state.soundsOff + '">' + (SF.state.soundsOff ? 'Off' : 'On') + '</button></div></div>' +
      '<div class="sf-help__kb"><h3 class="sf-h3">Using a keyboard</h3><ul class="sf-help__keys"><li><span><span class="sf-kbd">Tab</span> moves to the next button or answer.</span></li><li><span><span class="sf-kbd">Enter</span><span class="sf-kbd">Space</span> chooses it.</span></li>' +
      '<li><span><span class="sf-kbd"><span aria-hidden="true">↑</span><span class="sf-visually-hidden">Up arrow</span></span><span class="sf-kbd"><span aria-hidden="true">↓</span><span class="sf-visually-hidden">Down arrow</span></span> moves between answers in a question.</span></li><li><span><span class="sf-kbd">Esc</span> closes this window.</span></li></ul></div></div>' +
      '<p class="sf-small" style="color:var(--sf-fg-muted)">' + (SF.scorm.viewOnly ? 'This is a review visit: nothing is recorded.' : SF.scorm.unrecorded ? 'Nothing from this visit is recorded.' : 'Your progress is saved as you go.') + ' If something doesn’t work, contact the ' + h(COURSE.helpContact) + '.</p>',
      '', 'How this course works');
    var mb = $('dlg-help').querySelector('[data-music]');   // Background music: on or off, kept with the other preferences (AU-25)
    mb.addEventListener('click', function () { var off = !SF.state.musicOff; SF.state.musicOff = off; SF.state.save(); SF.music.setOff(off); mb.setAttribute('aria-pressed', String(!off)); mb.textContent = off ? 'Off' : 'On'; });
    var sb = $('dlg-help').querySelector('[data-sounds]');   // Feedback sounds: on or off, kept with the other preferences; Mute silences them too (AU-25)
    sb.addEventListener('click', function () { var off = !SF.state.soundsOff; SF.state.soundsOff = off; SF.state.save(); sb.setAttribute('aria-pressed', String(!off)); sb.textContent = off ? 'Off' : 'On'; });
  }

  function openLeave() {
    var ch = SF.engine.currentChapterLabel();
    var d = dialog('dlg-leave', '',
      '<h2 id="dlg-leave-t" class="sf-h2">Leave the course?</h2><p class="sf-body" style="color:var(--sf-fg-muted)">' + (SF.scorm.viewOnly ? 'This review visit ends. Nothing from it is recorded.' : SF.scorm.unrecorded ? 'This visit ends. Nothing from it is recorded.' : 'Your progress is saved. You’ll start from ' + h(ch) + ' next time.') + '</p>',
      '<button class="sf-btn sf-btn--secondary" autofocus>Stay</button><button type="button" class="sf-btn sf-btn--primary" data-go>Leave course</button>');
    d.querySelector('[data-go]').addEventListener('click', function () { d.close(); SF.engine.leave(); });
  }

  function openStartOver() {
    var d = dialog('dlg-reset', '',
      '<h2 id="dlg-reset-t" class="sf-h2">Start the course again?</h2><p class="sf-body" style="color:var(--sf-fg-muted)">Your progress and answers will be cleared. You’ll begin at Chapter 1.</p>',
      '<button class="sf-btn sf-btn--secondary" autofocus>Keep my progress</button><button type="button" class="sf-btn sf-btn--primary" data-go>Start over</button>');
    d.querySelector('[data-go]').addEventListener('click', function () { d.setAttribute('data-moved', ''); d.close(); SF.engine.startOver(); });
  }

  /* ---------- header and footer ---------- */
  function helpBtn() { return '<button type="button" class="sf-icon-btn" aria-label="Help" data-act="help">' + ic('circle-help') + '</button>'; }
  /* Story screens reach Leave course through the Chapters menu; course home, the questions and the result have no menu, so they carry it here. */
  function leaveBtn() { return '<button type="button" class="sf-icon-btn" aria-label="Leave course" data-act="leave">' + ic('log-out') + '</button>'; }
  function setHeader(kind, o) {
    o = o || {};
    if (kind === 'home') {
      hdr.className = 'sf-header sf-header--page';
      hdr.innerHTML = '<div class="sf-logo-slot">[Suntory logo]</div><div class="sf-header__title"><strong>' + h(COURSE.title) + '</strong><span class="sf-header__subtitle">' + h(COURSE.subtitle) + '</span></div>' + (o.leave === false ? '' : leaveBtn()) + (o.right || '') + helpBtn();
    } else if (kind === 'page') {
      hdr.className = 'sf-header sf-header--page';
      hdr.innerHTML = '<div class="sf-header__title"><span class="sf-eyebrow">' + o.eyebrow + '</span><strong>' + h(o.title) + '</strong></div>' + (o.right || '') + leaveBtn() + helpBtn();
    } else {
      hdr.className = 'sf-header';
      hdr.innerHTML = '<button type="button" class="sf-btn sf-btn--quiet sf-btn--sm" data-act="chapters">' + ic('menu') + ' Chapters</button><div class="sf-header__title"><span class="sf-eyebrow">' + o.eyebrow + '</span><strong>' + h(o.title) + '</strong></div>' + (o.right || '') +
        '<div class="sf-header__slot" id="hdr-slot"></div>' + helpBtn();   // a screen may lend it its status (the clue counter, T09): slot()
    }
    hdr.hidden = false;
  }
  /* Why Subtitles is locked while muted (AU-13): its tip, its description (heard on focus) and the announcement after a press. */
  var SUBS_WHY = 'Subtitles stay on while sound is muted';
  function setFooter(kind, o) {
    dockRoom(0, true); roomLines = null;   // a new screen: the room kept for the last screen's subtitle goes (and the lines its scene measured)
    ftr.getAnimations().forEach(function (a) { if (a.id === 'sf-ftr-room') a.cancel(); });   // the last screen's footer ease (setNext) must not hold this one's height
    built = true; requestAnimationFrame(function () { built = false; });   // a footer just built gets its first status before it is drawn: that one is not eased (it would dip from the empty footer's height)
    o = o || {};
    if (kind === 'none') { ftr.hidden = true; ftr.innerHTML = ''; return; }
    var next = '<button type="button" class="sf-btn sf-btn--primary" data-act="next" aria-describedby="ftr-status">' + (o.nextIcon === 'arrow-left' ? ic('arrow-left', 'sf-icon sf-icon--btn') + ' ' + h(o.nextLabel || 'Next') : h(o.nextLabel || 'Next') + ' ' + ic('arrow-right', 'sf-icon sf-icon--btn')) + '</button>';   // a main button that goes back (the review's last case) has its arrow first, pointing back
    var back = o.back === false ? '' : '<button type="button" class="sf-btn sf-btn--secondary sf-btn--collapse" data-act="back">' + ic('arrow-left', 'sf-icon sf-icon--btn') + ' <span class="sf-btn__label">Back</span></button>';
    if (kind === 'page') {
      ftr.className = 'sf-footer sf-footer--page' + (o.pager ? ' sf-footer--pager' : '');
      ftr.innerHTML = (o.lead ? '<button type="button" class="sf-btn sf-btn--text sf-footer__lead" data-act="lead">' + ic('arrow-left', 'sf-icon sf-icon--btn') + ' ' + h(o.lead) + '</button>' : '') +   // a pager's text button at the start (ctx.pager)
        '<span class="sf-footer__status" id="ftr-status"></span>' + back + next;
    } else {
      ftr.className = 'sf-footer';
      ftr.innerHTML = '<button type="button" class="sf-icon-btn" aria-label="Replay" data-act="replay">' + ic('rotate-ccw') + '</button>' +
        '<button type="button" class="sf-icon-btn" aria-label="Pause" data-act="pause">' + ic('pause') + '</button>' +
        '<button type="button" class="sf-icon-btn" aria-label="Mute" aria-pressed="' + SF.state.muted + '" data-tip="' + (SF.state.muted ? 'Unmute' : 'Mute') + '" data-act="mute">' + ic(SF.state.muted ? 'volume-x' : 'volume-2') + '</button>' +
        '<button type="button" class="sf-toggle" aria-pressed="' + SF.state.subtitles + '" data-act="subs"' + (SF.state.muted ? ' aria-disabled="true" aria-describedby="ftr-subs-why" data-tip="' + SUBS_WHY + '"' : '') + '>' + ic('captions') + ' <span class="sf-toggle__label">Subtitles</span></button>' +
        '<span id="ftr-subs-why" hidden>' + SUBS_WHY + '.</span>' +   // beside the toggle, not in it, so its name stays "Subtitles"; hidden, so it takes no place in the row
        '<span class="sf-footer__tool" id="ftr-tool"></span>' +   // a screen's own control beside the player controls (Show a hint, T09): tool()
        '<span class="sf-footer__status" id="ftr-status"></span>' + back + next;
    }
    ftr.hidden = false;
  }
  /* A story screen may put its own status in the header (slot) and one control of its own beside the player controls (tool), as the Style
     guide places the clue counter and Show a hint (T09). Each is filled once, as the screen opens; the node is lent to the screen, which may
     change what is inside it, never the header or footer around it (ST-01). An empty one takes no room. */
  function slot(html) { var s = $('hdr-slot'); if (!s) return null; s.innerHTML = html || ''; hdr.classList.toggle('has-slot', !!html); return s; }
  function tool(html) { var t = $('ftr-tool'); if (!t) return null; t.innerHTML = html || ''; return t; }
  var built = false;   // the footer was built in this frame (setFooter): its first status is not eased
  function setNext(enabled, status) {
    var b = ftr.querySelector('[data-act="next"]'); if (!b) return;
    if (enabled) b.removeAttribute('aria-disabled'); else { b.setAttribute('aria-disabled', 'true'); b.classList.remove('is-lit', 'is-ready'); }   // a locked Next is never lit (MO-22)
    if (status != null) { var s = $('ftr-status'); if (s && s.textContent !== status) {
      /* On a phone the status has its own line above the buttons, so the footer grows or shrinks by it: it eases from the height it had (the
         buttons stay where they are, course.css packs its lines to the bottom), instead of moving everything 23 px in one frame (recheck,
         7 Dec 2026). It is the chrome's, not the screen's motion (Pause does not hold it; it lasts sf-dur-fast). A subtitle docked over the
         footer meanwhile is placed again once it has eased, so it never ends up under the grown footer. */
      var from = window.innerWidth < 768 && !ftr.hidden && !built ? ftr.getBoundingClientRect().height : null;
      s.textContent = status; s.classList.toggle('is-ready-words', !!status && status === (window.COURSE && COURSE.ready));   // not drawn on a phone (course.css)
      var r = from !== null && SF.motion ? SF.motion.room(ftr, from, { ms: SF.motion.ms('--sf-dur-fast'), id: 'sf-ftr-room' }) : null;
      if (r) r.finished.then(function () { var d = main && main.querySelector('.sf-subtitle.is-docked'); if (d) place(d); }, function () { /* cancelled by a new screen */ });
    } }
  }
  /* Next lit (MO-22): its ring on (blinking in where motion is on, SF.motion.cue) or off. Only on an open Next; the footer is drawn again on
     every screen, so it never comes along. */
  function lightNext(on) {
    var b = ftr.querySelector('[data-act="next"]'); if (!b) return;
    if (!on) { b.classList.remove('is-lit', 'is-ready'); return; }
    if (b.getAttribute('aria-disabled') === 'true' || b.classList.contains('is-lit')) return;
    b.classList.add('is-lit'); if (SF.motion) SF.motion.cue(b, 'is-ready');
  }
  function setNextLabel(label) {
    var b = ftr.querySelector('[data-act="next"]'); if (b) b.innerHTML = h(label) + ' ' + ic('arrow-right', 'sf-icon sf-icon--btn');
  }
  function onAction(e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), S = SF.state, A = SF.audio;
    /* Safari does not focus a button that is clicked, so a dialog it opens would give focus back to whatever had it before (SH-26). */
    if ((act === 'chapters' || act === 'help' || act === 'leave') && document.activeElement !== b) b.focus();
    if (act === 'chapters') openChapters();
    else if (act === 'help') openHelp();
    else if (act === 'leave') openLeave();
    else if (act === 'next') { if (b.getAttribute('aria-disabled') !== 'true') SF.engine.next(e.timeStamp); }   // when the press was made (SH-25)
    else if (act === 'back') SF.engine.back(e.timeStamp);
    else if (act === 'lead') SF.engine.lead();
    else if (act === 'to') SF.engine.to(+b.getAttribute('data-to'));   // a header button of a screen's pager (ctx.pager): the review's ReviewRail
    else if (b.getAttribute('aria-disabled') === 'true') { if (act === 'subs') { SF.chrome.announce(SUBS_WHY + '.'); b.classList.remove('is-tip-off'); b.classList.add('is-tip'); clearTimeout(b._tip); b._tip = setTimeout(function () { b.classList.remove('is-tip'); }, 3000); } return; }   // the tip also shows on a tap, where there is no hover
    else if (act === 'replay') A.replay();
    else if (act === 'pause') {   // Pause and Play hold and free the whole screen (AU-03); after the last line, Play starts the narration again, or frees a held screen (AU-27)
      var M = SF.motion;
      if (A.playing) A.toggle(); else if (M && M.held) { M.hold(false); if (SF.music) SF.music.pause(false); syncPause(); } else if (M && M.loops()) { M.hold(true); if (SF.music) SF.music.pause(true); syncPause(); } else A.replay(); }   // the music holds with the screen (AU-21)
    else if (act === 'mute') {
      S.muted = !S.muted; if (S.muted) S.subtitles = true; A.setMuted(S.muted);
      b.setAttribute('aria-pressed', String(S.muted)); b.setAttribute('data-tip', S.muted ? 'Unmute' : 'Mute'); b.innerHTML = ic(S.muted ? 'volume-x' : 'volume-2');
      var sb = ftr.querySelector('[data-act="subs"]');
      if (sb) {      // with no sound the subtitles are the narration: they stay on until the sound is back
        sb.setAttribute('aria-pressed', String(S.subtitles));
        if (S.muted) { sb.setAttribute('aria-disabled', 'true'); sb.setAttribute('aria-describedby', 'ftr-subs-why'); sb.setAttribute('data-tip', SUBS_WHY); } else { sb.removeAttribute('aria-disabled'); sb.removeAttribute('aria-describedby'); sb.removeAttribute('data-tip'); endTip(sb); sb.classList.remove('is-tip-off'); }
      }
      showSubs(); S.save();
    } else if (act === 'subs') { S.subtitles = !S.subtitles; b.setAttribute('aria-pressed', String(S.subtitles)); showSubs(); S.save(); }
  }
  /* A shown tip can be dismissed (WCAG 1.4.13; Style guide IconButton, v2.5.14). Escape hides every tip that shows (under the pointer, on
     focus, after a press) with is-tip-off, without taking the key: a dialog still closes on it. The tip shows again once the pointer or the
     focus has left the button. The locked Subtitles tip shown after a press also ends at the next press anywhere (a phone has no Escape). */
  var TIPPED = '#hdr .sf-icon-btn, #ftr .sf-icon-btn, #ftr .sf-toggle[data-tip]';
  function endTip(b) { b.classList.remove('is-tip'); clearTimeout(b._tip); }
  function onTipKey(e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    [].forEach.call(document.querySelectorAll(TIPPED), function (b) { if (b.classList.contains('is-tip') || b.matches(':hover') || b.matches(':focus-visible')) { endTip(b); b.classList.add('is-tip-off'); } });
  }
  function onTipPress(e) { [].forEach.call(document.querySelectorAll('#ftr .is-tip'), function (b) { if (!b.contains(e.target)) endTip(b); }); }
  function onTipLeave(e) {
    var b = e.target.closest && e.target.closest('.is-tip-off'); if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
    if (e.type === 'focusout' ? !b.matches(':hover') : b !== document.activeElement) b.classList.remove('is-tip-off');
  }
  /* coming back by keyboard shows the tip again, also where the mouse still rests on the button */
  function onTipFocus(e) { var b = e.target; if (b.classList && b.classList.contains('is-tip-off') && b.matches(':focus-visible')) b.classList.remove('is-tip-off'); }
  /* Replay and Pause/Play follow the narration (Style guide, IconButton: Pause/Play swaps its icon and its label; no aria-pressed).
     Speaking: Pause. Paused, or finished: Play. A screen with no narration: both are unavailable. Called by SF.audio whenever its state changes. */
  /* The screen changes under the button: a request opened, a motion that never ends starting or stopping. Read the button again on the next
     frame, so Pause, Play or unavailable always matches what is on the screen (AU-27). */
  var syncSoon = 0;
  function laterSync() { if (!syncSoon) syncSoon = requestAnimationFrame(function () { syncSoon = 0; syncPause(); }); }
  function syncPause() {
    /* the footer's controls, and on course home the hero's own (AU-26) */
    [ftr, main && main.querySelector('.sf-hero__player')].forEach(function (box) {
      if (!box) return;
      var b = box.querySelector('[data-act="pause"]'), r = box.querySelector('[data-act="replay"]'), A = SF.audio; if (!b) return;
      /* After the last line the button is Play (it plays the narration again), unless something on the screen still moves without end:
         then it stays Pause and holds the screen still, and Play lets it go on (AU-27). */
      var M = SF.motion, moving = !A.playing && !!M && M.loops(), stillNow = !A.playing && !!M && M.held;
      var none = !A.hasLines && !moving && !stillNow, play = A.playing ? A.paused : (stillNow || !moving), was = b.getAttribute('data-icon');
      if (was !== (play ? 'play' : 'pause')) { b.innerHTML = ic(play ? 'play' : 'pause'); b.setAttribute('data-icon', play ? 'play' : 'pause'); }
      b.setAttribute('aria-label', play ? 'Play' : 'Pause');
      if (none) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
      if (r) { if (!A.hasLines) r.setAttribute('aria-disabled', 'true'); else r.removeAttribute('aria-disabled'); }   // Replay needs lines to replay (AU-07)
    });
  }

  /* ---------- subtitles and notices ---------- */
  var subLine = null;
  function subEl() {
    var el = main.querySelector('.sf-subtitle');
    if (!el) {
      el = document.createElement('div'); el.className = 'sf-subtitle'; el.setAttribute('aria-live', 'off'); el.setAttribute('data-finish-on-hold', '');
      var host = main.querySelector('.sf-scene-area') || main.querySelector('[data-subtitles]') || main;   // a template can give the subtitle a place with data-subtitles
      if (host.getAttribute('data-subtitles') === 'mirror') { el.setAttribute('aria-hidden', 'true'); el._mirror = true; }   // "mirror": the screen already lists every spoken line for screen readers, so the bar would only repeat them
      host.appendChild(el);
      /* A bar that changes size where it lies (a learner's own text spacing, WCAG 1.4.12; a font arriving late) is placed again on the next frame,
         so it never grows under the footer unseen (8 Dec 2026). Not while it eases to a new line's height or rests: those place it themselves. */
      if (window.ResizeObserver) {
        var seen = 0, ro = new ResizeObserver(function (es) {
          if (!el.isConnected) { ro.disconnect(); return; }   // the screen has changed: this bar is gone
          var h = es[0].contentRect.height; if (Math.abs(h - seen) < 1) return; seen = h;
          requestAnimationFrame(function () {
            if (!el.isConnected || el.hidden || el.getAnimations().some(function (a) { return (a.id === 'sf-sub-room' || a.id === 'sf-sub-rest') && a.playState === 'running'; })) return;
            place(el);
          });
        });
        ro.observe(el);
      }
    }
    return el;
  }
  function showSubs(fresh) {
    if (!subLine) { var old = main.querySelector('.sf-subtitle'); if (old) { old.hidden = true; old.classList.remove('is-docked'); } if (!SF.state.subtitles || main.classList.contains('sf-main--worded')) dockRoom(0, true); return; }   // the room stays until the screen changes, or until there is no bar (AU-01)
    var el = subEl(), was = SF.motion.on() && !el.hidden && el.textContent ? flow(el) : null;   // its height now, where it lies in the page (AU-01)
    el.getAnimations().forEach(function (a) { if (a.id === 'sf-sub-room' || a.id === 'sf-sub-rest') a.cancel(); });   // a new line takes over from an ease or a fade under way
    el.innerHTML = (subLine.speaker ? '<b>' + h(subLine.speaker) + ':</b> ' : '') + h(subLine.text);
    if (el._mirror || said(subLine.text, el)) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden');   // a line a screen reader can already read on the screen is not read twice (SH-43)
    el.hidden = !SF.state.subtitles || main.classList.contains('sf-main--worded');   // a screen that shows the spoken words in full (vote feedback, chapter summary) needs no bar repeating them
    dock(el, fresh === true, was);   // only a new line may dock: switching subtitles off and on does not put finished words back over the screen
  }
  /* Whether a screen reader can already read `text` on the screen, outside the subtitle bar: in what is shown (c6-case-1's lesson is its last
     line word for word) or in a list for screen readers (the clue hunt's). NVDA read such a line twice in browse mode (9 Dec 2026). What is
     hidden from screen readers (aria-hidden, hidden) does not count. Words are compared as SF.words does (case and punctuation aside). */
  function said(text, bar) {
    if (!SF.words.norm(text)) return false;   // nothing it can compare (a script it does not read): the bar stays
    return SF.words.has(text, SF.readable(main, function (n) { return n === bar || unseen(n); }));
  }
  /* hidden by the stylesheet for now (c6-case-1's lesson strip until its line reaches it): not yet readable, so it does not count */
  function unseen(el) {
    if (el.checkVisibility) return !el.checkVisibility({ visibilityProperty: true });
    var s = getComputedStyle(el); return s.display === 'none' || s.visibility === 'hidden';
  }
  /* The bar's line, looked at again once what arrives on the screen has arrived (a transition or an animation has ended): a copy of it that
     was hidden by the stylesheet when the line began may be readable now (SH-43). Once a frame at most. */
  var resay = 0;
  function sayAgain() { if (!resay) resay = requestAnimationFrame(function () { resay = 0; var el = subLine && main.querySelector('.sf-subtitle');
    if (!el || el._mirror) return; if (said(subLine.text, el)) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden'); }); }
  /* The subtitle's own room, for a scene that keeps it under its picture (T03 in a window 768 to 1023 px wide held wide): the height of the
     tallest bar among the screen's cues, at the bar's width there, as --sf-sub-h on the scene area. The stylesheet keeps that room from the
     start, so the bar fits in its place from the first line and never docks there, and nothing jumps (8 Dec 2026). The bar's width follows the
     picture's, which follows the room, so it is measured again until it holds (a longer room can only narrow it); again when the window
     changes size and when the fonts arrive. At most two lines' room: where the picture is so small that a bar needs more (a very short window),
     a room as tall would shrink it further and the bar wrap again, so that bar docks, as before. A probe of the bar's own class is measured and
     taken away in the same task: nothing paints. */
  var roomLines = null;
  function subRoom(lines) {
    roomLines = lines && lines.length ? lines : null; measureRoom();
    if (roomLines && document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { if (lines === roomLines) measureRoom(); });
  }
  function measureRoom() {
    var area = roomLines && main.querySelector('.sf-scene-area');
    if (!area || !getComputedStyle(area).getPropertyValue('--t-scene-sub')) return;   // only where the stylesheet keeps the room (its media query decides)
    var probe = document.createElement('div'); probe.className = 'sf-subtitle'; probe.setAttribute('aria-hidden', 'true'); probe.style.visibility = 'hidden';
    area.appendChild(probe); probe.innerHTML = '<b>M</b><br>M';
    var most = probe.getBoundingClientRect().height;   // two lines
    for (var k = 0, was = -1; k < 3; k++) {
      var tall = 0;
      roomLines.forEach(function (l) { if (l.silent) return; SF.audio.cues(l.text).forEach(function (c) { probe.innerHTML = (l.speaker ? '<b>' + h(l.speaker) + ':</b> ' : '') + h(c.text); tall = Math.max(tall, probe.getBoundingClientRect().height); }); });
      tall = Math.ceil(Math.min(tall, most)); if (tall === was) break;
      area.style.setProperty('--sf-sub-h', tall + 'px'); was = tall;
    }
    area.removeChild(probe);
  }
  /* The room for the screen: between the header and the footer while they stay on the window; the whole window where they scroll with
     the page (a very short window). Their real heights are measured: on a narrow phone the footer wraps. */
  function room() {
    var top = 0, bottom = window.innerHeight;
    if (hdr && !hdr.hidden && getComputedStyle(hdr).position === 'sticky') top = Math.max(0, hdr.getBoundingClientRect().bottom);
    if (ftr && !ftr.hidden && getComputedStyle(ftr).position === 'sticky') bottom = Math.min(bottom, ftr.getBoundingClientRect().top);
    /* course home on a phone draws its own bar at the window's foot (the hero's actions row, course.css LY-07): it is a footer too */
    var row = main && main.querySelector('.sf-hero__actions'), bar = row && getComputedStyle(row, '::before');
    if (bar && bar.position === 'fixed') bottom = Math.min(bottom, window.innerHeight - parseFloat(bar.height));
    return { top: top + 12, bottom: bottom - 12 };
  }
  /* Next, when an answer has just sent keyboard focus on to it (focusNext marks it: answered), it still holds that focus with its ring
     (:focus-visible) and the footer scrolls with the page (a very short window, LY-14); else null. Next reached by Tab is not marked. */
  function keyedNext() {
    var nx = ftr && document.querySelector('#ftr [data-act="next"]');
    if (!nx || !nx._answered || document.activeElement !== nx || getComputedStyle(ftr).position === 'sticky') return null;
    try { return nx.matches(':focus-visible') ? nx : null; } catch (e) { return null; }
  }
  /* A subtitle is never below the fold while its line plays. Where its own place is out of view (the page is longer than the window),
     it docks just above the footer instead. Its place is looked at again at every line and when the window changes size. */
  var rested = false;   // the lines have ended: the last words stay in the subtitle's own place, and no longer lie over the screen
  /* A hidden bar (Subtitles off, or the screen now shows the words) needs no room under the content. */
  /* A very short window (LY-17): the header and the footer scroll with the page. There a bar that has docked stays docked until the lines end, only
     moving to stay above the footer (LY-18): back in its own place it would make the page taller under the learner's scroll, and the next scroll
     would dock it again, so the page's height flipped frame by frame (a11y review of #96, 7 Dec 2026). */
  function shortBars() { return !!hdr && !hdr.hidden && getComputedStyle(hdr).position === 'static'; }
  function dock(el, fresh, was) { var keep = !rested && !el.hidden && el.classList.contains('is-docked') && shortBars(); if (fresh) rested = false; if (!keep) el.classList.remove('is-docked'); if (el.hidden) { el.classList.remove('is-docked'); dockRoom(0, true); return; } requestAnimationFrame(function () { place(el); grow(el, was); }); }
  /* The bar's height where it lies in the page (under a picture on a phone, in a template's own flow), or null where it is laid over a picture
     or docked: there a new line's height moves nothing. */
  function flow(el) { var p = getComputedStyle(el).position; return el.classList.contains('is-docked') || p === 'absolute' || p === 'fixed' ? null : el.getBoundingClientRect().height; }
  /* A new line of another height eases the bar from the height it had to its own (sf-dur-base), so what lies under it moves with it instead of
     jumping (user, 6 Dec 2026, from a side-by-side GIF): only where it was in the page and still is, after place() has docked it or not. Pause
     ends it at once (data-finish-on-hold): a held bar is never cut. */
  function grow(el, from) {
    if (from === null || from === undefined || !el.isConnected || el.hidden || document.documentElement.classList.contains('sf-held')) return;   // a held screen: its new height at once (AU-03)
    if (flow(el) !== null) SF.motion.room(el, from, { ms: SF.motion.ms('--sf-dur-base'), id: 'sf-sub-room' });   // still in the page: docked or over a picture it moves nothing
  }
  /* While the subtitle is docked, the page keeps room under its content as tall as the bar, so the learner can scroll anything out from under it
     (board "Subtitles", P3, 2 Dec 2026). */
  function dockRoom(h, clear) {
    if (!main) return;
    /* Option A of the board "Chapter 1" (2 Dec 2026): once a subtitle has docked on a screen, the room stays until the screen changes, or until
       there is no bar (Subtitles off, or the screen shows the words), and it only grows, so nothing moves when a line ends (AU-01). */
    var now = main.classList.contains('has-docked') ? parseFloat(main.style.getPropertyValue('--sf-dock-room')) || 0 : 0;
    if (!clear && h <= now) return;
    var px = clear ? 0 : Math.ceil(h);
    main.classList.toggle('has-docked', px > 0);
    [main, document.documentElement].forEach(function (x) { if (px > 0) x.style.setProperty('--sf-dock-room', px + 'px'); else x.style.removeProperty('--sf-dock-room'); });   // on the page too: its scroll padding keeps a focused control clear of the bar
  }
  /* Place the subtitle again now, for a template that has just moved it (T03 putting a scene's items and subtitle under the picture, SC-07) */
  function replace() { var s = main && main.querySelector('.sf-subtitle'); if (s && !s.hidden) place(s); }
  /* The lines have ended: a docked bar goes back to its own place; the room under the content stays (AU-01). With motion on it fades out over
     the footer and in again in its place (sf-dur-fast each, in-out so it is never long unseen) rather than vanishing in one frame (user, 6 Dec 2026). A new line takes over at once. */
  /* The bar goes back into the page. In a very short window, where it stayed docked to the end (LY-18), the page grows by its height there: a learner
     who had the footer in view keeps it, as the page's end stays where it was (UI review, 7 Dec 2026: Next went below the window as it opened). */
  function home(s) {
    var keep = shortBars() && ftr && !ftr.hidden && ftr.getBoundingClientRect().top < window.innerHeight, h0 = document.documentElement.scrollHeight;
    s.classList.remove('is-docked');
    if (keep) { var dh = document.documentElement.scrollHeight - h0; if (dh > 0) window.scrollBy(0, dh); }
  }
  function rest() {
    rested = true; var s = main && main.querySelector('.sf-subtitle.is-docked'); if (!s) return;
    if (!homeFits(s)) return;   // its own place is out of view and the page cannot scroll to it: the last words stay docked above the footer (AU-01)
    if (!SF.motion.on() || document.documentElement.classList.contains('sf-held')) { home(s); return; }
    var d = SF.motion.ms('--sf-dur-fast'), e = SF.motion.token('--sf-ease-in-out'), out = s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: d, easing: e, fill: 'forwards' });
    out.id = 'sf-sub-rest';
    out.finished.then(function () {
      out.cancel(); if (!rested || !s.isConnected) return;
      if (homeFits(s)) home(s); else place(s);   // asked again: it may have grown while it faded (a learner's text spacing); then it stays docked
      if (!s.hidden) s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: d, easing: e }).id = 'sf-sub-rest';
    }, function () { /* a new line, or Subtitles off, took over */ });
  }
  /* The footer's top where it is in the window (the window's foot where the footer has scrolled away). */
  function footTop() { var f = ftr && !ftr.hidden ? ftr.getBoundingClientRect() : null; return f && f.top < window.innerHeight ? f.top : window.innerHeight; }
  /* Whether the bar's own place can be read after its lines: in view above the footer, or on a page the learner can scroll to it (a phone, a very
     short window). Where the page cannot scroll (a window held wide on a tablet: the main area is held to the window) and the place lies under the
     footer, the bar stays docked instead (8 Dec 2026: at 800 x 431 it came home under the picture, three lines at its narrow width, under the footer).
     Measured in its own place and put back in the same task: nothing paints. */
  function homeFits(el) {
    var was = el.classList.contains('is-docked'); el.classList.remove('is-docked');
    var r = el.getBoundingClientRect(), ok = getComputedStyle(el).position === 'absolute' || r.bottom <= footTop() - 4 || document.documentElement.scrollHeight > window.innerHeight + 1;
    if (was) el.classList.add('is-docked');
    return ok;
  }
  /* Docked or not is measured at the bar's own height, never part way (the room under the content only grows): an ease under way is taken off
     for the measure and goes on from where it was for the time it had left, so a scroll in the middle of it (a redock) moves nothing at once. */
  function place(el) {
    var run = el.getAnimations().filter(function (a) { return a.id === 'sf-sub-room' && a.playState === 'running'; })[0], at = 0, left = 0;
    if (run) { at = el.getBoundingClientRect().height; left = run.effect.getComputedTiming().endTime - run.currentTime; run.cancel(); }
    placed(el);
    if (run && left > 0 && el.isConnected && !el.hidden && flow(el) !== null) SF.motion.room(el, at, { ms: left, id: 'sf-sub-room' });
  }
  function placed(el) {
    if (!el.isConnected || el.hidden) { el.classList.remove('is-docked'); dockRoom(0, true); return; }
    var foot = footTop;
    function pin() {   // fixed to the window, above the footer, as wide as the screen allows; the page keeps room under its content as tall as the bar
      var m = main.getBoundingClientRect(), g = m.width < 768 ? 12 : 24, w = Math.min(820, m.width - 2 * g);
      el.style.setProperty('--sf-dock-b', Math.round(window.innerHeight - foot()) + 8 + 'px'); el.style.setProperty('--sf-dock-l', Math.round(m.left + (m.width - w) / 2) + 'px'); el.style.setProperty('--sf-dock-w', Math.round(w) + 'px');
      dockRoom(el.getBoundingClientRect().height + 8);
    }
    if (rested) { if (homeFits(el)) el.classList.remove('is-docked'); else { el.classList.add('is-docked'); pin(); } return; }   // after the lines: in its own place where it can be read there (AU-01)
    if (el.classList.contains('is-docked') && shortBars()) { pin(); return; }   // a very short window: docked until the lines end (LY-18)
    el.classList.remove('is-docked');   /* measured in its own place; the room under the content stays while measuring, or the page would shrink and the window jump back to its top */
    if (getComputedStyle(el).position === 'absolute') { dockRoom(0, true); return; }   // laid over a picture: it is in view with the picture
    var r = el.getBoundingClientRect(), hd = hdr && !hdr.hidden && getComputedStyle(hdr).position === 'sticky' ? hdr.getBoundingClientRect().bottom : 0;
    if (r.bottom <= foot() - 4 && r.top >= hd) return;   // its own place is in view
    el.classList.add('is-docked');   /* out of the flow first: the footer is then measured where it will be */
    pin();
  }
  /* Bring what has just arrived into view (answers, a feedback, the request that was opened). `last` comes into view as far as it can without the top of
     `first` being pushed out (so a feedback taller than the room is shown from its top). Nothing above `first` is left cut in half under the header.
     Used by every template, at every size where the page scrolls. Not called while a line is only playing: the page is moved for the
     learner only when something arrives (an item of the line that arrives under a scene's picture counts, T03, and the bridge's lesson and duties, DK-15). */
  function show(first, last, o) {   // o: { instant: no smooth scroll, for what was just drawn (the review list opened at a question); bar: the room ends above a
                                    // subtitle docked over the page (as clear() measures), for what arrives while a line plays (the bridge's duties, DK-15) }
    if (!first || !first.isConnected) return;
    last = last && last.isConnected ? last : first;
    /* in a very short window the footer scrolls with the page (LY-14). When an answer given from the keyboard has sent focus on to Next
       (focusNext), Next comes into view with what arrived, even where that pushes the top of a tall feedback above the window, so the
       focus is seen (WCAG 2.4.7; a11y review of Chapter 8, 6 Dec 2026). A tap or a click leaves no focus ring: the feedback keeps its top. */
    var key = keyedNext(), r = room(), a = first.getBoundingClientRect(), bar = o && o.bar && document.querySelector('.sf-subtitle.is-docked:not([hidden])');
    if (bar) r.bottom = Math.min(r.bottom, bar.getBoundingClientRect().top - 12);
    /* Not while keyboard focus rests on a header or footer control that scrolls with the page (a very short window, LY-17) and was not sent
       there by the answer itself: moving the page for what arrived would take the focused control out of the window (c2-ask's answers opening
       while the learner tabs through the footer, a11y review of #102, 7 Dec 2026; as TK-04's bring()). */
    if (!key && barFocus()) { var fv; try { fv = document.activeElement.matches(':focus-visible'); } catch (e) { fv = true; } if (fv) return; }   // keyboard focus only: a template's focusNext after a click shows no ring and lets the page move
    if (key) { var k = key.getBoundingClientRect(), z = last.getBoundingClientRect(), up = Math.max(0, k.bottom - r.bottom);
      /* only while some of what arrived (first to last) stays in view with it; where Next is far below all of it (the triangle's feedback
         sits over its answers, T08) the page keeps what arrived from its top, as after a click (UI and a11y reviews, 6 Dec 2026) */
      if (Math.min(Math.max(a.bottom, z.bottom) - up, r.bottom) - Math.max(a.top - up, r.top) < 48) key = null; else last = key; }
    var b = last.getBoundingClientRect(), d = 0;
    if (b.bottom > r.bottom) d = key ? b.bottom - r.bottom : Math.min(b.bottom - r.bottom, a.top - r.top);
    else if (a.top < r.top) d = a.top - r.top;
    var prev = first.previousElementSibling;
    if (d > 0 && prev) { var p = prev.getBoundingClientRect(), edge = r.top - 12;   /* edge = the header's lower edge: what is cut by it goes wholly under it */
      if (p.height > 0 && p.top - d < edge && p.bottom - d > edge) d = Math.max(d, Math.min(a.top - edge, p.bottom - edge)); }
    if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: (o && o.instant) || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  /* Whether keyboard focus is on a control in the header or footer while they scroll with the page (a very short window, LY-14): a screen
     that would move the page for something arriving leaves it, so the focused control stays in view (WCAG 2.4.7; the takeaways, TK-04). */
  function barFocus() { var a = document.activeElement, bar = a && a.closest ? a.closest('#hdr, #ftr') : null; return !!bar && getComputedStyle(bar).position === 'static'; }
  /* Whether el is wholly in view: under the header, above the footer and above a subtitle docked over the page. A screen that moves the page
     to bring something to the top of the room (show(el, main)) asks this first, so a page that only scrolls a little is not nudged for what
     the learner already sees (Chapter 3 on a tablet, 7 Dec 2026). */
  function clear(el) {
    if (!el || !el.isConnected) return true;
    var a = el.getBoundingClientRect(), r = room(), d = document.querySelector('.sf-subtitle.is-docked:not([hidden])'), b = d ? Math.min(r.bottom + 12, d.getBoundingClientRect().top) : r.bottom + 12;
    return a.top >= r.top - 12 && a.bottom <= b;
  }
  /* quiet: the review notice coming back after a warning has gone (clearNotice): shown as it was, but without its role, so a screen
     reader does not read it a second time (it was read when the visit began; LMS-23) */
  function notice(kind, quiet) {
    var map = {
      save: ['triangle-alert', 'alert', '<b>Your progress couldn’t be saved.</b> Check your connection. We’ll try again automatically.'],
      sound: ['triangle-alert', 'alert', '<b>Sound didn’t load.</b> Subtitles are on so you can keep going.'],
      review: ['info', 'status', '<b>You’re viewing this course in review mode.</b> Your answers and progress in this visit won’t be recorded.'],
      lms: ['triangle-alert', 'alert', '<b>This course isn’t connected to the learning platform.</b> Your progress and result won’t be recorded. Close this window and open the course again from the learning platform.']
    }[kind];
    if (!map) return;   // a kind it does not know (the return visit's "Welcome back" left the screen on 2 Dec 2026: the start gate says it, SH-07)
    if (kind === 'sound') {      // subtitles come on, the button shows it, and the choice is kept
      SF.state.subtitles = true; showSubs(); SF.state.save();
      var sb = ftr.querySelector('[data-act="subs"]'); if (sb) sb.setAttribute('aria-pressed', 'true');
    }
    var rank = { review: 2, sound: 3, save: 4, lms: 5 }, now = noticeBox.getAttribute('data-kind');
    if (now === kind || (!noticeBox.hidden && rank[now] > rank[kind])) return;      // one row: a warning is never replaced by a lesser message
    noticeBox.setAttribute('data-kind', kind);
    noticeBox.innerHTML = '<div class="sf-notice' + (map[1] === 'status' ? '' : ' sf-notice--warning') + '"' + (quiet ? '' : ' role="' + map[1] + '"') + '>' + ic(map[0]) + '<span class="sf-notice__text">' + map[2] + '</span></div>';
    noticeBox.hidden = false;
  }
  /* The review notice is information: it leaves when the learner goes on from the screen the start gate opened, and does not come back
     (LMS-23; the Style guide's Notice: information goes after the next screen change, warnings stay until solved). engine.js calls this when
     the screen changes; a warning holding the row then stays. */
  var reviewGone = false;
  function infoGone() { reviewGone = true; if (noticeBox.getAttribute('data-kind') === 'review') clearNotice('review'); }
  function clearNotice(kind) { if (!kind || noticeBox.getAttribute('data-kind') === kind) { setTimeout(function () { if (SF.scorm.viewOnly && !reviewGone && noticeBox.hidden) notice('review', true); }, 0);   /* review mode stays on view until the screen changes, quietly */
    noticeBox.hidden = true; noticeBox.innerHTML = ''; noticeBox.removeAttribute('data-kind'); } }

  return {
    init: function () {
      hdr = $('hdr'); ftr = $('ftr'); main = $('main'); overlay = $('overlay'); noticeBox = $('notice');
      ['animationstart', 'animationcancel', 'animationend'].forEach(function (t) { main.addEventListener(t, laterSync, true); });   // the button follows the screen (laterSync)
      ['animationend', 'transitionend'].forEach(function (t) { main.addEventListener(t, sayAgain, true); });   // the subtitle's line, once what arrives has arrived (sayAgain)
      document.addEventListener('click', function (e) { if (main.contains(e.target)) laterSync(); }, true);   // a press on the screen too: heard on the document, as a click listener on #main makes screen readers call the whole screen "clickable" (SH-41)
      document.addEventListener('click', onAction);
      document.addEventListener('keydown', onTipKey); document.addEventListener('pointerdown', onTipPress, true);
      document.addEventListener('focusout', onTipLeave); document.addEventListener('focusin', onTipFocus); document.addEventListener('mouseout', onTipLeave);
      /* the footer may come into the window (a very short window: it scrolls with the page), and the subtitle's own place may come into view */
      var again = 0; function redock() { if (again) return; again = requestAnimationFrame(function () { again = 0; var s = main.querySelector('.sf-subtitle'); if (s && !s.hidden) place(s); }); }
      window.addEventListener('resize', function () { if (roomLines) measureRoom(); });   // before the bar is placed again (redock waits a frame)
      window.addEventListener('resize', redock); window.addEventListener('scroll', redock, { passive: true });
      /* A very short window (LY-17): the page grows above the footer, which scrolls with it (cards arriving under a picture, the room under a
         docked subtitle), and would carry a footer control with keyboard focus out of the window. While such a control has focus, a frame loop
         brings it back in the frame the page's height changed; a learner's own scroll changes no height, so it is never undone (WCAG 2.4.7;
         a11y review of #96, 7 Dec 2026). Nothing else moves the page there. */
      var keeping = 0, focusAt = 0, movedAt = 0, tabAt = 0, viaTab = false, keys = /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/;   // the learner's own scroll: wheel, touch, scroll keys (as T03's scene)
      function moved(e) { if (e.type === 'keydown' && e.key === 'Tab') tabAt = Date.now(); else if (e.type !== 'keydown' || keys.test(e.key)) movedAt = Date.now(); }
      ['wheel', 'touchstart', 'keydown'].forEach(function (t) { window.addEventListener(t, moved, { passive: true }); });
      document.addEventListener('focusin', function () {
        if (!barFocus()) return; focusAt = Date.now(); viaTab = focusAt - tabAt < 500; if (keeping) return;
        var tall = document.documentElement.scrollHeight, seen = false;
        (function tick() {
          if (!barFocus()) { keeping = 0; return; }
          var a = document.activeElement, h2 = document.documentElement.scrollHeight;
          if (h2 !== tall) { tall = h2; var kb; try { kb = a.matches(':focus-visible'); } catch (e) { kb = true; }
            /* a control the learner could see a frame ago, or has just reached with Tab (its own scroll may still be on the way); never once
               they have scrolled the page themselves since, and never one a screen sent focus to below what arrived (LY-12: c2-ask's Next) */
            var ok = kb && movedAt <= focusAt && (seen || (viaTab && Date.now() - focusAt < 1500));
            var b = a.getBoundingClientRect(), d = !ok ? 0 : b.bottom > window.innerHeight ? b.bottom - window.innerHeight + 8 : b.top < 0 ? b.top - 8 : 0;
            if (d) window.scrollBy(0, d > 0 ? Math.ceil(d) : Math.floor(d)); }
          var r = a.getBoundingClientRect(); seen = r.top >= -1 && r.bottom <= window.innerHeight + 1;
          keeping = requestAnimationFrame(tick);
        })();
      });
      /* A control reached with Tab is not left under the header or the footer while they stay on the window, nor under a docked subtitle (AU-01).
         The page's scroll padding does this where the browser honours it when it brings a focused control into view; Firefox does not, so the
         course checks once that browser has scrolled (the last band of c1-who at 390 × 664 with wider text spacing: a11y review, 6 Dec 2026). */
      var tabbed = 0; document.addEventListener('keydown', function (e) { if (e.key === 'Tab') tabbed = Date.now(); }, true);
      main.addEventListener('focusin', function (e) { var tab = Date.now() - tabbed < 500; requestAnimationFrame(function () { var t = e.target; if (document.activeElement !== t || !t.matches(':focus-visible')) return;   // keyboard focus only: a tap never moves the page under the finger
        for (var f = t; f && f !== main; f = f.parentElement) if (getComputedStyle(f).position === 'fixed') return;   // drawn in a bar on the window (course home's player and Start on a phone): scrolling never moves it
        var s = main.querySelector('.sf-subtitle.is-docked'), b = t.getBoundingClientRect(), d = 0;
        if (s && !s.hidden) d = Math.max(0, b.bottom - (s.getBoundingClientRect().top - 8));   // clear of the docked bar, as tall as it is
        /* the header and the footer: only for Tab (focus a template moves on, as to a feedback, keeps the place SF.chrome.show() gave it), and
           never a tall control's top under the header */
        if (!d && tab) { var r = room(), low = r.bottom + 4, high = r.top - 4; if (b.bottom > low) d = Math.min(b.bottom - low, b.top - high); else if (b.top < high) d = b.top - high; }
        if (d) window.scrollBy(0, d > 0 ? Math.ceil(d) : Math.floor(d)); }); });
    },
    chapterList: chapterList, wireChapters: wireChapters, setHeader: setHeader, setFooter: setFooter, slot: slot, tool: tool, setNext: setNext, setNextLabel: setNextLabel, lightNext: lightNext, syncPause: syncPause,
    hideChrome: function () { hdr.hidden = true; ftr.hidden = true; },
    subtitle: function (line) { subLine = line; showSubs(true); }, subRoom: subRoom,
    notice: notice, clearNotice: clearNotice, infoGone: infoGone, show: show, clear: clear, barFocus: barFocus, keyedNext: keyedNext, room: room, rest: rest, place: replace, openStartOver: openStartOver,
    /* The one live region (SH-28). What it said is taken away again after a while: left there, browse mode read it once more after the footer
       ("You can continue." at the end of every screen, a question's verdict twice: NVDA, 9 Dec 2026; SH-43). Taking text away is not announced.
       Of what is announced in the same moment (within 50 ms) the last one is said, as before. keep: this one is said too, first: the choice
       a press made, before the feedback that the same press brings at once (SH-45); what was waiting from before the press is dropped, whichever of the two the press announced first. An empty announcement (a screen change) drops everything. */
    announce: function (t, keep) {
      var l = $('live'), n = (l._n = (l._n || 0) + 1);
      if (!t) { l._keep = l._last = null; l.textContent = ''; return; }
      if (!l._now) { l._now = {}; Promise.resolve().then(function () { l._now = null; }); }   // this moment: the task now running (a press and what it brings)
      if (keep) { l._keep = (l._keep ? l._keep + ' ' : '') + t; if (l._lastAt !== l._now) l._last = null; }   // what was waiting from before the press has had its moment; the feedback the same press brought stays
      else { l._last = t; l._lastAt = l._now; }
      l.textContent = '';
      setTimeout(function () {
        if (l._n !== n) return;
        var say = [l._keep, l._last].filter(Boolean).join(' '); l._keep = l._last = null; l.textContent = say;
        setTimeout(function () { if (l._n === n) l.textContent = ''; }, LIVE_FOR);
      }, 50);
    }
  };
})();
