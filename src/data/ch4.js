/* Chapter 4 · Meet Erica. Lines: VO script v1.2 (C4-01 to C4-05), word for word. Board "Chapter 4 (redesign)", approved 7 Dec 2026; template
   meet (T17, spec ME-01 to ME-12, MO-21). The VO script's direction: "Erica at her desk. Colleagues around her."
   On screen, from storyboard v5.2: "Erica – Senior Accounts Officer, Finance; 14 years with the company", the traits Reliable, Helpful and
   Never takes leave, the lesson "Trust is never a control". The slip's rows ("Earlier approval", "Your own checks") and the watch points are
   words of C4-04 and C4-05, with her name; the six dots joined by a line are Chapter 5's six moments (no clue shown). DxT's, not yet reviewed by
   Suntory: the label "Watch", "6 moments in Chapter 5" beside the six dots and "Not yet checked" on the slip (both also read for screen
   readers; 11 Dec 2026, in place of the numbered cards and an empty line), the two pictures' descriptions (alt) and the words read for
   screen readers ("Erica, Senior Accounts Officer, Finance, 14 years" from the badge's fields, "Erica, approved").
   Pictures: P4-01 (DxT, 7 Dec 2026: the Chapter 5 office by day, three colleagues at their desks from behind; docs/pictures-ch4.md) in
   depths (tools/layers/p401.json: far, the colleagues as mid, Erica's chair as near, soft copies of far and mid for the focus pull); c4-trust
   holds the flat picture nearer. Erica: E-01 (erica-home.webp), near the camera, cut at the thighs. The C4-03 colleague is the man at the
   left desk, seen from behind (board D2). Nothing at her desk pops or glows: the wall calendar and her letter tray are Chapter 5's clues. */
(function () {
  var IMG = 'media/img/', P401 = IMG + 'p401.webp', ERICA = IMG + 'erica-home.webp';
  COURSE.built[4] = [
    { id: 'c4-meet', ambient: 'office', template: 'meet', part: 'meet', title: 'Meet Erica', bg: P401,
      layers: { size: [2128, 912], cx: 0.76, far: IMG + 'p401-far.webp', farSoft: IMG + 'p401-far-soft.webp', mid: IMG + 'p401-mid.webp', midSoft: IMG + 'p401-mid-soft.webp', near: IMG + 'p401-near.webp' },
      who: { img: ERICA, at: [74, -24, 116], front: true },   // her centre across, her feet (below the picture's foot: it cuts her at the thighs), her height, in % of the picture
      focus: { line: 0, back: 2 },   // the room goes soft at "This is Erica", sharp again for the colleague's line
      alt: 'Erica stands near you in the open-plan office, holding a folder and smiling, her desk and chair behind her. Three colleagues work at the desks around her.',
      badge: { name: 'Erica', role: 'Senior Accounts Officer', dept: 'Finance', years: '14 years', line: 0, at: 'Fourteen years' },
      vo: [
        { id: 'C4-01', speaker: 'Narrator', text: 'This is Erica. Fourteen years with the company. Reliable. Helpful. She hasn’t taken a proper holiday in years.',
          traits: { items: ['Reliable', 'Helpful', { text: 'Never takes leave', at: 'She hasn’t taken a proper holiday' }] } },   // the storyboard's words for the holiday phrase
        { id: 'C4-02', speaker: 'Erica', text: 'Leave it with me. I’ll sort it out.', bubble: { side: 'erica' } },
        { id: 'C4-03', speaker: 'Colleague', text: 'If Erica approved it, it must be okay.', bubble: { side: 'colleague' } }
      ] },
    { id: 'c4-trust', ambient: 'office', template: 'meet', part: 'trust', title: 'Trust is never a control', bg: P401, crop: '80% 50%',
      who: { img: ERICA },
      alt: 'Erica, nearer, behind an approval slip. Her earlier approval is signed; the box for your own checks is empty.',
      slip: { rows: [{ text: 'Earlier approval', who: 'Erica', told: 'Erica, approved', line: 0, at: 'Trust is a good thing' }, { text: 'Your own checks', told: 'Not yet checked', line: 0, at: 'your own checks' }] },
      watch: { line: 1, label: 'Watch', told: '6 moments in Chapter 5', items: [{ text: 'Which checks are needed', at: 'which checks are needed' }, { text: 'Whether anything deserves clarification', at: 'whether anything deserves clarification' }], cards: 6 },
      vo: [
        { id: 'C4-04', speaker: 'Narrator', text: 'Trust is a good thing. But trust is never a control. An earlier approval – even Erica’s – never replaces your own checks.',
          lesson: { text: 'Trust is never a control.' } },
        { id: 'C4-05', speaker: 'Narrator', text: 'Watch the requests and decisions that follow. Some may seem routine. Consider which checks are needed and whether anything deserves clarification.' }
      ] }
  ];
})();
