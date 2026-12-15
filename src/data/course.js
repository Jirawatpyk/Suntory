/* Course settings and chapter list. Each chapter file (ch4.js …) adds its screens to COURSE.built; scaffold.js puts them in order.
   Chapter minutes are DxT estimates until the voice-over is recorded (on-screen text only).
   `intro` is the one sentence on the chapter's opening screen: on-screen text only, drafted by DxT from the storyboard, not yet reviewed by Suntory.
   `goal` follows that sentence, after COURSE.goalLead ("You’ll be able to …"): what the learner will be able to do by the chapter's end, each
   tied to one of the course's five objectives (docs/scope.md). On-screen text only; DxT drafts, not yet reviewed by Suntory (board "Chapter
   openings", decided 10 Dec 2026, D1).
   `img` is the picture of the chapter's place on that screen (21:9); a chapter without one shows the text panel at full width.
   `spot` ([x, y, size], in the picture's own percent: its centre and the radius of the part kept bright, as a share of its width) is what
   the sentence names; on the opening the picture's edges darken around it and one soft light passes over it, in place of the band of light
   (MO-08; board D3). A chapter whose picture has no one thing to point at has none (4: Erica is the focus already; 6, 8).
   `who` is a character shown in front of that picture from the hips up (only where the chapter is about that person: Chapter 4).
   On a tall card (SH-35) course.css places her by her picture's shape (erica-home.webp, 420 × 1454): another character needs its own numbers there.
   `music` is the chapter's music loop (spec AU-18): 'calm' or 'tension' (files media/audio/music-calm.mp3, music-tension.mp3, made with Gemini). */
