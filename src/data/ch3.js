/* Chapter 3 · Review and Approval Carry Responsibility. Lines: VO script v1.2 (C3-01 to C3-09), word for word (v1.2 = Suntory's review of 24 Nov; DxT's draft, not signed off yet).
   C3-05 and C3-07 are Suntory's wording and no longer end in the three steps, so for requests A and C the panel shows the whole line.
   Request A: its Check and Ask steps are on-screen text only (DxT's, from VO script v1.1). Request C: C3-07 says what to do itself
   ("Pause the decision, follow the policy and seek guidance…"), so no steps are shown under it. C3-06 still says its steps.
   C3-01 is 80 words since v1.2: it has its own story scene before the inbox (c3-bridge, board row "C3-01 on its own screen", approved by Tao on 25 Nov 2026),
   so the learner is not kept waiting in front of a locked inbox. The words on that scene are words from the line: its lesson, then four of the things the line asks for, then four more under them when the line turns to reviewing and approving (all eight stay: requests B and C test them).
   crop keeps the laptop in view where the picture is cut (an upright tablet). The inbox opens with C3-02 only.
   Principles: storyboard v5, Chapter 3, requests A to C (wording from its principle table).
   The three emails are on-screen text only and are DxT's draft from the storyboard's one-line description of each request:
   Suntory has not reviewed this wording yet. Senders are roles, not names, so no real employee or supplier can be matched. */
(function () {
  var N = 'Narrator';
  COURSE.built[3] = [
    { id: 'c3-bridge', template: 'scene', title: 'Everyone has a part', bg: 'media/img/bg-your-desk.webp', crop: '88% 50%',
      alt: 'A desk with a laptop, a cup and a plant, against a plain wall.',
      vo: [
        { id: 'C3-01', speaker: N, text: 'Opportunity is the side we control. But controls only work when every reviewer and approver actually does their check. Everyone has a part in preventing fraud. Follow the required approval process, keep records accurate, protect your access and disclose conflicts of interest. Where an independent check is required, make sure it happens. If you review or approve a request, understand its purpose, examine the supporting information and resolve anything unclear before proceeding. Let’s see how you handle a busy morning.',
          traits: [{ items: ['Follow the required approval process', 'Keep records accurate', 'Protect your access', 'Disclose conflicts of interest'], left: 5, top: 38, cols: 2 },
                   { items: ['If you review or approve a request', 'Understand its purpose', 'Examine the supporting information', 'Resolve anything unclear'], cols: 2 }],
          lesson: { text: 'Everyone has a part in preventing fraud.', left: 5, top: 3, width: 38 } }
      ] },
    { id: 'c3-inbox', template: 'inbox', title: 'Your inbox', unlockNext: 'answered',
      hint: 'Your feedback will appear here after each decision.',
      intro: [
        { id: 'C3-02', speaker: N, text: 'Three requests are waiting in your inbox. For each one, choose Approve, or Pause and check.' }
      ],
      prefix: {
        right: { id: 'C3-03', speaker: N, text: 'Good call.' },
        wrong: { id: 'C3-04', speaker: N, text: 'Let’s look at that again.' }
      },
      requests: [
        { from: 'Colleague · Purchasing', time: '09:12', avatar: 'C', subject: 'Please confirm goods received today',
          body: ['The supplier needs paying today. I know you haven’t looked at the delivery yet, but could you confirm it as received now so Finance can pay?'],
          correct: 'pause',
          vo: { id: 'C3-05', speaker: N, text: 'Confirming goods received is a responsibility, not a formality. Verify that the goods have arrived, using the required checks and supporting evidence. Record only what has actually been received.' },
          why: 'Confirming goods received is a responsibility, not a formality. Verify that the goods have arrived, using the required checks and supporting evidence. Record only what has actually been received.',
          check: 'Check the delivery.', ask: 'Ask the warehouse if anything doesn’t match.',
          principles: ['Understand your responsibilities', 'Follow controls and approval requirements', 'Maintain accurate records'] },
        { from: 'Long-standing supplier · Accounts', time: '10:42', avatar: 'S', subject: 'Our bank details have changed',
          body: ['We have moved to a new bank. Please pay future invoices to the account in the attached letter, or call the number below.',
                 'Forwarded by a senior colleague: “Looks fine. Please update.”'],
          correct: 'pause',
          vo: { id: 'C3-06', speaker: N, text: 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing. Pause. Call the supplier on the number you already have – not the one in the email. Ask Finance before any change goes through.' },
          why: 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing.',
          check: 'Call the supplier on the number you already have – not the one in the email.', ask: 'Ask Finance before any change goes through.',
          principles: ['Keep incompatible duties separate', 'Exercise independent judgement', 'Verify important information'] },
        { from: 'Your manager', time: '11:30', avatar: 'M', subject: 'Contract award: needed before quarter end',
          body: ['We have to award this contract before quarter end. Go with the supplier I mentioned. My cousin owns it, so I know they will deliver. No need to go back to the other bidders.'],
          correct: 'pause',
          vo: { id: 'C3-07', speaker: N, text: 'Your manager’s cousin owns this supplier. A family relationship creates a potential conflict of interest that must be disclosed and managed. Pause the decision, follow the policy and seek guidance from Procurement or Compliance. Quarter-end pressure does not remove these requirements.' },
          why: 'Your manager’s cousin owns this supplier. A family relationship creates a potential conflict of interest that must be disclosed and managed. Pause the decision, follow the policy and seek guidance from Procurement or Compliance. Quarter-end pressure does not remove these requirements.',
          principles: ['Declare conflicts of interest', 'Respond to pressure appropriately'] }
      ] },
    { id: 'c3-key', template: 'scene', title: 'An approval means you’ve done your checks', bg: 'media/img/bg-ap-desk.webp',
      alt: 'An open-plan office with empty desks.',
      vo: [
        { id: 'C3-08', speaker: N, text: 'An approval means you’ve done your checks. It’s never a routine click.',
          lesson: { text: 'An approval means you’ve done your checks. It’s never a routine click.', left: 5, top: 14, width: 44 }, keep: true },
        { id: 'C3-09', speaker: N, text: 'Now, meet someone everyone trusted to do these checks.' }
      ] }
  ];
})();
