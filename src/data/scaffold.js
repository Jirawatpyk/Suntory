/* Builds the screen list in chapter order. A chapter file (ch4.js …) puts its screens in COURSE.built[n]; a chapter that has
   no file yet gets one placeholder screen, so the engine, locks and resume can still be tested. Loaded after the chapter files. */
COURSE.chapters.forEach(function (ch) {
  COURSE.screens.push({ id: 'c' + ch.n + '-intro', chapter: ch.n, template: 'intro', title: ch.title });
  if (COURSE.built[ch.n]) COURSE.built[ch.n].forEach(function (sc) { sc.chapter = ch.n; COURSE.screens.push(sc); });
  else COURSE.screens.push({ id: 'c' + ch.n + '-stub', chapter: ch.n, template: 'stub', title: 'Chapter ' + ch.n + ' screens',
    vo: [{ id: 'X' + ch.n + '-01', speaker: 'Narrator', text: 'Placeholder narration for chapter ' + ch.n + ', used to test the lock on Next.' }] });
});
COURSE.screens.push({ id: 'a-stub', chapter: 'A', template: 'stub', title: 'Final Assessment', note: 'The 10 questions go here (template T05).' });
COURSE.screens.push({ id: 'z-stub', chapter: 'Z', template: 'stub', title: 'Final Takeaways', note: 'Takeaways and the closing screen go here (template T12).' });
