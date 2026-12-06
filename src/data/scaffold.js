/* Builds the screen list: the chapters in order, then the sections (COURSE.sections). A chapter file (ch4.js …) puts its screens in
   COURSE.built[n], a section's file in COURSE.built[key]; a chapter or section that has no file yet gets one placeholder screen, so the
   engine, locks and resume can still be tested. Loaded after the chapter files.
   The placeholders of the takeaways and the closing screen already have the ids their real screens will keep (t-takeaways, z-closing):
   progress saved on one carries over when it is built. Progress saved on z-stub (the one placeholder before 1 Dec 2026) resumes on z-closing (SH-08). */
COURSE.chapters.forEach(function (ch) {
  COURSE.screens.push({ id: 'c' + ch.n + '-intro', chapter: ch.n, template: 'intro', title: ch.title, status: 'Select Next to begin.' });
  if (COURSE.built[ch.n]) COURSE.built[ch.n].forEach(function (sc) { sc.chapter = ch.n; COURSE.screens.push(sc); });
  else COURSE.screens.push({ id: 'c' + ch.n + '-stub', chapter: ch.n, template: 'stub', title: 'Chapter ' + ch.n + ' screens',
    vo: [{ id: 'X' + ch.n + '-01', speaker: 'Narrator', text: 'Placeholder narration for chapter ' + ch.n + ', used to test the lock on Next.' }] });
});
(function () {
  var STUB = {
    takeaways: { id: 't-takeaways', title: 'Final Takeaways', note: 'The takeaways go here (template T12).' },
    closing: { id: 'z-closing', title: 'Closing', note: 'The closing screen and Finish go here (template T12).' }
  };
  COURSE.sections.forEach(function (sec) {
    var add = function (sc) { sc.chapter = sec.key; COURSE.screens.push(sc); };
    if (sec.key === 'assessment') {
      if (COURSE.assessIntro) add(COURSE.assessIntro);   // the opening: the brief and the ten cases, before question 1 (AI-01)
      (COURSE.questions || []).forEach(function (q, i, all) {
        q.template = 'question'; q.title = 'Question ' + (i + 1); q.unlockNext = 'answered'; q.back = false;
        q.nextLabel = i === all.length - 1 ? 'See your result' : 'Next question';
        add(q);
      });
      add({ id: 'a-result', template: 'result', title: 'Your result', unlockNext: 'answered' });
    } else if (COURSE.built[sec.key]) COURSE.built[sec.key].forEach(add);
    else if (STUB[sec.key]) add({ id: STUB[sec.key].id, template: 'stub', title: STUB[sec.key].title, note: STUB[sec.key].note });
  });
})();
