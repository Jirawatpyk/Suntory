/* Final Assessment. One entry per question, with the same fields as Suntory_Assessment_Question_Template.docx.
   Suntory's 10 questions are due on 16 Nov 2026. Until then there are two SAMPLE questions, marked `sample: true` (shown on screen as
   "Sample question"): the Procurement example from the template, and an IT question drafted by DxT. Remove them when the real ones arrive.
   `review` is DxT's short name for the question, shown in the Review answers list (the template has no such field; DxT writes it).
   Money is written "S$ 12,000" with a non-breaking space ( ). On-screen text only: no voice-over. */
COURSE.questions = [
  { id: 'a-q1', sample: true, area: 'Procurement',
    review: 'A purchase over your approval limit',
    picture: { src: 'media/img/vs-receipts.webp', at: '42% 46%' },   // stand-in from Chapter 7 until this question has its own picture
    scenario: 'You need new packing equipment for the line. The quote is S$ 12,000. Your approval limit is S$ 10,000. Your manager asks you to have the supplier split it into two invoices of S$ 6,000 so you can approve both yourself.',
    question: 'What should you do?',
    options: ['Ask for the split. The equipment is genuinely needed.',
              'Ask for the split, but keep your manager’s email as cover.',
              'Decline, and send the full S$ 12,000 through the normal approval route.',
              'Ask a colleague in Finance to approve one of the two invoices.'],
    correct: 'C',
    feedback: { correct: 'Correct. Splitting a purchase to stay under a limit defeats the approval control, even when the purchase is real.',
                incorrect: 'Not quite. Splitting the purchase, or sharing the approval, still bypasses the limit. Send the full amount through normal approval and raise any pressure through Speak Up.' },
    principle: 'Follow controls and approval requirements' },
  { id: 'a-q2', sample: true, area: 'IT',
    review: 'A colleague asks to use your login',
    picture: { src: 'media/img/vs-login.webp', at: '62% 40%' },
    scenario: 'It’s the last working day of the month. A colleague in your team is locked out of the payment system and has a batch of supplier payments to release before 17:00. They send you a message:',
    message: { from: 'Colleague', time: '15:20', avatar: 'C', text: 'Can I use your login for ten minutes? IT says my reset won’t come through until tomorrow.' },
    question: 'What should you do?',
    options: ['Share your login just this once. The payments are genuine and the deadline is real.',
              'Log in yourself and leave your colleague to use your screen while you get on with other work.',
              'Keep your login to yourself. Help your colleague raise an urgent access request and tell your manager about the deadline.',
              'Release the batch yourself without checking it, since your colleague prepared it.'],
    correct: 'C',
    feedback: { correct: 'Correct. Anything done with your login is recorded as done by you, so access is never shared, even to meet a deadline.',
                incorrect: 'Not quite. Sharing your login, lending your screen or releasing work you haven’t checked all put your name to something you didn’t do. Keep your access to yourself and raise the deadline with IT and your manager.' },
    principle: 'Protect access and company assets' }
];
