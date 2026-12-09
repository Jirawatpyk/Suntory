/* Chapter 3 · Review and Approval Carry Responsibility (board "Chapter 3 redesign", approved 6 Dec 2026; rules DK-01 to DK-15, IB-01 to IB-11).
   Lines: VO script v1.2 (C3-01 to C3-09), word for word (v1.2 = Suntory's review of 24 Nov; DxT's draft, not signed off yet).
   The chapter is one busy morning at your desk, in three screens (the same ids as before, so saved answers carry over):
   c3-bridge  'chain'   C3-01: the Fraud Triangle's Opportunity side straightens into a line of checkpoints; a request travels it and one
                        check is missing; the duties take the checkpoints; then the reviewer's own three checks tick on a request.
   c3-inbox   'desk'    C3-02 to C3-07: your desk in three depths; three notifications pop out of the laptop and the inbox window grows out
                        of its screen; each decision lands as a stamp, the email's deciding words are marked, the feedback is a note with
                        Pause, Check and Ask lit as they are said.
   c3-key     'routine' C3-08, C3-09: the Approve button with a pointer on its way to it; it stops, the three checks tick, and only then the
                        click; your three results beside it; then Erica, the person everyone trusted.
   The three emails are on-screen text in storyboard v5.2 (added in v5.1, 11 Nov); marks: their deciding words, marked once decided.
   C3-05 and C3-07 are Suntory's wording and do not split into reason and steps, so for requests A and C the note shows the whole line.
   Request A: its Check and Ask steps are on-screen text only (DxT's, from VO script v1.1). Request C: its steps are C3-07's own words.
   C3-06 says its steps. Principles: storyboard v5.2, Chapter 3, requests A to C (wording from its principle table).
   Words on screen that are not in the storyboard (DxT drafts, not reviewed by Suntory): the stamp's two lines are the storyboard's result
   text split in two ("You paused · Good call"); the duty and check tiles are C3-01's own words; the attachment's label "attached letter"
   is the email's own words. DxT drafts: the screen titles ("Everyone has a part", a cut of C3-01; "Your inbox", from C3-02), the inbox's
   hint ("Your feedback will appear here after each decision."), the forwarding note's caption ("Forwarded by a senior colleague:", from the
   storyboard's description of request B), the senders' avatar letters, and the alt texts. Request A's Check and Ask steps are DxT's, from
   VO script v1.1 (not in v1.2 or the storyboard): to confirm with Suntory. Senders are roles, not names, so no real employee or supplier can
   be matched.
   Pictures: P1 (the desk in three depths) and P2 (the attached letter), made by DxT with Grok on 5 Dec 2026 (docs/pictures-ch3.md). */
