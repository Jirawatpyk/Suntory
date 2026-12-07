/* Chapter 4 as it was built with T03 (board "Chapter 4: meet Erica", 3 Dec 2026), kept as a test fixture once the chapter moved to its own
   template (T17, 7 Dec 2026): it is the one data set that uses the scene features no built screen uses any more (a trait in the storyboard's
   words, traits under a lesson card, an item's width, a taller cut with a character's place in it), so SC-01, SC-03, SC-06, SC-07 and LY-19 are
   still tested on a real scene. Its lines are C4-01 to C4-05, word for word; the nearer picture of c4-trust is now the office itself.
   inject(page) puts these two screens in place of c4-meet and c4-trust in an open course (same ids, same place in the course). */
'use strict';
const OFFICE = 'media/img/bg-ap-desk.webp', NEAR = OFFICE;
const ERICA = 'media/img/erica-home.webp';   // asset E-01: holding a folder, friendly smile
const SCREENS = [
    { id: 'c4-meet', template: 'scene', title: 'Meet Erica', bg: OFFICE, cut: { phone: '3 / 2', upright: '1 / 1' },
      cast: [{ img: ERICA, left: 43, bottom: 2, height: 88, shadow: { left: 41, width: 16 }, cut: { upright: 55 } }],
      alt: 'Erica stands in an open-plan office, holding a folder and smiling.',
      vo: [
        /* the fourth tag is the storyboard's "Never takes leave", for the words "She hasn't taken a proper holiday in years" (decided on the board) */
        { id: 'C4-01', speaker: 'Narrator', text: 'This is Erica. Fourteen years with the company. Reliable. Helpful. She hasn’t taken a proper holiday in years.',
          traits: { items: ['Fourteen years with the company', 'Reliable', 'Helpful', { text: 'Never takes leave', at: 'She hasn’t taken a proper holiday' }], left: 20, top: 14, width: 23, upright: { left: 4, top: 14 } }, keep: true },
        { id: 'C4-02', speaker: 'Erica', text: 'Leave it with me. I’ll sort it out.', bubble: { left: 57, top: 9, side: 'left', upright: { left: 68, top: 12 } } },
        { id: 'C4-03', speaker: 'Colleague', text: 'If Erica approved it, it must be okay.', bubble: { left: 74, top: 3, upright: { left: 68, top: 3 } } }
      ] },
    { id: 'c4-trust', template: 'scene', title: 'Trust is never a control', bg: NEAR, cut: { phone: '16 / 9', upright: '1 / 1' },
      cast: [{ img: ERICA, left: 38, bottom: -80, height: 172, cut: { upright: 64 } }],   // nearer: from the waist up
      alt: 'Erica in the same office, seen nearer, from the waist up.',
      vo: [
        { id: 'C4-04', speaker: 'Narrator', text: 'Trust is a good thing. But trust is never a control. An earlier approval – even Erica’s – never replaces your own checks.',
          lesson: { text: 'Trust is never a control.', left: 5, top: 22, width: 31 }, keep: true },
        { id: 'C4-05', speaker: 'Narrator', text: 'Watch the requests and decisions that follow. Some may seem routine. Consider which checks are needed and whether anything deserves clarification.',
          traits: { items: ['Which checks are needed', 'Whether anything deserves clarification'], under: true } }
      ] }
];
const inject = (page) => page.evaluate((list) => { list.forEach(s => { const i = COURSE.screens.findIndex(x => x.id === s.id); COURSE.screens[i] = Object.assign({ chapter: COURSE.screens[i].chapter }, s); }); }, SCREENS);
module.exports = { SCREENS, inject };
