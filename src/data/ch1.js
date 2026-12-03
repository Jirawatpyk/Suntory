/* Chapter 1 · Fraud Isn’t Always Obvious. Lines: VO script v1.2 (C1-01 to C1-09), word for word. Names and roles: storyboard v5.2 (names set by Suntory on 24 Nov 2026).
   One screen, template T07 (board row T07, option A, approved by Tao on 1 Dec 2026). Jamie has no voice of her own: the Narrator introduces her (C1-04).
   Pictures: cut-outs of the whole figure on a clear ground (Erica: asset E-01); the card shows the top of the figure, head and shoulders, at every size. Alex, Jamie and Ryan: their Grok masters (characters B to D, prompts G1-A, G1-J, G1-R, 1 Dec 2026), cut out.
   Clips (board "Motion", row 3, 3 Dec 2026): each portrait's idle take (Grok, made from the still; 6.04 s sped to 4.58 s, so it ends
   within 5 s), framed as the still: the clip's square is 0.36 of the still's height, its top 0.02 of that height above the still's. DxT to check the faces (MO-07). */
(function () {
  var N = 'Narrator';
  COURSE.built[1] = [
    { id: 'c1-who', template: 'character', title: 'Who do you think it is?', unlockNext: 'answered',
      question: 'One of these four people is committing fraud. Who do you think it is?',
      /* Board "Chapter 1" (approved 2 Dec 2026). DxT drafts, on screen only, not spoken: the strip while the four are introduced, the badge of
         the person revealed, and the research figure the storyboard cites, shown with C1-09 (Suntory to confirm the figures). */
      lead: 'Meet four colleagues', revealBadge: 'Her story follows',
      fact: { text: 'Half ran 12 months or more before being found. Median loss: US$104,000.', source: 'ACFE', cite: 'Occupational Fraud 2026: A Report to the Nations', note: '2,402 cases in 143 countries and territories' },
      people: [
        { name: 'Erica', role: 'Senior Accounts Officer · Finance', pic: 'media/img/erica-home.webp', clip: { src: 'media/video/erica-idle', scale: 0.36, lift: 0.02 } },
        { name: 'Alex', role: 'Key Account Manager · Sales', pic: 'media/img/alex-home.webp', clip: { src: 'media/video/alex-idle', scale: 0.36, lift: 0.02 } },
        { name: 'Jamie', role: 'Procurement Executive · Procurement', pic: 'media/img/jamie-home.webp', clip: { src: 'media/video/jamie-idle', scale: 0.36, lift: 0.02 } },
        { name: 'Ryan', role: 'Payroll Executive · People and Culture', pic: 'media/img/ryan-home.webp', clip: { src: 'media/video/ryan-idle', scale: 0.36, lift: 0.02 } }
      ],
      intro: [
        { id: 'C1-01', speaker: N, text: 'Four colleagues. Four ordinary working days. Let’s meet them.' },
        { id: 'C1-02', speaker: 'Erica', who: 0, text: 'Hi, I’m Erica. I’ve been in Finance for fourteen years. If an invoice needs paying, it usually comes through me.' },
        { id: 'C1-03', speaker: 'Alex', who: 1, text: 'I’m Alex, Key Account Manager. Most weeks I’m out visiting customers.' },
        { id: 'C1-04', speaker: N, who: 2, text: 'This is Jamie, from Procurement. She makes sure we buy the right things, from the right suppliers, at the right price.' },
        { id: 'C1-05', speaker: 'Ryan', who: 3, text: 'Ryan, Payroll. If your salary arrives on time, you can thank my team.' },
        { id: 'C1-06', speaker: N, text: 'One of these four people is committing fraud. Who do you think it is?' }
      ],
      vo: [
        { id: 'C1-07', speaker: N, text: 'The truth is, you can’t tell by looking. Any of them could be the one. Fraud at work is committed by people inside the organisation – often people everyone trusts. It rarely looks like a crime. It usually looks like business as usual.' },
        { id: 'C1-08', speaker: N, text: 'In this story, it’s Erica. Over the next chapters, you’ll see how it happened – and how it could have been stopped.' },
        { id: 'C1-09', speaker: N, text: 'They all look normal. So why would good people commit fraud?' }
      ],
      reveal: 0, revealAt: 1 }
  ];
})();
