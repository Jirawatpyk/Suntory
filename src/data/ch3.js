/* Chapter 3 · Review and Approval Carry Responsibility. Lines: VO script v1.1 (C3-01 to C3-09), word for word.
   Principles: storyboard v5, Chapter 3, requests A to C (wording from its principle table).
   The three emails are on-screen text only and are DxT's draft from the storyboard's one-line description of each request:
   Suntory has not reviewed this wording yet. Senders are roles, not names, so no real employee or supplier can be matched. */
(function () {
  var N = 'Narrator';
  COURSE.built[3] = [
    { id: 'c3-inbox', template: 'inbox', title: 'Your inbox', unlockNext: 'answered',
      hint: 'Read each request, then choose Approve, or Pause and check.',
      intro: [
        { id: 'C3-01', speaker: N, text: 'Opportunity is the side we control. But controls only work when every reviewer and approver actually does their check. Let’s see how you handle a busy morning.' },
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
          vo: { id: 'C3-05', speaker: N, text: 'Confirming goods received is your check, not a formality. Until you’ve seen the delivery, the record would say something nobody has verified. Pause. Check the delivery. Ask the warehouse if anything doesn’t match. Then confirm.' },
          why: 'Confirming goods received is your check, not a formality. Until you’ve seen the delivery, the record would say something nobody has verified.',
          check: 'Check the delivery.', ask: 'Ask the warehouse if anything doesn’t match. Then confirm.',
          principles: ['Understand your responsibilities', 'Follow controls and approval requirements', 'Maintain accurate records'] },
        { from: 'Long-standing supplier · Accounts', time: '10:42', avatar: 'S', subject: 'Our bank details have changed',
          body: ['We have moved to a new bank. Please pay all future invoices to the account in the attached letter. Any questions, call the number below.',
                 'Forwarded by a senior colleague: “I’ve looked at this. Fine to update.”'],
          correct: 'pause',
          vo: { id: 'C3-06', speaker: N, text: 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing. Pause. Call the supplier on the number you already have – not the one in the email. Ask Finance before any change goes through.' },
          why: 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing.',
          check: 'Call the supplier on the number you already have – not the one in the email.', ask: 'Ask Finance before any change goes through.',
          principles: ['Keep incompatible duties separate', 'Exercise independent judgement', 'Verify important information'] },
        { from: 'Your manager', time: '11:30', avatar: 'M', subject: 'Contract award: needed before quarter end',
          body: ['We have to award this contract before quarter end. Go with the supplier I mentioned. My cousin owns it, so I know they will deliver. No need to go back to the other bidders.'],
          correct: 'pause',
          vo: { id: 'C3-07', speaker: N, text: 'Your manager’s cousin owns this supplier. That’s a conflict of interest, and quarter-end pressure doesn’t change the rules. Pause. Check the policy. Ask Procurement or Compliance before anything moves forward.' },
          why: 'Your manager’s cousin owns this supplier. That’s a conflict of interest, and quarter-end pressure doesn’t change the rules.',
          check: 'Check the policy.', ask: 'Ask Procurement or Compliance before anything moves forward.',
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
