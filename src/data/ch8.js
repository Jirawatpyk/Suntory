/* Chapter 8 · If You Notice Something (board "Chapter 8", approved 6 Dec 2026; rules SU-01 to SU-10). Lines: VO script v1.2 (C8-01 to C8-12),
   word for word. The story from your own eyes: you notice, you doubt, the bar is lower than you think, the routes, you speak, what was
   found, the empty desk, the repair, and could it have been prevented (the chapter's one interactive moment).
   DxT drafts, not reviewed by Suntory: the screen titles and eyebrows, the route cards' details, the timeline's labels for the six
   moments and its two ends ("Today", "You raise your concern"), which points each finding and check belong to, the findings' short
   wording ("Confirmed the services herself"…), the checks' one-word tags (Approval, Delivery, Payment, Handover, Review), the people's
   roles in the split, the headings after Yes and No, the folder's stamp "Confidential", the meter's heading "What you need to speak up",
   the timeline's recall line, the hint before the question and the reflection after it, the labels "You", "Check" and "Your answer",
   the wording of the line's first point ("Kestrel Supplies set up with a relative's details": the storyboard gives the fact, not the
   words), the seal "In confidence" (shortened from C8-08), the placeholders for the hotline number and QR code (until Suntory supplies
   them), and the alt texts.
   Pictures: P8-01, P8-02, BG-03 and BG-09, made by the user with Grok on 6 Dec 2026 (prompts in pictures-ch8.md), in depths from their segments. */
