/* Chapter 2 · Why Good People Commit Fraud. Lines: VO script v1.2 (C2-01 to C2-09), word for word (v1.2 = Suntory's review of 24 Nov; DxT's draft, not signed off yet).
   Suntory asked that research figures stay on screen with their source and out of the recording: `fact` is on-screen text only (ACFE 2026, wording from the storyboard's supporting data).
   On-screen words drafted by DxT from the storyboard, not yet reviewed by Suntory: the word in the triangle, the source line, the
   key words of each idea (words from its line) and its lead line (`lead`: words from C2-02 and C2-04; the one for Opportunity is DxT's own, as C2-03 has no such phrase). Pictures: Grok, FT-01 to FT-03 in the Character Bible (objects only, no people; Rationalisation made again on 2 Dec, FT-R v3: a mirror with a blank speech bubble).
   Board "Chapter 2" (approved 2 Dec 2026): `whyNot` is DxT's draft, approved by Tao on 2 Dec and still to be reviewed by Suntory; `bridge` is the storyboard's
   bridge into Chapter 3, on screen only.
   C2-05 takes away Pressure, not Opportunity: taking away the answer to C2-06 would give it away. */
(function () {
  var N = 'Narrator';
  function line(id, text) { return { id: id, speaker: N, text: text }; }
  COURSE.built[2] = [
    { id: 'c2-triangle', template: 'concept', title: 'The fraud triangle', unlockNext: 'answered',
      word: 'Fraud', source: 'Based on Donald R. Cressey (1953)',   // Cressey described the three conditions; the name and the drawing of a "fraud triangle" came later, so the line does not credit them to him
      open: line('C2-01', 'The Fraud Triangle helps explain how pressure, opportunity and rationalisation can come together to increase the risk of fraud.'),
      sides: [
        { key: 'p', name: 'Pressure', lead: 'Something the person feels they can’t share', words: 'A debt · A target · A family emergency', pic: 'media/img/ft-pressure.webp', crop: '50% 56%',
          vo: line('C2-02', 'First, pressure. A debt, a target, a family emergency – something the person feels they can’t share.') },
        { key: 'o', name: 'Opportunity', lead: 'A chance to act without being checked', words: 'A gap in a process · A check nobody does · A system one person controls', pic: 'media/img/ft-opportunity.webp', crop: '45% 62%',
          vo: line('C2-03', 'Second, opportunity. A gap in a process. A check nobody does. A system one person controls.') },
        { key: 'r', name: 'Rationalisation', lead: 'The story people tell themselves', words: '“I’ll pay it back.” · “Everyone does it.” · “I deserve this.”', pic: 'media/img/ft-rationalisation.webp', crop: '50% 40%',
          vo: line('C2-04', 'Third, rationalisation. The story people tell themselves. “I’ll pay it back.” “Everyone does it.” “I deserve this.”') }
      ],
      all: { vo: line('C2-05', 'Usually, all three are there. Take one side away, and fraud becomes much harder.'), takeAway: 'p', from: 'Take one side away' },
      ask: line('C2-06', 'Which part of the triangle do strong internal controls address most directly?'),
      answer: 'o', right: line('C2-07', 'That’s right.'), wrong: line('C2-08', 'Not quite.'),
      why: line('C2-09', 'Strong internal controls address opportunity most directly. We can’t see into people’s lives, but we can design our processes so that no one person can act alone.'),
      payoff: { from: 'we can design our processes' },   // from these words the answer's side goes dotted: the side the controls take away
      whyNot: { p: 'Pressure is in people’s lives, where no process can reach.', r: 'Rationalisation happens in someone’s head: a process cannot change it.' },
      bridge: 'Opportunity is the side of the triangle the company controls.',
      fact: { text: 'In more than half of cases, internal controls were lacking or overridden.', source: 'ACFE', cite: 'Occupational Fraud 2026: A Report to the Nations' } }
  ];
})();
