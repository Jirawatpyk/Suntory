/* Chapter 1 · Fraud Isn’t Always Obvious. Lines: VO script v1.2 (C1-01 to C1-09), word for word. Names and roles: storyboard v5.2 (names set by Suntory on 24 Nov 2026).
   One screen, template T07 (character.js): the four colleagues' working days side by side (board "Chapter 1 (redesign)" on the Design canvas, approved
   5 Dec 2026, D1 to D8). Jamie has no voice of her own: the Narrator introduces her (C1-04).
   Pictures (DxT, Grok, 5 Dec 2026; prompts in docs/pictures-ch1.md): C1-E Erica at her finance desk (remade standing, D8: the first had her seated
   and typing beside an in-tray, a tell), C1-A Alex in a customer's shop, C1-J Jamie at the procurement table, C1-R Ryan at his payroll desk. Each in
   depths from DxT's Grok segments (tools/layers/c1{e,a,j,r}.json): the room, the person, their glow, and what stands in front of them (none for Alex);
   x: where the person stands, % across. pic: the face course home shows beside Erica (engine.js cast()), so home and Chapter 1 show the same people. */
(function () {
  var N = 'Narrator';
  COURSE.built[1] = [
    { id: 'c1-who', template: 'character', title: 'Who do you think it is?', unlockNext: 'answered',
      question: 'One of these four people is committing fraud. Who do you think it is?',
      /* DxT drafts, on screen only, not spoken (board "Chapter 1", 2 Dec 2026): the strip while the four are introduced, the badge of the person
         revealed, and the research figure the storyboard cites, shown once C1-09 has been spoken (Suntory to confirm the figures). */
      lead: 'Meet four colleagues', revealBadge: 'Her story follows',
      fact: { text: 'Half ran 12 months or more before being found. Median loss: US$104,000.', source: 'ACFE', cite: 'Occupational Fraud 2026: A Report to the Nations', note: '2,402 cases in 143 countries and territories' },
      people: [
        { name: 'Erica', role: 'Senior Accounts Officer · Finance', pic: 'media/img/erica-home.webp', scene: { far: 'media/img/c1e-far.webp', near: 'media/img/c1e-near.webp', glow: 'media/img/c1e-glow.webp', front: 'media/img/c1e-front.webp', x: 49 } },
        { name: 'Alex', role: 'Key Account Manager · Sales', pic: 'media/img/alex-home.webp', scene: { far: 'media/img/c1a-far.webp', near: 'media/img/c1a-near.webp', glow: 'media/img/c1a-glow.webp', x: 52 } },
        { name: 'Jamie', role: 'Procurement Executive · Procurement', pic: 'media/img/jamie-home.webp', scene: { far: 'media/img/c1j-far.webp', near: 'media/img/c1j-near.webp', glow: 'media/img/c1j-glow.webp', front: 'media/img/c1j-front.webp', x: 47 } },
        { name: 'Ryan', role: 'Payroll Executive · People and Culture', pic: 'media/img/ryan-home.webp', scene: { far: 'media/img/c1r-far.webp', near: 'media/img/c1r-near.webp', glow: 'media/img/c1r-glow.webp', front: 'media/img/c1r-front.webp', x: 50 } }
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
