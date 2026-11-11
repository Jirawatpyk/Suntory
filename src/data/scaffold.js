/* Builds the screen list in chapter order. A chapter file (ch4.js …) puts its screens in COURSE.built[n]; a chapter that has
   no file yet gets one placeholder screen, so the engine, locks and resume can still be tested. Loaded after the chapter files. */
COURSE.chapters.forEach(function (ch) {
  COURSE.screens.push({ id: 'c' + ch.n + '-intro', chapter: ch.n, template: 'intro', title: ch.title });
  if (COURSE.built[ch.n]) COURSE.built[ch.n].forEach(function (sc) { sc.chapter = ch.n; COURSE.screens.push(sc); });
  else COURSE.screens.push({ id: 'c' + ch.n + '-stub', chapter: ch.n, template: 'stub', title: 'Chapter ' + ch.n + ' screens',
    vo: [{ id: 'X' + ch.n + '-01', speaker: 'Narrator', text: 'Placeholder narration for chapter ' + ch.n + ', used to test the lock on Next.' }] });
});
(COURSE.questions || []).forEach(function (q, i, all) {
  q.chapter = 'A'; q.template = 'question'; q.title = 'Question ' + (i + 1); q.unlockNext = 'answered'; q.back = false;
  q.nextLabel = i === all.length - 1 ? 'See your result' : 'Next question';
  COURSE.screens.push(q);
});
COURSE.screens.push({ id: 'a-result', chapter: 'A', template: 'stub', title: 'Your result', note: 'The result, Review answers and Retake go here (template T06).' });
COURSE.screens.push({ id: 'z-stub', chapter: 'Z', template: 'stub', title: 'Final Takeaways', note: 'Takeaways and the closing screen go here (template T12).' });
