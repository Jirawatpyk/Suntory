/* Scaffold screens: a chapter intro plus one placeholder per chapter, so the engine, locks and resume can be tested.
   Each chapter file (ch1.js …) replaces its part of this list when its screens are built. */
COURSE.chapters.forEach(function (ch) {
  COURSE.screens.push({ id: 'c' + ch.n + '-intro', chapter: ch.n, template: 'intro', title: ch.title });
  COURSE.screens.push({ id: 'c' + ch.n + '-stub', chapter: ch.n, template: 'stub', title: 'Chapter ' + ch.n + ' screens',
    vo: [{ id: 'X' + ch.n + '-01', speaker: 'Narrator', text: 'Placeholder narration for chapter ' + ch.n + ', used to test the lock on Next.' }] });
});
COURSE.screens.push({ id: 'a-stub', chapter: 'A', template: 'stub', title: 'Final Assessment', note: 'The 10 questions go here (template T05).' });
COURSE.screens.push({ id: 'z-stub', chapter: 'Z', template: 'stub', title: 'Final Takeaways', note: 'Takeaways and the closing screen go here (template T12).' });
