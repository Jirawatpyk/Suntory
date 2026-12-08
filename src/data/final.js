/* The end of the course, after the Final Assessment (board "After Chapter 8", approved 6 Dec 2026): the Final Takeaways (t-takeaways) and
   the closing screen with Finish (z-closing). Loaded before scaffold.js, which puts them in place of their placeholders (same ids, so
   progress saved on a placeholder carries over).
   - The takeaways: the dark register (LY-13), narrated C9-01 to C9-03, word for word from VO script v1.2. One card per storyboard takeaway,
     in the narration's own words: `cards` are [line, sentence] (sentence -1: the whole line). Their cue icons come from where each idea was
     taught (Chapter 2's triangle, Chapter 3's checks, the controls, speaking up, the approval); `mark` underlines the one phrase given
     weight; the last card carries Chapter 3's approval card (`approve.from`: its checks and button), the pointer stopping at `approve.stop`.
     The picture: DxT's TK-01 (6 Dec 2026), in two depths (tools/layers/tk01.json), its key thing the monitor's approval screen.
   - The closing: C9-04, over Chapter 1's team area (the course's first place, a bookend; no new picture). Its footer button is Finish.
   No new words: the cards and the closing's heading are the narration's; "Course complete" and the done line are course home's (DxT drafts,
   course.js); "Finish", and the Course complete card's "You can close this window.", are the course shell's own (as on Leave). The cards
   follow the VO script where the storyboard's takeaway bullets 4 and 5 are worded otherwise (open with Suntory, E11). */
(function () {
  'use strict';
  var IMG = 'media/img/', N = 'Narrator';
  COURSE.built.takeaways = [{
    id: 't-takeaways', template: 'takeaways', theme: 'dark', title: 'Final Takeaways',
    pic: { far: IMG + 'tk01-far.webp', near: IMG + 'tk01-near.webp', glow: IMG + 'tk01-glow.webp', w: 2128, h: 912, origin: '46.3% 50.1%', cx: 0.47, cy: 0.5 },
    cards: [[0, 0], [0, 1], [1, 0], [1, 1], [2, -1]],
    icons: ['triangle', 'list-checks', 'shield-check', 'phone', 'mouse-pointer-2'],
    mark: { card: 2, at: 'honest employees' },
    approve: { from: 'c3-key', stop: 'you’ve done your checks' },
    vo: [
      { id: 'C9-01', speaker: N, text: 'Fraud can grow when people justify dishonest actions and others stop questioning exceptions. Submit accurate information, complete your assigned checks and raise concerns when something does not seem right.' },
      { id: 'C9-02', speaker: N, text: 'Strong controls protect honest employees. Following them and speaking up are everyone’s responsibility.' },
      { id: 'C9-03', speaker: N, text: 'And an approval means you’ve done your checks. It’s never a routine click.' }
    ]
  }];
  COURSE.built.closing = [{
    id: 'z-closing', ambient: 'office', template: 'closing', title: 'Closing', nextLabel: 'Finish',
    bg: IMG + 'bg-team-area.webp', crop: '50% 50%',
    vo: [{ id: 'C9-04', speaker: N, text: 'Thank you for completing this course.' }]
  }];
})();
