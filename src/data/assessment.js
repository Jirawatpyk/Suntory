/* Final Assessment: Suntory's questions 1 to 10 of "Fraud Awareness Assessment, 15 Questions" (received 24 Nov 2026), one per business area, as written out in
   storyboard v5.2. Questions 11 to 15 of that file are in reserve and not in the course. On-screen text only: no voice-over.
   Suntory's wording is kept. DxT's edits: in question 2 the words "but independent verification is still required" are removed from the scenario (they gave the
   answer away); "P&C" is written "People and Culture"; the last sentence of each situation is shown as the question, the rest as the scenario (question 8 is one
   sentence, so it has no scenario). `review` is Suntory's title of the question, shown in the Review answers list.
   One feedback text serves a right and a wrong answer: the panel's heading says which it was.
   `principles`: Suntory's own. Questions 1 to 8 use the nine Chapter 3 principles and cover all of them; 9 and 10 carry Suntory's names for spotting warning signs.
   Pictures: one per question, set at the end of this file (`pic`). */
COURSE.questions = [
  { id: 'a-q1', area: 'Finance',
    review: 'Reviewing an expense claim',
    scenario: 'You are reviewing a colleague’s expense claim. Their claims have always been accurate, but you are busy today.',
    question: 'What should you do?',
    options: ['Approve it because their previous claims were accurate.',
              'Complete the required checks, including reviewing the receipts.',
              'Ask the colleague to confirm it is correct and then approve.',
              'Approve it now and check the receipts if someone raises a concern.'],
    correct: 'B',
    feedback: 'Previous accuracy does not replace the checks required for the current claim. Your approval confirms that you have performed the review assigned to your role.',
    principles: ['Understand your responsibilities'] },
  { id: 'a-q2', area: 'Treasury',
    review: 'Changing supplier bank details',
    scenario: 'A regular supplier emails new bank details and requests urgent payment. A senior colleague has endorsed the change.',
    question: 'What should you do?',
    options: ['Update the details because a senior colleague has endorsed them.',
              'Ask the sender to confirm the new details by replying to the email.',
              'Use the new account for a small payment to test whether it works.',
              'Verify the change using established contact details and follow the approval process.'],
    correct: 'D',
    feedback: 'Verify bank-detail changes through an established, independent channel. An endorsement or an urgent deadline does not replace your required checks.',
    principles: ['Verify important information', 'Exercise independent judgement'] },
  { id: 'a-q3', area: 'Warehouse',
    review: 'Confirming goods received',
    scenario: 'A supplier says a delivery is on its way. Your colleague asks you to confirm receipt in the system now so payment can proceed.',
    question: 'What is the best response?',
    options: ['Wait until the goods arrive and complete the required receipt checks.',
              'Confirm receipt because the supplier has promised delivery.',
              'Confirm receipt and add a note saying the goods are still in transit.',
              'Ask the supplier to confirm receipt on the company’s behalf.'],
    correct: 'A',
    feedback: 'A goods-received record must reflect what has actually been received and verified. Recording receipt early could allow payment for goods that have not arrived.',
    principles: ['Maintain accurate records', 'Respond to pressure appropriately'] },
  { id: 'a-q4', area: 'Marketing',
    review: 'Splitting a purchase',
    scenario: 'A marketing agency’s quotation exceeds your manager’s approval limit. Your manager suggests splitting the same purchase into two invoices so both fall within the limit.',
    question: 'What should you do?',
    options: ['Proceed because the total cost remains within the department’s budget.',
              'Ask the agency to date the invoices in different months.',
              'Seek approval for the full purchase through the correct approval route.',
              'Proceed if the agency agrees to issue separate invoices.'],
    correct: 'C',
    feedback: 'Splitting a purchase to avoid an approval threshold bypasses the control. Being within budget does not remove the requirement for the correct approval.',
    principles: ['Follow controls and approval requirements'] },
  { id: 'a-q5', area: 'Procurement',
    review: 'A supplier connected to a colleague',
    scenario: 'You are helping select a supplier. A member of the evaluation team tells you privately that their spouse owns one of the bidding companies.',
    question: 'What should happen next?',
    options: ['Continue without disclosure if that supplier offers the lowest price.',
              'Declare the relationship and follow the required conflict-management process.',
              'Automatically cancel the tender and reject every supplier.',
              'Wait until the contract is awarded before recording the relationship.'],
    correct: 'B',
    feedback: 'The relationship must be disclosed so the company can assess and manage the conflict, including any need for the employee to step away from the decision. A relationship does not itself establish fraud.',
    principles: ['Declare conflicts of interest'] },
  { id: 'a-q6', area: 'IT',
    review: 'Sharing access during leave',
    scenario: 'Your teammate is going on leave and offers you their password so you can approve requests while they are away.',
    question: 'What should you do?',
    options: ['Arrange an authorised delegate or the appropriate access through the approved process.',
              'Accept the password and use it only for urgent requests.',
              'Use their account but keep a separate list of your actions.',
              'Ask them to change their password after returning from leave.'],
    correct: 'A',
    feedback: 'Sharing credentials weakens access controls and makes actions appear under the wrong person’s identity. Use the authorised delegation or access process.',
    principles: ['Protect access and company assets'] },
  { id: 'a-q7', area: 'Production',
    review: 'Signing off a service',
    scenario: 'A contractor submits an invoice for machine maintenance. You are responsible for confirming that the work was completed, but you have not checked it. Finance asks for your sign-off before its payment deadline.',
    question: 'What should you do?',
    options: ['Sign off because Finance has already received the invoice.',
              'Sign off because the contractor has worked with the company before.',
              'Sign off and ask the contractor for confirmation next week.',
              'Verify completion against the agreed work before signing off.'],
    correct: 'D',
    feedback: 'An invoice alone does not establish that a service was delivered. Complete the verification assigned to you before confirming the work.',
    principles: ['Understand your responsibilities', 'Maintain accurate records'] },
  { id: 'a-q8', area: 'People and Culture',
    review: 'Preventing ghost employees',
    question: 'Which arrangement best reduces the opportunity for a payroll employee to create fictitious employees and pay them?',
    options: ['One employee creates staff records and releases payroll to avoid delays.',
              'The payroll employee checks their own changes at the end of each year.',
              'Staff-record changes and payroll payments receive appropriate independent checks.',
              'Payroll processing remains confidential to one trusted employee.'],
    correct: 'C',
    feedback: 'Independent checks make it harder for one person to create false records, arrange payments and conceal the activity. Trust and confidentiality do not replace controls.',
    principles: ['Keep incompatible duties separate'] },
  { id: 'a-q9', area: 'Sales',
    review: 'Duplicate travel claims',
    scenario: 'While reviewing a travel claim, you notice a taxi receipt with the same date, amount and receipt number as one claimed previously.',
    question: 'What should you do?',
    options: ['Check the earlier claim and resolve the possible duplicate before approval.',
              'Approve it because taxi fares are usually small.',
              'Reject every item in the claim without asking any questions.',
              'Approve it unless the employee has previously committed fraud.'],
    correct: 'A',
    feedback: 'Matching receipt details indicate a possible duplicate that needs checking. Small amounts still require review, but a possible duplicate does not by itself prove deliberate fraud.',
    principles: ['Review supporting evidence'] },
  { id: 'a-q10', area: 'Supply Chain',
    review: 'A pattern of unusual requests',
    scenario: 'Over several months, one employee repeatedly requests urgent payments to the same supplier, provides incomplete documents and discourages colleagues from asking questions.',
    question: 'What is the most appropriate conclusion?',
    options: ['Repeated use proves that the supplier is reliable.',
              'Urgent requests are normal, so no further attention is needed.',
              'The employee has definitely committed fraud.',
              'The combination raises a reasonable concern that warrants review.'],
    correct: 'D',
    feedback: 'Several warning signs together deserve closer attention. They provide a reason to question and review the transactions, rather than a basis for assuming guilt.',
    principles: ['Recognise combinations of red flags'] }
];