window.COURSE = {
  /* Recorded cue times, filled in after the voice-over is recorded: for a line, the second at which a phrase is spoken.
     { 'C2-05': [[2.51, 'Take one side away']] }. Two things need one (node tools/cues.cjs lists them): a phrase at which the screen shows
     something (a trait, a lesson, the side of the triangle that is taken away), and the words a subtitle changes at inside a line, on a
     desktop or a phone, where a short phrase its line has once stands for them. A line with no entry is timed evenly over its recording.
     The seconds come from the recordings: the end of the pause before the phrase (ffmpeg silencedetect), or, where there is none, the word's
     own time from test/fixtures/vo-words.json (tools/words.ps1). All set or checked against the words on 15 Dec 2026, and kept so by
     unit/timing.test.mjs. Two cues a word apart and under 0.2 s from each other share one entry. */
  timing: {
    'C1-02': [[4.33, 'If an invoice']],
    'C1-04': [[2.34, 'She makes sure']],
    'C1-07': [[3.09, 'Any of them'], [5.66, 'Fraud at work'], [9.74, 'often people everyone'], [12.55, 'It rarely looks'], [15.18, 'It usually looks']],
    'C1-08': [[1.37, 'Erica'], [2.32, 'Over the next']],
    'C2-01': [[3.04, 'opportunity and rationalisation']],
    'C2-02': [[1.94, 'A debt'], [2.66, 'A target'], [3.65, 'A family emergency']],
    'C2-03': [[2.31, 'A gap in a process'], [4.11, 'A check nobody does'], [6.07, 'A system one person controls']],
    'C2-04': [[5.03, '“I’ll pay it back.”'], [6.52, '“Everyone does it.”'], [7.97, '“I deserve this.”']],
    'C2-05': [[2.51, 'Take one side away']],
    'C2-09': [[4.78, 'We can’t see'], [7.24, 'we can design our processes']],
    'C3-01': [[3.08, 'But controls only work'], [8.72, 'Everyone has a part in preventing fraud.'], [11.44, 'Follow the required approval process'],
      [13.99, 'Keep records accurate'], [15.75, 'Protect your access'], [17.30, 'Disclose conflicts of interest'],
      [19.53, 'Where an independent check is required, make sure it happens.'], [23.79, 'If you review or approve a request'],
      [26.22, 'Understand its purpose'], [28.09, 'Examine the supporting information'], [30.33, 'Resolve anything unclear'],
      [33.58, 'Let’s see how you handle a busy morning']],
    'C3-02': [[2.79, 'For each one']],
    'C3-05': [[5.27, 'Verify that the'], [10.72, 'Record only what']],
    'C3-06': [[3.92, 'and changes to'], [8.41, 'Pause'], [9.46, 'Call the supplier on the number you already have – not the one in the email.'],
      [14.41, 'Ask Finance before any change goes through.']],
    'C3-07': [[2.94, 'A family relationship'], [8.06, 'managed'], [9.12, 'Pause the decision.'], [10.31, 'Follow the policy.'],
      [11.70, 'Seek guidance from Procurement or Compliance.'], [14.72, 'Quarter-end pressure does']],
    'C3-08': [[2.71, 'It’s never a routine click']],
    'C4-01': [[1.34, 'Fourteen years'], [3.65, 'Reliable'], [4.72, 'Helpful'], [5.75, 'She hasn’t taken a proper holiday']],
    'C4-04': [[2.19, 'Trust is never a control.'], [4.51, 'An earlier approval'], [8.03, 'your own checks']],
    'C4-05': [[4.99, 'Consider which checks'], [5.60, 'which checks are needed'], [6.96, 'whether anything deserves clarification']],
    'C5-10': [[3.31, 'Together, they’re worth a closer look.']],
    'C5-12': [[4.51, 'Each clue points']],
    'C5-13': [[4.55, 'like never taking'], [6.65, 'Other things you'], [12.32, 'and manual journal'], [15.38, 'A warning sign'],
      [20.39, 'Consider the circumstances']],
    'C6-01': [[2.55, 'Here are three']],
    'C6-03': [[2.93, 'added employees who didn’t exist'], [5.20, 'and paid their'], [5.45, 'paid their salaries'], [8.39, 'He could create'],
      [12.05, 'nobody noticed'], [13.13, 'for years']],
    'C6-04': [[5.10, 'with appropriate independent']],
    'C6-05': [[2.80, 'kept awarding contracts'], [5.98, 'In return, the'], [6.96, 'the supplier paid him in secret'], [9.26, 'and the company'],
      [10.02, 'paid inflated prices']],
    'C6-06': [[2.06, 'disclose conflicts and'], [6.69, 'These checks help']],
    'C6-07': [[4.32, 'That’s exactly why']],
    'C6-08': [[2.15, 'submitted the same taxi receipts'], [5.82, 'Small amounts'], [8.47, 'It added up']],
    'C6-09': [[3.14, 'Check the supporting evidence'], [6.96, 'even when you']],
    'C7-01': [[4.96, 'Some actions involve'], [8.06, 'Others weaken the'], [11.66, 'For each situation']],
    'C7-02': [[1.63, 'Your login is'], [7.55, 'Ask for the']],
    'C7-03': [[1.53, 'A family dinner']],
    'C7-04': [[1.65, 'Company accounts are']],
    'C7-05': [[5.66, 'been obtained'], [7.07, 'Disclosure keeps the'], [9.73, 'but does not']],
    'C7-06': [[5.30, 'Open the receipts']],
    'C7-07': [[3.57, 'Use company access and resources only as authorised,'], [7.53, 'record transactions accurately,'],
      [9.70, 'and complete the checks assigned to you before approving.'], [13.18, 'If something is unclear, pause and clarify before acting.']],
    'C8-01': [[5.97, 'Kestrel never seems'], [7.63, 'competitive quotes']],
    'C8-02': [[1.42, 'What if you’re wrong'], [2.86, 'What if it ruins'], [4.93, 'She’s always been kind']],
    'C8-03': [[3.19, 'fear'], [3.99, 'embarrassment'], [5.07, 'loyalty'], [6.26, 'But you don’t need proof'],
      [8.02, 'You only need a reasonable concern'], [10.42, 'and investigations are'], [10.70, 'investigations are handled']],
    'C8-04': [[0.33, 'speak to your manager'], [1.76, 'contact People and Culture'], [3.70, 'use the Speak Up hotline']],
    'C8-05': [[4.14, 'protects everyone'], [5.60, 'including colleagues who’ve']],
    'C8-07': [[2.10, 'controlled the supplier record'], [4.25, 'used it to submit invoices'], [5.26, 'invoices for services'],
      [8.71, 'She also confirmed'], [9.33, 'confirmed the services'], [10.88, 'arranged the payments'],
      [12.03, 'without the required independent checks'], [13.89, 'checks']],
    'C8-08': [[0.62, 'left the company'], [4.88, 'Your report was handled']],
    'C8-10': [[2.38, 'Setting up suppliers'], [3.83, 'processing invoices'], [5.47, 'releasing payments'], [6.70, 'are now done by different people'],
      [8.00, 'people']],
    'C8-11': [[1.68, 'seven years earlier']],
    'C8-12': [[2.21, 'verification that services'], [4.65, 'and separate payment'], [4.88, 'separate payment authorisation'],
      [10.31, 'Proper handovers'], [11.60, 'review of unusual transactions'], [15.19, 'opportunities to question']],
    'C9-01': [[5.41, 'exceptions'],
      [6.68, 'Submit accurate information, complete your assigned checks and raise concerns when something does not seem right.'],
      [11.92, 'something does not']],
    'C9-02': [[3.50, 'Following them and speaking up are everyone’s responsibility.']],
    'C9-03': [[1.51, 'you’ve done your checks']]
  },
  /* The language of every word in the course, set on the page at load (ST-02); a translated package changes it here, with its words. */
  lang: 'en-GB',
  title: 'Fraud Prevention',
  org: 'Suntory Beverage & Food Asia',
  subtitle: 'Ethics & Compliance · Suntory Beverage & Food Asia',
  lms: 'MySU',                            // the learning platform's name, said on the goodbye card ("Open the course again from MySU") only when the course found it (SH-39)
  /* The goodbye pair (SH-39): the light card after Leave course and after Finish in a review visit. Shell words, written by DxT (9 Dec 2026).
     {lms} is the platform's name above, {n} the number of chapters, {done} the chapters done. */
  bye: {
    saved: 'Your progress is saved.', left: 'You’ve left the course.', reviewLeft: 'You’ve left the review.', reviewFinished: 'You’ve finished the review.',
    where: 'Where you stopped', count: '{done} of {n} chapters done.', all: 'All {n} chapters done.',
    back: 'Open the course again from {lms} to carry on.', backHere: 'Open the course again to carry on.',
    unsaved: 'Your last steps couldn’t be saved, so the course may open a little before where you stopped.',
    unrecorded: 'Nothing from this visit was recorded.', review: 'Nothing from this visit is recorded, so your record stays as it was.',
    close: 'You can close this window.', frame: 'You can go back to {lms} now.'
  },
  helpContact: 'MySU helpdesk',            // placeholder until Suntory names the contact
  minutes: 35,
  clues: 6,
  home: {
    headline: 'Fraud rarely looks like a crime.',
    /* Erica on course home: the picture the clip was made from (3 Dec 2026), so the still and the clip's first frame are one pose (the
       other screens keep media/img/erica-home.webp). */
    still: 'media/img/erica-hero.webp',
    /* Motion (board "Motion", approved 3 Dec 2026): the headline's word underlined in yellow as it arrives, and Erica's clip, laid over her
       still picture and framed to it: 1.011 of its height, its top 0.0075 of that height above the still's, centred (measured: the two
       are the same picture at different crops). The whole 6 s take, played 1.34 times as fast (4.5 s, chosen 3 Dec 2026), once, from the moment it can, as she rises into place (so it has ended by about 4.6 s, 5 s at the latest); she tilts her head, smiles and winks, and stays on her last frame (not the still's pose, so the course never swaps one for the other once seen). Made from the approved picture with an
       AI video tool: DxT checks it against the Character Bible; a clip that fails is removed here and the still stays. */
    mark: 'crime',
    clip: { src: 'media/video/erica-home.webm', ratio: 302 / 900, scale: 1.011, lift: 0.0075 },
    /* The welcome (VO script, "0 · Welcome", course home). Its words are the hero's line under the headline, so the screen shows the spoken
       words in full and has no subtitle bar. It plays once, on the first visit after the start gate (AU-26). Since 2 Dec 2026 (board
       "Course home, first visit"); before, the line was a DxT draft ("Meet Erica, everyone’s most trusted colleague…"). */
    vo: [{ id: 'C0-01', speaker: 'Narrator', text: 'Welcome to Fraud Prevention. In this course, you’ll follow four colleagues through their working days – and see how fraud can hide in plain sight.' }],
    /* Once the course is complete (every screen seen, the Final Assessment passed): the badge, the line in place of the intro ({score} is
       the best score) and the one button, which opens Chapter 1. DxT drafts, not yet reviewed by Suntory (Course shell board, 2 Dec 2026). */
    doneBadge: 'Course complete',
    done: 'You’ve completed the course and passed the Final Assessment with {score}%. You can go back to any chapter, or to the takeaways, at any time.',
    review: 'Review the course'
  },
  goalLead: 'You’ll be able to',   // DxT draft, before each chapter's goal on its opening
  ready: 'Select Next to continue.',   // the footer's words once Next has opened on a first visit (SH-04); shell wording, DxT's
  chapters: [
    { n: 1, music: 'calm', title: 'Fraud Isn’t Always Obvious', min: 3, intro: 'Meet four colleagues on an ordinary working day. One of them is committing fraud.',
      goal: 'explain why fraud is hard to spot just by looking.', img: 'media/img/bg-team-work.webp', crop: '80% 50%', spot: [76, 60, 18] },   // BG-10: the four at their desks (the user's picture, 10 Dec 2026, board D5)
    { n: 2, music: 'calm', title: 'Why Good People Commit Fraud', min: 3, intro: 'See the three things that usually come together when fraud happens, and the one that strong controls address most directly.',
      goal: 'explain how pressure, opportunity and rationalisation can lead to fraud.', img: 'media/img/bg-meeting-room.webp', spot: [73, 58, 15] },   // the four from Chapter 1 in a meeting: the good people the chapter is about (board "Chapter 2", 2 Dec 2026)
    { n: 3, music: 'calm', title: 'Review and Approval Carry Responsibility', min: 4, intro: 'Three requests are waiting in your inbox. Decide which to approve and which to pause.',
      goal: 'check a request’s purpose and evidence before you approve it.', img: 'media/img/c3desk.webp', crop: '84% 50%', spot: [76, 42, 10] },   // P1 (board "Chapter 3 redesign", D10): framed on the laptop and the mug where the picture is cut (an upright tablet)
    { n: 4, music: 'calm', title: 'Meet Erica', min: 2, intro: 'Get to know the colleague everyone trusts.',
      goal: 'explain why trust never replaces your own checks.', img: 'media/img/p401.webp', who: 'media/img/erica-home.webp' },
    { n: 5, music: 'tension', title: 'Red Flags', min: 6, intro: 'Watch six everyday moments at Erica’s desk, then find the clues.',
      goal: 'recognise warning signs in everyday work and decide when to speak up.', img: 'media/img/bg-clue-desk.webp', spot: [72, 64, 11] },
    { n: 6, music: 'calm', title: 'Case Studies', min: 4, intro: 'Three short cases from other companies, and the check that would have stopped each one.',
      goal: 'link each kind of fraud to the control that would stop it.', img: 'media/img/bg-warehouse.webp', crop: '78% 50%' },   // BG-07: a warehouse, not our office (the three cases are at other companies; board "Chapter 6", 4 Dec 2026)
    { n: 7, music: 'calm', title: 'Everyday Decisions and Fraud Prevention', min: 3, intro: 'Small shortcuts at work: decide which are acceptable and which are not.',
      goal: 'use company resources and access only as authorised, and pause when unsure.', img: 'media/img/bg-desk-morning.webp', crop: '82% 50%', spot: [76, 46, 10],
      clip: { src: 'media/video/bg08-wake', w: 1440, h: 608 } },   // BG-08: your desk on an ordinary morning; its clip wakes the laptop, held (the user's clip, board "Chapter 7", 5 Dec 2026)
    { n: 8, music: 'tension', title: 'If You Notice Something', min: 5, img: 'media/img/bg-corridor.webp', crop: '70% 50%', intro: 'You have noticed something about Erica. See what speaking up involves, and what happens next.',
      goal: 'describe when and how to raise a concern through the right channels.' }
  ],
  /* The sections after the chapters, in this order (survey change 1, 1 Dec 2026). A section's screens carry its `key` as their chapter, and the
     course finds a section by its key, never by its place. `name` is what Resume says on course home, `label` ends "We’ve kept your place in …",
     `eyebrow` heads its screens (none: the course title). `music` as for a chapter (spec AU-18): the assessment has none.
     A section with no `name` reads "Resume course": the closing screen has nothing left to resume, and "Resume Closing" read oddly (3 Dec 2026).
     The closing section's label is a DxT draft, not yet reviewed by Suntory. */
  sections: [
    { key: 'assessment', name: 'Final Assessment', label: 'the Final Assessment', eyebrow: 'Final Assessment', title: 'Final Assessment · 10 questions', min: 6 },
    { key: 'takeaways', name: 'Final Takeaways', label: 'the Final Takeaways', music: 'closing' },   // a warmer loop to end on (music-closing.mp3, 8 Dec 2026)
    { key: 'closing', label: 'the closing screen', music: 'closing' }
  ],
  built: {},      // chapter number (or section key) -> its screens, filled by ch4.js …
  screens: []
};