(function () {
  var N = 'Narrator';
  /* Your desk: DxT's P1 picture (5 Dec 2026, 1920 x 864) and its depths, cut from DxT’s Grok segments by tools/c3desk-layers.py (the laptop, mug, plant
     and notebook are what the wall, floor, partition, desk and drawers leave). screen: the laptop's screen in the picture's own pixels. */
  var DESK = { bg: 'media/img/c3desk.webp', size: [1920, 864],
    layers: { far: 'media/img/c3desk-far.webp', mid: 'media/img/c3desk-mid.webp', near: 'media/img/c3desk-near.webp' },
    screen: [1311, 290, 308, 205], crop: '92% 50%', zoom: { x: 50, y: 50, s: 1, phone: { x: 76, y: 46, s: 1.2 } },
    alt: 'Your desk: a laptop, a yellow mug, a plant and a notebook in front of a blue partition.' };
  COURSE.built[3] = [
    { id: 'c3-bridge', template: 'chain', title: 'Everyone has a part',
      alt: 'A drawing. The Opportunity side of the Fraud Triangle straightens into a line of checkpoints. A request travels along it and is checked at each one, but one checkpoint is empty. Then the reviewer’s own three checks are ticked on a request, and three requests arrive in an inbox.',
      sides: ['Pressure', 'Opportunity', 'Rationalisation'],               // the triangle's names, as Chapter 2 shows them
      word: 'Fraud',                                                       // inside the triangle, as Chapter 2 shows it
      vo: [
        { id: 'C3-01', speaker: N, text: 'Opportunity is the side we control. But controls only work when every reviewer and approver actually does their check. Everyone has a part in preventing fraud. Follow the required approval process, keep records accurate, protect your access and disclose conflicts of interest. Where an independent check is required, make sure it happens. If you review or approve a request, understand its purpose, examine the supporting information and resolve anything unclear before proceeding. Let’s see how you handle a busy morning.' }
      ],
      path: 'But controls only work',                                      // the side becomes the line of checkpoints
      lesson: 'Everyone has a part in preventing fraud.',
      duties: [
        { text: 'Follow the required approval process', icon: 'stamp' },
        { text: 'Keep records accurate', icon: 'file-text' },
        { text: 'Protect your access', icon: 'lock' },
        { text: 'Disclose conflicts of interest', icon: 'handshake' }
      ],
      independent: { text: 'Where an independent check is required, make sure it happens.', icon: 'eye' },
      review: { label: 'If you review or approve a request', items: [
        { text: 'Understand its purpose', icon: 'info' },
        { text: 'Examine the supporting information', icon: 'search' },
        { text: 'Resolve anything unclear', icon: 'circle-help' }
      ] },
      inbox: { at: 'Let’s see how you handle a busy morning', head: 'Three requests are waiting' } },

    { id: 'c3-inbox', ambient: 'office', template: 'desk', title: 'Your inbox', unlockNext: 'answered', room: DESK,
      hint: 'Your feedback will appear here after each decision.',
      intro: [
        { id: 'C3-02', speaker: N, text: 'Three requests are waiting in your inbox. For each one, choose Approve, or Pause and check.' }
      ],
      dolly: 'For each one',                                               // the inbox window grows out of the laptop's screen at these words
      prefix: {
        right: { id: 'C3-03', speaker: N, text: 'Good call.' },
        wrong: { id: 'C3-04', speaker: N, text: 'Let’s look at that again.' }
      },
      requests: [
        { from: 'Colleague · Purchasing', time: '09:12', avatar: 'C', subject: 'Please confirm goods received today',
          body: ['The supplier needs paying today. I know you haven’t looked at the delivery yet, but could you confirm it as received now so Finance can pay?'],
          marks: ['I know you haven’t looked at the delivery yet'],
          correct: 'pause',
          vo: { id: 'C3-05', speaker: N, text: 'Confirming goods received is a responsibility, not a formality. Verify that the goods have arrived, using the required checks and supporting evidence. Record only what has actually been received.' },
          check: 'Check the delivery.', ask: 'Ask the warehouse if anything doesn’t match.',
          principles: ['Understand your responsibilities', 'Follow controls and approval requirements', 'Maintain accurate records'] },
        { from: 'Long-standing supplier · Accounts', time: '10:42', avatar: 'S', subject: 'Our bank details have changed',
          body: ['We have moved to a new bank. Please pay future invoices to the account in the attached letter, or call the number below.'],
          forward: { by: 'Forwarded by a senior colleague:', text: '“Looks fine. Please update.”' },
          attach: { img: 'media/img/c3-letter.webp', ph: 'P2', label: 'attached letter' },   // the letter the email names: DxT's P2 picture as a thumbnail
          marks: ['or call the number below', 'Looks fine. Please update.'],
          correct: 'pause',
          vo: { id: 'C3-06', speaker: N, text: 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing. Pause. Call the supplier on the number you already have – not the one in the email. Ask Finance before any change goes through.' },
          why: 'A senior colleague’s endorsement doesn’t replace your own check, and changes to bank details are a common way for money to go missing.',
          check: 'Call the supplier on the number you already have – not the one in the email.', ask: 'Ask Finance before any change goes through.',
          principles: ['Keep incompatible duties separate', 'Exercise independent judgement', 'Verify important information'] },
        { from: 'Your manager', time: '11:30', avatar: 'M', subject: 'Contract award: needed before quarter end',
          body: ['We have to award this contract before quarter end. Go with the supplier I mentioned. My cousin owns it, so I know they will deliver. No need to go back to the other bidders.'],
          marks: ['My cousin owns it', 'No need to go back to the other bidders.'],
          correct: 'pause',
          vo: { id: 'C3-07', speaker: N, text: 'Your manager’s cousin owns this supplier. A family relationship creates a potential conflict of interest that must be disclosed and managed. Pause the decision, follow the policy and seek guidance from Procurement or Compliance. Quarter-end pressure does not remove these requirements.' },
          pause: 'Pause the decision.', check: 'Follow the policy.', ask: 'Seek guidance from Procurement or Compliance.',
          principles: ['Declare conflicts of interest', 'Respond to pressure appropriately'] }
      ] },

    { id: 'c3-key', ambient: 'office', template: 'routine', title: 'An approval means you’ve done your checks', room: DESK, inbox: 'c3-inbox',
      vo: [
        { id: 'C3-08', speaker: N, text: 'An approval means you’ve done your checks. It’s never a routine click.' },
        { id: 'C3-09', speaker: N, text: 'Now, meet someone everyone trusted to do these checks.' }
      ],
      mark: 'checks',                                                      // the headline's one underlined word
      stop: 'It’s never a routine click',                                  // the pointer stops at these words and the checks tick
      checks: ['Understand its purpose', 'Examine the supporting information', 'Resolve anything unclear'],   // C3-01's words, recalled
      button: 'Approve',
      next: { img: 'media/img/erica-e07.webp', at: 'Now, meet someone everyone trusted' } }   // E-07, folders held to her chest (docs/pictures-ch3.md): not E-01, which Chapter 4's three screens show next
  ];
})();
