/* Chapter 6 · Case Studies. Lines: VO script v1.2 (C6-01 to C6-09), word for word. Board "Chapter 6", approved 4 Dec 2026 (D1-D8).
   Each case is told by an honest Chapter 1 colleague about another company (storyboard v5.2, Chapter 6); nobody named did it.
   On screen: the points are the storyboard's case bullets, word for word; Cases 2 and 3 take their principles from the storyboard's
   principle table (Case 3 also "Exercise independent judgement", which C6-09's words are: D7, decided 4 Dec 2026).
   DxT drafts, not yet reviewed by Suntory: the headings, the loss figures and their labels (on screen only, so they can change without
   re-recording; Case 3 is the storyboard's proposal, "about S$6,000"), Jamie's line (she has no voice: a line with no voice, AU-28),
   Case 1's principle, "At another company", "Told by", the question, the lesson strip's heading, and the bridge tags' areas.
   Pictures (DxT, Grok, 4 Dec 2026): BR-01 (the three talking in the Chapter 1 team area; flat, a clip to come), CS-01 to CS-03 (another company's office:
   grey-green walls and oak, not ours), each in three depths from DxT's segments (tools/scene-layers.py, tools/layers/*.json; MO-16);
   the tellers' faces from their second poses (H-02, M-02, R-02). */