(function () {
  var N = 'Narrator', IMG = 'media/img/';
  function line(id, text, speaker) { return { id: id, speaker: speaker || N, text: text }; }
  var OFFICE = IMG + 'bg-ap-desk.webp', DESK = IMG + 'bg-clue-desk.webp';
  var POINTS = [
    { key: 'setup', when: 'Seven years earlier', label: 'Kestrel Supplies set up with a relative’s details' },
    { key: 'm1', label: 'She processes Kestrel herself', pic: { bg: OFFICE, who: IMG + 'erica-e04.webp', pos: '78% 60%' } },
    { key: 'm2', label: 'A third invoice in a month', pic: { bg: OFFICE, who: IMG + 'erica-home.webp', pos: '72% 55%' } },
    { key: 'm3', label: 'Paid the same day', pic: { bg: OFFICE, who: IMG + 'erica-phone.webp', pos: '75% 55%' } },
    { key: 'm4', label: 'Bank account changed by her', pic: { bg: DESK, pos: '56% 38%' } },
    { key: 'm5', label: 'No other quotes', pic: { bg: OFFICE, who: IMG + 'erica-e05.webp', pos: '78% 60%' } },
    { key: 'm6', label: 'Twenty days of leave untaken', pic: { bg: DESK, pos: '9% 28%' } },   // the wall calendar: each small picture shows what was seen there
    { key: 'now', when: 'Today', label: 'You raise your concern' }
  ];
  COURSE.built[8] = [
    { id: 'c8-notice', template: 'pov', title: 'Something has been bothering you', long: true,
      alt: 'From your desk, across the office: Erica at her desk, a yellow folder in her letter tray.',
      size: [2128, 912], crop: '62% 50%',
      layers: [{ src: IMG + 'p801-far.webp', soft: IMG + 'p801-far-soft.webp', zone: 'far' },
        { src: IMG + 'p801-there.webp', soft: IMG + 'p801-there-soft.webp', zone: 'there' }, 'key',
        { src: IMG + 'p801-here.webp', soft: IMG + 'p801-here-soft.webp', zone: 'here' }],
      focus: { start: 'there', cues: [{ line: 1, at: 'You hesitate', zone: 'here' }] },
      key: { img: IMG + 'p801-near.webp', glow: IMG + 'p801-glow.webp', line: 0, at: 'competitive quotes', origin: '79.9% 54.5%' },
      notes: [{ text: 'Kestrel never seems to need competitive quotes.', line: 0, at: 'Kestrel never seems' },
        { text: 'What if you’re wrong?', line: 1, at: 'What if you’re wrong' }, { text: 'What if it ruins her career?', line: 1, at: 'What if it ruins' },
        { text: 'She’s always been kind to you.', line: 1, at: 'She’s always been kind' }],
      vo: [line('C8-01', 'You’ve worked alongside Erica for two years. Lately, something has been bothering you. Kestrel never seems to need competitive quotes.'),
        line('C8-02', 'You hesitate. What if you’re wrong? What if it ruins her career? She’s always been kind to you.')] },
    { id: 'c8-concern', template: 'concern', title: 'Many people stay silent', eyebrow: 'Before you decide',
      bg: IMG + 'p801-far-soft.webp',
      reasons: { items: [{ text: 'Fear', at: 'fear', doubt: 'What if it ruins her career?' }, { text: 'Embarrassment', at: 'embarrassment', doubt: 'What if you’re wrong?' },
        { text: 'Loyalty', at: 'loyalty', doubt: 'She’s always been kind to you.' }] },
      turn: 'But you don’t need proof', need: 'What you need to speak up', high: 'Proof', low: 'A reasonable concern', lowAt: 'You only need a reasonable concern',
      seal: { text: 'Handled professionally and in confidence', at: 'investigations are handled' },
      vo: [line('C8-03', 'Many people stay silent for the same reasons: fear, embarrassment, loyalty. But you don’t need proof. You only need a reasonable concern, and investigations are handled professionally and in confidence.')] },
    { id: 'c8-routes', template: 'routes', title: 'Where you can raise it', eyebrow: 'Speak up', you: 'You',
      routes: [{ name: 'Your manager', detail: 'Someone you already work with', icon: 'user', at: 'speak to your manager' },
        { name: 'People and Culture', detail: 'The People and Culture team', icon: 'users', at: 'contact People and Culture' },
        { name: 'Speak Up hotline', detail: 'Call, or scan the code', icon: 'phone', at: 'use the Speak Up hotline', number: 'Hotline number · from Suntory', qr: 'QR code for the Speak Up hotline, to come from Suntory' }],
      fact: { figure: '43%', text: 'of frauds are detected by a tip', more: 'More than half of tips come from employees.', source: 'ACFE', cite: 'Occupational Fraud 2026: A Report to the Nations', at: 'Tips are the most common way' },
      everyone: { at: 'protects everyone', label: 'Speaking up protects everyone' },
      vo: [line('C8-04', 'You can speak to your manager, contact People and Culture, or use the Speak Up hotline.'),
        line('C8-05', 'Tips are the most common way fraud is uncovered – and speaking up protects everyone, including colleagues who’ve done nothing wrong.')] },
    { id: 'c8-report', template: 'pov', title: 'Thank you for raising this',
      alt: 'Across a small meeting-room table, the investigator’s hands rest on a closed folder marked Confidential.',
      size: [2128, 912], crop: '50% 40%',
      layers: [{ src: IMG + 'p802-far.webp' }, { src: IMG + 'p802-mid.webp' }],
      key: { img: IMG + 'p802-near.webp', glow: IMG + 'p802-glow.webp', line: 0, at: 'Thank you', origin: '50.3% 66%', stamp: { text: 'Confidential', x: 950, y: 588, w: 240, rot: -1.5 } },
      bubble: { line: 0, side: 'right' },
      vo: [line('C8-06', 'Thank you for raising this. You did the right thing.', 'Investigator')] },
    { id: 'c8-findings', template: 'casefile', part: 'findings', theme: 'dark', title: 'What the investigation found', eyebrow: 'The investigation',
      points: POINTS, badge: { name: 'Erica', role: 'Senior Accounts Officer, Finance', face: IMG + 'erica-home.webp' },
      recall: 'You saw these moments in Chapter 5',
      findings: [{ text: 'Controlled the supplier record', at: 'controlled the supplier record', points: ['setup', 'm4'] },
        { text: 'Invoices for services not provided', at: 'used it to submit invoices', points: ['m1', 'm2'] },
        { text: 'Confirmed the services herself', at: 'confirmed the services', points: ['m1'] },
        { text: 'Arranged the payments', at: 'arranged the payments', points: ['m3'] },
        { text: 'No independent checks', at: 'without the required independent checks', points: ['m5'] }],
      vo: [line('C8-07', 'The investigation found that Erica controlled the supplier record and used it to submit invoices for services that had not been provided. She also confirmed the services and arranged the payments without the required independent checks.')] },
    { id: 'c8-after', template: 'pov', theme: 'dark', title: 'Erica has left the company', move: 'dolly', long: true,
      alt: 'Erica’s desk, cleared, in the evening; her yellow lanyard left on it.',
      size: [2128, 912], crop: '40% 60%',
      layers: [{ src: IMG + 'bg03-far.webp' }, { src: IMG + 'bg03-mid.webp' }],
      key: { img: IMG + 'bg03-near.webp', glow: IMG + 'bg03-glow.webp', line: 0, at: 'left the company', origin: '40% 74.6%' },
      bubble: { line: 1, echo: true },
      seal: { text: 'In confidence', line: 0, at: 'Your report was handled' },
      vo: [line('C8-08', 'Erica has left the company, and the matter has been referred for legal action. Your report was handled in confidence.'),
        line('C8-09', 'I told myself I’d pay it all back.', 'Erica')] },
    { id: 'c8-controls', template: 'split', title: 'The controls have changed too', eyebrow: 'What changed', one: { name: 'Erica', face: IMG + 'erica-home.webp' }, check: 'Check',
      people: ['Procurement', 'Accounts payable', 'Treasury'],
      duties: [{ text: 'Setting up suppliers', icon: 'store', at: 'Setting up suppliers' }, { text: 'Processing invoices', icon: 'receipt-text', at: 'processing invoices' }, { text: 'Releasing payments', icon: 'credit-card', at: 'releasing payments' }],
      at: 'are now done by different people',
      vo: [line('C8-10', 'The controls have changed too. Setting up suppliers, processing invoices and releasing payments are now done by different people.')] },
    { id: 'c8-prevent', template: 'casefile', part: 'prevent', unlockNext: 'answered', title: 'The first warning sign', eyebrow: 'Looking back',
      points: POINTS, rewind: { at: 'seven years earlier' },
      ask: 'Could this have been prevented?', answers: [{ key: 'y', label: 'Yes' }, { key: 'n', label: 'No' }],
      heads: { y: 'Looking back, it could have been.', n: 'Looking back, it could have been.' }, youLabel: 'Your answer',
      prompt: 'Look along the line before you answer.', reflect: 'Which of these checks could you ask about in your own team?',
      feedback: line('C8-12', 'Independent supplier approval, verification that services were delivered, and separate payment authorisation could have prevented or exposed the scheme earlier. Proper handovers and review of unusual transactions would have provided further opportunities to question it.'),
      gates: [{ tag: 'Approval', text: 'Independent supplier approval', at: 'Independent supplier approval', point: 'setup' },
        { tag: 'Delivery', text: 'Verification that services were delivered', at: 'verification that services', point: 'm2' },
        { tag: 'Payment', text: 'Separate payment authorisation', at: 'separate payment authorisation', point: 'm3' },
        { tag: 'Handover', text: 'Proper handovers', at: 'Proper handovers', point: 'm6' },
        { tag: 'Review', text: 'Review of unusual transactions', at: 'review of unusual transactions', point: 'm4' }],
      vo: [line('C8-11', 'The first warning sign appeared seven years earlier. Could this have been prevented?')] }
  ];
})();
