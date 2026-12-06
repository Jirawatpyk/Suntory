/* T07 Who do you think it is? Chapter 1 (board "Chapter 1 (redesign)", approved 5 Dec 2026; Style guide: WorkdayPanels, IdBadge, FeedbackPanel).
   Design: four picture panels, one person's ordinary working day each: tall panels side by side on a desktop and a tablet, bands on a phone.
   Each panel is one picture in depths (tools/scene-layers.py): the room (far), the person (near), what stands in front of them (front), and
   the person's yellow glow, unseen at rest. Each carries an ID badge on a small yellow clip, with name and role.
   - Arrival (first visit): the four open like shutters, in turn. The question is the page's heading but stays out of sight until it is asked.
   - While a person is introduced (a line with `who`): their panel widens, the picture pushes in flat, the person steps forward and settles,
     one glow, and their badge swings in (spot parallax: only the person moves on their own). The others narrow and dim.
   - The question (the last intro line): the four back to equal widths, the question word by word; the four are the choice buttons.
   - The press: a beat (your choice lifts and gets its tag), then the four fade out and come back beside the feedback panel (on a phone, as
     a row of tiles pinned under the header), the question on one line across the top.
   - The feedback (C1-07 to C1-09) word for word in the panel, no subtitle bar: a lens passes once over the four at "you can't tell by looking";
     the badges lift together at "Any of them"; on the revealed person's name their panel widens, they come nearer, one glow, a ring and the
     reveal badge, the others fade; at the last line the four come back; when it has been spoken, the research figure counts up.
   Nothing jumps (user, 6 Dec 2026, from side-by-side GIFs): as the question is asked the last subtitle and the strip fade out and the role
   lines the narrow badges hid unfold; at the press they fold away again instead of vanishing; and the feedback panel's height eases to each new line (and to the figure), so the
   four above it on a tablet move with it.
   Every motion is still within 5 s of its cue, none plays under reduced motion, Pause holds it (the waits below run on an animation's clock),
   and Replay plays the picture's motion again (motion.js PICTURE).

   Data: { id, template: 'character', unlockNext: 'answered',
           question,                                    // on-screen, the words of the last intro line (the h1)
           people: [{ name, role, scene, pic? }, …],    // role "Title · Department": the department goes on its own line; pic: not used here (course home's faces)
             scene: { far, near, glow, front?, x }      // the picture's layers, each the picture's size; x: where the person stands, % across
           intro: [line, …],                            // spoken before the choice; a line with `who: k` introduces person k
           vo: [line, …],                               // spoken after the choice, the same for every choice; shown in the panel word for word
           reveal: k, revealAt: lineIndex,              // the person revealed, and the vo line that names them (the reveal lands on the name)
           lead, revealBadge,                           // optional, on screen only: the strip while the four are introduced; the revealed badge
           fact: { text, source, cite, note } }         // optional, on screen only: a research figure, after the last line
   Rules: one press chooses and the choice cannot be changed; no choice is wrong and nothing is scored; the answer is saved as the
   person's index ('0' to '3'); 'i' means the intro has been heard and no choice is in yet. */