/* Each question's picture (DxT's QP-01 to QP-10, 6 Dec 2026; board "After Chapter 8"), in two depths made by tools/scene-layers.py
   (tools/layers/qp01.json …): far (the scene, the key thing filled out), near (the key thing) and its glow. `origin`: where the key thing
   comes forward from; `cx`, `cy`: what of the picture stays in view. The key thing is only what the scenario says, never the answer (QU-08).
   `sig` and `over`: the small motion of their own of q2, q9 and q10 after the glow (E12), their pieces cut by tools/qp-pieces.py.
   And the ten business areas' icons: the AreaRail, the opening's cases, the result's strip and the closing (Style guide 2.19.0). */
(function () {
  'use strict';
  var IMG = 'media/img/';
  function pic(n, origin, cx, cy, more) {
    var p = { far: IMG + n + '-far.webp', near: IMG + n + '-near.webp', glow: IMG + n + '-glow.webp', origin: origin, cx: cx, cy: cy };
    for (var k in more) p[k] = more[k];
    return p;
  }
  var PIC = {
    'a-q1': pic('qp01', '49.1% 62.6%', 0.49, 0.7),
    'a-q2': pic('qp02', '49.3% 55.1%', 0.49, 0.58, { sig: 'mark', over: [{ src: IMG + 'qp02-bar.webp', cls: 't-sc__mark' }] }),
    'a-q3': pic('qp03', '38.1% 66.5%', 0.31, 0.76),
    'a-q4': pic('qp04', '32.6% 57.7%', 0.22, 0.62),
    'a-q5': pic('qp05', '42.6% 62.4%', 0.38, 0.7),
    'a-q6': pic('qp06', '49.3% 55.0%', 0.49, 0.58),
    'a-q7': pic('qp07', '49.1% 57.8%', 0.49, 0.62),
    'a-q8': pic('qp08', '48.8% 59.3%', 0.48, 0.65),
    'a-q9': pic('qp09', '42.2% 64.2%', 0.38, 0.73, { sig: 'twins', over: [{ src: IMG + 'qp09-l.webp', cls: 't-sc__ghost' }] }),
    'a-q10': pic('qp10', '48.3% 53.0%', 0.47, 0.55, { sig: 'days', over: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return { src: IMG + 'qp10-cell-' + k + '.webp', cls: 't-sc__day', k: k }; }) })
  };
  COURSE.questions.forEach(function (q) { q.pic = PIC[q.id]; });
  COURSE.areaIcons = { 'Finance': 'calculator', 'Treasury': 'landmark', 'Warehouse': 'warehouse', 'Marketing': 'megaphone', 'Procurement': 'handshake',
    'IT': 'laptop', 'Production': 'factory', 'People and Culture': 'users', 'Sales': 'briefcase', 'Supply Chain': 'truck' };
})();

/* The assessment's opening screen (a-intro, board "After Chapter 8", E1 and E14 = A, 6 Dec 2026): what changes before question 1. Its big
   "10" and "questions" are the section's own title ("Final Assessment · 10 questions", course.js); `pass` is the storyboard's sentence.
   DxT drafts, for Suntory's review: the two rules and the button "Start the assessment". */
COURSE.assessIntro = { id: 'a-intro', template: 'assessintro', title: 'Final Assessment', back: false, nextLabel: 'Start the assessment',
  pass: 'Pass mark: 80% (8 of 10 correct).',
  rules: [{ icon: 'lock', text: 'Once you check an answer, it can’t be changed.' }, { icon: 'rotate-ccw', text: 'If you don’t pass, you can retake the assessment.' }] };
