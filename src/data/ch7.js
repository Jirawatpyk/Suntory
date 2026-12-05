/* Chapter 7 · Everyday Decisions and Fraud Prevention. Statements: storyboard v5.2, Chapter 7, vote statements 1 to 5 (on-screen text, not voiced).
   Lines: VO script v1.2 (C7-01 to C7-07), word for word (v1.2 = Suntory's review of 24 Nov; DxT's draft, not signed off yet). Expected answers and principles: the storyboard's note on each statement.
   Board "Chapter 7" on the Design canvas, approved 5 Dec 2026 (D1-D8).
   Pictures (DxT, Grok, 5 Dec 2026): VS-01 to VS-05, each statement seen from the learner's own chair, in two depths made from DxT's Grok
   segments (tools/layers/vs0N.json): the room, and the thing the statement is about, which comes nearer and glows once (changed from the
   user's clips on 5 Dec 2026, after a side-by-side GIF). The opening's BG-08 and its clip are in course.js. VS-05's receipt was redrawn with grey
   lines on 5 Dec 2026 (it had carried letters made up by the image model), with new segments.
   DxT drafts, not yet reviewed by Suntory: the tag "Expected" on the expected answer after a vote that does not match; the summary's chip
   label "Statement N"; which statements sit beside which phrase of C7-07 on the summary (the storyboard says each statement links to one part
   of the paragraph, not which); the screen titles ("Statement n", "Everyday decisions"). In the template (vote.js), also DxT's and not in the
   storyboard: the tag "Your vote", the footer's statuses ("Listen, then vote.", "Choose Acceptable or Not acceptable.", "Listen to the
   feedback, then continue.") and the hidden words for screen readers (", your vote, the expected answer", ", your vote matched" and so on). */
(function () {
  var N = 'Narrator';
  /* Each statement has its own picture, where its near thing comes nearer from (its bottom where it is held up from the lower edge), its crop
     (where its subject is, for the phone's band) and icon. */
  var LOOK = [null, ['vs01', '85% 100%', '82% 55%', 'log-in'], ['vs02', '74% 100%', '62% 55%', 'credit-card'], ['vs03', '77% 78%', '72% 85%', 'printer'],
    ['vs04', '66% 70%', '55% 55%', 'gift'], ['vs05', '70% 100%', '62% 85%', 'receipt-text']];
  function vote(i, statement, expected, id, text, principle, intro) {
    var L = LOOK[i];
    return { id: 'c7-vote-' + i, template: 'vote', title: 'Statement ' + i, unlockNext: 'answered', intro: intro, statement: statement, expected: expected, vo: { id: id, speaker: N, text: text }, principle: principle,
      pic: 'media/img/' + L[0] + '.webp', layers: { far: 'media/img/' + L[0] + '-far.webp', near: 'media/img/' + L[0] + '-near.webp', glow: 'media/img/' + L[0] + '-glow.webp', at: L[1] },
      crop: L[2], icon: L[3], expectedLabel: 'Expected' };
  }
  COURSE.built[7] = [
    vote(1, 'Your teammate is on leave and asks you to log in as them to approve an urgent order.', 'n', 'C7-02',
      'Not acceptable. Your login is your identity – if someone else uses it, the record says you did it. Ask for the approval to go to an authorised delegate.', 'Protect access and company assets',
      [{ id: 'C7-01', speaker: N, text: 'Everyday choices can protect the company or expose it to misuse. Some actions involve deliberate deception. Others weaken the controls that help prevent fraud. For each situation, decide whether the action is acceptable.' }]),
    vote(2, 'You pay for a family dinner with the company card and record it as a client meal.', 'n', 'C7-03',
      'Not acceptable. A family dinner recorded as a client meal is a false record, whatever the amount.', 'Maintain accurate records'),
    vote(3, 'You order an ink cartridge for your home printer through the office supplier because it is cheaper.', 'n', 'C7-04',
      'Not acceptable. Company accounts are for company business, even when it’s cheaper or more convenient.', 'Protect access and company assets'),
    vote(4, 'A supplier sends you a small festive gift that is within the gift policy’s limit. You tell your manager and record it as the policy requires.', 'a', 'C7-05',
      'Acceptable, provided the gift meets the policy requirements and any required approval has been obtained. Disclosure keeps the situation transparent, but does not automatically make every gift acceptable.', 'Declare conflicts of interest'),
    vote(5, 'You approve a colleague’s expense claim without opening the receipts because their claims are always right.', 'n', 'C7-06',
      'Not acceptable. When you approve, you’re confirming you’ve done your check. Open the receipts.', 'Understand your responsibilities'),
    { id: 'c7-summary', template: 'summary', title: 'Everyday decisions', eyebrow: 'Chapter 7 in short', statementLabel: 'Statement {n}',
      vo: [{ id: 'C7-07', speaker: N, text: 'Fraud prevention starts with everyday decisions. Use company access and resources only as authorised, record transactions accurately, and complete the checks assigned to you before approving. If something is unclear, pause and clarify before acting.' }],
      parts: [{ text: 'Fraud prevention starts with everyday decisions.', links: [] },
              { text: 'Use company access and resources only as authorised,', links: [1, 3] },
              { text: 'record transactions accurately,', links: [2] },
              { text: 'and complete the checks assigned to you before approving.', links: [5] },
              { text: 'If something is unclear, pause and clarify before acting.', links: [4] }] }
  ];
})();
