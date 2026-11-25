/* Chapter 7 · Everyday Decisions and Fraud Prevention. Statements: storyboard v5.2, Chapter 7, vote statements 1 to 5 (on-screen text, not voiced).
   Lines: VO script v1.2 (C7-01 to C7-07), word for word (v1.2 = Suntory's review of 24 Nov; DxT's draft, not signed off yet). Expected answers and principles: the storyboard's note on each statement. */
(function () {
  var N = 'Narrator';
  /* Each statement has its own picture (Grok, VS-01 to VS-05 in the Character Bible) and icon: the place the situation happens in. */
  var LOOK = [null, ['vs-login', 'log-in'], ['vs-dinner', 'credit-card'], ['vs-ink', 'printer'], ['vs-gift', 'gift'], ['vs-receipts', 'receipt-text']];
  function vote(i, statement, expected, id, text, principle, intro) {
    return { id: 'c7-vote-' + i, template: 'vote', title: 'Statement ' + i, unlockNext: 'answered', intro: intro, statement: statement, expected: expected, vo: { id: id, speaker: N, text: text }, principle: principle,
      pic: 'media/img/' + LOOK[i][0] + '.webp', icon: LOOK[i][1] };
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
    { id: 'c7-summary', template: 'summary', title: 'Everyday decisions', eyebrow: 'Chapter 7 in short',
      vo: [{ id: 'C7-07', speaker: N, text: 'Fraud prevention starts with everyday decisions. Use company access and resources only as authorised, record transactions accurately, and complete the checks assigned to you before approving. If something is unclear, pause and clarify before acting.' }] }
  ];
})();
