/* Course settings and chapter list. Each chapter file (ch4.js …) adds its screens to COURSE.built; scaffold.js puts them in order.
   Chapter minutes are DxT estimates until the voice-over is recorded (on-screen text only). */
window.COURSE = {
  title: 'Fraud Prevention',
  org: 'Suntory Beverage & Food Asia',
  subtitle: 'Ethics & Compliance · Suntory Beverage & Food Asia',
  helpContact: 'MySU helpdesk',            // placeholder until Suntory names the contact
  minutes: 35,
  clues: 6,
  home: {
    headline: 'Fraud rarely looks like a crime.',
    intro: 'Meet Erica, everyone’s most trusted colleague. Spot the warning signs, decide what you would do, and learn when and how to speak up.'
  },
  chapters: [
    { n: 1, title: 'Fraud Isn’t Always Obvious', min: 3 },
    { n: 2, title: 'Why Good People Commit Fraud', min: 3 },
    { n: 3, title: 'Review and Approval Carry Responsibility', min: 4 },
    { n: 4, title: 'Meet Erica', min: 2 },
    { n: 5, title: 'Red Flags', min: 6, hook: 'Watch closely. Nothing looks wrong.' },
    { n: 6, title: 'Case Studies', min: 4 },
    { n: 7, title: 'Everyday Fraud', min: 3 },
    { n: 8, title: 'If You Notice Something', min: 5 }
  ],
  assessment: { title: 'Final Assessment · 10 scenarios', min: 6 },
  built: {},      // chapter number -> its screens, filled by ch4.js …
  screens: []
};