(function () {
  'use strict';
  var h = SF.h, PROMPT = 'Choose one person.', WAIT = 'Listen, then continue.';
  SF.templates.character = {
    layout: 'story', ownAudio: true, mainClass: 't-main--wd',
    check: function (sc, stop, warn, line) {
      if (!sc.question) stop('no question');
      if (!Array.isArray(sc.people) || sc.people.length < 2) stop('people: at least two');
      sc.people.forEach(function (p, k) {
        if (!p || !p.name || !p.role) stop('person ' + (k + 1) + ' needs a name and a role');
        var s = p && p.scene;
        if (!s || ['far', 'near', 'glow'].some(function (d) { return typeof s[d] !== 'string' || !s[d]; })) stop('person ' + (k + 1) + ' needs a scene { far, near, glow, front? }');
        else if (s.front !== undefined && (typeof s.front !== 'string' || !s.front)) stop('person ' + (k + 1) + ': scene.front must be a picture');
        if (s && s.x !== undefined && !(s.x >= 0 && s.x <= 100)) stop('person ' + (k + 1) + ': scene.x must be 0 to 100');
      });
      if (!Array.isArray(sc.intro) || !sc.intro.length) stop('no intro lines'); else sc.intro.forEach(function (l) { line(l, 'an intro line'); if (l && 'who' in l && !(l.who >= 0 && l.who < sc.people.length)) stop(l.id + ': who must be the index of a person'); });
      if (sc.intro && sc.intro.length && sc.intro[sc.intro.length - 1].text !== sc.question) warn('the question is not the words of the last intro line');
      if (!Array.isArray(sc.vo) || !sc.vo.length) stop('no feedback lines');
      if (!(sc.reveal >= 0 && sc.reveal < sc.people.length)) stop('reveal must be the index of a person');
      if (!(sc.revealAt >= 0 && sc.revealAt < sc.vo.length)) stop('revealAt must be the index of a feedback line');
      else if (sc.people[sc.reveal] && SF.words.startOf(sc.people[sc.reveal].name, sc.vo[sc.revealAt].text) < 0) warn('the reveal line does not say the name: the reveal lands at its start');
      if (sc.fact && !(sc.fact.text && sc.fact.source)) stop('fact needs a text and a source');
    },
    render: function (sc, ctx) {
      var saved = ctx.answer, pick = /^\d$/.test(saved || '') && +saved < sc.people.length ? +saved : null, heard = saved === 'i';
      var first = pick === null && !heard && !ctx.seen, revealed = false, bridge = false;
      var text = sc.vo[0].text, cut = text.indexOf('. ') + 1;
      var ANY = SF.words.startOf('Any of them', text);
      var REV = Math.max(0, SF.words.startOf(sc.people[sc.reveal].name, sc.vo[sc.revealAt].text));   // the reveal lands on the name ("it's Erica")

      /* the picture in depths: the room, the person (who steps forward), their glow (over them, as light: VT-12), what stands in front of them */
      function scene(p) {
        var s = p.scene, img = function (src, cls) { return '<img class="' + cls + '" src="' + h(SF.asset(src)) + '" alt="" decoding="async">'; };
        /* the frame clips the picture's push (103%): the scaled picture never adds to the panel's own overflow */
        return '<span class="t-wd__frame" aria-hidden="true"><span class="t-wd__pic"' + (s.x !== undefined ? ' style="--x:' + s.x + '%"' : '') + '>' + img(s.far, 't-wd__far') +
          '<span class="t-wd__near">' + img(s.near, 't-wd__person') + img(s.glow, 't-wd__glow') + '</span>' + (s.front ? img(s.front, 't-wd__front') : '') + '</span></span>';
      }
      function role(r) { return r.split(' · ').map(function (x, i) { return i ? '<span class="t-wd__dept"><span class="sf-visually-hidden">, </span>' + h(x) + '</span>' : h(x); }).join(''); }
      ctx.main.innerHTML = '<div class="t-wd' + (first ? ' is-first' : ' is-met-all') + '">' +
        '<div class="t-wd__top">' + (sc.lead ? '<span class="t-wd__lead sf-eyebrow sf-eyebrow--lg" aria-hidden="true">' + h(sc.lead) + '</span>' : '') +
        '<h1 id="who-q" class="t-wd__q" aria-label="' + h(sc.question) + '">' + SF.motion.words(sc.question) + '</h1></div>' +
        '<div class="t-wd__stage"><div class="t-wd__panels" role="group" aria-labelledby="who-q">' + sc.people.map(function (p, k) {
          return '<button type="button" class="t-wd__panel" data-k="' + k + '" aria-pressed="false">' + scene(p) +
            '<span class="t-wd__badge"><span class="t-wd__tags" aria-hidden="true"></span>' +
            '<span class="t-wd__card"><span class="t-wd__clip" aria-hidden="true"></span><span class="t-wd__name">' + h(p.name) + '</span><span class="sf-visually-hidden">, </span><span class="t-wd__role">' + role(p.role) + '</span></span></span>' +
            '<span class="t-wd__sr sf-visually-hidden"></span></button>'; }).join('') +
        '</div><div class="t-wd__sweep" aria-hidden="true"><span class="t-wd__mover"><span class="t-wd__lens">' + SF.icon('search') + '</span></span></div></div>' +
        '<div class="t-wd__sub" data-subtitles></div><div class="t-wd__fb"></div></div>';
      var root = ctx.main.querySelector('.t-wd'), panels = [].slice.call(root.querySelectorAll('.t-wd__panel')), group = root.querySelector('.t-wd__panels'), fb = root.querySelector('.t-wd__fb');
      SF.motion.index(group, '.t-wd__panel');

      /* A wait that Pause holds: it runs on an animation's clock (as motion.countUp's), so a held screen waits with it. Motion off: at once.
         The clock has no keyframes (it changes nothing) and runs on the lens's layer, which holds no control: motion.hold() ends at once a
         just-started animation on anything holding a control (nothing held may be unseen yet focusable), which would end the wait too. */
      var clock = root.querySelector('.t-wd__sweep');
      function wait(ms, fn) {
        if (!SF.motion.on() || !clock.animate) { fn(); return; }
        clock.animate(null, { duration: ms }).finished.then(function () { if (root.isConnected && ctx.isCurrent()) fn(); }, function () { /* cancelled with its screen */ });
      }
      /* Something on the screen fades where it was: a copy of it, hidden from everyone, over its place (or, docked, where the bar is docked),
         from the opacity it has now (a docked bar may be fading home already, chrome.js rest()). */
      function fadeCopy(el, ms) {
        var cs = getComputedStyle(el), g = el.cloneNode(true), from = +cs.opacity;
        g.removeAttribute('aria-live'); g.setAttribute('aria-hidden', 'true'); g.classList.add('t-wd__leaving'); g.classList.remove('is-docked');   // never taken for the bar (chrome.js looks for a docked one)
        if (cs.position === 'fixed') { var b = el.getBoundingClientRect(); g.style.position = 'fixed'; g.style.left = b.left + 'px'; g.style.top = b.top + 'px'; g.style.width = b.width + 'px'; g.style.bottom = 'auto'; g.style.margin = '0'; }
        if (cs.position !== 'fixed') { g.style.position = 'absolute'; g.style.left = el.offsetLeft + 'px'; g.style.top = el.offsetTop + 'px'; g.style.width = el.offsetWidth + 'px'; g.style.margin = '0'; }
        el.after(g);
        var gone = function () { g.remove(); };
        g.animate([{ opacity: from }, { opacity: 0 }], { duration: ms, easing: SF.motion.token('--sf-ease-out'), fill: 'forwards' }).finished.then(gone, gone);
      }
      /* the feedback panel goes from the height it had to its new one (a line, the figure), so nothing near it jumps; the words fade in as before.
         Pause ends it at once (data-finish-on-hold on the panel): a held panel is never cut. */
      var room = null;
      function grow(box, from) {
        if (room) { room.cancel(); room = null; }
        if (from === null) return;   // a panel just made (or motion off): no layout is read, so WebKit sizes the step-aside's grid afresh (it kept the old height)
        room = SF.motion.room(box, from);
      }
      /* the tracks: equal, or the one in focus wider (columns on a desktop and a tablet, rows on a phone); never wider than its share, so a
         badge can never push a panel off the screen */
      var PHONE = matchMedia('(max-width: 767px)'), last = [null];
      function tracks(k, wide, narrow) {
        last = [k, wide, narrow];
        if (!wide && PHONE.matches && !root.classList.contains('is-chosen')) wide = '2fr';
        group.style.setProperty('--tracks', panels.map(function (_, j) { return 'minmax(auto, ' + (k === null || k < 0 ? '1fr' : j === k ? (wide || '2.6fr') : (narrow || '1fr')) + ')'; }).join(' '));
      }
      tracks(null);
      /* a band is never shorter than its badge (a phone, before the choice; course.css): a short phone, or wider text spacing (WCAG 1.4.12),
         makes the four taller and the page scrolls, instead of cutting the cards (a11y review, 6 Dec 2026). Each badge's height is read as it
         changes (a role line folding, a tag, the text's spacing), without its transforms (the swing, the hop). */
      if (window.ResizeObserver) {
        var stage = root.querySelector('.t-wd__stage'), fits = panels.map(function () { return 0; });
        var fit = new ResizeObserver(function (es) {
          if (!root.isConnected) { fit.disconnect(); return; }
          es.forEach(function (e) { var s = e.borderBoxSize && e.borderBoxSize[0], b = Math.ceil(s ? s.blockSize : e.target.offsetHeight), pn = e.target.parentNode;
            fits[panels.indexOf(pn)] = b; pn.style.setProperty('--fit', b + 'px'); });
          stage.style.setProperty('--fits', fits.reduce(function (a, b) { return a + b; }, 0) + 'px');   // all four: the stage's own floor
        });
        panels.forEach(function (p) { fit.observe(p.querySelector('.t-wd__badge')); });
      }
      /* a window crossing the phone width (a tablet turned) takes the other layout's shares at once; the listener goes with its screen */
      function turned() { if (!root.isConnected) { PHONE.removeEventListener('change', turned); return; } tracks(last[0], last[1], last[2]); pin(); }
      /* the phone's tiles are pinned under the header; where the header scrolls away (a short window) they are pinned to the top */
      function pin() { root.style.setProperty('--wd-hdr', ctx.stickyHeader() ? '115px' : '-6px'); }
      if (PHONE.addEventListener) PHONE.addEventListener('change', turned);
      function resized() { if (!root.isConnected) { removeEventListener('resize', resized); return; } pin(); }   // a phone turned after the choice: the header may stop being pinned
      addEventListener('resize', resized);

      /* What the four show follows a few facts (who is introduced, who has been met, the reveal, the bridge); paint() draws them, and the
         tracks ease to their new shares (course.css). On a return after choosing (quiet) the end state is drawn at once and nothing is
         played again. */
      var curK = -1, met = {}, quiet = pick !== null, drawn = false;   // drawn: the screen's first state is in (nothing eases into it)
      function paint() {
        root.classList.toggle('has-current', curK >= 0); root.classList.toggle('is-bridge', bridge);
        panels.forEach(function (c, j) { c.classList.toggle('is-current', j === curK); c.classList.toggle('is-met', !!met[j]); });
        if (curK >= 0) tracks(curK); else if (revealed && !bridge) tracks(sc.reveal, '2.2fr', '.7fr'); else tracks(null);
        mark();
      }
      function swap(then) { paint(); if (then) then(); }
      function current(k) { if (k === curK) return; curK = k; if (k >= 0) met[k] = true; swap(); }
      function mark() {
        panels.forEach(function (c, k) {
          var mine = k === pick, rev = revealed && k === sc.reveal, words = [];
          c.setAttribute('aria-pressed', String(mine)); c.disabled = pick !== null;
          if (ctx.listening && pick === null) { c.setAttribute('aria-disabled', 'true'); c.setAttribute('aria-describedby', 'ftr-status'); } else { c.removeAttribute('aria-disabled'); c.removeAttribute('aria-describedby'); }   // the reason, "Listen, then choose."
          c.classList.toggle('is-revealed', rev); c.classList.toggle('is-faded', revealed && !bridge && !rev);
          if (mine) words.push('your choice'); if (rev) words.push('it was ' + sc.people[k].name);
          c.querySelector('.t-wd__sr').textContent = words.length ? ', ' + words.join(', ') : '';
          c.querySelector('.t-wd__tags').innerHTML = (mine ? '<span class="sf-badge sf-badge--tag">Your choice</span>' : '') + (rev ? '<span class="sf-badge t-wd__it">' + h(sc.revealBadge || 'It was ' + sc.people[k].name) + '</span>' : '');
        });
        root.classList.toggle('is-ask', pick === null && !ctx.listening);
      }
      /* The panel holds the feedback lines word for word (no subtitle bar for them): the first sentence as its head, each line as it is
         spoken. It is drawn once; each later line is added to it (drawing it again would replay its fade-in). */
      function panel(upTo) {
        var box = fb.querySelector('.t-wd__panel-fb'), from = box && !quiet && SF.motion.on() ? box.getBoundingClientRect().height : null;   // as it is now, part way through an easing too
        if (!box) { fb.innerHTML = '<div class="sf-feedback sf-feedback--guide t-wd__panel-fb" data-finish-on-hold><div class="sf-feedback__head">' + h(cut > 0 ? text.slice(0, cut) : text) + '</div></div>'; box = fb.firstChild; }
        for (var j = box.querySelectorAll('[data-line]').length; j <= upTo; j++) {
          var t = j === 0 ? (cut > 0 ? text.slice(cut + 1) : '') : sc.vo[j].text;
          box.insertAdjacentHTML('beforeend', '<p class="sf-feedback__body' + (j && j === upTo ? ' is-arriving' : '') + '" data-line="' + j + '"' + (t ? '' : ' hidden') + '>' + h(t) + '</p>');
        }
        grow(box, from);
      }
      /* The research figure, once the bridge line has been spoken (GUIDE 04 and 08: reading must not compete with listening). Its two
         numbers count up (not on a return after choosing: the end state at once, bug hunt of 5 Dec 2026); its words stay word for word. */
      function fact() {
        var f = sc.fact; if (!f || fb.querySelector('.t-wd__fact')) return;
        var from = !quiet && SF.motion.on() && !PHONE.matches ? fb.firstChild.getBoundingClientRect().height : null;   // not on a phone: Next opens with it and the footer shrinks, so a room held back there let the page hop up (ui review); it is brought into view instead
        var parts = f.text.split(/(\d[\d,]*(?:\.\d+)?(?: months)?|US\$[\d,]+)/);
        fb.firstChild.insertAdjacentHTML('beforeend', '<p class="sf-feedback__fact t-wd__fact">' + parts.map(function (s, i) { return i % 2 ? '<b class="t-wd__fig">' + (quiet ? h(s) : SF.motion.countUp.figure(s)) + '</b>' : h(s); }).join('') +
          ' <span>Source: ' + h(f.source) + (f.cite ? '<span class="t-wd__cite">, <cite>' + h(f.cite) + '</cite></span>' : '') + (f.note ? ' (' + h(f.note) + ')' : '') + '.</span></p>');
        grow(fb.firstChild, from);
        [].forEach.call(fb.querySelectorAll('.t-countup'), function (el, i) { SF.motion.countUp.count(el, 300 + i * 500); });
        view();   // on a phone it is below the fold when Next opens
      }
      var shown = -1;
      function upTo(j) {
        if (j <= shown) return; shown = j; panel(j);
        if (j > sc.revealAt) reveal();
        if (j === sc.vo.length - 1 && !bridge) { reveal(); bridge = true; swap(); }   // they all look normal: the four come back
        view();
      }
      /* the reveal's motion ends with its class once played (by 3.1 s), so a Replay, which restarts the picture's motions with the narration from
         C1-07, does not play the reveal again a line before the name (code review, 5 Dec 2026); at rest the revealed person stays nearer */
      function reveal() {
        if (revealed) return; revealed = true;
        swap(function () { if (quiet) return; root.classList.add('is-revealing'); wait(3200, function () { root.classList.remove('is-revealing'); }); });
      }
      /* a new line (and the figure) is brought into view once the panel's room has opened: on a phone the panel grows below the fold, with no subtitle bar */
      function view() { wait(Math.max(500, SF.motion.ms('--sf-dur-arrive') + 50), function () { var box = fb.firstChild; if (box && box.isConnected) SF.chrome.show(box, box.lastElementChild || box); }); }   // after the line's fade-in; held by Pause
      function cue(cls) { root.classList.remove(cls); void root.offsetWidth; root.classList.add(cls); }
      function ask() { roles(function () { root.classList.remove('is-first'); root.classList.add('is-met-all'); mark(); }); if (!ctx.seen) ctx.status(PROMPT); }
      function open() {
        if (pick === null) { heard = true; ctx.answer = 'i'; }
        var bar = SF.motion.on() && ctx.main.querySelector('.t-wd__sub > .sf-subtitle:not([hidden])'); if (bar && bar.textContent) fadeCopy(bar, SF.motion.ms('--sf-dur-base'));   // the last line fades as the question comes
        roles(function () { current(-1); SF.chrome.subtitle(null); ask(); }); SF.chrome.announce(PROMPT);
      }
      /* The four step aside for the feedback: a quick fade out where they are, then in at their new place. Squeezing them across changed
         their height and width together, so the pictures seemed to zoom and the question re-wrapped half way (user, 5 Dec 2026). */
      function arrange(fresh) {
        root.classList.remove('is-first', 'is-ask', 'is-picked');
        pin();
        if (!fresh || !SF.motion.on()) { root.classList.add('is-met-all', 'is-chosen'); return; }
        root.classList.add('is-leaving');
        wait(170, function () { root.classList.remove('is-leaving'); root.classList.add('is-met-all', 'is-chosen', 'is-arriving'); wait(600, function () { root.classList.remove('is-arriving'); }); });
      }
      function feedback(announce) {
        current(-1); arrange(!!announce);
        ctx.main.classList.add('sf-main--worded');
        upTo(0);
        if (announce) SF.chrome.announce(sc.vo[0].text);
        var swept = false, any = false;
        ctx.listen(sc.vo, WAIT, function () { sc.vo.forEach(function (l, j) { upTo(j); }); reveal(); mark(); fact(); ctx.done(arguments[0]); },
          { before: mark,
            onLine: function (l, j) {
              if (j > 0 && announce !== null) SF.chrome.announce(sc.vo[j].text);
              upTo(j);
              if (j === 0 && !swept && announce !== null) { swept = true; wait(520, function () { cue('is-sweep'); }); }   // the lens once the four are in their new place
            },
            onProgress: function (l, j, p) { if (j === sc.revealAt && p >= REV) reveal(); if (j === 0 && !any && announce !== null && ANY >= 0 && p >= ANY) { any = true; cue('is-any'); } } });
      }
      /* A role line that the press hides (a narrow badge keeps only the name) folds away instead of vanishing, and one the question shows
         unfolds, from wherever it is; it is read as part of the name either way. While the four are introduced a badge changes at once, at the
         line's start (MO-10: nothing on a badge changes half way through the widening).
         roles(change) makes the change and eases each role line whose state it turned; a change made inside another is part of it. */
      var ROLES = [].slice.call(root.querySelectorAll('.t-wd__role')), nest = 0;
      function open1(r) { var f = r.classList.contains('t-wd__role--fold'); if (f) r.classList.remove('t-wd__role--fold'); var o = getComputedStyle(r).position !== 'absolute'; if (f) r.classList.add('t-wd__role--fold'); return o; }   // what the classes ask for now
      function roles(change) {
        if (nest || !drawn || !SF.motion.on()) { nest++; try { change(); } finally { nest--; } return; }
        var was = ROLES.map(function (r) { var o = r.__dir ? r.__dir === 'in' : open1(r); return [o, o || r.__dir ? r.getBoundingClientRect().height : 0]; });   // a hidden line is 1 px of clip: it starts from nothing
        nest++; try { change(); } finally { nest--; }
        ROLES.forEach(function (r, k) { var o = open1(r); if (o !== was[k][0]) ease(r, o, was[k][1]); });
      }
      function ease(r, open, h) {
        if (r.__fold) r.__fold.cancel();
        r.classList.add('t-wd__role--fold'); r.__dir = open ? 'in' : 'out';
        var top = open ? Math.ceil(r.scrollHeight * 1.5) : 0;   // a ceiling, not a height: the four may still be widening, so its own height can change as it opens
        var a = r.__fold = r.animate([{ maxHeight: (open && !h ? 0 : h) + 'px', opacity: open && !h ? 0 : 1 }, { maxHeight: top + 'px', opacity: open ? 1 : 0 }], { duration: SF.motion.ms('--sf-dur-arrive'), easing: SF.motion.token('--sf-ease-out'), fill: 'forwards' });
        var end = function () { if (r.__fold !== a) return; r.__fold = null; r.__dir = null; r.classList.remove('t-wd__role--fold'); a.cancel(); };
        a.finished.then(end, end);
      }
      group.addEventListener('click', function (e) {
        var c = e.target.closest('.t-wd__panel'); if (!c || ctx.listening || pick !== null || c.getAttribute('aria-disabled') === 'true') return;
        pick = +c.getAttribute('data-k'); ctx.answer = String(pick);
        /* a beat before the feedback: your choice lifts with its tag, so the guess registers (GUIDE 04 and 08; 0.9 s as Chapter 7). The others
           are not dimmed: the next line says any of them could be the one (GUIDE 08, second review). */
        roles(function () { mark(); root.classList.remove('is-ask'); root.classList.add('is-picked'); }); ctx.focusNext(); ctx.status(WAIT);   // the footer's reason changes with the press, not after the beat (a11y review)
        wait(900, function () { feedback(true); });
      });

      if (pick !== null) { root.classList.add('is-chosen'); ctx.main.classList.add('sf-main--worded'); sc.vo.forEach(function (l, j) { upTo(j); }); reveal(); fact(); feedback(null); }   // chose on an earlier visit: the end state at once
      else if (first) ctx.listen(sc.intro, 'Listen, then choose.', open, { before: mark, onLine: function (l, j) { var w = sc.intro[j] && sc.intro[j].who; current(w >= 0 ? w : -1); } });
      else ask();   // the intro is never replayed on a return
      drawn = true;
    }
  };
})();