(function () {
  function depths(p, w, h) { return { size: [w, h], layers: { far: 'media/img/' + p + '-far.webp', mid: 'media/img/' + p + '-mid.webp', near: 'media/img/' + p + '-near.webp' } }; }
  var common = { template: 'case', where: 'At another company', told: 'Told by', ask: 'What check would have stopped it?',
    lessonHead: 'The check that would have stopped it', principleLabel: 'Principle:' };
  function c(o) { var k, out = {}; for (k in common) out[k] = common[k]; for (k in o) out[k] = o[k]; return out; }
  COURSE.built[6] = [
    /* the bridge: the three talk for a moment (a clip of the whole picture, MO-13, held on its last frame; the user chose it over depth,
       4 Dec 2026). DxT's Grok clip of BR-01, the whole 6 s at its own speed: they talk, then turn to the learner as C6-01 says they will tell the stories,
       and it holds there (the user's choice, 4 Dec 2026; Pause holds it, AU-03). Silent; the still is its first frame. */
    { id: 'c6-bridge', template: 'scene', title: 'Three more stories', bg: 'media/img/br01.webp', crop: '22% 50%',
      detail: { clip: 'media/video/br01-talk', x: 0, y: 0, w: 1440, h: 608 },
      alt: 'Ryan, Jamie and Alex stand together in the open-plan office, talking.',
      vo: [{ id: 'C6-01', speaker: 'Narrator', text: 'Erica’s story isn’t unusual. Here are three more, told by the colleagues you met at the start.', keep: true,
        /* small: on a picture under 430 px high the tags are compact and sit beside or above their person, clear of the faces (Ryan to his left,
           Jamie above her, Alex to his right; SC-14, 8 Dec 2026); under 280 px high there is no room above the heads: each sits at the picture's
           foot, its left at foot, in the people's order and 16 px apart at the smallest picture (167 px) */
        tags: [{ name: 'Ryan', role: 'Payroll', left: 5, top: 12, upright: { left: 0, top: 10 }, small: { left: 6, top: 14, foot: 4 } },
               { name: 'Jamie', role: 'Procurement', left: 28, top: 3, upright: { left: 30, top: 3 }, small: { left: 26.5, top: 0.8, foot: 25 } },
               { name: 'Alex', role: 'Sales', left: 51, top: 12, upright: { left: 65, top: 12 }, small: { left: 51, top: 14, foot: 56.5 } }] }] },
    c({ id: 'c6-case-1', title: 'Ghost employees', saysAt: 0, caseAt: 1, lessonAt: 2,
      pic: Object.assign({ bg: 'media/img/cs01.webp' }, depths('cs01', 2128, 912)),
      alt: 'A quiet office at another company: on the screen, a grid of staff cards with blank faces, two of them highlighted; empty desks behind.',
      lead: { name: 'Ryan', role: 'Payroll', face: 'media/img/ryan-face.webp' },
      eyebrow: 'Case 1 · Payroll fraud', heading: 'Ghost employees',
      points: [{ text: 'Payroll administrator creates fake staff.', at: 'added employees who didn’t exist' }, { text: 'Collects salaries.', at: 'paid their salaries' }, { text: 'Nobody notices for years.', at: 'nobody noticed' }],
      figure: { value: 'S$ 260,000', label: 'Total loss over six years', at: 'for years' },
      lesson: 'Separate employee-record maintenance from payroll approval and payment release, with appropriate independent checks.',
      principle: 'Keep incompatible duties separate',
      vo: [{ id: 'C6-02', speaker: 'Ryan', text: 'In payroll, the risk isn’t always a big number. It’s a name nobody checks.' },
           { id: 'C6-03', speaker: 'Narrator', text: 'At another company, a payroll administrator added employees who didn’t exist, and paid their salaries into his own accounts. He could create staff records and run payroll on his own, so nobody noticed for years.' },
           { id: 'C6-04', speaker: 'Narrator', text: 'Separate employee-record maintenance from payroll approval and payment release, with appropriate independent checks.' }] }),
    c({ id: 'c6-case-2', title: 'Kickbacks from one supplier', saysAt: 0, caseAt: 1, lessonAt: 2,
      pic: Object.assign({ bg: 'media/img/cs02.webp' }, depths('cs02', 2128, 912)),
      alt: 'At another company, two arms reach across a table to shake hands over a contract while a third hand holds out a brown envelope; a stack of identical teal folders beside them.',
      lead: { name: 'Jamie', role: 'Procurement', face: 'media/img/jamie-face.webp' },
      eyebrow: 'Case 2 · Procurement fraud', heading: 'Kickbacks from one supplier',
      points: [{ text: 'Buyer awards contracts only to one supplier.', at: 'kept awarding contracts' }, { text: 'Supplier secretly pays kickbacks.', at: 'the supplier paid him in secret' }, { text: 'Company loses millions through inflated prices.', at: 'paid inflated prices' }],
      figure: { value: 'S$ 2.4 million', label: 'Total loss through inflated prices', at: 'paid inflated prices' },
      lesson: 'Follow the sourcing requirements, disclose conflicts and independently review supplier selection.',
      principle: 'Declare conflicts of interest',
      vo: [{ speaker: 'Jamie', text: 'In procurement, the risk is a supplier who always wins.', silent: true },
           { id: 'C6-05', speaker: 'Narrator', text: 'At another company, a buyer in procurement kept awarding contracts to the same supplier. In return, the supplier paid him in secret, and the company paid inflated prices for years.' },
           { id: 'C6-06', speaker: 'Narrator', text: 'Follow the sourcing requirements, disclose conflicts and independently review supplier selection. These checks help reduce the opportunity for favouritism and kickbacks.' }] }),
    c({ id: 'c6-case-3', title: 'Small claims that add up', saysAt: 0, caseAt: 1, lessonAt: 2,
      pic: Object.assign({ bg: 'media/img/cs03.webp' }, depths('cs03', 1728, 1152)),
      alt: 'A desk at another company covered in small taxi receipts; in front, two receipts exactly the same, beside a calculator.',
      lead: { name: 'Alex', role: 'Sales', face: 'media/img/alex-face.webp' },
      eyebrow: 'Case 3 · Expense fraud', heading: 'Small claims that add up',
      points: [{ text: 'Employee repeatedly submits duplicate taxi receipts.', at: 'submitted the same taxi receipts' }, { text: 'Small amounts. Five years.', at: 'Small amounts' }],
      figure: { value: 'S$ 6,000', label: 'Total loss over five years', at: 'It added up', count: true },
      lesson: 'Check the supporting evidence and question possible duplicates, even when you know and trust the claimant.', lessonFrom: 'Check the supporting evidence',
      principle: 'Maintain accurate records; Exercise independent judgement',
      vo: [{ id: 'C6-07', speaker: 'Alex', text: 'We travel a lot in sales, and taxi receipts are small. That’s exactly why they’re easy to miss.' },
           { id: 'C6-08', speaker: 'Narrator', text: 'At another company, one employee submitted the same taxi receipts again and again. Small amounts, over five years. It added up.' },
           { id: 'C6-09', speaker: 'Narrator', text: 'Small claims still need proper review. Check the supporting evidence and question possible duplicates, even when you know and trust the claimant.' }] })
  ];
})();
